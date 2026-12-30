#!/usr/bin/env python3
"""Reviewer-gated protected shell or short-lived store-only importer. Never starts Flow."""
import base64
import gzip
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import re
import secrets
import sys
import time

HERE=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("cf_transport",HERE/"deploy-sandbox.py")
cf=importlib.util.module_from_spec(spec)
spec.loader.exec_module(cf)
api,need,binding,query=cf.api,cf.need,cf.binding,cf.query
ORIGIN="https://dantagle.cl"
MAIN_PATH="/la-norma-de-3/pago/"
IMPORT_PATH="/la-norma-de-3/carga-privada/"
ORDERS_NAME="dantagle-norma3-protected-orders-r1"
ASSETS_NAME="dantagle-norma3-protected-assets-r1"
MAIN_SCRIPT="dantagle-norma3-protected-shell-r1"
IMPORT_SCRIPT="dantagle-norma3-import-ephemeral-r1"
SIG=re.compile(r"^[0-9a-f]{64}$")
RID=re.compile(r"^[a-z0-9][a-z0-9-]{7,47}$")
MARK="N3_ISOLATED_WORKER_LABEL"

def ids():
    result=api("GET","/zones?name=dantagle.cl&status=active&per_page=10")
    z=[x for x in result if x.get("name")=="dantagle.cl" and x.get("status")=="active"]
    need(len(z)==1,"Could not verify one exact active account/zone.")
    zid=z[0].get("id",""); aid=(z[0].get("account") or {}).get("id","")
    need(cf.HEX32.fullmatch(zid) and cf.HEX32.fullmatch(aid),"Cloudflare returned no usable identifiers.")
    return aid,zid

def database(aid,name,migration):
    uri=f"/accounts/{aid}/d1/database"
    inv=api("GET",uri+f"?name={name}&per_page=20")
    need(isinstance(inv,list),"D1 inventory not verified.")
    found=[b for b in inv if b.get("name")==name]
    need(len(found)<=1,"Dedicated database has an ambiguous name.")
    if found:
        key=found[0].get("uuid","")
        need(cf.UUID.fullmatch(key),"D1 ID not verified.")
        need(query(aid,key,"SELECT name FROM n3_protected_marker")==[{"name":name}],"Refusing D1 database without required matching ownership marker.")
    else:
        b=api("POST",uri,{"name":name})
        key=b.get("uuid","")
        need(cf.UUID.fullmatch(key),"D1 creation has no verified ID.")
        query(aid,key,"CREATE TABLE n3_protected_marker (name TEXT PRIMARY KEY)")
        query(aid,key,f"INSERT INTO n3_protected_marker (name) VALUES ('{name}')")
    for sql in (HERE/migration).read_text().split(";"):
        if sql.strip():query(aid,key,sql.strip())
    return key

def script_uri(aid,name):return f"/accounts/{aid}/workers/scripts/{name}"
def checked_script(aid,name):
    out=api("GET",script_uri(aid,name)+"/settings",missing=True)
    if out is not None:need(isinstance(out,dict) and any(b.get("name")==MARK and b.get("text")==name for b in out.get("bindings",[])),"Worker name collision; none replaced.")
    return out
def routes(zid,name,pattern):
    uri=f"/zones/{zid}/workers/routes"
    found=api("GET",uri)
    need(isinstance(found,list),"Cannot inspect existing routes.")
    exact=[r for r in found if cf.route_pattern(r)==pattern]
    need(len(exact)<=1 and all(r.get("script")==name for r in exact),"Exact route already belongs to another Worker.")
    need(all(cf.route_pattern(r)==pattern for r in found if r.get("script")==name),"Worker was bound to unexpected routes; no changes applied.")
    return uri,exact

def txt(k,v,secret=False):return {"name":k,"type":"secret_text" if secret else "plain_text","text":v}
def d1(name,key):return {"type":"d1","name":name,"id":key}
def upload(aid,name,main,modules,bindings):
    meta={"compatibility_date":"2025-01-01","main_module":main,"bindings":bindings+[txt(MARK,name)],"observability":{"enabled":False}}
    boundary="----cf-n3-protected-"+secrets.token_hex(18)
    out=[]
    for label,filename,mime,b in [("metadata","metadata.json","application/json",json.dumps(meta).encode()),*[(n,n,"application/javascript+module",s.encode()) for n,s in modules]]:
        out += [f'--{boundary}\r\nContent-Disposition: form-data; name="{label}"; filename="{filename}"\r\nContent-Type: {mime}\r\n\r\n'.encode(),b,b"\r\n"]
    out += [f"--{boundary}--\r\n".encode()]
    api("PUT",script_uri(aid,name),b"".join(out),"multipart/form-data; boundary="+boundary)
    sub=script_uri(aid,name)+"/subdomain"
    api("POST",sub,{"enabled":False,"previews_enabled":False})
    aliases=api("GET",sub)
    need(isinstance(aliases,dict) and aliases.get("enabled") is False and aliases.get("previews_enabled") is False,"Worker aliases have not been verified disabled. Route not added.")

def route_set(zid,name,pattern):
    uri,exact=routes(zid,name,pattern)
    if not exact:api("POST",uri,{"pattern":pattern,"script":name})
    _,check=routes(zid,name,pattern)
    need(len(check)==1,"Exact isolated route was not verified.")

def manifest():
    try:
        raw=base64.b64decode(binding("N3_UPLOAD_MANIFEST_GZ_B64"),validate=True)
        with gzip.GzipFile(fileobj=io.BytesIO(raw)) as f: data=f.read(150001)
        need(0<len(data)<=150000,"Compressed allowlist has bad size.")
        text=data.decode(); j=json.loads(text)
    except (ValueError,OSError):
        raise cf.Remote("Invalid compressed metadata-only upload allowlist.")
    except json.JSONDecodeError:
        raise cf.Remote("Invalid upload allowlist JSON.")
    need(isinstance(j,dict) and set(j)=={"release","manifestSha256","files"},"Non-manifest input refused.")
    need(RID.fullmatch(str(j["release"])) and SIG.fullmatch(str(j["manifestSha256"])),"Bad release or digest.")
    need(isinstance(j["files"],list) and 0<len(j["files"])<=300,"Bad asset list.")
    for f in j["files"]:
        need(isinstance(f,dict) and set(f)=={"key","size","sha256","parts"} and re.fullmatch(r"course/[a-zA-Z0-9._/-]{1,240}",str(f["key"])) and isinstance(f["size"],int) and 0<f["size"]<=16*1024*1024 and SIG.fullmatch(str(f["sha256"])) and isinstance(f["parts"],list) and len(f["parts"])==(f["size"]+49151)//49152 and all(SIG.fullmatch(str(p)) for p in f["parts"]),"Allowlist has invalid format or extra data.")
    need(j["release"]==binding("N3_COURSE_RELEASE") and j["manifestSha256"]==binding("N3_COURSE_MANIFEST_SHA"),"Pinned release or digest differs from protected shell.")
    return text,hashlib.sha256(data).hexdigest()

def main():
    mode=sys.argv[1] if len(sys.argv)==2 else ""
    need(mode in ("protected","importer","retire-importer"),"Select protected, importer, or retire-importer.")
    need(binding("N3_PROTECTED_DEPLOY_APPROVED")=="1","No explicit protected deployment approval flag.")
    need(binding("GITHUB_REPOSITORY")=="kulhunter/dantagle" and binding("GITHUB_REF")=="refs/heads/feature/la-norma-de-3-flow-sandbox","Unexpected repository ref; stopped.")
    need(12<=len(binding("CLOUDFLARE_API_TOKEN"))<512,"Missing Cloudflare token.")
    aid,zid=ids()
    stage=name= MAIN_SCRIPT if mode=="protected" else IMPORT_SCRIPT
    pattern="dantagle.cl"+(MAIN_PATH if mode=="protected" else IMPORT_PATH)+"*"
    marker=checked_script(aid,name)
    uri,exact=routes(zid,name,pattern)
    if mode=="retire-importer":
        if marker is not None:
            if exact:
                rid=exact[0].get("id","")
                need(cf.HEX32.fullmatch(rid),"Unexpected importer route ID syntax.")
                api("DELETE",uri+"/"+rid)
            api("DELETE",script_uri(aid,name))
        elif exact:raise cf.Remote("Importer state unclear; route not deleted.")
        _,after=routes(zid,name,pattern)
        need(not after and checked_script(aid,name) is None,"Importer removal not verified.")
        print("Temporary importer and route absent. Asset database untouched.")
        return
    release=binding("N3_COURSE_RELEASE"); sha=binding("N3_COURSE_MANIFEST_SHA")
    need(RID.fullmatch(release) and SIG.fullmatch(sha),"Missing private release metadata.")
    if mode=="protected":
        need(len(binding("N3_PROTECTED_RATE_KEY"))>=32,"Missing dedicated protection rate secret.")
        orders=database(aid,ORDERS_NAME,"secure-session/schema.sql"); assets=database(aid,ASSETS_NAME,"private-assets.sql")
        upload(aid,name,"protected-disabled-entry.mjs",[
            ("protected-disabled-entry.mjs",(HERE/"protected-disabled-entry.mjs").read_text()),
            ("protected-core.mjs",(HERE/"secure-session/worker.mjs").read_text()),
            ("private-assets.mjs",(HERE/"private-assets.mjs").read_text()),
        ],[d1("ORDERS",orders),d1("COURSE_ASSETS",assets),txt("COURSE_RELEASE",release),txt("COURSE_MANIFEST_SHA",sha),txt("N3_PROTECTED_RATE_KEY",binding("N3_PROTECTED_RATE_KEY"),True)])
    else:
        need(SIG.fullmatch(binding("N3_UPLOAD_BEARER_SHA256")),"Missing temporary uploader digest. Raw secret must not be provided.")
        now=int(time.time())
        start=int(binding("N3_UPLOAD_START") or "0");expires=int(binding("N3_UPLOAD_EXPIRES") or "0")
        need(0<start<=now<expires and expires-start<=3600,"Importer lease invalid or already expired.")
        m,rawsha=manifest()
        assets=database(aid,ASSETS_NAME,"private-assets.sql")
        importer='import {uploadWorker} from "./private-assets-upload.mjs";\nexport default uploadWorker('+json.dumps(m)+');\n'
        upload(aid,name,"temporary-importer.mjs",[
            ("temporary-importer.mjs",importer),
            ("private-assets-upload.mjs",(HERE/"private-assets-upload.mjs").read_text()),
        ],[d1("COURSE_ASSETS",assets),txt("COURSE_UPLOAD_ENABLED","1"),txt("COURSE_UPLOAD_ORIGIN",ORIGIN),txt("COURSE_UPLOAD_PREFIX",IMPORT_PATH),txt("COURSE_UPLOAD_START",str(start)),txt("COURSE_UPLOAD_EXPIRES",str(expires)),txt("COURSE_UPLOAD_BEARER_SHA256",binding("N3_UPLOAD_BEARER_SHA256"),True),txt("COURSE_UPLOAD_MANIFEST_SHA256",rawsha)])
    route_set(zid,name,pattern)
    print("Isolated "+mode+" route and private bindings verified. No Flow secrets, payment operation, private asset bytes or billing changes in this deployment.")

if __name__=="__main__":
    try:main()
    except (cf.Remote, ValueError) as e:
        print(str(e) if isinstance(e,cf.Remote) else "Invalid deployment metadata. No further operation performed.",file=sys.stderr)
        sys.exit(1)
