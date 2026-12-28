const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      const check = (ok, label) => { if (!ok) throw Error(label); };
      const stepTime = 1 / 90;
      const first = {};
      let invitations = 0;
      p = { id: 1 };
      for (mapSeed = 1; mapSeed < 5001; mapSeed++) {
        const test = duels.plan(camp.load());
        if (!test) continue;
        invitations++;
        first[test.id] ||= mapSeed;
        check(!test.again && duels.valid(test), 'Primeiro encontro');
      }
      check(invitations > 1350 && invitations < 1650 && Object.keys(first).length === 3, '30% de sorteios');
      function start(id) {
        starter = 1;
        begin(first[id]);
        while (mode === 'pick') take(0);
        check(p.justice?.id === id && p.justice.shiny === false, 'Espada e cor iniciais ' + id);
        const q = p.justice;
        p.roam = null;
        nextBoss = 300;
        clock = 180;
        for (let i = 0; i < 1200 && q.stage === 'hidden'; i++) {
          const x = Math.floor((seed(i, id) - 0.5) * 36000);
          const y = Math.floor((seed(i, id + 10) - 0.5) * 36000);
          biome = biomeAt(x, y);
          if (!q.biomes.includes(biome.id)) continue;
          p.x = x;
          p.y = y;
          clock += 1;
          q.retry = 0;
          duels.tick(5.8);
          duels.tick(0.21);
        }
        check(q.stage === 'waiting' && duels.marks().length === 1, 'Espera no bioma ' + id);
        p.x = q.x;
        p.y = q.y;
        duels.tick(1.19);
        check(!rifts.active, 'Espera no círculo');
        playfield(ctx);
        duels.tick(0.02);
        check(rifts.active && q.stage === 'fight' && boss.id === id && en.length === 1 && !boss.xp,
          'Arena sem horda ' + id);
        p.x = 270;
        rifts.bound(p);
        check(p.x < 200 && rifts.time === clock, 'Limite do duelo e tempo');
        p.x = 0;
        p.y = 28;
        playfield(ctx);
        return q;
      }
      function drawPatterns() {
        p.inv = 900;
        boss.sword.next = clock;
        duels.move(boss, stepTime);
        check(boss.legend.zones.length, 'Ataque especial');
        playfield(ctx);
      }
      const skip = n => { clock += n; rifts.fight(); };
      let q = start(638);
      p.hp = p.max * 0.29;
      skip(0.1);
      check(!rifts.active && !camp.caught(638), 'Abaixo de 30% dos PV');
      q = start(638);
      drawPatterns();
      for (let t = 0; t < 480; t++) step(stepTime);
      check(boss && boss.hp < boss.max && en.length === 1 && p.justice.stage === 'fight',
        'Simulação do duelo com ataques automáticos');
      const then = clock;
      p.hp = p.max * 0.31;
      skip(25);
      check(!rifts.active && camp.caught(638) && clock === then + 25, 'Cobalion por resistência');
      q = start(639);
      drawPatterns();
      skip(32);
      check(!rifts.active && !camp.caught(639), 'Terrakion fugiu');
      q = start(639);
      damage(boss, 1e6, 1, false, true, null);
      skip(0.1);
      check(camp.caught(639) && !camp.caught(647), 'Nocaute de Terrakion');
      q = start(640);
      drawPatterns();
      for (let i = 0; i < 6; i++) {
        check(q.mark && dist(p, q.mark) > 120, 'Folha distante');
        p.x = q.mark.x;
        p.y = q.mark.y;
        skip(0.5);
      }
      check(!rifts.active && camp.caught(640) && camp.caught(647), 'Virizion e Keldeo');
      check(camp.buddy(647), 'Keldeo pode acompanhar');
      finishTape(false);
      check(validRecording(savedRun) && !validRecording({ ...savedRun, camp: { ...savedRun.camp,
        duel: { id: 647, again: true } } }), 'Validação de replay');
      const seen = JSON.stringify(camp.data.seen);
      startPlayback();
      check(p.justice.id === 640 && !p.justice.shiny && p.watching, 'Replay usa a tentativa original');
      check(!camp.sword(638, true) && !camp.data.shiny[638], 'Replay não concede vitória');
      exitFilm();
      openCamp(0);
      check(ui.textContent.includes('Keldeo capturado'), 'Acompanhamento na Base');
      openCamp(4);
      rush.start(1);
      check(rush.active, 'Anéis liberados com quatro capturas');
      p.inv = 999;
      for (let i = 0; i < 4; i++) {
        clock += 1.81;
        step(stepTime);
        check(boss.sword && boss.id === [638,639,640,647][i], 'Espada nos anéis');
        drawPatterns();
        damage(boss, 1e7, 2, false, true, null);
        step(stepTime);
        clock += 3.51;
        step(stepTime);
      }
      check(JSON.stringify(camp.data.seen) === seen, 'Os anéis não concedem as capturas do duelo');
      menu();
      let repeats = 0, shiny = 0;
      for (mapSeed = 1; mapSeed <= 8000; mapSeed++) {
        const cfg = duels.plan(camp.data);
        if (!cfg) continue;
        check(cfg.again, 'Reencontro');
        repeats++;
        duels.init(cfg);
        if (p.justice.shiny) shiny++;
      }
      check(shiny / repeats > 0.08 && shiny / repeats < 0.12, '10% de reencontros shiny');
    });
    assert.deepEqual(errors, []);
    console.log('OK · Espadas da Justiça, defesa, prazo, folhas, presente de Keldeo, Anéis, shiny e replay');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
