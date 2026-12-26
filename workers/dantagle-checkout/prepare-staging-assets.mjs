import {constants} from 'node:fs';
import {lstat,mkdir,open,realpath,rm,writeFile} from 'node:fs/promises';
import {dirname,join,relative,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const repo=fileURLToPath(new URL('../../',import.meta.url));
const manifest={
  html:['aventura/index.html','abrelo-cuando/index.html','politica-de-privacidad.html'],
  js:['experiencias/app.js','experiencias/game.js','experiencias/model.js','experiencias/vendor/confetti.js',...['core','events','gameLoop','helpers','utils'].map(n=>'experiencias/vendor/kontra/'+n+'.js')],
  css:['experiencias/style.css'],
  webp:['experiencias/cartas.webp','mision/assets/valley.webp','mision/assets/observatory.webp'],
  woff:['mision/assets/fraunces.woff','mision/assets/dm-sans.woff','mision/assets/dm-sans-bold.woff'],
  text:['_headers','experiencias/vendor/confetti-LICENSE.txt','experiencias/vendor/kontra/LICENSE'],
};
const decoder=new TextDecoder('utf-8',{fatal:true});

async function read(root,path){
  let folder=root;
  for(const part of path.split('/').slice(0,-1)){
    folder=join(folder,part);
    if(!(await lstat(folder)).isDirectory())throw Error('Not a real asset directory: '+path);
  }
  const source=join(root,path);
  if(!(await lstat(source)).isFile())throw Error('Not a regular asset: '+path);
  const fd=await open(source,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  try{
    if(!(await fd.stat()).isFile())throw Error('Not a regular asset: '+path);
    return await fd.readFile();
  }finally{await fd.close();}
}

export async function prepareStagingAssets(output,{source=repo}={}){
  const root=await realpath(source),requested=resolve(output);
  const dest=join(await realpath(dirname(requested)),relative(dirname(requested),requested));
  const delta=relative(root,dest);
  if(!delta||(delta!=='..'&&!delta.startsWith('..'+sep)))throw Error('Use a new output directory outside the source checkout');
  const assets=new Map(Object.entries(manifest).flatMap(([kind,paths])=>paths.map(path=>[path,kind])));
  const app=await read(root,'experiencias/app.js');
  // The draft predates the backup module, but an integration checkout may import it.
  if(/['"]\.\/draft-backup\.js['"]/.test(decoder.decode(app)))assets.set('experiencias/draft-backup.js','js');
  const base=new URL('https://staging.example/');
  const files=[];
  for(const [path,kind] of assets){
    const bytes=path==='experiencias/app.js'?app:await read(root,path);
    if(kind==='webp'){
      if(bytes.length<12||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')throw Error('Not WebP: '+path);
    }else if(kind==='woff'){
      if(bytes.length<44||bytes.toString('ascii',0,4)!=='wOFF')throw Error('Not WOFF: '+path);
    }else{
      const body=decoder.decode(bytes);
      if(!body.trim()||body.includes('\0')||(kind==='html'&&!/^\s*<!doctype html>/i.test(body)))throw Error('Unexpected text: '+path);
      // Targeted dependency lint for the known static editor assets, not a JS parser.
      const patterns=[
        ...(kind==='js'?[/\b(?:import|export)\s+(?:[^'";]*?\bfrom\s*)?['"](\.{1,2}\/[^'"]+)['"]/g]:[]),
        ...(kind==='css'?[/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/gi]:[]),
        ...(path==='experiencias/game.js'?[/['"](\/mision\/assets\/[^'"]+)['"]/g]:[]),
        ...((path==='aventura/index.html'||path==='abrelo-cuando/index.html')?[/<script\b[^>]*\bsrc=['"]([^'"]+)['"]/gi,/<link\b(?=[^>]*\brel=['"]stylesheet['"])[^>]*\bhref=['"]([^'"]+)['"]/gi]:[]),
      ];
      for(const pattern of patterns)for(const match of body.matchAll(pattern)){
        const dependency=new URL(match[1],new URL(path,base));
        if(dependency.origin!==base.origin||!assets.has(decodeURIComponent(dependency.pathname.slice(1))))throw Error(path+' references non-allowlisted asset '+match[1]);
      }
    }
    files.push([path,bytes]);
  }
  await mkdir(dest,{mode:0o700}); // EEXIST: do not overwrite or remove existing data.
  try{
    for(const [path,bytes] of files){
      const target=join(dest,path);
      await mkdir(dirname(target),{recursive:true});
      await writeFile(target,bytes,{flag:'wx'});
    }
  }catch(error){await rm(dest,{recursive:true,force:true});throw error;}
  return {directory:dest,files:files.map(([path])=>path)};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    if(process.argv.length!==3)throw Error('Usage: node prepare-staging-assets.mjs <new-output-directory>');
    const result=await prepareStagingAssets(process.argv[2]);
    console.log('Prepared '+result.files.length+' public files.');
  }catch(error){console.error(error.message);process.exitCode=1;}
}
