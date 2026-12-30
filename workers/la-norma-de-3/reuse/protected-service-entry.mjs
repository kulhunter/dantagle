import {worker} from "./service-core/worker.mjs";
import {privateAssets} from "../private-assets.mjs";
const ORIGIN="https://dantagle.cl", PATH="/la-norma-de-3/pago/";
const common={"Content-Type":"text/plain; charset=utf-8","Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex,nofollow","X-Content-Type-Options":"nosniff"};
const core=worker(async ()=>{throw new Error("Only the Rescate service binding may transport payment");});
const TEST_PATH=PATH+"validacion";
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
   const testing=u.pathname===TEST_PATH;
   if(testing){
    if(open||u.search||!await authorizeTest(req,env))return new Response(null,{status:404,headers:common});
    const headers=new Headers(req.headers);
    headers.delete("Authorization");
    req=new Request(ORIGIN+PATH+"start",{method:"POST",headers,body:req.body,duplex:"half"});
   }
   const LESSONS=privateAssets(env.COURSE_ASSETS,env.COURSE_RELEASE,env.COURSE_MANIFEST_SHA);
   return await core.fetch(req,{
      ORDERS:env.ORDERS,LESSONS,SITE_ORIGIN:ORIGIN,FLOW_MODE:"production",
      FLOW_GATEWAY:env.N3_RESCATE_FLOW, RATE_KEY:env.N3_PROTECTED_RATE_KEY,
      // No live paid transaction is claimed by the deliberate release gate.
      CHECKOUT_ENABLED:open||testing?"1":"0",
      FLOW_LAUNCH_VERIFIED:open||testing?"1":"0",
   });
  } catch{return new Response("Compra y aula no disponibles.",{status:503,headers:common});}
 }
};
