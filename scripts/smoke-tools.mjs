import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(new URL('../experiencias/package.json',import.meta.url))('playwright');
const browser=await chromium.launch({executablePath:process.env.DANTAGLE_CHROMIUM});
const origin=process.env.DANTAGLE_TEST_URL || 'http://127.0.0.1:48937/';
const page=await browser.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
let fail=false;
await page.route('**/*',r=>{
  if(r.request().url().startsWith(origin)) return r.continue();
  if(!fail && r.request().url().startsWith('https://mindicador.cl/')) return r.fulfill({json:{serie:[{fecha:'2026-03-02T00:00:00Z',valor:2}]}});
  return r.abort();
});
const go=name=>page.goto(origin+name+'.html');
try {
 for(const width of [320,390,1440]){
  await page.setViewportSize({width,height:850});
  for(const name of 'boleta wa sueldo calculadora-utm prompt ipc uf rut iva interes words meta utm-builder firma pass wiki dantagle-ai-eye'.split(' ')){
   const response=await go(name);
   assert.equal(response.status(),200);
   assert.equal(await page.locator('h1').count(),1,name);
   assert.equal(await page.locator('.dt-shell').count(),1,name);
   const extra=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(extra>1) errors.push(name+' '+width+' overflow '+extra);
   if(name==='pass') assert.equal((await page.innerText('#password')).length,16);
  }
 }
 for(const name of ['uf','ipc','calculadora-utm']){
  for(fail of [false,true]){
   await go(name);
   await page.waitForFunction(()=>/Dato del|Sin datos/.test(document.querySelector('#status').textContent),null,{timeout:3000});
   await page.fill('#monto','100');
   assert.equal(await page.innerText('#resPrincipal'),fail?'—':name==='ipc'?'$ 102':'$ 200',name);
  }
 }
 await go('utm-builder');
 await page.fill('#url','https://example.org/?utm_source=old#section');
 await page.fill('#source','nuevo');
 assert.equal(await page.innerText('#result'),'https://example.org/?utm_source=nuevo#section');
 await go('dantagle-ai-eye');
 const png=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=8;c.height=8;
  c.getContext('2d').fillRect(0,0,4,8);
  return c.toDataURL().split(',')[1];
 });
 await page.setInputFiles('#upload',{name:'test.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await page.waitForSelector('#edges',{timeout:4000});
 assert.deepEqual(await page.evaluate(()=>[2,4].map(x=>document.querySelector('#edges').getContext('2d').getImageData(x,1,1,1).data[0])),[0,255]);
 for(const width of [320,390,1440]){
  await page.setViewportSize({width,height:850});
  for(const [path,canonical=path] of [['carta-de-aniversario/'],['planificador-de-reels/'],['blog/edits-o-capcut-para-reels.html'],['blog/regalos-digitales-de-aniversario.html']]){
   assert.equal((await page.goto(origin+path)).status(),200,path);
   assert.equal(await page.locator('h1').count(),1,path);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://dantagle.cl/'+canonical,path);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' horizontal overflow '+width);
  }
  await page.goto(origin+'carta-de-aniversario/');
  assert(await page.locator('#imprimir').isDisabled());
  await page.locator('#ejemplo').click();
  assert(await page.locator('#imprimir').isEnabled());
  await page.locator('#para').fill('Para Camila');
  await page.locator('#recuerdo').fill('Probando <i>texto literal</i> en la carta, con tildes.');
  assert.equal(await page.locator('#vista-recuerdo').innerText(),'Probando <i>texto literal</i> en la carta, con tildes.');
  assert.equal(await page.locator('#vista-recuerdo i').count(),0);
  await page.locator('input[value=bosque]').check();
  assert.equal(await page.locator('#carta').getAttribute('data-tono'),'bosque');
  if(width===1440){
   await page.emulateMedia({media:'print'});
   assert(await page.locator('#editor').isHidden());
   const count=(buffer)=>(buffer.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
   assert.equal(count(await page.pdf({format:'Letter'})),1);
   for(const id of ['recuerdo','gracias','plan'])await page.locator('#'+id).evaluate(el=>{el.value='Muchos recuerdos distintos, y volver a donde salimos. '.repeat(5).slice(0,240);el.dispatchEvent(new Event('input',{bubbles:true}));});
   assert.equal(count(await page.pdf({format:'A4'})),1);
   await page.emulateMedia({media:null});
  }
  page.once('dialog',d=>d.accept());
  await page.locator('#limpiar').click();
  assert(await page.locator('#imprimir').isDisabled());
  await page.goto(origin+'planificador-de-reels/');
  await page.getByRole('button',{name:'Calcular sesiones'}).click();
  assert.equal(await page.locator('#sesiones').innerText(),'2');
  const csvPromise=page.waitForEvent('download');
  await page.locator('#csv').click();
  assert.match((await csvPromise).suggestedFilename(),/\.csv$/);
  await page.locator('#preparacion').fill('60');
  await page.getByRole('button',{name:'Calcular sesiones'}).click();
  assert(await page.locator('#error').isVisible());
  assert(await page.locator('#resultado').isVisible());
  assert(await page.locator('#csv').isHidden());
  assert.equal(await page.locator('#lotes li').count(),0);
 }
 console.log('PASS New product guides, local anniversary letter and PDF, Reels planner CSV × 3 widths');
 assert.deepEqual(errors,[]);
 console.log('PASS Profile + 16 tools × 3 widths, indicators online and offline, campaign URL, contrast map');
}finally{await browser.close()}
