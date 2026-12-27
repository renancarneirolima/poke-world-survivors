const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(path.resolve(file)).href, {timeout:90000});
    await page.locator('.card').first().waitFor();
    const result = await page.evaluate(() => {
      starter = 1;
      const canvas = cv(600, 540), g = canvas.getContext('2d');
      g.imageSmoothingEnabled = false;
      const empty = canvas.toDataURL();
      const images = new Set();
      for (const f of fusionList) {
        for (const quality of [1, 2]) {
          begin(118, true);
          lab = { key: 'fusion', frames: 0, total: 0, status: 0 };
          p.moves = { fusion: 5 };
          p.fusion = { ...f, fields: [], next: 0, consumed: [], drain: 0 };
          mobilePrefs.effects = quality;
          for (let j = 0; j < 4; j++) {
            const e = spawnWild(false, 0, 1, 613, true);
            Object.assign(e, { x: 30 + 25 * j, y: j % 2 ? 24 : -24, hp: 1e6, max: 1e6, s: 0, types: [] });
            e.practice = { x: e.x, y: e.y, index: j + 1, damage: 0 };
          }
          castFusion();
          const state = () => JSON.stringify([streams, p.fusion.fields, en.map(e => e.hp)]);
          const seen = new Set();
          for (const t of [0.09, 0.27, 0.39, 0.53, 0.65, 0.74]) {
            clock = t;
            const before = state();
            g.clearRect(0, 0, canvas.width, canvas.height);
            g.save();
            g.translate(300, 277);
            fusionFx.paint(g, false);
            fusionFx.paint(g, true);
            g.restore();
            if (!g.getTransform().isIdentity || g.globalAlpha !== 1 || state() !== before)
              throw Error('Mudou a simulação ou contexto em ' + f.name);
            const pixels = canvas.toDataURL();
            if (pixels !== empty) seen.add(pixels);
            if (t === 0.39 && quality === 1) images.add(pixels);
          }
          if (seen.size < 4) throw Error('Faltou animação em ' + f.name);
          for (const alpha of [0, 1, 2]) {
            mobilePrefs.opacity = alpha;
            playfield(g);
          }
        }
      }
      return images.size;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, 8);
    console.log('OK · oito fusões distintas em dois perfis, três opacidades e simulação preservada');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
