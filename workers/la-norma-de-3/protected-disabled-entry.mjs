import {worker} from "./protected-core.mjs";
import {privateAssets} from "./private-assets.mjs";
const ORIGIN="https://dantagle.cl", PATH="/la-norma-de-3/pago/";
const common={"Content-Type":"text/plain; charset=utf-8","Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex,nofollow","X-Content-Type-Options":"nosniff"};
const unavailable=()=>new Response("Compra no disponible.",{status:503,headers:common});
const core=worker(async ()=>{throw new Error("No payment transport in this disabled build");});
export default {
 async fetch(req, env){
  const u=new URL(req.url);
  if(u.origin!==ORIGIN||!u.pathname.startsWith(PATH))return new Response(null,{status:404,headers:common});
  if(u.pathname===PATH+"disponibilidad"&&req.method==="GET")return Response.json({available:false,amount:7990,currency:"CLP"},{headers:{...common,"Content-Type":"application/json"}});
  if(["start","confirmar","volver"].includes(u.pathname.slice(PATH.length)))return unavailable();
  const fn=u.pathname.slice(PATH.length), method=req.method;
  if(fn.startsWith("aula/")||fn==="descarga"){
    // No buyer entitlements can be issued in this rehearsal. No private asset is ever read here.
    return new Response("Acceso protegido.",{status:401,headers:common});
  }
  try {
    const LESSONS=privateAssets(env.COURSE_ASSETS,env.COURSE_RELEASE,env.COURSE_MANIFEST_SHA);
    return core.fetch(req,{
      ORDERS:env.ORDERS,LESSONS,SITE_ORIGIN:ORIGIN,FLOW_MODE:"production",
      RATE_KEY:env.N3_PROTECTED_RATE_KEY,CHECKOUT_ENABLED:"0",FLOW_LAUNCH_VERIFIED:"0"
    });
  } catch{return unavailable();}
 }
};
