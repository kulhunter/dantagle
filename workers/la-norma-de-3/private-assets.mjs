// A private D1 object adapter. Never call this outside a paid-session / admin gate.
const CHUNK = 49152;
const WINDOW = 4;
const MAX = 16 * 1024 * 1024;
const ID = /^[a-z0-9][a-z0-9-]{7,47}$/;
const HEX = /^[a-f0-9]{64}$/;
const PATH = /^course\/[a-zA-Z0-9][a-zA-Z0-9._/-]{0,239}$/;
function validKey(key) {
 return typeof key==="string" && PATH.test(key) && key.split("/").every(s=>s && !s.startsWith("."));
}
function asBytes(data) {
 if(data instanceof Uint8Array)return data;
 if(data instanceof ArrayBuffer)return new Uint8Array(data);
 // Cloudflare D1 converts SQL BLOBs returned by a statement into arrays.
 if(Array.isArray(data) && data.length<=CHUNK && data.every(n=>Number.isInteger(n)&&n>=0&&n<=255))return Uint8Array.from(data);
 throw new Error("Private asset storage returned invalid bytes");
}
export function privateAssets(db,release,manifestSha) {
 if(!db?.prepare || !ID.test(release||"") || !HEX.test(manifestSha||"")) throw new TypeError("Invalid private asset binding");
 async function head(key) {
  if(!validKey(key))return null;
  const m=await db.prepare("SELECT f.size,f.sha256 FROM private_asset_file f JOIN private_asset_release r ON r.id=f.release WHERE r.complete=1 AND r.id=?1 AND r.manifest_sha256=?2 AND f.key=?3").bind(release,manifestSha,key).first();
  return m&&Number.isInteger(m.size)&&m.size>=1&&m.size<=MAX&&HEX.test(m.sha256)?{size:m.size,sha256:m.sha256}:null;
 }
 async function get(key,options) {
  const m=await head(key);
  if(!m)return null;
  const {offset,length}=options?.range??{offset:0,length:m.size};
  if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(length)||length<1||offset+length>m.size)return null;
  const end=offset+length;
  let next=Math.floor(offset/CHUNK),last=Math.floor((end-1)/CHUNK),cancelled=false;
  let queue=[];
  async function take() {
   const lo=next,hi=Math.min(last,lo+WINDOW-1);
   const rows=await db.prepare("SELECT part,data FROM private_asset_part WHERE release=?1 AND key=?2 AND part BETWEEN ?3 AND ?4 ORDER BY part").bind(release,key,lo,hi).all();
   if(!Array.isArray(rows.results)||rows.results.length!==hi-lo+1)throw new Error("A private asset block is unavailable");
   const prepared=[];
   for(let i=0;i<rows.results.length;i++){
    const r=rows.results[i],part=lo+i,start=part*CHUNK;
    const bytes=asBytes(r.data);
    if(r.part!==part||bytes.length!==Math.min(CHUNK,m.size-start))throw new Error("Private asset block mismatch");
    prepared.push(bytes.subarray(Math.max(0,offset-start),Math.min(bytes.length,end-start)));
   }
   next=hi+1;
   return prepared;
  }
  // Validate the first bounded window before setting HTTP response headers.
  queue=await take();
  const body=new ReadableStream({
   async pull(controller) {
    try {
     if(cancelled)return;
     if(!queue.length && next<=last)queue=await take();
     if(cancelled)return;
     if(queue.length)controller.enqueue(queue.shift());
     if(!queue.length && next>last)controller.close();
    } catch(e) { if(!cancelled)controller.error(e); }
   },
   cancel() {cancelled=true;queue=[];},
  });
  return {body,size:length,sha256:m.sha256};
 }
 return Object.freeze({head,get});
}
