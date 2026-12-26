// A entrada em tela cheia é real. O navegador de desktop pode recusar a rotação física.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = process.env.PWS_URL || pathToFileURL(path.resolve(__dirname, '../Poke World Survivors.html')).href;
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const errors = [];
    async function open(options, setup) {
      const page = await browser.newPage(options);
      page.on('pageerror', e => errors.push(e.message));
      if (setup) await page.addInitScript(setup);
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.locator('#confirm').waitFor();
      return page;
    }
    const page = await open(phone, () => {
      window.locks = [];
      const lock = screen.orientation.lock.bind(screen.orientation);
      screen.orientation.lock = direction => {
        locks.push([direction, document.fullscreenElement === document.documentElement]);
        return lock(direction);
      };
    });
    assert.equal(await page.evaluate(() => !!document.fullscreenElement), false);
    await page.locator('.card.type2').first().tap();
    await page.waitForFunction(() => locks.length === 1);
    assert.deepEqual(await page.evaluate(() => [starter, locks]), [2, [['landscape', true]]]);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForFunction(() => W > H && touchSkill && !!document.fullscreenElement);
    await page.evaluate(() => document.exitFullscreen());
    await page.locator('#confirm').tap();
    await page.locator('.pick').first().tap();
    await page.locator('#pause').tap();
    assert.equal(await page.evaluate(() => !!document.fullscreenElement), false);
    await page.locator('.expand-game').tap();
    await page.waitForFunction(() => !!document.fullscreenElement && locks.length === 2);
    await page.locator('.build-panel .go').tap();
    assert.equal(await page.evaluate(() => mode), 'play');
    await page.close();

    const denied = await open(phone, () => {
      window.requests = 0;
      Element.prototype.requestFullscreen = () => {
        requests++;
        return Promise.reject(new DOMException('Indisponível', 'NotAllowedError'));
      };
    });
    await denied.locator('.card.type1').first().tap();
    await denied.locator('#rotationHint').waitFor();
    await denied.locator('#confirm').tap();
    assert.deepEqual(await denied.evaluate(() => [requests, mode]), [1, 'pick']);
    await denied.close();

    // Simula a abertura pelo ícone. A orientação deve ser pedida mesmo sem interação.
    const app = await open(phone, () => {
      const media = window.matchMedia.bind(window);
      window.matchMedia = query => query.includes('display-mode: fullscreen') ? { matches: true } : media(query);
      window.locks = [];
      screen.orientation.lock = async direction => locks.push(direction);
    });
    await app.locator('.card.type2').first().tap();
    assert.deepEqual(await app.evaluate(() => [locks, !!document.fullscreenElement]), [['landscape'], false]);
    await app.close();

    const desktop = await open({ viewport: { width: 1280, height: 720 } });
    await desktop.locator('.card.type1').first().click();
    assert.equal(await desktop.evaluate(() => !!document.fullscreenElement), false);
    assert.deepEqual(errors, []);
    console.log('OK · tela cheia no primeiro toque, orientação, retorno pela pausa, recusa, abertura pelo ícone e desktop');
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
