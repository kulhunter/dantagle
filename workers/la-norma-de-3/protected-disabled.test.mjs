import { mkdtempSync,writeFileSync,copyFileSync,rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const dir=mkdtempSync(join(tmpdir(),"n3-protected-"));
const URL="https://dantagle.cl/la-norma-de-3/pago/";
try{
 for(const [s,d] of [["protected-disabled-entry.mjs","protected-disabled-entry.mjs"],["private-assets.mjs","private-assets.mjs"],["secure-session/worker.mjs","protected-core.mjs"]])copyFileSync(s,join(dir,d));
 const mod=(await import(pathToFileURL(join(dir,"protected-disabled-entry.mjs")).href)).default;
 const env={FLOW_API_KEY:"ignored",FLOW_SECRET_KEY:"ignored",CHECKOUT_ENABLED:"1",FLOW_LAUNCH_VERIFIED:"1",
   ORDERS:{prepare(){throw new Error("does not check purchase state in disabled mode");}},
   COURSE_ASSETS:{prepare(){throw new Error("must never read lesson bytes in disabled shell");}},
   COURSE_RELEASE:"valid-release-id",COURSE_MANIFEST_SHA:"a".repeat(64)};
 const invoke=(p,args={})=>mod.fetch(new Request(URL+p,args),env);
 assert.deepEqual(await (await invoke("disponibilidad")).json(),{available:false,amount:7990,currency:"CLP"});
 for(const p of ["start","confirmar","volver"])assert.equal((await invoke(p,{method:"POST"})).status,503);
 for(const p of ["aula/","aula/lecciones/01.mp4","aula/ejemplos/01-demostracion.mp4","aula/taller/03-solapa.mp4","descarga"]){
  const r=await invoke(p,{headers:{Cookie:"norma3_access="+"A".repeat(43),Range:"bytes=0-10"}});
  assert.equal(r.status,401);assert.equal(r.headers.get("Cache-Control"),"private, no-store");
  assert.equal((await invoke(p,{method:"HEAD"})).status,401);
 }
 console.log("Protected shell disabled under forced flags; every direct file denied.");
} finally {rmSync(dir,{recursive:true,force:true});}
