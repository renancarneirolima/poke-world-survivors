// Exercita somente os desenhos, para não contar os algarismos de dano como animação.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const names = [
  'whirlwind sacredFire originPulse scorchingSands roarOfTime mistBall psychoBoost ancientPower',
  'magicalLeaf lunarBlessing snowscape electricTerrain overheat burningBulwark aquaRing glaciate',
  'metalBurst telekinesis judgment coreEnforcer sunsteelStrike doubleIronBash spacialRend',
  'mysticalPower heartSwap diamondStorm thunderCage bleakwindStorm nastyPlot sandsearStorm iceBurn',
  'acidSpray powerUpPunch skitterSmack tailGlow guillotine belch wideGuard fellStinger poisonTail',
].join(' ').split(' ');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = path.resolve(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(file).href, { timeout: 90000 });
    await page.locator('.card').first().waitFor();
    const result = await page.evaluate((names) => {
      starter = 1;
      difficulty = 0;
      const canvas = cv(264, 164);
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingEnabled = false;
      const blank = canvas.toDataURL();
      const counts = [];
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        const unique = new Set();
        for (const name of names) {
          const key = 'dex_' + name;
          begin(1951, true);
          p.moves = { [key]: capFor(key) };
          lab = { key, frames: 0, total: 0, status: 0 };
          // Terceiro disparo de Overheat, com a preparação da nova.
          if (name === 'overheat' && quality === 2) p.legendCounts = { [key]: 2 };
          for (let i = 0; i < 5; i++) {
            const e = spawnWild(false, 0, 1, 613, true);
            const x = 84 + i * 12, y = (i % 2 ? 1 : -1) * 10 * i;
            Object.assign(e, { hp: 1e6, max: 1e6, x, y, s: 0, types: [],
              practice: { x, y, index: i + 1, damage: 0 } });
          }
          const frames = new Set();
          for (let tick = 1; tick <= 90; tick++) {
            trainingStep();
            if (tick % 4) continue;
            const state = JSON.stringify([streams, p.x, p.y, p.hp, lab.total, shots.length]);
            g.clearRect(0, 0, canvas.width, canvas.height);
            g.save();
            g.translate(132, 82);
            g.scale(0.4, 0.4);
            paintEarlyMoves(g);
            paintActions(g);
            for (const shot of shots) paintBullet(g, shot);
            g.restore();
            if (!g.getTransform().isIdentity || state !== JSON.stringify([streams, p.x, p.y, p.hp, lab.total, shots.length]))
              throw Error(name + ' alterou a partida ou a transformação do desenho');
            const image = canvas.toDataURL();
            if (image !== blank) frames.add(image);
            if (frames.size >= 3) break;
          }
          if (frames.size < 3) throw Error(name + ' com apenas ' + frames.size + ' quadro(s)');
          const signature = [...frames].join();
          if (unique.has(signature)) throw Error(name + ' repetiu os desenhos de outro golpe');
          unique.add(signature);
        }
        counts.push(unique.size);
      }
      return counts;
    }, names);
    assert.deepEqual(errors, []);
    assert.deepEqual(result, [40, 40]);
    console.log('OK · 31 golpes lendários e 9 ultra com animações distintas nas duas qualidades');
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
