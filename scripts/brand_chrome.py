"""Keep static navigation and footer synced without a runtime template dependency."""
from html import escape
from pathlib import Path
import argparse
import re

ROOT = Path(__file__).resolve().parent.parent
NAV = (
    ("inicio", "/", "Inicio"),
    ("portafolio", "/casos.html", "Portafolio"),
    ("proyectos", "/desarrollos.html", "Proyectos"),
    ("blog", "/blog/", "Blog"),
    ("productos", "/productos/", "Productos"),
)
LOGO = '<a class="dt-brand" href="/" aria-label="Dan Tagle, inicio"><img src="/brand/mark.svg" width="38" height="38" alt=""><b>Dan Tagle<i>.</i></b></a>'


def header(section, target="dt-main"):
    links = "".join(
        f'<a href="{href}"{(" aria-current=" + chr(34) + "page" + chr(34)) if section == key else ""}>{label}</a>'
        for key, href, label in NAV
    )
    return f'''<!-- DT:header {section} {target} -->
<header class="dt-shell">
  <a class="dt-skip" href="#{escape(target, quote=True)}">Saltar al contenido</a>
  <div class="dt-frame dt-nav">
    {LOGO}
    <button class="dt-menu" type="button" aria-expanded="false" aria-controls="dt-primary-nav" hidden>Menú<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
    <nav class="dt-nav-links" id="dt-primary-nav" aria-label="Principal">{links}<a class="dt-nav-contact" href="/#contacto">Contacto <span aria-hidden="true">↗</span></a></nav>
  </div>
</header>
<!-- DT:end-header -->'''


def footer():
    return f'''<!-- DT:footer -->
<footer class="dt-footer">
  <div class="dt-frame dt-footer-inner">
    <div>{LOGO}<p>Marketing, creatividad y productos digitales · Santiago, Chile</p></div>
    <nav aria-label="Enlaces de pie"><a href="/herramientas/">Herramientas</a><a href="https://www.linkedin.com/in/taglecl/">LinkedIn</a><a href="https://github.com/kulhunter">GitHub</a><a href="/politica-de-privacidad.html">Privacidad</a></nav>
  </div>
</footer>
<!-- DT:end-footer -->'''


def refresh(source):
    source = re.sub(r"<!-- DT:header ([a-z-]+) ([A-Za-z0-9_-]+) -->.*?<!-- DT:end-header -->",
                    lambda match: header(*match.groups()), source, flags=re.S)
    return re.sub(r"<!-- DT:footer -->.*?<!-- DT:end-footer -->", lambda _: footer(), source, flags=re.S)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    stale = []
    for path in sorted(ROOT.rglob("*.html")):
        if any(part.startswith(".") or part == "node_modules" for part in path.relative_to(ROOT).parts):
            continue
        source = path.read_text(encoding="utf-8")
        rendered = refresh(source)
        if rendered != source:
            stale.append(str(path.relative_to(ROOT)))
            if not args.check:
                path.write_text(rendered, encoding="utf-8")
    if args.check and stale:
        raise SystemExit("Run scripts/brand_chrome.py for: " + ", ".join(stale))
