// Exercita a colisão e o desenho no mesmo HTML offline distribuído para jogar.
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    const counts = await page.evaluate(async () => {
      difficulty = 0;
      await document.fonts.ready;
      const count = { base: 0, evolutions: 0, fusions: 0 };
      const arena = cv(420, 174).getContext('2d');
      const misses = [];
      const ready = new Set();
      async function load(id) {
        if (ready.has(id)) return;
        const m = motion(id);
        const clips = new Set([m.walk, m.idle, m.attack, m.melee, m.hurt].filter(Boolean));
        await Promise.all([...clips].map((c) => loadClip(c).decode()));
        ready.add(id);
      }
      await load(613);
      const mud = cv(120), ink = mud.getContext('2d');
      const wave = {moveKey: 'mud', k: 6, x: 60, y: 60, r: 32, angle: 0, age: 0.3, len: 0.85};
      paintBullet(ink, wave);
      const facing = mud.toDataURL();
      wave.angle = Math.PI;
      ink.clearRect(0, 0, 120, 120);
      paintBullet(ink, wave);
      if (mud.toDataURL() === facing || art('mud', 6).toDataURL() === art('coal', 6).toDataURL())
        throw Error('Mud Shot precisa de uma frente orientada e de um ícone próprio');
      // Mantém o ângulo original mesmo ao inverter a velocidade. A arte precisa seguir o voo.
      for (const moveKey of Object.keys(aimedShots)) {
        const shot = { ...wave, moveKey, r: 14, angle: 0, vx: 1, vy: 0 };
        const frame = () => {
          ink.clearRect(0, 0, 120, 120);
          paintBullet(ink, shot);
          return mud.toDataURL();
        };
        const right = frame();
        shot.vx = -1;
        if (right === frame()) throw Error('Direção de voo ignorada em ' + moveKey);
      }
      async function play(key, up, fusion) {
        begin(1951, true);
        const id = ids[starter] + 2;
        await load(id);
        const name = fusion?.id || moveVariant(key) + (up ? ' evoluído' : '');
        const rank = fusion ? 5 : up ? 12 : capFor(key);
        Object.assign(p, {
          id,
          form: 2,
          lv: 28,
          r: bodyRadius(id, true),
          angle: 0,
          hp: 62,
          max: 100,
          moves: { [key]: rank },
          evolved: { [key]: up },
          mods: {},
        });
        if (fusion) p.fusion = { ...fusion, fields: [], next: clock, consumed: [], drain: 0 };
        else if (up) equipmentRank(recipeItems[key], 1);
        else p.mods[key] = [forkChoices(key, 4)[0][0], forkChoices(key, 7)[1]?.[0]].filter(Boolean);
        lab = { key, frames: 0, total: 0, status: 0 };
        for (let i = 0; i < 12; i++) {
          const e = spawnWild(false, 0, 1, 613, true);
          const x = i < 6 ? 20 * (i + 1) : 76 * Math.cos(i),
            y = i < 6 ? -2 : 76 * Math.sin(i);
          Object.assign(e, {
            hp: 1e6,
            max: 1e6,
            x,
            y,
            s: 0,
            moving: false,
            types: [],
            practice: { x, y, index: i + 1, damage: 0 },
          });
        }
        try {
          let putToSleep = false;
          for (let f = 0; f < (key === 'dex_perishSong' ? 360 : 270); f++) {
            trainingStep();
            if (key === 'dex_spore' && en.some(e => e.sleepUntil > clock)) putToSleep = true;
            if (fusion) tickFusion(nearest(p), 1 / 90);
            if (f === 9 || f === 35 || f === 64 || f === 105 || f === 196 || f === 260) playfield(arena);
            if (
              !Number.isFinite(p.x + p.y + p.hp + lab.total) ||
              shots.some((b) => !Number.isFinite(b.x + b.y + b.d + b.vx + b.vy))
            )
              throw Error('valor inválido no quadro ' + f);
          }
          if (key === 'dex_spore' ? !putToSleep : !(lab.total > 0)) misses.push(name);
        } catch (e) {
          throw Error(name + ' ' + e.stack);
        }
        count[fusion ? 'fusions' : up ? 'evolutions' : 'base']++;
      }
      for (const id of Object.keys(specializations)) {
        const key = ['leaf', 'ember', 'gun'].includes(id) ? 'basic' : id === 'whirl' ? 'orbit' : id;
        starter = Object.values(families).findIndex((family, i) => {
          if (!family.sets.flat().includes(key)) return false;
          if (key === 'basic') return ['leaf', 'ember', 'gun'][i % 3] === id;
          return key !== 'orbit' || (i % 3 === 2) === (id === 'whirl');
        });
        if (starter < 0 && extraMoves[key]) starter = 1;
        if (starter < 0) throw Error('Sem parceiro para ' + id);
        await play(key, false);
        if (recipeItems[key]) await play(key, true);
      }
      starter = 1;
      for (const fusion of fusionList) await play('fusion', false, fusion);
      if (misses.length) throw Error('Sem impacto dentro do prazo para ' + misses.join(', '));
      return count;
    });
    if (errors.length) throw Error(errors.join('\n'));
    const expected = 106 + Object.values(require('./catalog.json')).flat().length;
    require('node:assert/strict').deepEqual(counts, { base: expected, evolutions: 53, fusions: 8 });
    console.log('OK ·',counts.base,'golpes, 53 evoluções e 8 fusões com impacto e renderização em 844 × 390');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
