const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'msedge'});
  try {
    const page = await browser.newPage({viewport: {width: 844, height: 390}, isMobile: true, hasTouch: true});
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = path.resolve(process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html'));
    const open = async () => {
      await page.goto(pathToFileURL(file).href);
      await page.locator('.card').first().waitFor();
      await page.evaluate(() => { starter = 1; openTraining(); });
      await page.locator('[data-tab="build"]').tap();
    };
    await open();
    await page.fill('#planName', 'Brasas e órbitas');
    await page.selectOption('#planCount', '3');
    await page.selectOption('#planAbility', 'solar');
    await page.selectOption('#moves0', '7');
    await page.selectOption('#moves0p4', 'trail');
    await page.selectOption('#moves0p7', 'rear');
    await page.selectOption('#addmoves', 'orbit');
    await page.selectOption('#moves1', '3*');
    await page.selectOption('#additems', 'band');
    await page.selectOption('#items1', '4');
    await page.locator('#planSave').tap();
    await page.evaluate(() => {
      if (en.length !== 3 || p.form !== 2 || p.passive !== 'solar' || p.moves.basic !== 7 || !p.evolved.orbit ||
          p.item !== 1 || p.band !== 4 || p.moves.orbit !== 10 || p.mods.basic.join(',') !== 'trail,rear')
        throw Error('A build não entrou completa no treino');
      for (let i = 0; i < 900; i++) trainingStep();
      if (!(lab.total > 0)) throw Error('Build sem dano');
    });
    await page.locator('[data-tab="solo"]').tap();
    assert.equal(await page.evaluate(() => Object.keys(p.moves).length), 1);
    await page.reload();
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      function check(ok, what) { if (!ok) throw Error(what); }
      function set(id, v) {
        const e = $('#' + id);
        e.value = v;
        check(e.value === String(v), 'Opção indisponível ' + id + ' ' + v);
        e.dispatchEvent(new Event('change', { bubbles:true }));
      }
      function build(i) {
        menu();
        starter = i;
        openTraining();
        ui.querySelector('[data-tab="build"]').click();
      }
      build(1);
      check($('#planName').value === 'Brasas e órbitas' && p.band === 4, 'Persistência');
      check($('#planSlot').options.length === 5, 'Número de vagas');
      for (let i = 1; i < 5; i++) {
        set('planSlot', i);
        for (const k of ['orbit', 'dragon', 'ball', 'trail', 'wisp']) set('addmoves', k);
        for (const k of ['item', 'speed', 'egg', 'band', 'pull', 'clay']) set('additems', k);
        check(!$('#addmoves') && !$('#additems'), 'Limite de golpes/itens');
        $('#planSave').click();
      }
      $('#planDelete').click();
      $('#planDelete').click();
      check($('#planSlot').selectedOptions[0].text.includes('Vazia'), 'Exclusão');
      set('planSlot', 0);
      $('#planSave').click();
      build(0);
      check(!$('#planName').value && !p.band && !p.passive, 'Build vazou entre famílias');
      menu();
      starter = 1;
      begin(64221);
      check(!p.passive && !p.band && p.moves.basic === 1 && !p.evolved.orbit, 'Build concedeu vantagens ao jogar');
      p.moves.basic = 3;
      offer = {cards:[{key:'basic',gain:1},{key:'band',gain:1},{key:'trail',gain:1}]};
      renderOffer();
      check(ui.querySelectorAll('.build-mark').length === 2, 'Cartas de golpe e item');
      take(0);
      check(offer.branch && ui.querySelectorAll('.build-mark').length === 1 &&
        ui.querySelectorAll('.pick')[1].querySelector('.build-mark'), 'Especialização planejada');
      take(1);
      p.moves.basic = 7;
      p.band = 4;
      p.moves.orbit = 8;
      offer = {cards:[{key:'basic',gain:1},{key:'band',gain:1},{key:'orbit',evolve:true,gain:0}]};
      renderOffer();
      check(ui.querySelectorAll('.build-mark').length === 1 &&
        ui.querySelectorAll('.pick')[2].querySelector('.build-mark'), 'Evolução e teto de nível');
      p.form = 1;
      mode = 'evo';
      afterEvolution();
      check(ui.querySelectorAll('.build-mark').length === 1 && ui.querySelectorAll('.pick')[2].querySelector('.build-mark'), 'Habilidade');
      build(1);
      $('#planDisable').click();
      menu();
      begin(64221);
      check(!plans.card({key:'band',gain:1}), 'Desligar marcas');
      for (let i = 0; i < 27; i++) {
        build(i);
        check(p.training && Object.hasOwn(p.moves, opening()), 'Assinatura de ' + names[i]);
      }
    });
    const overflow = await page.evaluate(() => ['.lab-settings', '#labPlan', '.lab-play', '.panel.lab']
      .filter(s => $(s).scrollWidth > $(s).clientWidth + 2));
    assert.deepEqual(overflow, []);
    assert.deepEqual(errors, []);
    console.log('OK · builds, treino, cinco vagas, limites e marcas nas cartas, especializações e habilidades');
  } finally {
    await browser.close();
  }
})().catch(err => {console.error(err); process.exitCode = 1;});
