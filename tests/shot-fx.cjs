// Lê as células realmente desenhadas no navegador, incluindo o perfil de toque.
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
      const frames = (key, k, r, rate) => {
        const seen = new Set();
        const shot = { moveKey: key, k, r, x: 56, y: 56, angle: 0 };
        for (let d = 0; d < 32; d++) {
          const a = d * TAU / 32;
          // Um ricochete ou curva muda a velocidade mesmo que o ângulo inicial fique igual.
          shot.vx = Math.cos(a) * 340;
          shot.vy = Math.sin(a) * 340;
          for (let i = 0; i < 4; i++) {
            g.clearRect(0, 0, 112, 112);
            shot.age = (i + 0.1) / rate;
            paintBullet(g, shot);
            seen.add(canvas.toDataURL());
          }
        }
        if (seen.has(blank)) throw Error('Quadro vazio');
        return seen.size;
      };

      starter = 1;
      begin(487, true);
      const before = JSON.stringify(streams);
      mobilePrefs.effects = 2;
      const sizes = [frames('basic', 1, 8, 16), frames('basic', 2, 10, 18)];
      const stable = before === JSON.stringify(streams);
      const drawImpact = () => {
        g.clearRect(0, 0, 112, 112);
        g.save();
        g.translate(56, 56);
        paintFX(g);
        g.restore();
        return canvas.toDataURL();
      };
      const pulses = (k, contact) => {
        shots = []; rings = []; sparks = []; numbers = [];
        en = contact ? [{ x: 0, y: 0, r: 10, hp: 1, uid: 1 }] : [];
        const b = attackShot(p, 0, k, attackStats('basic'), k === 1 ? 8 : 10);
        Object.assign(b, { x: 0, y: 0, len: 0.2, impact: () => {} });
        project(1 / 90);
        if (rings[0]?.phase !== 'launch') throw Error('Disparo sem emissão');
        if (!contact) {
          rings = [];
          Object.assign(b, { x: 0, age: 0.199 });
          project(1 / 90);
        }
        rings = rings.filter(r => r.phase !== 'launch');
        if (rings.length !== 1 || rings[0].phase !== (contact ? 'hit' : 'fade'))
          throw Error('Impacto e dissipação se sobrepuseram');
        tickFX(0.062);
        const pixels = drawImpact();
        if (pixels === blank) throw Error('Impacto vazio');
        tickFX(0.5);
        if (rings.length) throw Error('Impacto persistente');
        return pixels;
      };
      for (const k of [1, 2]) {
        if (pulses(k, true) === pulses(k, false)) throw Error('Acerto igual à dissipação');
      }
      const projectile = { x: 56, y: 56, r: 10, age: 0.15, angle: 0, vx: 320, vy: 0 };
      mobilePrefs.effects = 1;
      const unique = new Set();
      for (const extra of [{ moveKey: 'ball', k: 1, arc: 0.45, y: 106 }, { moveKey: 'swift', k: 6 },
        { moveKey: 'basic', k: 0 }]) {
        g.clearRect(0, 0, 112, 112);
        paintBullet(g, { ...projectile, ...extra });
        unique.add(canvas.toDataURL());
      }
      if (unique.has(blank) || unique.size !== 3) throw Error('Bola, estrela e folha precisam de desenhos próprios');
      return { stable, sizes };
    });
    assert.deepEqual(result.sizes, [128, 128]);
    assert.equal(result.stable, true);
    assert.deepEqual(errors, []);
    console.log('OK · 32 direções × 4 quadros de fogo e água, emissão, impacto, dissipação, folha, estrela e bola');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
