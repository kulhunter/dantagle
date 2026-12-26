import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import worker from '../../workers/dantagle-checkout/index.mjs';

const require=createRequire(new URL('../../experiencias/package.json',import.meta.url));
const {chromium,devices}=require('playwright');
const root=resolve(fileURLToPath(new URL('../../',import.meta.url)));
const app='https://dantagle.cl',api='/api/checkout/v1',product='aventura-jugable';
const code=()=>randomBytes(32).toString('hex');
const sql=new DatabaseSync(':memory:');
const DB={prepare(query){
 const handle=(args)=>({
  async run(){return {meta:{changes:Number(sql.prepare(query).run(...args).changes)}}},
  async first(){return sql.prepare(query).get(...args)||null},
  async all(){return {results:sql.prepare(query).all(...args)}}
 });
 return {bind:(...args)=>handle(args),...handle([])};
}};
const limiter={async limit(){return {success:true}}};
const env={DB,FILES:{},BROWSER:{},WRITE_LIMIT:limiter,READ_LIMIT:limiter,CALLBACK_LIMIT:limiter,
 FLOW_MODE:'sandbox',CHECKOUT_ENABLED:'true',ADVENTURE_V2_ENABLED:'true',FLOW_API_KEY:'fixture-api',FLOW_SECRET_KEY:'fixture-secret',
 DATA_ENCRYPTION_KEY:code(),RATE_LIMIT_KEY:code()};
const realFetch=globalThis.fetch;
let online=true;
const payments=new Map();
const vendorToken='fictional-flow-token';
globalThis.fetch=async (input,init)=>{
 const url=new URL(input);
 if(url.hostname!=='sandbox.flow.cl')throw Error('Unexpected external request during local test');
 if(url.pathname==='/api/payment/create'){
  const p=Object.fromEntries(init.body.entries());
  assert.equal(p.amount,'19900');assert.equal(p.urlConfirmation,app+api+'/confirmation');
  const flowOrder=51+payments.size,token=payments.size?vendorToken+'-'+flowOrder:vendorToken;
  payments.set(token,{commerceOrder:p.commerceOrder,flowOrder,amount:19900,currency:'CLP',status:1});
  return Response.json({flowOrder,token,url:'https://sandbox.flow.cl/app/web/pay.php'});
 }
 assert.equal(url.pathname,'/api/payment/getStatus');
 const row=payments.get(url.searchParams.get('token'));assert.ok(row);
 return Response.json(row);
};
const invoke=(endpoint,body,cookie='',form=false)=>worker.fetch(new Request(app+api+endpoint,{
 method:'POST',
 headers:{Origin:app,Cookie:cookie,'CF-Connecting-IP':'192.0.2.40','Content-Type':form?'application/x-www-form-urlencoded':'application/json'},
 body:form?new URLSearchParams(body):JSON.stringify(body),
}),env);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const seen=[];
const server=createServer(async(req,res)=>{
 try{
   const path=new URL(req.url,'http://localhost').pathname;
   seen.push({method:req.method,url:req.url,cookie:req.headers.cookie||'',referrer:req.headers.referer||''});
   if(path===api+'/config'&&req.method==='GET'){
     const r=await worker.fetch(new Request(app+req.url),env);
     return res.writeHead(r.status,{'Content-Type':r.headers.get('content-type')}).end(await r.text());
   }
   if(path.startsWith(api+'/')&&req.method==='POST'){
     if(!online)return res.writeHead(503).end();
     const parts=[];for await(const p of req)parts.push(p);
     const r=await invoke(path.slice(api.length),JSON.parse(Buffer.concat(parts)),req.headers.cookie||'');
     const headers={'Content-Type':r.headers.get('content-type'),'Cache-Control':r.headers.get('cache-control')};
     if(r.headers.has('set-cookie'))headers['Set-Cookie']=r.headers.get('set-cookie');
     return res.writeHead(r.status,headers).end(Buffer.from(await r.arrayBuffer()));
   }
   const f=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''));
   if(!f.startsWith(root+sep)||!types[extname(f)])return res.writeHead(404).end();
   return res.writeHead(200,{'Content-Type':types[extname(f)]}).end(await readFile(f));
 }catch{return res.writeHead(404).end();}
});
const photo='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAcFBQYFBAcGBgYIBwcICxILCwoKCxYPEA0SGhYbGhkWGRgcICgiHB4mHhgZIzAkJiorLS4tGyIyNTEsNSgsLSz/2wBDAQcICAsJCxULCxUsHRkdLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCz/wAARCAADAAMDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDMooorc/UD/9k=';
const gift={version:2,from:'Mara QA',to:'Teo QA',occasion:'Aniversario',
 avatars:[{color:2,hair:3,skin:1},{color:4,hair:1,skin:2}],
 memories:[{title:'Vista desde el tren',text:'Vimos luces violetas.',photo},{title:'Segunda parada',text:'Caminamos hacia el río.'},{title:'Último café',text:'Entre risas, nos perdimos.'}],
 quiz:[{q:'¿Qué luces vimos?',answer:'Violetas',wrong1:'Verdes',wrong2:'Amarillas'},{q:'¿Hacia dónde?',answer:'El río',wrong1:'La playa',wrong2:'La feria'},{q:'¿Qué nos pasó?',answer:'Nos perdimos',wrong1:'Nos dormimos',wrong2:'Llegamos temprano'}],
 letter:'Para que el próximo tren también nos encuentre juntos.\nMara.',question:'¿Otra vuelta?'};
let browser;
try{
 const session=await invoke('/session',{});
 assert.equal(session.status,200);
 const cookie=session.headers.get('set-cookie').split(';')[0];
 const order=await invoke('/orders',{product,receipt:code(),gift,consent:true,email:'mara@example.com'},cookie);
 assert.equal(order.status,200,'order creation against mock Flow');
 const pending=await order.json();assert.equal(pending.status,'pending');assert.equal(pending.url,undefined);
 const orderRow=sql.prepare('SELECT * FROM checkout_orders_v2 WHERE id=?').get(pending.orderId);
 assert.doesNotMatch(JSON.stringify(orderRow),/luces violetas|Mara QA|data:image/);
 assert.equal((await invoke('/gift',{giftId:code()})).status,404);
 const pendingCopy=await (await invoke('/status',{product,orderId:pending.orderId},cookie)).json();
 assert.equal(pendingCopy.status,'pending');
 payments.get(vendorToken).status=2;
 sql.prepare('UPDATE checkout_orders_v2 SET last_checked=0 WHERE id=?').run(pending.orderId);
 assert.equal((await invoke('/confirmation',{token:vendorToken},'',true)).status,200);
 assert.equal((await invoke('/confirmation',{token:vendorToken},'',true)).status,200);
 const paid=await (await invoke('/status',{product,orderId:pending.orderId},cookie)).json();
 assert.equal(paid.status,'paid');assert.match(paid.url,/^https:\/\/dantagle\.cl\/aventura\/regalo\/#regalo=[0-9a-f]{64}$/);
 const returnCall=await invoke('/return',{token:vendorToken},'',true);
 assert.equal(returnCall.headers.get('location'),app+'/aventura/crear/#pago');
 const shared=new URL(paid.url);
 const token=shared.hash.slice(8);
 const response=await invoke('/gift',{giftId:token});
 assert.match(response.headers.get('cache-control'),/no-store/);
 assert.deepEqual((await response.json()).gift,gift);

 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
 const phone=await browser.newContext({...devices['iPhone SE'],viewport:{width:320,height:568}});
 const page=await phone.newPage(),unexpected=[],faults=[];
 page.on('request',r=>{if(!r.url().startsWith(base+'/')&&!/^(data|blob):/.test(r.url()))unexpected.push(r.url());});
 page.on('pageerror',e=>faults.push(e.message));
 await page.goto(base+shared.pathname+shared.hash);
 assert.match(await page.locator('meta[name=robots]').getAttribute('content'),/noindex/);
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 assert.match(await page.locator('.game-intro h1').innerText(),/Teo QA y Mara QA/);
 assert.equal(await page.locator('.game-avatar').last().getAttribute('data-hair'),'3');
 assert.equal(await page.locator('.game-avatar').last().evaluate(e=>e.style.getPropertyValue('--avatar-color')),'#b5a0f2');
 assert.equal(await page.locator('.game-avatar').first().evaluate(e=>e.style.getPropertyValue('--avatar-skin')),'#a97152');
 assert.equal(await page.evaluate(()=>localStorage.length),0);assert.equal((await phone.cookies()).length,0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await click('Comenzar el viaje');
 await page.locator('[data-station="0"]').click();
 assert.match(await page.locator('.game-memory').innerText(),/Vista desde el tren/);
 const image=page.locator('.game-photo');
 assert.equal(await image.getAttribute('src'),photo);
 await image.evaluate(e=>e.decode());
 for(const i of [1,2])await page.locator('[data-station="'+i+'"]').click();
 await click('Entrar a la cabina de radio');
 for(const [i,q] of gift.quiz.entries()){
   await page.getByText(q.q,{exact:true}).waitFor();await click(q.answer);
   await click(i<2?'Siguiente frecuencia':'Cerrar la prueba de radio');
 }
 await click('Abrir el cielo de bolsillo');
 for(const [a,b] of [[0,4],[1,3],[2,5]])for(const i of [a,b])await page.locator('.game-deck button').nth(i).click();
 await click('Ir al último andén');await click('Abrir mi carta');
 assert.equal(await page.locator('.game-letter-body').textContent(),gift.letter);
 await page.getByText(gift.question,{exact:true}).waitFor();
 await click('No');await click('Cerrar el viaje');
 await page.getByRole('heading',{name:'Llegaste al último andén.'}).waitFor();
 assert.ok(seen.every(o=>!o.url.includes(token)&&!o.referrer.includes(token)&&!o.cookie));
 assert.equal(seen.filter(o=>o.method==='POST').length,1,'recipient reply and gameplay cause no extra requests');
 assert.deepEqual(unexpected,[]);assert.deepEqual(faults,[]);
 online=false;
 await click('Volver a jugar');await page.getByRole('heading',{name:'No pudimos abrir tu regalo.'}).waitFor();
 online=true;
 await click('Reintentar');await page.locator('.game-intro h1').waitFor();
 assert.equal((await invoke('/share',{orderId:paid.orderId,action:'revoke'},cookie)).status,200);
 await page.reload();await page.getByRole('heading',{name:'No encontramos esta aventura.'}).waitFor();
 await phone.close();
 const owner=await browser.newContext({viewport:{width:1120,height:800}});
 const buyer=await owner.newPage(), purchaseErrors=[];
 buyer.on('pageerror',e=>purchaseErrors.push(e.message));
 await owner.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 await owner.addInitScript(draft=>localStorage.setItem('dt.aventura.creator.v1',JSON.stringify({v:1,step:4,data:draft})),gift);
 await buyer.goto(base+'/aventura/crear/');
 await buyer.getByRole('button',{name:'Crear mi aventura',exact:true}).click();
 await buyer.getByRole('button',{name:'Retomar borrador',exact:true}).click();
 await buyer.getByRole('button',{name:'Jugar vista previa',exact:true}).click();
 await buyer.getByRole('button',{name:'Envío y activación',exact:true}).click();
 await buyer.getByRole('button',{name:'Consultar pago de prueba',exact:true}).click();
 await buyer.getByLabel('Correo para la compra de prueba').fill('mara@example.com');
 await buyer.getByRole('checkbox').check();
 await buyer.getByRole('button',{name:'Preparar pago de prueba',exact:true}).click();
 await buyer.getByRole('link',{name:'Abrir Flow Sandbox',exact:true}).waitFor();
 assert.equal(payments.size,2);
 const second=vendorToken+'-52';
 assert.equal(new URL(await buyer.getByRole('link',{name:'Abrir Flow Sandbox'}).getAttribute('href')).searchParams.get('token'),second);
 payments.get(second).status=2;
 assert.equal((await invoke('/confirmation',{token:second},'',true)).status,200);
 await buyer.goto(base+'/aventura/crear/#pago');
 await buyer.getByRole('heading',{name:'Tu regalo está listo.'}).waitFor();
 const newShare=await buyer.getByLabel('Enlace del regalo').inputValue();
 assert.match(newShare,/^https:\/\/dantagle\.cl\/aventura\/regalo\/#regalo=[0-9a-f]{64}$/);
 assert.notEqual(newShare,paid.url);
 assert.ok(await buyer.getByRole('link',{name:'Abrir el regalo',exact:true}).isVisible());
 assert.equal((await (await invoke('/gift',{giftId:new URL(newShare).hash.slice(8)})).json()).gift.letter,gift.letter);
 assert.deepEqual(purchaseErrors,[]);
 await owner.close();
 console.log('PASS, real Worker with simulated Flow: creator submits a test order and sees its confirmed share link; gift plays on a clean emulated phone; retry, no leak, and revocation.');
}finally{
 globalThis.fetch=realFetch;
 await browser?.close();
 if(server.listening)await new Promise(done=>server.close(done));
 sql.close();
}
