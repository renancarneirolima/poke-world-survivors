// A habilidade pertence à família inteira. A forma final mantém a escolha.
// As condições são lidas no instante do acerto, sem multiplicar o atributo original.
const lowLife = () => p.hp > 0 && p.hp * 3 < p.max;
const abilityBook = {
  overgrow: {
    name: 'Overgrow',
    symbol: 'leaf',
    k: 0,
    tag: 0,
    when: lowLife,
    boost: 1.5,
    note: 'Planta causa +50% de dano enquanto seus PV estiverem abaixo de um terço.',
  },
  blaze: {
    name: 'Blaze',
    symbol: 'flame',
    k: 1,
    tag: 1,
    when: lowLife,
    boost: 1.5,
    note: 'Fogo causa +50% de dano enquanto seus PV estiverem abaixo de um terço.',
  },
  torrent: {
    name: 'Torrent',
    symbol: 'drop',
    k: 2,
    tag: 2,
    when: lowLife,
    boost: 1.5,
    note: 'Água causa +50% de dano enquanto seus PV estiverem abaixo de um terço.',
  },
  chlorophyll: {
    name: 'Chlorophyll',
    symbol: 'leaf',
    k: 0,
    when: () => sky?.k === 1,
    speed: 18,
    cooldown: -0.08,
    badge: '+18',
    note: 'Sob sol forte, ganhe 18 de velocidade e reduza a recarga dos golpes em 8 pontos percentuais.',
  },
  flashFire: {
    name: 'Flash Fire',
    symbol: 'flame',
    k: 1,
    tag: 1,
    typeDamage: 0.15,
    resist: 0.4,
    badge: '+15%',
    note: 'Ganhe 15% de dano de fogo e receba 60% menos dano de inimigos do tipo fogo.',
  },
  solar: {
    name: 'Solar Power',
    symbol: 'star',
    k: 1,
    when: () => sky?.k === 1,
    might: 0.3,
    guard: 1.1,
    badge: '+30%',
    note: 'Sob sol forte, ganhe 30% de ataque, mas receba 10% mais dano.',
  },
  leafGuard: {
    name: 'Leaf Guard',
    symbol: 'leaf',
    k: 0,
    when: () => sky?.k === 1,
    guard: 0.7,
    regen: 0.5,
    note: 'Sob sol forte, receba 30% menos dano e recupere 0,5 PV por segundo.',
  },
  rain: {
    name: 'Rain Dish',
    symbol: 'drop',
    k: 2,
    when: () => sky?.k === 2,
    regen: 1.5,
    note: 'A chuva recupera 1,5 PV por segundo antes do ajuste de dificuldade.',
  },
  current: {
    name: 'Swift Swim',
    symbol: 'wing',
    k: 2,
    when: () => sky?.k === 2,
    speed: 18,
    cooldown: -0.08,
    badge: '+18',
    note: 'Na chuva, ganhe 18 de velocidade e reduza a recarga dos golpes em 8 pontos percentuais.',
  },
  shell: {
    name: 'Shell Armor',
    symbol: 'ring',
    k: 2,
    armor: 2,
    badge: '+2 DEF',
    note: 'Ganhe 2 de defesa. A defesa total pode bloquear até metade de cada acerto.',
  },
  naturalCure: perk('Natural Cure', 'heart', 0, 'PV/s', 'Recupere 0,6 PV por segundo.', { regen: 0.6 }),
  flameBody: perk(
    'Flame Body',
    'flame',
    1,
    '30%',
    'A cada 0,5 s, cada inimigo em contato tem 30% de chance de queimar por 3 s.',
    { contact: true },
  ),
  strongJaw: perk('Strong Jaw', 'seed', 3, '+40%', 'Mordidas causam 40% mais dano.'),
  sheerForce: perk(
    'Sheer Force',
    'star',
    6,
    '+25%',
    'Golpes capazes de aplicar um estado causam 25% mais dano.',
  ),
  sharpness: perk('Sharpness', 'leaf', 0, '+35%', 'Cortes e lâminas causam 35% mais dano.'),
  unburden: perk(
    'Unburden',
    'wing',
    5,
    'Leve',
    'Cada espaço vazio de item dá +4 de velocidade e reduz a recarga em 2 pontos percentuais.',
  ),
  reckless: perk('Reckless', 'flame', 1, '+25%', 'Ganhe 25% de ataque e receba 10% mais dano.', {
    might: 0.25,
    guard: 1.1,
  }),
  speedBoost: perk('Speed Boost', 'wing', 5, 'VEL', 'A cada 20 s, ganhe 3 de velocidade, até +30.', {
    speed: 3,
    stacked: true,
  }),
  damp: perk('Damp', 'drop', 2, '+10%', 'Imunidade a explosões e +10% de dano de água.', {
    tag: 2,
    typeDamage: 0.1,
  }),
  heavyMetal: perk(
    'Heavy Metal',
    'ring',
    5,
    '+3 DEF',
    'Ganhe 3 de defesa e 20 PV máximos. Perca 6 de velocidade.',
    { armor: 3, speed: -6 },
  ),
  vitalSpirit: perk(
    'Vital Spirit',
    'wing',
    6,
    '+8',
    'Ganhe 8 de velocidade e reduza a recarga dos golpes em 5 pontos percentuais.',
    { speed: 8, cooldown: -0.05 },
  ),
  ironFist: perk('Iron Fist', 'star', 6, '+35%', 'Socos causam 35% mais dano.'),
  competitive: perk('Competitive', 'flame', 3, '+25%', 'Ganhe 25% de ataque por 4 s quando sofrer dano.', {
    might: 0.25,
    when: () => p.perkUntil > clock,
  }),
  contrary: perk(
    'Contrary',
    'gem',
    3,
    'ATQ',
    'Cada acerto recebido dá +2% de ataque até o fim da partida, até +30%.',
    { might: 0.02, stacked: true },
  ),
  thickFat: perk('Thick Fat', 'heart', 4, '−50%', 'Receba metade do dano de inimigos de fogo ou gelo.'),
  roughSkin: perk(
    'Rough Skin',
    'seed',
    5,
    '0,5 s',
    'A cada 0,5 s, cause dano aos inimigos que estiverem encostados em você.',
    { contact: true },
  ),
  bulletproof: perk('Bulletproof', 'ring', 5, '−40%', 'Receba 40% menos dano de projéteis e explosões.'),
  synchronize: perk(
    'Synchronize',
    'beam',
    3,
    '+6%',
    'Seus golpes ganham 6 pontos percentuais de chance de aplicar estados e +20% na potência deles.',
    { statusChance: 0.06, statusDamage: 0.2 },
  ),
  magician: perk(
    'Magician',
    'gem',
    3,
    '5%',
    'Cada abate tem 5% de chance de deixar uma orbe extra com o triplo da experiência.',
  ),
  protean: perk('Protean', 'gem', 3, '+20%', 'Ganhe 20% de dano em tipos diferentes dos seus.', {
    offType: true,
  }),
  battleBond: perk(
    'Battle Bond',
    'drop',
    2,
    'Elo',
    'Cada 200 abates dão +8% de ataque e +3 de velocidade. Acumula até 3 vezes.',
    { speed: 3, might: 0.08, stacked: true },
  ),
  keenEye: perk('Keen Eye', 'beam', 5, '+25', 'Ganhe 25 de alcance de coleta e projéteis 15% mais rápidos.'),
  longReach: perk('Long Reach', 'wing', 5, '+10%', 'Ganhe 10% de área e projéteis 20% mais rápidos.'),
  intimidate: perk('Intimidate', 'flame', 1, '−25%', 'Receba 25% menos dano de contato.'),
  cuteCharm: perk(
    'Cute Charm',
    'heart',
    4,
    '25%',
    'A cada 0,5 s, cada inimigo em contato tem 25% de chance de dormir por 2 s.',
    { contact: true },
  ),
  liquidVoice: perk(
    'Liquid Voice',
    'drop',
    2,
    '+30%',
    'Golpes sonoros causam +30% de dano. Golpes de água ganham +10%.',
    { tag: 2, typeDamage: 0.1 },
  ),
  grassySurge: perk(
    'Grassy Surge',
    'leaf',
    0,
    '+10%',
    'Recupere 0,8 PV por segundo e ganhe 10% de dano de planta.',
    { regen: 0.8, tag: 0, typeDamage: 0.1 },
  ),
  libero: perk('Libero', 'wing', 1, '+20%', 'Ganhe 20% de dano em tipos diferentes dos seus.', {
    offType: true,
  }),
  sniper: perk('Sniper', 'beam', 5, '+25%', 'Cause 25% mais dano a chefes e elites.', {
    boost: 1.25,
    against: (e) => e.big || e.elite,
  }),
  technician: perk('Technician', 'star', 6, '+40%', 'Golpes com dano base de até 10 causam 40% mais dano.'),
  cursedBody: perk(
    'Cursed Body',
    'orb',
    3,
    '35%',
    'A cada 0,5 s, cada inimigo em contato tem 35% de chance de perder metade da velocidade por 2 s.',
    { contact: true },
  ),
  unaware: perk('Unaware', 'ring', 5, '−30%', 'Reduza em 30% o dano de chefes, elites e ataques de área.'),
  steadfast: perk('Steadfast', 'wing', 5, '+14', 'Ganhe 14 de velocidade por 3 s quando sofrer dano.', {
    speed: 14,
    when: () => p.perkUntil > clock,
  }),
  moxie: perk(
    'Moxie',
    'flame',
    1,
    'ATQ',
    'Cada abate dá +1% de ataque, até +30%. Perca um acúmulo a cada segundo sem abates.',
    { might: 0.01, stacked: true },
  ),
};
function perk(name, symbol, k, badge, note, stats = {}) {
  return { name, symbol, k, badge, note, ...stats };
}
const alternativeAbilities = {
  Bulbasaur: ['chlorophyll', 'leafGuard'],
  Charmander: ['flashFire', 'solar'],
  Squirtle: ['shell', 'rain'],
  Chikorita: ['naturalCure', 'leafGuard'],
  Cyndaquil: ['flameBody', 'flashFire'],
  Totodile: ['strongJaw', 'sheerForce'],
  Treecko: ['sharpness', 'unburden'],
  Torchic: ['reckless', 'speedBoost'],
  Mudkip: ['current', 'damp'],
  Turtwig: ['heavyMetal', 'shell'],
  Chimchar: ['vitalSpirit', 'ironFist'],
  Piplup: ['current', 'competitive'],
  Snivy: ['chlorophyll', 'contrary'],
  Tepig: ['thickFat', 'reckless'],
  Oshawott: ['shell', 'sharpness'],
  Chespin: ['roughSkin', 'bulletproof'],
  Fennekin: ['synchronize', 'magician'],
  Froakie: ['protean', 'battleBond'],
  Rowlet: ['keenEye', 'longReach'],
  Litten: ['flameBody', 'intimidate'],
  Popplio: ['cuteCharm', 'liquidVoice'],
  Grookey: ['naturalCure', 'grassySurge'],
  Scorbunny: ['vitalSpirit', 'libero'],
  Sobble: ['current', 'sniper'],
  Sprigatito: ['technician', 'protean'],
  Fuecoco: ['cursedBody', 'unaware'],
  Quaxly: ['steadfast', 'moxie'],
};
function passiveOptions(i = starter) {
  if (i >= ids.length) return partners.perks(i);
  return [['overgrow', 'blaze', 'torrent'][i % 3], ...alternativeAbilities[names[i]]];
}
function passiveOn(trait) {
  return !trait.when || trait.when();
}
function passiveStat(key) {
  const a = p.apex?.active;
  const stackBonus = a?.hits ? a.hits * (a.onHurt.stats[key] || 0) : 0;
  return stackBonus + (p.lineTrait?.stats[key] || 0) + (p.species?.stats[key] || 0) + (p.talent?.stats[key] || 0) + (p.legendKey ? legendTraits.stat(key) : 0) + talentBonus(key);
}
function talentBonus(key) {
  const trait = abilityBook[p.passive];
  if (p.passive === 'unburden' && (key === 'speed' || key === 'cooldown')) {
    return Math.max(0, 6 - held().length) * (key === 'speed' ? 4 : -0.02);
  }
  if (p.passive === 'moody') return p.mood?.[key] || 0;
  if (p.pathLegend) {
    const amount = legendPaths.stat(key);
    if (amount) return amount;
  }
  if (!trait?.[key] || !passiveOn(trait)) return 0;
  return trait[key] * (trait.stacked ? p.perkStacks || 0 : 1);
}
function moveAffinity(id, row, up) {
  const n = talentAffinity(id, row, up);
  if (p.lineTrait?.key !== 'tyrogue') return n;
  const entry = extraMoves[id];
  return n + lineTraits.affinity(id, row, up ? entry?.upTags : entry?.tags);
}
function talentAffinity(id, row, up) {
  const extra = extraMoves[id];
  const affinity = extra && (up ? extra.upTags : extra.tags);
  const boost = p.apex?.active?.moveBoost;
  const tag = boost?.tag || (p.passive === 'technician' ? 'weak' : p.passive === 'ironFist' ? 'punch'
    : p.passive === 'sharpness' ? 'slice' : null);
  if (tag === 'weak') return (row.damage[0] ?? row.damage) <= 10 ? 1 + (boost?.bonus ?? 0.4) : 1;
  if (tag === 'punch') return affinity?.includes(tag) || id === 'mach' || id === 'focus' ? 1 + (boost?.bonus ?? 0.35) : 1;
  if (tag === 'slice') return affinity?.includes(tag) || ['shuriken', 'leaf', 'blade', 'shell'].includes(id) ||
    (up && (id === 'sucker' || id === 'stones')) ? 1 + (boost?.bonus ?? 0.35) : 1;
  switch (p.passive) {
    case 'sheerForce':
      return row.status ? 1.25 : 1;
    case 'strongJaw':
      return affinity?.includes('bite') || id === 'crunch' ? 1.4 : 1;
    case 'prankster':
      return row.status || affinity?.includes('status') ? 1.15 : 1;
    case 'punkRock':
      return affinity?.includes('sound') || ['drum','voice','song','echoed','aria'].includes(id) ? 1.35 : 1;
    case 'liquidVoice':
      return affinity?.includes('sound') || ['drum', 'voice', 'song', 'echoed', 'aria'].includes(id) ? 1.3 : 1;
    default:
      return 1;
  }
}
function attackPower() {
  const bonus = (p.stingerUntil > clock ? 0.15 : 0)
    + (p.moves?.dex_fieryDance && p.danceMightUntil > clock ? 0.15 : 0)
    + (p.moves?.dex_chargeBeam && p.chargeMightUntil > clock ? 0.10 : 0);
  const extra = typeof extraMight === 'function' ? extraMight() : 0;
  const power = p.power + 0.1 * (p.band || 0) + passiveStat('might') + legendBonus('might') + (p.buffs?.[1] > clock ? 0.5 : 0) + extra + bonus;
  if (p.deoxys) return power * legendTraits.stances[p.deoxys].power;
  return familyAbilities.stance() ? power * (p.bladeForm ? 1.3 : 0.7) : power;
}
function passiveDamage(element, e) {
  if (p.apex?.active?.hunter && (e?.big || e?.elite)) return 1 + p.apex.active.hunter;
  if (p.passive === 'multitype' && p.types.includes(element)) return 1.2;
  if (p.passive === 'sandForce' && sky?.id === 'sand' && [12, 15, 17].includes(element)) return 1.3;
  const trait = abilityBook[p.passive];
  if (trait?.ownType && element != null && p.types?.includes(element)) return 1.25;
  if (trait?.offType && element != null) return (p.types || [starter % 3]).includes(element) ? 1 : 1.2;
  if (!trait?.boost || element == null || (trait.tag != null && trait.tag !== element) || !passiveOn(trait))
    return 1;
  if (trait.against) {
    if (!e || !trait.against(e, element)) return 1;
    p.procUntil = clock + 0.9;
  }
  return trait.boost;
}
function isBlast(source) {
  const kind = source?.kind || source;
  return kind === 'Explosão' || kind === 'Self-Destruct';
}
function passiveImmune(source) {
  return p.passive === 'damp' && isBlast(source);
}
function passiveDefense(types = [], source, attacker) {
  if (p.apex?.active?.resist) return megaAbilities.guard(p.apex.active.resist, types, source, attacker);
  if (p.deoxys) return legendTraits.stances[p.deoxys].guard;
  const trait = abilityBook[p.passive];
  if (familyAbilities.stance()) return p.bladeForm ? 1.1 : 0.7;
  if (p.passive === 'moody') return p.mood?.guard || 1;
  if (p.passive === 'magicGuard' && (familyAbilities.zone(source, attacker) || familyAbilities.blast(source))) return 0.5;
  if (trait?.resist && types.includes(trait.tag)) return trait.resist;
  switch (p.passive) {
    case 'thickFat':
      return types.includes(1) || types.includes(9) ? 0.5 : 1;
    case 'intimidate':
      return attacker || source?.kind === 'Contato' ? 0.75 : 1;
    case 'unaware':
      return source?.boss ||
        attacker?.big ||
        attacker?.elite ||
        (!attacker && !isBlast(source) && source?.kind !== 'Contato')
        ? 0.7
        : 1;
    case 'bulletproof':
      return source?.projectile || source?.kind === 'Disparo' || source === 'Disparo' || isBlast(source)
        ? 0.6
        : 1;
    default:
      return trait?.guard && passiveOn(trait) ? trait.guard : 1;
  }
}
function passiveHurt() {
  if (p.legendKey) legendTraits.hurt();
  const seconds = abilityBook[p.passive]?.afterHit;
  if (seconds) p.perkUntil = clock + seconds;
  if (p.passive === 'competitive') p.perkUntil = clock + 4;
  if (p.passive === 'steadfast') p.perkUntil = clock + 3;
  if (p.passive === 'contrary') p.perkStacks = Math.min(15, (p.perkStacks || 0) + 1);
}
function passiveKill(e) {
  if (p.passive === 'beastBoost') legendPaths.chain();
  familyAbilities.loot(e);
  if (p.passive === 'moxie') {
    p.perkStacks = Math.min(30, (p.perkStacks || 0) + 1);
    p.decayAt = clock + 1;
  }
  if (p.passive === 'battleBond') {
    p.bondKills = (p.bondKills || 0) + 1;
    p.perkStacks = Math.min(3, Math.floor(p.bondKills / 200));
  }
  if (p.passive === 'magician' && runRandom() < 0.05 * (e.weight || 1)) {
    dropCrystal({ x: e.x, y: e.y, big: true, xp: Math.max(3, 3 * (e.xp || 1)) });
  }
}
function passiveContact() {
  const power = 10 * attackPower() * (1 + 0.04 * (p.lv - 1));
  for (const e of en) {
    if (e.hp <= 0 || dist(p, e) > e.r + p.r + 4 * unitScale) continue;
    switch (p.passive) {
      default:
        familyAbilities.contact(e, power);
        break;
      case 'roughSkin':
        damage(e, power, 5, false, false, null);
        break;
      case 'flameBody':
        if (runRandom() < 0.3) addDot(e, 1, 3, power * 0.35 * 0.5);
        break;
      case 'cuteCharm':
        if (runRandom() < 0.25) e.sleepUntil = Math.max(e.sleepUntil || 0, clock + (e.big ? 0.7 : 2));
        break;
      case 'cursedBody':
        if (runRandom() < 0.35) slowFoe(e, 2, 0.5);
        break;
    }
  }
}
function passiveLit(trait) {
  if (trait.stacked) return p.perkStacks > 0;
  if (p.passive === 'unburden') return held().length < 6;
  return passiveOn(trait) && (!trait.against || p.procUntil > clock);
}
function tickPassive(dt) {
  const trait = abilityBook[p.passive];
  if (!trait || p.hp <= 0) return;
  if (p.pathLegend) legendPaths.tick(dt);
  if (p.legendKey) legendTraits.tick(dt);
  if (p.passive === 'moxie' && p.perkStacks > 0 && clock >= p.decayAt) {
    const steps = 1 + Math.floor(clock - p.decayAt);
    p.perkStacks = Math.max(0, p.perkStacks - steps);
    p.decayAt += steps;
  }
  if (p.passive === 'speedBoost') {
    p.perkStacks = Math.min(10, Math.floor((clock - (p.perkStarted || 0)) / 20));
  }
  if (trait.family) familyAbilities.tick(trait);
  if (trait.contact && !(p.nextContact > clock)) {
    p.nextContact = clock + 0.5;
    passiveContact();
  }
  const active = passiveLit(trait);
  if (active && trait.regen && p.hp < p.max) heal(trait.regen * dt);
  if (active && !p.passiveWasOn && !(p.lastPassiveFlash > clock - 2)) {
    p.lastPassiveFlash = clock;
    numbers.push({ x: p.x, y: p.y - 32, age: 0, len: 0.93, c: '#ffe778', text: trait.name, dx: 0 });
  }
  p.passiveWasOn = active;
}
function paintPassive(g, x, y) {
  const trait = abilityBook[p.passive];
  if (trait) {
    const active = passiveLit(trait);
    const badge =
      (trait.stacked ? (p.perkStacks || 0) + '×' : trait.badge) ||
      (trait.guard
        ? '−' + Math.round((1 - trait.guard) * 100) + '%'
        : trait.boost
          ? '+' + Math.round((trait.boost - 1) * 100) + '%'
          : 'PV/s');
    rect(g, x + 109, y + 34, 51, 14, active ? '#554322' : '#1b213d');
    g.globalAlpha = active ? 1 : 0.58;
    stamp(g, trait.symbol, trait.k, x + 117, y + 41, 13);
    label(g, badge, x + 141, y + 41, active ? '#ffe579' : '#c2cee8', 13, 1);
    g.globalAlpha = 1;
  }
  if (p.fusionAvailable && !p.fusion) {
    hudBox(g, x + 116, y - (touchSkill ? 33 : 29), 60, touchSkill ? 26 : 18, 4, '#41345f');
    label(g, touchSkill ? 'Fusão' : 'U · Fusão', x + 146, y - 20, '#ffe796', touchSkill ? 17 : 14, 1);
  }
}
function passiveRow() {
  const suspended = p.apex?.active?.suspended;
  const trait = abilityBook[suspended || p.passive];
  if (!trait)
    return '<div class="perk-summary">Nv. ' + firstEvolution() + ' · Escolha uma habilidade de família</div>';
  return (
    '<div class="perk-summary">' +
    icon(trait.symbol, trait.k) +
    '<span><b>' +
    trait.name +
    ' · ' +
    (suspended ? 'Suspensa durante a Mega' : passiveLit(trait) ? 'Ativa' : 'Em espera') +
    '</b> ' +
    trait.note + legendTraits.note() +
    '</span></div>'
  );
}

function recordPerk(action, ...args) {
  if (typeof recordAction === 'function') recordAction(action, ...args);
}
let perkCursor = 0;
function perkHighlight(index, scroll = false) {
  const buttons = ui.querySelectorAll('[data-perk]');
  if (!buttons.length) return;
  perkCursor = (index + buttons.length) % buttons.length;
  buttons.forEach((b, i) => b.classList.toggle('highlight', i === perkCursor));
  if (scroll) {
    buttons[perkCursor].focus?.({ preventScroll: true });
    buttons[perkCursor].scrollIntoView({ block: 'nearest' });
  }
}
function afterEvolution() {
  if (mode !== 'evo') return;
  recordPerk('afterEvolution');
  if (p.form !== 1 || p.passive) return draft(false);
  offerAbility();
}
function offerAbility() {
  if (passiveOptions().length === 1) {
    grantPassive(passiveOptions()[0]);
    return draft(false);
  }
  mode = 'passive';
  const cards = passiveOptions()
    .map((id, i) => {
      const a = abilityBook[id];
      return (
        '<button class="pick" data-perk onpointerenter="perkHighlight(' +
        i +
        ')" onfocus="perkHighlight(' +
        i +
        ')" onclick="choosePassive(' +
        i +
        ')"><span class="index">' +
        (i + 1) +
        '</span><span class="slot">' +
        icon(a.symbol, a.k) +
        '</span><span class="desc"><strong>' +
        plans.ability(id) + a.name +
        '</strong>' +
        a.note +
        '</span></button>'
      );
    })
    .join('');
  panel(
    monName() + ' · Escolha uma habilidade',
    '<p class="perk-intro">A habilidade funciona sozinha e continua com ' +
      partners.title(starter, 2) +
      '. Use seu especial com Espaço ou pelo toque.</p><div class="picks">' +
      cards +
      '</div><div class="help">↑ ↓ escolher · Enter confirmar · 1 a 3 atalho</div>',
    'offer perk-panel',
  );
  perkHighlight(0);
}
function choosePassive(index) {
  if (mode !== 'passive' || p.passive || !Number.isInteger(index)) return;
  const id = passiveOptions()[index];
  if (!id) return;
  recordPerk('choosePassive', index);
  grantPassive(id);
  draft(false);
}
function grantPassive(id) {
  p.passive = id;
  p.perkStarted = clock;
  familyAbilities.grant(id);
  if (id === 'heavyMetal') {
    p.max += 20;
    p.hp += 20;
  }
  if (id === 'longReach') {
    p.area = (p.area || 0) + 0.1;
    p.projectileSpeed = (p.projectileSpeed || 0) + 0.2;
  }
  if (id === 'keenEye') {
    p.magnetBonus = (p.magnetBonus || 0) + 25;
    p.projectileSpeed = (p.projectileSpeed || 0) + 0.15;
  }
}
function perkKeys(k) {
  if (
    k === 'u' &&
    (['play', 'pause'].includes(mode) || (mode === 'pick' && !offer.initial && !offer.branch && !offer.ball))
  ) {
    openFusions();
    return true;
  }
  if (!['passive', 'fusions', 'fuseConfirm'].includes(mode)) return false;
  if (k === 'tab' || k === 'shift' || k === ' ') return false;
  if (k.startsWith('arrow')) {
    perkHighlight(perkCursor + (['arrowleft', 'arrowup'].includes(k) ? -1 : 1), true);
    return true;
  }
  const index = k === 'enter' ? perkCursor : /^[1-9]$/.test(k) ? +k - 1 : -1;
  if (mode === 'passive') {
    if (index >= 0) choosePassive(index);
  } else if (mode === 'fusions') {
    if (k === 'escape' || k === 'u') closeFusions();
    else if (index >= 0) previewFusion(index);
  } else if (k === 'escape' || k === 'u' || index === 1) cancelFusion();
  else if (index === 0) confirmFusion();
  return true;
}
