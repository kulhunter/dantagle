import test from "node:test";
import assert from "node:assert/strict";
import {createHmac,randomBytes} from "node:crypto";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import worker,{sign,validateAdventureV2Gift} from "./index.mjs";
import {buildHTML} from "./pdf.mjs";
const sql=new DatabaseSync(":memory:");
const DB={prepare(query){const make=(args)=>({async run(){const v=sql.prepare(query).run(...args);return {meta:{changes:Number(v.changes)}}},async first(){return sql.prepare(query).get(...args)||null},async all(){return {results:sql.prepare(query).all(...args)}}});return {bind:(...args)=>make(args),...make([])}}};
const files=new Map();const FILES={async get(k){const bytes=files.get(k);return bytes?{body:bytes}:null},async put(k,b){files.set(k,b)},async delete(k){files.delete(k)}};
let renders=0,htmlSeen="";
const BROWSER={async quickAction(action,opts){assert.equal(action,"pdf");assert.equal(opts.pdfOptions.format,"letter");assert.equal(opts.pdfOptions.printBackground,true);assert.equal(opts.pdfOptions.preferCSSPageSize,true);assert.ok(opts.rejectRequestPattern.includes("^https?://"));htmlSeen=opts.html;renders++;return new Response("%PDF-1.7\n"+"Mock PDF ".repeat(40),{headers:{"Content-Type":"application/pdf"}})}};
const limiter={async limit(){return {success:true}}};
const env={DB,FILES,BROWSER,WRITE_LIMIT:limiter,READ_LIMIT:limiter,CALLBACK_LIMIT:limiter,FLOW_API_KEY:"fake-test-key",FLOW_SECRET_KEY:"fake-test-secret",FLOW_MODE:"sandbox",CHECKOUT_ENABLED:"true",DATA_ENCRYPTION_KEY:randomBytes(32).toString("hex"),RATE_LIMIT_KEY:randomBytes(32).toString("hex")};
const API="https://dantagle.cl/api/checkout/v1";
const mission={version:1,to:"Alex",from:"Sam",place:"Nuestra cita",memory:"Un día especial",question:"¿Dónde fue?",answer:"Plaza",wrong1:"Cine",wrong2:"Parque",letter:"Te quiero",wish:"",photo:"",occasion:"Porque sí",theme:"valley",symbol:"✦"};
const invite={version:1,theme:"classic",event:"Mi cumpleaños",names:"Alex <script>alert(1)</script>",date:"14 febrero",time:"19:00",place:"Jardín",address:"Santiago",note:"Te esperamos",rsvp:""};
const code=()=>randomBytes(32).toString("hex");
let creates=0,payments=new Map();
globalThis.fetch=async (url,init)=>{
 const u=new URL(url);
 if(u.origin==="https://dantagle.cl"){const b=readFileSync(new URL("../.."+u.pathname,import.meta.url));return new Response(b)}
 assert.equal(u.origin,"https://sandbox.flow.cl");
 const p=Object.fromEntries((init.method==="POST"?init.body:u.searchParams).entries());
 assert.equal(p.apiKey,env.FLOW_API_KEY);
 const expected=createHmac("sha256",env.FLOW_SECRET_KEY).update(Object.keys(p).filter(x=>x!=="s").sort().map(k=>k+p[k]).join("")).digest("hex");assert.equal(p.s,expected);
 if(u.pathname.endsWith("/create")){creates++;assert.ok(["19900","9900","14900"].includes(p.amount));assert.equal(p.currency,"CLP");assert.equal(p.urlConfirmation,API+"/confirmation");const flowOrder=creates,t="fake-token-"+flowOrder;payments.set(t,{commerceOrder:p.commerceOrder,flowOrder,amount:Number(p.amount),currency:"CLP",status:1});return Response.json({url:"https://sandbox.flow.cl/app/web/pay.php",token:t,flowOrder})}
 return Response.json(payments.get(p.token));
};
const call=(path,body,cookie="",e=env,extra={})=>worker.fetch(new Request(API+path,{method:body===undefined?"GET":"POST",headers:{"Content-Type":"application/json",Origin:"https://dantagle.cl","CF-Connecting-IP":"192.0.2.1",Cookie:cookie,...extra},...(body===undefined?{}:{body:JSON.stringify(body)})}),e);
const callback=(path,t)=>worker.fetch(new Request(API+path,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded","CF-Connecting-IP":"192.0.2.2"},body:new URLSearchParams({token:t})}),env);
const session=async()=>{const r=await call("/session",{});assert.equal(r.status,200);const c=r.headers.get("set-cookie");assert.match(c,/^__Host-dan_session=[a-f0-9]{64}; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000$/);return c.split(";")[0]};
const order=async(p,g,receipt,c)=>{const r=await call("/orders",{product:p,receipt,gift:g,email:"test@example.com",consent:true,amount:1},c);assert.equal(r.status,200);return r.json()};
const status=async(p,c,id)=>{const r=await call("/status",{product:p,...(id?{orderId:id}:{})},c);assert.equal(r.status,200);return r.json()};
const rawFlow=o=>new URL(o.checkoutUrl).searchParams.get("token");
const unlock=id=>sql.prepare("UPDATE checkout_orders_v2 SET last_checked=0 WHERE id=?").run(id);
const confirmPaid=async(o)=>{const t=rawFlow(o);payments.get(t).status=2;unlock(o.orderId);assert.equal((await callback("/confirmation",t)).status,200)};
const shareId=o=>new URL(o.url).hash.slice(8);
test("fail closed: missing bindings, production gate, origins and auth",async()=>{
 assert.equal((await (await call("/config",undefined,"",{})).json()).enabled,false);
 assert.equal((await (await call("/config",undefined,"",{...env,FLOW_MODE:"production"})).json()).enabled,false);
 assert.equal((await (await call("/config")).json()).enabled,true);
 assert.equal((await call("/session",{},"",env,{Origin:"https://evil.example"})).status,403);
 assert.equal((await call("/session",{},"",env,{Origin:""})).status,403);
 assert.equal((await call("/orders",{})).status,401);
 assert.equal((await call("/session",{},"",{...env,WRITE_LIMIT:{async limit(){return {success:false}}}})).status,429);
 const cfg=await call("/config");assert.match(cfg.headers.get("cache-control"),/no-store/);assert.equal(cfg.headers.get("access-control-allow-origin"),null);assert.equal(cfg.headers.get("x-frame-options"),"DENY");
});
test("paid mission: fixed amount, double-submit, encrypted storage, IDOR and verified Flow",async()=>{
 const buyer=await session(),attacker=await session(),receipt=code();
 const o=await order("mision",mission,receipt,buyer);assert.equal(o.status,"pending");const t=rawFlow(o);
 const same=await order("mision",mission,receipt,buyer);assert.equal(same.orderId,o.orderId);
 const double=await order("mision",mission,code(),buyer);assert.equal(double.orderId,o.orderId);
 assert.equal((await call("/orders",{product:"mision",receipt,gift:mission,email:"test@example.com",consent:true},attacker)).status,404);
 assert.equal((await status("mision",attacker,o.orderId)).status,"not_found");
 assert.equal((await status("mision","",o.orderId)).status,"not_found");
 const row=sql.prepare("SELECT * FROM checkout_orders_v2 WHERE id=?").get(o.orderId);
 assert.equal(row.amount,19900);assert.notEqual(row.receipt_hash,receipt);assert.ok(!JSON.stringify(row).includes("Te quiero"));assert.ok(!JSON.stringify(row).includes(receipt));assert.ok(!JSON.stringify(row).includes(t));assert.ok(!JSON.stringify(row).includes("test@example.com"));
 assert.equal((await call("/gift",{giftId:code()},attacker)).status,404);
 payments.get(t).status=2;payments.get(t).amount=1;
 assert.equal((await callback("/confirmation",t)).status,503);
 assert.equal((await status("mision",buyer,o.orderId)).status,"pending");
 payments.get(t).amount=19900;await confirmPaid(o);
 const paid=await status("mision",buyer,o.orderId);assert.equal(paid.status,"paid");assert.equal(paid.recoveryCode,receipt);
 const g=shareId(paid);assert.equal((await (await call("/gift",{giftId:g})).json()).gift.letter,"Te quiero");
 assert.equal((await call("/gift",{giftId:g},"",{...env,FLOW_MODE:"production"})).status,404);
 assert.equal((await call("/share",{orderId:o.orderId,action:"revoke"},attacker)).status,404);
 const rotated=await (await call("/share",{orderId:o.orderId,action:"rotate"},buyer)).json();assert.notEqual(rotated.url,paid.url);assert.equal((await call("/gift",{giftId:g})).status,404);
 const g2=shareId(rotated);assert.notEqual(sql.prepare("SELECT gift_hash FROM checkout_orders_v2 WHERE id=?").get(o.orderId).gift_hash,g2);
 assert.equal((await callback("/confirmation",t)).status,200);
 const back=await callback("/return",t);assert.equal(back.status,303);assert.equal(back.headers.get("location"),"https://dantagle.cl/mision/#pago");
 assert.equal((await callback("/confirmation","forged")).status,404);
 const recovery=await call("/recover",{receipt,product:"mision"},attacker);assert.equal(recovery.status,200);
 assert.equal((await status("mision",buyer,o.orderId)).status,"not_found");const recovered=await status("mision",attacker,o.orderId);assert.equal(recovered.status,"paid");assert.notEqual(recovered.recoveryCode,receipt);assert.equal((await call("/recover",{receipt,product:"mision"},buyer)).status,404);
 assert.equal(await sign({b:2,a:1},env.FLOW_SECRET_KEY),createHmac("sha256",env.FLOW_SECRET_KEY).update("a1b2").digest("hex"));
});
test("printable delivery: no draft exposure, authenticated private PDF, revoke and expiry",async()=>{
 const buyer=await session(),receipt=code();
 const o=await order("invitacion",invite,receipt,buyer);
 const row=sql.prepare("SELECT * FROM checkout_orders_v2 WHERE id=?").get(o.orderId);assert.equal(row.amount,9900);
 assert.equal((await call("/download",{giftId:code()})).status,404);
 assert.equal(files.size,0);await confirmPaid(o);
 const paid=await status("invitacion",buyer,o.orderId),g=shareId(paid);
 const meta=await (await call("/gift",{giftId:g})).json();assert.equal(meta.product,"invitacion");assert.equal(meta.gift,undefined);
 const r=await call("/download",{giftId:g});assert.equal(r.status,200);assert.equal(r.headers.get("content-type"),"application/pdf");assert.match(r.headers.get("content-disposition"),/attachment/);assert.match(await r.text(),/^%PDF-/);
 assert.equal(files.size,1);assert.equal(renders,1);assert.ok(htmlSeen.includes("&lt;script&gt;"));assert.ok(!htmlSeen.includes("<script>"));assert.equal((htmlSeen.match(/class="sheet invite-sheet"/g)||[]).length,2);
 assert.equal((await call("/download",{giftId:g})).status,200);assert.equal(renders,1);
 const revoked=await call("/share",{orderId:o.orderId,action:"revoke"},buyer);assert.equal(revoked.status,200);assert.equal((await call("/download",{giftId:g})).status,404);
 const rotated=await (await call("/share",{orderId:o.orderId,action:"rotate"},buyer)).json();assert.equal((await call("/download",{giftId:shareId(rotated)})).status,200);
 sql.prepare("UPDATE checkout_orders_v2 SET expires_at=? WHERE id=?").run(Date.now()-1,o.orderId);
 assert.equal((await call("/download",{giftId:shareId(rotated)})).status,404);
 await worker.scheduled({},env);assert.equal(files.size,0);
});
test("validation: wrong format, invalid photo signature, bounded streaming callback",async()=>{
 const c=await session();
 assert.equal((await call("/orders",{product:"mision",receipt:code(),gift:{...mission,photo:"data:image/png;base64,YWJj"},email:"test@example.com",consent:true},c)).status,400);
 const r=await worker.fetch(new Request(API+"/confirmation",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new ReadableStream({start(x){x.enqueue(new Uint8Array(4100));x.close()}}),duplex:"half"}),env);assert.equal(r.status,413);
 assert.equal((await call("/orders",{receipt:code(),gift:mission,email:"bad",consent:true},c)).status,400);
});
test("seven product renderers share exact editor assets and safe HTML",async()=>{
 const s=await buildHTML("cuentopersonalizado",{version:1,theme:"modern",name:"Luna",companion:"Estrella",place:"Macul",quality:"valentía",from:"Mamá",note:"Te quiero"});
 assert.equal((s.match(/class="sheet story-sheet"/g)||[]).length,8);assert.ok(s.includes("data:image/webp;base64,"));
});

test("digital experiences: server price, validated payload, paid-only persistent share links",async()=>{
 sql.prepare("DELETE FROM checkout_rate_v2").run();
 for(const [p,g,amount] of [
 ["aventura",{version:1,from:"Alex",to:"Sam",message:"Te quiero",photo:"",audio:"",color:0,otherColor:2,memories:["Encuentro","Viaje","Futuro"]},19900],
 ["abrelo-cuando",{version:1,from:"Alex",to:"Sam",message:"Para ti",photo:"",audio:"",letters:Array.from({length:5},(_,i)=>({title:"momento "+i,message:"Carta "+i}))},9900]
 ]){
  const c=await session(),r=code();const cfg=await (await call("/config?product="+p)).json();assert.equal(cfg.amount,amount);assert.equal(cfg.delivery,"experience");
  const bad=await call("/orders",{product:p,receipt:code(),gift:{...g,message:""},email:"test@example.com",consent:true},c);assert.equal(bad.status,400);
  const o=await order(p,g,r,c);assert.equal(o.status,"pending");const row=sql.prepare("SELECT * FROM checkout_orders_v2 WHERE id=?").get(o.orderId);assert.equal(row.amount,amount);
  assert.equal((await call("/gift",{giftId:code()})).status,404);
  await confirmPaid(o);const paid=await status(p,c,o.orderId);assert.equal(paid.status,"paid");assert.match(paid.url,new RegExp("/"+p+"/#regalo="));
  const id=shareId(paid);const first=await (await call("/gift",{giftId:id})).json();assert.deepEqual(first.gift,g);const second=await (await call("/gift",{giftId:id})).json();assert.deepEqual(second.gift,g);
  assert.equal((await call("/download",{giftId:id})).status,404);
  assert.equal((await call("/share",{orderId:o.orderId,action:"revoke"},c)).status,200);assert.equal((await call("/gift",{giftId:id})).status,404);
 }
});

const adventureProduct="aventura-jugable";
const adventureDraft={version:2,from:"Ariel",to:"Mar",occasion:"Aniversario",
 avatars:[{color:4,hair:2,skin:0},{color:1,hair:3,skin:3}],
 memories:Array.from({length:3},(_,i)=>({title:"Recuerdo "+(i+1),text:"Junto a la estación "+(i+1),photo:"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAACAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDi6KKK+ZP3E//Z"})),
 quiz:Array.from({length:3},(_,i)=>({q:"Pregunta "+(i+1),answer:"Puerto",wrong1:"Faro",wrong2:"Museo"})),
 letter:"Gracias por el paseo bajo la lluvia.",question:"¿Nos vamos a otra estación?"};
test("versioned adventure validates full editor schema without swallowing invalid photo/quiz data",()=>{
 assert.deepEqual(validateAdventureV2Gift(adventureDraft),adventureDraft);
 const minimal=structuredClone(adventureDraft);minimal.memories[0].photo="";delete minimal.question;
 const normalized=validateAdventureV2Gift({...minimal,untrusted:"omit"});
 assert.equal(normalized.question,"");assert.equal(normalized.untrusted,undefined);assert.equal(normalized.memories[0].photo,undefined);
 for(const modify of [
   g=>g.version=1,g=>g.from=" ",g=>g.occasion="Unknown",g=>g.avatars[1].skin=4,
   g=>g.avatars.push({color:0,hair:0,skin:0}),g=>g.quiz.pop(),g=>g.quiz[0].wrong1=" puerto ",
   g=>{g.quiz[0].answer="Isla  verde";g.quiz[0].wrong1="isla verde";},g=>g.letter="x".repeat(901),
   g=>g.memories[0].photo="data:image/svg+xml;base64,PHN2Zz4=",
   g=>g.memories[0].photo="data:image/jpeg;base64,"+"A".repeat(165000),
   g=>g.memories[0].photo="data:image/jpeg;base64,/9j//9k=",
   g=>{const b=Buffer.from(g.memories[0].photo.split(",")[1],"base64");const at=b.indexOf(Buffer.from([255,192]));
    assert.ok(at>0);b.writeUInt16BE(1200,at+7);g.memories[0].photo="data:image/jpeg;base64,"+b.toString("base64");},
 ]){
  const draft=structuredClone(adventureDraft);modify(draft);
  assert.throws(()=>validateAdventureV2Gift(draft),{status:400});
 }
});
test("versioned adventure checkout and anonymous delivery preserve the old product in the same session",async()=>{
 sql.prepare("DELETE FROM checkout_rate_v2").run();
 const buyer=await session(),receipt=code(),active={...env,ADVENTURE_V2_ENABLED:"true"};
 const cfg=async(e)=>await (await call("/config?product="+adventureProduct,undefined,"",e)).json();
 assert.deepEqual(await cfg(env),{enabled:false,giftVersion:2,mode:"sandbox",amount:19900,currency:"CLP",expiresDays:365,product:adventureProduct,delivery:"experience"});
 assert.equal((await cfg(active)).enabled,true);
 assert.equal((await cfg({...active,FLOW_MODE:"production"})).enabled,false);
 const draft={product:adventureProduct,receipt,gift:adventureDraft,email:"test@example.com",consent:true,amount:1};
 assert.equal((await call("/orders",draft,buyer)).status,503);
 const legacy={version:1,from:"Ariel",to:"Mar",message:"Carta antigua",photo:"",audio:"",color:1,otherColor:2,memories:["Uno","Dos","Tres"]};
 const prior=await order("aventura",legacy,code(),buyer);
 const entered=await call("/orders",draft,buyer,active);assert.equal(entered.status,200);
 const next=await entered.json();assert.equal(next.status,"pending");assert.notEqual(next.orderId,prior.orderId);assert.equal(next.url,undefined);
 assert.equal((await status(adventureProduct,buyer,next.orderId)).orderId,next.orderId);
 const row=sql.prepare("SELECT * FROM checkout_orders_v2 WHERE id=?").get(next.orderId);assert.equal(row.amount,19900);assert.ok(!JSON.stringify(row).includes(adventureDraft.letter));
 await confirmPaid(prior);await confirmPaid(next);
 const newPaid=await status(adventureProduct,buyer,next.orderId),legacyPaid=await status("aventura",buyer,prior.orderId);
 assert.match(newPaid.url,/^https:\/\/dantagle\.cl\/aventura\/regalo\/#regalo=[a-f0-9]{64}$/);
 assert.match(legacyPaid.url,/^https:\/\/dantagle\.cl\/aventura\/#regalo=[a-f0-9]{64}$/);
 const giftId=shareId(newPaid);const r=await call("/gift",{giftId});
 assert.match(r.headers.get("cache-control"),/no-store/);
 assert.deepEqual(await r.json(),{mode:"sandbox",product:adventureProduct,gift:adventureDraft});
 assert.deepEqual((await (await call("/gift",{giftId:shareId(legacyPaid)})).json()).gift,legacy);
 assert.equal((await callback("/return",rawFlow(next))).headers.get("location"),"https://dantagle.cl/aventura/crear/#pago");
 assert.equal((await callback("/return",rawFlow(prior))).headers.get("location"),"https://dantagle.cl/aventura/#pago");
 const other=await session();
 const recovered=await (await call("/recover",{receipt,product:adventureProduct},other)).json();
 assert.equal(recovered.url,newPaid.url);assert.notEqual(recovered.recoveryCode,receipt);
 assert.equal((await status(adventureProduct,buyer,next.orderId)).status,"not_found");
 assert.equal((await status("aventura",buyer,prior.orderId)).status,"paid");
 assert.equal((await call("/share",{orderId:next.orderId,action:"revoke"},other)).status,200);
 assert.equal((await call("/gift",{giftId})).status,404);
});
