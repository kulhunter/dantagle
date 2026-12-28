import {test} from "node:test";
import assert from "node:assert/strict";
import {createHmac} from "node:crypto";
import {DatabaseSync} from "node:sqlite";
import {API,createGiftCheckout,signFlow} from "./checkout.mjs";

const ORIGIN="https://dantagle.cl";
const RECEIPT="ab".repeat(32), OTHER="cd".repeat(32);
const KEY="products/familia/v1.json";
const CATALOG={familia:{title:"Día en familia",price:6490,engine:"familia",version:"v1"},
  parejas:{title:"Una cita",price:5990,engine:"parejas"}, archivo:{title:"Solo prueba",price:6490,engine:"download",version:"v1"}};
const PAYLOAD={engine:"familia",data:{level:"premium",unlisted:["do not ship to static assets"]}};
const RATE={limit:async()=>({success:true})};
function setup(){
  const sqlite=new DatabaseSync(":memory:");
  const db={prepare(query){return {bind(...values){return {
    async run(){const r=sqlite.prepare(query).run(...values);return {meta:{changes:r.changes}};},
    async first(){return sqlite.prepare(query).get(...values) || null;}
  };},async run(){const r=sqlite.prepare(query).run();return {meta:{changes:r.changes}};}};}};
  const calls=[], objects=new Map([[KEY,PAYLOAD]]);
  const env={GIFT_FLOW_MODE:"sandbox",GIFT_CHECKOUT_ENABLED:"true",GIFT_DB:db,
    GIFT_CONTENT:{async get(key){const item=objects.get(key);return item?{size:JSON.stringify(item).length,json:async()=>item}:null;}},
    FLOW_API_KEY:"test-api",FLOW_SECRET_KEY:"test-secret",DATA_ENCRYPTION_KEY:"3c".repeat(32),
    WRITE_LIMIT:RATE,READ_LIMIT:RATE,CALLBACK_LIMIT:RATE};
  const state={status:1,amount:6490,currency:"CLP",flowOrder:789,redirect:false,createRedirect:false};
  const fetcher=async(url,opts)=>{
    assert.equal(opts.redirect,"manual");
    const u=new URL(url);assert.equal(u.hostname,"sandbox.flow.cl");
    const entries=opts.method==="POST"?new URLSearchParams(opts.body):u.searchParams;
    const data=Object.fromEntries(entries);assert.equal(data.apiKey,"test-api");
    assert.equal(data.s,createHmac("sha256","test-secret").update(Object.keys(data).filter(k=>k!=="s").sort().map(k=>k+data[k]).join("")).digest("hex"));
    calls.push({url:u.pathname,data});
    if(u.pathname.endsWith("/create")){
      if(state.createRedirect)return new Response(null,{status:302,headers:{location:"https://web.flow.cl/"}});
      state.order=data.commerceOrder;
      return Response.json({url:state.checkoutURL??"https://sandbox.flow.cl/app/web/pay.php",token:"provider-token",flowOrder:789});
    }
    if(state.redirect)return new Response(null,{status:302,headers:{location:"https://web.flow.cl/"}});
    assert.equal(data.token,"provider-token");
    return Response.json({status:state.status,amount:state.amount,currency:state.currency,flowOrder:state.flowOrder,commerceOrder:state.wrongOrder??state.order});
  };
  const api=createGiftCheckout(CATALOG,{fetcher});
  const request=(action,{body={},origin=ORIGIN,site=ORIGIN,method="POST",form=null}={})=>{
    return api(new Request(site+API+"/"+action,{method,headers:{Origin:origin,"Content-Type":form?"application/x-www-form-urlencoded":"application/json"},
      ...(method==="GET"?{}:{body:form?new URLSearchParams(form).toString():JSON.stringify(body)})}),env);
  };
  const start=(over={})=>request("orders",{body:{slug:"familia",email:"buyer@example.test",receipt:RECEIPT,consent:true,amount:1,...over}});
  const confirmation=()=>request("confirmation",{origin:"https://sandbox.flow.cl",form:{token:"provider-token"}});
  const recheck=()=>sqlite.prepare("UPDATE regalos_orders_v1 SET checked_at=0").run();
  const count=()=>sqlite.prepare("SELECT COUNT(*) n FROM regalos_orders_v1").get().n;
  return {env,sqlite,state,calls,objects,request,start,confirmation,recheck,count};
}
test("matches Flow's established signing convention and ignores existing signature",async()=>{
  const fields={apiKey:"server",amount:6490,commerceOrder:"gift",s:"discard"};
  assert.equal(await signFlow(fields,"test"),createHmac("sha256","test").update("amount6490apiKeyservercommerceOrdergift").digest("hex"));
});
test("fail closed missing setup, disabled checkout, no production without its gate",async()=>{
  const s=setup();
  s.env.GIFT_CHECKOUT_ENABLED="false";
  assert.equal((await (await s.request("config",{method:"GET"})).json()).checkoutEnabled,false);
  assert.equal((await s.start()).status,503);
  s.env.GIFT_CHECKOUT_ENABLED="true";s.env.GIFT_FLOW_MODE="production";
  assert.equal((await s.start()).status,503);
  delete s.env.GIFT_DB;
  assert.equal((await s.request("status",{body:{receipt:RECEIPT}})).status,503);
  assert.equal(s.calls.length,0);
});
test("reject foreign origins, unknown route/body and rate-limited calls",async()=>{
  const s=setup(),body={receipt:RECEIPT};
  assert.equal((await s.request("status",{body,origin:"https://example.test"})).status,403);
  assert.equal((await s.request("status",{body,site:"https://proxy.example.test",origin:"https://proxy.example.test"})).status,404);
  assert.equal((await s.request("status",{method:"GET"})).status,405);
  assert.equal((await s.request("status",{body:{receipt:"x".repeat(5000)}})).status,413);
  s.env.READ_LIMIT={limit:async()=>({success:false})};
  assert.equal((await s.request("status",{body})).status,429);
});
test("validate private payload before charging and use server price",async()=>{
  const s=setup();
  s.objects.set(KEY,{engine:"wrong",data:{}});
  assert.equal((await s.start()).status,503);
  assert.equal(s.calls.length,0);
  s.objects.set(KEY,PAYLOAD);
  const o=await (await s.start()).json();
  assert.equal(o.status,"pending");assert.equal(o.amount,6490);
  assert.equal(s.calls[0].data.amount,"6490");assert.equal(s.calls[0].data.currency,"CLP");
  assert.equal(s.calls[0].data.urlConfirmation,ORIGIN+API+"/confirmation");
  assert.equal(s.calls[0].data.urlReturn,ORIGIN+API+"/return");
  assert.equal(new URL(o.url).searchParams.get("token"),"provider-token");
  const row=s.sqlite.prepare("SELECT * FROM regalos_orders_v1").get();
  const stored=JSON.stringify(row);assert(!stored.includes("buyer@example.test"));assert(!stored.includes(RECEIPT));assert(!stored.includes("provider-token"));
  assert.equal(row.content_key,KEY);
  assert.equal((await s.start({slug:"parejas"})).status,409);
});
test("lost response/retry reuses the same order, provider redirect never followed",async()=>{
  const s=setup();
  s.state.createRedirect=true;
  const a=await (await s.start()).json();assert.equal(a.status,"create_uncertain");
  const b=await (await s.start()).json();assert.deepEqual(a,b);
  assert.equal(s.count(),1);assert.equal(s.calls.length,1);
  assert.equal((await s.request("product",{body:{receipt:RECEIPT}})).status,409);
});
test("blocks hostile provider checkout URL",async()=>{
  const s=setup();s.state.checkoutURL="https://sandbox.flow.cl.attacker.test/?who=flow";
  const a=await (await s.start()).json();assert.equal(a.status,"create_uncertain");assert.equal(a.url,undefined);
});
test("browser return does not verify or disclose; verified callback makes receipt portable",async()=>{
  const s=setup();const a=await (await s.start()).json();
  const headers=await s.request("return",{form:{token:"provider-token"},site:"https://regalos.dantagle.cl",origin:"https://sandbox.flow.cl"});
  assert.equal(headers.status,303);assert.equal(headers.headers.get("Location"),"/regalos/compra/");
  assert.equal(s.calls.length,1);
  assert.equal((await s.request("product",{body:{receipt:RECEIPT,id:a.id}})).status,409);
  s.state.status=2;
  assert.equal((await s.confirmation()).status,200);
  assert.equal((await s.confirmation()).status,200);assert.equal(s.calls.length,2);
  assert.equal((await s.request("product",{body:{receipt:OTHER,id:a.id}})).status,404);
  assert.equal((await s.request("product",{body:{receipt:RECEIPT,id:"DTG-11111111-1111-1111-1111-111111111111"}})).status,404);
  s.env.GIFT_CHECKOUT_ENABLED="false";
  const status=await (await s.request("status",{body:{receipt:RECEIPT}})).json();
  assert.equal(status.status,"paid");assert.equal(status.url,undefined);
  const delivery=await s.request("product",{body:{receipt:RECEIPT,slug:"parejas"}});
  assert.equal(delivery.status,200);assert.equal(delivery.headers.get("cache-control"),"private, no-store");
  assert.deepEqual(await delivery.json(),{slug:"familia",...PAYLOAD});
});
test("never unlocks mismatched Flow order, currency, amount, rejection, or redirect",async()=>{
  const s=setup();await s.start();s.state.status=2;
  for(const [field,incorrect,expected] of [["amount",1,6490],["currency","USD","CLP"],["flowOrder",555,789],["wrongOrder","other",undefined],["redirect",true,false]]){
    s.state[field]=incorrect;
    assert.equal((await s.confirmation()).status,503);
    assert.equal((await s.request("product",{body:{receipt:RECEIPT}})).status,409);
    s.state[field]=expected;s.recheck();
  }
  s.state.status=3;
  assert.equal((await s.confirmation()).status,200);
  const status=await (await s.request("status",{body:{receipt:RECEIPT}})).json();
  assert.equal(status.status,"rejected");
  assert.equal((await s.request("product",{body:{receipt:RECEIPT}})).status,409);
});
test("status can verify authoritative paid status when callback was missed",async()=>{
  const s=setup();await s.start();s.state.status=2;
  const status=await (await s.request("status",{body:{receipt:RECEIPT}})).json();
  assert.equal(status.status,"paid");
  assert.equal(s.calls.length,2);
});
test("parallel retries with one receipt cannot create a second Flow order",async()=>{
  const s=setup();
  const a=await Promise.all(Array.from({length:6},async()=>await (await s.start()).json()));
  assert.equal(new Set(a.map(o=>o.id)).size,1);
  assert(a.every(o=>["creating","pending"].includes(o.status)));
  assert.equal(s.count(),1);
  assert.equal(s.calls.filter(x=>x.url.endsWith("/create")).length,1);
});

test("ZIP private delivery is validated before order and only released on verified payment",async()=>{
  const s=setup(), key="products/archivo/v1.json";
  const zip=Buffer.concat([Buffer.from([80,75,3,4]),Buffer.alloc(40)]).toString("base64");
  const trial={engine:"download",data:{zip,filename:"Muestra Taller.zip"}};
  for(const data of [{...trial.data,filename:"../Muestra.zip"},{...trial.data,zip:Buffer.alloc(44).toString("base64")} ]){
    s.objects.set(key,{...trial,data});
    assert.equal((await s.start({slug:"archivo"})).status,503);
  }
  assert.equal(s.calls.length,0);
  s.objects.set(key,trial);
  const order=await (await s.start({slug:"archivo"})).json();
  assert.equal(order.status,"pending");
  assert.equal((await s.request("product",{body:{receipt:RECEIPT}})).status,409);
  s.state.status=2;
  assert.equal((await s.confirmation()).status,200);
  assert.equal((await s.request("product",{body:{receipt:OTHER,id:order.id}})).status,404);
  const delivery=await s.request("product",{body:{receipt:RECEIPT,id:order.id}});
  assert.equal(delivery.headers.get("cache-control"),"private, no-store");
  assert.deepEqual(await delivery.json(),{slug:"archivo",...trial});
});
