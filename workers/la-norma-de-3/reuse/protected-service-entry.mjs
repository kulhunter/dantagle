import {worker} from "./service-core/worker.mjs";
import {privateAssets} from "../private-assets.mjs";
const ORIGIN="https://dantagle.cl", PATH="/la-norma-de-3/pago/";
const common={"Content-Type":"text/plain; charset=utf-8","Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex,nofollow","X-Content-Type-Options":"nosniff"};
const core=worker(async ()=>{throw new Error("Only the Rescate service binding may transport payment");});
const TEST_PATH=PATH+"validacion", DIAG_PATH=PATH+"validacion-diagnostico";
const DIAG_STAGES=new Set(["credential-config","invalid-request","flow-network","flow-http","flow-mime","flow-json","flow-response-shape","flow-checkout-host","gateway-unavailable","order-status-confirmed","no-unique-prior-order","unconfigured-order-window","rpc-exception","course-local-failure"]);
function diagnostic(d){
 return new Response(JSON.stringify({stage:DIAG_STAGES.has(d?.stage)?d.stage:"course-local-failure",
  http:Number.isInteger(d?.http)&&d.http>=100&&d.http<=599?d.http:null,
  code:Number.isInteger(d?.code)&&d.code>0&&d.code<10000?d.code:null,
  status:d?.stage==="order-status-confirmed"&&Number.isInteger(d.status)&&d.status>=1&&d.status<=4?d.status:null
 }),{status:200,headers:{...common,"Content-Type":"application/json; charset=utf-8"}});
}
async function priorOrder(env){
 const min=Number(env.N3_DIAG_FROM),max=Number(env.N3_DIAG_UNTIL),now=Math.floor(Date.now()/1000);
 if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min<=0||max>now||min>=max||max-min>180||min<now-86400)return diagnostic({stage:"unconfigured-order-window"});
 const rows=await env.ORDERS.prepare("SELECT commerce_order FROM course_orders WHERE flow_mode='production' AND status IN ('creating','unavailable') AND amount=7990 AND currency='CLP' AND created_at BETWEEN ? AND ? LIMIT 2").bind(min,max).all();
 if(rows?.results?.length!==1)return diagnostic({stage:"no-unique-prior-order"});
 try{return diagnostic(await env.N3_RESCATE_FLOW.diagnoseChannelAndOrder(rows.results[0].commerce_order));}
 catch{return diagnostic({stage:"rpc-exception"});}
}
const LAUNCH_GATE="unpaid-live-intent-and-mocked-delivery";
async function authorizeTest(req,env) {
 const digest=env.N3_STAFF_INTENT_DIGEST, until=Number(env.N3_STAFF_INTENT_EXPIRES);
 const now=Math.floor(Date.now()/1000);
 const token=(req.headers.get("Authorization")||"").match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
 if(req.method!=="POST"||req.headers.get("Origin")!==ORIGIN||!token||!/^[0-9a-f]{64}$/.test(digest||"")||!Number.isSafeInteger(until)||until<=now||until>now+3600)return false;
 const actual=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token)));
 let mismatch=0;
 for(let i=0;i<32;i++)mismatch|=actual[i]^Number.parseInt(digest.slice(i*2,i*2+2),16);
 return mismatch===0;
}
export default {
 async fetch(req, env){
  const u=new URL(req.url);
  if(u.origin!==ORIGIN||!u.pathname.startsWith(PATH))return new Response(null,{status:404,headers:common});
  try {
   const open=env.N3_PUBLIC_CHECKOUT==="true"&&env.N3_RELEASE_GATE===LAUNCH_GATE;
   const testing=u.pathname===TEST_PATH, diagnosing=u.pathname===DIAG_PATH;
   if(testing||diagnosing){
    if(open||u.search||!await authorizeTest(req,env))return new Response(null,{status:404,headers:common});
    if(diagnosing)return await priorOrder(env);
    if(env.N3_STAFF_CREATE_ENABLED!=="1")return new Response(null,{status:404,headers:common});
    const headers=new Headers(req.headers);
    headers.delete("Authorization");
    req=new Request(ORIGIN+PATH+"start",{method:"POST",headers,body:req.body,duplex:"half"});
   }
   const LESSONS=privateAssets(env.COURSE_ASSETS,env.COURSE_RELEASE,env.COURSE_MANIFEST_SHA);
   let failure;
   const service=env.N3_RESCATE_FLOW;
   const scoped=testing&&service?{
    async create(...args){
     try{const r=await service.create(...args);if(r?.ok!==true)failure=r?.diagnostic;return r;}
     catch{failure={stage:"rpc-exception"};return null;}
    },
    getStatus(...args){return service.getStatus(...args);}
   }:service;
   const result=await core.fetch(req,{
      ORDERS:env.ORDERS,LESSONS,SITE_ORIGIN:ORIGIN,FLOW_MODE:"production",
      FLOW_GATEWAY:scoped, RATE_KEY:env.N3_PROTECTED_RATE_KEY,
      // No live paid transaction is claimed by the deliberate release gate.
      CHECKOUT_ENABLED:open||testing?"1":"0",
      FLOW_LAUNCH_VERIFIED:open||testing?"1":"0",
   });
   if(testing&&result.status===503)return diagnostic(failure);
   return result;
  } catch{return new Response("Compra y aula no disponibles.",{status:503,headers:common});}
 }
};
