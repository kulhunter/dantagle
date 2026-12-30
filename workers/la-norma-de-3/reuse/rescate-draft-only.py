#!/usr/bin/env python3
"""Prepare or upload a non-serving version from the exact active Rescate version.
No deployment, aliases, routes, bindings mutations, purchases or raw secrets printed.
"""
import base64
import hashlib
import importlib.util
import json
from pathlib import Path, PurePosixPath
import re
import sys

REUSE=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("cf_transport",REUSE.parent/"deploy-sandbox.py")
cf=importlib.util.module_from_spec(spec)
spec.loader.exec_module(cf)
api,need,binding=cf.api,cf.need,cf.binding
LIVE="dantagle-rescate"

def current(account):
    reply=api("GET",f"/accounts/{account}/workers/scripts/{LIVE}/deployments")
    d=reply.get("deployments") if isinstance(reply,dict) else reply
    need(isinstance(d,list) and d,"Existing deployment could not be identified.")
    v=d[0].get("versions")
    need(isinstance(v,list) and len(v)==1 and v[0].get("percentage")==100,"Existing traffic is not one version at 100%; do not draft.")
    live=v[0].get("version_id","")
    need(cf.UUID.fullmatch(live),"Invalid active version ID; stopped.")
    return live

def proposal(baseline,pin):
    need(baseline.get("id")==pin,"Version endpoints did not return the active pinned version.")
    need(not any(baseline.get(k) for k in ("assets","body_part","containers","migrations")),"Live source uses advanced settings requiring manual version review.")
    old_exports=baseline.get("exports") or {}
    need(isinstance(old_exports,dict) and set(old_exports)<= {"default"},"Existing custom exports need separate review.")
    old_settings=[k for k in ("cache_options","compatibility_date","compatibility_flags","limits","observability","placement","usage_model") if baseline.get(k) is not None]
    modules=baseline.get("modules");main=baseline.get("main_module")
    need(isinstance(main,str) and main and isinstance(modules,list) and 1<=len(modules)<=100,"Active module metadata missing or invalid.")
    safe=re.compile(r"[A-Za-z0-9_.@-]+(?:/[A-Za-z0-9_.@-]+)*")
    need(all(isinstance(m,dict) and safe.fullmatch(str(m.get("name",""))) and ".." not in m["name"].split("/") and isinstance(m.get("content_type"),str) and isinstance(m.get("content_base64"),str) for m in modules),"Active module content missing or invalid.")
    names=[m["name"] for m in modules]
    need(len(set(names))==len(names) and main in names,"Active module names conflict.")
    existing=baseline.get("bindings")
    need(isinstance(existing,list),"Exact-version binding names unavailable.")
    by_name={item.get("name"):item.get("type") for item in existing if isinstance(item,dict)}
    need(len(by_name)==len(existing) and all(isinstance(k,str) and k for k in by_name),"Malformed live binding map.")
    need(all(by_name.get(k)=="secret_text" for k in ("FLOW_SECRET_KEY","FLOW_API_KEY")),"Live Flow secret binding types could not be confirmed.")
    addname=str(PurePosixPath(main).parent/"norma3-flow-rpc.mjs")
    need(addname not in names,"Norma3 module already present; inspect version, do not duplicate.")
    result={k:baseline[k] for k in old_settings}
    if old_exports:
       # The GET object marks exports with control-plane metadata; preserve only request-supported worker cache.
       e=old_exports.get("default") or {}
       need(e.get("type") in (None,"worker"),"Unsupported live default export type.")
       result["exports"]={"default":{k:e[k] for k in ("type","cache") if e.get(k) is not None},"Norma3Flow":{"type":"worker"}}
    else:
       result["exports"]={"default":{"type":"worker"},"Norma3Flow":{"type":"worker"}}
    result.update(annotations={"workers/message":"Private Norma3 Flow RPC draft only; inherited exact active Rescate configuration.","workers/tag":"n3-private-rpc-draft"},main_module=main,
      bindings=[{"name":name,"type":"inherit","version_id":pin} for name in by_name])
    new=[]
    for m in modules:
       entry={k:m[k] for k in ("name","content_type","content_base64")}
       original=base64.b64decode(entry["content_base64"],validate=True)
       if m["name"]==main:
           need(entry["content_type"] in ("application/javascript+module","text/javascript+module"),"Unsupported live entrypoint module format.")
           need(b"Norma3Flow" not in original,"Norma3 entrypoint seems to exist; stop to review.")
           augmented=original+b"\n\n"+(REUSE/"norma3-rescate-append.mjs").read_bytes()
           need(augmented.startswith(original),"Active handler bytes changed.")
           entry["content_base64"]=base64.b64encode(augmented).decode()
       new.append(entry)
    new.append({"name":addname,"content_type":"application/javascript+module","content_base64":base64.b64encode((REUSE/"norma3-flow-rpc.mjs").read_bytes()).decode()})
    result["modules"]=new
    return result

def diagnostic_proposal(baseline,original,pin):
    need(baseline.get("id")==pin and original.get("id")=="c109ec5e-1cf9-4e88-adba-7c86aab25404","Exact live and original version identities required.")
    main=baseline.get("main_module")
    old=original.get("modules",[])
    live=baseline.get("modules",[])
    addname=str(PurePosixPath(main).parent/"norma3-flow-rpc.mjs")
    need(main==original.get("main_module") and len(old)==1 and old[0].get("name")==main and len(live)==2 and {x.get("name") for x in live}=={main,addname},"Unexpected deployed module layout.")
    raw=base64.b64decode(old[0]["content_base64"],validate=True)
    joined=base64.b64decode(next(x["content_base64"] for x in live if x["name"]==main),validate=True)
    suffix=joined[len(raw):]
    need(joined.startswith(raw) and suffix.count(b"export class Norma3Flow")==1 and b"norma3-flow-rpc.mjs" in suffix and len(suffix)<1200,"Deployed default source could not be separated from the known appended module.")
    need({b["name"]:b["type"] for b in original["bindings"]}=={b["name"]:b["type"] for b in baseline["bindings"]},"Active settings differ from original reviewed binding names/types.")
    result=proposal(original,original["id"])
    result["bindings"]=[{"name":b["name"],"type":"inherit","version_id":pin} for b in baseline["bindings"]]
    result["annotations"]={"workers/message":"Norma3 read-only diagnosis RPC draft; original legacy handler preserved.","workers/tag":"n3-rpc-diagnostic"}
    return result

def main():
    verb=sys.argv[1] if len(sys.argv)==2 else ""
    need(verb in ("inspect","upload-draft","upload-diagnostic"),"Use inspect, upload-draft or upload-diagnostic only.")
    need(12<=len(binding("CLOUDFLARE_API_TOKEN"))<512,"Missing scoped API token.")
    need(binding("GITHUB_REPOSITORY")=="kulhunter/dantagle","Unexpected checkout repository.")
    if verb.startswith("upload-"):
      need(binding("N3_RESCATE_DRAFT_UPLOAD_APPROVED")=="1" and binding("GITHUB_REF")=="refs/heads/feature/la-norma-de-3-flow-sandbox","Draft upload not explicitly approved for the expected branch.")
    zones=api("GET","/zones?name=dantagle.cl&status=active&per_page=10")
    z=[x for x in zones if x.get("name")=="dantagle.cl" and x.get("status")=="active"]
    need(len(z)==1,"One exact active Cloudflare zone could not be proven.")
    a=(z[0].get("account") or {}).get("id","")
    need(cf.HEX32.fullmatch(a),"Missing verified account identity.")
    pin=current(a)
    if verb.startswith("upload-"):need(binding("N3_RESCATE_BASE_VERSION")==pin,"Current traffic differs from reviewed active version.")
    base=f"/accounts/{a}/workers/workers/{LIVE}/versions"
    baseline=api("GET",base+f"/{pin}?include=modules")
    if verb=="upload-diagnostic":
      need(pin=="d99c72ab-2a05-4e70-b8ba-8a321caafe62","Active production adapter no longer matches reviewed version.")
      original=api("GET",base+"/c109ec5e-1cf9-4e88-adba-7c86aab25404?include=modules")
      body=diagnostic_proposal(baseline,original,pin)
    else:
      body=proposal(baseline,pin)
    summary={"active_version":pin,"entry_module":body["main_module"],"module_count":len(body["modules"]),"inherited_binding_count":len(body["bindings"]),"default_source_sha256":hashlib.sha256(base64.b64decode(next(m["content_base64"] for m in baseline["modules"] if m["name"]==body["main_module"]))).hexdigest(),"mutated":False}
    if verb.startswith("upload-"):
      need(current(a)==pin,"Traffic changed while preparing; no draft uploaded.")
      out=api("POST",base,body)
      draft=out.get("id","")
      need(cf.UUID.fullmatch(draft) and draft!=pin,"Draft id not verified.")
      verify=api("GET",base+"/"+draft)
      expected={b["name"]:b["type"] for b in baseline["bindings"]}
      granted=verify.get("bindings")
      need(isinstance(granted,list) and len(granted)==len(expected) and {b.get("name"):b.get("type") for b in granted}==expected,"Draft binding names/types differ; do not deploy.")
      need(set(verify.get("exports") or {})=={"default","Norma3Flow"} and all(x.get("type")=="worker" for x in verify["exports"].values()),"Draft entrypoints unverified; do not deploy.")
      need(current(a)==pin,"Active traffic changed unexpectedly; review now.")
      summary.update(created_nonserving_version=draft,active_traffic_unchanged=True)
    print(json.dumps(summary))
if __name__=="__main__":
    try:main()
    except (cf.Remote, ValueError, TypeError, KeyError):
      # Never print underlying response/environment/settings.
      print("Rescate draft preflight stopped safely. No deployment has been requested.",file=sys.stderr)
      sys.exit(1)
