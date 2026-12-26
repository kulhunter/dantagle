const assert=require('node:assert/strict');
const { chromium,devices }=require('node:module').createRequire(require('node:path').resolve(__dirname,'..','experiencias','package.json'))(process.env.DAN_PLAYWRIGHT || 'playwright');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.DAN_CHROMIUM,args:['--no-sandbox']});
try {
const origin=new URL(process.env.DAN_TEST_URL || 'http://127.0.0.1:8911/').origin;
for(const mobile of [false,true]){
const page=await browser.newPage(mobile?devices['iPhone 11']:{viewport:{width:1280,height:900}});
const errors=[],out=[];
page.on('pageerror', e=>errors.push(e.message));
page.on('request',r=>{if(r.method()!=='GET'||new URL(r.url()).origin!==origin)out.push(r.url());});
await page.addInitScript(()=>{window.__copies=[];window.__reads=0;window.__prints=0;window.print=()=>window.__prints++;Object.defineProperty(navigator,'clipboard',{value:{readText:()=>window.__reads++,writeText:async v=>window.__copies.push(v)}});});
await page.goto(origin+'/previsita-aire-acondicionado/');
await page.locator('#example').click();
const fixture=await page.locator('#preview').inputValue();
await page.goto(origin+'/cotizaciones/');
await page.locator('#previsit-import summary').click();
const paste=page.locator('#previsit-text'), apply=page.locator('#apply-previsit'), status=page.locator('#previsit-status');
const val=name=>page.locator('[name='+name+']').inputValue();
const fill=(n,v)=>page.locator('[name='+n+']').fill(v);
await fill('location','Ya registrado');
await paste.fill('Comuna: Macul\nEquipo: $190.000\nRUT: 12.123.123-1');await apply.click();
assert.match(await status.innerText(),/No reconocimos/);
assert.equal(await val('equipment'),'');
await paste.fill(fixture.replace('Split mural, 12.000 BTU','+569 9876 5432'));
await apply.click();
assert.equal(await val('equipment'),'Ya tengo el equipo');
assert.doesNotMatch(await page.locator('#doc-scope').innerText(),/9876/);
await fill('equipment','');
await paste.fill(fixture.replace(/\n/g,'\r\n'));await apply.click();
assert.equal(await val('location'),'Ya registrado');
assert.equal(await val('equipment'),'Split mural, 12.000 BTU');
assert.equal(await val('access'),'Desde un balcón o terraza');
assert.equal(await val('included'),'');
assert.equal(await val('contact'),'');
assert.equal(await paste.inputValue(),'');
assert.match(await status.innerText(),/Importé: equipo/);assert.match(await status.innerText(),/Conservé.*ubicación/);
await fill('location','');await paste.fill(fixture);await apply.click();
assert.equal(await val('location'),'Macul');
assert.match(await page.locator('#doc-scope').innerText(),/Macul/);
await paste.evaluate((el, oversized) => { el.value = oversized; }, fixture + 'X'.repeat(1900));await apply.click();
assert.match(await status.innerText(),/No reconocimos/);
assert.equal(await page.evaluate(()=>window.__reads),0);
await page.on('dialog',d=>d.accept());
await page.locator('#example').click();
assert.match(await page.locator('#doc-total').innerText(),/156\.574/);
await page.locator('#copy').click();await page.waitForFunction(()=>window.__copies.length===1);
await page.locator('#quote button[type=submit]').click();assert.equal(await page.evaluate(()=>window.__prints),1);
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
assert.deepEqual(errors,[]);assert.deepEqual(out,[]);
console.log('PASS',mobile?'iPhone 11 emulado':'Chromium desktop','ficha real, inválida, excesiva, teléfono, sin overwrite, PDF/copiar, sin lectura/no red');
await page.close();
}
}finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
