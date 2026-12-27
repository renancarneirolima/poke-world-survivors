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
      const names = ['forcePalm', 'dig', 'twister', 'sandTomb', 'meteorMash', 'dynamicPunch',
        'furyCutter', 'sacredSword', 'snarl', 'flail', 'overdrive', 'gigatonHammer', 'bitterBlade',
        'perishSong', 'weatherBall', 'crossPoison', 'playRough', 'waterfall', 'lastResort', 'powderSnow',
        'flareBlitz', 'dazzlingGleam', 'appleAcid'];
      const variants = ['weatherBall:sun', 'weatherBall:rain', 'weatherBall:snow', 'weatherBall:sand', 'lastResort:nova'];
      const unique = new Set();
      for (const name of [...names, ...variants]) {
        const [id, variant] = name.split(':');
        const key = 'dex_' + id;
        begin(125, true);
        p.moves = { [key]: 7 };
        if (variant === 'nova') Object.assign(p.moves, { basic: 1, orbit: 1, bolt: 1, wisp: 1 });
        else if (variant) sky = { id: variant };
        lab = { key, frames: 0, total: 0, status: 0 };
        const e = spawnWild(false, 0, 1, 613, true);
        Object.assign(e, { x: 42, y: 0, s: 0, hp: 1e6, max: 1e6, types: [],
          practice: { x: 42, y: 0, index: 1, damage: 0 } });
        act(key, e);
        if (variant && variant !== 'nova') sky = null;
        const frames = [new Set(), new Set()];
        const trail = id === 'powderSnow' || id === 'flareBlitz';
        const arrival = ['weatherBall', 'appleAcid', 'lastResort'].includes(id);
        for (let tick = 1; tick <= 180 && frames[0].size < 7; tick++) {
          clock = tick / 90;
          if (trail && tick === 1) p.x += 45;
          tickActions();
          if (trail && !p.moveFields?.some(z => z.pool && z.paint === familyLook.trail)) continue;
          if (id === 'dig' && !p.moveFields?.some(z => z.paint === familyLook.dig)) continue;
          if (arrival && !effects.some(v => v.key === key)) continue;
          const state = JSON.stringify([streams, clock, p.x, p.y, p.hp, e.hp, lab.total]);
          for (const quality of [1, 2]) {
            mobilePrefs.effects = quality;
            g.clearRect(0, 0, c.width, c.height);
            g.save();
            g.translate(240, 180);
            paintEarlyMoves(g);
            paintActions(g);
            g.restore();
            const frame = c.toDataURL();
            if (frame !== blank) frames[quality - 1].add(frame);
          }
          if (state !== JSON.stringify([streams, clock, p.x, p.y, p.hp, e.hp, lab.total]) || !g.getTransform().isIdentity)
            throw Error('Desenho alterou a partida em ' + name);
        }
        if (frames.some(group => group.size < 4)) throw Error('Animação incompleta em ' + name);
        const image = [...frames[0]][2];
        if (unique.has(image)) throw Error('Efeito repetido em ' + name);
        unique.add(image);
      }
      return unique.size;
    });
    assert.deepEqual(errors, []);
    assert.equal(result, 28);
    console.log('OK · 23 golpes e cinco variações de clima e potência em dois níveis de detalhe');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
