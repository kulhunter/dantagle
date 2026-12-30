"""Manual, quota-aware benchmark against a Space you own. No retries or charges."""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
import wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
AUDIO_EXTENSIONS = {'.wav', '.mp3', '.flac', '.ogg', '.m4a'}


def own_space(space, owner):
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_.-]*/[A-Za-z0-9][A-Za-z0-9_.-]*', space):
        raise ValueError('Usa el identificador propietario/space, no una URL.')
    if space.split('/')[0].casefold() != owner.casefold():
        raise ValueError('Solo se permiten Spaces de tu propia cuenta.')
    return space


def substitute(value, tokens):
    if isinstance(value, str) and value in tokens:
        return tokens[value]
    if isinstance(value, list):
        return [substitute(v, tokens) for v in value]
    if isinstance(value, dict):
        return {k: substitute(v, tokens) for k, v in value.items()}
    return value


def collect_audio(value):
    """Extract only existing local audio artifacts returned by Gradio."""
    if isinstance(value, str):
        p = Path(value)
        try:
            if p.suffix.lower() in AUDIO_EXTENSIONS and p.is_file() and p.stat().st_size > 44:
                yield p
        except (OSError, ValueError):
            pass
    elif isinstance(value, (tuple, list)):
        for item in value:
            yield from collect_audio(item)
    elif isinstance(value, dict):
        for item in value.values():
            yield from collect_audio(item)


def duration(path):
    if path.suffix.lower() == '.wav':
        try:
            with wave.open(str(path), 'rb') as wav:
                return wav.getnframes() / wav.getframerate()
        except wave.Error:
            pass
    if shutil.which('ffprobe'):
        completed = subprocess.run(['ffprobe', '-v', 'error', '-show_entries',
            'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', str(path)],
            capture_output=True, text=True, timeout=15, check=True)
        return float(completed.stdout.strip())
    return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--engine', choices=['heartmula', 'ace'], required=True)
    parser.add_argument('--owner', required=True)
    parser.add_argument('--space', required=True)
    parser.add_argument('--seconds', choices=[30, 60, 120], default=30, type=int)
    parser.add_argument('--inspect', action='store_true', help='Solo consultar esquema; no solicitar GPU.')
    parser.add_argument('--api-name', help='Nombre confirmado con --inspect (ACE).')
    parser.add_argument('--parameters', type=Path, help='JSON con diccionario de argumentos del endpoint ACE.')
    args = parser.parse_args()
    space = own_space(args.space, args.owner)
    token = os.environ.get('HF_TOKEN')
    if not token:
        parser.error('Configura HF_TOKEN en el entorno privado. No lo pegues en el repositorio.')
    from gradio_client import Client
    client = Client(space, token=token, verbose=False)
    if args.inspect:
        client.view_api()
        return 0
    preset = json.loads((HERE / 'presets.json').read_text(encoding='utf-8'))
    if args.engine == 'heartmula':
        key = os.environ.get('LAB_KEY')
        if not key:
            parser.error('Configura LAB_KEY en el entorno privado.')
        api_name, positional, named = '/generate_song', [preset['lyrics'], preset['tags'], args.seconds, key], {}
    else:
        if not args.parameters or not args.api_name or not args.api_name.startswith('/'):
            parser.error('ACE requiere --inspect primero, después --api-name y --parameters.')
        raw = json.loads(args.parameters.read_text(encoding='utf-8'))
        if not isinstance(raw, dict):
            parser.error('Los parámetros de ACE deben ser un objeto JSON.')
        tokens = {'$LYRICS': preset['lyrics'], '$CAPTION': preset['caption'], '$TAGS': preset['tags'], '$SECONDS': args.seconds}
        api_name, positional, named = args.api_name, [], substitute(raw, tokens)
    start = time.monotonic()
    try:
        result = client.predict(*positional, api_name=api_name, **named)
        wall_seconds = round(time.monotonic() - start, 2)
        audios = list(dict.fromkeys(collect_audio(result)))
        if not audios:
            raise RuntimeError('No se devolvió un archivo de audio verificable.')
        stamp = time.strftime('%Y%m%d-%H%M%S', time.gmtime())
        folder = HERE / 'results' / f'{args.engine}-{args.seconds}s-{stamp}'
        folder.mkdir(parents=True, exist_ok=False)
        metrics = []
        for i, audio in enumerate(audios, start=1):
            path = folder / f'cancion-{i}{audio.suffix.lower()}'
            shutil.copyfile(audio, path)
            try:
                actual = duration(path)
            except (OSError, ValueError, subprocess.SubprocessError):
                actual = None
            metrics.append({'file': path.name, 'bytes': path.stat().st_size,
                'duration_seconds': round(actual, 2) if actual is not None else None,
                'minimum_110s_for_full_song': actual >= 110 if actual is not None and args.seconds == 120 else None})
        report = {'engine': args.engine, 'space': space, 'target_seconds': args.seconds,
            'wall_seconds': wall_seconds, 'audio': metrics,
            'human_review': {'diction': None, 'lyrics_fidelity': None, 'musicality': None, 'originality': None}}
        (folder / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
        print(json.dumps(report, ensure_ascii=False, indent=2))
        print(f'Resultados: {folder}')
        return 0
    except Exception as exc:
        # No automatic retry: avoid consuming the remaining daily GPU quota.
        # Do not print raw provider errors, as upstream may echo inputs/secrets.
        print(f'Prueba no completada ({type(exc).__name__}). Revisar logs privados del Space. No se reintentó.', file=sys.stderr)
        return 1

if __name__ == '__main__':
    raise SystemExit(main())
