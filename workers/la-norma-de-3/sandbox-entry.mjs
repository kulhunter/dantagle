import { worker, signed } from "./sandbox-core.mjs";

const ORIGIN = "https://dantagle.cl";
const BASE = "/la-norma-de-3/pago-sandbox/";
const ZIP = "La-Norma-de-3-Curso.zip";
const enc = new TextEncoder();
// Only generated fixture text; never a copy of real sale assets. Readiness uses this map.
const DATA = new Map(Object.entries({
  "course/index.html":"<!doctype html><html lang='es'><meta charset='utf-8'><title>Solo fixture de sandbox</title><h1>El pago de prueba desbloqueó este archivo sintético</h1><p>No hay materiales del curso en este entorno.</p><p><a href='../estado'>Estado</a> <a href='" + ZIP + "'>ZIP de prueba</a></p>",
  "course/estudio.js":";/* fixture de prueba */",
  "course/estudio.css":"/* fixture de prueba */",
  "course/lecciones/01.mp4":"Fixture de prueba, no video.",
}).map(([k,v])=>[k,enc.encode(v)]));
// A generated ZIP containing only 'sandbox-fixture.txt', never user materials.
DATA.set("course/"+ZIP,Uint8Array.from(atob("__SANDBOX_FIXTURE_BASE64__"),c=>c.charCodeAt(0)));
const fixture = Object.freeze({
  async head(k){const bytes=DATA.get(k);return bytes?{size:bytes.length}:null;},
  async get(k,o){const b=DATA.get(k);if(!b)return null;const r=o?.range;return {body:new Response(r?b.slice(r.offset,r.offset+r.length):b).body};},
});
const common={ "Cache-Control":"private, no-store", "X-Robots-Tag":"noindex, nofollow", "Referrer-Policy":"no-referrer", "X-Content-Type-Options":"nosniff" };
function refuse(text,status, extra={}){return new Response(text,{status,headers:{...common,"Content-Type":"text/plain; charset=utf-8",...extra}});}
async function auth(req, env){
 const expected=env.STAFF_PASS_SHA256;
 if(typeof expected!=="string"||!/^[0-9a-f]{64}$/.test(expected))return false;
 const h=req.headers.get("Authorization")||"";
 if(h.length>720||!h.startsWith("Basic "))return false;
 let user,pass;
 try {const pair=atob(h.slice(6));const sep=pair.indexOf(":");user=pair.slice(0,sep);pass=pair.slice(sep+1);}catch{return false;}
 if(user!=="staff"||!/^[A-Za-z0-9_-]{43,86}$/.test(pass))return false;
 const hash=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(pass)));
 const known=Uint8Array.from(expected.match(/../g),x=>parseInt(x,16));
 let diff=0;for(let i=0;i<hash.length;i++)diff|=hash[i]^known[i];
 return diff===0;
}
async function diagnose(env,wantPost){
 const endpoint="https://sandbox.flow.cl/api/payment/getStatus";
 const report={status:0,json:false,locationStaysSandbox:false};
 try {
  const qs=await signed(env.FLOW_SANDBOX_SECRET_KEY,{apiKey:env.FLOW_SANDBOX_API_KEY,token:"synthetic-n3-does-not-exist"});
  const r=await fetch(endpoint+"?"+qs,{method:"GET",redirect:"manual",headers:{Accept:"application/json"},signal:AbortSignal.timeout(8000)});
  report.status=r.status;
  report.json=/^application\/json(?:;|$)/i.test(r.headers.get("Content-Type")||"");
  const loc=r.headers.get("Location");
  if(loc){const target=new URL(loc,endpoint);report.locationStaysSandbox=target.origin==="https://sandbox.flow.cl"&&!target.username&&!target.password;}
  await r.body?.cancel();
 }catch{/* No provider body, exception details or target URL is exposed. */}
 if(wantPost){
  // No credentials or order fields: this cannot create a Flow order.
  report.postStatus=0;
  try {
   const probe=await fetch("https://sandbox.flow.cl/api/payment/create",{method:"POST",body:"",redirect:"manual",
     headers:{Accept:"application/json","Content-Type":"application/x-www-form-urlencoded"},signal:AbortSignal.timeout(8000)});
   report.postStatus=probe.status;
   await probe.body?.cancel();
  }catch{/* public network state is represented only by status 0 */}
 }
 return new Response(JSON.stringify(report),{status:200,headers:{...common,"Content-Type":"application/json; charset=utf-8"}});
}
const core=worker((url,init)=>{
 const target=new URL(url);
 const route=init.method==="POST"?"/api/payment/create":"/api/payment/getStatus";
 if(target.origin!=="https://sandbox.flow.cl"||target.pathname!==route)throw new Error("Sandbox transport not allowed");
 const body=init.method==="POST"&&init.body instanceof URLSearchParams?init.body.toString():init.body;
 // 'manual' surfaces the status, but requestFlow accepts only successful JSON.
 return fetch(url,{...init,body,redirect:"manual"});
});
export default Object.freeze({
 async fetch(req,env){
  const u=new URL(req.url);
  if(u.origin!==ORIGIN||!u.pathname.startsWith(BASE))return refuse("No encontrado.",404);
  const endpoint=u.pathname.slice(BASE.length);
  // No public readiness route, homepage, or content. Only the registered Flow callback is unauthenticated.
  if(endpoint==="disponibilidad")return refuse("No encontrado.",404);
  if(endpoint==="confirmar"&&req.method!=="POST")return refuse("No encontrado.",404);
  if(endpoint!=="confirmar"&&!(await auth(req,env))){
    return refuse("Acceso de laboratorio restringido.",401,{"WWW-Authenticate":'Basic realm="Norma3 sandbox privado", charset="UTF-8"'});
  }
  if(endpoint==="diagnostico")return req.method==="GET"?diagnose(env,u.searchParams.get("post")==="1"):refuse("No encontrado.",404);
  if(endpoint===""&&req.method==="GET"){
   return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Laboratorio Flow</title><h1>Checkout de laboratorio</h1><p>Solo para personal autorizado. Cuenta, pago y descarga de prueba; no se cobra y no contiene el curso.</p><form action="${BASE}start" method="post"><label>Correo sandbox <input name="email" type="email" required></label><button>Crear orden sintética de $7.990 CLP</button></form><p><a href="${BASE}estado">Ver estado</a></p>`,{headers:{...common,"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
  }
  const settings=Object.freeze({
    ORDERS:env.ORDERS, LESSONS:fixture,
    FLOW_API_KEY:env.FLOW_SANDBOX_API_KEY, FLOW_SECRET_KEY:env.FLOW_SANDBOX_SECRET_KEY,
    RATE_KEY:env.RATE_KEY, SITE_ORIGIN:ORIGIN, FLOW_MODE:"sandbox", CHECKOUT_ENABLED:"1",
  });
  // Eliminate the incoming Basic header before entering payment processing.
  const forwarded=new Request(req);forwarded.headers.delete("Authorization");
  return core.fetch(forwarded,settings);
 }
});
