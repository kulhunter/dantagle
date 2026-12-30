import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import app from "./protected-service-entry.mjs";
import {norma3Flow} from "./norma3-flow-rpc.mjs";
const origin="https://dantagle.cl", prefix="/la-norma-de-3/pago/";
const release="protected-fixture-v1", hash="a".repeat(64);
const zip="guias/La-Norma-de-3-Materiales.zip";
function db(schema) {
 const d=new DatabaseSync(":memory:");d.exec(readFileSync(new URL(schema,import.meta.url),"utf8"));
 function prepared(s,a){ const q=d.prepare(s);return {
  async first(){return q.get(...a)??null;},async run(){return {meta:{changes:q.run(...a).changes}};},
  async all(){return{results:q.all(...a).map(x=>x.data?{...x,data:Array.from(x.data)}:x)};}
 };}
 return {raw:d,binding:{prepare(s){return {...prepared(s,[]),bind(...a){return prepared(s,a);}};}}};
}
test("protected production route uses short session and streaming asset DB over private payments transport",async()=>{
 const orders=db("./service-core/schema.sql"), assets=db("../private-assets.sql");
 try {
 const movie=Uint8Array.from({length:49160},(_,i)=>i%251);
 const rows=[["index.html",Buffer.from("<h1>Test only</h1>")],["estudio.js",Buffer.from("// fixture")],["estudio.css",Buffer.from("/* fixture */")],["lecciones/01.mp4",movie],[zip,Buffer.from("synthetic handout fixture")]];
 assets.raw.prepare("INSERT INTO private_asset_release VALUES(?,?,?,1)").run(release,hash,rows.length);
 for(const [name,bytes] of rows){
  const key="course/"+name, sig=createHash("sha256").update(bytes).digest("hex");
  assets.raw.prepare("INSERT INTO private_asset_file VALUES(?,?,?,?)").run(release,key,bytes.length,sig);
  for(let i=0;i<bytes.length;i+=49152)assets.raw.prepare("INSERT INTO private_asset_part VALUES(?,?,?,?)").run(release,key,Math.floor(i/49152),bytes.subarray(i,i+49152));
 }
 const env={ORDERS:orders.binding,COURSE_ASSETS:assets.binding,COURSE_RELEASE:release,COURSE_MANIFEST_SHA:hash,N3_PROTECTED_RATE_KEY:"synthetic-rate-key-not-used-live"};
 let owner,confirmed=false,calls=0;
 env.N3_RESCATE_FLOW=norma3Flow({FLOW_MODE:"production",FLOW_API_KEY:"synthetic-flow-api-key",FLOW_SECRET_KEY:"synthetic-flow-secret"},async (p,opts)=>{
  calls++;const u=new URL(p);assert.equal(u.origin,"https://www.flow.cl");
  if(opts.method==="POST"){
   const q=new URLSearchParams(opts.body);owner=q.get("commerceOrder");
   assert.equal(q.get("amount"),"7990");assert.equal(q.get("timeout"),"1800");assert.equal(q.get("checkout_timeout"),"1800");assert.match(owner,/^n3-/);
   return Response.json({url:"https://api.flow.cl/pay",token:"synthetic-test-12"+calls,flowOrder:98764+calls});
  }
  return Response.json({commerceOrder:owner,flowOrder:98766,currency:"CLP",amount:7990,status:confirmed?2:1});
 });
 const req=(name,{body,headers={},method}={})=>app.fetch(new Request(origin+prefix+name,{method:method??(body?"POST":"GET"),body,headers:{"CF-Connecting-IP":"192.0.2.24",...(body?{Origin:origin,"Content-Type":"application/x-www-form-urlencoded"}:{}),...headers}}),env);
 assert.equal((await (await req("disponibilidad")).json()).available,false);
 assert.equal((await req("start",{body:"email=fixture%40example.test"})).status,503);
 assert.equal(calls,0);
 const staffToken="a".repeat(43);
 env.N3_STAFF_CREATE_ENABLED="1";
 env.N3_STAFF_INTENT_DIGEST=createHash("sha256").update(staffToken).digest("hex");
 env.N3_STAFF_INTENT_EXPIRES=String(Math.floor(Date.now()/1000)+60);
 assert.equal((await req("validacion",{body:"email=fixture%40example.test"})).status,404);
 assert.equal((await (await req("disponibilidad")).json()).available,false);
 const trial=await req("validacion",{body:"email=fixture%40example.test",headers:{Authorization:"Bearer "+staffToken}});
 assert.equal(trial.status,200);
 const trialCookie=trial.headers.get("Set-Cookie").split(";")[0];
 assert.equal((await req("aula/lecciones/01.mp4",{headers:{Cookie:trialCookie}})).status,401);
 assert.equal((await (await req("disponibilidad")).json()).available,false);
 env.N3_PUBLIC_CHECKOUT="true";env.N3_RELEASE_GATE="unpaid-live-intent-and-mocked-delivery";
 assert.equal((await req("validacion",{body:"email=fixture%40example.test",headers:{Authorization:"Bearer "+staffToken}})).status,404);
 assert.equal((await (await req("disponibilidad")).json()).available,true);
 const start=await req("start",{body:"email=fixture%40example.test"});assert.equal(start.status,200);
 const cookie=start.headers.get("Set-Cookie").split(";")[0];assert.match(start.headers.get("Set-Cookie"),/Max-Age=2592000; HttpOnly; Secure; SameSite=Lax/);
 assert.equal((await req("aula/lecciones/01.mp4",{headers:{Cookie:cookie}})).status,401);
 confirmed=true;
 assert.equal((await req("confirmar",{body:"token=synthetic-test-122"})).status,200);
 assert.equal((await req("aula/lecciones/01.mp4",{method:"HEAD"})).status,401);
 const range=await req("aula/lecciones/01.mp4",{headers:{Cookie:cookie,Range:"bytes=49151-49153"}});
 assert.equal(range.status,206);assert.deepEqual(new Uint8Array(await range.arrayBuffer()),movie.slice(49151,49154));
 const resources=await req("descarga",{headers:{Cookie:cookie}});assert.equal(resources.status,200);assert.match(resources.headers.get("Content-Disposition"),/La-Norma-de-3-Materiales.zip/);
 assert.equal((await req("aula/La-Norma-de-3-Curso.zip",{headers:{Cookie:cookie}})).status,404);
 assert.equal(calls,3);
 } finally {orders.raw.close();assets.raw.close();}
});

test("unrecognized Flow number types, unknown statuses, mismatched amount and off-site checkout URLs fail closed",async()=>{
 const id="n3-023e105f-2a42-4f8b-a1c1-73f6a2a30c0f";
 const credentials={FLOW_MODE:"production",FLOW_API_KEY:"synthetic-flow-api-key",FLOW_SECRET_KEY:"synthetic-flow-secret"};
 const good={commerceOrder:id,flowOrder:8080,currency:"CLP",amount:7990,status:2};
 for(const bad of [{status:"2"},{status:5},{amount:"7990"},{amount:7990.5},{flowOrder:"8080"},{flowOrder:1.5},{currency:"USD"},{commerceOrder:"other-merchant-order"}]){
  const rpc=norma3Flow(credentials,()=>Promise.resolve(Response.json({...good,...bad})));
  assert.deepEqual(await rpc.getStatus(id,"synthetic-test-123"),{ok:false,reason:"status-unverified"});
 }
 for(const bad of [null,[],{url:"https://example.test/checkout",flowOrder:8080,token:"synthetic-test-123"},{url:"https://api.flow.cl/checkout",flowOrder:"8080",token:"synthetic-test-123"}]){
  const rpc=norma3Flow(credentials,()=>Promise.resolve(Response.json(bad)));
  assert.equal((await rpc.create(id,"fixture@example.test")).ok,false);
 }
});

test("order diagnosis is GET-only and strips provider identifying fields",async()=>{
 const id="n3-023e105f-2a42-4f8b-a1c1-73f6a2a30c0f";
 const credentials={FLOW_MODE:"production",FLOW_API_KEY:"synthetic-flow-api-key",FLOW_SECRET_KEY:"synthetic-flow-secret"};
 let called=0;
 const rpc=norma3Flow(credentials,(url,opts)=>{
   called++;assert.equal(opts.method,"GET");
   const u=new URL(url);assert.equal(u.pathname,"/api/payment/getStatusByCommerceId");assert.equal(u.searchParams.get("commerceId"),id);
   return Promise.resolve(Response.json({commerceOrder:id,flowOrder:8080,currency:"CLP",amount:7990,status:1,payer:"discard@example.test"}));
 });
 assert.deepEqual(await rpc.diagnoseChannelAndOrder("legacy-order"),{stage:"invalid-request",http:null,code:null});
 assert.deepEqual(await rpc.diagnoseChannelAndOrder(id),{stage:"order-status-confirmed",http:200,code:null,status:1});
 assert.equal(called,1);
 const rejected=norma3Flow(credentials,()=>Promise.resolve(Response.json({code:"114",message:"do not relay"}, {status:401})));
 assert.deepEqual((await rejected.create(id,"fixture@example.test")).diagnostic,{stage:"flow-http",http:401,code:114});
});
