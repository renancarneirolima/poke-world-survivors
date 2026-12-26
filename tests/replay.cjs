// A recarga roda no mesmo perfil temporário do navegador, sem usar dados do jogador.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path'),
  assert = require('node:assert/strict');
process.chdir(path.join(__dirname, '..'));
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
    page.on('pageerror', (e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    await page.goto(pathToFileURL(path.resolve(process.env.GAME || 'Poke World Survivors.html')).href);
    const selected = page.locator('.difficulty button[aria-pressed="true"]');
    assert.equal(await selected.textContent(), 'Normal');
    await page.getByRole('button', { name: 'Fácil', exact: true }).click();
    await page.reload();
    assert.equal(await selected.textContent(), 'Fácil');
    await page.evaluate(() => { localStorage.worldDifficulty = 'inválido'; });
    await page.reload();
    assert.equal(await selected.textContent(), 'Normal');
    console.log('OK · Normal por padrão, Fácil salvo e recuperação de preferência inválida');
    await page.evaluate(() => {
      localStorage.setItem('pws.camp.v1', JSON.stringify({ money: 5000 }));
      camp.buy('rank', 0);
      camp.buy('rank', 10);
      camp.buy('item', 1);
      camp.arm(1);
      starter = 1;
      setDifficulty(3);
      begin(44435);
      take(0);
      skipChoice();
      while (mode === 'pick') take(0);
      for (let i = 0; i < 120; i++) step(1 / 90);
      finishTape(false);
      const removal = key => ({ ...savedRun, commands: [[0, 'removeMove', [key], 'pause']] });
      if (!validRecording(removal('dex_dig')) || validRecording(removal('dex_invalid')))
        throw Error('Remoção de golpe do catálogo na gravação');
      if (!validRecording(savedRun) || !savedRun.commands.some(([, k]) => k === 'skipChoice'))
        throw Error('Fita incompleta');
      if (
        validRecording({ ...savedRun, difficulty: 4 }) ||
        validRecording({ ...savedRun, version: 0 }) ||
        validRecording({ ...savedRun, width: -1 }) ||
        validRecording({ ...savedRun, commands: [[0, 'unknown', [], 'play']] })
      )
        throw Error('Fita inválida aceita');
      camp.buy('rank', 0);
      camp.buy('item', 1);
      camp.arm(1);
      menu();
      openCamp(4);
      openTraining();
      $('#labForm').value = 2;
      resetTraining('labForm');
      $('#labMove').value = 'basic*';
      resetTraining('labMove');
      $('#labRank').value = 4;
      $('#labCount').value = 3;
      $('#labFour').selectedIndex = 1;
      $('#labSeven').selectedIndex = 1;
      $('#labShift').click();
      $('#labFavorite').value = 2;
      $('#labSave').click();
    });
    await page.reload();
    await page.evaluate(async () => {
      await replayReady;
      if (difficulty !== 3 || savedRun?.difficulty !== 3) throw Error('Pesadelo após recarga');
      const stored = JSON.stringify(localStorage);
      starter = 2;
      openTraining();
      if (!$('#labLoad').disabled) throw Error('Favorito compartilhado entre parceiros');
      menu();
      const current = savedRun;
      savedRun = { ...current };
      delete savedRun.balanceRevision;
      startPlayback();
      if (rules().wild !== 1) throw Error('Regras do replay anterior');
      exitFilm();
      savedRun.wildRevision = 1;
      startPlayback();
      if (rules().wild !== 1.16 || rules().inv !== 0.25) throw Error('Proteção do replay anterior');
      exitFilm();
      savedRun = current;
      startPlayback();
      if (rules().wild !== 1.16 || rules().inv !== 0.225) throw Error('Regras do replay atual');
      replayFrame(2);
      if (mode !== 'filmEnd' || !ui.innerText.includes('repetiu') || starter !== 2)
        throw Error('Reprodução após recarregar');
      menu();
      starter = 1;
      openTraining();
      $('#labFavorite').value = 2;
      $('#labFavorite').onchange();
      $('#labLoad').click();
      if (
        lab.layout !== 1 ||
        en.length !== 3 ||
        p.moves.basic !== 11 ||
        !p.evolved.basic ||
        $('#labFour').selectedIndex !== 1 ||
        $('#labSeven').selectedIndex !== 1
      )
        throw Error('Favorito alterado');
      if (stored !== JSON.stringify(localStorage)) throw Error('Treino ou replay mudaram a Base');
      // Repetir a mesma amostra de direção testa o armazenamento grande sem acelerar a partida.
      const direction = savedRun.commands.find(([, action]) => action === 'direction');
      const commands = savedRun.commands.flatMap((c) => (c === direction ? Array(12000).fill(c) : [c]));
      savedRun = { ...savedRun, commands };
      await persistReplay(savedRun);
      if (localStorage.getItem(replayKey) !== 'archive') throw Error('Gravação longa ausente');
    });
    await page.reload();
    await page.evaluate(async () => {
      await replayReady;
      if (!(savedRun?.commands.length > 12000)) throw Error('Gravação longa incompleta');
      startPlayback();
      replayFrame(2);
      if (mode !== 'filmEnd' || !ui.innerText.includes('repetiu')) throw Error('Reprodução longa');
      if (ui.innerText.includes('semente')) throw Error('Opção de repetir semente no replay');
      starter = savedRun.starter;
      begin(172);
      while (mode === 'pick') take(0);
      const move = Object.keys(p.moves).find((key) => key !== opening());
      clock = 600;
      hold();
      removeMove(move);
      const last = tape.commands.at(-1);
      if (last[1] !== 'removeMove' || p.moves[move]) throw Error('Remoção de golpe na pausa');
      p.moves[move] = 1;
      resume();
      filmCommand(last);
      if (mode !== 'pause' || p.moves[move]) throw Error('Reprodução da remoção');
      localStorage.setItem(replayKey, '{');
    });
    await page.reload();
    assert(
      await page.evaluate(async () => {
        await replayReady;
        return !savedRun && mode === 'menu';
      }),
    );
    console.log(
      'OK · favoritos por parceiro, replay após recarga, compras preservadas, fita longa e recuperação',
    );
    await page.evaluate(() => {
      const old = JSON.parse(localStorage.getItem('pws.diario.v1'));
      old.records = [103, 215, 342];
      old.title = 'night';
      localStorage.setItem('pws.diario.v1', JSON.stringify(old));
      old.records.forEach((t, i) => { localStorage['bestSurvival' + i] = t; });
      localStorage.worldDifficulty = 2;
    });
    await page.reload();
    await page.evaluate(() => {
      if (difficulty !== 2 || modes[difficulty] !== 'Difícil' || record !== 342) throw Error('Modo antigo');
      for (const [i, time] of [103, 215, 342, 0].entries()) {
        setDifficulty(i);
        if (record !== time) throw Error('Recorde do modo ' + i);
      }
      begin(7);
      clock = 47;
      saveBest();
      journalEnd(false);
      const diary = JSON.parse(localStorage.getItem('pws.diario.v1'));
      if (diary.title !== 'night' || diary.records.join() !== '103,215,342,47' || bestTime() !== 47)
        throw Error('Migração dos tempos do Diário e do título Destemido');
    });
    console.log('OK · migração dos três recordes, título preservado e quarto recorde independente');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
