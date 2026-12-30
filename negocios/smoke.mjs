import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {BUSINESS} from './model.mjs';
import {MEMORIES} from '../memorias/model.mjs';
import {PRICE,DOSSIER_PRICE} from '../escape/model.mjs';
const {chromium}=createRequire(new URL('../experiencias/package.json',import.meta.url))('playwright');
const browser=await chromium.launch({executablePath:process.env.DANTAGLE_CHROMIUM});
const base=process.env.DANTAGLE_TEST_URL||'http://127.0.0.1:48937/';
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,acceptDownloads:true});
const products={...BUSINESS,...MEMORIES,escape:{price:PRICE},expediente:{price:DOSSIER_PRICE}};
try{
 for(const [product,info] of Object.entries(products)){
  const errors=[];const onError=e=>errors.push(e.message);page.on('pageerror',onError);
  await page.route('**/api/checkout/v1/**',r=>r.fulfill({json:{product,amount:info.price,enabled:true,mode:'sandbox',currency:'CLP',delivery:'experience+pdf'}}));
  await page.goto(base+product+'/');await page.locator('#demo').click();
  await page.locator('#pdf').waitFor();
  const d=page.waitForEvent('download',{timeout:15000});await page.locator('#pdf').click();assert.match((await d).suggestedFilename(),/\.pdf$/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),product+' overflow');
  assert.deepEqual(errors,[],product);page.off('pageerror',onError);await page.unroute('**/api/checkout/v1/**');
  console.log('PASS '+product+' demo, download, mobile layout');
 }
}finally{await browser.close()}
