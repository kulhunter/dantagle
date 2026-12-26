import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve,extname,sep } from 'node:path';
import {demo} from './model.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'};
const example=demo('abrelo-cuando');
const server=createServer(async(req,res)=>{
 try{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname.endsWith('/config')){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({enabled:false,delivery:'experience'}))}
 if(u.pathname.endsWith('/gift')){let raw='';for await(const chunk of req)raw+=chunk;const {giftId}=JSON.parse(raw);res.setHeader('Content-Type','application/json');if(giftId!=='a'.repeat(64)){res.statusCode=404;return res.end('{}')}return res.end(JSON.stringify({product:'abrelo-cuando',gift:example}))}
 const p=resolve(root,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
 if(!p.startsWith(root.endsWith(sep)?root:root+sep))throw Error();
 const b=await readFile(p);res.setHeader('Content-Type',mime[extname(p)]||'application/octet-stream');res.end(b);
 }catch{res.statusCode=404;res.end('Not found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
 const staticCtx=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 const staticPage=await staticCtx.newPage();
 for(const [path, title] of [['/aventura/',/videojuego personalizado/i],['/abrelo-cuando/',/cartas.*distancia/i]]){
  await staticPage.goto(base+path);
  assert.match(await staticPage.locator('h1').textContent(),title);
  assert.equal(await staticPage.locator('#product-faq details').count(),3);
  assert.equal(await staticPage.locator('#product-faq').isVisible(),true);
  assert.equal(await staticPage.locator('link[rel=canonical]').getAttribute('href'),'https://dantagle.cl'+path);
  assert.ok(await staticPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'static mobile overflow');
 }
 await staticCtx.close();

 for(const mode of ['desktop','mobile']){
 const ctx=await browser.newContext(mode==='mobile'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1366,height:900}});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const visible=async s=>{await page.locator(s).waitFor({state:'visible',timeout:7000})};
 const layout=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+mode);
 await page.goto(base+'/aventura/');await visible('#create');await layout();assert.equal(await page.locator('#product-faq').isVisible(),true);
 await page.waitForFunction(()=>document.querySelector('#publication-status')?.textContent.includes('todavía')||document.querySelector('#publication-status')?.textContent.includes('aún no'));
 assert.equal(await page.locator('#publication-price').isVisible(),false);
 await page.locator('#demo').click();await visible('canvas');assert.equal(await page.locator('#product-faq').isVisible(),false);await page.locator('#over-next').click();await layout();
 const initial=await page.locator('canvas').evaluate(c=>c.toDataURL());
 if(mode==='mobile'){
 const session=await ctx.newCDPSession(page);const b=await page.locator('[data-key="right"]').boundingBox();await page.locator('[data-key="right"]').scrollIntoViewIfNeeded();const bb=await page.locator('[data-key="right"]').boundingBox();await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:bb.x+bb.width/2,y:bb.y+bb.height/2}]});await page.waitForTimeout(500);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.locator('[data-key="jump"]').tap();
 }else{await page.keyboard.down('ArrowRight');await page.waitForTimeout(500);await page.keyboard.up('ArrowRight');await page.keyboard.press('Space')}
 assert.notEqual(await page.locator('canvas').evaluate(c=>c.toDataURL()),initial);
 await page.locator('#leave').click();await visible('#create');
 await page.goto(base+'/abrelo-cuando/');await visible('#create');await layout();await page.locator('#create').click();
 await page.locator('#f-from').fill('Daniel');await page.locator('#f-to').fill('Persona especial');
 const pendingBackup=page.waitForEvent('download');await page.locator('#backup-draft').click();
 const backup=await pendingBackup;assert.equal(backup.suggestedFilename(),'abrelo-cuando-borrador.json');
 const saved=await readFile(await backup.path());
 await page.locator('#f-to').fill('Nombre de reemplazo');
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('#import-draft').setInputFiles({name:'copia.json',mimeType:'application/json',buffer:saved});
 await page.waitForFunction(()=>document.querySelector('#f-to')?.value==='Persona especial');
 await page.locator('button[type=submit]').click();
 for(let i=0;i<5;i++){await page.locator('#title'+i).fill('Momento '+i);await page.locator('#letter'+i).fill('Mensaje exclusivo '+i)}
 await page.locator('button[type=submit]').click();await page.locator('#f-message').fill('Una dedicatoria única');await page.locator('button[type=submit]').click();
 await visible('.letters-cover');assert.ok((await page.locator('h1').textContent()).includes('Persona especial'));await layout();await page.locator('#open-letters').click();await layout();
 for(let i=0;i<5;i++){await page.locator('[data-letter="'+i+'"]').click();await visible('.letter-paper');assert.equal(await page.locator('.personal').textContent(),'Mensaje exclusivo '+i);await page.locator('#letters').click()}
 assert.equal(await page.locator('.letter-tile.opened').count(),5);await page.locator('#publish').click();await visible('#again');assert.ok((await page.locator('.payment').textContent()).includes('No realizaremos ningún cobro'));
 await page.goto(base+'/abrelo-cuando/#regalo='+'a'.repeat(64));await visible('#open-letters');assert.equal(await page.locator('#product-faq').isVisible(),false);assert.equal(await page.locator('#publish').count(),0);await page.locator('#open-letters').click();await page.locator('[data-letter="0"]').click();assert.equal(await page.locator('.personal').textContent(),example.letters[0].message);
 await page.goto(base+'/abrelo-cuando/#regalo='+'b'.repeat(64));await visible('.payment');await page.waitForFunction(()=>document.querySelector('.payment')?.textContent.includes('no está disponible'));
 assert.deepEqual(errors,[]);console.log(mode+' passed: editor, game controls, five letters, payment gate, share access, responsive layout.');await ctx.close();
 }
}finally{await browser?.close();server.close()}
