import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(new URL('../experiencias/package.json',import.meta.url))(process.env.DANTAGLE_PLAYWRIGHT||'playwright');
const base=new URL(process.env.DANTAGLE_TEST_URL||'http://127.0.0.1:48937/');
const product='videojuego-personalizado-para-parejas',mem=['La primera micro','Dos paraguas'],letter='Sigamos inventando caminos juntos.';
const avatar={skin:1,hair:0,style:3,coat:1,crown:false},gift={version:1,from:'Sol',to:'Paz',hero:avatar,love:{...avatar,coat:3},memories:mem,message:letter};
const routes=[[[24,1,1],[84,1,0],[12,1,1],[84,1,0],[36,1,1],[84,1,0],[12,1,1],[84,1,0],[48,1,0],[48,1,1],[60,0,0],[36,1,1],[84,1,0],[36,1,1],[84,1,0],[24,1,1],[84,1,0],[12,1,0],[84,1,0],[120,1,0]],[[12,1,1],[84,1,0],[24,1,1],[84,1,0],[24,1,1],[84,1,0],[36,1,1],[84,1,0],[36,0,1],[84,1,0],[60,1,0],[36,1,1],[60,1,0],[24,-1,1],[84,1,0],[36,1,1],[84,1,0],[36,1,1],[84,1,0],[12,0,1],[84,1,0],[120,1,0]],[[12,1,1],[84,1,0],[12,1,1],[84,1,0],[24,1,0],[60,1,1],[48,1,0],[35,1,0],[130,0,0],[48,1,0],[60,0,0],[84,1,0],[48,1,0],[24,0,1],[84,1,0],[12,1,1],[84,1,0],[56,1,0],[130,0,0],[48,1,0],[60,1,1],[24,0,0],[48,1,0],[60,0,0],[60,1,1],[48,1,0],[36,1,1],[84,1,0],[120,1,0]]];
const browser=await chromium.launch({executablePath:process.env.DANTAGLE_CHROMIUM,args:['--no-sandbox']});
try {
 for(const [width,touch,path] of [[1280,false,'parejas/'],[390,true,product+'/#regalo='+'b'.repeat(64)]]){
  const context=await browser.newContext({viewport:{width,height:touch?844:850},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
  const page=await context.newPage();page.setDefaultTimeout(5000);const faults=[],api=[];
  page.on('pageerror',e=>faults.push(e.message));
  await context.route('**/*',r=>{
   const p=new URL(r.request().url());
   if(p.origin!==base.origin)return r.abort();
   if(!p.pathname.startsWith('/api/'))return r.continue();
   const key=p.pathname.split('/').pop();api.push(key);
   if(key==='gift')return r.fulfill({json:{product,gift}});
   if(key==='config')return r.fulfill({json:{enabled:false}});
   return r.abort();
  });
  await page.addInitScript(()=>{
   let next=0,id=0,t=300;const frames=new Map();
   const nativeFrame=window.requestAnimationFrame.bind(window),nativeCancel=window.cancelAnimationFrame.bind(window);
   // Leave Playwright's and the page's own layout frames alone. Clock only the game.
   window.requestAnimationFrame=fn=>{if(!/\/game\.js\?/.test(new Error().stack||''))return nativeFrame(fn);frames.set(--id,fn);return id};
   window.cancelAnimationFrame=id=>id<0?frames.delete(id):nativeCancel(id);
   window.advanceGame=n=>{for(let j=0;j<n;j++){t+=1000/120;const callbacks=[...frames.values()];frames.clear();for(const fn of callbacks)fn(t);next++}return next};
  });
  const button=id=>page.locator('#'+id),doClick=id=>touch?button(id).tap():button(id).click();
  const next=n=>page.evaluate(n=>window.advanceGame(n),n);
  const layout=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
  await page.goto(new URL(path,base).href);
  if(!touch){
   assert.equal(new URL(page.url()).pathname,'/parejas/');
   await doClick('create');
   await page.locator('[name=to]').fill(gift.to);await page.locator('[name=from]').fill(gift.from);
   for(let i=0;i<3;i++)await page.locator('#custom .primary').click();
   await page.locator('[name=a]').fill(mem[0]);await page.locator('[name=b]').fill(mem[1]);
   await page.locator('#custom .primary').click();await page.locator('[name=message]').fill(letter);
   await page.locator('#custom .primary').click();await doClick('play');
  }else assert.match(await page.locator('h1').textContent(),/Paz/);
  await doClick('begin');
  for(let k=0;k<3;k++){
   if(k)await doClick('next');
   assert.ok(await layout());
   await page.locator('.play canvas').waitFor();
   await next(1);
   assert.match(await page.locator('.playbar small').textContent(),[/ENCUENTRO/,/CONFIANZA/,/HACER EQUIPO/][k]);
   const status=page.locator('#play-status');
   assert.equal(await status.getAttribute('aria-live'),'polite');
   assert.match(await status.textContent(),[/nubes de duda/i,/isla móvil/i,/linternas/i][k]);
   if(touch){
    if(!k){await doClick('assist');assert.equal(await button('assist').getAttribute('aria-pressed'),'true')}
    const c=await context.newCDPSession(page),r=await page.locator('[data-key=right]').boundingBox();
    assert.ok(r);
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});
    await next(2000);
    await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await c.detach();
   }else{
    await page.locator('.play canvas').focus();
    let prev=0;const states=[];
    for(const [n,dir,jump] of routes[k]){
     const key=d=>d===1?'ArrowRight':'ArrowLeft';
     if(prev!==dir){if(prev)await page.keyboard.up(key(prev));if(dir)await page.keyboard.down(key(dir));prev=dir}
     if(jump)await page.keyboard.press('Space');
     await next(n);
     if(k===2&&await status.count())states.push(await status.textContent());
    }
    if(k===2){assert.ok(states.some(t=>t.includes('Suelta la dirección')));assert.ok(states.some(t=>t.includes('Puente encendido')));}
    if(prev)await page.keyboard.up(prev===1?'ArrowRight':'ArrowLeft');
   }
   assert.equal(await page.locator('.letter-card .story').textContent(),[...mem,letter][k]);
  }
  if(touch)assert.equal(await button('next').textContent(),'Jugar otra vez');
  assert.deepEqual(api,touch?['gift']:['config']);
  assert.deepEqual(faults,[]);
  console.log('PASS '+(touch?'390px touch existing-version gift (easy)':'1280px keyboard custom preview (normal)')+' / 3 chapters, exact rewards, no payment');
  await context.close();
 }
}finally{await browser.close()}
