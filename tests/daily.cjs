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
    const cycles = await page.evaluate(() => {
      const check = (ok, label) => { if (!ok) throw Error(label); };
      const midnight = Date.UTC(2026, 11, 26, 3);
      check(daily.today(midnight) === daily.today(midnight - 1) + 1, 'Meia-noite de Brasília');
      const n = daily.families().length;
      let loan;
      for (let cycle = 520; cycle < 524; cycle++) {
        const bases = new Set();
        for (let i = cycle * n; i < (cycle + 1) * n; i++) {
          const c = daily.settings(i);
          check(JSON.stringify(c) === JSON.stringify(daily.settings(i)), 'Sorteio repetível');
          check([1, 2].includes(c.difficulty) && c.outbreak === camp.today(i), 'Dificuldade e surto');
          check(!partners.isLegend(c.who) && partners.dex(c.who) !== 891, 'Parceiro de evento');
          bases.add(partners.dex(c.who));
          if (c.who >= 27 && !partners.allowed(c.who)) loan = c;
        }
        check(bases.size === n, 'Sem famílias repetidas no ciclo');
      }
      check(loan && n > 27, 'Família emprestada pelo desafio');
      window.__testDay = loan.day;
      Date.now = () => window.__testDay * 86400000 + 10800000;
      localStorage.setItem('pws.camp.v1', JSON.stringify({ money: 5000 }));
      check(camp.buy('rank', 0) && camp.buy('item', 1) && camp.arm(1), 'Montagem da Base');
      localStorage.setItem('pws.daily.v1.' + loan.day, '{"level":"bad"}');
      setDifficulty(3);
      choose(4);
      openCamp(4);
      const play = () => {
        $('#dailyRun button').click();
        while (mode === 'pick') take(0);
        check(mode === 'play' && daily.active, 'Partida diária');
      };
      play();
      check(starter === loan.who && mapSeed === loan.key && difficulty === loan.difficulty, 'Configuração inicial');
      check(p.outbreak === loan.outbreak && !p.buddy && !p.xp, 'Surto ativo, sem ajudante nem XP inicial');
      check(tape.daily === loan.day && tape.riftDay === loan.day && !tape.camp.ranks.some(Boolean) &&
        !tape.camp.items.length, 'Sem itens nem melhorias');
      check(camp.load().stock[1] === 1 && camp.data.armed[1], 'Item preservado');
      confirmExit();
      ui.querySelectorAll('button')[1].click();
      check(mode === 'menu' && starter === 4 && difficulty === 3 && !daily.result(),
        'Desistência antes de um minuto libera nova tentativa');
      openCamp(4);
      play();
      for (let i = 0; i < 180; i++) step(1 / 90);
      end(false);
      const first = JSON.stringify(daily.result());
      check(daily.result().seconds >= 1 && $('#ui').textContent.includes('Resultado do dia'), 'Resultado do dia');
      check(validRecording(savedRun), 'Replay válido');
      check(!localStorage['bestSurvival' + loan.difficulty] && localStorage.worldDifficulty === '3',
        'Dificuldade e recorde geral preservados');
      window.__testDay++;
      startPlayback();
      check(p.outbreak === loan.outbreak && starter === loan.who, 'Replay no dia seguinte');
      for (let i = 0; i < 32 && playback; i++) replayFrame(0.1);
      check(mode === 'filmEnd' && ui.textContent.includes('Fim do replay') && starter === 4 && difficulty === 3,
        'Reprodução fiel e volta à seleção original');
      window.__testDay--;
      menu();
      openCamp(4);
      check($('#dailyRun button').textContent.includes('Treinar'), 'Treino disponível');
      play();
      check(daily.badge().includes('Treino'), 'Indicador de treino');
      clock = 100;
      end(false);
      check(JSON.stringify(daily.result()) === first, 'Treino não altera a tentativa do dia');
      openCamp(4);
      window.__testDay++;
      $('#dailyRun button').click();
      check(mode === 'camp' && $('#dailyRun button').textContent.includes('Jogar'), 'Painel aberto à meia-noite');
      play();
      clock = 64;
      confirmExit();
      ui.querySelectorAll('button')[1].click();
      check(daily.result()?.seconds === 64 && starter === 4 && difficulty === 3, 'Desistência após um minuto conta');
      window.__testDay++;
      openCamp(4);
      play();
      clock = 900;
      end(true);
      check(daily.result().won && daily.result().seconds === 900, 'Vitória');
      continueEndless();
      clock = 930;
      end(false);
      check(daily.result().won && daily.result().seconds === 930, 'Modo sem fim estende o resultado');
      menu();
      check(!partners.allowed(loan.who), 'Empréstimo não desbloqueia o parceiro');
      begin(401);
      check(tape.camp.items.includes(1) && tape.camp.ranks[0] && !camp.load().stock[1], 'Partida comum usa a Base');
      return n;
    });
    assert.deepEqual(errors, []);
    console.log('OK · Desafio diário, ' + cycles + ' famílias por ciclo, tentativa local, treino, Base e replay');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
