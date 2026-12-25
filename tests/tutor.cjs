// Tela de escolha, cancelamento, substituição, coleta, treino e restauração da fita.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    await page.goto(
      process.env.PWS_URL || pathToFileURL(path.join(__dirname, '..', 'Poke World Survivors.html')).href,
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      const check = (ok, why) => {
        if (!ok) throw Error(why);
      };
      starter = 8;
      difficulty = 0;
      learnGuide();
      check(
        ui.textContent.includes('Thousand Arrows') &&
          ui.textContent.includes('Dragon Pulse') &&
          ui.textContent.includes('Articuno'),
        'guia',
      );
      menu();
      begin(1928);
      take(0);
      hold();
      check(!ui.querySelector('.lessons'), 'tutor precoce');
      resume();
      p.form = 1;
      p.lv = 12;
      hold();
      const list = ui.querySelector('.lessons');
      list.open = true;
      check(list.querySelectorAll('button').length === extraKeys().length - 12, 'lista sem MT de chefe');
      check(ui.scrollWidth <= innerWidth + 1, 'painel de pausa maior que a tela');
      chooseLesson('iceBeam');
      check(mode === 'pause', 'MT do chefe não gasta aula');
      const query = list.querySelector('input');
      query.value = 'dragon pulse';
      query.dispatchEvent(new Event('input'));
      check(list.querySelectorAll('button:not([hidden])').length === 1, 'busca por nome');
      chooseLesson('dragonPulse');
      passBall();
      check(ui.querySelector('.lessons input').value === 'dragon pulse', 'mantém o filtro ao recusar');
      check(mode === 'pause' && lessonCredits() === 1 && ui.querySelector('.lessons').open, 'volta ao tutor');
      chooseLesson('dragonPulse');
      take(0);
      check(p.moves.dragonPulse === 1 && !lessonCredits() && mode === 'play', 'aceite da aula');
      step(1 / 90);
      finishTape(false);
      check(
        validRecording(savedRun) && savedRun.commands.some(([, action]) => action === 'chooseLesson'),
        'aula na fita',
      );
      menu();
      begin(1988);
      take(0);
      p.moves = { mud: 1, basic: 1, orbit: 1, rock: 1, quake: 1, stones: 1 };
      wildDrop({ id: 144, big: true, x: p.x + 24, y: p.y - 6 });
      const disc = fieldDrops.find((o) => o.kind === 19);
      drawSupply(ctx, disc);
      check(mapName(disc).includes('Ice Beam'), 'nome do disco no mapa');
      updateField(1 / 90);
      collect(1 / 90);
      check(mode === 'pick' && offer.disc && offer.cards[0].key === 'iceBeam', 'MT coletada');
      take(0);
      check(mode === 'swap', 'sem espaço');
      cancelSwap();
      take(0);
      trade(0, 0);
      check(
        p.moves.mud && p.moves.iceBeam && !p.moves.basic && Object.keys(p.moves).length === 6,
        'troca preserva assinatura',
      );
      p.moves.iceBeam = 3;
      openMachine('iceBeam');
      take(0);
      check(offer.branch?.rank === 4, 'escolha do nível 4');
      take(1);
      check(p.moves.iceBeam === 4 && p.mods.iceBeam.length === 1, 'aplica a escolha');
      p.moves.iceBeam = 8;
      p.coins = 0;
      const rolls = p.rerolls;
      openMachine('iceBeam');
      check(p.rerolls === rolls + 1 && mode === 'play', 'reembolso por MT completa');
      menu();
      openTraining();
      const select = document.getElementById('labMove');
      for (const k of ['thunder*', 'morningSun*', 'iceBeam', 'dragonPulse']) {
        select.value = k;
        resetTraining('labMove');
        check(select.value === k && !!p.moves[k.replace('*', '')], 'treino de ' + k);
        trainFrame(2);
        check(lab.total > 0, 'sem impacto de ' + k);
      }
      document.getElementById('labSave').click();
    });
    await page.reload();
    await page.evaluate(async () => {
      await replayReady;
      if (!savedRun?.commands.some(([, name]) => name === 'chooseLesson'))
        throw Error('Fita com aula sumiu ao reabrir');
      starter = 8;
      openTraining();
      document.getElementById('labLoad').click();
      if (!p.moves.dragonPulse) throw Error('Favorito do tutor não restaurado');
    });
    if (errors.length) throw Error(errors.join(' '));
    console.log(
      'OK · tutor, 12 MTs, cancelamento, troca, reembolso, especialização, treino e replay após recarga',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
