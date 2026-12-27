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
      function image(draw) {
        const state = JSON.stringify([streams, p.hp, p.x, p.y]);
        g.clearRect(0, 0, c.width, c.height);
        g.save();
        g.translate(150, 120);
        draw();
        g.restore();
        if (state !== JSON.stringify([streams, p.hp, p.x, p.y]) || !g.getTransform().isIdentity)
          throw Error('Desenho alterou a partida ou a câmera');
        return c.toDataURL();
      }
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        for (const key of ['needles', 'hornDrill', 'drill']) {
          starter = key === 'needles' ? 15 : key === 'drill' ? 11 : 0;
          begin(191, true);
          p.moves = { [key]: 1 };
          lab = { key, frames: 0, total: 0, status: 0 };
          const e = spawnWild(false, 0, 1, 613, true);
          Object.assign(e, { x: 60, y: 0, hp: 1e6, max: 1e6, types: [], practice: { x: 60, y: 0, index: 1, damage: 0 } });
          act(key, e);
          if (key === 'needles') {
            shots.length = 0;
            const shell = () => partnerFx.thorns(g);
            const first = image(shell);
            const until = p.thornsUntil;
            function bar() {
              playfield(g);
              return g.getImageData(160 + p.x - 19, 96 + p.y + 9, 38, 6).data.join();
            }
            for (const opacity of [0, 1, 2]) {
              mobilePrefs.opacity = opacity;
              const shielded = bar();
              p.thornsUntil = 0;
              if (shielded !== bar()) throw Error('Espinhos cobriram a barra de vida');
              p.thornsUntil = until;
            }
            mobilePrefs.opacity = 0;
            clock = p.thornsUntil - 0.075;
            if (first === blank || first === image(shell)) throw Error('Carapaça estática');
            clock = p.thornsUntil;
            if (image(shell) !== blank) throw Error('Carapaça depois da proteção');
          } else if (key === 'drill') {
            const b = shots[0];
            if (!b?.drillSpeed) throw Error('Velocidade inicial da broca ausente');
            const frame = () => paintBullet(g, b);
            const free = image(frame);
            b.vx *= 0.4;
            b.vy *= 0.4;
            if (free === image(frame)) throw Error('Perfuração sem faíscas');
          } else {
            const bore = () => paintEarlyMoves(g);
            const frames = new Set();
            for (let i = 1; i <= 55; i++) {
              clock = i / 90;
              tickActions();
              if (i % 8 === 0) frames.add(image(bore));
            }
            if (frames.size !== 6 || frames.has(blank)) throw Error('Broca imóvel');
            if (!effects.some(v => v.key === key && v.style === 'ring') || image(() => paintActions(g)) === blank)
              throw Error('Faltou o impacto final');
          }
        }
      }
      return true;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, true);
    console.log('OK · Needle Arm, Horn Drill e Drill Peck nos dois níveis de detalhe');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
