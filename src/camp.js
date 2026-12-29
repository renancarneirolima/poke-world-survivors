// Progresso entre partidas. Os bônus usados na largada ficam registrados no replay.
const camp = (() => {
  const key = 'pws.camp.v1';
  const upgrades = [
    ['HP Up', '+10 PV máximos', 5, 200, 'max', 10],
    ['Protein', '+5% de dano', 5, 300, 'power', 0.05],
    ['Iron', '+1 de defesa', 3, 400, 'armor', 1],
    ['Carbos', '+3,4 de velocidade', 3, 250, 'pace', 3.4],
    ['Calcium', '+5% de área', 3, 300, 'area', 0.05],
    ['Zinc', '−2,5% de recarga', 3, 450, 'cooldown', -0.025],
    ['PP Up', '+1 projétil', 1, 3000, 'extraShots', 1],
    ['Exp Charm', '+3% de XP', 5, 250, 'growth', 0.03],
    ['Amulet Coin', '+10% de moedas', 5, 250, 'greed', 0.1],
    ['Ability Capsule', '+1 troca de cartas', 3, 500, 'rerolls', 1],
    ['Escape Rope', '+1 pulo de escolha', 3, 300, 'skips', 1],
    ['Shiny Charm', '+⅓ da chance base de shiny selvagem e 2× chance de carta shiny desde o 1º nível', 3, 6000, 'shinyOdds', 1 / 3],
  ];
  const products = [
    ['Lure', 'Dobra a chance de shiny selvagem', 800],
    ['Rare Candy', 'Comece com XP para o nível 3', 1200],
    ['Lucky Egg', '+25% de XP', 1500],
    ['Luck Incense', '+50% de moedas', 2000],
    ['X Attack', '+10% de dano', 1500],
    ['Max Revive', 'Volte uma vez com 50% dos PV', 5000],
    ['Incense', 'Dobra a chance de encontrar ovos', 600],
    ['Honey', 'Ativa o surto do dia com peso dobrado', 700],
    ['Everstone', 'Mantém a forma inicial com +15% de PV e dano', 3000],
  ];
  const costs = [0, 30000, 100000, 300000, 800000];
  // Os índices dos quatro primeiros ovos já existem nos saves da Beta.
  // A categoria 4 é do dojo (Kubfu), não entra nas incubadoras.
  const nursery = [
    ['Comum', 2000, 1500, 300],
    ['Raro', 4000, 4000, 600],
    ['Ultra', 8000, 9000, 1200],
    ['Fóssil', 3000, 5500, 800],
    ['Dojo', 0, 0, 0],
    ['de Escavação', 3000, 4500, 800],
    ['da Amizade', 2000, 3500, 600],
    ['Assombrado', 3000, 6000, 1500],
    ['de Kecleon', 4000, 8000, 2500],
    ['de Galar', 3000, 5500, 1500],
    ['de Exploração', 2000, 3000, 600],
    ['de Alola', 3000, 5500, 1500],
    ['de Hisui', 3000, 5500, 1500],
    ['de Paldea', 3000, 5500, 1500],
    ['de Natal', 3000, 6000, 1500],
  ];
  const eggNames = nursery.map(([name]) => name);
  const eggSteps = nursery.map(([, steps]) => steps);
  // A tabela original também é a nota fiscal dos ovos já comprados na Beta.
  const oldPrices = nursery.map(([, , price]) => price);
  const prices = [1500, 4000, 9000, 0, 0, 0, 0, 6000, 10000, 8000, 0, 8000, 8000, 8000, 6000];
  const eggTiers = nursery.map((_, i) => i).filter((i) => i !== 4);
  const oldPools = { 92: 0, 133: 1, 351: 1, 479: 2, 280: 2, 137: 2, 138: 3, 140: 3 };
  const travel = [11, 9, 12, 13];
  const rocket = { 132: 3000, 10263: 4000, 303: 4000, 359: 5000, 29: 4500, 32: 4500,
    173: 6000, 311: 4000, 312: 4000 };
  const reserves = [
    [924, 664, 115, 127, 427, 669], [778, 307, 690], [877, 227, 529, 780, 322, 774, 236],
    [131, 489, 613, 974, 712],
  ];
  const marketDay = () => Math.floor((Date.now() - 10800000) / 86400000); // Brasília
  const int = (n, max = 1e9) => (Number.isSafeInteger(n) && n >= 0 ? Math.min(max, n) : 0);
  const ranksOf = (r) => upgrades.map((u, i) => int(r?.[i], u[2]));
  const counts = (o) =>
    Object.fromEntries(Object.entries(o || {}).filter(([k, n]) => /^[1-9]\d{0,4}$/.test(k) && int(n) > 0));
  function parse(raw) {
    let a = {};
    try {
      a = JSON.parse(raw) || {};
    } catch {}
    const legendGoals = Object.fromEntries(Object.entries(a.legendGoals || {}).filter(([k, n]) =>
      /^[a-z]{1,18}$/.test(k) && int(n) > 0));
    // A antiga Beta concedia o parceiro por tesouros ou porcas, sem a escavação.
    if (!a.pathVersion) {
      if (legendGoals.stones >= 3) legendGoals.diamond = 1;
      if (legendGoals.nuts >= 400) legendGoals.box = 1;
    }
    if (int(a.pathVersion) < 2) {
      if (legendGoals.elites >= 50) {
        legendGoals.cells = 95;
        legendGoals.cores = 5;
      }
      if (legendGoals.stars >= 4) {
        legendGoals.day = legendGoals.night = legendGoals.rift = 1;
        legendGoals.solgaleo = 1;
      }
      if (legendGoals.stars >= 8) legendGoals.lunala = 1;
    }
    return {
      money: int(a.money),
      evo: typeof evolutionItems === 'undefined' ? [] : evolutionItems.read(a.evo),
      room: a.room && typeof a.room === 'object' ? a.room : null,
      outbreak: a.outbreak === true,
      shadow: a.shadow === true,
      // Quem já tinha Mewtwo antes da revisão conserva a captura.
      legacyMewtwo: a.legacyMewtwo === true || (a.legacyMewtwo == null && int(a.seen?.[150]) > 0),
      purified: a.purified === true,
      shadowSteps: int(a.shadowSteps, 18000),
      dry: int(a.dry, 20),
      roamers: typeof roamers === 'undefined' ? {} : roamers.clean(a.roamers),
      pathVersion: 2,
      legendGoals,
      looks: counts(a.looks),
      partners: Object.fromEntries(Object.entries(a.partners || {}).filter(([id,v]) =>
        /^[1-9]\d{0,4}$/.test(id) && v === true)),
      hatched: int(a.hatched),
      lastHatch: int(a.lastHatch, 99999),
      eggVersion: 2,
      lastDuplicate: int(a.lastDuplicate, 2500),
      nursery: Object.fromEntries([
        'day', 'regular', 'trip', 'kecleon', 'stampDay', 'stamps', 'rareGift', 'shinyGift',
        'runs', 'hits', 'rain', 'water', 'tokens', 'candy', 'gifts', 'winter', 'fishing',
      ].map(k => [k, int(a.nursery?.[k])])),
      repeats: nursery.map((_, i) => int(a.repeats?.[i], 5)),
      eggs: (Array.isArray(a.eggs) ? a.eggs : [])
        .filter((e) => e && eggTiers.includes(e.tier))
        .slice(0, 11)
        .map((e) => ({
          tier: e.tier,
          steps: int(e.steps, eggSteps[e.tier]),
          paid: e.paid === true,
          legacy: a.eggVersion !== 2 || e.legacy === true,
          cost: e.paid ? int(e.cost, 320000) || oldPrices[e.tier] : 0,
          shiny: e.shiny === true && e.tier === 8,
        })),
      shop: int(a.shop, 4),
      ranks: ranksOf(a.ranks),
      stock: products.map((_, i) => int(a.stock?.[i], 99)),
      armed: products.map((_, i) => a.armed?.[i] === true),
      seen: counts(a.seen),
      shiny: counts(a.shiny),
      escapedShiny: counts(a.escapedShiny),
      periods: [0, 1].map((i) => ({
        key: int(a.periods?.[i]?.key, 1e12),
        totals: Array.from({ length: 6 }, (_, j) => int(a.periods?.[i]?.totals?.[j])),
        rewards: int(a.periods?.[i]?.rewards, 7),
      })),
      gift: int(a.gift, 1e12),
      buddy: int(a.buddy, 99999),
    };
  }
  let account = parse(),
    offline = false;
  function load() {
    if (!offline)
      try {
        account = parse(localStorage.getItem(key));
      } catch {
        offline = true;
      }
    if (typeof legendPaths !== 'undefined') legendPaths.migrate(account);
    return account;
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(account));
      offline = false;
    } catch {
      offline = true;
    }
  }
  function slots() {
    return [2, 3, 3, 4, 4][account.shop];
  }
  function price(i) {
    return Math.round((upgrades[i][3] * (i === 11 ? 2 : 1.6) ** account.ranks[i]) / 10) * 10;
  }
  function buy(type, i) {
    load();
    if (type === 'item' && i === 8 && account.shop < 2) return false;
    if (!Number.isInteger(i) || i < 0) return false;
    let cost;
    if (type === 'rank' && upgrades[i] && account.ranks[i] < upgrades[i][2]) {
      cost = price(i);
    } else if (type === 'item' && products[i] && account.stock[i] < 99) {
      cost = products[i][2];
    } else if (type === 'shop' && i === account.shop + 1 && costs[i]) {
      cost = costs[i];
    } else return false;
    if (account.money < cost) return false;
    account.money -= cost;
    if (type === 'rank') account.ranks[i]++;
    if (type === 'shop') account.shop++;
    if (type === 'item') account.stock[i]++;
    save();
    return true;
  }
  function buyEvo(id) {
    if (typeof playback !== 'undefined' && playback) return false;
    load();
    if (!evolutionItems.purchasable(account, id)) return false;
    account.money -= evolutionItems.price;
    account.evo.push(id);
    save();
    return true;
  }
  function arm(i) {
    load();
    if (
      !Number.isInteger(i) ||
      !account.stock[i] ||
      (!account.armed[i] && account.armed.filter(Boolean).length >= slots())
    )
      return false;
    account.armed[i] = !account.armed[i];
    save();
    return true;
  }
  // Usar datas do calendário local sem somar horas evita reset duplo no horário de verão.
  function periods(now = new Date()) {
    const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
    [day, day - ((now.getDay() + 6) % 7)].forEach((k, i) => {
      if (account.periods[i].key !== k)
        account.periods[i] = { key: k, totals: [0, 0, 0, 0, 0, 0], rewards: 0 };
    });
    return day;
  }
  const goals = [
    'Derrote selvagens',
    'Sobreviva (segundos)',
    'Ganhe níveis',
    'Derrote chefes',
    'Colete moedas',
    'Vença partidas',
  ];
  function missions() {
    periods();
    return account.periods.flatMap(({ key, totals, rewards }, week) => {
      const pool = week
        ? [
            [3, 7, 2200],
            [0, 1500, 1800],
            [5, 1, 3000],
            [1, 2400, 2400],
            [2, 110, 2000],
          ]
        : [
            [0, 80, 300],
            [1, 180, 350],
            [2, 10, 300],
            [4, 100, 350],
            [3, 1, 450],
          ];
      return Array.from({ length: week ? 2 : 3 }, (_, i) => {
        const [kind, goal, pay] = pool[(Math.floor(key / (week ? 7 : 1)) + 2 * i) % pool.length];
        return {
          name: goals[kind],
          goal,
          pay,
          week,
          i,
          period: key,
          value: Math.min(goal, totals[kind]),
          paid: !!(rewards & (1 << i)),
        };
      });
    });
  }
  function claim(index, stamp) {
    load();
    const quest = missions()[index];
    if (!quest || quest.period !== stamp || quest.paid || quest.value < quest.goal) return false;
    account.periods[quest.week].rewards |= 1 << quest.i;
    account.money += quest.pay;
    save();
    return true;
  }
  function gift() {
    load();
    const day = periods();
    if (account.gift === day) return false;
    account.gift = day;
    account.money += 250;
    save();
    return true;
  }
  function needed(id) {
    if ([807,1017,1024].includes(+id) || (+id >= 793 && +id <= 799) || (+id >= 803 && +id <= 806)) return 1;
    if (typeof festivalFights !== 'undefined' && festivalFights.needed(id)) return festivalFights.needed(id);
    if ([638, 639, 640, 647, 720].includes(+id)) return 1;
    if (+id === 150) return account.legacyMewtwo ? 1 : 5;
    if (bossProfiles[id]) return [151, 251, 385, 493].includes(+id) ? 1 : 3;
    return [1, 3, 3, 2, 2, 1][wildProfiles[id]?.[0]] || 1;
  }
  function caught(id) {
    return !!account.shiny[id] || account.seen[id] >= needed(+id);
  }
  // O trio de cada região, os três míticos, o final e as nove lendas das fendas.
  // Palkia e os encontros de eventos não integram a coleção exigida por Arceus.
  const regular = [144,145,146,243,244,245,377,378,379,151,251,385,150,249,250,382,383,384,483,380,381,386];
  function missingForArceus(a = account, run) {
    return regular.filter(id => !a.shiny?.[id] &&
      (a.seen?.[id] || 0) + (run?.foes?.[id] || 0) < needed(id));
  }
  function canFollow(id) {
    return !!(wildProfiles[id] || bossProfiles[id] ||
      (typeof partners !== 'undefined' && partners.name(id)));
  }
  function buddy(id) {
    load();
    if (!Number.isInteger(id) || (id && (!caught(id) || !canFollow(id))))
      return false;
    account.buddy = id;
    save();
    return true;
  }
  const fossils = [138, 140, 142, 345, 347, 408, 410, 564, 566, 696, 698];
  function incubators() {
    return 3 + Number(account.shop >= 3) + Number(account.shop >= 4);
  }
  function rollEgg(source) {
    const run = p?.expedition;
    if (!run || run.found >= 2 || !progressAllowed()) return;
    const [chance, common, rare] = {
      chest: [0.1, 0.85, 0.15],
      boss: [0.15, 0.7, 0.25],
      legend: [0.4, 0, 0.65],
      place: [0.25, 0.55, 0.4],
      defense: [[0.25, 0.5, 0.7, 0.85][difficulty], 0.6, 0.35],
      final: [1, 0, 0.7],
      endless: [1, 0, 0],
      amber: [1, 0, 0],
    }[source];
    const index = ++run.checks;
    if (
      (source === 'defense' || account.hatched || account.eggs.length || run.found) &&
      seed(mapSeed ^ 32391, index) >= chance * (p.incense ? 2 : 1)
    )
      return;
    const draw = seed(mapSeed ^ 78191, index);
    const tier = source === 'amber' ? 3 : draw < common ? 0 : draw < common + rare ? 1 : 2;
    run.eggs.push({ tier, step: Math.floor(run.distance / (16 * unitScale)) });
    run.found++;
  }
  function eggStock(tier) {
    const ids = typeof partners !== 'undefined' && partners.eggIds?.(tier);
    // O modo sem catálogo preserva as capturas dos quatro ovos originais.
    if (!ids) return { total: 0, known: 0, available: tier >= 0 && tier <= 3 };
    const known = ids.filter((id) => account.partners[id]).length;
    const queued = account.eggs.filter((e) => e.tier === tier).length;
    return { total: ids.length, known, available: known + queued < ids.length };
  }
  function eggPool(e) {
    const ids = typeof partners !== 'undefined' && partners.eggIds?.(e.tier);
    if (!ids || !e.legacy) return ids;
    // Ovos de antes da redistribuição conservam as famílias originais.
    const previous = ids.filter(id => oldPools[id] === undefined);
    for (const id of Object.keys(oldPools)) if (oldPools[id] === e.tier) previous.push(+id);
    return previous;
  }
  function drawPartner(e) {
    const pool = eggPool(e);
    if (!pool) return typeof partners !== 'undefined' && partners.egg(e.tier, Math.random, account.partners);
    const missing = pool.filter(id => !account.partners[id]);
    if (e.legacy && !missing.length) return 0;
    const certain = e.legacy || (missing.length && account.repeats[e.tier] >= 5);
    const even = [3, 7, 8, 14].includes(e.tier);
    const choices = certain ? missing : even ? pool : pool.concat(missing, missing);
    return choices[Math.floor(Math.random() * choices.length)] || 0;
  }
  function stamp() {
    if (typeof playback !== 'undefined' && playback) return;
    const n = account.nursery, day = marketDay();
    if (n.stampDay >= day) return;
    n.stampDay = day;
    n.stamps++;
    save();
  }
  function offer(i) {
    if (typeof partners === 'undefined' || !partners.eggIds) return { cost: oldPrices[i], note: '' };
    const day = marketDay();
    const n = account.nursery;
    const today = n.day === day ? n : {};
    const cost = prices[i];
    if (i <= 2) {
      const roll = seed(day, 80741);
      const chosen = roll < .60 ? 0 : roll < .94 ? 1 : 2;
      if (chosen !== i) return { note: 'Baús e chefes' };
      return today.regular ? { note: 'Vitrine · vendido hoje' } : { cost, note: 'Vitrine · 1 por dia' };
    }
    if (i === 3) return { note: 'Âmbar antigo · Subterrâneo' };
    if (i === 5) return { note: 'Restaure fósseis no Subterrâneo' };
    if (i === 6) return { cost: n.runs >= 3 ? 0 : undefined, note: 'Presente · ' + Math.min(3, n.runs) + '/3 partidas' };
    if (i === 7) return { cost, note: 'Duskull · ' + n.candy + ' doces' };
    if (i === 8) {
      const count = today.kecleon || 0;
      return { cost: count < 6 ? cost * 2 ** count : undefined, note: 'Kecleon · ' + count + '/6 hoje' };
    }
    if (i === 10) return { note: 'Encontros e pesquisas' };
    if (i === 14) return { cost, note: 'Delibird · ' + n.gifts + ' presentes' };
    if (travel.includes(i)) {
      const week = Math.floor((day - Date.UTC(2026, 10, 16) / 86400000) / 7);
      const away = ((travel.indexOf(i) - week) % 4 + 4) % 4;
      if (away) return { note: 'Viagem · daqui a ' + away + (away === 1 ? ' semana' : ' semanas') };
      return today.trip ? { note: 'Viagem · vendido hoje' } : { cost, note: 'Viagem · 1 por dia' };
    }
    return {};
  }
  const blocked = () => (typeof playback !== 'undefined' && playback) || account.eggs.length >= incubators() + 6;
  function stampGift(i) {
    load();
    const n = account.nursery;
    const gift = i === 1 ? 'rareGift' : i === 8 ? 'shinyGift' : '';
    if (blocked() || !gift || n[gift] || n.stamps < (i === 1 ? 7 : 100)) return false;
    n[gift] = 1;
    account.eggs.push({ tier: i, steps: 0, shiny: i === 8 });
    save();
    return true;
  }
  function buyEgg(i, quote, currency) {
    load();
    if (!eggTiers.includes(i) || blocked() || !eggStock(i).available) return false;
    const { cost } = offer(i);
    if (cost == null) return false;
    const n = account.nursery;
    // Não cobrar uma cotação vencida nem aceitar duas vezes o mesmo clique.
    if (currency) {
      const alt = i === 7 ? 'candy' : i === 14 ? 'gifts' : '';
      const price = i === 7 ? 1000 : 500;
      if (!alt || alt !== currency || n[alt] < price) return false;
      n[alt] -= price;
    } else {
      if (account.money < cost || ((quote != null || cost >= 80000) && quote !== cost)) return false;
      account.money -= cost;
    }
    const day = marketDay();
    if (n.day !== day) Object.assign(n, { day, regular: 0, trip: 0, kecleon: 0 });
    if (i <= 2) n.regular = 1;
    if (i === 8) n.kecleon++;
    if (travel.includes(i)) n.trip = 1;
    account.eggs.push({ tier: i, steps: 0, paid: !currency && !!cost, cost: currency ? 0 : cost });
    save();
    return true;
  }
  function familyHint(tier, id) {
    if (tier === 5) return 'Escave cristais no Subterrâneo';
    if (tier === 3) return 'Âmbar antigo · Subterrâneo';
    if (tier === 6) return 'Incubadoras · Presente da Amizade após 3 partidas';
    if (tier === 7) return 'Incubadoras · Ovo Assombrado por 1.000 doces ou ₽ 6.000';
    if (tier === 8) return 'Ovo de Kecleon · Vitrine';
    if (tier === 14) return 'Incubadoras · Ovo de Natal por 500 presentes ou ₽ 6.000';
    if (travel.includes(tier)) return 'Viagem · Ovo ' + eggNames[tier] + ' · ' + offer(tier).note;
    if (tier !== 10) return 'Ovo ' + eggNames[tier];
    const n = account.nursery;
    if (rocket[id]) return 'Incubadoras · Rocket · ' + rocket[id] + ' fichas';
    if (id === 56) return 'Sofra golpes · ' + Math.min(100, n.hits) + '/100';
    if (id === 704) return 'Chuva, Praia ou Jardim · ' + Math.min(3, n.rain) + '/3 partidas';
    if (id === 978) return 'Tipo Água ou Dragão · ' + Math.min(3, n.water) + '/3 partidas';
    if (id === 746) return 'Pesca · fique parado num lago por 5 s';
    if (id === 489 && typeof legendQuests !== 'undefined' && !legendQuests.allowed('manaphy',account))
      return 'Choque o Ovo de Manaphy, depois procure na Clareira secreta';
    if (id === 442) return 'Vença Spiritomb no Cemitério';
    if (id === 351) return 'Encontre Castform durante o clima especial após 2 min e 30 s';
    if (id === 479) return 'Fique 1,6 s perto da TV na Casa do baú';
    if (id === 225) return 'Natal · ' + Math.min(1500, n.winter) + '/1500 presentes';
    if (id === 991) return 'Natal · desbloqueie Delibird e as 4 famílias do Ovo de Natal';
    return 'Safári · derrote raros na Clareira secreta';
  }
  function award(id) {
    account.partners[id] = true;
    account.seen[id] = Math.max(account.seen[id] || 0, needed(id));
  }
  function redeem(id) {
    load();
    const n = account.nursery;
    if ((typeof playback !== 'undefined' && playback) || !Number.isInteger(id) ||
        !rocket[id] || n.tokens < rocket[id] || account.partners[id]) return false;
    n.tokens -= rocket[id];
    award(id);
    save();
    return true;
  }
  function tradeTokens() {
    load();
    if ((typeof playback !== 'undefined' && playback) || account.money < 2000 ||
        !Object.keys(rocket).some(id => !account.partners[id])) return false;
    account.money -= 2000;
    account.nursery.tokens += 100;
    save();
    return true;
  }
  // Aquisições de campo são creditadas só ao encerrar. Sorteio independente do combate.
  function discover(source) {
    const r = p?.expedition;
    if (!r || !progressAllowed() || typeof partners === 'undefined') return;
    const index = (r.searches = (r.searches || 0) + 1);
    const phione = typeof legendQuests === 'undefined' || legendQuests.allowed('manaphy',account);
    const fresh = id => (id!==489 || phione) && !account.partners[id] && !p.newPartners?.[id];
    let pool;
    if (source === 'safari') {
      const home = [3, 3, 2, 0, 1, 2, 2, 2][biome.id];
      pool = reserves[home].filter(fresh);
      if (!pool.length) pool = reserves.flat().filter(fresh);
      if (!pool.length && home===3 && phione && !account.shiny[490] && typeof legendQuests !== 'undefined') {
        legendQuests.phione(r);
        return 489;
      }
    } else if (source === 'dig') {
      if (r.restored || (++r.crystals < 3 && seed(mapSeed ^ 74311, index) >= .20)) return;
      pool = partners.eggIds(5).filter(fresh);
      r.restored = true;
    } else if (source === 442 || source === 746) pool = [source].filter(fresh);
    if (!pool?.length) return;
    const id = pool[Math.floor(seed(mapSeed ^ 76321, index) * pool.length)];
    (p.newPartners ??= {})[id] = true;
    if (typeof say === 'function') say('Novo parceiro · ' + partners.name(id), 2);
    if (id===489 && typeof legendQuests !== 'undefined') legendQuests.phione(r);
    return id;
  }
  function explore(surface, still, dt) {
    const r = p.expedition;
    if (!r || p.training || p.watching) return;
    if (!r.rain && (biome.id === 1 || biome.id === 3 || sky?.id === 'rain')) r.rain = true;
    if (r.fished) return;
    r.fishing = still && surface === 'water' ? (r.fishing || 0) + dt : 0;
    if (r.fishing >= 5) {
      r.fished = true;
      discover(746);
    }
  }
  function winterPrize() {
    if (typeof partners === 'undefined' || !partners.eggIds) return;
    const pool = partners.eggIds(14);
    if (account.partners[225] && pool.length && pool.every(id => account.partners[id])) {
      award(991);
      account.shiny[991] = account.looks[991] = 1;
    }
  }
  function fieldJournal(r) {
    if (typeof partners === 'undefined' || !partners.eggIds) return;
    const n = account.nursery;
    if (!r.counted) {
      n.runs++;
      r.counted = true;
    }
    if (r.rain && !r.rainCounted) {
      n.rain++;
      r.rainCounted = true;
    }
    if (!r.waterCounted && (r.water || p.types?.some(t => t === 2 || t === 3))) {
      n.water++;
      r.waterCounted = true;
    }
    n.hits += r.strikes || 0;
    r.strikes = 0;
    if (n.hits >= 100) award(56);
    if (n.rain >= 3) award(704);
    if (n.water >= 3) award(978);
    // Sem servidor de eventos, missões locais continuam pagando o ano inteiro.
    const points = Math.floor(kills / 10) + r.bosses * 10;
    const gained = Math.max(0, points - (r.season || 0));
    r.season = points;
    n.tokens += gained * 2;
    n.gifts += gained;
    n.candy += gained * 2;
    n.winter += gained;
    if (n.winter >= 1500) award(225);
    winterPrize();
  }
  function bankEggs(r) {
    const steps = Math.floor(r.distance / (16 * unitScale));
    const slots = incubators();
    function add(e, n) {
      e.steps = Math.min(eggSteps[e.tier], e.steps + n);
    }
    for (const e of account.eggs.slice(0, slots)) add(e, steps - r.walked);
    r.walked = steps;
    let eggs = 0,
      refund = 0;
    for (const { tier, step } of r.eggs) {
      if (account.eggs.length >= slots + 6) {
        refund += nursery[tier][3];
        continue;
      }
      const e = { tier, steps: 0 };
      if (account.eggs.length < slots) add(e, steps - step);
      account.eggs.push(e);
      eggs++;
    }
    account.money += refund;
    r.eggs = [];
    return { eggs, refund };
  }
  function grantPartner(id, shiny = false) {
    if (!Number.isInteger(id) || id < 1 || id > 99999 || (typeof playback !== 'undefined' && playback)) return false;
    load();
    account.partners[id] = true;
    if (shiny) {
      account.shiny[id] = 1;
      account.looks[id] ||= 1;
    }
    save();
    return true;
  }
  function companionFromEgg(e) {
    if (e.tier > 3) return 0;
    const pool =
      e.tier === 3
        ? fossils.filter((id) => wildProfiles[id])
        : Object.keys(wildProfiles)
            .map(Number)
            .filter((id) => [[1, 2], [3, 4], [5]][e.tier].includes(wildProfiles[id][0]));
    const missing = pool.filter((id) => !caught(id));
    const choices = account.repeats[e.tier] >= 5 && missing.length ? missing : pool.concat(missing, missing);
    return choices[Math.floor(Math.random() * choices.length)] || 0;
  }
  function eggRefund(e) {
    if (!e || e.shiny || !e.paid) return 0;
    const pool = eggPool(e);
    return pool && pool.every(id => account.partners[id]) ? e.cost : 0;
  }
  function hatch(i) {
    load();
    const e = account.eggs[i];
    if (!Number.isInteger(i) || !e || i >= incubators() || (typeof playback !== 'undefined' && playback)) return false;
    // Outra recompensa pode ter liberado a última família após a compra.
    // Nesse caso é possível recuperar o valor sem ter de concluir os passos.
    const refund = eggRefund(e);
    if (refund) {
      account.money += refund;
      account.eggs.splice(i, 1);
      save();
      return true;
    }
    if (e.steps < eggSteps[e.tier]) return false;
    const partner = drawPartner(e);
    const id = partner || companionFromEgg(e);
    if (!id) return false;
    const duplicate = partner ? !!account.partners[id] : caught(id);
    account.lastDuplicate = partner && duplicate ? nursery[e.tier][3] : 0;
    account.money += account.lastDuplicate;
    if (partner) account.partners[id] = true;
    account.repeats[e.tier] = duplicate ? Math.min(5, account.repeats[e.tier] + 1) : 0;
    account.seen[id] = Math.max(account.seen[id] || 0, needed(id));
    if (e.shiny || Math.random() < 0.01) {
      account.shiny[id] = 1;
      if (partner) account.looks[id] = 1;
    }
    account.lastHatch = id;
    winterPrize();
    account.hatched++;
    account.eggs.splice(i, 1);
    save();
    return true;
  }
  function today(day = periods()) {
    const choices = encounters[2].filter(ordinary);
    return choices[Math.floor(seed(day, 75145) * choices.length)];
  }
  function outbreak() {
    load();
    account.outbreak = !account.outbreak;
    save();
    return true;
  }
  function toggleShiny(id) {
    load();
    if (!account.looks[id] || playback) return false;
    account.looks[id] = account.looks[id] === 1 ? 2 : 1;
    save();
    return true;
  }
  function purify() {
    load();
    if (!account.shadow || account.purified || account.shadowSteps < 18000 || playback) return false;
    account.purified = true;
    save();
    return true;
  }
  function start() {
    if (p.training) return;
    let cfg;
    if (p.watching) cfg = playback?.run?.camp;
    else if (typeof daily !== 'undefined' && daily.active) cfg = daily.setup();
    else {
      load();
      const id = p.id;
      const legend = typeof partners !== 'undefined' && partners.isLegend();
      const unlocked = !!id && !account.looks[id] && ((!legend && p.shiny) || !!account.shiny[id]);
      if (unlocked) account.looks[id] = 1;
      const items = account.armed
        .map((a, i) => (a && account.stock[i] ? i : -1))
        .filter((i) => i >= 0)
        .slice(0, slots());
      cfg = {
        outbreak: account.outbreak || items.includes(7) ? today() : 0,
        ranks: account.ranks.slice(),
        items,
        buddy: account.buddy,
        shiny: !!account.shiny[account.buddy],
        partnerShiny: account.looks[id] === 1,
        cube: {
          cells: int(account.legendGoals.cells, 95),
          cores: int(account.legendGoals.cores, 5),
          bright: !!account.legendGoals.brightcore,
        },
        // Guarda a forma disponível no começo da partida, independente de conquistas futuras.
        baseOnly: (id === 891 && !partners.hasTower(starter)) ||
          (id === 808 && (account.legendGoals.nuts || 0) < 400),
        shadow: id === 150 && account.shadow ? (account.purified ? 2 : 1) : 0,
        ultra: typeof ultraHunt !== 'undefined' ? ultraHunt.plan(account) : 0,
        festival: typeof festivalFights !== 'undefined' ? festivalFights.plan(account) : 0,
        duel: typeof duels !== 'undefined' ? duels.plan(account) : null,
        roaming: typeof roamers !== 'undefined' ? roamers.plan(account) : null,
        hunt: { dry: account.dry, missing: [151, 251, 385].filter((n) => !caught(n)) },
      };
      for (const i of items) {
        account.stock[i]--;
        account.armed[i] = false;
      }
      if (items.length || unlocked) save();
      if (tape) tape.camp = cfg;
    }
    const items = Array.isArray(cfg?.items) ? cfg.items : [];
    p.expedition = {
      coins: 0,
      paid: 0,
      previous: [0, 0, 0, 0, 0, 0],
      won: false,
      foes: {},
      shiny: {},
      bosses: 0,
      eggs: [],
      crystals: 0,
      water: p.types?.some(t => t === 2 || t === 3),
      checks: 0,
      found: 0,
      walked: 0,
      distance: 0,
    };
    p.ultraGate = int(cfg?.ultra,9999);
    p.festival = int(cfg?.festival,9999);
    p.baseOnly = cfg?.baseOnly === true;
    if (cfg?.cube) {
      const cells = int(cfg.cube.cells, 95), cores = int(cfg.cube.cores, 5);
      const maxForm = cells + cores === 100 ? 2 : cells + cores >= 50 ? 1 : 0;
      p.cubePath = { cells, cores, maxForm, bright: cfg.cube.bright === true };
    }
    if (typeof cfg?.partnerShiny === 'boolean') p.shiny = cfg.partnerShiny;
    if (cfg?.hunt && Array.isArray(cfg.hunt.missing)) {
      p.mythicalHunt = { dry: int(cfg.hunt.dry, 20), missing: cfg.hunt.missing };
      if (typeof mythicalGuest === 'function') {
        const guest = mythicalGuest();
        if (guest) preload(guest.id);
      }
    }
    if (cfg?.roaming) roamers.init(cfg.roaming);
    if (cfg?.duel) duels.init(cfg.duel);
    p.shinyCards = cfg?.ranks?.[11] > 0;
    p.shadow = p.id === 150 && cfg?.shadow === 1;
    if (p.shadow) {
      p.power += 0.2;
      preload(10150);
    }
    if (p.id === 150 && cfg?.shadow === 2) {
      p.hp += 10;
      p.max += 10;
    }
    const friend = int(cfg?.buddy, 99999);
    if (friend && canFollow(friend))
      p.buddy = { id: friend, x: p.x - 42, y: p.y + 12, r: 8, walk: 0, shiny: cfg.shiny === true };
    p.greed = 1 + (p.greed || 0);
    p.shinyOdds = 1;
    ranksOf(cfg?.ranks).forEach((n, i) => {
      if (!n) return;
      const [, , , , stat, amount] = upgrades[i];
      p[stat] = (p[stat] || 0) + n * amount;
      if (stat === 'max') p.hp += n * amount;
    });
    if (items.includes(0)) p.shinyOdds *= 2;
    if (items.includes(1)) p.xp += costFor(1) + costFor(2);
    if (items.includes(2)) p.growth = (p.growth || 0) + 0.25;
    if (items.includes(3)) p.greed += 0.5;
    if (items.includes(4)) p.power += 0.1;
    if (items.includes(5)) p.revive = true;
    if (items.includes(6)) p.incense = true;
    if (cfg?.outbreak && wildProfiles[cfg.outbreak]?.[0] === 2 && ordinary(cfg.outbreak)) {
      p.outbreak = cfg.outbreak;
      p.honey = items.includes(7);
      preload(p.outbreak);
    }
    if (items.includes(8)) {
      p.everstone = true;
      p.power *= 1.15;
      const bonus = Math.round(p.max * 0.15);
      p.hp += bonus;
      p.max += bonus;
    }
  }
  function knockout(o) {
    const r = p.expedition;
    if (!r || !Number.isInteger(o.id) || (!wildProfiles[o.id] && !bossProfiles[o.id] && !o.hunt)) return;
    if (o.storm) legendPaths.advance('stormwin');
    if (typeof legendPaths !== 'undefined') legendPaths.knockout(o);
    if (o.big || o.mythical) r.bosses++;
    if (r.finale && o.mythical && [151, 251, 385].includes(o.id) && !o.raid) r.guestDown = true;
    if (o.id === 493 && (!endless || (!caught(493) && missingForArceus(account, r).length))) return;
    r.foes[o.id] = (r.foes[o.id] || 0) + 1;
    if (o.shiny) r.shiny[o.id] = 1;
  }
  function finish(won) {
    const r = p?.expedition;
    if (!r || !progressAllowed()) return null;
    load();
    periods();
    r.won ||= won;
    if (p.roam) roamers.bank(account);
    if (p.shadowPrize) account.shadow = true;
    if (p.shadow) {
      const steps = Math.floor(r.distance / (16 * unitScale));
      account.shadowSteps = int(account.shadowSteps + Math.max(0, steps - r.walked), 18000);
    }
    if (r.finale && !r.finalCounted) {
      r.finalCounted = true;
      account.dry = r.guestDown ? 0 : Math.min(20, account.dry + 1);
    }
    for (const id of Object.keys(p.newPartners || {})) award(id);
    fieldJournal(r);
    const total =
      r.coins - (r.tuition || 0) +
      Math.round(
        (clock * 0.5 +
          Math.max(0, clock - 900) * 0.5 +
          kills * 0.25 +
          (r.won ? 1000 : 0) +
          (endless?.defeats || 0) * 2500) *
          p.greed,
      );
    const pay = Math.max(0, total - r.paid);
    account.money += pay;
    r.paid += pay;
    const stats = [kills, Math.floor(clock), p.lv - 1, r.bosses, r.coins, Number(r.won)];
    for (const period of account.periods)
      stats.forEach((n, i) => {
        period.totals[i] += Math.max(0, n - r.previous[i]);
      });
    r.previous = stats;
    let captures = 0;
    for (const [id, n] of Object.entries(r.foes)) {
      const had = caught(id);
      account.seen[id] = (account.seen[id] || 0) + n;
      // A cor do lendário fica registrada na fuga. Só fica disponível na captura.
      // Cores já conquistadas nas versões anteriores continuam válidas.
      if (r.shiny[id] || account.escapedShiny[id]) {
        if ((regular.includes(+id) || [484,491,646].includes(+id)) && !caught(id)) {
          account.escapedShiny[id] = 1;
        } else {
          delete account.escapedShiny[id];
          account.shiny[id] = 1;
          if (bossProfiles[id] || (typeof roamers !== 'undefined' && roamers.has(id))) account.looks[id] ||= 1;
        }
      }
      if (!had && caught(id)) captures++;
    }
    if (typeof legendPaths !== 'undefined') legendPaths.bank(account, r);
    const hatchery = bankEggs(r);
    r.foes = {};
    r.shiny = {};
    save();
    return {
      pay: pay + hatchery.refund,
      eggs: hatchery.eggs,
      captures,
      ready: missions().filter((m) => !m.paid && m.value >= m.goal).length,
    };
  }
  return {
    grantPartner,
    decorate(next, buy) {
      if (mode !== 'camp' || playback) return false;
      load();
      if (!room.apply(account, next, buy)) return false;
      save();
      return true;
    },
    sword(id, shiny) {
      if (!progressAllowed() || ![638, 639, 640].includes(id)) return false;
      load();
      account.seen[id] = 1;
      if (shiny) account.shiny[id] = account.looks[id] = 1;
      const gift = !caught(647) && [638, 639, 640].every(caught);
      if (gift) account.seen[647] = 1;
      save();
      return gift;
    },
    hoopa(shiny) {
      load();
      account.seen[720] = 1;
      if (shiny) account.shiny[720] = 1;
      save();
    },
    toggleShiny,
    purify,
    hatch,
    hatchSea() {
      load();
      if (!legendQuests.hatch(account)) return false;
      save();
      return true;
    },
    incubators,
    eggNames,
    eggSteps,
    eggTiers,
    eggStock,
    eggRefund,
    eggPrices: prices,
    familyHint,
    offer,
    stamp,
    stampGift,
    explore,
    discover,
    redeem,
    tradeTokens,
    rocket,
    buyEgg,
    buyEvo,
    prices,
    rollEgg,
    today,
    outbreak,
    upgrades,
    products,
    costs,
    price,
    slots,
    buy,
    arm,
    start,
    knockout,
    finish,
    needed,
    caught,
    missingForArceus,
    buddy,
    load,
    claim,
    gift,
    missions,
    periods,
    get data() {
      return account;
    },
    get offline() {
      return offline;
    },
  };
})();
