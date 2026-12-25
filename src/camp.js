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
    ['Shiny Charm', '+⅓ da chance base de shiny selvagem', 3, 6000, 'shinyOdds', 1 / 3],
  ];
  const products = [
    ['Lure', 'Dobra a chance de shiny selvagem', 800],
    ['Rare Candy', 'Comece com XP para o nível 3', 1200],
    ['Lucky Egg', '+25% de XP', 1500],
    ['Luck Incense', '+50% de moedas', 2000],
    ['X Attack', '+10% de dano', 1500],
    ['Max Revive', 'Volte uma vez com 50% dos PV', 5000],
  ];
  const costs = [0, 30000, 100000, 300000, 800000];
  const int = (n, max = 1e9) => (Number.isSafeInteger(n) && n >= 0 ? Math.min(max, n) : 0);
  const ranksOf = (r) => upgrades.map((u, i) => int(r?.[i], u[2]));
  const counts = (o) =>
    Object.fromEntries(Object.entries(o || {}).filter(([k, n]) => /^[1-9]\d{0,3}$/.test(k) && int(n) > 0));
  function parse(raw) {
    let a = {};
    try {
      a = JSON.parse(raw) || {};
    } catch {}
    return {
      money: int(a.money),
      shop: int(a.shop, 4),
      ranks: ranksOf(a.ranks),
      stock: products.map((_, i) => int(a.stock?.[i], 99)),
      armed: products.map((_, i) => a.armed?.[i] === true),
      seen: counts(a.seen),
      shiny: counts(a.shiny),
      periods: [0, 1].map((i) => ({
        key: int(a.periods?.[i]?.key, 1e12),
        totals: Array.from({ length: 6 }, (_, j) => int(a.periods?.[i]?.totals?.[j])),
        rewards: int(a.periods?.[i]?.rewards, 7),
      })),
      gift: int(a.gift, 1e12),
      buddy: int(a.buddy, 9999),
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
    if (bossProfiles[id]) return [150, 151, 251, 385, 493].includes(+id) ? 1 : 3;
    return [1, 3, 3, 2, 2, 1][wildProfiles[id]?.[0]] || 1;
  }
  function caught(id) {
    return !!account.shiny[id] || account.seen[id] >= needed(+id);
  }
  function buddy(id) {
    load();
    if (!Number.isInteger(id) || (id && (!caught(id) || (!wildProfiles[id] && !bossProfiles[id]))))
      return false;
    account.buddy = id;
    save();
    return true;
  }
  function start() {
    if (p.training) return;
    let cfg;
    if (p.watching) cfg = playback?.run?.camp;
    else {
      load();
      const items = account.armed
        .map((a, i) => (a && account.stock[i] ? i : -1))
        .filter((i) => i >= 0)
        .slice(0, slots());
      cfg = {
        ranks: account.ranks.slice(),
        items,
        buddy: account.buddy,
        shiny: !!account.shiny[account.buddy],
      };
      for (const i of items) {
        account.stock[i]--;
        account.armed[i] = false;
      }
      if (items.length) save();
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
    };
    const friend = int(cfg?.buddy, 9999);
    if (friend && (wildProfiles[friend] || bossProfiles[friend]))
      p.buddy = { id: friend, x: p.x - 42, y: p.y + 12, r: 8, walk: 0, shiny: cfg.shiny === true };
    p.greed = p.shinyOdds = 1;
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
  }
  function knockout(o) {
    const r = p.expedition;
    if (!r || !Number.isInteger(o.id) || (!wildProfiles[o.id] && !bossProfiles[o.id])) return;
    if (o.big || o.mythical) r.bosses++;
    r.foes[o.id] = (r.foes[o.id] || 0) + 1;
    if (o.shiny) r.shiny[o.id] = 1;
  }
  function finish(won) {
    const r = p?.expedition;
    if (!r || !progressAllowed()) return null;
    load();
    periods();
    r.won ||= won;
    const total =
      r.coins +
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
      if (r.shiny[id]) account.shiny[id] = 1;
      if (!had && caught(id)) captures++;
    }
    r.foes = {};
    r.shiny = {};
    save();
    return { pay, captures, ready: missions().filter((m) => !m.paid && m.value >= m.goal).length };
  }
  return {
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
