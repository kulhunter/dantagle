import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve,sep,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require=createRequire(new URL('../../experiencias/package.json',import.meta.url));
const { chromium,devices }=require(process.env.DAN_PLAYWRIGHT || 'playwright');
const root=resolve(fileURLToPath(new URL('../../',import.meta.url)));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg','.xml':'application/xml'};
const remote=process.env.SITE_ORIGIN;
const server=createServer(async(req,res)=>{
 try {
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(remote){
    const u=new URL(pathname,remote);
    if(req.url.includes('medir=1'))u.searchParams.set('medir','1');
    if(process.env.DAN_VERIFY)u.searchParams.set('verificacion',process.env.DAN_VERIFY);
    const r=await fetch(u,{redirect:'error'});
    return res.writeHead(r.status,{'Content-Type':r.headers.get('content-type')||'text/plain'}).end(Buffer.from(await r.arrayBuffer()));
  }
  const name=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
  if(!name.startsWith(root+sep)||!types[extname(name)])return res.writeHead(404).end();
  const b=await readFile(name);
  return res.writeHead(200,{'Content-Type':types[extname(name)]}).end(b);
 }catch{return res.writeHead(404).end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+server.address().port, path='/aventura/crear/';
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const [name,args] of [['desktop',{viewport:{width:1290,height:850}}],['iPhone 11',devices['iPhone 11']],['320 px',{...devices['iPhone SE'],viewport:{width:320,height:568}}]]){
  const c=await browser.newContext({...args,acceptDownloads:true,reducedMotion:'reduce'}),p=await c.newPage();
  const errors=[],network=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith(origin+'/')) {if(!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))network.push(r.url());}});
  const click=(label)=>p.locator('#journey').getByRole('button',{name:label,exact:true}).click();
  const noOverflow=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  const readCount=async()=>await p.evaluate(()=>JSON.parse(localStorage.getItem('dt-aventura-piloto-v1')));
  await p.goto(origin+path+'?medir=1');
  assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://dantagle.cl'+path);
  assert.equal(await p.locator('#journey').isVisible(),false);await noOverflow();
  if(process.env.DAN_SCREENSHOTS&&name!=='320 px')await p.screenshot({path:'/tmp/dt-arcade-landing-'+name.replaceAll(' ','')+'.jpg'});
  await p.locator('#try-demo').click();
  await click('Comenzar el viaje');
  await p.locator('[data-station="2"]').click();assert.match(await p.locator('.game-status').innerText(),/Tu avance se conserva/);
  for(let i=0;i<3;i++)await p.locator('[data-station="'+i+'"]').click();
  await click('Entrar a la cabina de radio');
  for(const [i,answer] of ['Una caminata','De los pueblos','Perdernos'].entries()){
    if(i===0){await click('Una siesta');assert.match(await p.locator('.game-status').innerText(),/Prueba otra/);}
    await click(answer);await click(i<2?'Siguiente frecuencia':'Cerrar la prueba de radio');
  }
  await click('Abrir el cielo de bolsillo');
  const pick=async(i)=>p.locator('.game-deck button').nth(i).click();
  await pick(0);await pick(1);await click('Volver a tapar las cartas');
  for(const [a,b] of [[0,4],[1,3],[2,5]]){await pick(a);await pick(b);}
  await click('Ir al último andén');await click('Abrir mi carta');
  assert.match(await p.locator('.game-letter').innerText(),/Para Sofi/);
  if(process.env.DAN_SCREENSHOTS&&name!=='320 px')await p.screenshot({path:'/tmp/dt-arcade-game-'+name.replaceAll(' ','')+'.jpg'});
  await click('No');await click('Cerrar el viaje');
  assert.match(await p.locator('#journey h2').innerText(),/hazla tuya/);
  const demoCounts=await readCount();
  for(let i=1;i<=4;i++)assert.equal(demoCounts['stage_completed_'+i],1);
  assert.equal(demoCounts.game_finished,1);
  assert.equal(await p.evaluate(()=>localStorage.getItem('dt.aventura.creator.v1')),null);

  await click('Crear mi aventura');
  await click('Continuar');assert.match(await p.locator('.stepper .active').innerText(),/Personas/);
  await p.getByLabel('Tu nombre',{exact:false}).fill('Mara QA');await p.getByLabel('Su nombre',{exact:false}).fill('Teo QA');await p.getByLabel('Ocasión').selectOption({label:'Aniversario'});
  await click('Continuar');await noOverflow();
  const outfit=p.getByLabel('Ropa').first();await outfit.selectOption({label:'Lila'});
  assert.equal(await p.locator('.avatar-preview').first().getAttribute('data-color'),'2');
  await click('Continuar');
  const memory=p.getByLabel('Título',{exact:true}).first();await memory.fill('Noche QA');await noOverflow();
  const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aKZsAAAAASUVORK5CYII=','base64');
  await p.getByLabel('Foto opcional').first().setInputFiles({name:'recuerdo.png',mimeType:'image/png',buffer:pixel});
  await p.getByAltText('Foto del recuerdo 1').waitFor();
  await click('Guardar en este dispositivo');
  await p.reload();await p.locator('#start-creator').click();await click('Retomar borrador');
  assert.equal(await p.getByLabel('Título',{exact:true}).first().inputValue(),'Noche QA');
  await p.getByAltText('Foto del recuerdo 1').waitFor();
  await click('Continuar');
  const wrong=p.getByLabel('Otra opción 1').first();const previous=await wrong.inputValue();
  await wrong.fill(await p.getByLabel('Respuesta correcta').first().inputValue());await click('Continuar');
  assert.match(await p.locator('[data-editor-status]').innerText(),/tres opciones distintas/);
  await wrong.fill(previous);await click('Continuar');
  await p.getByLabel('Carta final').fill('Una historia propia de QA.');await click('Jugar vista previa');
  assert.match(await p.locator('.game-intro h1').innerText(),/Teo QA y Mara QA/);
  assert.equal(await p.locator('.game-avatar').nth(1).evaluate(e=>e.style.getPropertyValue('--avatar-color')),'#b5a0f2');
  await click('Comenzar el viaje');await p.locator('[data-station="0"]').click();
  assert.match(await p.locator('.game-memory').innerText(),/Noche QA/);
  await click('Envío y activación');assert.match(await p.locator('#journey .notice').first().innerText(),/pago aún no están habilitados/);
  const [backup]=await Promise.all([p.waitForEvent('download'),click('Descargar borrador')]);
  const back=JSON.parse(await readFile(await backup.path(),'utf8'));
  assert.equal(back.data.to,'Teo QA');assert.equal(back.data.letter,'Una historia propia de QA.');
  assert.match(back.data.memories[0].photo,/^data:image\/jpeg;base64,/);
  const counts=await readCount();
  for(let i=1;i<=5;i++)assert.equal(counts['step_completed_'+i],1);
  assert.equal(counts.preview_started,1);assert.equal(counts.activation_viewed,1);
  assert.doesNotMatch(JSON.stringify(counts),/Mara|Teo|Noche|data:/);
  await noOverflow();assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  await c.close();console.log(name+': PASS storefront, 4 demo stages, personalized preview, validation, private photo, draft resume, activation, scoped metrics, no external requests');
 }
 const c=await browser.newContext({javaScriptEnabled:false,viewport:{width:360,height:700}});const p=await c.newPage();
 assert.equal((await p.goto(origin+'/productos/')).status(),200);
 const demo=p.getByRole('link',{name:'Jugar la demo',exact:true});
 await demo.waitFor();
 assert.equal(await demo.getAttribute('href'),path+'?demo=1');
 await p.getByRole('link',{name:'Crear mi aventura',exact:true}).click();
 assert.equal(new URL(p.url()).pathname,path);await p.locator('#product-faq').waitFor();await c.close();
}finally{await browser?.close();await new Promise(done=>server.close(done));}
