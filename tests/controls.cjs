const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict'),
  { pathToFileURL } = require('node:url'),
  path = require('node:path');
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    for (const [width, height, dpr] of [
      [568, 320, 2],
      [844, 390, 3],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: dpr,
        isMobile: true,
        hasTouch: true,
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.addInitScript(() => {
        window.requestAnimationFrame = (f) => {
          window.paint = f;
          return 1;
        };
      });
      await page.goto(pathToFileURL(path.resolve(__dirname, '..', 'Poke World Survivors.html')).href);
      const ready = () =>
        page.evaluate(async () => {
          await document.fonts.ready;
          paint(1000);
        });
      await ready();
      await page.evaluate(() => mobileSettings());
      await page.waitForTimeout(260);
      const loc = (key) => page.locator('[data-setting="' + key + '"][data-option="1"]');
      for (const key of ['hand', 'radar', 'stick', 'skill']) await loc(key).tap();
      const bound = await page.locator('.control-panel').boundingBox();
      assert(bound.y >= -1 && bound.y + bound.height <= height + 1, JSON.stringify(bound));
      await page.reload();
      await ready();
      const buttons = await page.evaluate(() => {
        starter = 1;
        begin(1928);
        take(0);
        playfield(ctx);
        if (!touchSkill.anchor || !touchSkill.stickRight) throw Error('preferências perdidas');
        const b = world.getBoundingClientRect();
        const pt = (px, py, id) => ({ x: (px * b.width) / W, y: (py * b.height) / H, id });
        const { x, y, anchor: a } = touchSkill,
          m = radarBounds();
        return [pt(a.x + 36 * a.unit, a.y, 1), pt(x, y, 2), pt(m.X, m.Y, 3)];
      });
      const cdp = await page.context().newCDPSession(page);
      const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
      await touch('touchStart', buttons[0]);
      assert(await page.evaluate(() => stick?.strength === 1), 'direcional fixo');
      await touch('touchStart', buttons[0], buttons[1]);
      assert(await page.evaluate(() => p.dash && stick.strength === 1), 'especial esquerdo simultâneo');
      await touch('touchEnd');
      await page.touchscreen.tap(buttons[2].x, buttons[2].y);
      assert.equal(await page.evaluate(() => mode), 'map');
      const stats = await page.evaluate(() => {
        resume();
        lastRadar = null;
        const real = paintRadar;
        let calls = 0;
        paintRadar = (...args) => {
          calls++;
          real(...args);
        };
        const simulate = (frames = 90) => {
          for (let i = 0; i < frames; i++) {
            clock = i / 90;
            p.x += 1;
            drawRadar(ctx, false, true);
          }
        };
        simulate();
        const normal = calls;
        waypoint = { x: 70, y: 305 };
        drawRadar(ctx, false, true);
        mapSeed++;
        drawRadar(ctx, false, true);
        begin(1928);
        take(0);
        drawRadar(ctx, false, true);
        p.x += 500;
        drawRadar(ctx, false, true);
        mobilePrefs.radar = 2;
        drawRadar(ctx, false, true);
        for (let i = 0; i < 90; i++) burst(100, 100, 1);
        const b = radarBounds();
        return [normal, calls, sparks.length, rings.length, radarHit(b.X, b.Y)];
      });
      console.log(width, stats, buttons, errors);
      assert.deepEqual(stats, [20, 25, 128, 40, true]);
      assert.equal(errors.length, 0);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
