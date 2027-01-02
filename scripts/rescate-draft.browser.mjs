import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(new URL('../experiencias/package.json',import.meta.url))('playwright');
const base=new URL(process.env.DANTAGLE_TEST_URL||'http://127.0.0.1:48937/');
const path='videojuego-personalizado-para-parejas/', key='rescate-draft-v1';
const browser=await chromium.launch({executablePath:process.env.DANTAGLE_CHROMIUM,args:['--no-sandbox']});
const trial='Recuerdo para <B> & nadie más';
try {
 for(const width of [320,1280]){
  const context=await browser.newContext({viewport:{width,height:width===320?640:850},hasTouch:width===320});
  const page=await context.newPage();page.setDefaultTimeout(3500);
  const errors=[],api=[];
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.origin!==base.origin)return r.abort();
   if(!u.pathname.startsWith('/api/'))return r.continue();
   api.push(r.request().method()+' '+u.pathname);
   if(u.pathname.endsWith('/status'))return r.fulfill({json:{status:'pending'}});
   const avatar={skin:1,hair:0,style:3,coat:1,crown:false};
   if(u.pathname.endsWith('/gift'))return r.fulfill({json:{product:path.slice(0,-1),gift:{from:'Regala',to:'Invitada',hero:avatar,love:avatar,memories:['A','B'],message:'C'}}});
   return r.fulfill({json:{enabled:false}});
  });
  const go=sel=>page.locator(sel).click();
  const stored=()=>page.evaluate(key=>sessionStorage.getItem(key),key);
  const fill=(name,value)=>page.locator('[name='+name+']').fill(value);
  await page.goto(new URL(path,base).href);
  await go('#create');await fill('to','Vale');await fill('from','Nico');
  assert.equal(await stored(),null);
  if(width===320){
   await page.reload();assert.equal(await page.locator('#resume-draft').count(),0);
   await go('#create');assert.equal(await page.locator('[name=to]').inputValue(),'');
   await fill('to','Vale');await fill('from','Nico');
  }
  await go('#custom .primary');await go('[data-option=style][data-value="2"]');
  await go('#custom .primary');await go('#custom .primary');
  await fill('a','Una salida');await fill('b','Un helado');
  await go('#custom .primary');await fill('message',trial);
  assert.equal(await stored(),null);
  await go('#save-draft');assert.match(await page.locator('#draft-status').innerText(),/Paso guardado/);
  const snapshot=JSON.parse(await stored());
  assert.equal(snapshot.draft.message,trial);assert.equal(snapshot.stage,4);assert.equal(snapshot.draft.hero.style,2);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await fill('message','Cambio que no se guardó');
  assert.equal(JSON.parse(await stored()).draft.message,trial);
  await page.goto(new URL('parejas/#pago',base).href);await page.getByText('Esperando confirmación.').waitFor();
  assert.equal(await page.locator('#resume-draft').count(),0);
  await page.goto(new URL('parejas/#regalo='+'b'.repeat(64),base).href);await page.locator('#begin').waitFor();
  assert.match(await page.locator('h1').innerText(),/Invitada/);assert.equal(await page.locator('#resume-draft').count(),0);
  await page.goto(new URL(path,base).href);await page.locator('#resume-draft').waitFor();
  assert.ok(!(await page.locator('.draft-tools').innerText()).includes(trial));
  await go('#resume-draft');assert.equal(await page.locator('[name=message]').inputValue(),trial);
  await go('#clear-draft');assert.equal(await stored(),null);assert.equal(await page.locator('[name=message]').inputValue(),trial);
  await go('#custom .primary');
  await page.locator('#play').waitFor();assert.match(await page.locator('h1').innerText(),/Vale al rescate de Nico/);
  assert.equal(await page.locator('.review-summary details').last().locator('p').textContent(),trial);
  await page.reload();assert.equal(await page.locator('#resume-draft').count(),0);
  await page.evaluate(([k,v])=>sessionStorage.setItem(k,JSON.stringify({...v,at:Date.now()-13*3600000})),[key,snapshot]);
  await page.reload();assert.equal(await page.locator('#resume-draft').count(),0);assert.equal(await stored(),null);
  await page.evaluate(k=>sessionStorage.setItem(k,'{"schema":1}'),key);
  await page.reload();assert.equal(await page.locator('#resume-draft').count(),0);
  await go('#create');
  await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('blocked','SecurityError')}});
  await fill('to','Sigue aquí');await go('#save-draft');
  assert.match(await page.locator('#draft-status').innerText(),/No se pudo guardar/);
  assert.equal(await page.locator('[name=to]').inputValue(),'Sigue aquí');
  assert.ok(api.every(x=>/\/(config|status|gift)$/.test(x)));assert.deepEqual(errors,[]);
  console.log('PASS '+width+'px: opt-in, refresh, exact snapshot, protected route separation, removal, expiry, invalid, denied storage, review; no orders');
  await context.close();
 }
}finally{await browser.close()}
