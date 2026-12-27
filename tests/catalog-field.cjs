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
      const ids = ['dragonEnergy', 'springtideStorm', 'eggBomb', 'hammerArm', 'sludge', 'dive', 'ingrain',
        'bodySlam', 'rollout', 'gigaImpact', 'curse', 'fieryDance', 'bulldoze', 'chargeBeam', 'avalanche'];
      openTraining();
      const unique = new Set();
      for (const id of ids) {
        const key = 'dex_' + id;
        $('#labMove').value = key;
        resetTraining('labMove');
        const images = [new Set(), new Set()];
        for (let tick = 0; tick < 250 && images[0].size < 6; tick++) {
          trainingStep();
          const state = JSON.stringify([streams, clock, p.x, p.y, p.hp, lab.total]);
          for (const z of p.moveFields || []) {
            if (z.key !== key || z.born > clock || z.until <= clock) continue;
            for (const quality of [1, 2]) {
              mobilePrefs.effects = quality;
              g.clearRect(0, 0, c.width, c.height);
              g.save();
              g.translate(200 - z.x, 150 - z.y);
              if (!catalogField.paint(g, z)) throw Error('Campo sem animação ' + id);
              g.restore();
              const frame = c.toDataURL();
              if (frame !== blank) images[quality - 1].add(frame);
            }
          }
          if (state !== JSON.stringify([streams, clock, p.x, p.y, p.hp, lab.total])) throw Error('Simulação ' + id);
        }
        if (images.some(group => group.size < 3)) throw Error('Animação incompleta em ' + id);
        unique.add([...images[0]][1]);
      }
      return unique.size;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, 15);
    console.log('OK · 15 sequências de campos e feixes em dois níveis de detalhe');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
