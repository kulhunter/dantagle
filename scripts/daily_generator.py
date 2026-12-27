"""Generate an editorial candidate on stdout only. Never publish a post."""

import json
import os
import sys
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "llama-3.3-70b-versatile"
LIMITS = {"title": 140, "excerpt": 400, "body": 14000}
PROMPT = (
    "Prepara un borrador editorial para Dan Tagle, en español, sobre el tema dado. "
    "Incluye un ejemplo verificable o explica que es hipotético. No inventes citas, datos ni "
    "resultados de clientes. No uses HTML. Devuelve un objeto JSON con title, excerpt y body "
    "como texto plano. El texto es un borrador para revisión, nunca una publicación."
)


class DraftError(Exception):
    """An actionable error safe to show in logs."""


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def request_draft(api_key, topic, open_request=None):
    if not api_key.strip():
        raise DraftError("Falta el secreto de GitHub GROQ_API_KEY.")
    if not topic.strip() or len(topic) > 240:
        raise DraftError("Indica un tema editorial de 1 a 240 caracteres.")

    request = Request(
        URL,
        data=json.dumps({
            "model": MODEL,
            "messages": [
                {"role": "system", "content": PROMPT},
                {"role": "user", "content": topic.strip()},
            ],
            "response_format": {"type": "json_object"},
            "max_completion_tokens": 3000,
        }).encode("utf-8"),
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        method="POST",
    )
    opener = open_request or build_opener(NoRedirect()).open
    try:
        with opener(request, timeout=35) as response:
            data = response.read(131073)
    except HTTPError as error:
        code = error.code
        if code in (401, 403):
            detail = "revisa la autorización de Groq"
        elif code == 429:
            detail = "límite de uso alcanzado"
        elif 300 <= code < 400:
            detail = "redirección rechazada"
        elif code >= 500:
            detail = "servicio de Groq no disponible"
        else:
            detail = "Groq rechazó la solicitud"
        raise DraftError(f"Groq HTTP {code}: {detail}.") from None
    except (URLError, OSError):
        raise DraftError("No se pudo conectar con Groq a tiempo.") from None

    try:
        if len(data) > 131072:
            raise ValueError
        payload = json.loads(data)
        item = json.loads(payload["choices"][0]["message"]["content"])
        if not isinstance(item, dict):
            raise ValueError
        for field, limit in LIMITS.items():
            value = item.get(field)
            if not isinstance(value, str) or not value.strip() or len(value) > limit:
                raise ValueError
    except (ValueError, KeyError, IndexError, TypeError):
        raise DraftError("Groq devolvió un borrador vacío o un formato inesperado.") from None

    return {"status": "draft", **{name: item[name].strip() for name in LIMITS}}


def main():
    try:
        result = request_draft(os.getenv("GROQ_API_KEY", ""), os.getenv("BLOG_TOPIC", ""))
    except DraftError as error:
        print(str(error), file=sys.stderr)
        return 1
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
