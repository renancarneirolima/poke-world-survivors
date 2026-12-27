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
      const canvas = cv(370, 204);
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingEnabled = false;
      const blank = canvas.toDataURL();
      const snapshots = {
        dex_beatUp: [2, 8], dex_falseSurrender: [21, 24],
        dex_highJumpKick: [11, 31], dex_jumpKick: [9, 19],
        dex_forcePalm: [2, 6], dex_dynamicPunch: [20, 28],
        dex_flail: [2, 10], dex_boneRush: [4, 12],
        dex_leechLife: [4, 16], dex_furySwipes: [3, 12],
        dex_aerialAce: [5, 18], dex_dualWingbeat: [3, 13],
      };
      if (strikeFx.paint(g, { key: 'other' }) ||
          strikeFx.paint(g, { key: 'dex_highJumpKick', paint() {} })) {
        throw Error('Substituiu uma animação existente');
      }
      starter = 0;
      W = 844;
      H = 390;
      let frames = 0;
      const run = (key, quality, draw) => {
        begin(298, true);
        mobilePrefs.effects = quality;
        p.moves = { [key]: 1 };
        p.angle = 0;
        lab = { key, frames: 0, total: 0, status: 0 };
        const foes = key.endsWith('Kick') ? [[180, 0]] : [[38, 0], [83, -15], [72, 33]];
        for (const [i, [x, y]] of foes.entries()) {
          const e = spawnWild(false, 0, 1, 613, true);
          Object.assign(e, {
            x, y, hp: 1e6, max: 1e6, s: 0, moving: false, types: [],
            practice: { x, y, index: i, damage: 0 },
          });
        }
        act(key, en[0]);
        const seen = new Set();
        for (let i = 1; i <= 90; i++) {
          clock = i / 90;
          tickActions();
          if (!draw || !snapshots[key].includes(i)) continue;
          const before = JSON.stringify(streams);
          g.clearRect(0, 0, canvas.width, canvas.height);
          g.save();
          g.translate(103, 112);
          const z = p.moveFields?.find(o => o.key === key && clock >= o.born && clock < o.until);
          if (!z || !strikeFx.paint(g, z)) throw Error('Sem efeito para ' + key + ' / ' + i);
          g.clearRect(-103, -112, canvas.width, canvas.height);
          paintEarlyMoves(g);
          if (g.getTransform().e !== 103 || g.globalAlpha !== 1) throw Error('Estado do desenho vazou');
          g.restore();
          if (before !== JSON.stringify(streams)) throw Error('Sorteio durante o desenho de ' + key);
          const frame = canvas.toDataURL();
          if (frame === blank || seen.has(frame)) throw Error('Quadro vazio ou repetido em ' + key + ' / ' + i);
          seen.add(frame);
          frames++;
        }
        return JSON.stringify([lab.total, streams, en.map(e => [e.x, e.y, e.practice.damage])]);
      };
      for (const key of Object.keys(snapshots)) {
        for (const quality of [1, 2]) {
          const expected = run(key, quality, false);
          if (run(key, quality, true) !== expected) throw Error('Simulação alterada por ' + key);
        }
      }
      return frames;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, 48);
    console.log(result + ' quadros distintos por sequência, sem alterar os acertos, posições e sorteios.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
