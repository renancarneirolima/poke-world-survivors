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
      const keys = ['dragonPulse', 'waterPulse', 'bubbleBeam', 'shadowClaw', 'icyWind', 'highHorsepower'];
      const glyphs = new Set();
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        for (const key of keys) {
          begin(701, true);
          p.moves = { [key]: 1 };
          lab = { key, frames: 0, total: 0, status: 0 };
          const e = spawnWild(false, 0, 1, 613, true);
          Object.assign(e, { x: 97, y: 0, hp: 1e6, max: 1e6, types: [], practice: { x: 97, y: 0, index: 1, damage: 0 } });
          act(key, e);
          const images = new Set();
          for (let i = 1; i <= 14; i++) {
            clock = i / 90;
            tickActions();
            project(1 / 90);
            if (i % 3 !== 0) continue;
            const state = JSON.stringify([streams, lab.total, p.hp, p.x, p.y]);
            g.clearRect(0, 0, c.width, c.height);
            g.save();
            g.translate(125, 120);
            paintEarlyMoves(g);
            for (const shot of shots) paintBullet(g, shot);
            g.restore();
            const image = c.toDataURL();
            if (image === blank || state !== JSON.stringify([streams, lab.total, p.hp, p.x, p.y]))
              throw Error('Desenho ausente ou alterou o combate em ' + key);
            images.add(image);
          }
          if (images.size < 4) throw Error('Animação parada em ' + key);
          if (quality === 1) glyphs.add([...images][1]);
        }
      }
      return glyphs.size;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, 6);
    console.log('OK · pulsos, bolhas, garras, rajada de gelo e rachaduras, nos dois perfis');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
