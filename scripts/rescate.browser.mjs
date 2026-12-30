import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(new URL('../experiencias/package.json',import.meta.url))('playwright');
const browser=await chromium.launch({executablePath:process.env.DANTAGLE_CHROMIUM});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
const slug='videojuego-personalizado-para-parejas',base=(process.env.DANTAGLE_TEST_URL||'http://127.0.0.1:48937/')+slug+'/';
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(4500);
let order, pending=false, reads=0;
await page.route('**/api/checkout/v1/**',async r=>{
 const path=new URL(r.request().url()).pathname.split('/').pop();
 const values={config:{product:slug,mode:'sandbox',enabled:true,currency:'CLP',amount:9990,delivery:'experience'},status:{status:'not_found'},session:{ok:true},orders:{status:'creating'}};
 if(path==='status'&&pending){
  reads++;
  values.status=reads===1?{status:'pending'}:{status:'paid',url:base+'#regalo='+'b'.repeat(64)};
 }
 if(path==='gift')values.gift={product:slug,gift:order.gift};
 if(path==='orders')order=r.request().postDataJSON();
 await r.fulfill({json:values[path]});
});
try{
 await page.goto(base);await page.waitForSelector('#cover');
 const layout=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await layout();
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
 await page.tap('#create');await layout();await page.fill('[name=to]','Paz');await page.fill('[name=from]','Sol');
 await page.tap('#custom .primary');await page.tap('[data-option=style][data-value="2"]');await page.tap('#custom .primary');await page.tap('#custom .primary');
 for(const name of ['a','b'])await page.fill('[name='+name+']','Historia '+name);
 await page.tap('#custom .primary');await page.fill('[name=message]','Historia message');await page.tap('#custom .primary');await layout();
 await page.tap('#play');await page.tap('#begin');
 // Advance the actual game loop with a deterministic frame clock and keyboard input.
 const legs=[[205,405,610,812,1000],[165,357,548,761,958,1144],[170,376,576,782,979,1180,1377]];
 for(let i=0;i<3;i++){
  if(i)await page.tap('#next');
  await page.waitForSelector('.play');
  if(i===0)await page.tap('#assist');
  await layout();
  await page.evaluate(async edges=>{
   const saved=window.requestAnimationFrame;
   let frame;
   window.requestAnimationFrame=fn=>{frame=fn};
   await new Promise(resolve=>saved(resolve));
   const press=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
   let t=performance.now()+17;
   frame(t);
   press('ArrowRight',true);
   for(let j=0;j<1500&&document.querySelector('.play');j++){
    
    t+=1000/60;frame(t);
   }
   press('ArrowRight',false);window.requestAnimationFrame=saved;
  },legs[i]);
  assert.equal(await page.innerText('.story'),'Historia '+['a','b','message'][i]);
 }
 await page.tap('#next');await page.fill('#email','test@example.com');await page.check('#consent');
 await page.tap('#pay button');await page.waitForSelector('#recover-form');
 assert.equal(order.product,slug);assert.equal(order.gift.hero.style,2);assert.equal(order.gift.message,'Historia message');
 pending=true;
 await page.goto(base+'#pago');
 await page.reload();
 await page.waitForSelector('#link',{timeout:11000});
 assert.ok(reads>=2);
 const link=await page.inputValue('#link');
 await page.goto(link);await page.waitForSelector('#begin');
 assert.match(await page.innerText('h1'),/Paz/);
 await page.tap('#begin');await layout();
 assert.deepEqual(errors,[]);console.log('PASS editor, three playable levels, private final, simulated checkout');
} finally {await browser.close()}
