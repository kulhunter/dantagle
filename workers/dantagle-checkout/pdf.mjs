// Reuses exactly the editor's printable layouts; rendering happens without client scripts.
import "../../taller/print.js";
import {css,assets} from "./print-style.mjs";
const kinds={micomuna:"board",juegodemesa:"board-personal",invitacion:"invite","14febrero":"couple",cuentopersonalizado:"story",juegopersonalizado:"friends"};
const accents={micomuna:"ochre",juegodemesa:"blue",invitacion:"rose","14febrero":"rose",cuentopersonalizado:"forest",juegopersonalizado:"blue"};
const assetOrigin="https://dantagle.cl";
const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,"0")).join("");
function b64(a){let s="";for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}
async function asset(path){
 const r=await fetch(assetOrigin+path,{redirect:"error",signal:AbortSignal.timeout(10000)});
 if(!r.ok||Number(r.headers.get("content-length"))>1000000)throw Error("Asset unavailable");
 const data=await r.arrayBuffer();
 if(data.byteLength>1000000||hex(await crypto.subtle.digest("SHA-256",data))!==assets[path])throw Error("Asset integrity mismatch");
 return "data:"+ (path.endsWith(".woff")?"font/woff":"image/webp")+";base64,"+b64(new Uint8Array(data));
}
export async function buildHTML(product,gift){
 if(!Object.hasOwn(kinds,product))throw Error("Invalid product");
 let style=css,pages=globalThis.PrintStudio.render(kinds[product],gift).join("");
 // Only known, integrity-checked static assets. No network access by the renderer.
 const paths=Object.keys(assets).filter(p=>p.endsWith(".woff")||product==="cuentopersonalizado");
 const values=await Promise.all(paths.map(asset));
 for(let i=0;i<paths.length;i++){style=style.replaceAll(paths[i],values[i]);pages=pages.replaceAll('src="'+paths[i]+'"','src="'+values[i]+'"');}
 const policy="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'";
 return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><style>'+style+'</style></head><body class="print-authorized" data-accent="'+accents[product]+'"><main id="print-area">'+pages+'</main></body></html>';
}
export async function makePDF(env,product,gift){
 const html=await buildHTML(product,gift);
 const r=await env.BROWSER.quickAction("pdf",{html,pdfOptions:{format:"letter",preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false,timeout:30000},rejectResourceTypes:["script","xhr","fetch","websocket","eventsource","media"],rejectRequestPattern:["^https?://"]});
 if(!r.ok||!r.headers.get("content-type")?.includes("application/pdf"))throw Error("PDF failed");
 const b=new Uint8Array(await r.arrayBuffer());
 if(b.length<100||b.length>20000000||new TextDecoder().decode(b.subarray(0,5))!=="%PDF-")throw Error("Invalid PDF");
 return b;
}
