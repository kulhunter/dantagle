import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const require = createRequire(new URL('../experiencias/package.json', import.meta.url));
const { chromium, devices } = require(process.env.PREVISITA_PLAYWRIGHT_MODULE || 'playwright');
const staticFiles = new Map([
  ['', ['index.html', 'text/html']],
  ['app.js', ['app.js', 'text/javascript']],
  ['style.css', ['style.css', 'text/css']],
  ['instalacion-estandar/', ['instalacion-estandar/index.html', 'text/html']],
  ['instalacion-estandar/guia.css', ['instalacion-estandar/guia.css', 'text/css']],
]);
const path = '/previsita-aire-acondicionado/';
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const name = pathname.startsWith(path) && pathname.slice(path.length);
  const file = staticFiles.get(name);
  if (!file) return res.writeHead(404).end();
  const content = await readFile(new URL(file[0], import.meta.url));
  res.writeHead(200, { 'Content-Type': file[1] + '; charset=utf-8' }).end(content);
});
const remote = process.env.SITE_ORIGIN;
if (!remote) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = remote ? new URL(remote).origin : 'http://127.0.0.1:' + server.address().port;
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const device of ['Desktop','iPhone 13','iPhone SE']){
  const context=await browser.newContext({...(device==='Desktop'?{viewport:{width:1280,height:800}}:devices[device]),acceptDownloads:true});
  const requests=[],errors=[],page=await context.newPage();
  page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/previsita-aire-acondicionado/');
  const next=()=>page.locator('#guidance').textContent();
  assert.match(await next(),/Puedes partir por mensaje.*recorrido.*acceso.*alimentación/);
  await page.selectOption('#acceso','Fachada, techo u otro acceso elevado');
  assert.match(await next(),/visita antes.*acceso exterior elevado/);
  await page.selectOption('#distancia','Más de 10 m aprox.');
  assert.match(await next(),/recorrido largo declarado y acceso exterior elevado/);
  await page.selectOption('#visita','Quiero saber si la visita tiene costo');
  assert.match(await next(),/cuánto cuesta antes de coordinar/);
  await page.selectOption('#electricidad','No identifico un punto eléctrico cerca');
  assert.match(await next(),/punto eléctrico por revisar/);
  await page.selectOption('#visita','Ya tengo una visita coordinada');
  assert.match(await next(),/^Si ya tienes visita, envía la ficha antes/);
  await page.fill('#comuna','Macul');
  assert.doesNotMatch(await page.locator('#preview').inputValue(),/Conviene|Motivos:|Si ya tienes visita/);
  const [file]=await Promise.all([page.waitForEvent('download'),page.click('#download')]);assert.equal(file.suggestedFilename(),'ficha-previsita-aire-acondicionado.txt');
  await page.click('#clear');
  assert.match(await next(),/Puedes partir por mensaje/);
  await page.selectOption('#acceso','A nivel de piso');await page.selectOption('#distancia','Hasta 3 m aprox.');await page.selectOption('#electricidad','El técnico ya revisó ese punto');
  assert.match(await next(),/cotización preliminar por mensaje/);
  await page.selectOption('#visita','Sí, quiero coordinar una visita');assert.match(await next(),/Comparte la ficha para coordinar/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
  assert.deepEqual(errors,[]);assert.ok(requests.every(url=>url.startsWith(base+'/')));
  console.log(device+': 6 escenarios, descarga, limpieza, sin desborde, red externa ni almacenamiento.');
  await context.close();
 }
 for(const settings of [{viewport:{width:1280,height:800}},devices['iPhone SE']]){
   const context=await browser.newContext({...settings,javaScriptEnabled:false});
   const page=await context.newPage();
   const requests=[];
   page.on('request',r=>requests.push(r.url()));
   assert.equal((await page.goto(base+path)).status(),200);
   await page.getByRole('link',{name:/Qué incluye una instalación estándar/}).click();
   assert.equal(new URL(page.url()).pathname,path+'instalacion-estandar/');
   assert.match(await page.locator('h1').textContent(),/instalación estándar de aire acondicionado/);
   assert.equal(await page.locator('.comparacion li').count(),6);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await page.getByRole('link',{name:'Armar mi ficha para el técnico'}).click();
   assert.equal(new URL(page.url()).pathname,path);
   assert.ok(requests.every(url=>url.startsWith(base+'/')));
   await context.close();
 }
 console.log('Guía sin JavaScript: navegación de ida y vuelta, seis puntos y sin desborde en escritorio e iPhone SE.');
}finally{await browser?.close();if (!remote) await new Promise(resolve=>server.close(resolve))}
