import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cp,mkdtemp,readdir,readFile,rm,symlink,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {prepareStagingAssets} from './prepare-staging-assets.mjs';

test('packages only allowed editor files and never replaces existing output',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'dantagle-stage-test-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const dest=join(dir,'site'),result=await prepareStagingAssets(dest);
  assert.ok(result.files.length===22||result.files.length===23);
  assert.deepEqual(await readdir(join(dest,'mision')),['assets']);
  assert.ok(result.files.includes('mision/assets/observatory.webp'));
  assert.ok(result.files.includes('aventura/index.html')&&result.files.includes('abrelo-cuando/index.html'));
  assert.ok(!result.files.some(path=>/\.env|wrangler|node_modules/.test(path)));
  await writeFile(join(dest,'marker'),'keep');
  await assert.rejects(prepareStagingAssets(dest),{code:'EEXIST'});
  assert.equal(await readFile(join(dest,'marker'),'utf8'),'keep');
});

test('copy rejects a symlink and an unlisted editor import before making output',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'dantagle-stage-test-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const snapshot=join(dir,'snapshot'),source=join(dir,'source'),dest=join(dir,'site');
  await prepareStagingAssets(snapshot);
  await cp(snapshot,source,{recursive:true});
  const vendor=join(source,'experiencias/vendor');
  await rm(vendor,{recursive:true});
  await symlink(join(snapshot,'experiencias/vendor'),vendor,'dir');
  await assert.rejects(prepareStagingAssets(dest,{source}),/Not a real asset directory/);
  await rm(vendor);
  await cp(join(snapshot,'experiencias/vendor'),vendor,{recursive:true});
  const app=join(source,'experiencias/app.js');
  const original=await readFile(app,'utf8');
  await writeFile(app,original+'\nimport "./hidden.js";\n');
  await assert.rejects(prepareStagingAssets(dest,{source}),/non-allowlisted asset/);
  assert.equal((await readdir(dir)).includes('site'),false);
});
