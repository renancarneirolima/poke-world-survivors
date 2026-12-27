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
      const keys = ['iceBeam', 'auroraBeam', 'lowKick', 'energyBall', 'swordsDance', 'drainPunch',
        'ironHead', 'psystrike', 'meteorBeam', 'shadowBall', 'payDay', 'thunderWave',
        'yawn', 'rockSlide', 'thunderFang', 'lavaPlume', 'discharge'];
      const all = new Set();
      for (const key of keys) {
        begin(171, true);
        p.moves = { [key]: 1 };
        lab = { key, frames: 0, total: 0, status: 0 };
        const e = spawnWild(false, 0, 1, 613, true);
        Object.assign(e, { x: 42, y: 0, hp: 1e6, max: 1e6, types: [], practice: { x: 42, y: 0, index: 1, damage: 0 } });
        act(key, e);
        if (key === 'ironHead') p.ironGuard.block();
        for (let i = 1; i <= 32; i++) {
          clock = i / 90;
          tickActions();
          if (i >= 3 && (shots.length || p.moveFields?.length)) break;
        }
        const z = p.moveFields?.[0], b = shots.find(b => b.moveKey === key);
        const state = JSON.stringify(streams);
        for (const quality of [1, 2]) {
          mobilePrefs.effects = quality;
          const seen = new Set();
          if (z?.fall || z?.bubble || z?.fang) {
            g.clearRect(0, 0, c.width, c.height);
            g.save();
            g.translate(100, 120);
            tutorFx.approach(g, z, 0.044);
            g.restore();
            if (c.toDataURL() === blank) throw Error('Preparação invisível em ' + key);
          }
          for (const age of [0.15, 0.45, 0.74]) {
            g.clearRect(0, 0, c.width, c.height);
            g.save();
            g.translate(100, 120);
            if (z) {
              clock = z.born + age * Math.min(0.2, z.until - z.born);
              if (z.lightning) z.motion(z, clock - z.born);
              if (!tutorFx.field(g, z)) throw Error('Campo ' + key);
            }
            if (b) {
              b.age = age * 0.2;
              if (!shotFx.draw(g, b)) throw Error('Tiro ' + key);
            }
            g.restore();
            const img = c.toDataURL();
            if (img === blank || !g.getTransform().isIdentity || g.globalAlpha !== 1) throw Error(key);
            seen.add(img);
          }
          if (seen.size < 2) throw Error('Sem movimento em ' + key);
          if (quality === 1) all.add([...seen][0]);
        }
        if (state !== JSON.stringify(streams)) throw Error('Sorteio em ' + key);
      }
      return all.size;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, 17);
    console.log('OK · 17 MTs com animações distintas em dois níveis de detalhe');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
