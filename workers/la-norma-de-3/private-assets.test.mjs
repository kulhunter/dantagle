import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {privateAssets} from './private-assets.mjs';

function staging() {
 const dir=mkdtempSync(join(tmpdir(),'course-d1-')), src=join(dir,'bundle');
 const file=(p,b)=>writeFileSync(join(src,p),b);
 mkdirSync(join(src,'lecciones'),{recursive:true});
 mkdirSync(join(src,'guias'));
 const media=Uint8Array.from({length:49152*10+200},(_,i)=>(Math.floor(i/241)+i)%251);
 file('index.html','<h1>Test fixture</h1>');
 file('estudio.js','// fixture');
 file('estudio.css','/* fixture */');
 file('lecciones/01.mp4',media);
 execFileSync('python3',['-c','import sys,zipfile; z=zipfile.ZipFile(sys.argv[1],"w");z.writestr("guia.txt","synthetic resource"); z.close()',join(src,'guias/La-Norma-de-3-Materiales.zip')]);
 const out=join(dir,'release.sql');
 const meta=JSON.parse(execFileSync('python3',['private-assets-pack.py',src,out,'test-123456'],{encoding:'utf8'}));
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec(readFileSync('private-assets.sql','utf8'));
 sqlite.exec(readFileSync(out,'utf8'));
 let chunks=0;
 const db={
  prepare(s) {
   const q=sqlite.prepare(s);
   return {bind(...args){return {
    async first(){return q.get(...args)??null;},
    async all(){chunks++;return {results:q.all(...args).map(r=>({...r,data:Array.from(r.data)}))};},
   };}};
  }
 };
 const store=privateAssets(db,meta.release,meta.manifestSha256);
 return {media,meta,db,store,sqlite,src,dir,chunks:()=>chunks,clean(){sqlite.close();rmSync(dir,{recursive:true,force:true});}};
}
const mediaKey='course/lecciones/01.mp4';
test('one-byte and cross-block requests return exactly the selected data',async()=>{
 const f=staging();
 try{
  const x=await f.store.get(mediaKey,{range:{offset:49151,length:2}});
  assert.deepEqual(new Uint8Array(await new Response(x.body).arrayBuffer()),f.media.slice(49151,49153));
  const y=await f.store.get(mediaKey,{range:{offset:0,length:1}});
  assert.deepEqual(new Uint8Array(await new Response(y.body).arrayBuffer()),f.media.slice(0,1));
  const z=await f.store.get(mediaKey,{range:{offset:f.media.length-1,length:1}});
  assert.deepEqual(new Uint8Array(await new Response(z.body).arrayBuffer()),f.media.slice(-1));
 }finally{f.clean();}
});
test('full request fetches a bounded window before streaming and terminates at the exact length',async()=>{
 const f=staging();
 try{
  const v=await f.store.get(mediaKey);
  assert.equal(f.chunks(),1);
  assert.equal(v.size,f.media.length);
  assert.deepEqual(new Uint8Array(await new Response(v.body).arrayBuffer()),f.media);
  assert.equal(f.chunks(),3);
 }finally{f.clean();}
});
test('wrong manifests and incomplete releases are not served; misses and invalid ranges fail closed',async()=>{
 const f=staging();
 try{
  const wrong=privateAssets(f.db,f.meta.release,'0'.repeat(64));
  assert.equal(await wrong.head(mediaKey),null);
  assert.equal(await f.store.head('course/../secret'),null);
  assert.equal(await f.store.head('course//x'),null);
  assert.equal(await f.store.get(mediaKey,{range:{offset:-1,length:1}}),null);
  assert.equal(await f.store.get(mediaKey,{range:{offset:1,length:0}}),null);
  assert.equal(await f.store.get(mediaKey,{range:{offset:f.media.length,length:1}}),null);
  f.sqlite.exec("UPDATE private_asset_release SET complete=0");
  assert.equal(await f.store.get(mediaKey),null);
 }finally{f.clean();}
});
test('missing data aborts stream instead of silently serving corrupt partial bytes',async()=>{
 const f=staging();
 try{
  f.sqlite.prepare("DELETE FROM private_asset_part WHERE key=? AND part=7").run(mediaKey);
  const v=await f.store.get(mediaKey);
  await assert.rejects(new Response(v.body).arrayBuffer(),/unavailable/);
 }finally{f.clean();}
});
test('compiler rejects asset zip and a disguised prohibited file in resources ZIP',()=>{
 const f=staging();
 try{
  const extra=join(f.src,'La-Norma-de-3-Curso.zip');
  writeFileSync(extra,'not a real zip');
  assert.throws(()=>execFileSync('python3',['private-assets-pack.py',f.src,join(f.dir,'bad.sql'),'new-123456'],{stdio:'pipe'}));
  rmSync(extra);
  execFileSync('python3',['-c','import sys,zipfile; z=zipfile.ZipFile(sys.argv[1],"a");z.writestr("leccion.mp4","not allowed"); z.close()',join(f.src,'guias/La-Norma-de-3-Materiales.zip')]);
  assert.throws(()=>execFileSync('python3',['private-assets-pack.py',f.src,join(f.dir,'bad.sql'),'new-123456'],{stdio:'pipe'}));
 }finally{f.clean();}
});
