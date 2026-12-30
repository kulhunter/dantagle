#!/usr/bin/env python3
"""Explicitly approved deploy for a synthetic isolated Flow sandbox, never live sales."""
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import subprocess
import sys
import tempfile
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener

HERE=Path(__file__).resolve().parent
SITE="dantagle.cl"
SCRIPT="dantagle-norma3-flow-sandbox-r1"
DB="dantagle-norma3-flow-sandbox-r1"
ROUTE=SITE+"/la-norma-de-3/pago-sandbox/*"
MARK="norma3-sandbox-fixture-r1"
API="https://api.cloudflare.com/client/v4"
HEX32=re.compile(r"[0-9a-f]{32}")
UUID=re.compile(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}")
class Remote(Exception): pass
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
opener=build_opener(NoRedirect)

def binding(k): return os.environ.get(k,"").strip()
def need(ok,msg):
    if not ok: raise Remote(msg)
def api(method,path,content=None,mime=None,missing=False):
    # Never print provider bodies, env, auth headers, receipt identifiers or payloads.
    headers={"Authorization":"Bearer "+binding("CLOUDFLARE_API_TOKEN"),"Accept":"application/json"}
    if isinstance(content,(dict,list)): content=json.dumps(content).encode(); mime="application/json"
    if mime:headers["Content-Type"]=mime
    req=Request(API+path,method=method,data=content,headers=headers)
    try:
        with opener.open(req,timeout=30) as res:
            data=json.loads(res.read(4_000_000))
    except HTTPError as e:
        if e.code==404 and missing:return None
        raise Remote(f"{method} was rejected by Cloudflare (HTTP {e.code}).")
    except (OSError, ValueError):
        raise Remote(f"Cloudflare {method} failed. State may be partial; inspect before rerunning.")
    need(isinstance(data,dict) and data.get("success") is True, f"Cloudflare {method} returned failure.")
    return data.get("result")

def upload(account,dbid):
    with tempfile.TemporaryDirectory() as out:
        subprocess.run([sys.executable,str(HERE/"build-sandbox.py"),out],check=True)
        files=[(n,(Path(out)/n).read_bytes()) for n in ("sandbox-entry.mjs","sandbox-core.mjs")]
    bindings=[{"type":"d1","name":"ORDERS","id":dbid},{"type":"plain_text","name":"SANDBOX_ISOLATION","text":MARK}]
    for name in ("FLOW_SANDBOX_API_KEY","FLOW_SANDBOX_SECRET_KEY","STAFF_PASS_SHA256","RATE_KEY"):
        bindings.append({"type":"secret_text","name":name,"text":binding(name)})
    md=json.dumps({"compatibility_date":"2025-01-01","main_module":"sandbox-entry.mjs","bindings":bindings,"observability":{"enabled":False}}).encode()
    token="----cf-norma3-"+secrets.token_hex(18)
    form=[]
    for name,body,mime,filename in [("metadata",md,"application/json","metadata.json"),*[(n,p,"application/javascript+module",n) for n,p in files]]:
        form += [f"--{token}\r\nContent-Disposition: form-data; name=\"{name}\"; filename=\"{filename}\"\r\nContent-Type: {mime}\r\n\r\n".encode(),body,b"\r\n"]
    form += [f"--{token}--\r\n".encode()]
    api("PUT",f"/accounts/{account}/workers/scripts/{SCRIPT}",b"".join(form),"multipart/form-data; boundary="+token)

def query(account,dbid,sql):
    ret=api("POST",f"/accounts/{account}/d1/database/{dbid}/query",{"sql":sql})
    need(isinstance(ret,list) and len(ret)==1 and ret[0].get("success") is True,"D1 statement was not verified.")
    return ret[0].get("results",[])

def route_pattern(item):
    return str(item.get("pattern","")).removeprefix("https://")

def main():
    need(binding("COURSE_SANDBOX_DEPLOY_APPROVED")=="1","No explicit sandbox deployment authorization flag set.")
    need(binding("GITHUB_REPOSITORY")=="kulhunter/dantagle" and binding("GITHUB_REF")=="refs/heads/feature/la-norma-de-3-flow-sandbox","Unexpected repo or branch. No operations executed.")
    for k in ("CLOUDFLARE_API_TOKEN","FLOW_SANDBOX_API_KEY","FLOW_SANDBOX_SECRET_KEY"):
        need(12<=len(binding(k))<512,f"Missing/invalid {k}.")
    need(re.fullmatch(r"[0-9a-f]{64}",binding("STAFF_PASS_SHA256")) is not None,"Missing/invalid staff digest.")
    need(len(binding("RATE_KEY"))>=32,"Missing/invalid dedicated rate secret.")
    zones=api("GET","/zones?name=dantagle.cl&status=active&per_page=10")
    zones=[z for z in zones if z.get("name")==SITE and z.get("status")=="active"]
    need(len(zones)==1,"No single exact active site zone.")
    zone=zones[0].get("id",""); acct=zones[0].get("account",{}).get("id","")
    need(HEX32.fullmatch(zone) and HEX32.fullmatch(acct),"Could not resolve verified site/account.")
    base=f"/accounts/{acct}"
    routes_path=f"/zones/{zone}/workers/routes"
    routes=api("GET",routes_path)
    need(isinstance(routes,list),"Failed to verify route inventory.")
    same=[r for r in routes if route_pattern(r)==ROUTE]
    need(len(same)<=1 and all(r.get("script")==SCRIPT for r in same),"Isolated route has a different owner; stopped.")
    configs=api("GET",f"{base}/workers/scripts/{SCRIPT}/settings",missing=True)
    if configs is not None:
        need(isinstance(configs,dict) and any(b.get("name")=="SANDBOX_ISOLATION" and b.get("text")==MARK for b in configs.get("bindings",[])),"Reserved Worker exists without our isolation marker; do not replace.")
    existing=api("GET",f"{base}/d1/database?name={DB}&per_page=20")
    need(isinstance(existing,list),"D1 inventory not verified.")
    candidates=[d for d in existing if d.get("name")==DB]
    need(len(candidates)<=1,"Sandbox database name is ambiguous.")
    if not candidates:
        database=api("POST",base+"/d1/database",{"name":DB})
        dbid=database.get("uuid","")
        need(UUID.fullmatch(dbid),"D1 ID not verified.")
        query(acct,dbid,"CREATE TABLE n3_sandbox_marker (name TEXT PRIMARY KEY)")
        query(acct,dbid,"INSERT INTO n3_sandbox_marker(name) VALUES ('"+MARK+"')")
    else:
        dbid=candidates[0].get("uuid","")
        need(UUID.fullmatch(dbid),"D1 ID not verified.")
        need(query(acct,dbid,"SELECT name FROM n3_sandbox_marker") == [{"name":MARK}],"Reserved D1 database has no isolation marker; do not change.")
    for sql in (HERE/"schema.sql").read_text().split(";"):
        if sql.strip():query(acct,dbid,sql.strip())
    upload(acct,dbid)
    sub=f"{base}/workers/scripts/{SCRIPT}/subdomain"
    api("POST",sub,{"enabled":False,"previews_enabled":False})
    aliases=api("GET",sub)
    need(isinstance(aliases,dict) and aliases.get("enabled") is False and aliases.get("previews_enabled") is False,"Could not verify worker preview/default domains were disabled. Route not changed.")
    if not same:api("POST",routes_path,{"pattern":ROUTE,"script":SCRIPT})
    verify=api("GET",routes_path)
    need(any(route_pattern(r)==ROUTE and r.get("script")==SCRIPT for r in verify),"Cannot verify isolated route.")
    print("Authorized fixture-only sandbox deployed on the isolated route. No real course, R2, production Flow, or billing settings were touched.")

if __name__=="__main__":
    try:main()
    except (Remote, subprocess.CalledProcessError) as err:
        if isinstance(err,Remote):print(str(err),file=sys.stderr)
        else:print("Local synthetic build failed.",file=sys.stderr)
        sys.exit(1)
