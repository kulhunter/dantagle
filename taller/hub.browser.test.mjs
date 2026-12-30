import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve,sep,extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium,devices } = createRequire(new URL('../experiencias/package.json',import.meta.url))(process.env.DAN_PLAYWRIGHT || 'playwright');
const root=resolve(fileURLToPath(new URL('../',import.meta.url)));
const remote=process.env.SITE_ORIGIN;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf'};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname;
  const name=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''));
  if(!name.startsWith(root+sep)||!types[extname(name)])return res.writeHead(404).end();
  try{return res.writeHead(200,{'content-type':types[extname(name)]}).end(await readFile(name));}
  catch{return res.writeHead(404).end();}
});
if(!remote)await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin=remote?new URL(remote).origin:'http://127.0.0.1:'+server.address().port;
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const options of [{viewport:{width:1280,height:800},javaScriptEnabled:true},{...devices['iPhone 11'],javaScriptEnabled:false}]){
    const context=await browser.newContext(options);
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    assert.equal((await page.goto(origin+'/productos/')).status(),200);
    const flagship='/productos/el-reloj-de-la-estacion/';
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('h1').innerText(),'Productos digitales');
    assert.deepEqual(await page.locator('[data-offer]').evaluateAll(nodes=>nodes.map(n=>n.dataset.offer)),["norma","rompehielo","rescate","escape","expediente","cuento","tablero","citas","mascotas","diario","museo","anuario","karaoke","premios","cumplequiz","bingoboda","evento","tesoro","carta","catalogo","fidelizacion","portafolio","cv","identidad","acreditacion","ruleta"]);
    for(const [key,price] of [["escape","$14.990"],["expediente","$14.990"],["cuento","$12.990"],["tablero","$14.990"],["citas","$9.990"],["mascotas","$7.990"],["diario","$9.990"],["museo","$12.990"],["anuario","$12.990"],["karaoke","$7.990"],["premios","$9.990"],["cumplequiz","$7.990"],["bingoboda","$9.990"],["evento","$6.990"],["tesoro","$9.990"],["carta","$19.990"],["catalogo","$14.990"],["fidelizacion","$19.990"],["portafolio","$19.990"],["cv","$12.990"],["identidad","$24.990"],["acreditacion","$19.990"],["ruleta","$14.990"]]) {
      const card=page.locator('[data-offer="'+key+'"]');
      assert.equal(await card.locator('a[href="/'+key+'/"]').count(),1);
      assert.equal(await card.locator('.dts-price strong').textContent(),price);
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.equal(await page.locator('main a[href="/rompehielo/#crear"]').count(),1);
    assert.equal(await page.locator('main a[href="'+flagship+'"]').count(),0);
    assert.equal((await page.goto(origin+flagship)).status(),200);
    assert.match(await page.locator('meta[name=robots]').getAttribute('content'),/noindex/);
    const art=page.locator('.art-panel img');
    assert.equal(await art.evaluate(img=>img.complete&&img.naturalWidth>0),true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const response=await context.request.get(origin+flagship+'muestra.pdf');
    assert.equal(response.status(),200);
    assert.match(response.headers()['content-type'],/^application\/pdf/);
    assert.ok((await response.body()).subarray(0,5).equals(Buffer.from('%PDF-')));
    assert.match(await page.locator('.fine').innerText(),/no está a la venta/);
    assert.equal((await page.goto(origin+'/productos/laboratorio/')).status(),200);
    assert.equal(new URL(page.url()).pathname,'/productos/laboratorio/');
    for(const [path,headline,label] of [
      ['/aventura/','Nuestra aventura','Borrador local'],
      ['/abrelo-cuando/','Ábrelo cuando','Borrador local'],
      ['/juego-imprimible/kit-detectives/','Detectives en casa','Kit gratuito']
    ]){
      const card=page.locator('#hub-grid > a[href="'+path+'"]');
      await card.waitFor();
      assert.equal(await card.count(),1);
      assert.equal(await card.locator('h2').textContent(),headline);
      const text=await card.innerText();
      assert.ok(text.includes(label));
      assert.doesNotMatch(text,/\$\s*\d|\bcomprar\b/i);
    }
    if(options.javaScriptEnabled){
      await page.locator('#hub-grid a[href="/micomuna/"]').waitFor();
      assert.equal(await page.locator('#hub-grid a[href="/aventura/"]').count(),1);
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.locator('a[href="/juego-imprimible/kit-detectives/"]').click();
    await page.locator('a[download][href="./detectives-guia.pdf"]').waitFor();
    assert.equal(new URL(page.url()).pathname,'/juego-imprimible/kit-detectives/');
    assert.deepEqual(errors,[]);
    console.log(options.javaScriptEnabled?'Desktop con JS: expediente, muestra y catálogo histórico.':'iPhone 11 emulado sin JS: expediente, muestra y prototipos.');
    await context.close();
  }
}finally{await browser?.close();if(!remote)await new Promise(done=>server.close(done));}
