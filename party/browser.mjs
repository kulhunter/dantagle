// Browser integration smoke test (run against a full repository with Playwright + Chromium).
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {PRODUCTS,examples,quiz,bingoBoards,hunt} from './model.mjs';
const {chromium}=createRequire(new URL('../experiencias/package.json',import.meta.url))('playwright');
const browser=await chromium.launch({executablePath:process.env.DANTAGLE_CHROMIUM});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,acceptDownloads:true});
const base=process.env.DANTAGLE_TEST_URL||'http://127.0.0.1:48937/';
const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.setDefaultTimeout(5500);let product='',enabled=false,gift=null,order=null,checks=0;
await page.route('**/api/checkout/v1/**',async route=>{
 const method=new URL(route.request().url()).pathname.split('/').pop();
 const values={config:{product,mode:'sandbox',enabled,currency:'CLP',amount:PRODUCTS[product].price,delivery:'experience+pdf'},status:{status:'not_found'},session:{ok:true},orders:{status:'pending',orderId:'mock',recoveryCode:'c'.repeat(64),checkoutUrl:'https://sandbox.flow.cl/app/web/pay.php?token=simulated'},gift:{product,gift}};
 if(method==='orders')order=route.request().postDataJSON();
 if(method==='status')checks++;
 await route.fulfill({json:values[method]||{}});
});
const layout=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile overflow');
const click=async q=>page.locator(q).click(),content=async q=>page.locator(q).innerText();
async function demo(p){product=p;await page.goto(base+p+'/');await click('#demo');await layout()}
async function download(){let d=page.waitForEvent('download');await click('#pdf');assert.match((await d).suggestedFilename(),/\.pdf$/)}
try{
 await demo('cumplequiz');await page.fill('#participant input','Paz');await click('#participant .primary');
 for(const q of quiz(examples.cumplequiz)){await click('[data-choice="'+q.answer+'"]');await click('#continue')}
 assert.match(await content('.big-score'),/10/);await layout();await download();
 await demo('bingoboda');await click('#host');await click('#draw');
 assert.match(await content('.result-box .eyebrow'),/1 DE 40/);await click('#menu');await click('#guest');
 for(const n of bingoBoards(examples.bingoboda)[0].slice(0,5))await click('[data-mark="'+n+'"]');
 assert.match(await content('.answer-feedback'),/BINGO/);await layout();await download();
 await demo('evento');await page.fill('[name=guest]','Paz');await click('#rsvp .primary');
 assert.match(await content('#rsvp-result'),/Aún no se ha enviado/);assert.equal(await page.locator('#rsvp-copy').count(),1);await download();
 await demo('tesoro');await click('#digital');
 for(const c of hunt(examples.tesoro).clues)await click('[data-choice="'+c.choices.indexOf(c.place)+'"]');
 assert.match(await content('.result-box h2'),/Encontraron el tesoro/);await layout();await download();
 // All four personalizers, checkout disabled, then simulated order and published gift.
 for(const [p,model] of Object.entries(PRODUCTS)){product=p;enabled=false;
  await page.goto(base+p+'/');await click('#create');
  for(const group of model.fields){for(const f of group){const selector='[name='+f.name+']';if(f.opts)await page.selectOption(selector,examples[p][f.name]);else await page.fill(selector,examples[p][f.name]||'')}await click('#custom .primary')}
  await page.waitForSelector('#buy');await click('#preview');await page.waitForSelector('#buy');await layout();await click('#buy');await page.waitForSelector('#again');assert.match(await content('main'),/todavía no está habilitada/);
  await click('#again');enabled=true;await click('#buy');await page.waitForSelector('#pay');await page.fill('#email','test@example.com');await page.check('#consent');await click('#pay .primary');await page.waitForSelector('#receipt');assert.equal(order.product,p);assert.equal(order.expectedAmount,model.price);assert.deepEqual(order.gift,examples[p]);
  gift=order.gift;await page.goto(base+p+'/#regalo='+'b'.repeat(64));await page.waitForSelector('#pdf');await layout();
 }
 assert.deepEqual(errors,[]);assert(checks>=4);console.log('PASS: four examples, complete player loops, sample PDFs, personalizers, safe disabled checkout and simulated order + gift.');
}finally{await browser.close()}
