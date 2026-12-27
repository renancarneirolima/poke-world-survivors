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
      const canvas = cv(600, 418);
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingEnabled = false;
      const blank = canvas.toDataURL();

      const idsSeen = new Set();
      const touched = new Set();
      W = 844;
      H = 390;
      const run = (n, key, quality) => {
        starter = n;
        begin(323, true);
        mobilePrefs.effects = quality;
        Object.assign(p, {
          form: 2, lv: 28, id: ids[n] + 2, angle: 0, moves: { [key]: 1 }, evolved: {}, mods: {},
          hp: 65, max: 100,
        });
        lab = { key, frames: 0, total: 0, status: 0 };
        const long = ['sniper', 'electro', 'pins', 'flower', 'venom', 'aria', 'shackle'].includes(key);
        for (let i = 0; i < 6; i++) {
          const e = spawnWild(false, 0, 1, 613, true);
          const x = (long ? 172 : 37) + 14 * i, y = i === 0 ? 0 : (i % 2 ? 20 : -20);
          Object.assign(e, {
            x, y, hp: 1e6, max: 1e6, s: 0, moving: false, types: [],
            practice: { x, y, index: i, damage: 0 },
          });
        }
        const shown = new Set();
        function sample(tag, draw) {
          if (shown.has(tag)) return;
          const before = JSON.stringify(streams);
          g.clearRect(0, 0, canvas.width, canvas.height);
          g.save();
          g.translate(245, 224);
          const used = draw();
          g.restore();
          if (JSON.stringify(streams) !== before) throw Error('Sorteio durante o desenho de ' + tag);
          if (!used || canvas.toDataURL() === blank) return;
          shown.add(tag);
          touched.add(tag);
        }
        for (let frame = 0; frame < 240; frame++) {
          trainingStep();
          if (frame % 3 !== 2) continue;
          if (key === 'trail' || key === 'turn') sample(key + '/corrida', () => partnerFx.movement(g));
          for (const z of p.moveFields || []) {
            if (clock < z.born || z.dead || z.until <= clock) continue;
            sample(key + '/campo', () => partnerFx.paint(g, z));
          }
          for (const b of shots) sample(key + '/tiro', () => partnerFx.draw(g, b));
          for (const v of effects) sample(key + '/' + v.style, () => {
            g.translate(v.x, v.y);
            g.rotate(v.a);
            return partnerFx.action(g, v, (clock - v.start) / v.time);
          });
          if (key === 'orbit' && n % 3 === 2 && orbCount()) sample('whirl', () => {
            partnerFx.whirl(g);
            return true;
          });
        }
        return [...shown].sort().join(',');
      };
      for (let n = 0; n < 27; n++) {
        for (const key of families[n].sets.flat()) {
          const id = key === 'basic' || key === 'orbit' ? key + (n % 3) : key;
          if (idsSeen.has(id)) continue;
          idsSeen.add(id);
          const full = run(n, key, 1);
          const lean = run(n, key, 2);
          if (full !== lean) throw Error('Cobertura gráfica reduzida em ' + key + ' ' + full + '/' + lean);
        }
      }
      // Em raios iguais, desconsiderar toda a cor para detectar se duas
      // animações voltarem a compartilhar apenas a mesma silhueta.
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        const shapes = new Set();
        for (const key of ['brine', 'eruption', 'future', 'aria', 'step', 'self', 'charge']) {
          for (const progress of [0.2, 0.52, 0.76]) {
            g.clearRect(0, 0, canvas.width, canvas.height);
            g.save();
            g.translate(120, 200);
            const v = { key, k: techniques[key].k, style: 'ring', r: 54 };
            if (!partnerFx.action(g, v, progress)) throw Error('Impacto ausente ' + key);
            g.restore();
            const data = g.getImageData(0, 0, 240, 270).data;
            let mask = '';
            for (let j = 3; j < data.length; j += 4) mask += data[j] ? '1' : '0';
            if (!mask.includes('1') || shapes.has(mask)) throw Error('Silhueta repetida em ' + key);
            shapes.add(mask);
          }
        }
      }
      return { count: idsSeen.size, used: [...touched] };
    });
    assert.deepEqual(errors, []);
    assert.equal(result.count, 65);
    const expected = [
      'aria/ring', 'aria/tiro', 'blade/campo', 'brine/mark', 'brine/ring', 'cannon/tiro',
      'charge/ring', 'cold/campo', 'crunch/campo', 'crunch/mark', 'drum/campo', 'echoed/ring',
      'electro/tiro', 'eruption/mark', 'eruption/ring', 'flower/tiro', 'focus/campo', 'future/mark',
      'future/ring', 'gyro/campo', 'hammer/mark', 'hammer/root', 'hex/mark', 'ice/tiro',
      'kick/campo', 'lariat/cut', 'leech/mark', 'mach/campo', 'mach/tiro', 'petals/campo',
      'pins/tiro', 'psybeam/tiro', 'psyshock/tiro', 'quick/beam', 'rock/campo', 'rock/mark',
      'roost/ring', 'self/ring', 'shackle/tiro', 'shell/campo', 'shuriken/tiro', 'sniper/mark',
      'sniper/tiro', 'solar/campo', 'solar/mark', 'song/tiro', 'spikes/campo', 'spin/campo',
      'step/ring', 'stones/campo', 'sucker/cut', 'tail/cut', 'thrash/campo', 'tornado/tiro',
      'trail/corrida', 'turn/corrida', 'venom/tiro', 'voice/tiro', 'whirl',
    ];
    assert.deepEqual(result.used.sort(), expected);
    const moves = new Set(result.used.map(item => item.split('/')[0]));
    console.log('OK · ' + moves.size + ' golpes, ' + result.used.length + ' efeitos nos dois perfis, 65 formas básicas.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
