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
      const c = cv(540, 360), g = c.getContext('2d');
      const blank = c.toDataURL();
      const ids = ['braveBird', 'zenHeadbutt', 'headSmash', 'thunderclap', 'crushGrip', 'foulPlay', 'accelerock', 'dreamEater'];
      const images = new Set();
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        for (const id of ids) {
          const key = 'dex_' + id;
          begin(125, true);
          p.moves = { [key]: 2 };
          lab = { key, frames: 0, total: 0, status: 0 };
          const e = spawnWild(false, 0, 1, 613, true);
          Object.assign(e, { x: 86, y: 0, s: 0, types: [], hp: 1e5, max: 1e5,
            practice: { x: 86, y: 0, index: 1, damage: 0 } });
          act(key, e);
          const frames = new Set();
          for (let tick = 1; tick <= 50; tick++) {
            clock = tick / 90;
            tickActions();
            const state = JSON.stringify([streams, p.x, p.y, p.hp, lab.total]);
            g.clearRect(0, 0, c.width, c.height);
            g.save();
            g.translate(160, 180);
            paintActions(g);
            g.restore();
            if (state !== JSON.stringify([streams, p.x, p.y, p.hp, lab.total]) || !g.getTransform().isIdentity)
              throw Error(id + ' alterou a partida');
            const image = c.toDataURL();
            if (image !== blank) frames.add(image);
          }
          if (frames.size < 4) throw Error(id + ' sem animação');
          if (quality === 1) images.add([...frames][2]);
        }
      }
      return images.size;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, 8);
    console.log('OK · oito golpes temporizados em dois níveis de detalhe');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
