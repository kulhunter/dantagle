#!/usr/bin/env python3
"""Generate a PRIVATE import file and a small manifest from a vetted buyer bundle.
Never put the generated output in a repository, CI artifact, or public directory.
"""
import argparse,hashlib,json,os,re,sys
from pathlib import Path
CHUNK=49152
MAX=16*1024*1024
EXTS={'.html','.css','.js','.pdf','.csv','.mp4','.vtt','.jpg','.jpeg','.png','.webp','.m4a','.txt','.zip'}
REQ={'index.html','estudio.js','estudio.css','lecciones/01.mp4','guias/La-Norma-de-3-Materiales.zip'}
def sha(b):return hashlib.sha256(b).hexdigest()
def sqlstr(v):return "'"+v.replace("'","''")+"'"
def collect(root):
 files=[]
 for p in sorted(root.rglob('*')):
  if p.is_symlink():raise ValueError('No symlinks allowed')
  if p.is_dir():continue
  rel=p.relative_to(root).as_posix()
  if not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9._/-]{0,239}',rel) or any(s.startswith('.') for s in rel.split('/')) or p.suffix.lower() not in EXTS:raise ValueError('Unexpected buyer file: '+rel)
  if p.suffix.lower()=='.zip':
   if rel!='guias/La-Norma-de-3-Materiales.zip':raise ValueError('Only resources-only ZIP is permitted')
   import zipfile
   with zipfile.ZipFile(p) as z:
    infos=z.infolist()
    if not infos or len(infos)>100:raise ValueError('Bad resources ZIP file count')
    for m in infos:
     n=m.filename
     if (not n or '\\' in n or any(not s or s.startswith('.') for s in n.split('/')) or Path(n).suffix.lower() not in {'.pdf','.csv','.txt'} or not 0<m.file_size<=MAX or (m.flag_bits&1)):
      raise ValueError('Only ordinary PDF/CSV/TXT entries are allowed in resources ZIP')
    if sum(m.file_size for m in infos)>MAX or z.testzip():raise ValueError('Invalid resources ZIP')
  if not 0<p.stat().st_size<=MAX:raise ValueError('Unsupported file size: '+rel)
  data=p.read_bytes()
  files.append((rel,data))
 if not 0<len(files)<=300 or not REQ.issubset({r for r,_ in files}):raise ValueError('Bundle missing required buyer files')
 return files
def upload_manifest(root,release):
 if not re.fullmatch(r'[a-z0-9][a-z0-9-]{7,47}',release):raise ValueError('Invalid release id')
 files=collect(root)
 manifest=[{'key':'course/'+rel,'size':len(data),'sha256':sha(data)} for rel,data in files]
 digest=sha(json.dumps(manifest,separators=(',',':'),ensure_ascii=True).encode())
 return {'release':release,'manifestSha256':digest,'files':[dict(m,parts=[sha(data[i:i+CHUNK]) for i in range(0,len(data),CHUNK)]) for m,(_,data) in zip(manifest,files)]}
def pack(root,out,release):
 if not re.fullmatch(r'[a-z0-9][a-z0-9-]{7,47}',release):raise ValueError('Invalid release id')
 if out.resolve().is_relative_to(root):raise ValueError('Keep import outside source bundle')
 files=collect(root)
 manifest=[{'key':'course/'+rel,'size':len(data),'sha256':sha(data)} for rel,data in files]
 digest=sha(json.dumps(manifest,separators=(',',':'),ensure_ascii=True).encode())
 r=sqlstr(release)
 fd=os.open(out,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600)
 with os.fdopen(fd,'w') as f:
  f.write(f"INSERT INTO private_asset_release VALUES({r},'{digest}',{len(files)},0);\n")
  for (rel,data),m in zip(files,manifest):
   k=sqlstr(m['key'])
   f.write(f"INSERT INTO private_asset_file VALUES({r},{k},{m['size']},'{m['sha256']}');\n")
   for i,start in enumerate(range(0,len(data),CHUNK)):
    chunk=data[start:start+CHUNK]
    f.write(f"INSERT INTO private_asset_part VALUES({r},{k},{i},X'{chunk.hex()}');\n")
  # No partial release is activated; check file counts and each contiguous, fixed-size partition.
  f.write(f"""UPDATE private_asset_release SET complete=1 WHERE id={r}
AND file_count=(SELECT count(*) FROM private_asset_file WHERE release={r})
AND NOT EXISTS(SELECT 1 FROM private_asset_file f WHERE f.release={r} AND (
 (SELECT count(*) FROM private_asset_part p WHERE p.release=f.release AND p.key=f.key)!=(f.size+{CHUNK-1})/{CHUNK}
 OR EXISTS(SELECT 1 FROM private_asset_part p WHERE p.release=f.release AND p.key=f.key AND
 (p.part>=(f.size+{CHUNK-1})/{CHUNK} OR length(p.data)!=min({CHUNK},f.size-p.part*{CHUNK}))
)));\n""")
 return {'release':release,'manifestSha256':digest,'fileCount':len(files),'bytes':sum(len(v) for _,v in files)}
if __name__=='__main__':
 p=argparse.ArgumentParser()
 p.add_argument('root',type=Path)
 p.add_argument('output',type=Path)
 p.add_argument('release')
 p.add_argument('--manifest-only',action='store_true',help='Only write the private upload allowlist, not asset bytes')
 a=p.parse_args()
 try:
  if a.manifest_only:
   if a.output.resolve().is_relative_to(a.root.resolve()):raise ValueError('Keep upload allowlist outside source bundle')
   manifest=upload_manifest(a.root.resolve(),a.release)
   payload=json.dumps(manifest,separators=(',',':'),ensure_ascii=True)
   fd=os.open(a.output,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600)
   with os.fdopen(fd,'w') as f:f.write(payload)
   print(json.dumps({'release':a.release,'manifestSha256':manifest['manifestSha256'],'uploadManifestSha256':sha(payload.encode()),'fileCount':len(manifest['files'])}))
  else:print(json.dumps(pack(a.root.resolve(),a.output,a.release)))
 except (OSError,ValueError) as e:sys.exit(str(e))
