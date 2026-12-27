import assert from 'node:assert/strict';
import { MAPS, prepare, start, shortest, move } from '../regalos/cruce-de-marea/core.mjs';
const { chromium }=await import(process.env.PLAYWRIGHT_REGALOS||'../experiencias/node_modules/playwright/index.mjs');
const base=new URL(process.env.REGALOS_URL||'http://127.0.0.1:8754/');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_REGALOS,args:['--no-sandbox','--disable-dev-shm-usage']});
const labels={up:'Norte',right:'Este',down:'Sur',left:'Oeste',wait:'⚓ Esperar'};
const keys={up:'ArrowUp',right:'ArrowRight',down:'ArrowDown',left:'ArrowLeft',wait:'Space'};
try{
 for(const [width,index] of [[320,0],[390,1],[1200,2]]){
  const page=await browser.newPage({viewport:{width,height:790},hasTouch:width<600,isMobile:width<600});
  const errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{if(new URL(r.request().url()).origin!==base.origin){external.push(r.request().url());return r.abort();}return r.continue();});
  const btn=name=>page.getByRole('button',{name,exact:true});
  const click=el=>width<600?el.tap():el.click();
  const map=prepare(MAPS[index]),board=page.locator('#chart');
  const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  await page.goto(new URL('regalos/',base).href);
  await click(page.getByRole('link',{name:'Jugar Cruce de Marea',exact:true}));
  await page.waitForURL("**/regalos/cruce-de-marea/");
  await board.waitFor();
  assert.ok(await fits());
  await page.locator('.hero img').evaluate(x=>x.decode());
  await click(page.locator('.chapter').nth(index));
  assert.equal(await page.locator('#map-title').innerText(),map.name);
  assert.equal(await board.locator('.tile').count(),map.grid.length);
  assert.ok(await fits());
  if(process.env.MAREA_SHOT&&width===390)await page.screenshot({path:'/tmp/cruce-390.png',fullPage:true});
  await click(btn('Ver una pista'));
  assert.match(await page.locator('#radio').innerText(),/Pista:/);
  assert.equal(await page.locator('#moves').innerText(),'0 maniobras');
  const cmds=shortest(map);
  if(index===0){
   // Real tile activation; then blocked gate, undo and restart.
   await click(board.locator('[data-cell="'+(map.start+1)+'"]'));
   await click(btn('Este'));
   const current=await page.locator('#tide').innerText();
   await click(btn('Este'));
   assert.match(await page.locator('#radio').innerText(),/marea alta/);
   assert.equal(await page.locator('#tide').innerText(),current);
   assert.equal(await page.locator('#moves').innerText(),'2 maniobras');
   await click(btn('Deshacer'));
   assert.equal(await page.locator('#moves').innerText(),'1 maniobra');
   await click(btn('Reiniciar carta'));
  }
  let state=start(map);
  if(width>=600)await board.focus();
  for(const cmd of cmds){
   const next=move(map,state,cmd);assert.ok(next.ok);
   if(width>=600)await page.keyboard.press(keys[cmd]);
   else await click(btn(labels[cmd]));
   assert.equal(await board.locator('.boat').getAttribute('data-cell'),String(next.state.cell));
   state=next.state;
  }
  await page.getByRole('heading',{name:'Carga entregada',exact:true}).waitFor();
  assert.match(await page.locator('#score').innerText(),/Igualaste la ruta/);
  assert.ok(await fits());
  await page.reload();
  assert.match(await page.locator('.chapter').nth(index).innerText(),/Entregada/);
  await click(page.locator('.chapter').nth(index));
  assert.equal(await page.locator('#best').innerText(),'Récord: '+cmds.length);
  assert.equal(await page.locator('#moves').innerText(),'0 maniobras');
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  await page.close();
 }
 console.log('Cruce de Marea: three full charts at 320/390/1200, pointer and keyboard, blocks, undo, hint and persisted records.');
}finally{await browser.close();}
