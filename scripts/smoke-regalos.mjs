import assert from 'node:assert/strict';
import catalog from '../workers/regalos-shop/catalog.mjs';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_REGALOS?pathToFileURL(process.env.PLAYWRIGHT_REGALOS).href:new URL('../experiencias/node_modules/playwright/index.mjs',import.meta.url).href);
const root=new URL(process.env.REGALOS_URL||'http://127.0.0.1:8754').origin;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_REGALOS,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const faults=[];page.on('pageerror',e=>faults.push(e.message));
 let checkoutHits=0;await page.route('**/api/regalos/v1/config',r=>{checkoutHits++;return r.fulfill({json:{checkoutEnabled:true,mode:'production'}});});
 await page.goto(root+'/regalos/');
 assert.deepEqual(await page.locator('[data-offer]').evaluateAll(cards=>cards.map(x=>x.dataset.offer)),["rompehielo", "rescate", "escape", "expediente", "cuento", "tablero", "citas", "mascotas", "diario", "museo", "anuario", "karaoke", "premios", "cumplequiz", "bingoboda", "evento", "tesoro"]);
 for(const [href,price] of [['/rompehielo/#crear','$9.990'],['/parejas/','$9.990'],['/escape/','$14.990'],['/expediente/','$14.990'],['/cuento/','$12.990'],['/tablero/','$14.990'],['/citas/','$9.990']]){
   const card=page.locator('[data-offer]').filter({has:page.locator('a[href="'+href+'"]')});
   assert.equal(await card.count(),1);
   assert.equal(await card.locator('.dts-price strong').textContent(),price);
 }
 for(const slug of ['senal-0000','mesa-de-redaccion','cierre-de-pedidos','cruce-de-marea','puestos-de-mesa']){
   assert.equal(await page.locator('a[href="/regalos/'+slug+'/"]').count(),0);
   assert.equal((await page.request.get(root+'/regalos/'+slug+'/')).status(),200);
 }
 assert.equal(await page.locator('.g-card').count(),0);
 for(const slug of Object.keys(catalog)){
   assert.equal((await page.goto(root+'/regalos/'+slug+'/')).status(),200,slug);
   assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,follow',slug);
   assert.equal(await page.locator('.g-price').count(),0);
   assert.equal(await page.locator('#comprar-form').isVisible(),false);
 }
 await page.getByRole('button',{name:'Abrir demo'}).click();
 await page.locator('#demo-app :is(button,input,select,textarea,summary)').first().waitFor();
 assert.equal(checkoutHits,0);
 assert.deepEqual(faults,[]);
 console.log('40 archived public previews remain accessible without active pricing or checkout; the storefront only features active paid gifts.');
}finally{await browser.close();}
