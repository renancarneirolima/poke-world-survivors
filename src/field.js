// Os números identificam consumíveis tanto no chão quanto nos indicadores ativos.
const supplies = [
  ['Super Potion', 'heart', 4, '+60 PV'],
  ['X Attack', 'star', 1, '+50% do ataque base por 20 s'],
  ['Lucky Egg', 'seed', 6, 'Experiência em dobro por 12 s'],
  ['Max Ether', 'drop', 5, 'Especial recarregado'],
  ['Max Repel', 'wing', 2, 'Proteção e repulsão por 6 s'],
  ['Rare Candy', 'gem', 3, '+1 nível'],
  ['Poké Ball', 'orb', 4, 'Uma melhoria ou uma nova opção'],
  ['Potion', 'heart', 3, '+30 PV'],
  ['Exp. Share', 'star', 2, 'Atrai todos os doces de XP'],
  ['X Speed', 'wing', 5, 'Mais velocidade e ataques por 20 s'],
  ['Revive', 'gem', 6, 'Revive com metade dos PV'],
  ['Poké Flute', 'ring', 3, 'Adormece a horda por 6 s'],
  ['Voltorb', 'orb', 4, 'Explosão em toda a tela'],
  ['Oran Berry', 'seed', 2, '+30% dos PV'],
  ['Super Rod', 'beam', 1, 'Atrai todos os itens e doces de XP'],
  ['Berry Pouch', 'leaf', 0, 'Atrai as frutas'],
  ['Coin Case', 'ring', 6, 'Atrai as moedas'],
  ['Pokédollar', 'orb', 6, 'Troca extra a cada ₽ 250'],
  ['Prêmio Alfa', 'star', 1, 'Escolha uma melhoria rara'],
  ['MT', 'ring', 2, 'Aprenda o golpe do chefe derrotado'],
];
const districtSize = 864;
const tunnelSpan = 497; // 142 × 3,5. As duas entradas ficam no mesmo distrito.
let spent = new Set(),
  fieldPoints = [],
  fieldArea = '',
  fieldDrops = [],
  siteCache = new Map();
function resetField() {
  wildRoutes = new WeakMap();
  spent.clear();
  siteCache.clear();
  fieldArea = '';
  fieldDrops = [];
  p.buffs = {};
  visit = null;
  defense = null;
  waypoint = null;
  p.coins = 0;
  p.revive = false;
  transit = null;
  resetProps();
  refreshField();
  refreshProps();
}

// A abertura usa seu próprio sorteio. Trocar de direção ou abrir o mapa primeiro
// nunca altera a posição de um marco nem os sorteios da horda.
function startingSites(random, id) {
  const supply = { key: id + '/0', x: -176, y: 86, kind: 1 };
  const points = [supply];
  const place = (site, radius) => {
    const start = random() * TAU;
    // Há sempre espaço no arco oposto aos pontos já escolhidos.
    for (let i = 0; i < 32; i++) {
      const a = start + i * TAU * 13 / 32;
      const x = Math.round(radius * Math.cos(a)), y = Math.round(radius * Math.sin(a));
      if (points.some(o => Math.hypot(x - o.x, y - o.y) < (o === supply ? 184 : 290))) continue;
      points.push({ ...site, x, y });
      return;
    }
  };
  place({ key: id + '/cabin', kind: -1, site: 'cottage', tutorial: true }, 201 + random() * 56);
  place({ key: id + '/beacon', kind: -2 }, 250 + random() * 22);
  return points;
}

let districtSeed;
function district(i, j) {
  if (districtSeed !== mapSeed) {
    districtSeed = mapSeed;
    siteCache.clear();
  }
  const cacheKey = cellKey(i, j);
  const cached = siteCache.get(cacheKey);
  if (cached) return cached;
  const id = i + ',' + j;
  const random = rng(Math.floor(seed(mapSeed + i * 4187, j * 719 - 97) * 4294967296));
  const points = !i && !j ? startingSites(random, id) : [];
  if (i || j) {
    // Um dos quatro setores vizinhos sempre tem uma enfermaria.
    const side = Math.floor(seed(mapSeed, 51949) * 4);
    const clinic = Math.abs(i) + Math.abs(j) === 1 &&
      (i === 1 ? 0 : j === 1 ? 1 : i === -1 ? 2 : 3) === side;
    const jitter = radius => Math.floor(random() * (radius * 2 + 1)) - radius;
    if (clinic || random() < 0.8) {
      const x = i * districtSize + jitter(244),
        y = j * districtSize + jitter(244);
      const r = random() * 12;
      const site = clinic || r < 3 ? 'cottage' : r < 5 ? 'tunnel' : r < 7 ? 'maze' : r < 9 ? 'ruins' : 'camp';
      points.push({ key: id + '/cabin', kind: -1, x, y, site, clinic });
      if (site === 'tunnel') {
        // Reserve o espaço livre de 72 unidades em torno de cada boca.
        const margin = Math.floor((districtSize - tunnelSpan) / 2) - 72;
        const left = i * districtSize - Math.floor(tunnelSpan / 2) + jitter(margin);
        const right = left + tunnelSpan;
        const exitKey = id + '/exit';
        Object.assign(points[0], { x: left, toX: right, toKey: exitKey });
        points.push({ ...points[0], key: exitKey, x: right, toX: left, toKey: points[0].key, exit: true });
      }
    } else if (random() < 0.5) {
      points.push({ key: id + '/beacon', kind: -2, x: i * districtSize + jitter(244), y: j * districtSize + jitter(244) });
    }
  }
  if (siteCache.size > 75) siteCache.delete(siteCache.keys().next().value);
  siteCache.set(cacheKey, points);
  return points;
}
function refreshField() {
  const i = Math.round(p.x / districtSize),
    j = Math.round(p.y / districtSize);
  let tag = i + ',' + j;
  if (fieldArea === tag) return;
  fieldArea = tag;
  p.sectorMaze = district(i, j).find(h => h.site === 'maze');
  fieldPoints = [];
  for (let y = j - 2; y <= j + 2; y++)
    for (let x = i - 2; x <= i + 2; x++) fieldPoints.push(...district(x, y));
}
function landmarkSpace(x, y) {
  const points = district(Math.round(x / districtSize), Math.round(y / districtSize));
  return points.some((o) =>
    o.kind === -2
      ? Math.abs(o.x - x) < 96 && y > o.y - 158 && y < o.y + 97
      : o.kind === -1
        ? Math.abs(o.x - x) < (o.site === 'tunnel' ? 72 : 115) && y > o.y - 134 && y < o.y + 103
        : Math.abs(o.x - x) < 43 && Math.abs(o.y - y) < 62,
  );
}
function grantPrize(title) {
  p.prizes++;
  (p.prizeTitles ??= []).push(title);
}

function inFieldView(o, margin = 16) {
  return Math.abs(p.x - o.x) < W / 2 + margin && Math.abs(p.y - o.y) < H / 2 + margin;
}
function tryRevive() {
  if (!p.revive || p.hp > 0) return false;
  p.revive = false;
  p.hp = Math.round(p.max * 0.5);
  p.inv = 2;
  burst(p.x, p.y - 15, 6, 53, 25);
  say('Revive · Você voltou com metade dos PV!', 2);
  return true;
}
const boostSeconds = { 1: 20, 2: 12, 4: 6, 9: 20 };
function addBoost(kind, duration = boostSeconds[kind]) {
  const until = p.buffs[kind] || 0;
  p.buffs[kind] = Math.max(until, Math.min(clock + duration * 2, Math.max(clock, until) + duration));
}
function gift(kind, value) {
  if (p.talent) familyKits.event('collect', [0,7,13].includes(kind) ? 'berry' : 'item');
  if (kind === 19) {
    (p.discs ??= []).push(value);
    sfx('pickup', 55);
    return;
  }
  if (kind === 18) return grantPrize('Prêmio Alfa · Escolha uma melhoria');
  if (kind === 17) {
    sfx('coin', 90);
    const coins = Math.round((value || 10) * (p.greed || 1));
    if (p.expedition) p.expedition.coins += coins;
    p.coins += coins;
    if (p.coins >= 250) {
      const rewards = Math.floor(p.coins / 250);
      p.coins %= 250;
      p.rerolls += rewards;
      say(
        '₽ ' + 250 * rewards + ' · +' + rewards + (rewards === 1 ? ' troca' : ' trocas') + ' de cartas',
        1.7,
      );
    }
    popNumber(p, 'coins', coins, '#ffec6e', '+₽ ');
    return;
  }
  journalMission('supply');
  if (kind !== 6) sfx(kind === 12 ? 'explosion' : kind === 8 || kind === 14 ? 'whoosh' : 'chat', 100);
  if (boostSeconds[kind]) addBoost(kind);
  let tip = supplies[kind][3];
  if (kind === 0) heal(60);
  if (kind === 7) heal(30);
  if (kind === 13) heal(Math.round(p.max * 0.3));
  if (kind === 3) p.ult = 0;
  if (kind === 4) shots = shots.filter((b) => !b.bad || dist(p, b) > 176);
  if (kind === 5) {
    // Complete a barra atual sem consumir os níveis que já estão na fila.
    let level = p.lv,
      carry = p.xp;
    while (carry >= costFor(level)) {
      carry -= costFor(level);
      level++;
    }
    p.xp += costFor(level) - carry;
  }
  if (kind === 6) p.balls = (p.balls || 0) + 1;
  if (kind === 8 || kind === 14) magnet = 0;
  if (kind === 10) {
    if (p.revive) {
      heal(Math.round(p.max * 0.5));
      tip = 'Recuperou metade dos PV';
    } else p.revive = true;
  }
  if (kind === 11 || kind === 12)
    for (const e of en) {
      if (!(e.hp > 0) || !inFieldView(e)) continue;
      if (kind === 11) {
        e.heldUntil = Math.max(e.heldUntil || 0, clock + 6);
        e.cast = null;
        if (!e.alpha) e.dash = null;
      } else damage(e, e.big ? Math.round(e.max * 0.1) : Math.ceil(e.hp), 6, false, false, null);
    }
  if (kind === 12) shake = 6;
  if (kind === 14) {
    // Solte os itens fixos do bloco para que sigam o jogador mesmo ao sair da região.
    for (const site of fieldPoints) {
      if (site.kind < 0 || spent.has(site.key)) continue;
      spent.add(site.key);
      const item = dropSupply(site.x, site.y, site.kind, site.value);
      if (waypoint?.key === site.key) waypoint = item;
    }
  }
  if (kind >= 14)
    for (const item of fieldDrops) {
      if (kind === 14 || item.kind === (kind === 15 ? 13 : 17)) item.pull = true;
    }
  say(supplies[kind][0] + ' · ' + tip, 1.7);
  burst(p.x, p.y, supplies[kind][2], kind === 12 ? 130 : 37, kind === 12 ? 42 : 12);
}
function dropSupply(x, y, kind, value) {
  // O Prêmio Alfa continua disponível mesmo ao sair da região.
  const item = clearTerrainDrop({ x, y, kind, value, expires: kind >= 18 ? Infinity : clock + 120 });
  fieldDrops.push(item);
  return item;
}

function scatterCoins(e, values) {
  for (let i = 0; i < values.length; i++) {
    const a = (TAU * i) / values.length;
    dropSupply(e.x + Math.cos(a) * 16, e.y + Math.sin(a) * 16, 17, values[i]);
  }
}
function wildDrop(e, random = lootRandom) {
  if (e.big) {
    const skill = bossMachines[e.id];
    if (skill) dropSupply(e.x - 24, e.y + 6, 19, skill);
    const coins = [50, 50, 50, 50, 50];
    if (e.id === 493) {
      coins.push(250, 250, 250, 250);
      for (let j = 0; j < 3; j++) {
        const a = (TAU * j) / 3;
        dropSupply(e.x + Math.cos(a) * 36, e.y + Math.sin(a) * 36, 6);
      }
    }
    return scatterCoins(e, coins);
  }
  if (e.shiny) scatterCoins(e, [50, 10, 10]);
  else if (random() < (0.0125 + 0.005 * (e.xp ?? 1)) * (endless ? 0.5 : 1) * (e.weight || 1))
    dropSupply(e.x, e.y, 17, random() < 0.1 ? 50 : 10);
  if (random() < 0.012 * lootShare(e)) dropSupply(e.x + 6, e.y, 13);
  else if (random() < 0.004 * lootShare(e)) dropSupply(e.x - 6, e.y, chooseSupply(3, clock, random()));
}
function checkSupply(o, dt) {
  const d = dist(o, p);
  if (d <= 22 && !p.dash) {
    gift(o.kind, o.value);
    return true;
  }
  if (o.expires && (o.pull || d < pickupRadius())) {
    o.pull = true;
    const v = Math.min(1, (dt * (380 + d * 1.4)) / Math.max(1, d));
    o.x += (p.x - o.x) * v;
    o.y += (p.y - o.y) * v;
  }
  return false;
}
function updateField(dt) {
  refreshField();
  updateProps();
  visitCabin(dt);
  chargeBeacon(dt);
  tickEvents(dt);
  for (const o of fieldPoints) if (o.kind >= 0 && !spent.has(o.key) && checkSupply(o, dt)) spent.add(o.key);
  checkPin();
  // Voltorb pode gerar outros itens enquanto há coletas em andamento.
  const count = fieldDrops.length;
  let keep = 0;
  for (let i = 0; i < fieldDrops.length; i++) {
    const o = fieldDrops[i];
    if (i < count) {
      if (clock > o.expires && !o.pull && !inFieldView(o, 32)) continue;
      if (checkSupply(o, dt)) continue;
    }
    fieldDrops[keep++] = o;
  }
  fieldDrops.length = keep;
}
function drawSupply(g, o) {
  let { x, y, kind } = o;
  let [name, symbol, k] = supplies[kind];
  if (kind === 19) {
    const move = techniques[o.value];
    name = 'MT · ' + move.name;
    k = move.k;
    symbol = move.icon;
  }
  if (kind === 17) {
    const r = o.value === 50 ? 7 : 5;
    oval(g, x, y + 4, r, 3, '#191d4659');
    disk(g, x, y - 2, r + 1, '#693120');
    disk(g, x, y - 2, r, '#ffb024');
    disk(g, x, y - 2, r - 2, '#ffe894');
    rect(g, x - 1, y - r + 1, 2, 2 * r - 6, '#b26a19');
    return;
  }
  oval(g, x, y + 7, 11, 4, '#191d4659');
  y -= 6 + Math.sin(clock * 3 + x) * 2.7;
  glow(g, x, y, 24, k, 0.65);
  disk(g, x, y, 12, '#191d45');
  disk(g, x, y, 10, '#fff1ac');
  disk(g, x, y, 9, '#272344');
  if (kind === 19) {
    disk(g, x, y, 13, '#181d3a');
    disk(g, x, y, 11, tones[k][2]);
    disk(g, x, y, 8, tones[k][1]);
    disk(g, x, y, 4, '#181d3a');
    rect(g, x - 7, y - 7, 4, 3, '#fff');
    label(g, 'MT', x, y + 14, '#fff1af', 13, 2);
  } else if (kind === 6 || kind === 12) itemBall(g, x, y);
  else stamp(g, symbol, k, x, y, 17);
  stamp(g, 'star', 6, x + 10, y - 8, 6 + 3 * Math.sin(clock * 7));
  if (dist(p, o) < 104) label(g, name, x, y - 19, '#fff1af', 15, 2);
}
function paintField(g) {
  paintProps(g);
  const visible = (o) => Math.abs(o.x - p.x) < W / 2 + 70 && Math.abs(o.y - p.y) < H / 2 + 110;
  for (let o of fieldPoints) if (o.kind >= 0 && visible(o) && !spent.has(o.key)) drawSupply(g, o);
  for (let o of fieldDrops) if (visible(o)) drawSupply(g, o);
  if (p.buffs[4] > clock) {
    g.lineWidth = 2;
    g.strokeStyle = '#71efffa1';
    g.beginPath();
    g.arc(p.x, p.y, 132 + 4 * Math.sin(clock * 5), 0, TAU);
    g.stroke();
  }
}
function buffHud(g, tall = H) {
  let y = tall - 81;
  if (p.coins || p.revive) {
    hudBox(g, 10, y - 9, 83, 18, 4);
    label(g, '₽ ' + p.coins + ' / 250', 49, y, '#ffde6b', 14, 1);
    if (p.revive) stamp(g, 'gem', 6, 107, y, 19);
    y -= 23;
  }
  if (touchSkill?.anchor) {
    // Os bônus ficam na borda externa, fora do percurso do direcional.
    const x = touchSkill.stickRight ? 126 : 4;
    y = tall - 110;
    for (const kind of [1, 2, 4, 9]) {
      if (!(p.buffs[kind] > clock)) continue;
      const [, symbol, k] = supplies[kind];
      hudBox(g, x, y - 10, 54, 20, 4);
      stamp(g, symbol, k, x + 11, y, 16);
      label(g, Math.ceil(p.buffs[kind] - clock) + 's', x + 49, y, '#ffe068', 15, 1, 'right');
      y -= 23;
    }
    return;
  }
  for (let kind of [1, 2, 4, 9]) {
    if (!(p.buffs[kind] > clock)) continue;
    let [name, symbol, k] = supplies[kind];
    hudBox(g, 10, y - 9, 106, 18, 4);
    stamp(g, symbol, k, 21, y, 15);
    label(g, name, 32, y, 'white', 14, 1, 'left');
    label(g, Math.ceil(p.buffs[kind] - clock) + 's', 111, y, '#ffe068', 13, 1, 'right');
    y -= 23;
  }
}
