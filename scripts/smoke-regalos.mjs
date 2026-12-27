import assert from 'node:assert/strict';
import catalog from '../workers/regalos-shop/catalog.mjs';
import { pathToFileURL } from 'node:url';

const {chromium} = await import(process.env.PLAYWRIGHT_REGALOS
  ? pathToFileURL(process.env.PLAYWRIGHT_REGALOS).href
  : new URL('../experiencias/node_modules/playwright/index.mjs',import.meta.url).href);
const origin=new URL(process.env.REGALOS_URL||'http://127.0.0.1:8754').origin;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_REGALOS,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const errors=[];
page.on('pageerror',ex=>errors.push(ex.message));
try{
  await page.goto(origin+'/regalos/');
  assert.equal(await page.locator('.g-card').count(),40);
  const search=page.getByRole('searchbox');
  await search.fill('año nuevo');assert.ok(await page.locator('.g-card:visible').count()>=1);
  await search.fill('zzzzsin-coincidencia');assert.equal(await page.locator('.g-card:visible').count(),0);
  await page.getByRole('button',{name:'Limpiar búsqueda'}).click();
  assert.equal(await page.locator('.g-card:visible').count(),40);
  if(process.env.REGALOS_COVER) await page.screenshot({path:process.env.REGALOS_COVER});
  let tries=0;
  for(const slug of Object.keys(catalog)){
    await page.goto(origin+'/regalos/'+slug+'/');
    assert.equal(await page.locator('h1').count(),1,slug);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://dantagle.cl/regalos/'+slug+'/');
    await page.getByRole('button',{name:'Abrir demo'}).click();
    const app=page.locator('#demo-app');
    await app.locator(':scope :is(button,input,select,textarea,summary)').first().waitFor({state:'attached',timeout:3000});
    assert.ok(!(await app.textContent()).includes('No se pudo'),slug);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),slug+' overflow');
    assert.equal(await page.locator('#comprar-form').isVisible(),false,slug);
    tries++;
  }
  assert.equal(tries,40);
  const slug=Object.keys(catalog).find(k=>catalog[k].engine==='juegos');
  const {data}=await (await fetch(origin+'/regalos/muestras/'+slug+'.json')).json();
  let receipt;
  let receiptsChecks=0;
  const requestRoute=async route=>{
    const body=route.request().method()==='POST'?route.request().postDataJSON():null;
    const type=route.request().url().split('/').at(-1);
    let result;
    if(type==='config')result={checkoutEnabled:true,mode:'production'};
    if(type==='orders'){
      assert.equal(body.slug,slug);assert.equal(body.consent,true);assert.match(body.receipt,/^[a-f0-9]{64}$/);
      receipt=body.receipt;result={id:'mock-id',slug,status:'pending',url:'https://www.flow.cl/checkout?token=mock'};
    }
    if(type==='status'){assert.equal(body.receipt,receipt);receiptsChecks++;result={id:'mock-id',slug,status:receiptsChecks>1?'paid':'pending'};}
    if(type==='product'){assert.equal(body.receipt,receipt);result={slug,engine:'juegos',data};}
    await route.fulfill({json:result});
  };
  await page.route('**/api/regalos/v1/*',requestRoute);
  await page.goto(origin+'/regalos/'+slug+'/');
  await page.locator('#correo-compra').fill('qa@example.test');
  await page.locator('[name=consent]').check();
  await page.getByRole('button',{name:'Generar enlace de pago'}).click();
  const link=page.getByRole('link',{name:'Ir a Flow'});
  await link.waitFor();
  assert.equal(await link.getAttribute('href'),'https://www.flow.cl/checkout?token=mock');
  assert.equal(await page.locator('#codigo-compra').inputValue(),receipt);
  await page.goto(origin+'/regalos/compra/');
  await page.getByText('El pago todavía no está confirmado.',{exact:false}).waitFor();
  assert.equal(await page.locator('#producto-comprado').isVisible(),false);
  await page.getByRole('button',{name:'Consultar compra'}).click();
  await page.getByText('Pago confirmado.',{exact:false}).waitFor();
  await page.locator('#producto-comprado button').first().waitFor();
  const portable=await browser.newPage();
  await portable.route('**/api/regalos/v1/*',requestRoute);
  await portable.goto(origin+'/regalos/compra/');
  await portable.locator('[name=recibo]').fill(receipt);
  await portable.getByRole('button',{name:'Consultar compra'}).click();
  await portable.locator('#producto-comprado button').first().waitFor();
  assert.deepEqual(errors,[]);
  console.log('40 mobile demo landings: ok; search, overflow, disabled default checkout, mock payment, paid delivery and portable recovery: ok');
} finally{await browser.close();}
