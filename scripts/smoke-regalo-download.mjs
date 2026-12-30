import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_REGALOS||'../experiencias/node_modules/playwright/index.mjs');
const base=new URL(process.env.REGALOS_URL||'http://127.0.0.1:8754/');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_REGALOS,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
 const page=await browser.newPage({acceptDownloads:true});
 const receipt='34'.repeat(32), id='DTG-11111111-2222-3333-4444-555555555555';
 const fallback='UEsDBBQAAAAAAAAAIQAMfn/YBAAAAAQAAAALAAAAbXVlc3RyYS50eHR0ZXN0UEsBAhQDFAAAAAAAAAAhAAx+f9gEAAAABAAAAAsAAAAAAAAAAAAAAIABAAAAAG11ZXN0cmEudHh0UEsFBgAAAAABAAEAOQAAAC0AAAAAAA==';
 const zip=process.env.GIFT_ZIP?await readFile(process.env.GIFT_ZIP):Buffer.from(fallback,'base64');
 let paid=false, productCalls=0;
 await page.route('**/api/regalos/v1/**',async r=>{
   const payload=r.request().postDataJSON();
   assert.equal(payload.receipt,receipt);
   const product=r.request().url().endsWith('/product');
   if(product){productCalls++;assert.ok(paid);}
   await r.fulfill({json:product?{slug:'archivo',engine:'download',data:{filename:'Puestos de mesa Taller.zip',zip:zip.toString('base64')}}:
     {status:paid?'paid':'pending',id,slug:'archivo',amount:6490,currency:'CLP',mode:'sandbox'}});
 });
 await page.goto(new URL('regalos/compra/',base).href);
 await page.locator('[name=recibo]').fill(receipt);
 await page.locator('#recuperar button').click();
 await page.getByText(/todavía no está confirmado/).waitFor();
 assert.equal(productCalls,0);
 paid=true;
 await page.locator('#recuperar button').click();
 const button=page.getByRole('button',{name:'Descargar archivo ZIP',exact:true});
 const [download]=await Promise.all([page.waitForEvent('download'),button.click()]);
 assert.equal(download.suggestedFilename(),'Puestos de mesa Taller.zip');
 assert.deepEqual(await readFile(await download.path()),zip);
 assert.equal(productCalls,1);
 console.log('Mock pending blocks delivery; verified receipt downloads exact ZIP bytes.');
}finally{await browser.close();}
