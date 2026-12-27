const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const a = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const errors = [];
    a.on('pageerror', (e) => errors.push(e.message));
    await a.addInitScript(() => (window.requestAnimationFrame = () => 1));
    await a.goto(process.env.PWS_URL || pathToFileURL(path.resolve(__dirname, '..', 'Poke World Survivors.html')).href);
    await a.locator('.card').first().waitFor();
    const result = await a.evaluate(async () => {
      starter = 1;
      begin(284);
      take(0);
      resume();
      const foe = spawnWild(false, 0, 90, 19, true);
      const m = motion(19);
      await Promise.all([m.walk, m.idle].map(c => loadClip(c).decode()));
      p.moves.dex_roarOfTime = 1;
      const stats = attackStats('dex_roarOfTime');
      const canvas = cv(640, 180);
      const g = canvas.getContext('2d');
      const unique = [];
      clock = 0.2;
      for (const level of [1, 2]) {
        mobilePrefs.effects = level;
        const looks = new Set();
        for (let i = 0; i < 8; i++) {
          const x = 40 + 80 * i, y = level * 90 - 13;
          const e = { ...foe, big: false, uid: 1, x, y, moving: false, angle: 1.57, hp: 100 };
          if (i === 1 || i === 3) addDot(e, 1, 1, 5);
          if (i === 2 || i === 3) addDot(e, 0, 1, 6);
          if (i === 4) freezeFoe(e, 1);
          if (i === 5) {
            attackStatus(e, stats, 150);
            if (e.freezeLook !== 'clock' || !heldStill(e)) throw Error('Roar of Time');
          }
          if (i === 6) e.sleepUntil = 1;
          if (i === 7) paralyzeFoe(e, 1);
          const before = JSON.stringify([streams, e]);
          rect(g, x - 40, y - 77, 80, 90, '#314461');
          const [w, h] = fieldBody(e.id), s = Math.max(w, h) * fieldScale(e);
          draw(g, e.id, x, y, s, e);
          ailmentIcon(g, e, s, h * fieldScale(e));
          if (before !== JSON.stringify([streams, e]) || g.globalAlpha !== 1) throw Error('Desenho afetou a partida');
          looks.add(g.getImageData(x - 40, y - 77, 80, 90).data.join(','));
        }
        unique.push(looks.size);
      }
      return { unique, image: canvas.toDataURL() };
    });
    if (process.env.FX_SAMPLE) require('node:fs').writeFileSync(process.env.FX_SAMPLE, Buffer.from(result.image.split(',')[1], 'base64'));
    assert.deepEqual(result.unique, [8, 8]);
    assert.deepEqual(errors, []);
    console.log('OK · estados distintos em modo completo e reduzido, sem alterar o combate');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
