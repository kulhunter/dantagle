// Start python3 -m http.server from repo root, then run with Playwright installed.
// Optionally set CHROMIUM_PATH to an installed executable and TEST_URL to the album URL.
const assert = require('node:assert/strict');
const { chromium, devices } = require('node:module').createRequire(require('node:path').resolve(__dirname,'..','experiencias','package.json'))('playwright');
const url = process.env.TEST_URL || 'http://127.0.0.1:8439/album-fotos-qr-eventos/';
const fixture = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=', 'base64');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
  try {
    for (const [name, settings] of [['Desktop', { viewport: { width: 1366, height: 900 } }], ['iPhone 11', devices['iPhone 11']]]) {
      const page = await browser.newPage(settings);
      await page.addInitScript(() => { window.print = () => { window.printCalls = (window.printCalls || 0) + 1; }; });
      const errors = [], network = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('request', request => network.push([request.url(), request.method()]));
      await page.goto(url);
      const rows = page.locator('#photos li');
      const lastCover = rows.last().locator('[data-action=cover]');
      const cover = page.locator('.mag-cover-media > *');
      const action = settings.hasTouch ? 'tap' : 'click';
      assert.equal(await lastCover.isVisible(), true);
      const hit = await lastCover.boundingBox();
      assert(hit.width >= 44 && hit.height >= 44, 'cover action has a full touch target');
      await rows.last().locator('input').fill('La última pista de baile');
      await lastCover[action]();
      assert.equal(await cover.getAttribute('aria-label'), 'Dos personas bailan bajo guirnaldas');
      assert.equal(await page.locator('.mag-caption').textContent(), 'La última pista de baile');
      assert.equal(await rows.first().locator('input').evaluate(el => el === document.activeElement), true);
      assert.equal(await rows.first().locator('[data-action=cover]').isVisible(), false);
      assert.match(await rows.nth(1).locator('label').textContent(), /La bahía/);
      assert.match(await rows.nth(2).locator('label').textContent(), /Una mesa/);
      assert.match(await page.locator('#status').textContent(), /ahora es la portada/);

      await page.locator('#files').setInputFiles(['Primera.png','Segunda.png','Tercera.png'].map(file => ({ name: file, mimeType: 'image/png', buffer: fixture })));
      await page.waitForFunction(() => document.querySelector('#photos li label')?.textContent === 'Portada: Primera.png');
      await rows.last().locator('input').fill('Foto de portada local');
      await rows.last().locator('[data-action=cover]')[action]();
      assert.equal(await cover.getAttribute('alt'), 'Foto de portada local');
      assert.match(await cover.getAttribute('src'), /^blob:/);
      assert.match(await rows.nth(1).locator('label').textContent(), /Primera.png$/);
      await rows.nth(1).locator('[data-action=down]')[action]();
      assert.match(await rows.nth(1).locator('label').textContent(), /Segunda.png$/);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal overflow');
      await page.locator('#print')[action]();
      assert.equal(await page.evaluate(() => window.printCalls), 1);
      await page.emulateMedia({ media:'print' });
      assert.equal(await page.locator('.controls').isVisible(), false);
      assert.equal(await page.locator('.mag-page').count(), 2);
      assert.equal(await page.locator('.mag-caption').textContent(), 'Foto de portada local');
      if (process.env.TEST_PDF_DIR) await page.pdf({ path: process.env.TEST_PDF_DIR + '/album-' + name.replace(/ /g,'-') + '.pdf', preferCSSPageSize: true });
      assert.deepEqual(errors, []);
      assert(network.every(([address, method]) => new URL(address).origin === new URL(url).origin && method === 'GET'), 'no remote calls or uploads');
      await page.close();
      console.log('PASS', name);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
