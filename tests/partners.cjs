// Famílias adicionais, interface em paisagem, ataques automáticos e evolução.
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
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
    const count = await page.evaluate(() => {
      function check(value, text) { if (!value) throw Error(text); }
      const owned = {}, seen = {}, paths = [];
      for (let tier = 0; tier <= 3; tier++) {
        let id, n = 0;
        while ((id = partners.egg(tier, () => 0, owned))) {
          check(!owned[id] && partners.name(id), 'Ovo repetido ou desconhecido ' + id);
          owned[id] = true;
          n++;
          check(n < 50, 'Ovos não terminam');
        }
        check(n > 0, 'Ovos da categoria ' + tier);
      }
      check(Object.keys(owned).length === 16 && !partners.egg(4, () => 0, {}), 'Famílias por categoria');
      for (let i = ids.length; partners.valid(i); i++) paths.push(i);
      check(paths.filter(i => partners.isLegend(i)).length === 26, 'Lendários e errantes');
      for (const i of paths.filter(i => partners.isLegend(i))) seen[partners.dex(i)] = 3;
      const route = id => paths.find((i) => partners.dex(i) === id);
      check(!partners.allowed(route(172)) && !partners.allowed(route(150)), 'Trava de captura');
      localStorage.setItem('pws.camp.v1', JSON.stringify({ ...camp.data, partners: {...owned, 891: true}, seen }));
      menu();
      $('#otherPartners').click();
      check(mode === 'camp' && $('.partner-list') && document.querySelectorAll('[data-partner]').length === 17, 'Seleção');
      lobby();
      document.querySelector('[data-partner="' + route(133) + '"]').click();
      const branches = [...document.querySelectorAll('[data-partner]')];
      check(branches.length === 8, 'Oito evoluções');
      branches[7].click();
      check(mode === 'menu' && partners.dex(starter, 2) === 700 && $('#confirm').textContent.includes('Eevee'), 'Eevee → Sylveon');
      learnGuide();
      check(ui.textContent.includes('Sylveon') && !ui.textContent.includes('undefined'), 'Guia de Eevee');
      menu();
      partners.open(-1);
      check(document.querySelectorAll('[data-partner]:enabled').length === 26, 'Seleção dos lendários');
      document.querySelector('[data-partner="' + route(150) + '"]').click();
      check(partners.dex(starter) === 150 && mode === 'menu', 'Escolha Mewtwo');
      begin(5514);
      check(tape && validRecording({...tape, result:runSnapshot(tape), won:false}), 'Gravação de lendário');
      check(!validRecording({...tape, starter:5000, result:runSnapshot(tape), won:false}), 'ID inválido');
      for (const i of paths) {
        starter = i;
        const label = partners.title(i, 2);
        const keys = partners.family().sets.flat();
        check(keys.length === 10 && new Set(keys).size === 10, 'Repertório de ' + label);
        for (const k of keys) {
          check(info(k)?.name && (techniques[k] || ['wisp','bolt','ice','dragon'].includes(k)), 'Golpe inválido ' + label + ': ' + k);
        }
        const options = passiveOptions();
        check(options.length === (partners.isLegend(i) ? 1 : 3) && options.every(a => abilityBook[a]), 'Passivas de ' + label);
        begin(5515, true);
        check(p.id === partners.dex(i) && p.moves[opening()] === 1 && learnableMoves().length === 6, 'Inicial ' + label);
        check(!!p.passive === partners.isLegend(i), 'Passiva inicial de ' + label);
        for (let form = 1; form <= 2; form++) {
          p.lv = partners.level(i, form) - 1;
          p.xp = needXP();
          advanceLevel();
          check(p.form === form && p.id === partners.dex(i, form) && monName() === partners.title(i, form),
            'Evolução ' + label + ' ' + form);
          check(mode === 'evo' && learnableMoves().length === 6 + 2 * form, 'Progressão ' + label);
          check(!ui.textContent.includes('undefined'), 'Interface ' + label);
          afterEvolution();
          check(mode === (form === 1 && !partners.isLegend(i) ? 'passive' : 'pick'), 'Escolhas de ' + label);
        }
        check(Number.isFinite(p.hp) && p.power > 0 && p.r > 0 && p.types.length, 'Atributos ' + label);
      }
      return paths.length;
    });
    assert.deepEqual(errors, []);
    console.log('OK · ' + count + ' rotas extras, quatro categorias de ovo, seleção, progressão, lendários e replay');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
