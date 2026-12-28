// Independent Dan Tagle Regalos checkout. Ship only metadata in the public Git
// repository; the paid payloads stay in a private R2 bucket.
export const API = "/api/regalos/v1";
const SCHEMA = `CREATE TABLE IF NOT EXISTS regalos_orders_v1 (
  id TEXT PRIMARY KEY, receipt_hash TEXT NOT NULL UNIQUE, slug TEXT NOT NULL, mode TEXT NOT NULL,
  amount INTEGER NOT NULL, content_key TEXT NOT NULL, engine TEXT NOT NULL, status TEXT NOT NULL,
  flow_hash TEXT UNIQUE, flow_order TEXT, flow_enc TEXT, created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL, checked_at INTEGER NOT NULL DEFAULT 0, paid_at INTEGER
)`;
const enc = new TextEncoder();
const dec = new TextDecoder("utf-8",{fatal:true});
const hosts = new Set(["https://dantagle.cl","https://regalos.dantagle.cl"]);
const slugOk = s => typeof s === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80;
const engineOk = s => typeof s === "string" && /^[a-z][a-z0-9-]{0,31}$/.test(s);
const receiptOk = s => typeof s === "string" && /^[a-f0-9]{64}$/.test(s);
const idOk = s => typeof s === "string" && /^DTG-[a-f0-9-]{36}$/.test(s);
const numberText = n => (typeof n === "string" || typeof n === "number") && /^\d{1,20}$/.test(String(n));
const tokenOk = s => typeof s === "string" && /^[\x21-\x7e]{1,512}$/.test(s);
const modeOf = env => ["sandbox","production"].includes(env.GIFT_FLOW_MODE) ? env.GIFT_FLOW_MODE : null;
const ready = env => !!(modeOf(env) && env.GIFT_DB && env.GIFT_CONTENT && env.WRITE_LIMIT?.limit &&
  env.READ_LIMIT?.limit && env.CALLBACK_LIMIT?.limit && env.FLOW_API_KEY &&
  env.FLOW_SECRET_KEY && receiptOk(env.DATA_ENCRYPTION_KEY));
const enabled = env => ready(env) && env.GIFT_CHECKOUT_ENABLED === "true" &&
  (modeOf(env) !== "production" || env.GIFT_PRODUCTION_APPROVED === "true");
const headers = {
  "Content-Type":"application/json; charset=utf-8", "Cache-Control":"private, no-store",
  "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY",
  "Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  "X-Robots-Tag":"noindex, nofollow, noarchive"
};
const json = (data,status=200) => new Response(JSON.stringify(data),{status,headers});
class HTTPError extends Error { constructor(status,message){super(message);this.status=status;} }
const fail = (status,msg) => {throw new HTTPError(status,msg);};
const hex = a => [...new Uint8Array(a)].map(x=>x.toString(16).padStart(2,"0")).join("");
const unhex = s => Uint8Array.from(s.match(/../g),x=>parseInt(x,16));
const hash = async s => hex(await crypto.subtle.digest("SHA-256",enc.encode(s)));
const b64 = a => btoa(String.fromCharCode(...a));
const unb64 = s => Uint8Array.from(atob(s),x=>x.charCodeAt(0));
async function key(env){return crypto.subtle.importKey("raw",unhex(env.DATA_ENCRYPTION_KEY),"AES-GCM",false,["encrypt","decrypt"]);}
async function seal(env,id,value){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=enc.encode(JSON.stringify(value));
  const encrypted=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(id)},await key(env),data);
  return hex(iv)+"."+b64(new Uint8Array(encrypted));
}
async function open(env,id,value){
  const [iv,body]=value.split(".");
  return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:unhex(iv),additionalData:enc.encode(id)},await key(env),unb64(body))));
}
export async function signFlow(params,secret){
  const message=Object.keys(params).filter(k=>k!=="s").sort().map(k=>k+String(params[k])).join("");
  const k=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return hex(await crypto.subtle.sign("HMAC",k,enc.encode(message)));
}
const providerHost = mode => mode==="production" ? "www.flow.cl" : "sandbox.flow.cl";
async function flow(env,path,params,method,fetcher){
  const fields={apiKey:env.FLOW_API_KEY,...params};
  fields.s=await signFlow(fields,env.FLOW_SECRET_KEY);
  const body=new URLSearchParams(fields);
  const url="https://"+providerHost(modeOf(env))+"/api/payment/"+path;
  const response=await fetcher(url+(method==="GET"?"?"+body:""),{method,redirect:"manual",signal:AbortSignal.timeout(8500),
    ...(method==="POST"?{headers:{"Content-Type":"application/x-www-form-urlencoded"},body:body.toString()}:{})});
  if(!response.ok || !response.headers.get("content-type")?.toLowerCase().includes("application/json")) throw new Error("Invalid provider response");
  return response.json();
}
function flowURL(mode,url,t){
  if(!tokenOk(t) || typeof url!=="string" || url.length>640) throw new Error("Invalid checkout reply");
  const u=new URL(url);
  const approved = mode==="sandbox" ? u.hostname==="sandbox.flow.cl" : ["www.flow.cl","flow.cl"].includes(u.hostname);
  if(!approved || u.protocol!=="https:" || u.port || u.username || u.password || u.hash) throw new Error("Invalid checkout URL");
  u.searchParams.set("token",t);
  return u.href;
}
const initByDB=new WeakMap();
async function init(db){
  let promise=initByDB.get(db);
  if(!promise){promise=db.prepare(SCHEMA).run();initByDB.set(db,promise);}
  try{await promise;}catch(e){initByDB.delete(db);throw e;}
}
async function readBody(req,max,media){
  if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!==media)fail(415,"Formato no admitido.");
  if(Number(req.headers.get("content-length"))>max)fail(413,"Solicitud demasiado grande.");
  const reader=req.body?.getReader();if(!reader)fail(400,"Solicitud vacía.");
  const bytes=new Uint8Array(max);let n=0;
  while(true){const {done,value}=await reader.read();if(done)break;
    if(n+value.byteLength>max){await reader.cancel();fail(413,"Solicitud demasiado grande.");}
    bytes.set(value,n);n+=value.byteLength;
  }
  try{return dec.decode(bytes.subarray(0,n));}catch{fail(400,"Codificación inválida.");}
}
async function bodyJSON(req){
  const raw=await readBody(req,2048,"application/json");
  try{const v=JSON.parse(raw);if(!v || typeof v!=="object" || Array.isArray(v))throw 0;return v;}
  catch{fail(400,"Solicitud inválida.");}
}
const byId=(db,id)=>db.prepare("SELECT * FROM regalos_orders_v1 WHERE id=?").bind(id).first();
async function byReceipt(db,raw,id){
  if(!receiptOk(raw) || (id!=null&&!idOk(id)))return null;
  const row=await db.prepare("SELECT * FROM regalos_orders_v1 WHERE receipt_hash=?").bind(await hash(raw)).first();
  return row && (id==null || id===row.id) ? row : null;
}
function metadata(catalog,slug){
  if(!slugOk(slug)||!Object.hasOwn(catalog,slug))return null;
  const {title,price,engine,version}=catalog[slug];
  if(typeof title!=="string"||!title.length||title.length>130||/[\u0000-\u001f\u007f]/u.test(title)||
    !Number.isSafeInteger(price)||price<100||price>200000||!engineOk(engine))return null;
  if(version!==undefined&&!(typeof version==="string"&&/^[a-z0-9-]{1,24}$/.test(version)))return null;
  return {title,price,engine,contentKey:"products/"+slug+(version?"/"+version:"")+".json"};
}
async function view(row,env){
  if(row.mode!==modeOf(env))return {status:"not_found"};
  let status=row.status;
  if(status==="creating" && Date.now()-row.created_at>60000)status="create_uncertain";
  const out={status,id:row.id,slug:row.slug,amount:row.amount,currency:"CLP",mode:row.mode};
  if(status==="pending"){
    const saved=await open(env,row.id,row.flow_enc);
    out.url=flowURL(row.mode,saved.url,saved.token);
  }
  return out;
}
async function productData(bucket,contentKey,engine){
  const file=await bucket.get(contentKey);
  if(!file || !(file.size>0 && file.size<=262144))fail(503,"Producto no disponible temporalmente.");
  const item=await file.json();
  if(!item||item.engine!==engine||!item.data||typeof item.data!=="object"||Array.isArray(item.data))
    fail(503,"Producto no disponible temporalmente.");
  if(engine==="download"){
    const {filename,zip}=item.data;
    if(typeof filename!=="string"||!/^[-A-Za-z0-9_ ]{1,76}\.zip$/.test(filename)||
      typeof zip!=="string"||zip.length<32||zip.length>240000||zip.length%4!==0||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(zip))fail(503,"Producto no disponible temporalmente.");
    const raw=atob(zip);
    if(raw.length<22||raw.length>180000||!raw.startsWith("PK\u0003\u0004"))
      fail(503,"Producto no disponible temporalmente.");
    return {filename,zip};
  }
  return item.data;
}
async function create(req,env,catalog,origin,fetcher){
  if(!enabled(env))fail(503,"El pago aún no está disponible.");
  const v=await bodyJSON(req),spec=metadata(catalog,v.slug);
  if(!spec)fail(404,"Producto no disponible.");
  const email=typeof v.email==="string"?v.email.trim():"";
  if(v.consent!==true || !receiptOk(v.receipt) || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    fail(400,"Indica un correo válido, autoriza el pago y conserva el código de acceso.");
  const receiptHash=await hash(v.receipt), db=env.GIFT_DB;
  const prior=await db.prepare("SELECT * FROM regalos_orders_v1 WHERE receipt_hash=?").bind(receiptHash).first();
  if(prior){if(prior.slug!==v.slug || prior.mode!==modeOf(env))fail(409,"El código corresponde a otro pedido.");return json(await view(prior,env));}
  await productData(env.GIFT_CONTENT,spec.contentKey,spec.engine);
  const id="DTG-"+crypto.randomUUID(), stamp=Date.now(), mode=modeOf(env);
  const inserted=await db.prepare("INSERT OR IGNORE INTO regalos_orders_v1 (id,receipt_hash,slug,mode,amount,content_key,engine,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
    .bind(id,receiptHash,v.slug,mode,spec.price,spec.contentKey,spec.engine,"creating",stamp,stamp).run();
  if(!inserted.meta?.changes){
    const row=await byReceipt(db,v.receipt);
    if(!row||row.slug!==v.slug||row.mode!==mode)fail(409,"El código corresponde a otro pedido.");
    return json(await view(row,env));
  }
  try{
    const f=await flow(env,"create",{commerceOrder:id,subject:spec.title+" | Regalos Dan Tagle",currency:"CLP",amount:spec.price,
      email,urlConfirmation:origin+API+"/confirmation",urlReturn:origin+API+"/return",timeout:86400},"POST",fetcher);
    const url=flowURL(mode,f.url,f.token);
    if(!numberText(f.flowOrder))throw new Error("Invalid provider order");
    await db.prepare("UPDATE regalos_orders_v1 SET status='pending',flow_hash=?,flow_order=?,flow_enc=?,updated_at=? WHERE id=? AND status='creating'")
      .bind(await hash(f.token),String(f.flowOrder),await seal(env,id,{token:f.token,url}),Date.now(),id).run();
  }catch{
    // A timeout or malformed response need not mean Flow did not receive the
    // order. Do not retry/create another payment with this reference.
    await db.prepare("UPDATE regalos_orders_v1 SET status='create_uncertain',updated_at=? WHERE id=? AND status='creating'").bind(Date.now(),id).run();
  }
  return json(await view(await byId(db,id),env));
}
async function refresh(row,env,fetcher,{strict=false}={}){
  if(row.status!=="pending"||row.mode!==modeOf(env))return row;
  const at=Date.now(),db=env.GIFT_DB;
  const lock=await db.prepare("UPDATE regalos_orders_v1 SET checked_at=? WHERE id=? AND checked_at<? AND status='pending'")
    .bind(at,row.id,at-12000).run();
  if(!lock.meta?.changes){if(strict && (await byId(db,row.id)).status==="pending")fail(503,"Verificación en curso.");return await byId(db,row.id);}
  try{
    const saved=await open(env,row.id,row.flow_enc);
    const f=await flow(env,"getStatus",{token:saved.token},"GET",fetcher);
    if(f.commerceOrder!==row.id || !numberText(f.flowOrder) || String(f.flowOrder)!==row.flow_order ||
      f.currency!=="CLP" || !numberText(f.amount) || Number(f.amount)!==row.amount)
      throw new Error("Provider order mismatch");
    const state={1:"pending",2:"paid",3:"rejected",4:"canceled"}[String(f.status)];
    if(!state)throw new Error("Provider status unknown");
    if(state!=="pending")await db.prepare("UPDATE regalos_orders_v1 SET status=?,paid_at=?,updated_at=? WHERE id=? AND status='pending'")
      .bind(state,state==="paid"?at:null,at,row.id).run();
    return await byId(db,row.id);
  }catch{
    if(strict)fail(503,"No se pudo verificar el pago.");
    return row;
  }
}
export function createGiftCheckout(catalog,{fetcher=fetch}={}){
  if(!catalog||typeof catalog!=="object"||Array.isArray(catalog))throw new TypeError("Expected a server price map");
  return async (req,env)=>{
    const url=new URL(req.url), action=url.pathname.startsWith(API+"/") ? url.pathname.slice(API.length+1) : null;
    if(action===null)return null;
    try{
      if(!hosts.has(url.origin))fail(404,"No encontrado.");
      if(action==="config" && req.method==="GET")return json({checkoutEnabled:enabled(env),mode:modeOf(env)});
      if(!["orders","status","product","confirmation","return"].includes(action))fail(404,"No encontrado.");
      if(req.method!=="POST")fail(405,"Método no admitido.");
      const callback=action==="confirmation"||action==="return";
      if(!callback && req.headers.get("Origin")!==url.origin)fail(403,"Origen no autorizado.");
      if(!ready(env))fail(503,"El servicio de pago no está disponible.");
      const bucket=callback?env.CALLBACK_LIMIT:action==="orders"?env.WRITE_LIMIT:env.READ_LIMIT;
      const limited=await bucket.limit({key:"regalos:"+action+":"+(req.headers.get("CF-Connecting-IP")||"local")});
      if(!limited?.success)fail(429,"Intenta nuevamente en un momento.");
      await init(env.GIFT_DB);
      if(action==="orders")return await create(req,env,catalog,url.origin,fetcher);
      if(callback){
        const form=new URLSearchParams(await readBody(req,2048,"application/x-www-form-urlencoded"));
        if(form.getAll("token").length!==1||!tokenOk(form.get("token")))fail(400,"Token inválido.");
        const row=await env.GIFT_DB.prepare("SELECT * FROM regalos_orders_v1 WHERE flow_hash=?").bind(await hash(form.get("token"))).first();
        if(action==="confirmation"){
          if(!row||row.mode!==modeOf(env))fail(404,"Pedido no encontrado.");
          await refresh(row,env,fetcher,{strict:true});
          return json({ok:true});
        }
        // Browser return contains no proof of payment. Never attach a receipt,
        // payment token, or product contents to the redirect.
        const destination="/regalos/compra/";
        return new Response(null,{status:303,headers:{...headers,Location:destination}});
      }
      const v=await bodyJSON(req),row=await byReceipt(env.GIFT_DB,v.receipt,v.id);
      if(!row||row.mode!==modeOf(env))fail(404,"Pedido no encontrado.");
      if(action==="status")return json(await view(await refresh(row,env,fetcher),env));
      // R2 is never exposed as a URL and the lookup uses the stored purchased
      // slug/version, never a caller-supplied key.
      if(row.status!=="paid" || !Number.isSafeInteger(row.paid_at))fail(409,"El pago no está confirmado.");
      const data=await productData(env.GIFT_CONTENT,row.content_key,row.engine);
      return json({slug:row.slug,engine:row.engine,data});
    }catch(e){
      return e instanceof HTTPError?json({error:e.message},e.status):json({error:"No pudimos completar la solicitud. Intenta de nuevo."},503);
    }
  };
}
