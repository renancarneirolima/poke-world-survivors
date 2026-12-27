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
      const c = cv(480, 240), g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      const blank = c.toDataURL();
      const keys = ['thief', 'protect', 'hyperBeam', 'clearSmog'];
      const frames = new Set();
      for (const key of keys) {
        begin(191, true);
        p.moves = { [key]: 1 };
        lab = { key, frames: 0, total: 0, status: 0 };
        const e = spawnWild(false, 0, 1, 613, true);
        Object.assign(e, { x: 26, y: 0, hp: 1e6, max: 1e6, types: [], practice: { x: 26, y: 0, index: 1, damage: 0 } });
        act(key, e);
        function frame() {
          const state = JSON.stringify([streams, lab.total, p.hp, p.x, p.y]);
          g.clearRect(0, 0, c.width, c.height);
          g.save();
          g.translate(100, 120);
          paintEarlyMoves(g);
          g.restore();
          if (state !== JSON.stringify([streams, lab.total, p.hp, p.x, p.y]) || !g.getTransform().isIdentity)
            throw Error('Estado alterado por ' + key);
          return c.toDataURL();
        }
        for (let i = 1; i <= 67; i++) {
          clock = i / 90;
          tickActions();
          if (key === 'protect' && i === 22) {
            const idle = frame(), hp = p.hp;
            damage(p, 5, 1);
            if (idle === frame() || p.hp !== hp) throw Error('Bloqueio sem clarão ou com dano');
          }
          if (![2, 7, 15, 29, 40, 57].includes(i) || (key === 'thief' && i > 32)) continue;
          for (const quality of [1, 2]) {
            mobilePrefs.effects = quality;
            const image = frame();
            if (image === blank || frame() !== image) throw Error(key + ' quadro inválido ' + i);
            if (quality === 1) frames.add(image);
          }
        }
      }
      return frames.size;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, 22);
    console.log('OK · Thief, Protect, Hyper Beam e Clear Smog nas duas qualidades, com bloqueio e disparo');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
