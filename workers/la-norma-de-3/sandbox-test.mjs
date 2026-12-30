import { mkdtempSync,rmSync,readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
const dir=mkdtempSync(join(tmpdir(),'norma3-sandbox-'));
try {
 execFileSync('python3',['build-sandbox.py',dir]);
 const W=(await import(pathToFileURL(join(dir,'sandbox-entry.mjs')))).default;
 const BASE='/la-norma-de-3/pago-sandbox/';
 const password='A'.repeat(43);
 const env={FLOW_SANDBOX_API_KEY:'fixture-public-key',FLOW_SANDBOX_SECRET_KEY:'fixture-secret',STAFF_PASS_SHA256:createHash('sha256').update(password).digest('hex'),ORDERS:{prepare(){return{bind(){return{async first(){return null;}}}}}}};
 const headers={Authorization:'Basic '+btoa('staff:'+password)};
 const req=(path,args={},host='https://dantagle.cl')=>W.fetch(new Request(host+BASE+path,args),env);
 assert.equal((await req('')).status,401);
 assert.equal((await req('start',{method:'POST'})).status,401);
 assert.equal((await req('aula/')).status,401);
 assert.equal((await req('descarga')).status,401);
 assert.equal((await req('disponibilidad',{headers})).status,404);
 assert.equal((await req('confirmar')).status,404);
 assert.equal((await req('confirmar',{method:'POST',body:new URLSearchParams({token:'synthetic-unknown'})})).status,404);
 const r=await req('',{headers}); assert.equal(r.status,200);assert.match(await r.text(),/pago-sandbox\/start/);
 assert.equal((await req('descarga',{headers})).status,401);
 assert.equal((await req('',{headers},'https://other.example')).status,404);
 assert.equal((await req('diagnostico')).status,401);
 const originalFetch=globalThis.fetch;
 try {
  globalThis.fetch=async (value,options)=>{
   const called=new URL(value);assert.equal(called.origin,"https://sandbox.flow.cl");assert.equal(called.pathname,"/api/payment/getStatus");assert.equal(options.redirect,"manual");assert.equal(options.headers.Authorization,undefined);
   assert.equal(called.searchParams.get("token"),"synthetic-n3-does-not-exist");
   return new Response("do not expose this body",{status:302,headers:{"Content-Type":"text/html","Location":"/api/elsewhere"}});
  };
  assert.deepEqual(await (await req('diagnostico',{headers})).json(),{status:302,json:false,locationStaysSandbox:true});
  globalThis.fetch=async()=>new Response("{\"unused\":true}",{status:401,headers:{"Content-Type":"application/json; charset=utf-8","Location":"https://web.flow.cl/"}});
  assert.deepEqual(await (await req('diagnostico',{headers})).json(),{status:401,json:true,locationStaysSandbox:false});
  globalThis.fetch=async (value,options)=>{
   if(options.method==="POST"){
    assert.equal(value,"https://sandbox.flow.cl/api/payment/create");
    assert.equal(options.body,"");
    assert.equal(options.headers.Authorization,undefined);
    assert.equal(options.redirect,"manual");
    return new Response(null,{status:400});
   }
   return new Response(null,{status:401});
  };
  assert.deepEqual(await (await req('diagnostico?post=1',{headers})).json(),{status:401,json:false,locationStaysSandbox:false,postStatus:400});
  globalThis.fetch=async()=>{throw new Error("never disclosed");};
  assert.deepEqual(await (await req('diagnostico',{headers})).json(),{status:0,json:false,locationStaysSandbox:false});
 } finally {globalThis.fetch=originalFetch;}
 assert.equal((await req('diagnostico',{headers,method:"POST"})).status,404);
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
 env.RATE_KEY='synthetic-test-no-secret-0123456789';
 env.ORDERS={prepare(sql){return {async first(){return db.prepare(sql).get();},bind(...a){return {async first(){return db.prepare(sql).get(...a);},async run(){return{meta:{changes:db.prepare(sql).run(...a).changes}};}};}};}};
 try {
  globalThis.fetch=async (value,options)=>{
   assert.equal(value,"https://sandbox.flow.cl/api/payment/create");
   assert.equal(typeof options.body,"string");
   assert.equal(options.signal instanceof AbortSignal,true);
   assert.equal(options.redirect,"manual");
   assert.equal(options.headers["Content-Type"],"application/x-www-form-urlencoded");
   const payload=new URLSearchParams(options.body);
   assert.equal(payload.get("amount"),"7990");
   assert.equal(payload.get("urlConfirmation"),"https://dantagle.cl/la-norma-de-3/pago-sandbox/confirmar");
   return Response.json({url:"https://sandbox.flow.cl/app/web/pay.php",flowOrder:1234,token:"fixture-12345678"});
  };
  const ok=await req("start",{method:"POST",headers:{...headers,Origin:"https://dantagle.cl","CF-Connecting-IP":"192.0.2.42"},body:new URLSearchParams({email:"fixture@example.test"})});
  assert.equal(ok.status,200);assert.match(await ok.text(),/Abrir Flow Sandbox/);
  let providerCalls=0;
  globalThis.fetch=async()=>{providerCalls++;return Response.json({code:"123", message:"Error de firma. Private example abc@test.invalid", token:"must-not-leak"},{status:401});};
  const flagged=await req("start?diagnostico=1",{method:"POST",headers:{...headers,Origin:"https://dantagle.cl","CF-Connecting-IP":"192.0.2.42"},body:new URLSearchParams({email:"fixture@example.test"})});
  assert.equal(flagged.status,503);assert.equal(flagged.headers.get("X-Sandbox-Flow-Code"),"123");
  assert.deepEqual(await flagged.json(),{status:401,code:123,category:"invalid-signature"});
  assert.equal(providerCalls,1);
  const anon=await req("start?diagnostico=1",{method:"POST",headers:{Origin:"https://dantagle.cl"},body:new URLSearchParams({email:"fixture@example.test"})});
  assert.equal(anon.status,401);
  assert.equal(providerCalls,1);
 } finally {globalThis.fetch=originalFetch;db.close();}
 console.log("19 isolated wrapper checks passed; no external ops.");
} finally {rmSync(dir,{recursive:true,force:true});}
