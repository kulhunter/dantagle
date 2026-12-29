function pathForRequire(){return require('node:path').resolve(__dirname,'../../experiencias/package.json')}
const {chromium,devices}=require('node:module').createRequire(pathForRequire())('playwright');const fs=require('fs');const path=require('path');const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');const mime={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.pdf':'application/pdf','.svg':'image/svg+xml'};
(async()=>{const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,args:['--no-sandbox']});
try{for(const opts of [{viewport:{width:1400,height:950}},{...devices['iPhone 11']}]){
 const ctx=await browser.newContext({...opts,acceptDownloads:true});const page=await ctx.newPage();let gift,submitted;const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await page.route('https://dantagle.cl/**',async route=>{
  const u=new URL(route.request().url());if(u.pathname.startsWith('/rompehielo/')){const file=path.resolve(root,u.pathname.slice('/rompehielo/'.length)||'index.html');if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404});return route.fulfill({status:200,contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)})}
  if(u.pathname.endsWith('/config'))return route.fulfill({json:{enabled:true,amount:9990,currency:'CLP',mode:'production',options:{designVersion:1,extension:{cards:54,amount:5000},physical:{enabled:true,amount:20000}}}});
  if(u.pathname.endsWith('/session'))return route.fulfill({json:{ok:true}});
  if(u.pathname.endsWith('/orders')){submitted=route.request().postDataJSON();gift=submitted.gift;return route.fulfill({json:{status:'paid',amount:submitted.expectedAmount,rompehielo:{cards:gift.cards.length,physical:submitted.physical,dispatch:'Preparando impresión'},url:'https://dantagle.cl/rompehielo/#regalo='+'a'.repeat(64),recoveryCode:'b'.repeat(64)}})}
  if(u.pathname.endsWith('/gift'))return route.fulfill({json:{product:'rompehielo',gift}});
  return route.fulfill({status:404});
 });
 await page.goto('https://dantagle.cl/rompehielo/');await page.waitForSelector('#editionOptions button');
 if(process.env.RH_SCREENSHOTS)await page.screenshot({path:'/tmp/rh-store-'+opts.viewport.width+'.png',fullPage:true});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const dl=page.waitForEvent('download');await page.locator('a[download][href$="dan-y-jacque-carta.pdf"]').click();const sample=await dl;assert(sample.suggestedFilename().includes('carta.pdf'));
 await page.locator('.demo-copy a').click();await page.waitForSelector('#gameView:not([hidden])');assert.equal(await page.locator('#gameTitle').textContent(),'Edición Dan y Jacque');
 assert.match(await page.locator('#gameProgress').textContent(),/1 de 54/);await page.locator('#flip').click();assert.match(await page.locator('#gameCard .front-question').textContent(),/Dan/);
 await page.locator('#next').click();assert.match(await page.locator('#gameProgress').textContent(),/2 de 54/);
 await page.locator('#demoCTA').click();await page.waitForSelector('#store:not([hidden])');
 await page.fill('#names','Ana, Nico');assert.equal(await page.locator('#checkoutPanel').isVisible(),false);
 await page.locator('#stepNext').click();assert.match(await page.locator('#stepNumber').textContent(),/Paso 2/);await page.fill('#memory','Viaje al norte');await page.fill('#hobby','Bicicletas');await page.fill('#place','La playa');
 await page.locator('#stepNext').click();await page.fill('#title','Ana y Nico');await page.locator('#patternOptions [data-key="hearts"]').click();await page.locator('#stepNext').click();
 assert.equal(await page.locator('#avatarPeople .avatar-person').count(),2);await page.selectOption('#av-face','heart');await page.locator('#avatarTabs [data-key="hair"]').click();await page.selectOption('#av-hair','bun');await page.locator('#avatarPeople [data-person="1"]').click();await page.selectOption('#av-hair','curly');
 await page.locator('#avatarTabs [data-key="clothes"]').click();await page.selectOption('#av-gesture','coffee');
 await page.locator('#artModes [data-key="icon"]').click();assert((await page.locator('#iconOptions button').count())>30);await page.locator('#artModes [data-key="avatars"]').click();
 await page.locator('#artModes [data-key="photo"]').click();const {PHOTO_TEST}=await import('./photo-fixture.mjs');await page.locator('#photoFile').setInputFiles({name:'sample.jpg',mimeType:'image/jpeg',buffer:Buffer.from(PHOTO_TEST.split(',')[1],'base64')});
 await page.waitForSelector('#photoAdjust:not([hidden])');await page.waitForFunction(()=>document.getElementById('photoStatus').textContent.includes('Foto lista'));
 await page.locator('#stepNext').click();await page.locator('#generate').click();await page.waitForSelector('#previewBack svg image');await page.locator('#editDesign').click();await page.locator('#stepNext').click();await page.locator('#artModes [data-key="avatars"]').click();
 await page.locator('#stepNext').click();assert.match(await page.locator('#stepNumber').textContent(),/Paso 5/);assert.equal(await page.locator('#checkoutPanel').isVisible(),false);
 await page.locator('#generate').click();await page.waitForSelector('#checkoutPanel:not([hidden])');await page.waitForFunction(()=>!document.getElementById('payButton').disabled);
 assert.equal(await page.locator('#previewBack svg').count(),1);
 assert.equal(await page.locator('#totalPrice').textContent(),'$9.990');
 await page.check('#extension');assert.equal(await page.locator('#totalPrice').textContent(),'$14.990');
 await page.check('#physical');assert.equal(await page.locator('#totalPrice').textContent(),'$34.990');
 if(process.env.RH_SCREENSHOTS)await page.screenshot({path:'/tmp/rh-checkout-'+opts.viewport.width+'.png',fullPage:true});
 await page.fill('#recipient','Test');await page.fill('#phone','+56912345678');await page.selectOption('#region','Metropolitana');await page.fill('#commune','Santiago');await page.fill('#address','Example 123');await page.check('#continental');await page.fill('#email','test@example.com');await page.check('#consent');
 await page.locator('#payButton').click();await page.waitForSelector('#orderView:not([hidden])');await page.waitForSelector('#orderAction:not([hidden])');assert.equal(submitted.gift.cards.length,108);assert.equal(submitted.gift.backDesign.avatars[0].hair,"bun");assert.equal(submitted.gift.backDesign.avatars[1].hair,"curly");assert.equal(submitted.gift.backDesign.avatars[1].gesture,"coffee");assert.equal(submitted.expectedAmount,34990);assert.equal(submitted.shipping.continental,true);assert(submitted.gift.cards.some(c=>c.question.includes('Viaje al norte')));assert(submitted.gift.cards.some(c=>c.question.includes('Bicicletas')));
 await page.locator('#orderAction').click();await page.waitForSelector('#gameView:not([hidden])');assert.match(await page.locator('#gameProgress').textContent(),/1 de 108/);await page.selectOption('#paperFormat','oficio');
 const customP=page.waitForEvent('download');await page.locator('#pdf').click();const custom=await customP;assert(custom.suggestedFilename().includes('ana-y-nico-oficio'));const bytes=fs.readFileSync(await custom.path());assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert(bytes.toString('latin1').includes('/Count 24'));
 assert.deepEqual(errors,[]);console.log(opts.viewport.width,'demo, sample, builder, 108, physical, paid access, PDF: passed');
 await ctx.close();
 }}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
