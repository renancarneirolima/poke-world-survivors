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
      begin(724, true);
      const sample = cv(192, 120), ink = sample.getContext('2d', { willReadFrequently: true });
      const paints = new Set();
      // A paleta do quadro original não pode ganhar gradientes nem tons por interpolação.
      for (const [name, width, count] of [
        ['aura', 21, 8], ['bubble', 13, 6], ['ripple', 11, 8], ['shell', 39, 2], ['jaw', 27, 4],
      ]) {
        const frames = new Set();
        for (let i = 0; i <= count; i++) {
          ink.imageSmoothingEnabled = false;
          ink.clearRect(0, 0, sample.width, sample.height);
          pixelFx[name](ink, i, 96, 60, width * unitScale);
          const colors = new Set(new Uint32Array(ink.getImageData(0, 0, 192, 120).data.buffer));
          if (colors.size < 4 || colors.size > 12) throw Error('Paleta inesperada em ' + name);
          const frame = sample.toDataURL();
          if (i === count && frame !== frames.values().next().value) throw Error('Ciclo quebrado em ' + name);
          frames.add(frame);
        }
        if (frames.size !== count) throw Error('Quadro repetido em ' + name);
      }
      function check(choice, draw) {
        const state = JSON.stringify([p.x, p.y, p.hp, streams, clock]);
        ink.clearRect(0, 0, 192, 120);
        ink.save();
        ink.translate(-8, 6);
        ink.imageSmoothingEnabled = true;
        movePass(ink, 8, -6, draw, choice);
        if (ink.globalAlpha !== 1 || !ink.imageSmoothingEnabled) throw Error('Preferências vazaram para o cenário');
        ink.restore();
        if (JSON.stringify([p.x, p.y, p.hp, streams, clock]) !== state) throw Error('Desenho alterou a simulação');
        if (moveSurface.width !== 96 || moveSurface.height !== 60) throw Error('Escala dos sprites ignorada');
        const data = new Uint32Array(ink.getImageData(0, 0, 192, 120).data.buffer);
        let visible = 0, high = 0;
        for (let y = 0; y < 120; y += 2) {
          for (let x = 0; x < 192; x += 2) {
            const i = x + y * 192, a = data[i];
            if (a !== data[i+1] || a !== data[i+192] || a !== data[i+193]) throw Error('Pixel fora da grade');
            if (a) visible++;
            high = Math.max(high, a >>> 24);
          }
        }
        if (visible < 10 || high > [255, 180, 103][choice]) throw Error('Visibilidade dos efeitos');
        paints.add(sample.toDataURL());
      }
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        for (const choice of [0, 1, 2]) {
          for (const tick of [3, 8]) {
            clock = tick / 90;
            const shot = { x: 90, y: 59, angle: 0.65, vx: 45, vy: 34, age: clock, len: 1, r: 12, k: 2 };
            check(choice, g => drawWaterPulse(g, shot));
            check(choice, g => drawAuraSphere(g, shot));
            check(choice, g => drawBubbleBeam(g, shot));
            check(choice, g => drawShadowClaw(g, { ...shot, start: -1, outer: 45, inner: 16 }));
            check(choice, g => drawFireFang(g, { ...shot, born: 0, r: 23 }));
            check(choice, g => paintBullet(g, { ...shot, moveKey: 'basic' }));
            check(choice, g => glow(g, 95, 61, 32, 2));
          }
        }
      }
      return paints.size;
    });
    assert.deepEqual(errors, []);
    assert.ok(result >= 30, 'Pouca variação visual');
    console.log('OK · grade de 2 × 2, sete efeitos, três opacidades e duas qualidades');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
