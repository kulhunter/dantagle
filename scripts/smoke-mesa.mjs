import assert from 'node:assert/strict';
import { CASES, compatible } from '../regalos/mesa-de-redaccion/core.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_REGALOS||'../experiencias/node_modules/playwright/index.mjs');
const base=new URL(process.env.REGALOS_URL||'http://127.0.0.1:8754/');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_REGALOS,args:['--no-sandbox','--disable-dev-shm-usage']});
async function run({size,story,seats,status,route,staged}) {
  const page=await browser.newPage({viewport:{width:size,height:800},hasTouch:size<600,isMobile:size<600});
  const errors=[];
  const outside=[];
  const activate=async locator=>size<600?locator.tap():locator.click();
  const action=name=>page.getByRole('button',{name,exact:true});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
    if(new URL(r.request().url()).origin!==base.origin){outside.push(r.request().url());return r.abort();}
    return r.continue();
  });
  await page.goto(new URL('regalos/mesa-de-redaccion/',base).href);
  await page.locator('.cover img').evaluate(img=>img.decode());
  const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  assert.ok(await fits());
  if(process.env.MESA_SHOT&&size===390) await page.screenshot({path:'/tmp/mesa-cover.png',fullPage:false});
  await activate(action(story.name));
  await activate(action(String(seats)));
  await activate(action('Repartir sobres'));
  const clueTitles=story.facts.map(f=>f.title);
  const turnText=()=>page.locator('.stage').innerText();
  const read=[];
  for(let i=0;i<seats;i++){
    assert.match(await turnText(),new RegExp('Turno de la persona '+(i+1)));
    for(const f of story.facts) assert.equal(await page.getByText(f.text,{exact:true}).count(),0);
    await activate(action('Abrir mi sobre'));
    if(i===0) {
      await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
      });
      assert.match(await turnText(),/Turno de la persona 1/);
      for(const f of story.facts) assert.equal(await page.getByText(f.text,{exact:true}).count(),0);
      await activate(action('Abrir mi sobre'));
    }
    assert.ok(await fits());
    read.push(...await page.locator('.private h3').allTextContents());
    await activate(action(i===seats-1?'Sellar y abrir la mesa':'Sellar y pasar'));
  }
  assert.deepEqual(read.sort(),clueTitles.sort());
  for(const f of story.facts) assert.equal(await page.getByText(f.text,{exact:true}).count(),0);
  assert.ok(await action('Mandar a imprenta').isDisabled());
  if(size===320) {
    await activate(action('Salir de la partida'));
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({state:'detached'});
    assert.match(await turnText(),new RegExp(story.name));
  }
  for(const f of staged) await activate(action('Fijar '+f.title));
  assert.equal(await page.locator('.chosen-source').count(),3);
  assert.equal(await page.locator('.evidence-button:disabled').count(),3);
  const choice=page.locator('.draft-button').filter({hasText:story.routes[route]});
  await activate(choice);
  assert.ok(await fits());
  if(process.env.MESA_SHOT&&size===390) await page.screenshot({path:'/tmp/mesa-table.png',fullPage:true});
  await activate(action('Mandar a imprenta'));
  await activate(action('Volver'));
  await activate(action('Mandar a imprenta'));
  await activate(action('Cerrar la edición'));
  assert.equal(await page.locator('.result .tag').innerText(),status);
  assert.ok(await fits());
  await activate(action('Elegir otro expediente'));
  assert.equal(await page.locator('#controls button[aria-pressed="true"]').count(),2);
  assert.equal(await page.locator('.result').count(),0);
  assert.deepEqual(outside,[]);
  assert.deepEqual(errors,[]);
  await page.close();
}
try {
  const [muelle,cine]=CASES;
  const answer=s=>compatible(s,s.facts.map(f=>f.id))[0];
  await run({size:320,story:muelle,seats:3,status:'EDICIÓN VERIFICADA',route:answer(muelle),staged:muelle.facts.slice(0,3)});
  await run({size:390,story:cine,seats:6,status:'LA EDICIÓN NO SALIÓ',route:answer(cine),staged:[cine.facts[0],cine.facts[3],cine.facts[1]]});
  await run({size:1210,story:cine,seats:4,status:'CORRECCIÓN DE ÚLTIMA HORA',route:'plaza',staged:cine.facts.slice(0,3)});
  console.log('Mesa: two cases, three verdicts, 3/4/6 seats, privacy and navigation, 320/390/1210px.');
} finally {await browser.close();}
