#!/usr/bin/env python3
"""Update only the pinned protected course Worker. No Flow requests."""
import base64, importlib.util, json, re, sys, time
from pathlib import Path
HERE=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("cf",HERE.parent/"deploy-sandbox.py")
cf=importlib.util.module_from_spec(spec)
spec.loader.exec_module(cf)
api,need,env=cf.api,cf.need,cf.binding
SCRIPT="dantagle-norma3-protected-shell-r1"
ROUTE="dantagle.cl/la-norma-de-3/pago/*"
LEGACY={"ORDERS":"d1","COURSE_ASSETS":"d1","COURSE_RELEASE":"plain_text","COURSE_MANIFEST_SHA":"plain_text","N3_PROTECTED_RATE_KEY":"secret_text","N3_ISOLATED_WORKER_LABEL":"plain_text"}
RPC={"type":"service","name":"N3_RESCATE_FLOW","service":"dantagle-rescate","environment":"production","entrypoint":"Norma3Flow"}
APPROVAL="unpaid-live-intent-and-mocked-delivery"
def active(a,script):
 out=api("GET",f"/accounts/{a}/workers/scripts/{script}/deployments")
 d=out.get("deployments") if isinstance(out,dict) else out
 v=d[0].get("versions") if isinstance(d,list) and d else None
 need(v and len(v)==1 and v[0]["percentage"]==100 and cf.UUID.fullmatch(v[0]["version_id"]),"Single active version not proven.")
 return v[0]["version_id"]
def summary(raw):
 return {b["name"]:b["type"] for b in raw.get("bindings",[])}
def main():
 mode=sys.argv[1]
 need(mode in ("inspect","staff","open","rollback"),"Invalid operation.")
 need(env("GITHUB_REPOSITORY")=="kulhunter/dantagle","Unexpected repository.")
 zones=api("GET","/zones?name=dantagle.cl&status=active&per_page=10")
 z=[x for x in zones if x.get("name")=="dantagle.cl" and x.get("status")=="active"]
 need(len(z)==1,"No exact active zone.")
 a=z[0]["account"]["id"]; zone=z[0]["id"]
 need(cf.HEX32.fullmatch(a) and cf.HEX32.fullmatch(zone),"Invalid account or zone.")
 routes=api("GET",f"/zones/{zone}/workers/routes")
 patterns=[r.get("pattern","").removeprefix("https://") for r in routes if r.get("script")==SCRIPT]
 need(patterns==[ROUTE],"Exact sole protected route was not verified.")
 pin=active(a,SCRIPT)
 cfworkers=f"/accounts/{a}/workers/workers/{SCRIPT}/versions"
 version=api("GET",cfworkers+"/"+pin)
 names=summary(version)
 if mode=="inspect":
  print(json.dumps({"pin":pin,"bindings":names,"legacy_version":active(a,"dantagle-rescate")}));return
 need(env("GITHUB_REF")=="refs/heads/feature/la-norma-de-3-flow-sandbox" and env("N3_COURSE_ACTIVATION_MODE")==mode,"Operation not explicitly authorized for this branch.")
 need(env("N3_COURSE_ACTIVE_VERSION")==pin,"Active version differs from reviewed pin.")
 target_base=env("N3_COURSE_CLOSED_BASE")
 need(cf.UUID.fullmatch(target_base),"Original closed version not pinned.")
 closed=api("GET",cfworkers+"/"+target_base)
 baseline=summary(closed)
 required=LEGACY
 need(baseline==required,"Unexpected original protected binding map.")
 if mode=="rollback":
  target=target_base
 else:
  need(env("N3_RESCATE_ACTIVE_VERSION")==active(a,"dantagle-rescate"),"Named RPC deployment version mismatch.")
  if mode=="staff":need(pin==target_base,"Staff trial must start from the original closed version.")
  if mode=="open":need(env("N3_COURSE_VALIDATION")==APPROVAL and names.get("N3_STAFF_INTENT_DIGEST")=="secret_text" and names.get("N3_RESCATE_FLOW")=="service","Private unpaid Flow validation not attested on staff version.")
  bindings=[{"name":k,"type":"inherit","version_id":target_base} for k in baseline]+[RPC]
  expected=dict(baseline,N3_RESCATE_FLOW="service")
  def add(name,value,secret=False):
   typ="secret_text" if secret else "plain_text"
   bindings.append({"name":name,"text":value,"type":typ});expected[name]=typ
  if mode=="staff":
   digest=env("N3_STAFF_INTENT_DIGEST");exp=int(env("N3_STAFF_INTENT_EXPIRES"))
   need(re.fullmatch("[0-9a-f]{64}",digest) and int(time.time())+60<exp<=int(time.time())+3600,"Staff digest/expiry invalid.")
   add("N3_STAFF_INTENT_DIGEST",digest,True);add("N3_STAFF_INTENT_EXPIRES",str(exp))
   if env("N3_STAFF_ALLOW_NEW_INTENT")=="1":
    add("N3_STAFF_CREATE_ENABLED","1")
   else:
    start=int(env("N3_DIAG_FROM"));end=int(env("N3_DIAG_UNTIL"));now=int(time.time())
    need(now-86400<=start<end<=now and end-start<=180,"Invalid window for scoped read-only diagnosis.")
    add("N3_DIAG_FROM",str(start));add("N3_DIAG_UNTIL",str(end))
  else:
   add("N3_PUBLIC_CHECKOUT","true");add("N3_RELEASE_GATE",APPROVAL)
  settings={k:closed[k] for k in ("compatibility_date","compatibility_flags","observability","usage_model","limits","placement","cache_options") if closed.get(k) is not None}
  modules=[("reuse/protected-service-entry.mjs",HERE/"protected-service-entry.mjs"),("reuse/service-core/worker.mjs",HERE/"service-core/worker.mjs"),("private-assets.mjs",HERE.parent/"private-assets.mjs")]
  body=dict(settings,main_module=modules[0][0],exports={"default":{"type":"worker"}},bindings=bindings,
   annotations={"workers/message":"Protected course production "+mode,"workers/tag":"n3-protected-"+mode},modules=[{"name":n,"content_type":"application/javascript+module","content_base64":base64.b64encode(p.read_bytes()).decode()} for n,p in modules])
  need(active(a,SCRIPT)==pin,"Unexpected traffic change before version upload.")
  target=api("POST",cfworkers,body)["id"]
  need(cf.UUID.fullmatch(target) and target!=pin,"Candidate version not identified.")
  verify=api("GET",cfworkers+"/"+target)
  need(summary(verify)==expected,"Candidate binding names/types mismatch, not deployed.")
  service=next(b for b in verify["bindings"] if b["name"]==RPC["name"])
  need(all(service.get(k)==RPC[k] for k in ("service","entrypoint")),"Named service destination not confirmed.")
 need(active(a,SCRIPT)==pin,"Unexpected traffic change before deployment.")
 api("POST",f"/accounts/{a}/workers/scripts/{SCRIPT}/deployments",{"strategy":"percentage","versions":[{"version_id":target,"percentage":100}],"annotations":{"workers/message":"Protected course "+mode}})
 need(active(a,SCRIPT)==target,"New active version not verified; inspect immediately.")
 print(json.dumps({"operation":mode,"old_version":pin,"active_version":target,"no_payment_requested":True}))
if __name__=="__main__":
 try:main()
 except (cf.Remote, ValueError, TypeError, KeyError, IndexError):
  print("Protected course operation stopped; re-run inspect to verify active version.",file=sys.stderr);sys.exit(1)
