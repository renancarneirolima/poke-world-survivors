// Controles e progressão de formas temporárias no mesmo jogo distribuído offline.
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
      function finalForm(who) {
        starter = who;
        begin(9555);
        resume();
        for (let stage = 1; stage <= 2; stage++) {
          p.form = stage;
          addFormStats();
        }
        p.id = aid();
        p.lv = 28;
        p.hp = p.max;
      }
      const close = (a, b) => Math.abs(a - b) < 1e-6;
      const names = new Set();
      for (let i = 0; i < 27; i++) {
        starter = i;
        const options = battleForms.trainingOptions();
        check(options.filter(o => !o[2].stone).length === 18, 'Tipos Tera');
        for (const opt of options) {
          if (!opt[2].stone) continue;
          finalForm(i);
          const before = { ...p };
          battleForms.mega();
          const cmd = opt[2].stone === 'CharizardY' ? 2 : 0;
          check(battleForms.activate(cmd), 'Ativação de ' + opt[1]);
          check(tape.commands.at(-1)[1] === 'formAction', 'Gravação');
          const special = battleForms.title();
          check(special && specialName(2) === special, 'Nome do especial de ' + opt[1]);
          names.add(special);
          if (cmd === 2) check(sky?.id === 'sun', 'Sol do Charizard Y');
          if (opt[2].stone === 'Swampert') check(sky?.id === 'rain', 'Chuva do Swampert');
          battleForms.tera(1);
          check(!battleForms.activate(1), 'Duas formas ativas');
          const target = spawnWild(false, 0, 60, 613, true);
          target.hp = target.max = 1e6;
          p.angle = 0;
          target.x = p.x + 46;
          target.y = p.y;
          en = [target];
          superMove();
          // Inclui o preparo do especial e a janela do último salto de um combo.
          for (let frame = 0; frame < 144; frame++) {
            clock += 1/90;
            if (p.dash) stepMotion(1/90);
            tickActions(1/90);
          }
          check(p.ult > 0 && target.hp < 1e6, 'Especial de ' + opt[1]);
          battleForms.tick(0.12);
          playfield(ctx);
          p.power += 0.1;
          battleForms.tick(19.88);
          check(!battleForms.title() && !battleForms.activate(cmd), 'Recarga Mega');
          check(close(before.power + 0.1, p.power) && p.max === before.max, 'Atributos ao encerrar');
          battleForms.tick(60);
          check(battleForms.activate(0), 'Reuso após espera');
        }
      }
      finalForm(1);
      const e = { uid: 19, x: p.x + 50, y: p.y, types: [1, 2] };
      battleForms.shards(e);
      const pair = p.apex.gems[0];
      check(pair?.length === 2 && pair[0].tag !== pair[1].tag, 'Par de fragmentos');
      p.x = pair[0].x;
      p.y = pair[0].y;
      battleForms.tick(0.4);
      check(p.apex.tag === -1, 'Passar sobre a pedra não deve trocar o tipo');
      battleForms.tick(0.41);
      check(p.apex.tag === 1 && !p.apex.gems.length, 'Escolha consome o par');
      check(!battleForms.activate(1), 'Carga insuficiente');
      for (let i = 0; i < 110; i++) battleForms.ko({});
      check(battleForms.activate(1), 'Carga com 110 nocautes');
      check(battleForms.power(1) === 1.6 && battleForms.power(2) === 1, 'Ataques com afinidade');
      check(battleForms.guard([2]) > 1 && battleForms.guard([0]) < 1, 'Proteção Tera');
      check(battleForms.element() === 1, 'Tipo Tera ativo');
      battleForms.tick(20);
      check(battleForms.element() === -1 && p.apex.orb === 0, 'Sem carga durante o uso');
      battleForms.tick(150);
      check(battleForms.activate(1), 'Carga por tempo');
      finishTape(false);
      check(validRecording(savedRun), 'Replay válido');
      check(!validRecording({ ...savedRun, commands: [[0, 'formAction', [3], 'play']] }), 'Recusa comando inválido');
      menu();
      starter = 1;
      openTraining();
      const form = $('#labForm');
      for (const [id, label] of battleForms.trainingOptions()) {
        form.value = id;
        resetTraining();
        check(p.form === 2 && battleForms.title(), 'Treino ' + label);
        for (let i = 0; i < 4; i++) trainingStep();
        playfield(lab.context);
      }
      form.value = 0;
      resetTraining();
      check(p.form === 0 && !battleForms.title(), 'Fim do treino especial');
      return names.size;
    });
    assert.equal(result, 13);
    for (const [width, height] of [[568, 320], [844, 390], [932, 430]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => {
        starter = 1;
        begin(2468);
        resume();
        battleForms.mega();
        battleForms.tera(1);
        for (const hand of [0, 1]) for (const skill of [0, 1, 2]) {
          Object.assign(mobilePrefs, { hand, skill });
          resize();
          const buttons = battleForms.buttons();
          if (!touchSkill || buttons.length !== 3) throw Error('Botões de forma');
          for (const b of buttons) {
            if (b.x < b.r || b.x + b.r > W || b.y < b.r || b.y + b.r > H ||
                dist(touchSkill, b) < b.r + touchSkill.r * 1.22 ||
                buttons.some(c => c !== b && dist(c, b) <= b.r + c.r) ||
                radarHit(b.x, b.y)) throw Error('Controle cortado ou sobreposto');
          }
          playfield(ctx);
        }
        const y = battleForms.buttons().find(b => b.code === 2);
        if (!battleForms.tap(y.x, y.y) || p.apex.stone !== 'CharizardY' || battleForms.title())
          throw Error('Escolha da pedra antes do nível final');
        if (!battleForms.activate(1)) throw Error('Tera disponível antes de evoluir');
      });
    }
    assert.deepEqual(errors, []);
    console.log('OK · 13 Megas, 18 tipos Tera, recargas, replays, treino e botões em três telas deitadas');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
