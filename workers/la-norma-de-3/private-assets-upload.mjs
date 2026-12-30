// An isolated, temporary *write-only* Worker. Never mount on the buyer Worker.
const SIZE=49152, MIB=1024*1024;
const SHA=/^[0-9a-f]{64}$/, NAME=/^[a-z0-9][a-z0-9-]{7,47}$/;
const KEY=/^course\/[A-Za-z0-9][A-Za-z0-9._/-]{0,239}$/;
const bearer=/^Bearer ([A-Za-z0-9_-]{43})$/;
const headers={"Content-Type":"application/json; charset=UTF-8","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"};
const out=(status,body)=>new Response(JSON.stringify(body),{status,headers});
const utf8=new TextEncoder();
function same(a,b){
 if(typeof a!=="string"||typeof b!=="string"||a.length!==64||b.length!==64)return false;
 let x=0;for(let i=0;i<64;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;
}
async function hash(b){
 return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)), x=>x.toString(16).padStart(2,"0")).join("");
}
async function authenticated(req,env,now){
 if(env.COURSE_UPLOAD_ENABLED!=="1"||!SHA.test(env.COURSE_UPLOAD_BEARER_SHA256||""))return false;
 const start=Number(env.COURSE_UPLOAD_START),expire=Number(env.COURSE_UPLOAD_EXPIRES);
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(expire)||start>now||expire<=now||expire<=start||expire-start>3600)return false;
 const m=bearer.exec(req.headers.get("Authorization")||"");
 return Boolean(m&&same(await hash(utf8.encode(m[1])),env.COURSE_UPLOAD_BEARER_SHA256));
}
function validate(m){
 if(!m||!NAME.test(m.release||"")||!SHA.test(m.manifestSha256||"")||!Array.isArray(m.files)||m.files.length<1||m.files.length>300)return false;
 const seen=new Set();let total=0;
 for(const f of m.files){
  if(!f||!KEY.test(f.key||"")||f.key.split("/").some(x=>!x||x.startsWith("."))||seen.has(f.key)||!Number.isInteger(f.size)||f.size<1||f.size>16*MIB||!SHA.test(f.sha256||""))return false;
  if(f.key.toLowerCase().endsWith(".zip")&&f.key!=="course/guias/La-Norma-de-3-Materiales.zip")return false;
  seen.add(f.key);total+=f.size;
  if(!Array.isArray(f.parts)||f.parts.length!==Math.ceil(f.size/SIZE)||!f.parts.every(x=>SHA.test(x)))return false;
 }
 return total<=40*MIB;
}
async function emptyBody(req){
 const n=req.headers.get("Content-Length");
 if((n!==null&&n!=="0")||req.headers.has("Content-Encoding"))return false;
 if(!req.body)return true;
 const rd=req.body.getReader();
 try {
  for(;;){const {value,done}=await rd.read();if(done)return true;
   if(value?.byteLength){await rd.cancel();return false;}
  }
 }finally{rd.releaseLock();}
}
async function exactBody(req,size){
 const count=req.headers.get("Content-Length");
 if(count!==null&&(!/^\d{1,6}$/.test(count)||Number(count)!==size))return null;
 if(req.headers.get("Content-Type")!=="application/octet-stream"||req.headers.has("Content-Encoding")||!req.body)return null;
 const result=new Uint8Array(size);
 const reader=req.body.getReader();let offset=0;
 try{
  for(;;){const {value,done}=await reader.read();if(done)break;
   if(!value||offset+value.byteLength>size){await reader.cancel();return null;}
   result.set(value,offset);offset+=value.byteLength;}
 }finally{reader.releaseLock();}
 return offset===size?result:null;
}
export function uploadWorker(manifestJSON, clock=()=>Math.floor(Date.now()/1000)){
 // A small metadata-only module can pass its manifest as a JSON string.
 if(typeof manifestJSON!=="string"||manifestJSON.length>106496)throw new TypeError("Invalid sealed manifest input");
 const m=JSON.parse(manifestJSON);
 if(!validate(m))throw new TypeError("Invalid sealed manifest");
 const release=m.release, ordered=m.files.map(({key,size,sha256})=>({key,size,sha256}));
 let verified;
 async function configValid(env){
  if(!SHA.test(env.COURSE_UPLOAD_MANIFEST_SHA256||""))return false;
  verified??=Promise.all([hash(utf8.encode(manifestJSON)),hash(utf8.encode(JSON.stringify(ordered)))]);
  const [sealed,base]=await verified;
  return same(sealed,env.COURSE_UPLOAD_MANIFEST_SHA256)&&same(base,m.manifestSha256);
 }
 return {async fetch(req,env){
  try{
   const u=new URL(req.url);
   const prefix=env.COURSE_UPLOAD_PREFIX;
   if(typeof prefix!=="string"||!/^\/[a-z0-9/-]{8,120}\/$/.test(prefix)||prefix.includes("//")||u.protocol!=="https:"||u.origin!==env.COURSE_UPLOAD_ORIGIN||!u.pathname.startsWith(prefix)||u.search||u.hash)return out(404,{ok:false});
   const path=u.pathname.slice(prefix.length);
   const chunk=/^file\/(0|[1-9]\d{0,2})\/part\/(0|[1-9]\d{0,2})$/.exec(path);
   if(!(req.method==="POST"&&(path==="init"||path==="seal")||req.method==="PUT"&&chunk))return out(404,{ok:false});
   if(!(await authenticated(req,env,clock()))||!(await configValid(env)))return out(404,{ok:false});
   const db=env.COURSE_ASSETS;
   if(!db?.prepare||!db?.batch)return out(503,{ok:false});
   const query=(s,...args)=>db.prepare(s).bind(...args);
   const meta=()=>query("SELECT manifest_sha256,file_count,complete FROM private_asset_release WHERE id=?",release).first();
   if(path==="init"){
    if(!(await emptyBody(req)))return out(400,{ok:false});
    await query("INSERT OR IGNORE INTO private_asset_release VALUES(?,?,?,0)",release,m.manifestSha256,m.files.length).run();
    const mark=await meta();
    if(!mark||mark.complete!==0||mark.file_count!==m.files.length||!same(mark.manifest_sha256,m.manifestSha256))return out(409,{ok:false});
    for(let i=0;i<m.files.length;i+=25){
     await db.batch(m.files.slice(i,i+25).map(f=>query("INSERT OR IGNORE INTO private_asset_file SELECT id,?,?,? FROM private_asset_release WHERE id=? AND manifest_sha256=? AND complete=0",f.key,f.size,f.sha256,release,m.manifestSha256)));
    }
    return out(200,{ok:true,files:m.files.length});
   }
   const mark=await meta();
   if(!mark||mark.complete!==0||mark.file_count!==m.files.length||!same(mark.manifest_sha256,m.manifestSha256))return out(409,{ok:false});
   if(path==="seal"){
    if(!(await emptyBody(req)))return out(400,{ok:false});
    const files=await query("SELECT key,size,sha256 FROM private_asset_file WHERE release=?",release).all();
    const rows=new Map((files.results||[]).map(f=>[f.key,f]));
    if(rows.size!==m.files.length||m.files.some(f=>rows.get(f.key)?.size!==f.size||!same(rows.get(f.key)?.sha256,f.sha256)))return out(409,{ok:false});
    const changed=await query(`UPDATE private_asset_release SET complete=1
      WHERE id=? AND manifest_sha256=? AND complete=0
      AND file_count=(SELECT count(*) FROM private_asset_file WHERE release=private_asset_release.id)
      AND NOT EXISTS(SELECT 1 FROM private_asset_file f WHERE f.release=private_asset_release.id AND (
      (SELECT count(*) FROM private_asset_part p WHERE p.release=f.release AND p.key=f.key)!=(f.size+49151)/49152
      OR EXISTS(SELECT 1 FROM private_asset_part p WHERE p.release=f.release AND p.key=f.key AND
       (p.part>=(f.size+49151)/49152 OR length(p.data)!=min(49152,f.size-p.part*49152)))))`,release,m.manifestSha256).run();
    return changed.meta?.changes===1?out(200,{ok:true,sealed:true}):out(409,{ok:false});
   }
   const [fi,part]=[Number(chunk[1]),Number(chunk[2])];
   const f=m.files[fi],want=f?.parts[part];
   if(!want)return out(404,{ok:false});
   const n=Math.min(SIZE,f.size-SIZE*part);
   const bytes=await exactBody(req,n);
   if(!bytes||!same(await hash(bytes),want))return out(422,{ok:false});
   const changed=await query("INSERT OR IGNORE INTO private_asset_part SELECT f.release,f.key,?,? FROM private_asset_file f JOIN private_asset_release r ON r.id=f.release WHERE r.id=? AND r.manifest_sha256=? AND r.complete=0 AND f.key=? AND f.size=? AND f.sha256=?",part,bytes.buffer,release,m.manifestSha256,f.key,f.size,f.sha256).run();
   if(changed.meta?.changes===1)return out(201,{ok:true});
   const stored=await query("SELECT p.data FROM private_asset_part p JOIN private_asset_release r ON r.id=p.release WHERE r.id=? AND r.manifest_sha256=? AND r.complete=0 AND p.key=? AND p.part=?",release,m.manifestSha256,f.key,part).first();
   const data=stored?.data;
   const v=data instanceof Uint8Array?data:data instanceof ArrayBuffer?new Uint8Array(data):Array.isArray(data)&&data.length<=SIZE?Uint8Array.from(data):null;
   return v&&v.length===n&&same(await hash(v),want)?out(200,{ok:true}):out(409,{ok:false});
  }catch{return out(503,{ok:false});}
 }};
}
