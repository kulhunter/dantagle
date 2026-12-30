#!/usr/bin/env python3
"""Build a deterministic standalone Cloudflare two-module synthetic checkout."""
import base64
import io
from pathlib import Path
import sys
import zipfile

HERE = Path(__file__).resolve().parent
OLD = '/la-norma-de-3/pago/'
NEW = '/la-norma-de-3/pago-sandbox/'
target = Path(sys.argv[1]).resolve()
assert target.is_dir() and target != HERE

old = (HERE/"worker.mjs").read_text()
assert old.count(OLD)==1 and old.count('const COOKIE = "norma3_access";')==1
core = old.replace(OLD, NEW).replace('const COOKIE = "norma3_access";', 'const COOKIE = "norma3_sandbox";').replace('const LANDING = "/la-norma-de-3/";','const LANDING = "/la-norma-de-3/pago-sandbox/";')
# Remove live endpoint configuration from the isolated build altogether.
production=[line for line in core.splitlines() if line.strip().startswith('production:')]
assert len(production)==1 and "www.flow.cl/api" in production[0]
core=core.replace(production[0]+"\n","")
assert "www.flow.cl/api" not in core and OLD not in core

zipbuf=io.BytesIO()
with zipfile.ZipFile(zipbuf,"w") as z:
    z.writestr(zipfile.ZipInfo("sandbox-fixture.txt"), "La Norma de 3 - contenido de prueba generado. No es el curso.\n")
entry=(HERE/"sandbox-entry.mjs").read_text()
assert entry.count("__SANDBOX_FIXTURE_BASE64__")==1
entry=entry.replace("__SANDBOX_FIXTURE_BASE64__",base64.b64encode(zipbuf.getvalue()).decode())
(target/"sandbox-entry.mjs").write_text(entry)
(target/"sandbox-core.mjs").write_text(core)
