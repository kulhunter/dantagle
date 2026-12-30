// To be imported only by the existing Rescate worker's new named RPC entry.
const FLOW="https://www.flow.cl/api";
const ORIGIN="https://dantagle.cl";
const PREFIX=ORIGIN+"/la-norma-de-3/pago/";
const FIXED=7990;
const COMMERCE=/^n3-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const TOKEN=/^[A-Za-z0-9_-]{6,200}$/;
const HOSTS=new Set(["www.flow.cl","flow.cl","web.flow.cl","api.flow.cl"]);
const enc=new TextEncoder();
const orderNumber=x=>Number.isSafeInteger(x)&&x>0;
const deny=(reason="gateway-unavailable")=>({ok:false,reason});
function validatedCredential(env) {
 return env.FLOW_MODE==="production"&&[env.FLOW_API_KEY,env.FLOW_SECRET_KEY].every(
  v=>typeof v==="string"&&v.trim()===v&&v.length>=12&&v.length<=255
 );
}
const stages=new Set(["credential-config","invalid-request","flow-network","flow-http","flow-mime","flow-json","flow-response-shape","flow-checkout-host","gateway-unavailable"]);
const detail=(stage,http=null,code=null)=>({stage:stages.has(stage)?stage:"gateway-unavailable",http:Number.isInteger(http)&&http>=100&&http<=599?http:null,code:Number.isInteger(code)&&code>0&&code<10000?code:null});
async function call(env,operation,input,fetcher,trace=()=>{}){
 const p={apiKey:env.FLOW_API_KEY,...input};
 const bytes=Object.keys(p).sort().map(k=>k+String(p[k])).join("");
 const key=await crypto.subtle.importKey("raw",enc.encode(env.FLOW_SECRET_KEY),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const hex=Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode(bytes))),v=>v.toString(16).padStart(2,"0")).join("");
 const form=new URLSearchParams({...p,s:hex});
 const post=operation==="create";
 let r;
 try{r=await fetcher(FLOW+"/payment/"+operation+(post?"":"?"+form.toString()),{method:post?"POST":"GET",...(post?{body:form.toString()}:{}),redirect:"manual",signal:AbortSignal.timeout(8000),headers:{Accept:"application/json",...(post?{"Content-Type":"application/x-www-form-urlencoded"}:{})}});}
 catch{trace(detail("flow-network"));return null;}
 if(!r.ok){
  let err=null;
  if(/^application\/json(?:\s*;|$)/i.test(r.headers.get("Content-Type")||""))try{err=await r.json();}catch{}
  const code=typeof err?.code==="string"&&/^\d{1,4}$/.test(err.code)?Number(err.code):err?.code;
  trace(detail("flow-http",r.status,code));return null;
 }
 if(!/^application\/json(?:\s*;|$)/i.test(r.headers.get("Content-Type")||"")){trace(detail("flow-mime",r.status));return null;}
 let result;try{result=await r.json();}catch{trace(detail("flow-json",r.status));return null;}
 return result&&typeof result==="object"&&!Array.isArray(result)?result:null;
}
export function norma3Flow(env,fetcher=(url,init)=>fetch(url,init)){
 return Object.freeze({
  async create(merchantOrder,email){
   if(!validatedCredential(env))return {...deny(),diagnostic:detail("credential-config")};
   let failure=detail("flow-response-shape");
   const trace=x=>{failure=x;};
   if(!COMMERCE.test(merchantOrder??"")||typeof email!=="string"||email.length>254||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email))return deny("invalid-request");
   try{
    const data=await call(env,"create",{commerceOrder:merchantOrder,subject:"La Norma de 3 · Estudio DanTagle",amount:FIXED,currency:"CLP",payment_currency:"CLP",email,urlConfirmation:PREFIX+"confirmar",urlReturn:PREFIX+"volver",timeout:1800,checkout_timeout:1800},fetcher,trace);
    if(!data||typeof data.url!=="string"||typeof data.token!=="string"||!TOKEN.test(data.token)||!orderNumber(data.flowOrder))return {...deny(),diagnostic:failure};
    const u=new URL(data.url);
    if(u.protocol!=="https:"||!HOSTS.has(u.hostname)||u.username||u.password||u.port||u.hash)return {...deny(),diagnostic:detail("flow-checkout-host")};
    return {ok:true,data:{url:u.href,token:data.token,flowOrder:data.flowOrder}};
   }catch{return {...deny(),diagnostic:failure};}
  },
  async diagnoseChannelAndOrder(merchantOrder){
   if(!validatedCredential(env))return detail("credential-config");
   if(!COMMERCE.test(merchantOrder??""))return detail("invalid-request");
   let failure=detail("flow-response-shape");
   try{
    const p=await call(env,"getStatusByCommerceId",{commerceId:merchantOrder},fetcher,d=>{failure=d;});
    if(!p||p.commerceOrder!==merchantOrder||p.currency!=="CLP"||p.amount!==FIXED||!orderNumber(p.flowOrder)||!Number.isInteger(p.status)||p.status<1||p.status>4)return failure;
    return {stage:"order-status-confirmed",http:200,code:null,status:p.status};
   }catch{return failure;}
  },
  async getStatus(merchantOrder,token){
   if(!validatedCredential(env))return deny();
   if(!COMMERCE.test(merchantOrder??"")||typeof token!=="string"||!TOKEN.test(token))return deny("invalid-request");
   try {
    const p=await call(env,"getStatus",{token},fetcher);
    if(!p||p.commerceOrder!==merchantOrder||p.currency!=="CLP"||p.amount!==FIXED||!orderNumber(p.flowOrder)||!Number.isInteger(p.status)||p.status<1||p.status>4)return deny("status-unverified");
    // No payer, email or other orders are exposed across the internal transport.
    return {ok:true,data:{commerceOrder:merchantOrder,currency:"CLP",amount:FIXED,flowOrder:p.flowOrder,status:p.status}};
   }catch{return deny();}
  },
 });
}
