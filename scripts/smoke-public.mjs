import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';

const canonicalOrigin='https://dantagle.cl';
export const publicRoutes=Object.freeze(['/herramientas/','/cotizaciones/','/juego-imprimible/','/cobro-claro/','/album-fotos-qr-eventos/','/previsita-aire-acondicionado/','/previsita-aire-acondicionado/instalacion-estandar/','/juego-imprimible/kit-detectives/','/aventura/','/abrelo-cuando/','/productos/','/videojuego-personalizado-para-parejas/']);
export const publicDownloads=Object.freeze(['acertijos','imagenes','guia'].map(kind=>'/juego-imprimible/kit-detectives/detectives-'+kind+'.pdf'));
const products=['videojuego-personalizado-para-parejas'];

export function originOnly(value, allowLoopbackHttp = false) {
  const u=new URL(value);
  if(u.username||u.password||u.search||u.hash||u.pathname!=='/')throw Error('Provide an origin, with no path, query or credentials.');
  if(u.protocol==='https:') return u.origin;
  if(allowLoopbackHttp&&u.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(u.hostname))return u.origin;
  throw Error('HTTPS is required; plain HTTP is allowed only for explicit loopback testing.');
}

export async function smoke({ site=canonicalOrigin, checkout=site, allowLoopbackHttp=false, expectedMode='either', timeout=10000 }={}) {
  site=originOnly(site,allowLoopbackHttp);
  checkout=originOnly(checkout,allowLoopbackHttp);
  if(!['sandbox','production','either'].includes(expectedMode))throw Error('Invalid checkout mode expectation.');
  if(!Number.isFinite(timeout)||timeout<100||timeout>60000)throw Error('Timeout must be 100–60000 milliseconds.');
  const probe=async (origin,path)=>{
    try{
      const r=await fetch(new URL(path,origin),{method:'GET',redirect:'manual',signal:AbortSignal.timeout(timeout),headers:{accept:'*/*'}});
      return {status:r.status,type:r.headers.get('content-type')||'',robots:r.headers.get('x-robots-tag')||'',body:await r.text()};
    }catch{
      return {status:null,type:'',robots:'',body:''};
    }
  };
  const pageChecks=await Promise.all(publicRoutes.map(async route=>{
    const r=await probe(site,route);
    const canonical=new RegExp('<link\\b(?=[^>]*\\brel=["\\\']canonical["\\\'])(?=[^>]*\\bhref=["\\\']https://dantagle\\.cl'+route+'["\\\'])[^>]*>','i');
    const noindex=/\bnoindex\b/i.test(r.robots)||/<meta\b(?=[^>]*\bname=["'](?:robots|googlebot)["'])(?=[^>]*\bcontent=["'][^"']*\bnoindex\b)[^>]*>/i.test(r.body);
    const staticContent=(!['aventura','abrelo-cuando',...products].includes(route.slice(1,-1))||(/<h1\b[^>]*>\s*[^<\s]/i.test(r.body)&&/\bid=["']product-faq["']/i.test(r.body)));
    const ok=r.status===200 && /^text\/html\b/i.test(r.type) && canonical.test(r.body) && !noindex && staticContent;
    return {route,status:r.status,ok,noindex,staticContent};
  }));
  const sitemap = await probe(site,'/sitemap.xml');
  const locs=[...sitemap.body.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map(m=>m[1]);
  const missing=publicRoutes.filter(route=>!locs.includes(canonicalOrigin+route));
  // Public sitemap only. Do not return the strings of unexpected URLs (they could contain private share keys).
  const unsafeCount=locs.filter(value=>{
    try {
      const u=new URL(value);
      return u.origin!==canonicalOrigin||!!(u.username||u.password||u.search||u.hash)||
        /^\/api(?:\/|$)/i.test(u.pathname)||publicDownloads.includes(u.pathname);
    } catch { return true }
  }).length;
  const sitemapOK=sitemap.status===200&&/^(?:application|text)\/xml\b/i.test(sitemap.type)&&missing.length===0&&unsafeCount===0;
  const downloadChecks=await Promise.all(publicDownloads.map(async route=>{
    const r=await probe(site,route);
    return {route,status:r.status,ok:r.status===200&&/^application\/pdf\b/i.test(r.type)&&r.body.startsWith('%PDF-')};
  }));
  const siteReady=pageChecks.every(c=>c.ok)&&sitemapOK&&downloadChecks.every(c=>c.ok);
  const checkoutChecks=await Promise.all(products.map(async product=>{
    const path='/api/checkout/v1/config?product='+product;
    const r=await probe(checkout,path);
    const result={product,status:r.status,ready:false,reason:'not-json'};
    if(r.status!==200){result.reason=r.status===404?'worker route not deployed (HTTP 404)':r.status===null?'unreachable (network/TLS/timeout)':'unexpected HTTP status';return result;}
    if(!/^application\/json\b/i.test(r.type))return result;
    let config;
    try{config=JSON.parse(r.body);}catch{return result;}
    if(config?.product!==product||config?.currency!=='CLP'||config?.amount!==9990||config.delivery!=="experience"||!['sandbox','production'].includes(config?.mode)){
      result.reason='unexpected checkout configuration';return result;
    }
    result.mode=config.mode;
    if(config.enabled!==true){result.reason='checkout returns enabled=false';return result;}
    if(expectedMode!=='either'&&config.mode!==expectedMode){result.reason='checkout is in the wrong mode';return result;}
    result.ready=true;result.reason='config available (no payment or order tested)';return result;
  }));
  return {siteReady,pageChecks,downloadChecks,sitemap:{status:sitemap.status,ok:sitemapOK,missing,unsafeCount},checkoutReady:checkoutChecks.every(c=>c.ready),checkoutChecks};
}

export function exitStatus(result,requireCheckout){
  return !result.siteReady ? 1 : requireCheckout&&!result.checkoutReady ? 2 : 0;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const {values:v}=parseArgs({options:{site:{type:'string'},checkout:{type:'string'},'allow-loopback-http':{type:'boolean'},'require-checkout':{type:'boolean'},'checkout-mode':{type:'string'},timeout:{type:'string'},json:{type:'boolean'}}});
    const result=await smoke({site:v.site,checkout:v.checkout,allowLoopbackHttp:v['allow-loopback-http'],expectedMode:v['checkout-mode'],timeout:v.timeout?Number(v.timeout):undefined});
    if(v.json)process.stdout.write(JSON.stringify(result,null,2)+'\n');
    else{
      for(const c of result.downloadChecks)console.log(c.ok?'PASS':'FAIL',c.status??'--',c.route);
      for(const c of result.pageChecks)console.log(c.ok?'PASS':'FAIL',c.status??'--',c.route,c.noindex?'noindex':!c.staticContent?'missing static content':'');
      console.log(result.sitemap.ok?'PASS':'FAIL',result.sitemap.status??'--','/sitemap.xml',result.sitemap.missing.join(' '),result.sitemap.unsafeCount?('unexpected URLs: '+result.sitemap.unsafeCount):'');
      for(const c of result.checkoutChecks) console.log(c.ready?'READY':'NOT READY',c.status??'--',c.product,c.mode??'',c.reason);
      console.log('Read-only: GET config only. No orders, payments or credentials used.');
    }
    process.exitCode=exitStatus(result,v['require-checkout']);
  }catch{
    console.error('Invalid options. Use --site, --checkout, --allow-loopback-http, --require-checkout, --checkout-mode sandbox|production|either, --timeout or --json.');
    process.exitCode=64;
  }
}
