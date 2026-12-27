// Parte dos disparos reais do treino e isola a arte do tamanho da colisão.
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
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const result = await page.evaluate(() => {
      const canvas = cv(112);
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingEnabled = false;
      const blank = canvas.toDataURL();
      starter = 1;
      const keys = Object.keys(catalogFx.styles);
      const unique = [new Set(), new Set()];
      const impacts = new Set();
      for (const key of keys) {
        begin(917, true);
        Object.assign(p, { moves: { [key]: 4 }, mods: {}, hp: 85, max: 100 });
        lab = { key, frames: 0, total: 0, status: 0 };
        const e = spawnWild(false, 0, 1, 613, true);
        Object.assign(e, { hp: 1e6, max: 1e6, x: 110, y: 0, types: [], s: 0,
          practice: { x: 110, y: 0, index: 1, damage: 0 } });
        let b;
        for (let i = 0; i < 180 && !b; i++) {
          trainingStep();
          b = shots.find(o => o.moveKey === key && !o.drawMachine && !o.arc);
        }
        if (!b) throw Error(key + ' sem tiro no treino');
        const state = JSON.stringify(streams);
        const shot = { ...b, x: 56, y: 56, r: 11, vx: 360, vy: 0, age: 0.21 };
        const render = () => {
          g.clearRect(0, 0, 112, 112);
          paintBullet(g, shot);
          const img = canvas.toDataURL();
          if (img === blank || g.globalAlpha !== 1 || !g.getTransform().isIdentity)
            throw Error(key + ' quadro vazio ou contexto alterado');
          return img;
        };
        for (const quality of [1, 2]) {
          mobilePrefs.effects = quality;
          Object.assign(shot, { vx: 360, age: 0.21 });
          const a = render();
          unique[quality - 1].add(a);
          shot.vx = -360;
          const back = render();
          shot.age += 0.105;
          if (a === back || back === render()) throw Error(key + ' sem direção ou movimento');
          rings = [];
          shotEvent(shot, 'hit');
          if (!rings[0]?.style) throw Error(key + ' sem impacto');
          g.clearRect(0, 0, 112, 112);
          tickFX(0.09);
          shotFx.paint(g, rings[0]);
          if (canvas.toDataURL() === blank) throw Error(key + ' impacto invisível');
          if (quality === 1) impacts.add(canvas.toDataURL());
          tickFX(0.5);
          if (rings.length) throw Error(key + ' impacto persistente');
        }
        if (state !== JSON.stringify(streams)) throw Error(key + ' desenho alterou os sorteios');
      }
      return [keys.length, ...unique.map(set => set.size), impacts.size];
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(result, [18, 18, 18, 18]);
    console.log('OK · 18 disparos do treino com movimento, inversão, impacto e dois níveis de detalhe');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
