import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const base=new URL(process.env.PREVIEW_ORIGIN||'http://127.0.0.1:8765');
if(!['127.0.0.1','localhost','::1','[::1]'].includes(base.hostname))throw Error('Use a local preview only.');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
 const errors=[], unexpected=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const r=route.request(),u=new URL(r.url());
  if(u.origin!==base.origin)return route.abort();
  if(u.pathname.startsWith('/api/')){
   if(r.method()!=='GET'||u.pathname!=='/api/checkout/v1/config')unexpected.push(r.method()+' '+u.pathname);
   return route.fulfill({status:200,contentType:'application/json',body:'{}'});
  }
  return route.continue();
 });
 await page.goto(new URL('/acreditacion/',base).href);
 await page.locator('#demo').click();
 await page.locator('#manager > details > summary').click();
 await page.getByText('Emitir e imprimir entradas por lote',{exact:true}).click();
 const batch=page.locator('[data-batch]'), print=page.locator('[data-print]'), result=page.locator('[data-result]');
 await batch.locator('textarea').fill('Correo;Nombre\nana@example.test;Ana Demo\nnico@example.test;Nicolás Demo');
 await batch.getByRole('button',{name:'Revisar lista'}).click();
 await page.getByText('Vista previa: Ana Demo · Nicolás Demo',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Emitir 2 entradas'}).click();
 assert.equal((await result.textContent()).trim(),'2 entradas emitidas.');
 const ledger=page.locator('#manager .ledger article');
 assert.equal(await ledger.count(),2);
 const names=await ledger.locator('b').allTextContents();
 assert.deepEqual(names.sort(),['Ana Demo','Nicolás Demo']);
 assert.ok(!(await page.locator('#manager').innerText()).includes('@example.test'));
 const ids=await ledger.locator('small').allTextContents();
 assert.equal(new Set(ids).size,2);assert.ok(ids.every(k=>/^[A-F0-9]{14}$/.test(k)));
 const output=process.env.PDF_OUTPUT_DIR;if(output)await fs.mkdir(output,{recursive:true});
 for(const format of ['letter','a4']){
  await print.locator('select').selectOption(format);
  const [download]=await Promise.all([page.waitForEvent('download'),print.getByRole('button',{name:'Descargar PDF de pases'}).click()]);
  assert.equal(download.suggestedFilename(),'acreditaciones-'+format+'-lote-1.pdf');
  const buf=await fs.readFile(await download.path());
  assert.equal(buf.toString('ascii',0,5),'%PDF-');
  assert.ok(buf.length>1500);
  const media=buf.toString('latin1').match(/\/MediaBox \[0 0 ([0-9.]+) ([0-9.]+)\]/);
  assert.ok(media);
  const expected=format==='letter'?[612,792]:[595.28,841.89];
  assert.ok(Math.abs(+media[1]-expected[0])<0.3&&Math.abs(+media[2]-expected[1])<0.3);
  if(output)await download.saveAs(path.join(output,download.suggestedFilename()));
 }
 await page.locator('#ticket').fill(ids[0]);
 await page.locator('#checkin').getByRole('button',{name:'Registrar ingreso'}).click();
 assert.match((await page.locator('#check-result').textContent()).trim(),/^Ingreso registrado/);
 await page.locator('#ticket').fill(ids[0]);
 await page.locator('#checkin').getByRole('button',{name:'Registrar ingreso'}).click();
 assert.equal((await page.locator('#check-result').textContent()).trim(),'Entrada ya registrada.');
 assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
 console.log('Acreditación UI: lista local, dos pases, PDFs Carta/A4, QR IDs compatibles y rechazo de doble ingreso; cero operaciones checkout.');
}finally{await browser.close();}
