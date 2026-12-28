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
    const result = await page.evaluate(() => {
      function check(ok, label) { if (!ok) throw Error(label); }
      const storage = 'pws.camp.v1';
      const dt = 1 / 90;
      const advance = n => { for (let j = 0; j < n; j++) step(dt); };
      const skip = seconds => { clock += seconds; step(dt); };
      const draw = () => playfield(ctx);
      localStorage.setItem(storage, JSON.stringify({ money: 5000 }));
      check(camp.buy('rank', 0) && camp.buy('item', 1) && camp.arm(1), 'Compras');
      setDifficulty(3);
      choose(1);
      const initial = localStorage.getItem(storage);
      const replay = savedRun;
      openCamp(4);
      ui.querySelector('[onclick="rush.open()"]').click();
      check(ui.querySelectorAll('[onclick^="rush.start("]:disabled').length === 3, 'Requisitos de capturas');
      rush.start(2);
      check(!rush.active, 'Desafio sem capturas');
      ui.querySelector('[onclick="rush.start(0)"]').click();
      check(rush.active && rifts.active && !progressAllowed() && !tape && !p.training, 'Ensaio');
      check(p.lv === 25 && p.form === 2 && p.id === 6 && Object.keys(p.moves).length === 6 &&
        p.moves.basic === moveLimit && !p.expedition, 'Golpes e forma final');
      draw();
      advance(155);
      check(!boss && !en.length && rifts.time > 1.6, 'Tempo de abertura');
      advance(15);
      check(boss?.id === 95 && !boss.xp && en.length === 1, 'Onix');
      draw();
      p.inv = 120;
      advance(300);
      check(boss.hp < boss.max && en.length === 1 && mode === 'play', 'Dano real sem horda');
      p.hp = 0.5 * p.max;
      const kill = () => damage(boss, 1e8, 1, false, true, null);
      kill();
      step(dt);
      check(!boss && !loot.length && Math.abs(p.hp - 0.8 * p.max) < 0.5, 'Descanso e cura');
      skip(3.3);
      check(!boss, 'Sem aparição durante o descanso');
      skip(0.2);
      skip(1.81);
      check(boss?.id === 143, 'Snorlax');
      kill();
      step(dt);
      skip(3.51);
      skip(1.81);
      check(boss?.id === 720 && boss.legend.stage === 0, 'Hoopa');
      rush.cast(boss, 0);
      draw();
      check(boss.legend.portals.length === 3, 'Portais');
      skip(0.9);
      check(shots.some(s => s.bad), 'Rajada entre anéis');
      kill();
      check(boss.legend.stage === 1, 'Transição de Hoopa');
      skip(1.22);
      rush.cast(boss, 0);
      check(boss.legend.queue.length, 'Projéteis fecham o cerco');
      draw();
      kill();
      skip(1.22);
      check(boss.legend.stage === 2, 'Fase final de Hoopa');
      rush.cast(boss, 0);
      const z = boss.legend.zones.find(z => z.kind === 'blast');
      check(z.spots.length === 3 && !legendHits(z, z.spots[0]) && legendHits(z, { x: 0, y: 0 }), 'Abrigos');
      rush.cast(boss, 0);
      check(traps.filter(t => t.fromBoss).length >= 6, 'Punhos');
      draw();
      kill();
      step(dt);
      check(!rush.active && !rifts.active && difficulty === 3 && mode === 'rushEnd', 'Ensaio concluído');
      check(localStorage.getItem(storage) === initial && !camp.caught(720) && replay === savedRun, 'Ensaio isolado');
      const account = JSON.parse(initial);
      account.seen = Object.fromEntries(bossRoster.map(({id}) => [id, 3]));
      localStorage.setItem(storage, JSON.stringify(account));
      rush.open();
      check(!ui.querySelector('[onclick^="rush.start("]:disabled'), 'Níveis liberados');
      for (let i = 1; i <= 3; i++) {
        const count = [0, 4, 7, 10][i];
        const order = rush.lineup(i, 55).map(e => e.id);
        check(order.length === count + 1 && new Set(order).size === count + 1 && order.at(-1) === 720,
          'Sorteio sem repetição');
        rush.start(i);
        check(p.lv === [0, 25, 35, 45][i] && difficulty === i, 'Nível do parceiro');
        let hp = 0;
        p.inv = 600;
        for (let j = 0; j <= count; j++) {
          skip(1.81);
          check(!!boss && boss.max > hp && (j === count) === (boss.id === 720), 'PV crescentes');
          hp = boss.max;
          draw();
          for (let stage = 0; stage < 3; stage++) {
            check(boss.legend.stage === stage, 'Fase protegida');
            kill();
            if (stage < 2) skip(boss.legend.opens - clock + 0.01);
          }
          step(dt);
          if (j < count) skip(3.51);
        }
        check(!rush.active && Number.isFinite(rush.best(i)) && difficulty === 3, 'Recorde e preferências');
        check(camp.caught(720) && camp.data.armed[1] && camp.data.money === account.money,
          'Somente Hoopa entra na coleção');
      }
      check(camp.buddy(720), 'Hoopa acompanhante');
      rush.open();
      rush.start(1);
      p.hp = 0;
      step(dt);
      check(!rush.active && !rifts.active && mode === 'rushEnd', 'Derrota');
      rush.start(1);
      confirmExit();
      ui.querySelectorAll('button')[1].click();
      check(mode === 'menu' && !rush.active && !rifts.active && difficulty === 3 && replay === savedRun,
        'Desistência devolve controle ao menu');
      begin(5858);
      check(progressAllowed() && p.buddy?.id === 720 && tape?.camp.items.includes(1),
        'Partida normal depois da sequência');
      return journalName(720);
    });
    assert.equal(result, 'Hoopa');
    assert.deepEqual(errors, []);
    console.log('OK · Anéis de Hoopa, ensaio, 3 níveis, fases, abrigos, recordes, captura e isolamento da campanha');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
