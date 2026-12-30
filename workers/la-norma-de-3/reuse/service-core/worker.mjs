const PREFIX = "/la-norma-de-3/pago/";
const LANDING = "/la-norma-de-3/";
const AMOUNT = 7990;
const ACCEPTED = "https://dantagle.cl";
const PRODUCT = "La Norma de 3 · Estudio DanTagle";
const PENDING = "pending";
const COOKIE = "norma3_access";
const ZIP = "La-Norma-de-3-Materiales.zip";
const ZIP_REL="guias/"+ZIP;
const SESSION_MAX_AGE=30*86400;
const TOKEN = /^[A-Za-z0-9_-]{6,200}$/;
const RECOVERY = /^[A-Za-z0-9_-]{43}$/;
const PRODUCT_PATH = /^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/;
const MIMES = {"html":"text/html; charset=utf-8","css":"text/css; charset=utf-8","js":"text/javascript; charset=utf-8","svg":"image/svg+xml","png":"image/png","jpg":"image/jpeg","jpeg":"image/jpeg","webp":"image/webp","mp4":"video/mp4","m4a":"audio/mp4","vtt":"text/vtt; charset=utf-8","srt":"text/plain; charset=utf-8","txt":"text/plain; charset=utf-8","md":"text/plain; charset=utf-8","pdf":"application/pdf","csv":"text/csv; charset=utf-8","zip":"application/zip","woff2":"font/woff2"};
const SAFE_HEADERS = {
  "Cache-Control":"private, no-store",
  "X-Content-Type-Options":"nosniff",
  "Referrer-Policy":"no-referrer",
  "X-Robots-Tag":"noindex, nofollow",
  "X-Frame-Options":"DENY",
  "Permissions-Policy":"camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy":"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
};
const PROVIDER = {
  sandbox: ["https://sandbox.flow.cl/api", new Set(["sandbox.flow.cl"])],
  production: ["https://www.flow.cl/api", new Set(["www.flow.cl","flow.cl","web.flow.cl","api.flow.cl"])],
};
const text = new TextEncoder();
const now = () => Math.floor(Date.now()/1000);
const bytesToHex = x => Array.from(new Uint8Array(x)).map(n=>n.toString(16).padStart(2,"0")).join("");
const clean = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const id = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
const digest = async val => bytesToHex(await crypto.subtle.digest("SHA-256",text.encode(val)));
function message(message,status=200,headers={}) { return new Response(message,{status,headers:{...SAFE_HEADERS,"Content-Type":"text/plain; charset=utf-8",...headers}}); }
function redirect(loc,headers={}) { return new Response(null,{status:303,headers:{...SAFE_HEADERS,Location:loc,...headers}}); }
function page(title,body,status=200,headers={}) {
 return new Response(`<!doctype html><html lang="es-CL"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${clean(title)} · Estudio DanTagle</title><style>body{margin:0;background:#f6f4e9;color:#162e25;font:1.08rem/1.5 system-ui,sans-serif}main{max-width:39rem;margin:7vh auto;padding:2rem;border:1px solid #bfc7b8;background:#fffdf5;border-radius:1rem}h1{font:500 clamp(2rem,5vw,3rem)/1.05 Georgia,serif}a{color:#143e2a}input{display:block;box-sizing:border-box;width:100%;padding:.7rem;margin:.5rem 0 1rem;font:inherit}button,a.action{display:inline-block;border:1px solid #335644;border-radius:1.25rem;color:#14251c;background:#d5eda1;padding:.5em .9em;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}hr{border:none;border-bottom:1px solid #bac2b4;margin:1.5rem 0}</style></head><body><main><p><a href="${LANDING}">La Norma de 3</a></p><h1>${clean(title)}</h1>${body}</main></body></html>`,{status,headers:{...SAFE_HEADERS,"Content-Type":"text/html; charset=utf-8",...headers}});
}
const recoverForm=()=>`<form action="${PREFIX}recuperar" method="post"><p>Continuar en este navegador cerrará la sesión anterior de este pedido.</p><label for="code">Código de recuperación</label><input id="code" name="code" type="password" inputmode="text" autocomplete="off" required minlength="43" maxlength="43"><button>Recuperar acceso</button></form>`;
const sessionCookie = v => `${COOKIE}=${v}; Path=${PREFIX}; Max-Age=${SESSION_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`;
function readCookie(req) {
 const found=(req.headers.get("Cookie")||"").split(";").map(s=>s.trim()).filter(s=>s.startsWith(COOKIE+"="));
 const x=found.length===1?found[0].slice(COOKIE.length+1):"";
 return RECOVERY.test(x)?x:null;
}
class Fault extends Error { constructor(status,reason){super(reason);this.status=status;} }
const guard=(ok,status,msg)=>{if(!ok)throw new Fault(status,msg);};
function configured(env) {return env.SITE_ORIGIN===ACCEPTED&&!!env.ORDERS?.prepare&&!!env.LESSONS?.head;}
function flowConfigured(env) {
 if(env.FLOW_GATEWAY)return env.FLOW_MODE==="production"&&typeof env.FLOW_GATEWAY.create==="function"&&typeof env.FLOW_GATEWAY.getStatus==="function";
 return Object.hasOwn(PROVIDER,env.FLOW_MODE)&&[env.FLOW_API_KEY,env.FLOW_SECRET_KEY].every(v=>typeof v==="string"&&v.trim()===v&&v.length>=12&&v.length<256);
}
const originOK=req=>req.headers.get("Origin")===ACCEPTED;
async function form(req, cap=2048) {
 guard(/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers.get("Content-Type")||""),415,"Formato no admitido.");
 const declared=Number(req.headers.get("Content-Length"));
 guard(Number.isFinite(declared)&&declared>=0&&declared<=cap,413,"Solicitud demasiado grande.");
 let size=0,parts=[], reader=req.body?.getReader();
 guard(reader,400,"Faltan datos.");
 try {
  for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>cap){await reader.cancel();throw new Fault(413,"Solicitud demasiado grande.");}parts.push(value);}
 } finally { reader.releaseLock(); }
 const joined=new Uint8Array(size); let i=0;for(const p of parts){joined.set(p,i);i+=p.length;}
 const parsed=new URLSearchParams(new TextDecoder().decode(joined));
 for(const k of parsed.keys())guard(parsed.getAll(k).length===1,400,"Datos repetidos.");
 return parsed;
}
async function hmac(secret,input) {
 const key=await crypto.subtle.importKey("raw",text.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return bytesToHex(await crypto.subtle.sign("HMAC",key,text.encode(input)));
}
export async function signed(secret,obj) {
 return new URLSearchParams({...obj,s:await hmac(secret,Object.keys(obj).sort().map(k=>k+obj[k]).join(""))});
}
async function limit(req,env,key,max,period=3600) {
 guard(typeof env.RATE_KEY==="string"&&env.RATE_KEY.length>=32,503,"Pago temporalmente no disponible.");
 const ip=req.headers.get("CF-Connecting-IP");
 guard(ip&&ip.length<=64,503,"Pago temporalmente no disponible.");
 return bucket(env,key,ip,max,period);
}
async function bucket(env,key,subject,max,period) {
 const t=now(),i=Math.floor(t/period);
 const id=await hmac(env.RATE_KEY,`${key}\n${i}\n${subject}`);
 const r=await env.ORDERS.prepare("INSERT INTO course_limits(bucket,n,expires_at) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n").bind(id,(i+2)*period).first();
 guard(r&&r.n<=max,429,"Demasiadas solicitudes. Prueba más tarde.");
}
async function requestFlow(env,path,params,method="GET",request=fetch,commerceOrder) {
 guard(flowConfigured(env),503,"La verificación de pago no está habilitada.");
 if(env.FLOW_GATEWAY){
   const result=path==="payment/create"&&method==="POST"?await env.FLOW_GATEWAY.create(params.commerceOrder,params.email):
     path==="payment/getStatus"&&method==="GET"?await env.FLOW_GATEWAY.getStatus(commerceOrder,params.token):null;
   guard(result?.ok===true&&result.data&&typeof result.data==="object",503,"Flow no devolvió una orden válida.");
   return result.data;
 }

 const qs=await signed(env.FLOW_SECRET_KEY,{apiKey:env.FLOW_API_KEY,...params});
 const u=PROVIDER[env.FLOW_MODE][0]+"/"+path+(method==="GET"?"?"+qs:"");
 let r;
 try { r=await request(u,{method,body:method==="POST"?qs:undefined,redirect:"error",signal:AbortSignal.timeout(8000),headers:{Accept:"application/json",...(method==="POST"?{"Content-Type":"application/x-www-form-urlencoded"}:{})}}); }
 catch {throw new Fault(503,"No fue posible consultar a Flow. Intenta más tarde.");}
 guard(r.ok&&/^application\/json(?:;|$)/i.test(r.headers.get("Content-Type")||""),503,"Flow no respondió con los datos de la orden.");
 let body;try{body=await r.json();}catch{throw new Fault(503,"Flow no devolvió una orden válida.");}
 guard(body&&typeof body==="object"&&!Array.isArray(body),503,"Flow no devolvió una orden válida.");
 return body;
}
async function orderBySession(env, token) {
 if (!token) return null;
 return env.ORDERS.prepare("SELECT o.commerce_order,o.provider_token,o.flow_order,o.checkout_url,o.status,o.amount,o.currency,o.provider_checked_at FROM course_orders o JOIN course_browser_session s ON s.commerce_order=o.commerce_order WHERE s.token_digest=? AND s.expires_at>? AND o.flow_mode=?").bind(await digest(token),now(),env.FLOW_MODE).first();
}
async function orderByRecovery(env,code) {
 return env.ORDERS.prepare("SELECT commerce_order,provider_token,status FROM course_orders WHERE access_digest=? AND flow_mode=?").bind(await digest(code),env.FLOW_MODE).first();
}
async function issueSession(env,commerce) {
 const token=id();
 const saved=await env.ORDERS.prepare("INSERT INTO course_browser_session(commerce_order,token_digest,expires_at) VALUES (?,?,?) ON CONFLICT(commerce_order) DO UPDATE SET token_digest=excluded.token_digest,expires_at=excluded.expires_at").bind(commerce,await digest(token),now()+SESSION_MAX_AGE).run();
 guard(saved.meta?.changes===1,503,"No pudimos activar el navegador.");
 return token;
}
const flowOrderValid=x=>Number.isSafeInteger(x)&&x>0;
const deny=()=>page("Acceso protegido",`<p>Para entrar necesitas una compra confirmada. Si cambiaste de navegador, recupera tu acceso.</p>${recoverForm()}`,401);
async function ready(env) {
 if(!(configured(env)&&flowConfigured(env)&&env.CHECKOUT_ENABLED==="1"&&typeof env.RATE_KEY==="string"&&env.RATE_KEY.length>=32))return false;
 try{
  await env.ORDERS.prepare("SELECT commerce_order FROM course_orders LIMIT 1").first();
  await env.ORDERS.prepare("SELECT n FROM course_limits LIMIT 1").first();
  await env.ORDERS.prepare("SELECT commerce_order FROM course_browser_session LIMIT 1").first();
  const names=["course/index.html","course/estudio.js","course/estudio.css","course/lecciones/01.mp4","course/"+ZIP_REL];
  const checks=await Promise.all(names.map(x=>env.LESSONS.head(x)));
  return checks.every(x=>x&&x.size>0);
 }catch{return false;}
}
async function start(req,env,f) {
 guard(originOK(req),403,"Inicia la compra desde dantagle.cl.");
 guard(await ready(env),503,"La compra no está habilitada todavía.");
 await limit(req,env,"start",8);
 const fields=await form(req);
 const email=String(fields.get("email")||"").trim();
 guard(email.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email),400,"Ingresa un correo válido.");
 const prev=await orderBySession(env,readCookie(req));
 if(prev?.status==="paid"||prev?.status===PENDING||prev?.status==="creating")return redirect(PREFIX+"estado");
 const recovery=id(), commerce="n3-"+crypto.randomUUID(), t=now();
 await env.ORDERS.prepare("INSERT INTO course_orders(commerce_order,access_digest,flow_mode,status,amount,currency,created_at) VALUES (?,?,?,'creating',?,'CLP',?)").bind(commerce,await digest(recovery),env.FLOW_MODE,AMOUNT,t).run();
 let payURL, browserToken;
 try{
  browserToken=await issueSession(env,commerce);
  const p=await requestFlow(env,"payment/create",{commerceOrder:commerce,subject:PRODUCT,currency:"CLP",payment_currency:"CLP",amount:AMOUNT,email,urlConfirmation:ACCEPTED+PREFIX+"confirmar",urlReturn:ACCEPTED+PREFIX+"volver",checkout_timeout:1800},"POST",f);
  guard(typeof p.token==="string"&&TOKEN.test(p.token)&&flowOrderValid(p.flowOrder)&&typeof p.url==="string",503,"Flow no confirmó el enlace de pago.");
  const link=new URL(p.url);
  guard(link.protocol==="https:"&&!link.username&&!link.password&&!link.port&&PROVIDER[env.FLOW_MODE][1].has(link.hostname)&&!link.hash,503,"El enlace de pago no es válido.");
  link.searchParams.set("token",p.token);
  const changed=await env.ORDERS.prepare("UPDATE course_orders SET provider_token=?,flow_order=?,checkout_url=?,status='pending' WHERE commerce_order=? AND status='creating'").bind(p.token,p.flowOrder,link.toString(),commerce).run();
  guard(changed.meta?.changes===1,503,"No se pudo guardar la orden.");
  payURL=link.toString();
 }catch(e){
  await env.ORDERS.prepare("UPDATE course_orders SET status='unavailable' WHERE commerce_order=? AND status='creating'").bind(commerce).run();
  throw e;
 }
 const label=env.FLOW_MODE==="production"?"Pagar $7.990 en Flow":"Abrir Flow Sandbox";
 return page("Continúa a Flow",`<p>${env.FLOW_MODE==="production"?"Pago único de $7.990 CLP.":"Modo de prueba. No hagas un pago real."} El aula se habilita solo si Flow confirma el pago.</p><p><strong>Antes de salir:</strong> guarda tu código en un lugar privado. Es la forma de recuperar el acceso desde otro dispositivo. No compartas este código.</p><label for="save">Código de recuperación</label><input id="save" readonly value="${clean(recovery)}"><p><a class="action" href="${clean(payURL)}" rel="noreferrer">${label}</a></p><p><a href="${PREFIX}estado">Revisar estado de esta compra</a></p>`,200,{"Set-Cookie":sessionCookie(browserToken)});
}
async function confirm(env,token,f,caller) {
 guard(typeof token==="string"&&TOKEN.test(token),400,"No se pudo reconocer la orden.");
 const o=await env.ORDERS.prepare("SELECT commerce_order, provider_token, flow_order, checkout_url, status, amount, currency, provider_checked_at FROM course_orders WHERE provider_token=? AND flow_mode=?").bind(token,env.FLOW_MODE).first();
 if(!o)return false;
 const t=now();
 if(o.status==="paid")return true;
 // Throttle polling, never delay the first signed payment callback.
 if(caller==="poll"){
   const claimed=await env.ORDERS.prepare("UPDATE course_orders SET provider_checked_at=? WHERE commerce_order=? AND status='pending' AND COALESCE(provider_checked_at,0)<=?").bind(t,o.commerce_order,t-20).run();
   if(claimed.meta?.changes!==1)return true;
 } else {
   await bucket(env,"provider",o.commerce_order,30,60);
 }
 const p=await requestFlow(env,"payment/getStatus",{token},"GET",f,o.commerce_order);
 guard(flowOrderValid(p.flowOrder)&&p.flowOrder===o.flow_order&&p.commerceOrder===o.commerce_order&&p.amount===AMOUNT&&o.amount===AMOUNT&&p.currency==="CLP"&&o.currency==="CLP",409,"La orden no coincide. Acceso no habilitado.");
 const states={1:"pending",2:"paid",3:"rejected",4:"cancelled"};
 guard(Number.isInteger(p.status)&&Object.hasOwn(states,p.status),409,"No fue posible confirmar la orden.");
 const s=states[p.status];
 // A stale pending message may not overwrite terminal outcomes; a legitimate paid state can be accepted later.
 await env.ORDERS.prepare("UPDATE course_orders SET status=?,provider_checked_at=?,paid_at=CASE WHEN ?='paid' THEN COALESCE(paid_at,?) ELSE paid_at END WHERE commerce_order=? AND status!='paid' AND (status='pending' OR ?='paid')").bind(s,t,s,t,o.commerce_order,s).run();
 return true;
}
async function paymentStatus(req,env,f) {
 const code=readCookie(req);let o=await orderBySession(env,code);
 if(!o)return deny();
 if(o?.status===PENDING&&o.provider_token) {
   try { await confirm(env,o.provider_token,f,"poll"); } catch(e) {if(!(e instanceof Fault))throw e;}
   o=await orderBySession(env,code);
 }
 if(o.status==="paid")return page("Compra confirmada",`<p>Tu acceso a La Norma de 3 está activo en este navegador.</p><p><a class="action" href="${PREFIX}aula/">Abrir el aula</a> <a href="${PREFIX}descarga">Descargar materiales (PDF y planillas)</a></p>`);
 if(o.status==="pending"||o.status==="creating"){
  return page("Esperando confirmación",`<p>Aún no recibimos una confirmación válida de Flow. No pagues otra vez.</p><p><a class="action" href="${PREFIX}estado">Volver a comprobar</a>${o.checkout_url?` <a href="${clean(o.checkout_url)}" rel="noreferrer">Volver a la misma orden en Flow</a>`:""}</p>`);
 }
 return page("Pago no confirmado","<p>No se habilitó el aula. Si Flow te informó un pago, conserva su comprobante y vuelve a comprobar.</p>");
}
function range(value,size) {
 const m=/^bytes=(\d*)-(\d*)$/.exec(value);
 if(!m||!(m[1]||m[2])||size<1)return null;
 let lo,hi;
 if(m[1]){lo=Number(m[1]);hi=m[2]?Math.min(Number(m[2]),size-1):size-1;}
 else {lo=Math.max(0,size-Number(m[2]));hi=size-1;}
 return Number.isSafeInteger(lo)&&Number.isSafeInteger(hi)&&lo>=0&&lo<=hi&&lo<size?{offset:lo,length:hi-lo+1}:null;
}
async function privateAsset(req,env,subpath) {
 const o=await orderBySession(env,readCookie(req));
 if(o?.status!=="paid")return deny();
 const file=subpath==="descarga"?ZIP_REL:subpath.slice("aula/".length)||"index.html";
 guard(!/\.zip$/i.test(file)||file===ZIP_REL,404,"Archivo no disponible.");
 guard(PRODUCT_PATH.test(file)&&file.split("/").every(s=>s!=="."&&s!==".."&&!s.startsWith(".")),404,"Archivo no disponible.");
 const mime=MIMES[file.split(".").at(-1).toLowerCase()];
 guard(mime,404,"Archivo no disponible.");
 const key="course/"+file;
 const meta=await env.LESSONS.head(key);
 guard(meta&&meta.size>0,404,"Archivo no disponible.");
 const h={...SAFE_HEADERS,"Content-Type":mime,"Accept-Ranges":"bytes"};
 if(file===ZIP_REL)h["Content-Disposition"]='attachment; filename="'+ZIP+'"';
 const field=req.headers.get("Range");
 const r=field?range(field,meta.size):null;
 if(field&&!r){return new Response(null,{status:416,headers:{...h,"Content-Range":"bytes */"+meta.size}});}
 if(r)h["Content-Range"]=`bytes ${r.offset}-${r.offset+r.length-1}/${meta.size}`;
 h["Content-Length"]=String(r?r.length:meta.size);
 const data=req.method==="HEAD"?null:await env.LESSONS.get(key,r?{range:r}:undefined);
 guard(req.method==="HEAD"||data?.body,404,"Archivo no disponible.");
 return new Response(data?.body??null,{status:r?206:200,headers:h});
}
export function worker(fetcher=fetch) {
 return {async fetch(req,env){
 try{
  const u=new URL(req.url), p=u.pathname;
  if(u.origin!==ACCEPTED||!p.startsWith(PREFIX))return message("No encontrado.",404);
  const path=p.slice(PREFIX.length), meth=req.method;
  if(path==="disponibilidad"&&meth==="GET") {
   // Never advertise sandbox as buyer-ready; infrastructure is not a substitute for a tested end-to-end launch.
   const open=env.FLOW_MODE==="production"&&env.FLOW_LAUNCH_VERIFIED==="1"&&await ready(env);
   return new Response(JSON.stringify({available:open,amount:AMOUNT,currency:"CLP"}),{headers:{...SAFE_HEADERS,"Content-Type":"application/json"}});
  }
  guard(configured(env),503,"El aula y la compra no están disponibles todavía.");
  if(path==="start"&&meth==="POST"){
    if(env.FLOW_MODE==="production")guard(env.FLOW_LAUNCH_VERIFIED==="1",503,"Falta la verificación de la pasarela.");
    return await start(req,env,fetcher);
  }
  if((path==="confirmar"||path==="volver")&&meth==="POST"){
   const fields=await form(req);
   const found=await confirm(env,fields.get("token"),fetcher,path==="confirmar"?"callback":"return");
   if(path==="volver")return redirect(PREFIX+"estado");
   return message(found?"Confirmación recibida.":"Orden no reconocida.",found?200:404);
  }
  if(path==="volver"&&meth==="GET")return redirect(PREFIX+"estado");
  if((path==="estado"||path==="")&&meth==="GET")return await paymentStatus(req,env,fetcher);
  if(path==="recuperar"&&meth==="GET")return page("Recupera tu acceso",recoverForm());
  if(path==="recuperar"&&meth==="POST"){
   guard(originOK(req),403,"Abre la recuperación desde dantagle.cl.");
   await limit(req,env,"recover",12);
   const code=String((await form(req)).get("code")||"").trim();
   const order=RECOVERY.test(code)?await orderByRecovery(env,code):null;
   if(!order||!order.provider_token||!["pending","paid"].includes(order.status))return deny();
   const browserToken=await issueSession(env,order.commerce_order);
   return redirect(PREFIX+"estado",{"Set-Cookie":sessionCookie(browserToken)});
  }
  if((path.startsWith("aula/")||path==="descarga")&&(meth==="GET"||meth==="HEAD"))return await privateAsset(req,env,path);
  return message("No encontrado.",404);
 }catch(e){
  const eStatus=e instanceof Fault?e.status:503;
  if(new URL(req.url).pathname===PREFIX+"confirmar")return message(e instanceof Fault?e.message:"Verificación no disponible.",eStatus);
  if(new URL(req.url).pathname===PREFIX+"volver"&&eStatus>=500)return redirect(PREFIX+"estado");
  return page("No se pudo completar",`<p>${clean(e instanceof Fault?e.message:"El sistema no está disponible en este momento.")}</p>`,eStatus);
 }
 },async scheduled(event,env){
  if(configured(env)){const t=now();await env.ORDERS.prepare("DELETE FROM course_limits WHERE expires_at<?").bind(t).run();await env.ORDERS.prepare("DELETE FROM course_browser_session WHERE expires_at<=?").bind(t).run();}
 }};
}
export default worker();
