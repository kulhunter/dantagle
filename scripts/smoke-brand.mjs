import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../experiencias/package.json', import.meta.url));
const { chromium, devices } = process.env.DANTAGLE_PLAYWRIGHT ? await import(process.env.DANTAGLE_PLAYWRIGHT) : require('playwright');
const origin = process.env.DANTAGLE_TEST_URL ?? 'http://127.0.0.1:8000/';
const browser = await chromium.launch({ executablePath: process.env.DANTAGLE_CHROMIUM,
  args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const routes = ['/', '/casos.html', '/desarrollos.html', '/blog/', '/productos/', '/herramientas/',
  '/blog/como-cobrar-proyecto-freelance.html', '/blog/cotizacion-instalacion-aire-acondicionado.html', '/blog/fotos-para-cotizar-aire-acondicionado.html', '/blog/seo-cambiara-otra-vez.html', '/productos/el-reloj-de-la-estacion/', '/productos/laboratorio/',
  '/cotizaciones/', '/cobro-claro/', '/previsita-aire-acondicionado/', '/juego-imprimible/', '/album-fotos-qr-eventos/'];
const labels = ['Inicio','Portafolio','Proyectos','Blog','Productos','Contacto'];
try {
  for (const mode of ['desktop','iphone','narrow']) {
    const phone = mode !== 'desktop';
    const viewport = mode === 'iphone' ? {width:390,height:844} : mode === 'narrow' ? {width:320,height:568} : {width:1440,height:980};
    const page = await browser.newPage(phone ? {...devices['iPhone 12'], viewport, deviceScaleFactor:1, defaultBrowserType:'chromium'} : {viewport});
    const faults = [];
    page.on('pageerror', e => faults.push(e.message));
    const nav = page.getByRole('navigation', {name:'Principal',exact:true});
    const menu = page.getByRole('button',{name:'Menú',exact:true});
    for (const route of (mode === 'narrow' ? routes.slice(0,8) : routes)) {
      const r = await page.goto(new URL(route,origin).href, {waitUntil:'domcontentloaded'});
      assert.equal(r.status(), 200, route);
      const shell = page.locator('.dt-shell');
      assert.equal(await shell.count(), 1, route);
      assert.equal(await page.locator('.dt-footer').count(),1,route);
      assert.ok(await shell.locator('img').evaluate(img => img.complete && img.naturalWidth > 0), 'mark did not load '+route);
      if (phone) {
        await menu.waitFor();
        assert.equal(await menu.getAttribute('aria-expanded'), 'false');
        await menu.tap();
      }
      await nav.waitFor();
      assert.deepEqual((await nav.locator('a').allTextContents()).map(t=>t.trim().split(' ↗')[0]),labels);
      for (const link of await nav.locator('a').all()) {
        const b = await link.boundingBox();
        assert.ok(b && b.height >= 44 && b.x >= 0 && b.x+b.width <= viewport.width+1, route);
      }
      const {scroll,width}=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));
      assert.ok(scroll <= width+1,`${mode} ${route}: ${scroll} vs ${width}`);
      if (phone) {
        await page.keyboard.press('Escape');
        await nav.waitFor({state:'hidden'});
        assert.equal(await menu.getAttribute('aria-expanded'),'false');
      }
      if (process.env.DANTAGLE_SHOTS && ['/', '/blog/', '/casos.html','/productos/'].includes(route)) {
        const name = route === '/' ? 'inicio' : route.replace(/^\//,'').replace(/[/.]/g,'');
        await page.screenshot({path:`${process.env.DANTAGLE_SHOTS}/${mode}-${name}.png`,animations:'disabled'});
      }
    }
    await page.goto(origin, {waitUntil:'domcontentloaded'});
    if (phone) await menu.tap();
    await nav.getByRole('link',{name:'Portafolio',exact:true}).click();
    await page.waitForURL('**/casos.html');
    if (phone) await menu.tap();
    await nav.getByRole('link',{name:'Blog',exact:true}).click();
    await page.waitForURL('**/blog/');
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://dantagle.cl/blog/');
    for (const section of ['videos','regalos','freelance']) {
      assert.equal(await page.locator(`section[aria-labelledby="${section}"] .dt-card`).count(),3,section);
    }
    await page.getByText('Archivo de marketing y tecnología',{exact:true}).click();
    const links = await page.locator('.dt-archive[open] li a, .dt-card a').evaluateAll(items=>items.map(a=>a.href));
    assert.equal(links.length,18);
    assert.equal(new Set(links).size,links.length);
    for (const href of links) assert.equal((await page.request.get(href)).status(),200,href);
    await page.goto(new URL('/index.html#diagnostico',origin).href);
    assert.equal(await page.locator('main h1').innerText(),'Dan Tagle.');
    assert.equal(await page.locator('#diagnostico .dt-card a').count(),3);
    assert.equal(await page.locator('main a[href*="previsita"], main a[href="/cotizaciones/"]').count(),0);
    const hero = page.locator('.dt-hero-actions').first();
    assert.equal(await hero.getByRole('link',{name:/Ver portafolio/}).getAttribute('href'),'https://creativepool.com/Dondt/projects');
    assert.equal(await hero.getByRole('link',{name:/Reconocimientos/}).getAttribute('href'),'https://creativepool.com/Dondt/achievements');
    assert.equal(await hero.getByRole('link',{name:/LinkedIn/}).getAttribute('href'),'https://www.linkedin.com/in/taglecl/');
    const recent = page.locator('#proyectos-recientes');
    assert.equal(await recent.locator('.dt-card').count(),2);
    assert.equal(await recent.getByRole('link',{name:/ExamenConducir/}).getAttribute('href'),'https://creativepool.com/Dondt/projects/examenconducir-');
    assert.equal(await recent.getByRole('link',{name:/Rompehielos/}).getAttribute('href'),'https://creativepool.com/Dondt/projects/rompehielos-icebreaker-');
    assert.equal(await page.locator('#contacto a[href^="mailto:"]').count(),0);
    await page.goto(new URL('/productos/#herramientas',origin).href);
    assert.equal(await page.locator('#herramientas a[href="/herramientas/"]').count(),1);
    assert.deepEqual(await page.locator('[data-offer]').evaluateAll(cards=>cards.map(x=>x.dataset.offer)),["norma","rompehielo","rescate"]);
    assert.equal(await page.locator('main a[href^="/carta-de-aniversario"], main a[href^="/planificador-de-reels"]').count(),0);
    for (const card of await page.locator('[data-offer]').all()) {
      const play = card.getByRole('button',{name:/^Ver tráiler de /});
      await play.waitFor({state:'visible'});
      assert.ok((await play.boundingBox()).height >= 44);
      const id = await play.getAttribute('aria-controls');
      const video = card.locator('video#'+id);
      assert.equal(await video.getAttribute('playsinline'),'');
      assert.equal(await video.getAttribute('preload'),'none');
      assert.equal(await video.locator('track[kind="captions"]').count(),1);
      assert.match(await video.getAttribute('src'), /\.mp4(?:\?|$)/);
    }
    for (const key of ['cuento','tablero','citas']) {
      const card = page.locator('[data-offer="'+key+'"]');
      assert.equal(await card.count(),0);
      assert.equal((await page.request.get(new URL('/'+key+'/',origin).href)).status(),200);
    }
    for (const href of ['/previsita-aire-acondicionado/', '/cotizaciones/', '/cobro-claro/']) {
      assert.equal((await page.request.get(new URL(href,origin).href)).status(),200,href);
    }
    for (const slug of ["cuento","citas","mascotas","diario","museo","anuario","karaoke","escape","expediente","tablero","premios","cumplequiz","bingoboda","evento","tesoro","carta","catalogo","fidelizacion","portafolio","cv","identidad","acreditacion","ruleta","la-norma-de-3","rompehielo","parejas"]) {
      await page.goto(new URL('/'+slug+'/',origin).href,{waitUntil:'domcontentloaded'});
      const proof=page.locator('[data-editorial-for="'+slug+'"]');
      await proof.waitFor({state:'visible'});
      assert.equal(await proof.count(),1,slug);
      assert.ok((await proof.locator('h2').innerText()).trim().length>4,slug);
      assert.equal(await proof.locator('p').count(),4,slug);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug);
    }
    await page.goto(new URL('/regalos/',origin).href);
    assert.deepEqual(await page.locator('[data-offer]').evaluateAll(cards=>cards.map(x=>x.dataset.offer)),["rompehielo","rescate"]);
    assert.equal(await page.locator('main a[href^="/carta-de-aniversario"], main a[href^="/planificador-de-reels"]').count(),0);
    for (const card of await page.locator('[data-offer]').all()) {
      const play = card.getByRole('button',{name:/^Ver tráiler de /});
      await play.waitFor({state:'visible'});
      assert.ok((await play.boundingBox()).height >= 44);
      const id = await play.getAttribute('aria-controls');
      const video = card.locator('video#'+id);
      assert.equal(await video.getAttribute('playsinline'),'');
      assert.equal(await video.getAttribute('preload'),'none');
      assert.equal(await video.locator('track[kind="captions"]').count(),1);
      assert.match(await video.getAttribute('src'), /\.mp4(?:\?|$)/);
    }
    assert.equal((await page.request.get(new URL('/blog/grabar-tres-reels-en-una-sesion.html',origin).href)).status(),200);

    await page.goto(new URL('/blog.html',origin).href);
    await page.waitForURL('**/blog/');
    const casePdf = await page.request.get(new URL('/productos/el-reloj-de-la-estacion/muestra.pdf',origin).href);
    assert.equal(casePdf.status(),200);
    assert.ok((await casePdf.body()).subarray(0,5).equals(Buffer.from('%PDF-')));
    await page.goto(new URL('/cotizaciones/',origin).href,{waitUntil:'domcontentloaded'});
    await page.emulateMedia({media:'print'});
    assert.equal(await page.locator('.dt-shell').isVisible(),false);
    assert.equal(await page.locator('.dt-footer').isVisible(),false);
    assert.deepEqual(faults,[]);
    console.log(mode + ': shared menu, articles, canonical, printable preview and print layout passed');
    await page.close();
  }
  const noJs = await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}});
  await noJs.goto(new URL('/blog/',origin).href);
  assert.equal(await noJs.locator('.dt-card a').count(),9);
  assert.ok(await noJs.getByRole('navigation',{name:'Principal',exact:true}).isVisible());
  await noJs.goto(new URL('/acreditacion/',origin).href);
  assert.equal(await noJs.locator('h1').innerText(),'Una invitación para informar. Un pase para ingresar.');
  assert.ok(await noJs.locator('[data-editorial-for="acreditacion"]').isVisible());
  await noJs.close();
} finally { await browser.close(); }
