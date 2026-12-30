import {worker} from "./service-core/worker.mjs";
import {privateAssets} from "../private-assets.mjs";
const ORIGIN="https://dantagle.cl", PATH="/la-norma-de-3/pago/";
const common={"Content-Type":"text/plain; charset=utf-8","Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex,nofollow","X-Content-Type-Options":"nosniff"};
const core=worker(async ()=>{throw new Error("Only the Rescate service binding may transport payment");});
export default {
 async fetch(req, env){
  const u=new URL(req.url);
  if(u.origin!==ORIGIN||!u.pathname.startsWith(PATH))return new Response(null,{status:404,headers:common});
  try {
   const LESSONS=privateAssets(env.COURSE_ASSETS,env.COURSE_RELEASE,env.COURSE_MANIFEST_SHA);
   return await core.fetch(req,{
      ORDERS:env.ORDERS,LESSONS,SITE_ORIGIN:ORIGIN,FLOW_MODE:"production",
      FLOW_GATEWAY:env.N3_RESCATE_FLOW, RATE_KEY:env.N3_PROTECTED_RATE_KEY,
      // Fail closed; deployment must explicitly set both flags after independently verifying fulfillment.
      CHECKOUT_ENABLED:env.N3_PUBLIC_CHECKOUT==="true"?"1":"0",
      FLOW_LAUNCH_VERIFIED:env.N3_FLOW_E2E_VERIFIED==="true"?"1":"0",
   });
  } catch{return new Response("Compra y aula no disponibles.",{status:503,headers:common});}
 }
};
