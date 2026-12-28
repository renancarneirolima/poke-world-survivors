// Exercita os controles de treino, diário, evolução, fusão e replay no HTML offline.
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

    const review = await a.evaluate(() => {
      difficulty = 0;
      starter = 1;
      begin(44435);
      function check(ok, s) {
        if (!ok) throw Error(s);
      }
      const first = opts.join(',');
      let pausedOnce = false;
      for (let n = 0; n < 30000 && !['win', 'lose'].includes(mode); n++) {
        if (mode === 'pick') {
          if (!offer.initial && !offer.branch && p.rerolls) reroll();
          take(0);
          continue;
        }
        if (mode === 'swap') {
          trade(0, 0);
          continue;
        }
        if (mode === 'evo') {
          afterEvolution();
          continue;
        }
        if (mode === 'passive') {
          choosePassive(0);
          continue;
        }
        if (mode !== 'play') throw Error('Unexpected ' + mode);
        if (clock < 28) stick = { dx: Math.cos(clock * 1.4), dy: Math.sin(clock * 1.4) };
        else stick = null;
        if (clock > 30 && !pausedOnce) {
          pausedOnce = true;
          hold();
          openFusions();
          closeFusions();
          resume();
        }
        if (clock > 1 && clock < 25 && p.ult <= 0) superMove();
        step(1 / 90);
        check(Number.isFinite(p.hp), 'PV inválidos no combate');
      }
      check(!!savedRun, 'fim da partida');
      const { steps, samples, result, commands } = savedRun;
      const progress = JSON.stringify(localStorage);
      startPlayback();
      check(playback && p.watching, 'replay');
      toggleFilm();
      replayFrame(1);
      check(clock === 0, 'pausa');
      toggleFilm();
      speedFilm();
      speedFilm();
      check(playback.speed === 4, 'velocidade');
      for (let n = 0; n < 3000 && playback; n++) replayFrame(0.2);
      check(
        mode === 'filmEnd' && ui.innerText.includes('repetiu'),
        ui.innerText + ' ' + JSON.stringify([result, runSnapshot({})]),
      );
      check(JSON.stringify(localStorage) === progress, 'replay mudou progresso');
      begin(savedRun.key);
      check(first === opts.join(','), 'nova tentativa');
      return [steps, samples.length, first, commands.length, result.t, result.kills];
    });
    console.log('OK · replay', review);

    await a.evaluate(() => {
      menu();
      window.beforeLab = {
        run: savedRun,
        storage: JSON.stringify(localStorage),
        key: starter,
        diff: difficulty,
        record,
      };
    });
    await a.keyboard.press('g');
    await a.locator('.lab-launch').click();
    for (const [width, height] of [
      [1440, 810],
      [375, 720],
      [320, 568],
    ]) {
      await a.setViewportSize({ width, height });
      await a.evaluate(() => {
        if (ui.scrollWidth > innerWidth + 1) throw Error('Largura do treino');
      });
    }
    await a.evaluate(() => {
      function check(ok, s) {
        if (!ok) throw Error(s);
      }
      function read() {
        trainFrame(10);
        check(clock === 10, 'cronômetro');
        check(lab.total > 0 && lab.status > 0 && lab.status < lab.total, 'dano e estados');
        check(en.reduce((n, e) => n + e.practice.damage, 0) === lab.total, 'soma dos alvos');
        return lab.total;
      }
      check(mode === 'training' && skill() === 'Ember' && !tape, 'treino inicial');
      const ember = read();
      $('#labReset').click();
      check(clock === 0 && read() === ember, 'reinício');
      $('#labForm').value = 2;
      resetTraining('labForm');
      $('#labMove').value = 'basic*';
      resetTraining('labMove');
      check(p.form === 2 && skill() === 'Flamethrower' && p.item === 1, 'receita da forma final');
      $('#labCount').value = 3;
      resetTraining();
      const flame = read();
      $('#labReset').click();
      check(read() === flame && en.length === 3, 'repetição do jato');
      $('#labMove').value = 'gust*';
      resetTraining('labMove');
      check(lab.key === 'gust' && p.evolved.gust && lab.layout === 0, 'seleção de Hurricane');
      for (const rank of [1, 5]) {
        $('#labRank').value = rank;
        resetTraining('labRank');
        trainFrame(1.8);
        check(lab.total > 0, 'Hurricane fora da distância padrão no nível ' + rank);
      }
      const prev = en[0].x;
      $('#labShift').click();
      check(clock === 0 && en[0].x !== prev, 'reposicionar');
      menu();
      check(
        beforeLab.storage === JSON.stringify(localStorage) &&
          beforeLab.run === savedRun &&
          beforeLab.key === starter &&
          beforeLab.diff === difficulty &&
          beforeLab.record === record,
        'treino mudou o progresso',
      );
    });
    console.log('OK · treino reproduzível, estados, três alvos, reinício e progresso preservado');
    await a.setViewportSize({ width: 950, height: 635 });
    console.log(
      await a.evaluate(() => {
        const check = (ok, s) => {
          if (!ok) throw Error(s);
        };
        starter = 2;
        function scene() {
          begin(41020);
          take(0);
          p.lv = 11;
          p.xp = needXP();
          advanceLevel();
        }
        scene();
        const start = tape.commands.length;
        afterEvolution();
        choosePassive(0);
        take(0);
        check(p.passive === 'torrent', 'escolha da habilidade');
        const firstSegment = tape.commands.slice(start);
        function equip() {
          p.moves = { ice: 8, basic: 8, spin: 1, orbit: 1, ball: 1, trail: 1 };
          p.evolved = {};
          p.mods = {};
        }
        equip();
        const first = tape.commands.length;
        hold();
        openFusions();
        previewFusion(0);
        cancelFusion();
        closeFusions();
        check(mode === 'pause' && Object.keys(p.moves).length === 6 && !p.fusion, 'cancelamento');
        openFusions();
        previewFusion(0);
        confirmFusion();
        const secondSegment = tape.commands.slice(first);
        function verify() {
          check(
            mode === 'pause' && p.fusion?.name === 'Freeze-Dry' && Object.keys(p.moves).length === 5,
            'confirmação',
          );
          check(journalHasFusion('freezeDry'), 'receita no diário');
          check(!cardPool().some(([k]) => ['basic', 'ice'].includes(k)), 'origens excluídas do sorteio');
          check(cardPool().some(([k]) => k === 'fusion') && capFor('fusion') === 5, 'cartas da fusão');
          resume();
          check(!en.length && clock === 0, 'escolhas iniciais sem selvagens ou tempo de combate');
          // Um alvo ao alcance torna o teste independente do tempo de entrada da primeira horda.
          spawnWild(false, 0, 120, 613, true);
          for (let i = 0; i < 110; i++) step(1 / 90);
          playfield(ctx);
          check(p.fusion.next > 0, 'fusão ativada');
          return JSON.stringify(runSnapshot({}));
        }
        const orig = verify();
        scene();
        for (const command of firstSegment) filmCommand(command);
        equip();
        for (const command of secondSegment) filmCommand(command);
        check(verify() === orig, 'decisões reproduzidas');
        journalEnd(false);
        menu();
        openJournal();
        check(mode === 'journal' && ui.innerText.includes('Pokédex'), 'diário');
        return 'OK · passiva e fusão, cancelamento, consumo, exclusão, diário e reprodução das decisões';
      }),
    );
    await checkCombat(a);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

async function checkCombat(a) {
  await a.evaluate(async () => {
    const m = motion(100);
    await Promise.all([m.walk, m.idle].map((clip) => loadClip(clip).decode()));
  });
  console.log(
    await a.evaluate(() => {
      const check = (ok, msg) => {
        if (!ok) throw Error(msg);
      };
      difficulty = 0;
      let count = 0;
      for (const [i, key] of [
        [0, 'basic'],
        [1, 'basic'],
        [2, 'basic'],
        [2, 'ice'],
        [1, 'dragon'],
      ]) {
        starter = i;
        for (const range of key === 'dragon' ? [75, 125, 220] : [125, 220])
          for (let rank = 1; rank <= 8; rank++) {
            begin(56, true);
            p.moves = { [key]: rank };
            p.evolved = {};
            p.mods = { [key]: rank >= 4 ? ['rear'] : [] };
            p.angle = Math.PI;
            const e = spawnWild(false, 0, range, 613, true);
            Object.assign(e, { hp: 1e5, max: 1e5, types: [], r: 11, s: 0, moving: false });
            auto(e, 1 / 90);
            for (let n = 0; n < 117; n++) {
              clock += 1 / 90;
              tickActions();
              tickPose(p, 1 / 90);
              updateFire(1 / 90);
              project(1 / 90);
            }
            // Até no nível 8 a folha vira antes de 175 px. Verifique os dois lados do limite:
            // precisa atingir a 125 px e deixar intacto o alvo a 220 px durante a ida.
            const leaf = i === 0 && key === 'basic';
            const short = (leaf || key === 'dragon' || key === 'ice') && range === 220;
            check((short ? e.hp === 1e5 : e.hp < 1e5) && p.angle === Math.PI, 'Mira ' + [i, key, rank, range]);
            count++;
          }
      }
      function water(up) {
        starter = 2;
        begin(49);
        take(0);
        en = [];
        p.moves = { basic: 8 };
        p.evolved = { basic: up };
        const t = spawnWild(false, 0, 90, 613, true);
        Object.assign(t, { s: 0, types: [], hp: 1e5, max: 1e5, flank: 0 });
        for (let j = 0; j < 60; j++) step(1 / 90);
        check(t.hp < 1e5, 'impacto da água');
        return Math.round(t.x - 90);
      }
      const soft = water(false),
        hard = water(true);
      check(hard > soft && soft > 0, 'recuo ' + soft + ' / ' + hard);
      starter = 1;
      begin(23211);
      take(0);
      en = [];
      p.moves = {};
      p.inv = 0;
      const enemy = spawnWild(false, 0, 50, 100, true);
      for (let j = 0; j < 55; j++) step(1 / 90);
      check(enemy.fuse > 0 && p.hp === p.max && !urgent, 'Voltorb sem mensagem antes de explodir');
      window.voltTest = enemy;
      const remaining = enemy.fuse, beeps = enemy.beep;
      const probe = cv(160), g = probe.getContext('2d', { willReadFrequently: true });
      const sample = () => {
        g.clearRect(0, 0, 160, 160);
        draw(g, 100, 80, 96, 32, enemy);
        return g.getImageData(0, 0, 160, 160).data;
      };
      enemy.fuse = null;
      const plain = sample();
      playfield(ctx);
      const safe = ctx.canvas.toDataURL();
      check(fuseCues.length === 6, 'seis bipes');
      for (let i = 0; i < fuseCues.length; i++) {
        enemy.beep = i + 1;
        enemy.fuse = fuseTime - fuseCues[i] - 0.015;
        const red = sample();
        let tinted = 0;
        for (let j = 0; j < plain.length; j += 4) {
          if (!plain[j + 3]) check(!red[j + 3], 'pulso do Voltorb fora da silhueta');
          if (red[j] > 190 && red[j + 1] < plain[j + 1] - 70) tinted++;
        }
        check(tinted > 10, 'pulso vermelho no bipe ' + (i + 1));
        check(!voltFlash({ ...enemy, id: 101 }), 'pulso exclusivo do Voltorb');
        enemy.fuse = fuseTime - (fuseCues[i + 1] ?? fuseTime) + 0.01;
        check(!voltFlash(enemy), 'intervalo entre bipes');
      }
      playfield(ctx);
      check(safe === ctx.canvas.toDataURL(), 'Voltorb sem área de aviso');
      enemy.fuse = remaining;
      enemy.beep = beeps;

      // Compare o mesmo quadro antes e depois de armar os golpes dos selvagens.
      const frame = () => {
        playfield(ctx);
        return ctx.canvas.toDataURL();
      };
      const clean = frame();
      enemy.beam = { x: p.x - 80, y: p.y, a: 0, delay: 0.5 };
      check(frame() === clean, 'Linha de aviso do Magnemite');
      enemy.beam.firing = true;
      check(frame() !== clean, 'Raio ativo invisível');
      delete enemy.beam;
      enemy.dash = { a: 0, life: 0.4, delay: 0.6 };
      check(frame() === clean, 'Prévia da investida');
      delete enemy.dash;
      enemy.spitter = { charging: 0.2, flavor: shotTraits(4) };
      check(frame() === clean, 'Aviso do atirador');
      delete enemy.spitter;
      const initialTraps = traps.length;
      // Inclua impactos atrás de árvores, torres e telhados. A copa não pode revelar a área.
      for (let x = -W / 2; x < W / 2; x += 40)
        for (let y = -H / 2; y < H / 2; y += 40) danger(p.x + x, p.y + y, 45, 1);
      check(frame() === clean, 'Aviso da explosão de selvagem');
      traps.length = initialTraps;
      bossStrike(p.x + 80, p.y, 45, 1, 4, 'Chefe', 10);
      check(frame() !== clean, 'Aviso do chefe ausente');
      traps.pop();

      // As pontas sobem nas três fases, sem disco, aro ou texto em volta da armadilha.
      const spikes = cv(144).getContext('2d', { willReadFrequently: true });
      let top = 144;
      for (const age of [0, 1.7, 2.3]) {
        spikes.clearRect(0, 0, 144, 144);
        paintSpikes(spikes, { x: 72, y: 72, born: clock - age });
        const pixels = spikes.getImageData(0, 0, 144, 144).data;
        let first = 144;
        for (let i = 0; i < pixels.length; i += 4) {
          if (!pixels[i + 3]) continue;
          const x = (i / 4) % 144, y = Math.floor(i / 4 / 144);
          check(Math.abs(x - 72) <= 30 && y >= 34 && y <= 97, 'Aviso visual nos espinhos');
          first = Math.min(first, y);
        }
        check(first < top, 'Animação dos espinhos');
        top = first;
      }
      return { ensaios: count, waterGun: soft, hydroPump: hard };
    }),
  );

  await a.keyboard.down('a');
  await a.evaluate(() => {
    for (let j = 0; j < 60; j++) step(1 / 90);
    if (p.hp !== p.max || voltTest.hp > 0 || en.includes(voltTest) || p.x >= -40 || kills)
      throw Error('A fuga de Voltorb falhou ' + [p.hp, voltTest.hp, p.x, kills]);
    delete window.voltTest;
  });
  await a.keyboard.up('a');
  await a.evaluate(() => {
    begin(49);
    take(0);
    en = [];
    p.hp = p.max * 0.4;
    const wild = spawnWild(false, 0, 90, 613, true);
    const originalRect = rect, originalStamp = stamp;
    function measure(shiny) {
      p.shiny = shiny;
      let red = 0, lower = 0, stars = 0;
      rect = (g, x, y, w, h, color) => {
        if (color === '#ff5252') red++;
        if (x === p.x - 18 && y === p.y + 10 && color === '#ffcb40') lower++;
        originalRect(g, x, y, w, h, color);
      };
      stamp = (g, symbol, type, x, y, ...args) => {
        if (g === ctx && symbol === 'star' && Math.abs(x - p.x) < 50 && Math.abs(y - p.y) < 80) stars++;
        originalStamp(g, symbol, type, x, y, ...args);
      };
      try {
        playfield(ctx);
      } finally {
        rect = originalRect;
        stamp = originalStamp;
      }
      return { red, lower, stars };
    }
    wild.shiny = true;
    const normal = measure(false), shiny = measure(true);
    if (normal.red !== 1 || shiny.red !== 1 || shiny.lower !== 1 || shiny.stars !== normal.stars + 4)
      throw Error('Barras ou estrelas do parceiro shiny ' + JSON.stringify({ normal, shiny }));
    wild.shiny = false;
    if (measure(true).red !== 0) throw Error('Barra vermelha no parceiro');
    wild.elite = true;
    if (measure(true).red !== 1) throw Error('Barra da elite ausente');
  });
  console.log('OK · parceiro shiny com quatro estrelas e uma barra, barras dos selvagens shiny e elite preservadas');
  console.log('OK · mira sem girar o parceiro, recuo dos jatos e fuga de Voltorb pelo teclado · seis pulsos na silhueta do Voltorb, sem área nem texto · espinhos sem aviso');
}
