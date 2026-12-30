import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {uploadWorker} from './private-assets-upload.mjs';
import {privateAssets} from './private-assets.mjs';

const digest = x => createHash('sha256').update(x).digest('hex');
const token='X'.repeat(43), release='test-release';
const file = Uint8Array.from({length:49152+5},(_,i)=>i%237);
const parts=[file.slice(0,49152),file.slice(49152)];
const item={key:'course/index.html',size:file.length,sha256:digest(file)};
const m=JSON.stringify({release,manifestSha256:digest(JSON.stringify([item])),files:[{...item,parts:parts.map(digest)}]});
const fake = () => {
 const sqlite = new DatabaseSync(':memory:');
 sqlite.exec(readFileSync('private-assets.sql','utf8'));
 const db={prepare(sql){
  const s=sqlite.prepare(sql);
  return {bind(...args){args=args.map(a=>a instanceof ArrayBuffer?new Uint8Array(a):a);return {
   first:async()=>s.get(...args)??null,all:async()=>({results:s.all(...args)}),
   run:async()=>({meta:{changes:s.run(...args).changes}}),
  };}};
 },batch:async ops=>{for(const op of ops)await op.run();}};
 const env={COURSE_UPLOAD_ENABLED:'1',COURSE_UPLOAD_BEARER_SHA256:digest(token),COURSE_UPLOAD_START:'1000',COURSE_UPLOAD_EXPIRES:'2000',COURSE_UPLOAD_ORIGIN:'https://unit.example',COURSE_UPLOAD_PREFIX:'/staff-uploads/',COURSE_UPLOAD_MANIFEST_SHA256:digest(m),COURSE_ASSETS:db};
 const req=(path,method='POST',body,options={})=>{
  const {auth=token,origin=env.COURSE_UPLOAD_ORIGIN,time=1500,overrides={},headers={}}=options;
  return uploadWorker(m,()=>time).fetch(new Request(origin+env.COURSE_UPLOAD_PREFIX+path,{method,headers:{Authorization:'Bearer '+auth,...(body?{'Content-Type':'application/octet-stream'}:{}),...headers},body}),{...env,...overrides});
 };
 return {db,sqlite,req};
};

test('temporary uploader is dark unless origin, manifest, expiration, method and bearer match',async(t)=>{
 const {sqlite,req}=fake();t.after(()=>sqlite.close());
 for(const [path,method,knobs] of [
  ['init','POST',{auth:'Y'.repeat(43)}],['init','POST',{origin:'https://other.example'}],
  ['init','POST',{time:2000}],['init','POST',{time:999}],['init','POST',{overrides:{COURSE_UPLOAD_ENABLED:'0'}}],
  ['init','POST',{overrides:{COURSE_UPLOAD_MANIFEST_SHA256:'0'.repeat(64)}}],['init','POST',{overrides:{COURSE_UPLOAD_EXPIRES:'4601'}}],
  ['init','GET',{}],['init?x=1','POST',{}],
 ])assert.equal((await req(path,method,undefined,knobs)).status,404);
 assert.equal(sqlite.prepare('SELECT count(*) n FROM private_asset_release').get().n,0);
});

test('exact chunks are immutable and repeatable, incomplete releases remain unreadable, finalization closes upload',async(t)=>{
 const {sqlite,db,req}=fake();t.after(()=>sqlite.close());
 const reader=privateAssets(db,release,digest(JSON.stringify([item])));
 assert.equal((await req('file/0/part/0','PUT',parts[0])).status,409);
 assert.equal((await req('init')).status,200);
 assert.equal((await req('init')).status,200);
 assert.equal((await req('seal')).status,409);
 assert.equal(await reader.head(item.key),null);
 assert.equal((await req('file/0/part/1','PUT',parts[1])).status,201);
 assert.equal((await req('file/0/part/1','PUT',parts[1])).status,200);
 assert.equal((await req('file/0/part/0','PUT',parts[0].slice(0,-1))).status,422);
 assert.equal((await req('file/0/part/0','PUT',new Uint8Array(parts[0].length))).status,422);
 assert.equal((await req('file/0/part/0','PUT',parts[0],{headers:{'Content-Encoding':'gzip'}})).status,422);
 assert.equal((await req('seal')).status,409);
 assert.equal((await req('file/0/part/0','PUT',parts[0])).status,201);
 const sealed=await req('seal');
 assert.equal(sealed.status,200);
 assert.deepEqual(await sealed.json(),{ok:true,sealed:true});
 assert.deepEqual(await new Response((await reader.get(item.key)).body).bytes(),file);
 assert.equal((await req('file/0/part/1','PUT',parts[1])).status,409);
 assert.equal((await req('init')).status,409);
 assert.equal((await req('seal')).status,409);
});

test('manifest factory rejects paths outside course and any alternate ZIP',()=>{
 for(const key of ['course/course.zip','course/guias/../index.html','private.mp4']){
  assert.throws(()=>uploadWorker(JSON.stringify({...JSON.parse(m),files:[{...item,key,parts:parts.map(digest)}]})),/Invalid sealed manifest/);
 }
});
