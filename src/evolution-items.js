// Chaves de evolução permanentes da Base. As linhas antigas e as rotas
// livres não entram nesta lista, mesmo quando a espécie aparece em outra rota.
const evolutionItems = (() => {
  const price = 10000;
  const shelf = 2; // Os índices de loja começam em zero. A prateleira abre no Nv. 3.
  const catalog = {
    dawnStone: ['Dawn Stone', 'gallade froslass'],
    kingsRock: ["King's Rock", 'politoed'],
    metalCoat: ['Metal Coat', 'scizor'],
    blackAugurite: ['Black Augurite', 'kleavor typhlosionHisui samurottHisui decidueyeHisui goodraHisui'],
    auspiciousArmor: ['Auspicious Armor', 'armarouge'],
    maliciousArmor: ['Malicious Armor', 'ceruledge'],
    tartApple: ['Tart Apple', 'flapple'],
    sweetApple: ['Sweet Apple', 'appletun'],
    shedShell: ['Shed Shell', 'shedinja'],
    chippedPot: ['Chipped Pot', 'polteageistAntique'],
    sparklingStone: ['Sparkling Stone', 'raichuAlola marowakAlola exeggutorAlola'],
    leafStone: ['Leaf Stone', 'exeggutor'],
    shinyStone: ['Shiny Stone', 'florges'],
  };
  const ids = Object.keys(catalog);
  const gates = new Map();
  for (const id of ids) for (const branch of catalog[id][1].split(' ')) gates.set(branch, id);
  const read = (raw) => (Array.isArray(raw) ? ids.filter((id) => raw.includes(id)) : []);
  const name = (id) => catalog[id]?.[0] || '';
  const needs = (branch) => gates.get(branch) || '';
  function missing(branch) {
    const id = needs(branch);
    return id && !camp.data.evo.includes(id) ? id : '';
  }
  function purchasable(a, id) {
    return ids.includes(id) && !a.evo.includes(id) && a.shop >= shelf && a.money >= price;
  }
  function targets(id) {
    return partnerLines
      .filter((r) => needs(r.branch) === id)
      .map((r) => r.titles.at(-1))
      .join(' · ');
  }

  function shop(a) {
    if (a.shop < shelf) return '<h3>Itens de evolução · Loja Nv. 3</h3>';
    const rows = ids
      .map((id) => {
        const owned = a.evo.includes(id);
        const action = owned ? '<em>Adquirido ✓</em>' : campPrice('buyEvo', "'" + id + "'", price);
        return (
          '<article class="product' +
          (owned ? ' packed' : '') +
          '"><div><b>' +
          name(id) +
          '</b><small>' +
          targets(id) +
          '</small></div><div class="pack-actions">' +
          action +
          '</div></article>'
        );
      })
      .join('');
    return (
      '<h3>Itens de evolução · ' +
      a.evo.length +
      '/' +
      ids.length +
      '<small>Permanentes · Não ocupam espaço na bolsa</small></h3><div class="camp-grid">' +
      rows +
      '</div>'
    );
  }

  // Na seleção, a compra só acontece por confirmação explícita. O mesmo
  // item libera todas as suas rotas, inclusive as de ovos ainda fechados.
  let selection = null;
  function request(i, id, route) {
    if (mode !== 'camp' || playback || !ids.includes(id)) return;
    const a = camp.load();
    if (a.evo.includes(id)) return partners.pick(i, true);
    selection = { i, id, route };
    const form = partners.maxForm(i);
    const label = partners.title(i, form),
      dex = partners.dex(i, form);
    const next = a.shop + 1,
      upgrade = a.shop < shelf;
    const amount = upgrade ? camp.costs[next] : price;
    const action = upgrade ? 'Loja Nv. ' + (next + 1) : 'Comprar e escolher';
    const funds = a.money < amount ? '<p>Faltam ' + campMoney(amount - a.money) + '</p>' : '';
    const note = upgrade ? '<p>Disponível na Loja Nv. 3 por ' + campMoney(price) + '.</p>' : '';
    preload(dex);
    panel(
      '<div class="camp-top"><button onclick="evolutionItems.cancel()">‹ Voltar</button>' +
        '<span>Base · Loja Nv. ' +
        next +
        '</span><strong>' +
        campMoney(a.money) +
        '</strong></div>',
      '<section class="camp-list"><article class="daily-event"><canvas data-buddy="' +
        dex +
        '" width="108" height="98"></canvas><div><b>' +
        partners.title(i) +
        ' → ' +
        label +
        '</b><small>' +
        name(id) +
        ' · Permanente</small></div></article>' +
        '<p>Libera ' +
        targets(id) +
        '</p>' +
        note +
        funds +
        '<button class="cash" id="evolutionPurchase" onclick="evolutionItems.confirm(' +
        next +
        ')"' +
        (a.money < amount ? ' disabled' : '') +
        '>' +
        action +
        ' · ' +
        campMoney(amount) +
        '</button></section>',
      'camp-panel',
    );
  }
  function cancel() {
    if (!selection || !$('#evolutionPurchase')) return;
    const { i, route } = selection;
    selection = null;
    partners.open(route ? partners.dex(i) : 0);
  }
  function confirm(next) {
    if (!selection || mode !== 'camp' || playback || !$('#evolutionPurchase')) return;
    const { i, id, route } = selection;
    selection = null;
    const a = camp.load();
    if (a.shop + 1 === next && !a.evo.includes(id)) {
      const ok = a.shop < shelf ? camp.buy('shop', next) : camp.buyEvo(id);
      sfx(ok ? 'coin' : 'move');
    }
    if (camp.data.evo.includes(id)) partners.pick(i, true);
    else request(i, id, route);
  }
  return { price, read, name, needs, missing, purchasable, shop, request, cancel, confirm };
})();
