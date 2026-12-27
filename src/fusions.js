// Uma fusão libera um espaço e ainda ganha quatro aprimoramentos através das cartas.
// Os dois ataques de origem precisam estar no nível 8 ou ter evoluído.
const fusionList = [
  {
    id: 'firePledge',
    name: 'Fire Pledge',
    types: [1, 0],
    tag: 1,
    symbol: 'flame',
    seconds: 2.6,
    description: 'Oito pilares nascem ao redor de você. Um mar de fogo queima quem entrar no círculo.',
  },
  {
    id: 'waterPledge',
    name: 'Water Pledge',
    types: [2, 1],
    tag: 2,
    symbol: 'drop',
    seconds: 2,
    description:
      'Gêiseres arremessam grupos de inimigos. O arco-íris dá +25 pontos percentuais de chance de aplicar efeitos.',
  },
  {
    id: 'grassPledge',
    name: 'Grass Pledge',
    types: [0, 2],
    tag: 0,
    symbol: 'leaf',
    seconds: 1.6,
    description: 'Um pântano acompanha você, desacelera quem se aproxima e ataca com colunas de cipós.',
  },
  {
    id: 'fusionFlare',
    name: 'Fusion Flare',
    types: [1, 8],
    tag: 1,
    symbol: 'orb',
    seconds: 2.4,
    description:
      'Um cometa de fogo cai sobre a maior concentração de inimigos e deixa brasas que podem queimar.',
  },
  {
    id: 'fusionBolt',
    name: 'Fusion Bolt',
    types: [1, 8],
    tag: 8,
    symbol: 'beam',
    seconds: 2.4,
    description:
      'Um cometa elétrico cai sobre a maior concentração de inimigos e deixa raios que podem paralisar.',
  },
  {
    id: 'ionDeluge',
    name: 'Ion Deluge',
    types: [8, 2],
    tag: 8,
    symbol: 'star',
    seconds: 1.3,
    description: 'Poças elétricas ferem e paralisam. A chuva cria uma poça a mais por uso.',
  },
  {
    id: 'freezeDry',
    name: 'Freeze-Dry',
    types: [9, 2],
    tag: 9,
    symbol: 'star',
    seconds: 2.2,
    description:
      'A névoa de gelo se expande ao seu redor, pode congelar e causa 40% a mais em alvos já congelados.',
  },
  {
    id: 'nightmare',
    name: 'Nightmare',
    types: [7, 4],
    tag: 7,
    symbol: 'orb',
    seconds: 1.4,
    description:
      'A maldição salta entre alvos e morde de novo. Dano dobrado em afetados por estados e triplo em envenenados.',
  },
];
function fusionCatalog() {
  return fusionList;
}
function canFuseMove(key) {
  return key !== 'fusion' && !!p.moves[key] && (p.evolved[key] || p.moves[key] >= moveLimit);
}
function availableFusions() {
  if (p.fusion) return [];
  const candidates = Object.keys(p.moves).filter(canFuseMove);
  if (candidates.length < 2) return [];
  // Preserve a escolha manual dos ingredientes e ofereça o par menos poderoso primeiro.
  const score = (key) => {
    const value = attackStats(key);
    return (value.damage * Math.max(1, value.amount - (p.amount || 0))) / value.cooldown;
  };
  candidates.sort((a, b) => score(a) - score(b));
  const fire = candidates.find((k) => moveType(k) === 1);
  const electric = candidates.find((k) => moveType(k) === 8);
  const recipes = fusionList.slice();
  if (fire && electric && score(electric) > score(fire)) [recipes[3], recipes[4]] = [recipes[4], recipes[3]];
  const options = [];
  for (const recipe of recipes) {
    const [first, second] = recipe.types;
    for (const a of candidates)
      if (moveType(a) === first)
        for (const b of candidates) if (moveType(b) === second) options.push({ recipe, a, b });
  }
  return options;
}
function fusionInfo() {
  const f = p.fusion;
  return {
    name: f.name,
    symbol: typeof moveIcons === 'undefined' ? f.symbol : moveIcons.symbol(f.id, false, paintType[f.tag], f.symbol),
    type: paintType[f.tag],
    description: f.description,
    passive: false,
    lv: p.moves.fusion,
  };
}
function fusionRow() {
  return (
    '<div class="build-row fusion-build">' +
    slot('fusion') +
    '<div><b>' +
    p.fusion.name +
    '</b><small>' +
    p.fusion.description +
    '</small>' +
    fusionStats(p.fusion) +
    '</div></div>'
  );
}
function fusionButton() {
  const count = availableFusions().length;
  if (mode !== 'pause' && (!count || offer?.initial || offer?.branch || offer?.ball)) return '';
  const title = p.fusion
    ? 'Fusão · ' + p.fusion.name
    : count
      ? 'Fundir golpes · ' + count + ' ' + (count === 1 ? 'opção' : 'opções')
      : 'Combinações de golpes';
  return (
    '<button class="fusion-open' +
    (count ? ' ready' : '') +
    '" onclick="openFusions()"><b>U</b> ' +
    title +
    '</button>'
  );
}
function fusionGuide() {
  const moves = families[starter].sets.flat();
  const types = new Set(moves.map(moveType));
  return (
    '<div class="fusion-guide">' +
    fusionList
      .map((r) => {
        const native = r.types.every((t) => types.has(t));
        const known = typeof journalHasFusion === 'function' && journalHasFusion(r.id);
        return (
          '<div class="' +
          (native ? 'possible' : '') +
          '"><span>' +
          r.types.map(tag).join(' + ') +
          '</span><b>' +
          fusionMiniature(r) + ' ' +
          (known ? '✓ ' : '') +
          r.name +
          '</b><small>' +
          (native ? 'Na família' : '') +
          '</small></div>'
        );
      })
      .join('') +
    '</div>'
  );
}
function fusionMiniature(r) {
  const color = paintType[r.tag];
  return icon(moveIcons.symbol(r.id, false, color, r.symbol), color);
}
let fusionMenu = null;
function openFusions() {
  if (!['play', 'pause', 'pick'].includes(mode)) return;
  if (mode === 'pick' && (offer.initial || offer.branch || offer.ball)) return;
  recordPerk('openFusions');
  fusionMenu = { from: mode, player: p, options: availableFusions(), index: 0, previous: chosen };
  renderFusions();
}
function renderFusions() {
  mode = 'fusions';
  const { options, index } = fusionMenu;
  const rows = options
    .map(({ recipe: r, a, b }, i) => {
      return (
        '<button class="pick" data-perk onpointerenter="perkHighlight(' +
        i +
        ')" onfocus="perkHighlight(' +
        i +
        ')" onclick="previewFusion(' +
        i +
        ')">' +
        '<span class="index">' +
        (i + 1) +
        '</span><span class="slot">' +
        fusionMiniature(r) +
        '</span>' +
        '<span class="desc"><strong>' +
        r.name +
        '</strong><span class="ingredients">' +
        info(a).name +
        ' + ' +
        info(b).name +
        '</span>' +
        r.description +
        '</span></button>'
      );
    })
    .join('');
  const details = p.fusion
    ? fusionRow()
    : options.length
      ? '<div class="picks">' + rows + '</div>'
      : '<p class="perk-intro">Combine dois golpes de nível 8 ou evoluídos. A união libera um espaço e mantém os itens e o especial.</p>';
  const summary = options.length
    ? '<p class="perk-intro">Uma fusão por partida. Aprimore a fusão até o nível 5.</p>'
    : '';
  const guide =
    options.length || p.fusion
      ? '<details><summary>Todas as combinações</summary>' + fusionGuide() + '</details>'
      : fusionGuide();
  panel(
    'Fusões · ' + (p.fusion ? '1' : '0') + ' / 1',
    summary + details + guide + '<button onclick="closeFusions()">Esc · Voltar</button>',
    'offer perk-panel',
  );
  perkHighlight(index);
}
function fusionCost(key) {
  const parts = (p.mods[key] || []).map(
    (id) => [...forkChoices(key, 4), ...forkChoices(key, 7)].find((x) => x[0] === id)?.[1] || id,
  );
  return (
    '<div class="build-row">' +
    slot(key) +
    '<div><b>' +
    info(key).name +
    '</b><small>' +
    (parts.join(' · ') || 'Sem caminhos') +
    '</small></div></div>'
  );
}
// Cada coluna variável contém os valores totais por nível, antes dos bônus do parceiro.
const fusionTuning = {
  firePledge: {
    damage: [48, 58, 58, 74, 74],
    amount: [8, 10, 10, 10, 12],
    area: [1, 1, 1.15, 1.15, 1.15],
    duration: [3, 3, 4, 4, 4],
    knockback: 70,
    final: 2.2,
    status: 'burn',
    chance: 0.5,
    time: 3,
    power: [0.35, 0.35, 0.35, 0.4375, 0.4375],
  },
  waterPledge: {
    damage: [54, 64, 64, 76, 76],
    amount: [4, 5, 5, 5, 7],
    area: [1, 1, 1, 1.25, 1.25],
    duration: [2.6, 2.6, 3.8, 3.8, 3.8],
    knockback: 230,
    final: 1.65,
  },
  grassPledge: {
    damage: [38, 45, 45, 55, 55],
    amount: [3, 4, 4, 4, 6],
    area: [1, 1, 1.2, 1.2, 1.2],
    knockback: 30,
    final: 1.3,
    status: 'slow',
    chance: 1,
    time: 1,
    power: 0.55,
  },
  fusionFlare: {
    damage: [84, 84, 102, 102, 102],
    amount: [1, 2, 2, 2, 3],
    area: [1, 1, 1.15, 1.15, 1.15],
    duration: [1.6, 1.6, 1.6, 2.6, 2.6],
    knockback: 170,
    final: 2,
    status: 'burn',
    chance: [0.6, 0.6, 0.6, 0.75, 0.75],
    time: 3,
    power: 0.35,
  },
  fusionBolt: {
    damage: [165, 165, 201, 201, 201],
    amount: [1, 2, 2, 2, 3],
    area: [1, 1, 1.15, 1.15, 1.15],
    duration: [1.6, 1.6, 1.6, 2.6, 2.6],
    knockback: 170,
    final: 2,
    status: 'paralysis',
    chance: [0.5, 0.5, 0.5, 0.65, 0.65],
    time: 1.4,
    power: 0,
  },
  ionDeluge: {
    damage: [30, 30, 39, 39, 39],
    amount: [2, 3, 3, 3, 4],
    area: [1, 1, 1, 1.25, 1.25],
    duration: [4, 4, 5, 5, 5],
    final: 1,
    status: 'paralysis',
    chance: [0.25, 0.25, 0.25, 0.35, 0.35],
    time: 1,
    power: 0,
  },
  freezeDry: {
    damage: [32, 32, 38, 38, 38],
    amount: [1, 2, 2, 2, 2],
    area: [1, 1, 1, 1.25, 1.4],
    duration: 0.6,
    knockback: 50,
    final: 1.9,
    status: 'freeze',
    chance: [0.5, 0.5, 0.65, 0.65, 0.65],
    time: 1.6,
    power: 0,
  },
  nightmare: {
    damage: [46, 46, 60, 60, 60],
    amount: [5, 7, 7, 7, 9],
    area: [1, 1, 1, 1.25, 1.25],
    final: 1.1,
    status: 'poison',
    chance: [0.55, 0.55, 0.7, 0.7, 0.7],
    time: 3,
    power: [0.3, 0.3, 0.3, 0.375, 0.375],
  },
};
function fusionStatusBonus() {
  return p?.rainbowUntil > clock ? 0.25 : 0;
}
function fusionStatsFor(rank = p.moves.fusion, f = p.fusion) {
  const level = clamp(rank || 1, 1, 5);
  const stats = { area: 1, knockback: 0, duration: 1, pierce: Infinity, speed: 0 };
  for (const [key, curve] of Object.entries(fusionTuning[f.id]))
    stats[key] = Array.isArray(curve) ? curve[level - 1] : curve;
  stats.cooldown = Math.max(0.1, (level === 5 ? stats.final : f.seconds) * paceOf());
  stats.amount += p.amount || 0;
  stats.area *= areaScale();
  stats.duration *= durationScale();
  if (stats.status) {
    stats.chance = Math.min(
      1,
      stats.chance + (p.crown || 0) * 0.06 + passiveStat('statusChance') + fusionStatusBonus(),
    );
    stats.time *= durationScale();
    stats.power *= 1 + passiveStat('statusDamage');
  }
  return stats;
}
function fusionUpgradeText(card) {
  const from = fusionStatsFor(),
    to = fusionStatsFor(levelOf('fusion') + card.gain);
  const labels = {
    damage: 'Dano',
    amount: 'Quantidade',
    cooldown: 'Recarga',
    area: 'Área',
    duration: 'Duração',
    chance: 'Chance',
    power: 'Efeito',
  };
  return Object.entries(labels)
    .filter(([k]) => from[k] !== to[k])
    .map(([k, title]) => {
      const format = (n) => (['chance', 'power'].includes(k) ? prettyStat(100 * n) + '%' : prettyStat(n));
      return title + ' ' + format(from[k]) + ' → ' + format(to[k]);
    })
    .join(' · ');
}
function fusionStats(f) {
  const rank = f === p.fusion ? p.moves.fusion : 1;
  const s = fusionStatsFor(rank, f);
  return (
    '<small class="fusion-stats">Nv. ' +
    rank +
    '/5 · Dano ' +
    s.damage +
    ' × ' +
    s.amount +
    ' · Recarga de ' +
    prettyStat(s.cooldown) +
    ' s</small>'
  );
}
function previewFusion(index) {
  if (mode !== 'fusions' || !Number.isInteger(index) || !fusionMenu?.options[index]) return;
  recordPerk('previewFusion', index);
  fusionMenu.index = index;
  mode = 'fuseConfirm';
  const { recipe: r, a, b } = fusionMenu.options[index],
    n = Object.keys(p.moves).length;
  panel(
    'Confirmar ' + r.name + '?',
    '<div class="fusion-result"><span class="slot">' +
      fusionMiniature(r) +
      '</span><span>' +
      r.description +
      fusionStats(r) +
      '</span></div>' +
      '<p class="perk-intro">Você perde estes golpes e caminhos pelo resto da partida.</p>' +
      '<div class="build-grid">' +
      fusionCost(a) +
      fusionCost(b) +
      '</div>' +
      '<p class="fusion-count">' +
      n +
      ' golpes → ' +
      (n - 1) +
      ' golpes · +1 espaço livre</p>' +
      '<p class="perk-intro">Os itens, a habilidade e o especial continuam com você. Esta é a única fusão da partida.</p>' +
      '<div class="fusion-choices"><button data-perk onfocus="perkHighlight(0)" onclick="confirmFusion()">1 · Confirmar fusão</button>' +
      '<button data-perk onfocus="perkHighlight(1)" onclick="cancelFusion()">2 · Manter golpes</button></div>' +
      '<div class="help">← → escolher · Enter confirmar · Esc voltar</div>',
    'offer perk-panel',
  );
  // Enter repetido a partir da lista nunca consome os golpes.
  perkHighlight(1);
}
function cancelFusion() {
  if (mode !== 'fuseConfirm' || !fusionMenu) return;
  recordPerk('cancelFusion');
  renderFusions();
}
function closeFusions() {
  if (mode !== 'fusions' || !fusionMenu) return;
  recordPerk('closeFusions');
  returnFromFusions();
}
function returnFromFusions() {
  const { from, previous } = fusionMenu;
  fusionMenu = null;
  if (from === 'pick') {
    renderOffer();
    highlight(Math.min(previous, offer.cards.length - 1));
  } else if (from === 'pause') {
    mode = 'play';
    hold();
  } else resume();
}
function confirmFusion() {
  if (mode !== 'fuseConfirm' || fusionMenu?.player !== p || p.fusion) return;
  const { a, b, recipe: r } = fusionMenu.options[fusionMenu.index];
  if (!canFuseMove(a) || !canFuseMove(b) || moveType(a) !== r.types[0] || moveType(b) !== r.types[1]) return;
  recordPerk('confirmFusion');
  p.banished ??= new Set();
  p.cooldowns ??= {};
  const inheritedDrain = Math.max(moveDrain(a), moveDrain(b));
  const slots = Object.keys(p.moves);
  for (const key of [a, b]) {
    forget(key);
    p.banished.add(key);
  }
  p.fusion = { ...r, consumed: [a, b], drain: inheritedDrain, fields: [], next: clock };
  p.moves = Object.fromEntries(
    slots.filter((k) => k !== b).map((k) => (k === a ? ['fusion', 1] : [k, p.moves[k]])),
  );
  p.fusionAvailable = false;
  if (typeof journalFusion === 'function') journalFusion(r.id);
  // Manter as cartas em aberto. Só substituir as que ficaram inválidas.
  if (fusionMenu.from === 'pick') {
    const kept = offer.cards.filter((c) => c.key !== a && c.key !== b);
    if (kept.length !== offer.cards.length) {
      const missing = offer.cards.length - kept.length;
      const replacements = rollOffer(
        false,
        offer.prize,
        kept.map((c) => c.key),
      ).cards;
      offer.cards = kept.concat(replacements.slice(0, missing));
      if (!offer.cards.length) offer.cards.push({ key: 'hp', gain: 1 });
    }
  }
  returnFromFusions();
  say(r.name + ' · +1 espaço livre', 2);
  burst(p.x, p.y, paintType[r.tag], 85, 25);
}

// Colunas, poças, cometas e ondas usam o mesmo relógio para colisão e desenho.
// Cada alvo possui o próprio instante de retorno aos campos persistentes.
function placeFusion(kind, at, s, r, delay, life, options = {}) {
  const field = {
    kind,
    x: at.x,
    y: at.y,
    s,
    r: r * s.area * unitScale,
    starts: clock + delay,
    ends: clock + delay + life,
    hits: new Map(),
    ...options,
  };
  p.fusion.fields.push(field);
  return field;
}
function fusionHit(enemy, s, origin, portion = 1, force = 0) {
  if (enemy.hp <= 0) return;
  const { id, tag } = p.fusion;
  let power = s.damage * portion;
  if (id === 'nightmare') {
    if (afflicted(enemy)) power *= 2;
    if (enemy.poison?.until > clock) power *= 1.5;
  }
  if (id === 'freezeDry' && enemy.frozen > clock) power *= 1.4;
  const before = enemy.hp;
  pathHit('fusion', enemy, power, paintType[tag], tag, false, origin);
  if (before <= enemy.hp || enemy.hp <= 0) return;
  attackStatus(enemy, s, power);
  if (force) knockBack(enemy, angle(origin === enemy || dist(enemy, origin) < 1 ? p : origin, enemy), force);
}
function fusionTargets(reach) {
  const radius = reach * unitScale;
  return en.filter((e) => e.hp > 0 && dist(e, p) <= radius);
}
// Uma varredura horizontal enumera apenas os vizinhos que podem pertencer ao grupo.
function fusionGroups(reach, radius, count) {
  const groups = [],
    foes = fusionTargets(reach).sort((a, b) => a.x - b.x);
  const limit = radius * unitScale;
  const members = foes.map((_, i) => new Set([i]));
  for (let i = 0; i < foes.length; i++) {
    const e = foes[i];
    for (let j = i + 1; j < foes.length && foes[j].x - e.x <= limit; j++) {
      if (dist(e, foes[j]) > limit) continue;
      members[i].add(j);
      members[j].add(i);
    }
  }
  for (let k = 0; k < count; k++) {
    let best = -1;
    for (let i = 0; i < members.length; i++) {
      if (!members[i].size) continue;
      if (
        best < 0 ||
        members[i].size > members[best].size ||
        (members[i].size === members[best].size && foes[i].uid < foes[best].uid)
      )
        best = i;
    }
    if (best < 0) break;
    const remove = Array.from(members[best]);
    let x = 0,
      y = 0;
    for (const i of remove) {
      x += foes[i].x;
      y += foes[i].y;
      for (const j of members[i]) members[j].delete(i);
      members[i].clear();
    }
    groups.push({ x: x / remove.length, y: y / remove.length });
  }
  return groups;
}
function fusionNear(min, max) {
  return pointAlong(p, TAU * runRandom(), unitScale * (min + (max - min) * runRandom()));
}
function fusionSample(pool) {
  const i = Math.floor(runRandom() * pool.length);
  const at = pool[i];
  pool[i] = pool.at(-1);
  pool.pop();
  return at;
}
function nightmareChain(s) {
  const visited = new Set();
  let from = p;
  for (let i = 0; i < s.amount; i++) {
    let range = (i === 0 ? 200 : 90 * s.area) * unitScale,
      victim;
    for (const e of en) {
      if (e.hp <= 0 || visited.has(e)) continue;
      const d = dist(from, e);
      if (d > range || (d === range && victim && e.uid > victim.uid)) continue;
      range = d;
      victim = e;
    }
    if (!victim) break;
    const point = { x: victim.x, y: victim.y };
    const share = 0.85 ** i;
    const delay = 0.035 * i;
    visited.add(victim);
    fusionHit(victim, s, from, share);
    placeFusion('hex', point, s, 4, delay, 0.3, { from: { x: from.x, y: from.y } });
    placeFusion('bite', point, s, 5, 0.32 + delay, 0.5, {
      share,
      window: 0.06,
      extra: victim.r,
      preferred: victim,
    });
    from = point;
  }
}
function castFusion() {
  const f = p.fusion,
    s = fusionStatsFor();
  f.next = clock + s.cooldown;
  const pillar = (at, r, delay, rise, window) =>
    placeFusion('pillar', at, s, r, delay, rise + 0.42, { rise, window, force: s.knockback });
  switch (f.id) {
    case 'firePledge': {
      const offset = runRandom() * TAU;
      for (let i = 0; i < s.amount; i++)
        pillar(
          pointAlong(p, offset + (i * TAU) / s.amount, 44 * unitScale * s.area),
          10,
          0.03 * i,
          0.05,
          0.17,
        );
      placeFusion('sea', p, s, 56, 0, s.duration, { rise: 0.25, gap: 0.5, share: 0.4 });
      break;
    }
    case 'waterPledge': {
      const groups = fusionGroups(220, 26, s.amount);
      for (let i = 0; i < s.amount; i++) pillar(groups[i] || fusionNear(40, 100), 13, 0.07 * i, 0.22, 0.12);
      p.rainbowUntil = clock + s.duration;
      break;
    }
    case 'grassPledge': {
      const swamp =
        f.fields.find((z) => z.kind === 'swamp') ||
        placeFusion('swamp', p, s, 72, 0, Infinity, { follow: true, gap: 0.6, share: 0.2 });
      swamp.s = s;
      swamp.r = 72 * unitScale * s.area;
      const foes = fusionTargets(72 * s.area);
      for (let i = 0; i < s.amount && foes.length; i++) pillar(fusionSample(foes), 11, 0.08 * i, 0.12, 0.14);
      break;
    }
    case 'fusionFlare':
    case 'fusionBolt': {
      const groups = fusionGroups(240, 34, s.amount);
      if (!groups.length) groups.push(pointAlong(p, p.angle, 80 * unitScale));
      groups.forEach((o, i) => {
        placeFusion('comet', o, s, 26, i * 0.22, 1, { rise: 0.6, window: 0.08, force: s.knockback });
        placeFusion('crater', o, s, 22, 0.6 + i * 0.22, s.duration, { share: 0.15, gap: 0.5 });
      });
      break;
    }
    case 'ionDeluge': {
      const foes = fusionTargets(180);
      const count = s.amount + Number(sky?.id === 'rain');
      for (let i = 0; i < count; i++)
        placeFusion(
          'pool',
          foes.length ? fusionSample(foes) : fusionNear(30, 90),
          s,
          16,
          0.06 * i,
          s.duration,
          { rise: 0.15, gap: 0.6 },
        );
      const excess = f.fields.length - 12;
      if (excess > 0) f.fields.splice(0, excess);
      break;
    }
    case 'freezeDry':
      for (let i = 0; i < s.amount; i++)
        placeFusion('mist', p, s, 78, 0.3 * i, s.duration + 0.25, {
          follow: true,
          window: s.duration,
          force: s.knockback,
        });
      break;
    case 'nightmare':
      nightmareChain(s);
      break;
  }
}
function fusionReach(zone) {
  if (zone.kind === 'mist')
    return 6 * unitScale + (zone.r - 6 * unitScale) * clamp((clock - zone.starts) / zone.s.duration, 0, 1);
  return zone.r + (zone.extra || 0);
}
function pulseFusion(zone) {
  const age = clock - zone.starts - (zone.rise || 0);
  if (age < 0 || age > (zone.window ?? Infinity) || zone.kind === 'hex' || zone.finished) return;
  if (zone.follow) {
    zone.x = p.x;
    zone.y = p.y;
  }
  const r = fusionReach(zone);
  if (zone.propAt == null || clock >= zone.propAt) {
    hitProps(zone.x, zone.y, r);
    zone.propAt = clock + (zone.kind === 'mist' ? 0.06 : zone.gap || Infinity);
    if (zone.kind === 'comet') {
      shake = Math.max(shake, 5);
      sfx(p.fusion.tag === 8 ? 'thunder' : 'explosion', 65);
      burst(zone.x, zone.y, paintType[p.fusion.tag], zone.r * 2, 22);
    }
  }
  let bite = null;
  for (const e of en) {
    if (e.hp <= 0 || zone.hits.get(e.uid) > clock || dist(zone, e) > r + e.r) continue;
    if (zone.kind === 'bite') {
      if (!bite || e === zone.preferred) bite = e;
      continue;
    }
    zone.hits.set(e.uid, clock + (zone.gap || Infinity));
    fusionHit(e, zone.s, zone, zone.share, zone.force);
  }
  if (bite) {
    fusionHit(bite, zone.s, zone, zone.share);
    zone.finished = true;
  }
}
function tickFusion(target, dt) {
  const f = p.fusion;
  if (!f) {
    if (!(p.fusionCheck > clock)) {
      const ready = availableFusions().length > 0;
      if (ready && !p.fusionAvailable) say('Fusão pronta · U ou Pausa', 2);
      p.fusionAvailable = ready;
      p.fusionCheck = clock + 0.5;
    }
    return;
  }
  if (clock >= f.next && (target?.hp > 0 || en.some((e) => e.hp > 0 && dist(p, e) <= 240 * unitScale)))
    castFusion();
  for (let i = 0; i < f.fields.length;) {
    const z = f.fields[i];
    if (clock >= z.ends) {
      f.fields.splice(i, 1);
      continue;
    }
    if (clock >= z.starts) pulseFusion(z);
    i++;
  }
}
function fusionArc(g, from, to, color) {
  g.strokeStyle = color;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(from.x, from.y);
  for (let i = 1; i < 9; i++) {
    const k = i / 9,
      shake = Math.sin(clock * 31 + i * 7.9) * 6;
    g.lineTo(from.x + (to.x - from.x) * k + shake, from.y + (to.y - from.y) * k - shake);
  }
  g.lineTo(to.x, to.y);
  g.stroke();
}
function paintFusion(g) {
  const fusion = p.fusion;
  if (!fusion) return;
  const k = paintType[fusion.tag],
    colors = tones[k];
  if (p.rainbowUntil > clock) {
    g.save();
    g.globalAlpha = 0.48 * Math.min(1, (p.rainbowUntil - clock) * 3);
    g.lineWidth = 4;
    ['#ff6d69', '#ffc349', '#fcfa80', '#58f69c', '#78cbff', '#db91ff'].forEach((t, i) => {
      g.strokeStyle = t;
      g.beginPath();
      g.arc(p.x, p.y - 18, 49 + i * 4, Math.PI * 1.09, Math.PI * 1.91);
      g.stroke();
    });
    g.restore();
  }
  let previous = null;
  for (const zone of fusion.fields) {
    const age = clock - zone.starts;
    if (age < 0) continue;
    const r = fusionReach(zone);
    const phase = age - (zone.rise || 0);
    const color = colors[3];
    const { kind } = zone;
    g.save();
    g.globalAlpha = clamp((zone.ends - clock) / 0.22, 0, 1);
    if (kind === 'pool') {
      if (previous && dist(zone, previous) < 420) fusionArc(g, previous, zone, '#fff283a0');
      previous = zone;
    }
    if (kind === 'hex') fusionArc(g, zone.from, zone, '#df98ff');
    g.translate(Math.round(zone.x), Math.round(zone.y));
    if (kind === 'bite') {
      const y = -Math.round(19 * Math.cos(age * 10));
      disk(g, 0, y, 15, '#4f327f');
      disk(g, 0, y, 12, '#eee0ff');
      rect(g, -8, y - 3, 6, 6, '#49165d');
      rect(g, 3, y - 3, 6, 6, '#49165d');
      rect(g, -5, y + 5, 10, 3, '#49165d');
    } else if (kind === 'hex') {
      stamp(g, 'orb', k, 0, 0, 18 + age * 34);
    } else {
      const mist = kind === 'mist',
        pool = kind === 'pool';
      disk(g, 0, 0, r, mist ? '#dbffff33' : pool ? '#448eef87' : color + '40');
      g.lineWidth = mist ? 5 : 2;
      g.strokeStyle = mist ? '#b2fcff' : color + 'bc';
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.stroke();
      if (kind === 'pillar' && phase >= 0) {
        const h = r * (0.25 + 3 * Math.sin(Math.min(1, phase / 0.42) * Math.PI));
        oval(g, 0, -h * 0.5, r * 0.55, h * 0.6, color + 'bb');
        for (let i = 0; i < 4; i++)
          stamp(
            g,
            fusion.symbol,
            k,
            Math.sin(i * 4 + age * 16) * r * 0.48,
            -h * (0.25 + i * 0.24),
            r * 0.95,
            i,
          );
      } else if (kind === 'comet') {
        const fall = clamp(-phase / 0.6, 0, 1);
        if (fall > 0)
          for (let i = 5; i >= 0; i--) {
            const x = -112 * fall - 5 * i,
              y = -236 * fall - 10 * i;
            stamp(g, fusion.tag === 1 ? 'flame' : 'star', k, x, y, r * (1.27 - i * 0.19), age * 9 + i);
          }
        else glow(g, 0, 0, 2 * r, k, 0.75);
      } else if (kind !== 'pillar') {
        const n = pool ? 4 : mist ? 18 : 11;
        const icon = pool || mist ? 'star' : fusion.tag === 1 ? 'flame' : fusion.tag === 0 ? 'leaf' : 'beam';
        for (let j = 0; j < n; j++) {
          const a = (TAU * j) / n + age * 0.48,
            d = r * (mist ? 0.96 : 0.55 + 0.36 * Math.sin(j * 7 + age * 2.8));
          stamp(g, icon, k, d * Math.cos(a), d * Math.sin(a), 11 + 3 * Math.sin(j + age * 7), a);
        }
      }
    }
    g.restore();
  }
}
