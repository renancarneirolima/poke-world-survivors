// Verifica os quadros de combate, inclusive golpes que compartilham um z.paint.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const groups = {
  jab: 'firePunch icePunch thunderPunch poisonJab poisonFang bugBite powerTrip viseGrip hornAttack furyAttack dualChop cometPunch stormThrow dizzyPunch fakeOut',
  rush: 'jetPunch acrobatics spark lunge nuzzle boltBeak fishiousRend',
  sweep: 'crossChop nightSlash xScissor ironTail tropKick steelWing wingAttack crushClaw',
  pulse: 'sing hyperVoice clangingScales eerieImpulse',
  lob: 'present rockThrow toxic autotomize mindBlown darkVoid rockWrecker',
  legend: 'lusterPurge moongeistBeam retaliate secretSword ivyCudgel',
  wave: 'heavySlam moonblast',
  guard: 'magicCoat ironDefense electroweb wildCharge',
  fist: 'plasmaFists hyperspaceFury wickedBlow',
  falling: 'dragonAscent wish teraStarstorm',
};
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
    await page.goto(process.env.PWS_URL || pathToFileURL(file).href, {
      waitUntil: 'domcontentloaded', timeout: 100000,
    });
    await page.locator('.card').first().waitFor();
    const result = await page.evaluate((groups) => {
      starter = 1;
      difficulty = 0;
      learnGuide();
      openTraining();
      const select = document.getElementById('labMove');
      const frame = document.createElement('canvas');
      frame.width = frame.height = 180;
      const ctx = frame.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingEnabled = false;
      let current, expected, samples;
      const sequences = new Set();
      for (const [family, painter] of Object.entries(catalogMotion)) {
        catalogMotion[family] = (g, z, ...args) => {
          painter(g, z, ...args);
          if (family !== expected || current !== z.key || samples.length >= 2) return;
          const t = (clock - z.born) / (z.until - z.born);
          if (t < (samples.length ? 0.54 : 0.16)) return;
          let x = z.x, y = z.y;
          if (family === 'falling') ({ x, y } = offsetAt(z, -1.22, 180 * (1 - t)));
          if (family === 'lob') {
            const [from, to, height] = args;
            x = from.x + t * (to.x - from.x);
            y = from.y + t * (to.y - from.y) - 4 * height * t * (1 - t);
          }
          ctx.clearRect(0, 0, frame.width, frame.height);
          ctx.save();
          ctx.translate(90, 90);
          const scale = Math.min(1, 85 / Math.max(z.r, z.span || 0));
          ctx.scale(scale, scale);
          ctx.translate(-x, -y);
          painter(ctx, z, ...args);
          ctx.restore();
          const pixels = ctx.getImageData(0, 0, frame.width, frame.height).data;
          let hash = 0, filled = 0;
          for (let i = 0; i < pixels.length; i++) {
            if (i % 4 === 3 && pixels[i] > 20) filled++;
            hash = Math.imul(hash ^ pixels[i], 16777619);
          }
          if (filled < 30) throw Error(current + ' sem desenho no instante ' + t);
          samples.push(hash);
        };
      }
      for (const [family, names] of Object.entries(groups)) {
        for (const name of names.split(' ')) {
          current = 'dex_' + name;
          expected = family;
          samples = [];
          select.value = current;
          resetTraining('labMove');
          for (let tick = 0; tick < 450 && samples.length < 2; tick++) {
            trainingStep();
            paintEarlyMoves(lab.context);
          }
          if (samples.length !== 2 || samples[0] === samples[1]) throw Error(current + ' sem animação ' + samples);
          if (sequences.has(samples.join())) throw Error(current + ' com desenho repetido');
          sequences.add(samples.join());
        }
      }
      return sequences.size;
    }, groups);
    assert.equal(result, 58);
    assert.deepEqual(errors, []);
    console.log('OK · 58 sequências de ataque distintas, dois instantes por golpe no treino');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
