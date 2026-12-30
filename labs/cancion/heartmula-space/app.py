"""Dan Tagle: experimental, owner-authorized original-song generation Space."""
import hmac
import os
import tempfile
import time
from pathlib import Path

import gradio as gr
import spaces
from huggingface_hub import snapshot_download
from heartlib import HeartMuLaGenPipeline
import torch

ROOT = Path(os.environ.get('CHECKPOINT_DIR', 'ckpt')).resolve()
MODELS = (
    ('HeartMuLa/HeartMuLaGen', ROOT, ['config.json', 'gen_config.json', 'tokenizer.json']),
    ('HeartMuLa/HeartMuLa-oss-3B-happy-new-year', ROOT / 'HeartMuLa-oss-3B', None),
    ('HeartMuLa/HeartCodec-oss-20260123', ROOT / 'HeartCodec-oss', None),
)


def prepare_models():
    # Download only original public model checkpoints; never customer data.
    for repo, target, patterns in MODELS:
        snapshot_download(repo_id=repo, local_dir=str(target), allow_patterns=patterns)


def authorize_and_validate(lyrics, tags, seconds, key):
    expected = os.environ.get('LAB_KEY', '')
    if not expected or not hmac.compare_digest(str(key or ''), expected):
        raise gr.Error('Laboratorio privado: clave incorrecta o sin configurar.')
    lyrics, tags = str(lyrics or '').strip(), str(tags or '').strip()
    if not 20 <= len(lyrics) <= 2200 or not 3 <= len(tags) <= 200:
        raise gr.Error('Letra: 20–2200 caracteres. Estilo: 3–200 caracteres.')
    if seconds not in (30, 60, 120):
        raise gr.Error('Duración máxima válida: 30, 60 o 120 segundos.')
    return lyrics, tags, int(seconds)


@spaces.GPU(duration=180)
def render_on_gpu(lyrics, tags, seconds):
    start = time.monotonic()
    # Use controlled temporary text files. Upstream treats string inputs that
    # match existing filenames as paths, so never pass raw customer input.
    with tempfile.TemporaryDirectory(prefix='lyrics-') as tmp:
        lyric_path, tags_path = Path(tmp) / 'lyrics.txt', Path(tmp) / 'tags.txt'
        lyric_path.write_text(lyrics, encoding='utf-8')
        tags_path.write_text(tags, encoding='utf-8')
        out = Path(tempfile.mkdtemp(prefix='song-')) / 'original.wav'
        pipe = HeartMuLaGenPipeline.from_pretrained(
            str(ROOT), device={'mula': torch.device('cuda'), 'codec': torch.device('cuda')},
            dtype={'mula': torch.bfloat16, 'codec': torch.float32},
            version='3B', lazy_load=True,
        )
        # ZeroGPU explicitly does not support torch.compile; lazy loading means
        # this hook is invoked only when loading the first model on GPU.
        pipe._apply_compile = lambda model: None
        try:
            with torch.no_grad():
                pipe({'lyrics': str(lyric_path), 'tags': str(tags_path)},
                     max_audio_length_ms=seconds * 1000, save_path=str(out),
                     topk=50, temperature=1.0, cfg_scale=1.5)
            if not out.is_file() or out.stat().st_size <= 44:
                raise RuntimeError('No se obtuvo audio.')
        finally:
            del pipe
            torch.cuda.empty_cache()
    return str(out), round(time.monotonic() - start, 2)


def generate_song(lyrics, tags, seconds, key):
    lyrics, tags, seconds = authorize_and_validate(lyrics, tags, seconds, key)
    # Authorization must happen before requesting a GPU slot.
    return render_on_gpu(lyrics, tags, seconds)


if __name__ == '__main__':
    prepare_models()
    with gr.Blocks(title='Dan Tagle · Laboratorio musical', delete_cache=(3600, 3600)) as demo:
        gr.Markdown('# Laboratorio musical\nPruebas con HeartMuLa OSS. Usa solo letras originales ficticias, sin datos de clientes. No es una tienda.')
        lyrics = gr.Textbox(label='Letra original', lines=10, max_lines=20)
        tags = gr.Textbox(label='Etiquetas', value='acoustic,pop,romantic,piano,guitar,female vocal,spanish')
        seconds = gr.Radio(choices=[30, 60, 120], value=30, label='Duración máxima en segundos')
        key = gr.Textbox(label='Clave privada del laboratorio', type='password')
        submit = gr.Button('Generar canción', variant='primary')
        audio = gr.Audio(label='Audio original', type='filepath', format='wav')
        elapsed = gr.Number(label='Tiempo de inferencia GPU (segundos)', precision=2)
        submit.click(generate_song, [lyrics, tags, seconds, key], [audio, elapsed],
                     api_name='generate_song', concurrency_limit=1)
    demo.queue(max_size=2).launch()
