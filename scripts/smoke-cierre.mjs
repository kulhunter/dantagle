import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_REGALOS||'../experiencias/node_modules/playwright/index.mjs');
const base=new URL(process.env.REGALOS_URL||'http://127.0.0.1:8754/');
const url=new URL('regalos/cierre-de-pedidos/',base).href;
const launch={executablePath:process.env.CHROMIUM_REGALOS,args:['--no-sandbox','--disable-dev-shm-usage']};
const browser=await chromium.launch(launch);
try{
 for(const width of [320,390,1250]){
  const ctx=await browser.newContext({viewport:{width,height:820},hasTouch:width<600,isMobile:width<600});
  const page=await ctx.newPage();
  const errors=[],external=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',r=>{
    if(new URL(r.request().url()).origin!==base.origin){external.push(r.request().url());return r.abort();}
    return r.continue();
  });
  const b=name=>page.getByRole('button',{name,exact:true});
  const el=id=>page.locator('#'+id);
  const click=x=>width<600?x.tap():x.click();
  const text=()=>el('result').innerText();
  const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  await page.goto(url);
  assert.ok(await fits());
  await click(b('Probar con San Valentín'));
  assert.match(await text(),/3 de febrero de 2027/);
  assert.match(await text(),/9 de febrero de 2027/);
  assert.match(await text(),/16 unidades/);
  assert.match(await text(),/4 de febrero de 2027/);
  assert.ok(await fits());
  if(process.env.CIERRE_SHOT&&width===390) await page.screenshot({path:'/tmp/cierre-390.png',fullPage:true});
  await el('units').fill('25');
  await el('result').waitFor({state:'hidden'});
  await click(b('Calcular fechas y cupos'));
  assert.match(await el('status').innerText(),/No queda producción suficiente/);
  assert.equal(await b('Copiar aviso').count(),0);
  await el('units').fill('8');
  await click(b('+ Agregar día ocupado'));
  await page.getByLabel('Fecha ocupada',{exact:true}).last().fill('2027-02-08');
  await page.getByLabel('Minutos ya reservados',{exact:true}).last().fill('10');
  await click(b('Calcular fechas y cupos'));
  assert.match(await el('status').innerText(),/fecha ocupada dos veces/);
  await click(b('Quitar').last());
  await el('mode').selectOption('retiro');
  assert.equal(await el('transit').isVisible(),false);
  await click(b('Calcular fechas y cupos'));
  assert.match(await text(),/Retiro previsto/);
  assert.match(await text(),/12 de febrero de 2027/);
  await page.getByLabel('Guardar este calendario solo en este navegador').check();
  await page.reload();
  assert.equal(await el('mode').inputValue(),'retiro');
  assert.match(await text(),/Retiro previsto/);
  assert.equal(await page.getByLabel('Fecha ocupada',{exact:true}).first().inputValue(),'2027-02-08');
  const invoke=await el('result').evaluate(x=>{
    window.print=()=>{x.dataset.printed='yes';};return x.dataset.printed;
  });
  assert.equal(invoke,undefined);
  await click(b('Imprimir plan'));
  assert.equal(await el('result').getAttribute('data-printed'),'yes');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new Error('blocked');}},configurable:true}));
  await click(b('Copiar aviso'));
  assert.match(await el('result').getByRole('textbox',{name:'Texto para copiar a WhatsApp'}).inputValue(),/retiro previsto/);
  assert.match(await el('result').locator('[role=status]').innerText(),/texto está seleccionado/);
  page.once('dialog',d=>d.accept());
  await click(b('Vaciar calendario'));
  const cleared=await page.evaluate(()=>localStorage.getItem('dt-cierre-taller-v1'));
  assert.equal(cleared,null);
  assert.equal(await el('target').inputValue(),'');
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  await ctx.close();
 }
 console.log('Cierre: 320/390/1250 px; exact example, overflow, duplicate date, pickup, reload, clipboard fallback, print and reset.');
}finally{await browser.close();}
