// Exercita os 48 lendários em kits de seis golpes e confere se o desenho altera a simulação.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(path.resolve(file)).href, {
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    });
    const tests = await page.evaluate(async () => {
      difficulty = 0;
      starter = 1;
      await document.fonts.ready;
      const list = extraKeys().filter((k) => extraMoves[k].group === 'legend');
      const arena = cv(420, 174).getContext('2d');
      for (const id of [4, 6, 613]) {
        const m = motion(id);
        await Promise.all(
          [...new Set([m.walk, m.idle, m.attack, m.melee, m.hurt].filter(Boolean))].map((c) =>
            loadClip(c).decode(),
          ),
        );
      }
      const companions = [
        'protect',
        'dragonPulse',
        'dex_dig',
        'fly',
        'rainDance',
        'ice',
        'dex_ironTail',
        'dex_crossChop',
        'quake',
        'dex_gigatonHammer',
        'dex_iceBall',
        'dex_thunderPunch',
      ];
      function match(seed, keys, render) {
        begin(seed, true);
        Object.assign(p, {
          id: 6,
          form: 2,
          lv: 28,
          r: bodyRadius(6, true),
          angle: 0,
          hp: 67,
          max: 100,
          mods: {},
          moves: {},
          evolved: {},
          dice: 1,
        });
        for (const [i, k] of keys.entries()) {
          p.moves[k] = capFor(k);
          p.mods[k] = [forkChoices(k, 4)[i % 2][0], forkChoices(k, 7)[(i >> 1) % 2]?.[0]].filter(Boolean);
        }
        lab = { key: keys[0], frames: 0, total: 0, status: 0 };
        for (let i = 0; i < 12; i++) {
          const e = spawnWild(false, 0, 1, 613, true);
          const x = i < 6 ? 22 * (i + 1) : 99 * Math.cos(i),
            y = i < 6 ? -3 : 99 * Math.sin(i);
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
          if (i === 5) e.big = true;
        }
        // Drenagem pode restaurar vida com a própria explosão do escudo.
        let blocks = 0;
        for (let f = 0; f < 630; f++) {
          trainingStep();
          if (p.legendShield?.until > clock && !blocks) {
            p.inv = 0;
            const before = p.hp;
            damage(p, 5, 4, false, false, { types: [1] }, en[0]);
            if (p.hp < before || p.legendShield)
              throw Error('Burning Bulwark não bloqueou o primeiro impacto');
            blocks++;
          }
          if (render && f % 39 === 8) playfield(arena);
          if (
            !Number.isFinite(p.x + p.y + p.hp + lab.total) ||
            shots.some((b) => !Number.isFinite(b.x + b.y + b.d + b.vx + b.vy)) ||
            effects.some((e) => !Number.isFinite(e.x + e.y + e.r)) ||
            p.moveFields?.some((z) => !Number.isFinite(z.x + z.y + z.r))
          )
            throw Error('Valor inválido nos golpes ' + keys.join(',') + ' quadro ' + f);
        }
        for (const k of keys.filter((k) => extraMoves[k]?.group === 'legend')) {
          endMove(k);
          delete p.moves[k];
          if (
            p.legendShield?.key === k ||
            p.legendCounts?.[k] ||
            delayed.some((d) => d.key === k) ||
            shots.some((s) => s.moveKey === k) ||
            p.moveFields?.some((z) => z.key === k) ||
            p.ongoingMoves?.some((z) => z.key === k)
          )
            throw Error('Resíduo de ' + k);
        }
        return [lab.total, p.hp, blocks];
      }
      let verified = 0,
        blocks = 0;
      for (let i = 0; i < list.length; i += 4) {
        const kit = [...list.slice(i, i + 4), 'basic', companions[(i / 4) % companions.length]];
        const a = match(400 + i, kit, true);
        const b = match(400 + i, kit, false);
        if (a[0] <= 0 || a.join() !== b.join())
          throw Error('Divergência ' + kit.join(',') + ' ' + a + ' <> ' + b);
        verified++;
        blocks += a[2];
      }
      return { legend: list.length, verified, blocks };
    });
    assert.deepEqual(tests, { legend: 48, verified: 12, blocks: 1 });
    assert.deepEqual(errors, []);
    console.log(
      'OK · 48 lendários em 12 kits com e sem renderização, escudo, limpeza ao esquecer e simulação reproduzível',
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
