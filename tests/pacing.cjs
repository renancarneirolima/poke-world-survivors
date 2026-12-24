// O teste usa entradas de direção e estatísticas reais, sem alterar PV ou XP.
process.chdir(require('node:path').join(__dirname, '..'));
const pw = require('playwright-core'),
  { pathToFileURL } = require('url'),
  path = require('path');
(async () => {
  const browser = await pw.chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const a = await browser.newPage({ viewport: { width: 1440, height: 810 } });
    a.on('pageerror', (e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
    await a.addInitScript(() => {
      window.requestAnimationFrame = (f) => {
        window.renderFrame = f;
        return 1;
      };
    });
    await a.goto(pathToFileURL(path.resolve(process.env.GAME || 'Poke World Survivors.html')).href);
    await a.evaluate(async () => {
      await document.fonts.ready;
      Math.random = rng(1920);
      window.tStamp = 1000;
      window.anim = () => {
        tStamp += 1000 / 24;
        renderFrame(tStamp);
      };
      anim();
    });

    const runs = process.argv.includes('--rotas')
      ? [0, 2].flatMap((d) =>
          [0, 1, 2].flatMap((id) => ['explorar', 'defender', 'fugir'].map((route) => [d, 1934, id, route])),
        )
      : Array.from({ length: 14 }, (_, n) => [0, 1921 + n, 1, 'controle']);
    for (const [d, st, id, route] of runs) {
      console.log(
        await a.evaluate(
          ([d, st, id, route, stop]) => {
            Math.random = rng(st);
            difficulty = d;
            starter = id;
            begin(st);
            const distinct = new Set();
            const snapshots = [],
              milestones = [49, 69, 86, 114, 148, 172];
            let bossDuration = null,
              bossSeen = 0,
              bossSteps = 0;
            let times = [],
              turn = 0,
              min = 100,
              lv = 0;
            const budget = Math.ceil(stop * 100) + 5000;
            while (clock + 1e-8 < stop && ++turn < budget) {
              if (mode === 'evo') afterEvolution();
              if (mode === 'passive') choosePassive(0);
              if (mode === 'swap') {
                ui.querySelector('.trades button').click();
                continue;
              }
              if (mode === 'pick') {
                for (const key of opts) distinct.add(key);
                const select = offer.cards.findIndex((c) => c.evolve || c.free);
                const opt = [
                  'hp',
                  ...pairedItems(),
                  'orbit',
                  'ball',
                  'basic',
                  'wisp',
                  'dragon',
                  'band',
                  opening(),
                ].find(
                  (k) =>
                    opts.includes(k) && (k === 'hp' ? p.hp < 55 : k === 'basic' || (!levelOf(k) && k !== 'hp')),
                );
                take(offer.branch ? 0 : select >= 0 ? select : opt ? opts.indexOf(opt) : 0);
                continue;
              }
              if (mode !== 'play') break;

              if (lv !== p.lv) {
                lv = p.lv;
                times.push(lv + '@' + (clock | 0));
              }
              const direction =
                route === 'explorar'
                  ? (Math.floor(clock / 6) * Math.PI) / 2
                  : route === 'fugir'
                    ? Math.sin(clock * 0.25) * 0.7
                    : clock * 0.93;
              stick =
                route === 'defender' && clock % 8 > 1
                  ? null
                  : { dx: Math.cos(direction), dy: Math.sin(direction) };
              if (p.ult <= 0 && clock > 2) superMove();
              step(1 / 90);
              if (clock + 1e-8 >= milestones[snapshots.length])
                snapshots.push({ t: milestones[snapshots.length], lv: p.lv, hp: p.hp, kills });
              if (boss?.index === 0) {
                bossSteps++;
                if (inFieldView(boss)) bossSeen++;
              }
              if (defeated && bossDuration === null) bossDuration = +(clock - tape.firstBoss).toFixed(2);
              min = Math.min(min, p.hp);
            }
            if (!Number.isFinite(p.hp + clock + lv + kills) || turn >= budget)
              throw Error('Simulação inválida ' + st);
            return JSON.stringify({
              partner: names[starter],
              route,
              difficulty: d,
              seed: st,
              min,
              hp: p.hp,
              mode,
              time: Math.floor(clock + 1e-8),
              kills,
              lv,
              times: stop > 60 ? times.join(' ') : times[1],
              bosses: defeated,
              snapshots,
              bossVisible: bossSteps ? Math.round((100 * bossSeen) / bossSteps) : null,
              firstBoss: tape.firstBoss === null ? null : Math.floor(tape.firstBoss),
              bossDuration,
              cards: distinct.size,
              groundXP: runSnapshot(tape).fieldXp,
              collected: tape.xp,
              lastHits: p.recentHits?.map((h) => h.source),
              moves: stop > 60 ? p.moves : undefined,
              evo: stop > 60 ? p.evolved : undefined,
            });
          },
          [d, st, id, route, Number(process.env.SECONDS_TO_PLAY || 260)],
        ),
      );
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
