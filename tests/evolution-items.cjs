const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const results = await page.evaluate(() => {
      function check(ok, message) {
        if (!ok) throw Error(message);
      }
      const all = [];
      for (let i = 27; partners.valid(i); i++) all.push(i);
      const slots = (id) => all.filter((i) => partners.dex(i) === id);
      const find = (base, final) => slots(base).find((i) => partners.dex(i, partners.maxForm(i)) === final);
      const scizor = find(123, 212),
        kleavor = find(123, 900),
        gallade = find(280, 475),
        froslass = find(361, 478);
      const hisui = find(155, 10233),
        ceruledge = find(935, 937);
      check(
        [scizor, kleavor, gallade, froslass, hisui, ceruledge].every(Number.isInteger),
        'Rotas presentes',
      );
      const save = (money, shop, evo = [], families = {}) => {
        localStorage.setItem('pws.camp.v1', JSON.stringify({ money, shop, evo, partners: families }));
        menu();
      };
      const chooseRow = (i) => {
        const el = $('[data-partner="' + i + '"]');
        check(el && !el.disabled, 'Opção inacessível ' + partners.title(i, 2));
        el.click();
      };
      const buy = () => {
        const b = $('#evolutionPurchase');
        check(b && !b.disabled, 'Botão da loja indisponível');
        b.click();
      };

      save(140000, 0);
      const initial = starter;
      check(!partners.allowed(scizor) && !partners.allowed(hisui), 'Não deve liberar a rota sem item');
      partners.open(0, true);
      chooseRow(slots(123)[0]);
      chooseRow(kleavor);
      check(mode === 'training' && starter === kleavor, 'Treino livre mesmo sem ovo nem pedra');
      $('#labForm').value = '1';
      resetTraining('labForm');
      check(p.id === 900, 'Forma no treino');
      menu();
      check(
        starter === initial && camp.data.money === 140000 && !camp.data.evo.length,
        'Treino não altera a conta',
      );

      const families = Object.fromEntries(all.map((i) => [partners.dex(i), true]));
      save(140000, 0, [], families);
      check(!camp.buyEvo('metalCoat'), 'Prateleira exige nível 3');
      check(
        slots(133).every((i) => partners.allowed(i)) && partners.allowed(slots(137)[0]),
        'Eevee e Porygon originais',
      );
      check(
        slots(123).every((i) => !partners.allowed(i)) && slots(935).every((i) => !partners.allowed(i)),
        'Duas opções fechadas',
      );
      partners.open();
      chooseRow(slots(935)[0]);
      chooseRow(ceruledge);
      check(ui.textContent.includes('Malicious Armor'), 'Armadura do Ceruledge');
      evolutionItems.cancel();
      check(camp.data.money === 140000 && !$('#evolutionPurchase'), 'Cancelar sem gastar');
      partners.open();
      chooseRow(slots(123)[0]);
      chooseRow(scizor);
      check(ui.textContent.includes('Metal Coat'), 'Item correto para Scizor');
      buy();
      check(camp.load().shop === 1 && camp.data.money === 110000, 'Melhoria para Nv. 2');
      buy();
      check(camp.load().shop === 2 && camp.data.money === 10000, 'Melhoria para Nv. 3');
      buy();
      check(
        starter === scizor && mode === 'menu' && partners.allowed(scizor),
        'Seleciona a rota após a compra',
      );
      check(camp.load().money === 0 && camp.data.evo.join('') === 'metalCoat', 'Compra persistente');
      check(!camp.buyEvo('blackAugurite') && !partners.allowed(kleavor), 'Saldo insuficiente');
      begin(56006);
      finishTape(false);
      check(validRecording(savedRun) && savedRun.starter === scizor, 'Gravação da rota');
      save(200000, 2, ['dawnStone', 'dawnStone', 'inexistente', '__proto__'], families);
      check(
        camp.data.evo.length === 1 && !camp.buyEvo('dawnStone') && !camp.buyEvo('inexistente'),
        'Compras repetidas e inválidas',
      );
      check(partners.allowed(gallade) && partners.allowed(froslass), 'Um item compartilhado por duas rotas');
      check(!partners.allowed(scizor), 'Sem o metal na outra conta');
      startPlayback();
      check(
        p.watching && starter === scizor && !camp.buyEvo('metalCoat'),
        'Replay sem exigir nem comprar item',
      );
      exitFilm();
      const challenge = { ...daily.settings(), who: scizor };
      begin(challenge.key, false, challenge);
      check(
        daily.active && starter === scizor && !partners.allowed(scizor),
        'Desafio diário empresta a rota',
      );
      daily.restore();
      menu();
      partners.open();
      chooseRow(hisui);
      check(ui.textContent.includes('Black Augurite'), 'Hisui abre a loja sem passar pela grade de rotas');
      buy();
      check(
        starter === hisui && partners.allowed(hisui) && partners.allowed(kleavor),
        'Itens compartilhados entre iniciais e ovos',
      );
      openCamp(2);
      const count = document.querySelectorAll('[onclick*="buyEvo"]').length;
      check(count === 11 && ui.textContent.includes('Itens de evolução'), 'Prateleira da Base');
      const now = camp.load().money;
      $('[onclick*="metalCoat"]').click();
      check(partners.allowed(scizor) && camp.load().money === now - 10000, 'Compra pela Base');
      const blocked = partnerLines.filter((r) => evolutionItems.needs(r.branch));
      const items = new Set(blocked.map((r) => evolutionItems.needs(r.branch)));
      check(blocked.length === 20 && items.size === 13, 'Cobertura das rotas');
      for (const id of items) if (!camp.data.evo.includes(id)) check(camp.buyEvo(id), 'Falta comprar ' + id);
      check(camp.load().evo.length === 13, 'Todos os itens persistem');
      return blocked.length;
    });
    assert.equal(results, 20);
    assert.deepEqual(errors, []);
    console.log(
      'OK · 20 rotas, 13 itens permanentes, melhorias, compra pelo seletor e Base, treino, desafio e replay',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
