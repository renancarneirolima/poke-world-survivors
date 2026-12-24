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

    for (let [d, st] of Array.from({ length: 14 }, (_, n) => [0, 1921 + n])) {
      console.log(
        await a.evaluate(
          ([d, st, stop]) => {
            Math.random = rng(st);
            difficulty = d;
            starter = 1;
            begin(st);
            let times = [],
              turn = 0,
              min = 100,
              lv = 0;
            while (clock < stop && ++turn < 60000) {
              if (mode === 'evo') afterEvolution();
              if (mode === 'passive') choosePassive(0);
              if (mode === 'swap') {
                ui.querySelector('.trades button').click();
                continue;
              }
              if (mode === 'pick') {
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
              if (clock >= 136 && clock < 136.025) times.push('136s_' + kills + 'kills_' + p.hp + 'hp');
              if (lv !== p.lv) {
                lv = p.lv;
                if (lv <= 10 || lv === 12 || lv === 14 || lv === 28) times.push(lv + '@' + (clock | 0));
              }
              stick = { dx: Math.cos(clock * 0.93), dy: Math.sin(clock * 0.93) };
              if (p.ult <= 0 && clock > 2) superMove();
              step(0.025);
              min = Math.min(min, p.hp);
            }
            if (!Number.isFinite(p.hp + clock + lv + kills) || turn >= 60000)
              throw Error('Simulação inválida ' + st);
            return JSON.stringify({
              difficulty: d,
              seed: st,
              min,
              hp: p.hp,
              mode,
              time: clock | 0,
              kills,
              lv,
              times: stop > 60 ? times.join(' ') : times[1],
              bosses: defeated,
              moves: stop > 60 ? p.moves : undefined,
              evo: stop > 60 ? p.evolved : undefined,
            });
          },
          [d, st, Number(process.env.SECONDS_TO_PLAY || 260)],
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
