import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const dir=mkdtempSync(join(tmpdir(),'norma3-sandbox-'));
try {
 execFileSync('python3',['build-sandbox.py',dir]);
 const W=(await import(pathToFileURL(join(dir,'sandbox-entry.mjs')))).default;
 const BASE='/la-norma-de-3/pago-sandbox/';
 const password='A'.repeat(43);
 const env={FLOW_SANDBOX_API_KEY:'fixture-pub',FLOW_SANDBOX_SECRET_KEY:'fixture-secret',STAFF_PASS_SHA256:createHash('sha256').update(password).digest('hex'),ORDERS:{prepare(){return{bind(){return{async first(){return null;}}}}}}};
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
  globalThis.fetch=async()=>{throw new Error("never disclosed");};
  assert.deepEqual(await (await req('diagnostico',{headers})).json(),{status:0,json:false,locationStaysSandbox:false});
 } finally {globalThis.fetch=originalFetch;}
 assert.equal((await req('diagnostico',{headers,method:"POST"})).status,404);
 console.log("15 isolated wrapper checks passed; no external ops.");
} finally {rmSync(dir,{recursive:true,force:true});}
