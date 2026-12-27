// Exercita cada golpe no relógio do jogo, inclusive antes do primeiro acerto.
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
      const canvas = cv(520, 400);
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingEnabled = false;
      const blank = canvas.toDataURL();
      const snapshots = {
        vine: [4, 11],
        sludge: [19, 51, 76],
        gust: [13, 30],
        thunder: [9, 24],
      };
      starter = 0;
      W = 844;
      H = 390;
      let frames = 0;
      const run = (key, up, quality, draw) => {
        begin(298, true);
        mobilePrefs.effects = quality;
        p.moves = { [key]: up ? 9 : 1 };
        p.evolved = { [key]: up };
        p.angle = 0;
        lab = { key, frames: 0, total: 0, status: 0 };
        for (const [i, [x, y]] of [[108, 0], [141, -23], [84, 30]].entries()) {
          const e = spawnWild(false, 0, 1, 613, true);
          Object.assign(e, {
            x, y, hp: 1e6, max: 1e6, s: 0, moving: false, types: [],
            practice: { x, y, index: i, damage: 0 },
          });
        }
        act(key, en[0]);
        const preserved = new Set();
        if (key === 'thunder') {
          for (const z of p.moveFields) {
            const paint = z.paint;
            z.paint = (ctx, field) => {
              preserved.add(field.fork ? 'fork' : field.from ? 'bolt' : 'cloud');
              paint(ctx, field);
            };
          }
        }
        const seen = new Set();
        for (let i = 1; i <= 90; i++) {
          clock = i / 90;
          tickActions();
          if (!draw || !snapshots[key].includes(i)) continue;
          const before = JSON.stringify(streams);
          g.clearRect(0, 0, canvas.width, canvas.height);
          g.save();
          g.translate(260, 200);
          paintEarlyMoves(g);
          if (g.getTransform().e !== 260 || g.globalAlpha !== 1) throw Error('Estado do desenho vazou');
          g.restore();
          if (before !== JSON.stringify(streams)) throw Error('Sorteio durante o desenho de ' + key);
          const frame = canvas.toDataURL();
          if (frame === blank || seen.has(frame)) throw Error('Quadro vazio ou repetido em ' + key + ' / ' + i);
          seen.add(frame);
          frames++;
        }
        if (draw && key === 'thunder' && preserved.size !== (up ? 3 : 1)) {
          throw Error('Raio, nuvem ou ramificação ausente');
        }
        return JSON.stringify([lab.total, streams, en.map(e => [e.x, e.y, e.practice.damage])]);
      };
      for (const key of Object.keys(snapshots)) {
        for (const up of [false, true]) {
          for (const quality of [1, 2]) {
            const expected = run(key, up, quality, false);
            if (run(key, up, quality, true) !== expected) throw Error('Simulação alterada por ' + key);
          }
        }
      }
      return frames;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, 36);
    console.log(result + ' quadros distintos por sequência, sem alterar os acertos, posições e sorteios.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
