// Exercita os efeitos disparados no treino, inclusive variantes que não aparecem na primeira ativação.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = path.resolve('Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(file).href, { timeout: 90000 });
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      starter = 1;
      const canvas = cv(480, 360);
      const g = canvas.getContext('2d', { willReadFrequently: true });
      function draw(id, mode) {
        const key = 'dex_' + id;
        begin(125, true);
        p.moves = { [key]: 1 };
        lab = { key, frames: 0, total: 0, status: 0 };
        if (id === 'forecast') sky = { id: mode };
        if (id === 'rotomDischarge') p.appliance = mode - 1;
        const x = mode === 'far' ? 168 : 48;
        const e = spawnWild(false, 0, 1, 613, true);
        Object.assign(e, { x, y: 0, s: 0, types: [], hp: 1e5, max: 1e5,
          practice: { x, y: 0, index: 1, damage: 0 } });
        act(key, e);
        const frames = new Set();
        const state = () => JSON.stringify([streams, lab.total, p.x, p.y, p.hp, shots.length]);
        for (let tick = 1; tick <= 68; tick++) {
          clock = tick / 90;
          tickActions();
          project(1 / 90);
          if (tick % 3 !== 1) continue;
          const before = state();
          g.clearRect(0, 0, canvas.width, canvas.height);
          g.save();
          g.translate(172 - p.x, 180 - p.y);
          paintEarlyMoves(g);
          for (const b of shots) paintBullet(g, b);
          g.restore();
          if (!g.getTransform().isIdentity || state() !== before) throw Error(id + ' alterou a partida');
          const data = new Uint32Array(g.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
          let hash = 0;
          for (let i = 0; i < data.length; i++) hash = Math.imul(hash ^ data[i], 16777619);
          if (hash) frames.add(hash);
        }
        if (frames.size < 2) throw Error(id + ' sem movimento ' + mode);
        return [...frames].join();
      }
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        const seen = new Set();
        function check(name, mode) {
          const sequence = draw(name, mode);
          if (seen.has(sequence)) throw Error('Efeito duplicado em ' + name + ' ' + mode);
          seen.add(sequence);
        }
        for (const name of [
          'uproar', 'hail', 'iceSpinner', 'bodyPress', 'psyshieldBash', 'mirrorShot', 'headbutt', 'chillingWater',
          'metalClaw', 'shellSideArm', 'obstruct', 'meteorAssault', 'chloroblast', 'bitterMalice', 'ragingBull',
          'airCutter', 'psychoCut', 'razorWind', 'orderUp', 'shadowSneak', 'drillRun', 'venomDrench', 'bugBuzz',
          'icicleCrash', 'makeItRain', 'transform',
        ]) check(name);
        check('shellSideArm', 'far');
        for (const weather of ['clear', 'rain', 'sun', 'snow', 'sand', 'fog']) check('forecast', weather);
        for (let i = 0; i < 5; i++) check('rotomDischarge', i);
      }
    });
    assert.deepEqual(errors, []);
    console.log('OK · 28 golpes e 38 variações em dois perfis visuais');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
