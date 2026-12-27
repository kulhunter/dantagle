import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {circuits, orders, settings, power, restore} from '../regalos/senal-0000/radio.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_REGALOS?pathToFileURL(process.env.PLAYWRIGHT_REGALOS).href:new URL('../experiencias/node_modules/playwright/index.mjs',import.meta.url).href);
const url=new URL('regalos/senal-0000/',process.env.REGALOS_URL||'http://127.0.0.1:8754/').href;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_REGALOS,args:['--no-sandbox']});
try{
 assert.equal(restore({edition:0,stage:9}),null);
 const faults=[];
 for(const [width,height] of [[320,568],[390,844],[1200,780]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500,acceptDownloads:true});
  await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
  page.on('pageerror',e=>faults.push(e.message));
  await page.goto(url);
  const fit=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
  assert.ok(await fit(),'cover fits '+width);
  const b=name=>page.getByRole('button',{name,exact:false});
  await b('Entrar a la cabina').click();
  for(const edition of [0,1]){
    const p=circuits[edition];
    assert.ok(!power(p,p.start).has(8)&&power(p,p.solution).has(8));
    await b('Probar combinación').click();
    await page.getByText('Faltan placas').waitFor();
    await page.locator('[data-symbol]').nth((orders[edition][0]+1)%4).click();
    await b('Borrar').click();
    for(const i of orders[edition])await page.locator('[data-symbol]').nth(i).click();
    for(let i=0;i<4;i++)await b('Pista').click();
    await page.getByText('Orden:',{exact:false}).waitFor();
    await b('Probar combinación').click();
    await page.getByRole('heading',{name:'Tablero sin corriente'}).waitFor();
    assert.ok(await fit(),'relays fit '+width);
    if(width<=690){
      await page.getByRole('link',{name:'Ver nota de la sala'}).click();
      assert.equal(await page.locator(':focus').getAttribute('id'),'claves');
    }
    await b('Encender transmisor').click();
    await page.getByText('No le llegó corriente').waitFor();
    if(edition===0){
      await page.locator('[data-tile="1"]').press('Enter');
      await page.reload();
      await b('Continuar partida').click();
      await page.getByRole('heading',{name:'Tablero sin corriente'}).waitFor();
      const loc=page.locator('[data-tile="1"]');
      assert.match(await loc.getAttribute('aria-label'),/este · sur/);
      await b('Rearmar panel').click();
    }
    for(let i=1;i<8;i++){
      const count=(p.solution[i]-p.start[i]+4)%4;
      for(let j=0;j<count;j++)await page.locator('[data-tile="'+i+'"]').click();
    }
    await page.getByText('VIVO conectado.',{exact:false}).waitFor();
    await b('Encender transmisor').click();
    await page.getByRole('heading',{name:'La última frecuencia'}).waitFor();
    assert.ok(await fit(),'radio fits '+width);
    await b('Transmitir').click();
    await page.getByText('Queda interferencia.',{exact:false}).waitFor();
    for(const [i,target] of settings[edition].entries()){
      const step=target>5?-1:1;
      for(let j=0;j<Math.min(target,10-target);j++)await page.locator(`[data-dial="${i}"][data-step="${step}"]`).click();
    }
    await b('Transmitir').click();
    await page.getByRole('heading',{name:'El puerto volvió al aire.'}).waitFor();
    const dl=page.waitForEvent('download');await b('Guardar postal').click();
    const download=await dl;
    assert.equal(download.suggestedFilename(),'senal-0000-postal.svg');
    assert.match(await readFile(await download.path(),'utf8'),/Transmisión restaurada/);
    if(edition===0)await b('Jugar el otro turno').click();
  }
  await page.close();
 }
 assert.deepEqual(faults,[]);
 console.log('Señal 00:00: 2 complete turns, 3 viewports, wrong guesses, keyboard relay, saved progress, hints and real postcard downloads.');
}finally{await browser.close();}
