import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readBackup, maxBackupBytes } from './backup.mjs';

const require = createRequire(new URL('../experiencias/package.json', import.meta.url));
const { chromium, devices } = require(process.env.COBRO_PLAYWRIGHT_MODULE || 'playwright');
const files = new Map([
  ['', ['index.html', 'text/html']], ['app.js', ['app.js', 'text/javascript']],
  ['backup.mjs', ['backup.mjs', 'text/javascript']], ['style.css', ['style.css', 'text/css']]
]);
const route = '/cobro-claro/';
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const f = url.pathname.startsWith(route) && files.get(url.pathname.slice(route.length));
  if (!f) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': f[1]+'; charset=utf-8', 'X-Content-Type-Options':'nosniff' })
    .end(await readFile(new URL(f[0], import.meta.url)));
});
const remote = process.env.SITE_ORIGIN;
if (!remote) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = remote ? new URL(remote).origin : 'http://127.0.0.1:' + server.address().port;
let browser;
try {
  browser = await chromium.launch({ executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE, args:['--no-sandbox'] });
  for (const name of ['Desktop', 'iPhone 11']) {
    const context = await browser.newContext({ ...(devices[name] || {viewport:{width:1280,height:800}}), acceptDownloads:true });
    try {
      const page = await context.newPage();
      const offsite = [], errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('**/*', r => {
        if (new URL(r.request().url()).origin === base) return r.continue();
        offsite.push(r.request().url()); return r.abort();
      });
      await page.goto(base + route);
      await page.locator('#example').click();
      await page.locator('.backup summary').click();
      const [backup] = await Promise.all([page.waitForEvent('download'), page.locator('#backup-export').click()]);
      assert.equal(backup.suggestedFilename(), 'cobro-claro-respaldo.json');
      const raw = await readFile(await backup.path());
      const archived = readBackup(raw.toString('utf8'));
      assert.equal(archived.total, 600000);
      assert.equal(archived.rows[1].paid, 100000);
      await page.locator('#project').fill('Proyecto local diferente');
      await page.locator('#total').fill('700000');
      const importFile = (buffer) => page.locator('#backup-file').setInputFiles({ name:'test.json', mimeType:'application/json', buffer });
      const status = () => page.locator('#backup-status');
      async function expectStatus(pattern) { await status().filter({hasText:pattern}).waitFor(); }
      await importFile(Buffer.from('{malformed'));
      await expectStatus(/no es un respaldo JSON válido/);
      await importFile(Buffer.alloc(maxBackupBytes+1));
      await expectStatus(/demasiado grande/);
      page.once('dialog', d => d.dismiss());
      await importFile(raw);
      await expectStatus(/cancelada/);
      assert.equal(await page.locator('#project').inputValue(), 'Proyecto local diferente');
      await page.evaluate(() => {
        window.__realSet = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new Error('fixture'); };
      });
      page.once('dialog', d => d.accept());
      await importFile(raw);
      await expectStatus(/no permitió guardar/);
      assert.equal(await page.locator('#project').inputValue(), 'Proyecto local diferente');
      await page.evaluate(() => { Storage.prototype.setItem = window.__realSet; });
      page.once('dialog', d => d.accept());
      await importFile(raw);
      await expectStatus(/Respaldo restaurado/);
      assert.equal(await page.locator('#project').inputValue(), archived.project);
      assert.equal(await page.locator('.milestone').nth(1).getByLabel('Abonado CLP').inputValue(), '100000');
      assert.equal(await page.locator('#pending').textContent(), '$320.000');
      const [csv] = await Promise.all([page.waitForEvent('download'), page.locator('#csv').click()]);
      assert.equal(csv.suggestedFilename(), 'cobro-claro.csv');
      await page.reload();
      assert.equal(await page.locator('#project').inputValue(), archived.project);
      assert.equal(await page.locator('.milestone').nth(1).getByLabel('Abonado CLP').inputValue(), '100000');
      assert.equal(await page.locator('#pending').textContent(), '$320.000');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > innerWidth), false);
      assert.deepEqual(errors, []);
      assert.deepEqual(offsite, []);
      console.log(name + ': export, invalid/oversized/cancel/failed save unchanged, confirm, balance and reload, CSV, no overflow or external requests.');
    } finally { await context.close(); }
  }
} finally { await browser?.close(); if (!remote) await new Promise(resolve => server.close(resolve)); }
