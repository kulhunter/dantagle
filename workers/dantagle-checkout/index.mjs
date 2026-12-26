// Dan Tagle checkout — Flow REST integration. Never expose credentials to clients.
const APP = "https://dantagle.cl";
const API = "/api/checkout/v1";
const PRICE = 19900;
const PRODUCTS={
 mision:{title:"MISIÓN",amount:19900},
 micomuna:{title:"MI COMUNA",amount:19900,fields:{comuna:45,edition:45,players:55,dedication:110},places:true},
 juegodemesa:{title:"MI TABLERO",amount:14900,fields:{comuna:45,edition:45,players:55,dedication:110},places:true},
 invitacion:{title:"LA INVITACIÓN",amount:9900,fields:{event:45,names:55,date:45,time:25,place:65,address:85,note:150,rsvp:85}},
 "14febrero":{title:"NOSOTROS DOS",amount:9900,fields:{name:35,other:35,first:65,memory:85,inside:60,dream:85,note:140}},
 cuentopersonalizado:{title:"EL PEQUEÑO GRAN VIAJE",amount:14900,fields:{name:35,companion:35,place:55,quality:30,from:50,note:160}},
 juegopersonalizado:{title:"¿QUIÉN NOS CONOCE?",amount:9900,fields:{group:50,occasion:55,names:85,place:65,memory:85,inside:75,note:140}}
};
const productOf=v=>typeof v==="string"&&Object.hasOwn(PRODUCTS,v)?v:null;
const productPath=p=>APP+"/"+(productOf(p)||"mision")+"/";
function printableGift(v,p){
 const spec=PRODUCTS[p];if(!v||typeof v!=="object"||v.version!==1)fail(400,"Personalización inválida.");
 const gift={version:1,theme:["classic","midnight","modern"].includes(v.theme)?v.theme:"classic"};
 for(const [k,max] of Object.entries(spec.fields)){
  if(typeof v[k]!=="string"||v[k].length>max||(!v[k].trim()&&k!=="rsvp"))fail(400,"Completa los datos de tu producto.");
  gift[k]=v[k].trim();
 }
 if(spec.places){
  if(!Array.isArray(v.places)||v.places.length!==12||v.places.some(x=>typeof x!=="string"||!x.trim()||x.length>50)||new Set(v.places.map(x=>x.trim().toLocaleLowerCase())).size!==12)fail(400,"Ingresa 12 lugares distintos.");
  gift.places=v.places.map(x=>x.trim());
 }
 return gift;
}
const encoder = new TextEncoder();
const hex = value => Array.from(new Uint8Array(value), x => x.toString(16).padStart(2,"0")).join("");
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const hash = async s => hex(await crypto.subtle.digest("SHA-256",encoder.encode(s)));
const tokenValid = t => typeof t==="string" && /^[a-f0-9]{64}$/.test(t);
class HTTPError extends Error { constructor(status,message){super(message);this.status=status;} }
const fail = (status,message) => {throw new HTTPError(status,message)};
const headers = {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Access-Control-Allow-Origin":APP,"Vary":"Origin"};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});
const mode=env=>["sandbox","production"].includes(env.FLOW_MODE)?env.FLOW_MODE:null;
const ready=env=>!!(env.DB&&env.FLOW_API_KEY&&env.FLOW_SECRET_KEY&&mode(env));
const enabled=env=>ready(env)&&env.CHECKOUT_ENABLED==="true";
const expiresDays=365;
const schema=[
`CREATE TABLE IF NOT EXISTS orders (
receipt_hash TEXT PRIMARY KEY, commerce_order TEXT NOT NULL UNIQUE, gift_id TEXT NOT NULL UNIQUE,
product TEXT NOT NULL, mode TEXT NOT NULL, amount INTEGER NOT NULL, email TEXT NOT NULL,
gift_json TEXT NOT NULL, status TEXT NOT NULL, flow_token TEXT UNIQUE, flow_order TEXT,
checkout_url TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
last_checked INTEGER NOT NULL DEFAULT 0, paid_at INTEGER, expires_at INTEGER
)`,
"CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT PRIMARY KEY, n INTEGER NOT NULL, expires_at INTEGER NOT NULL)"
];
let dbInitializers = new WeakMap();
async function init(db){
  let p=dbInitializers.get(db);
  if(!p){p=(async()=>{for(const sql of schema)await db.prepare(sql).run()})();dbInitializers.set(db,p);}
  try{await p;}catch(e){dbInitializers.delete(db);throw e;}
}
async function readJSON(req,limit=740000){
  if(!req.headers.get("content-type")?.startsWith("application/json"))fail(415,"Formato no admitido.");
  if(Number(req.headers.get("content-length"))>limit)fail(413,"Solicitud demasiado grande.");
  const reader=req.body?.getReader();if(!reader)fail(400,"Solicitud vacía.");
  const chunks=[];let n=0;
  while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>limit){await reader.cancel();fail(413,"Solicitud demasiado grande.");}chunks.push(value);}
  const data=new Uint8Array(n);let off=0;for(const c of chunks){data.set(c,off);off+=c.length;}
  try{const v=JSON.parse(new TextDecoder().decode(data));if(!v||typeof v!=="object"||Array.isArray(v))throw Error();return v;}catch{fail(400,"Solicitud inválida.");}
}
const fields={to:50,from:50,place:80,memory:500,question:120,answer:80,wrong1:80,wrong2:80,letter:900,wish:120};
function validateGift(v){
  if(!v||typeof v!=="object"||v.version!==1)fail(400,"Regalo inválido.");
  const gift={version:1,step:4};
  for(const [k,max] of Object.entries(fields)){
    if(typeof v[k]!=="string"||v[k].length>max||(!v[k].trim()&&k!=="wish"))fail(400,"Completa todos los detalles de la misión.");
    gift[k]=v[k].trim();
  }
  if(new Set([gift.answer,gift.wrong1,gift.wrong2].map(x=>x.toLocaleLowerCase())).size!==3)fail(400,"Las respuestas deben ser diferentes.");
  for(const [k,values] of Object.entries({occasion:["Porque sí","Aniversario","Cumpleaños","Una cita","Amistad","Celebración"],theme:["valley","night","dawn"],symbol:["✦","◇","☾"]})){
    if(!values.includes(v[k]))fail(400,"Personalización inválida.");gift[k]=v[k];
  }
  if(typeof v.photo!=="string"||v.photo.length>700000||(v.photo&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v.photo)))fail(400,"Fotografía inválida.");
  gift.photo=v.photo;return gift;
}
export async function sign(params,secret){
  const data=Object.keys(params).filter(k=>k!=="s").sort().map(k=>k+String(params[k])).join("");
  const key=await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return hex(await crypto.subtle.sign("HMAC",key,encoder.encode(data)));
}
async function flow(env,path,params,method="GET"){
  if(!ready(env))fail(503,"El servicio de pago no está configurado.");
  const signed={apiKey:env.FLOW_API_KEY,...params};
  signed.s=await sign(signed,env.FLOW_SECRET_KEY);
  const base=mode(env)==="production"?"https://www.flow.cl/api":"https://sandbox.flow.cl/api";
  const query=new URLSearchParams(signed);
  const signal=AbortSignal.timeout(9000);
  const r=await fetch(base+path+(method==="GET"?"?"+query:""),{method,signal,redirect:"error",...(method==="POST"?{headers:{"Content-Type":"application/x-www-form-urlencoded"},body:query}:{})});
  if(!r.ok)throw Error("Flow request failed");
  return r.json();
}
function checkoutURL(url,t){
  if(typeof t!=="string"||t.length<1||t.length>512)throw Error("Invalid token");
  const u=new URL(url);
  if(u.protocol!=="https:"||u.username||u.password||!(u.hostname==="flow.cl"||u.hostname.endsWith(".flow.cl")))throw Error("Invalid checkout url");
  u.searchParams.set("token",t);return u.href;
}
const now=()=>Date.now();
async function rate(req,env,scope,limit){
  // Short-lived, salted IP buckets; no raw IP or payment data in logs.
  const interval=600000, part=Math.floor(now()/interval);
  const ip=req.headers.get("CF-Connecting-IP")||"unknown";
  const key=await sign({ip,scope,part},env.FLOW_SECRET_KEY||"dantagle-disabled");
  const r=await env.DB.prepare("INSERT INTO rate_limits(bucket,n,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n").bind(key,(part+2)*interval).first();
  if(Number(r?.n)>limit)fail(429,"Demasiadas solicitudes. Intenta nuevamente en unos minutos.");
}
const getReceipt=(db,h)=>db.prepare("SELECT * FROM orders WHERE receipt_hash = ?").bind(h).first();
const getFlow=(db,t)=>db.prepare("SELECT * FROM orders WHERE flow_token = ?").bind(t).first();
function publicOrder(row,env){
  if(!row)return {status:"not_found"};
  if(row.mode!==mode(env))return {status:"environment_mismatch"};
  if(row.status==="paid")return row.expires_at>now()?{status:"paid",url:productPath(row.product)+"#regalo="+row.gift_id,expiresAt:row.expires_at,mode:row.mode}:{status:"expired"};
  return {status:row.status,mode:row.mode,...(row.status==="pending"&&row.checkout_url?{checkoutUrl:row.checkout_url}:{})};
}
async function createOrder(req,env){
  if(!enabled(env))fail(503,"La activación aún no está disponible.");
  const v=await readJSON(req);
  if(!tokenValid(v.receipt))fail(400,"Código de recuperación inválido.");
  const product=v.product===undefined?"mision":productOf(v.product);if(!product)fail(400,"Producto desconocido.");const spec=PRODUCTS[product];
  const h=await hash(v.receipt);let existing=await getReceipt(env.DB,h);
  if(existing)return json(publicOrder(existing,env));
  await rate(req,env,"create",8);
  if(v.consent!==true)fail(400,"Debes autorizar el almacenamiento de tu misión.");
  const email=typeof v.email==="string"?v.email.trim():"";
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail(400,"Indica un correo válido.");
  const gift=product==="mision"?validateGift(v.gift):printableGift(v.gift,product);
  const id="MIS-"+crypto.randomUUID(), giftId=token(), created=now();
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO orders(receipt_hash,commerce_order,gift_id,product,mode,amount,email,gift_json,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(h,id,giftId,product,mode(env),spec.amount,email,JSON.stringify(gift),"creating",created,created).run();
  if(!inserted.meta?.changes)return json(publicOrder(await getReceipt(env.DB,h),env));
  // Only fixed, configured origins; never trust Host or browser-provided callback URLs.
  const origin=APP;
  try{
    const f=await flow(env,"/payment/create",{commerceOrder:id,subject:spec.title+" - Dan Tagle",currency:"CLP",amount:spec.amount,email,urlConfirmation:origin+API+"/confirmation",urlReturn:origin+API+"/return",timeout:86400},"POST");
    const url=checkoutURL(f.url,f.token);
    if(f.flowOrder===undefined||f.flowOrder===null)throw Error("Missing Flow order");
    await env.DB.prepare("UPDATE orders SET status='pending', flow_token=?, flow_order=?, checkout_url=?,updated_at=? WHERE commerce_order=? AND status='creating'").bind(f.token,String(f.flowOrder),url,now(),id).run();
  }catch{
    // A network timeout may have created an order upstream. Do not automatically create another.
    await env.DB.prepare("UPDATE orders SET status='create_uncertain',updated_at=? WHERE commerce_order=? AND status='creating'").bind(now(),id).run();
  }
  return json(publicOrder(await getReceipt(env.DB,h),env));
}
async function synchronize(row,env){
  if(!row?.flow_token||row.mode!==mode(env))return row;
  const f=await flow(env,"/payment/getStatus",{token:row.flow_token});
  if(f.commerceOrder!==row.commerce_order||String(f.flowOrder)!==row.flow_order||f.currency!=="CLP"||Number(f.amount)!==row.amount)throw Error("Order mismatch");
  const status={1:"pending",2:"paid",3:"rejected",4:"canceled"}[Number(f.status)];
  if(!status)throw Error("Unknown status");
  if(status==="paid"){
    const at=now();await env.DB.prepare("UPDATE orders SET status='paid',paid_at=COALESCE(paid_at,?),expires_at=COALESCE(expires_at,?),last_checked=?,updated_at=? WHERE receipt_hash=?").bind(at,at+expiresDays*86400000,at,at,row.receipt_hash).run();
  }else{
    await env.DB.prepare("UPDATE orders SET status=?,last_checked=?,updated_at=? WHERE receipt_hash=? AND status!='paid' AND (status='pending' OR status='creating')").bind(status,now(),now(),row.receipt_hash).run();
  }
  return getReceipt(env.DB,row.receipt_hash);
}
async function callback(req,env,isReturn){
  if(!ready(env))fail(503,"Servicio no configurado.");
  if(!req.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded"))fail(415,"Formato inválido.");
  if(Number(req.headers.get("content-length"))>4096)fail(413,"Solicitud demasiado grande.");
  const body=await req.text();if(body.length>4096)fail(413,"Solicitud demasiado grande.");
  const t=new URLSearchParams(body).get("token");
  if(!t||t.length>512)fail(400,"Token inválido.");
  const row=await getFlow(env.DB,t);
  if(row&&row.mode===mode(env)){
    try{await synchronize(row,env);}catch{if(!isReturn)fail(503,"No se pudo verificar el pago.");}
  }else if(!isReturn)fail(404,"Orden no encontrada.");
  return isReturn?new Response(null,{status:303,headers:{"Location":productPath(row?.product)+"#pago","Cache-Control":"no-store","Referrer-Policy":"no-referrer"}}):json({ok:true});
}
async function status(req,env){
  const v=await readJSON(req,1024);if(!tokenValid(v.receipt))fail(400,"Código inválido.");
  await rate(req,env,"status",90);
  let row=await getReceipt(env.DB,await hash(v.receipt));
  if(row&&row.mode===mode(env)&&row.status==="creating"&&row.updated_at<now()-60000){
    await env.DB.prepare("UPDATE orders SET status='create_uncertain' WHERE receipt_hash=? AND status='creating'").bind(row.receipt_hash).run();row=await getReceipt(env.DB,row.receipt_hash);
  }
  if(row&&row.mode===mode(env)&&row.status==="pending"&&row.flow_token&&row.last_checked<now()-12000&&ready(env)){
    const lock=await env.DB.prepare("UPDATE orders SET last_checked=? WHERE receipt_hash=? AND last_checked<? AND status='pending'").bind(now(),row.receipt_hash,now()-12000).run();
    if(lock.meta?.changes)try{row=await synchronize(row,env);}catch{/* Remains pending, no false activation. */}
  }
  return json(publicOrder(row,env));
}
async function gift(req,env){
  const v=await readJSON(req,1024);if(!tokenValid(v.giftId))fail(404,"Misión no encontrada.");
  await rate(req,env,"gift",50);
  const row=await env.DB.prepare("SELECT gift_json,mode,expires_at,product FROM orders WHERE gift_id=? AND status='paid' AND expires_at>?").bind(v.giftId,now()).first();
  if(!row||row.mode!==mode(env))fail(404,"Misión no encontrada o vencida.");
  return json({gift:JSON.parse(row.gift_json),mode:row.mode,product:row.product});
}
export default {
 async fetch(req,env){
  try{
    const u=new URL(req.url),path=u.pathname;
    if(path===API+"/config"&&req.method==="GET"){const product=productOf(u.searchParams.get("product")||"mision");if(!product)fail(400,"Producto desconocido.");return json({enabled:enabled(env),mode:mode(env),amount:PRODUCTS[product].amount,currency:"CLP",expiresDays,product});}
    if(!path.startsWith(API+"/"))return json({error:"Not found"},404);
    if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{...headers,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600"}});
    if(req.method!=="POST")fail(405,"Método no admitido.");
    const isCallback=path===API+"/confirmation"||path===API+"/return";
    if(!isCallback&&req.headers.get("Origin")&&req.headers.get("Origin")!==APP)fail(403,"Origen no autorizado.");
    if(!ready(env))fail(503,"La activación aún no está disponible.");
    await init(env.DB);
    if(path===API+"/orders")return await createOrder(req,env);
    if(path===API+"/status")return await status(req,env);
    if(path===API+"/gift")return await gift(req,env);
    if(isCallback)return await callback(req,env,path===API+"/return");
    return json({error:"Not found"},404);
  }catch(e){return e instanceof HTTPError?json({error:e.message},e.status):json({error:"No pudimos completar la solicitud. Intenta de nuevo."},503);}
 },
 // Optional daily cron. Keep a minimal audit row, discard personal gift text/photo after expiry.
 async scheduled(_event,env){
  if(!env.DB)return;await init(env.DB);
  await env.DB.prepare("DELETE FROM rate_limits WHERE expires_at<?").bind(now()).run();
  await env.DB.prepare("UPDATE orders SET gift_json='',email='' WHERE status='paid' AND expires_at<? AND gift_json!=''").bind(now()).run();
  await env.DB.prepare("UPDATE orders SET gift_json='',email='' WHERE status!='paid' AND created_at<? AND gift_json!=''").bind(now()-30*86400000).run();
 }
};
