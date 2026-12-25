// Teste da versão empacotada em perfil local temporário, com a tela parada entre os passos.
const { chromium } = require('playwright-core');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const a = await browser.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    a.on('pageerror', (err) => {
      console.error(err.message);
      process.exitCode = 1;
    });
    await a.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    await a.goto(pathToFileURL(path.join(__dirname, '..', 'Poke World Survivors.html')).href);
    console.log(
      await a.evaluate(async () => {
        function check(test, label) {
          if (!test) throw Error(label);
        }
        await document.fonts.ready;
        openCamp(0);
        campAction('gift');
        check(camp.data.money === 250, 'presente');
        campAction('outbreak');
        openCamp(1);
        campAction('buy', 'rank', 0);
        const id = camp.today();
        begin(231);
        take(0);
        check(p.outbreak === id, 'surto');
        const max = p.max;
        camp.knockout({ id: 10, shiny: true });
        camp.rollEgg('chest');
        p.expedition.distance = 16 * unitScale * 8000;
        end(false);
        openCamp(5);
        check(camp.data.eggs.length === 1, 'ovo de baú');
        check(!$('.camp-list .cash').disabled, 'passos do ovo');
        campAction('hatch', 0);
        check(camp.data.hatched === 1, 'nascimento');
        openCamp(3);
        campAction('buddy', 10);
        menu();
        begin(2);
        take(0);
        check(p.max === max && p.buddy.id === 10 && dist(p, p.buddy) > 30, 'acompanhante');
        clock = secretArea.due(mapSeed) + 0.1;
        secretArea.tick(0.1);
        const door = secretArea.marks()[0];
        check(door, 'entrada secreta');
        p.x = door.x;
        p.y = door.y;
        secretArea.tick(0.1);
        for (let n = 0; n < 1080; n++) {
          clock += 1 / 90;
          secretArea.tick(1 / 90);
          if (n % 120 === 0) playfield(ctx);
        }
        menu();
        begin(35);
        take(0);
        p.inv = 900;
        for (const id of specialWild) {
          const e = spawnWild(false, 0, 85, id);
          e.traitWait = 0;
          e.x = p.x + 90;
          e.y = p.y;
          for (let n = 0; n < 145; n++) {
            clock += 1 / 90;
            opponents(1 / 90);
            project(1 / 90);
            if (n % 50 === 0) playfield(ctx);
          }
          en = [];
          shots = [];
          traps = [];
        }
        const triosSeen = new Set(),
          guests = new Set();
        for (let i = 0; i < 10000; i++) {
          mapSeed = i;
          triosSeen.add(threatFor(2).id);
          const guest = mythicalGuest();
          if (guest) guests.add(guest.id);
        }
        check(triosSeen.size === 3 && guests.size === 3, 'encontros por semente');
        const seedWithGuest = Array.from({ length: 100 }, (_, i) => i).find((i) => seed(i, 702) < 0.1);
        menu();
        begin(seedWithGuest);
        take(0);
        p.inv = 9999;
        clock = 900;
        nextBoss = 900;
        beginBoss();
        check(en.some((e) => e.mythical) && boss.id === 150, 'entrada simultânea');
        playfield(ctx);
        let phases = 0;
        for (const spec of bossRoster) {
          en = [];
          shots = [];
          traps = [];
          clock = 970;
          const b = spawnChief(spec, 2, 0, 128);
          boss = b;
          if (!b.legend) continue;
          for (const stage of [1, 2]) {
            openLegendPhase(b, stage);
            clock = b.legend.opens + 0.01;
            legendSpecial(b);
            phases++;
            for (let i = 0; i < 100; i++) {
              clock += 0.04;
              stepLegend(b);
              project(0.04);
              if (i % 12 === 0) playfield(ctx);
            }
          }
        }
        check(phases === 28, 'fases dos chefes');
        return 'OK · Base, incubadora, companheiro, zona secreta, 11 traços, 3 trios, 3 míticos e 28 fases especiais';
      }),
    );
  } finally {
    await browser.close();
  }
})();
