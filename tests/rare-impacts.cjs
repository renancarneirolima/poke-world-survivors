// Compara os desenhos das preparações e dos impactos com raio e cor iguais.
// Os números de dano, monstros e projéteis não entram nas assinaturas.
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = path.resolve(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(file).href, { timeout: 90000 });
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      const canvas = cv(176, 136), g = canvas.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingEnabled = false;
      const empty = canvas.toDataURL();
      const marks = 'hail present rockThrow rockWrecker wish teraStarstorm dragonAscent wickedBlow plasmaFists hyperspaceFury';
      const kinds = { mark: marks, ring: marks + ' psyshieldBash shellSideArm', beam: 'meteorAssault dragonAscent ragingBull', root: 'ancientPower' };
      starter = 1;
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        begin(4884, true);
        const signatures = new Set();
        const check = (label, paint) => {
          const frames = new Set();
          const state = JSON.stringify([streams, p.x, p.y, p.hp]);
          for (const t of [0.16, 0.43, 0.82]) {
            g.clearRect(0, 0, canvas.width, canvas.height);
            g.save();
            g.translate(88, 68);
            paint(t);
            g.restore();
            const frame = canvas.toDataURL();
            if (frame === empty) throw Error(label + ' sem desenho');
            frames.add(frame);
          }
          if (state !== JSON.stringify([streams, p.x, p.y, p.hp])) throw Error(label + ' alterou a partida');
          if (frames.size < 3) throw Error(label + ' sem animação');
          const signature = [...frames].join();
          if (signatures.has(signature)) throw Error(label + ' repetiu outra animação');
          signatures.add(signature);
        };
        for (const [style, names] of Object.entries(kinds)) for (const name of names.split(' ')) {
          const key = 'dex_' + name;
          check(key + ' ' + style, t => {
            if (!legendLook.action(g, { style, key, x: 21, y: 0, k: 1, r: 44 }, t))
              throw Error(key + ' voltou ao efeito comum');
          });
        }
        const key = 'dex_bodyPress';
        p.moves = { [key]: 1 };
        act(key, spawnWild(false, 0, 1, 613, true));
        for (let i = 0; i < 22; i++) {
          clock += 1 / 90;
          tickActions(1 / 90);
        }
        const z = p.moveFields?.find(z => z.key === key && z.ring);
        if (!z?.paint) throw Error('Body Press sem animação de queda');
        check(key, t => z.paint(g, { ...z, born: clock - 0.16 * t, x: 0, y: 0, r: 44 }));
      }
    });
    assert.deepEqual(errors, []);
    console.log('OK · 16 golpes com 27 animações distintas nas duas qualidades');
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
