import { test } from "node:test";
import assert from "node:assert/strict";
import {createHmac} from "node:crypto";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {worker,signed} from "./worker.mjs";
const ORIGIN="https://dantagle.cl";
const P="/la-norma-de-3/pago/";
const ZIP="guias/La-Norma-de-3-Materiales.zip";
const SECRET="synthetic-fixture-only-secret";

function harness(){
 const sql = new DatabaseSync(":memory:");
 sql.exec(readFileSync(new URL("./schema.sql",import.meta.url),"utf-8"));
 let assets=new Map(["index.html","estudio.js","estudio.css","lecciones/01.mp4",ZIP].map(k=>["course/"+k,new Uint8Array([12,13,14,15,16])]));
 const env={SITE_ORIGIN:ORIGIN,FLOW_MODE:"sandbox",FLOW_API_KEY:"synthetic-fixture-only-key",FLOW_SECRET_KEY:SECRET,RATE_KEY:"synthetic-not-a-real-rate-limit-key",CHECKOUT_ENABLED:"1",ORDERS:{prepare(q){return {bind(...a){return {async first(){return sql.prepare(q).get(...a)},async run(){return {meta:{changes:sql.prepare(q).run(...a).changes}}}}},async first(){return sql.prepare(q).get()}}}},LESSONS:{
   async head(k){return assets.has(k)?{size:assets.get(k).length}:null;},
   async get(k,x){if(!assets.has(k))return null;const a=assets.get(k);const b=x?.range?a.slice(x.range.offset,x.range.offset+x.range.length):a;return {body:new Response(b).body};}
 }};
 const rows=new Map();let calls=0;let dropCreate=false;
 const f=async(url,opt)=>{
  const u=new URL(url);assert.equal(u.origin,"https://sandbox.flow.cl");
  assert.equal(opt.redirect,"error");
  if(u.pathname.endsWith("/payment/create")){
   if(dropCreate)return new Response(null,{status:302,headers:{location:"https://example.test"}});
   const a=Object.fromEntries(opt.body);const s=a.s;delete a.s;
   assert.equal(s,(await signed(SECRET,a)).get("s"));assert.equal(a.amount,"7990");assert.equal(a.currency,"CLP");
   assert.equal(a.urlConfirmation,ORIGIN+P+"confirmar");
   const flowOrder=300+rows.size,token="fixture-"+flowOrder;
   rows.set(token,{commerceOrder:a.commerceOrder,flowOrder,status:1,amount:7990,currency:"CLP"});
   return Response.json({url:"https://sandbox.flow.cl/app/web/pay.php",token,flowOrder});
  }
  calls++;
  const a=Object.fromEntries(u.searchParams);assert.equal((await signed(SECRET,{apiKey:a.apiKey,token:a.token})).get("s"),a.s);
  return rows.has(a.token)?Response.json(rows.get(a.token)):Response.json({}, {status:400});
 };
 const W=worker(f);
 const req=(path,{body,cookie,incomingOrigin=ORIGIN,headers={},method}={})=>W.fetch(new Request(ORIGIN+P+path,{
  method:method||(body!==undefined?"POST":"GET"),headers:{"CF-Connecting-IP":"192.0.2.42",...(body!==undefined?{Origin:incomingOrigin,"Content-Type":"application/x-www-form-urlencoded"}:{}),...(cookie?{Cookie:cookie}:{}),...headers},
  body
 }),env);
 const create=async()=>{
  const r=await req("start",{body:"email=person%40example.test"});
  assert.equal(r.status,200);assert.match(r.headers.get("Set-Cookie"),/HttpOnly; Secure; SameSite=Lax/);
  const html=await r.text();assert.match(html,/sandbox\.flow\.cl\/app\/web\/pay.php/);
  const recovery=html.match(/id="save" readonly value="([A-Za-z0-9_-]{43})"/)?.[1];
  assert.ok(recovery);return {recovery,cookie:r.headers.get("Set-Cookie").split(";")[0],token:[...rows.keys()].at(-1)};
 };
 return {sql,assets,rows,env,req,create,calls:()=>calls,failCreate:()=>dropCreate=true};
}
test("official sign concatenates alphabetically",async()=>{
 const got=(await signed(SECRET,{token:"abc-123",apiKey:"synthetic"})).get("s");
 assert.equal(got,createHmac("sha256",SECRET).update("apiKeysynthetictokenabc-123").digest("hex"));
});
test("checkout disabled, sandbox not publicly advertised, and production cannot open before launch verification",async()=>{
 const h=harness();assert.deepEqual(await (await h.req("disponibilidad")).json(),{available:false,amount:7990,currency:"CLP"});
 h.env.CHECKOUT_ENABLED="0";assert.equal((await h.req("start",{body:"email=x%40example.test"})).status,503);
 h.env.CHECKOUT_ENABLED="1";h.env.FLOW_MODE="production";assert.equal((await h.req("start",{body:"email=x%40example.test"})).status,503);
 h.env.FLOW_LAUNCH_VERIFIED="1";h.assets.delete("course/"+ZIP);
 assert.equal((await (await h.req("disponibilidad")).json()).available,false);
});
test("no access when payment pending or without recovery",async()=>{
 const h=harness();const {cookie,token}=await h.create();
 assert.equal((await h.req("aula/",{cookie})).status,401);
 assert.equal((await h.req("descarga")).status,401);
 const back=await h.req("volver",{body:"token="+token,incomingOrigin:"https://sandbox.flow.cl"});
 assert.equal(back.status,303);assert.equal(back.headers.get("Set-Cookie"),null);
 assert.match(await (await h.req("estado",{cookie})).text(),/Esperando confirmación/);
 assert.equal((await h.req("aula/lecciones/01.mp4",{cookie})).status,401);
});
test("verified payment, resources ZIP, browser rotation and expiry",async()=>{
 const h=harness();const {cookie,token,recovery:code}=await h.create();
 h.rows.get(token).status=2;
 assert.equal((await h.req("confirmar",{body:"token="+token,incomingOrigin:"https://sandbox.flow.cl"})).status,200);
 assert.equal((await h.req("confirmar",{body:"token="+token})).status,200);
 assert.equal(h.calls(),1);
 assert.equal((await h.req("estado",{cookie})).status,200);
 assert.equal((await h.req("aula/",{cookie})).status,200);
 const dl=await h.req("descarga",{cookie});assert.equal(dl.status,200);assert.equal(dl.headers.get("Content-Type"),"application/zip");assert.match(dl.headers.get("Cache-Control"),/no-store/);
 const m=await h.req("aula/lecciones/01.mp4",{cookie,headers:{Range:"bytes=1-2"}});assert.equal(m.status,206);assert.equal(m.headers.get("Content-Range"),"bytes 1-2/5");assert.deepEqual([...new Uint8Array(await m.arrayBuffer())],[13,14]);
 assert.equal((await h.req("aula/lecciones/01.mp4",{cookie,headers:{Range:"bytes=12-14"}})).status,416);
 assert.notEqual(code,cookie.split("=")[1]);
 assert.equal((await h.req("aula/"+ZIP,{cookie})).status,200);
 assert.equal((await h.req("aula/La-Norma-de-3-Curso.zip",{cookie})).status,404);
 assert.equal((await h.req("aula/lecciones/01.mp4",{method:"HEAD"})).status,401);
 const recovery=await h.req("recuperar",{body:"code="+code});assert.equal(recovery.status,303);
 const nextCookie=recovery.headers.get("Set-Cookie").split(";")[0];
 assert.notEqual(nextCookie,cookie);assert.notEqual(nextCookie.split("=")[1],code);
 assert.equal((await h.req("aula/",{cookie})).status,401);
 assert.equal((await h.req("aula/lecciones/01.mp4",{cookie,headers:{Range:"bytes=1-2"}})).status,401);
 assert.equal((await h.req("aula/",{cookie:nextCookie})).status,200);
 assert.equal((await h.req("aula/lecciones/01.mp4",{cookie:nextCookie,method:"HEAD"})).status,200);
 h.sql.exec("UPDATE course_browser_session SET expires_at=1");
 assert.equal((await h.req("aula/",{cookie:nextCookie})).status,401);
 assert.equal((await h.req("aula/",{cookie:"norma3_access="+token})).status,401);
 assert.equal((await h.req("descarga")).status,401);
 assert.ok(!h.sql.prepare("SELECT * FROM course_orders").get().access_digest.includes(code));
});
test("mismatch amount or order does not authorize access",async()=>{
 const h=harness();const {cookie,token}=await h.create();const b=h.rows.get(token);b.status=2;
 for(const [k,v] of [["amount",7989],["currency","XXX"],["commerceOrder","different-order"],["flowOrder",902]]){
  const before=b[k];b[k]=v;assert.equal((await h.req("confirmar",{body:"token="+token})).status,409);
  assert.equal((await h.req("descarga",{cookie})).status,401);b[k]=before;
 }
});
test("provider redirect causes ordinality failure without a buyer session",async()=>{
 const h=harness();h.failCreate();const r=await h.req("start",{body:"email=a%40example.test"});
 assert.equal(r.status,503);assert.equal(r.headers.get("Set-Cookie"),null);
 assert.equal(h.sql.prepare("SELECT status FROM course_orders").get().status,"unavailable");
});
test("limits invalid origin, duplicate parameters and unknown callbacks",async()=>{
 const h=harness();assert.equal((await h.req("start",{body:"email=a%40example.test",incomingOrigin:"https://unrelated.test"})).status,403);
 assert.equal((await h.req("start",{body:"email=a%40example.test&email=b%40example.test"})).status,400);
 assert.equal((await h.req("confirmar",{body:"token=fixture-unknown"})).status,404);
 assert.equal(h.calls(),0);
});
test("sandbox session never becomes a production entitlement",async()=>{
 const h=harness();const {cookie,token}=await h.create();h.rows.get(token).status=2;
 assert.equal((await h.req("confirmar",{body:"token="+token})).status,200);
 assert.equal((await h.req("descarga",{cookie})).status,200);
 h.env.FLOW_MODE="production";
 assert.equal((await h.req("descarga",{cookie})).status,401);
});
test("rejected and cancelled payments remain locked",async()=>{
 for(const status of [3,4]){
  const h=harness();const {cookie,token}=await h.create();h.rows.get(token).status=status;
  assert.equal((await h.req("confirmar",{body:"token="+token})).status,200);
  assert.match(await (await h.req("estado",{cookie})).text(),/Pago no confirmado/);
  assert.equal((await h.req("aula/",{cookie})).status,401);
 }
});
