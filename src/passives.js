// A habilidade pertence à família inteira. A forma final mantém a escolha.
// As condições são lidas no instante do acerto, sem multiplicar o atributo original.
const lastDamageTime = () => p.recentHits?.at(-1)?.at ?? -Infinity;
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
  cover: {
    name: 'Overcoat',
    symbol: 'ring',
    k: 5,
    when: () => !!sky,
    guard: 0.76,
    note: 'Receba 24% menos dano durante qualquer fenômeno climático.',
  },
  shell: {
    name: 'Shell Armor',
    symbol: 'ring',
    k: 2,
    armor: 2,
    badge: '+2 DEF',
    note: 'Ganhe 2 de defesa. A defesa total pode bloquear até metade de cada acerto.',
  },
  sturdy: {
    name: 'Sturdy',
    symbol: 'coal',
    k: 6,
    when: () => p.hp * 2 < p.max,
    guard: 0.69,
    note: 'Receba 31% menos dano se já estiver com menos de metade dos PV.',
  },
  thick: {
    name: 'Thick Fat',
    symbol: 'heart',
    k: 4,
    when: () => p.hp * 2 >= p.max,
    guard: 0.79,
    note: 'Receba 21% menos dano enquanto ainda tiver metade dos PV ou mais.',
  },
  steady: {
    name: 'Solid Rock',
    symbol: 'coal',
    k: 6,
    guard: 0.7,
    when: () => !p.moving,
    note: 'Receba 30% menos dano enquanto estiver parado.',
  },
  fist: {
    name: 'Iron Fist',
    symbol: 'star',
    k: 6,
    boost: 1.3,
    against: (e) => dist(p, e) < 84,
    note: 'Seus ataques causam +30% de dano a alvos a menos de 84 pixels de você.',
  },
  sniper: {
    name: 'Sniper',
    symbol: 'beam',
    k: 5,
    boost: 1.35,
    against: (e) => dist(p, e) > 178,
    note: 'Acerte alvos a mais de 178 pixels de distância para causar +35% de dano.',
  },
  duel: {
    name: 'Rivalry',
    symbol: 'star',
    k: 1,
    boost: 1.29,
    against: (e) => e.elite || e.big || e.shiny,
    note: 'Seus ataques causam +29% de dano a chefes, elites e shiny.',
  },
  cunning: {
    name: 'Stakeout',
    symbol: 'gem',
    k: 3,
    boost: 1.4,
    against: (e) => e.hp === e.max,
    note: 'Acerte o primeiro golpe num alvo com todos os PV para causar +40% de dano.',
  },
  venom: {
    name: 'Merciless',
    symbol: 'orb',
    k: 4,
    boost: 1.35,
    against: (e) =>
      e.ailment?.until > clock ||
      e.frozen > clock ||
      e.chill > clock ||
      e.mark?.until > clock ||
      e.weaken?.until > clock,
    note: 'Cause +35% de dano a inimigos queimados, envenenados, lentos, imobilizados, marcados ou enfraquecidos.',
  },
  protean: {
    name: 'Protean',
    symbol: 'gem',
    k: 3,
    boost: 1.26,
    against: (e, t) => t !== starter % 3,
    note: 'Golpes de um tipo diferente do elemento inicial causam +26% de dano.',
  },
  dance: {
    name: 'Dancer',
    symbol: 'wing',
    k: 2,
    boost: 1.14,
    when: () => p.moving,
    note: 'Continue em movimento para causar +14% de dano.',
  },
  focus: {
    name: 'Inner Focus',
    symbol: 'beam',
    k: 3,
    boost: 1.21,
    when: () => clock - lastDamageTime() >= 7,
    note: 'Após 7 segundos sem perder PV, cause +21% de dano até ser atingido.',
  },
  recover: {
    name: 'Regenerator',
    symbol: 'heart',
    k: 0,
    regen: 1.2,
    when: () => clock - lastDamageTime() >= 6,
    note: 'Após 6 segundos sem perder PV, recupere 1,2 PV por segundo antes do ajuste de dificuldade.',
  },
  rush: {
    name: 'Moxie',
    symbol: 'flame',
    k: 1,
    boost: 1.22,
    when: () => p.rushUntil > clock,
    note: 'A cada 10 abates, todos os ataques causam +22% de dano por 4 segundos.',
  },
  surge: {
    name: 'Unburden',
    symbol: 'wing',
    k: 5,
    boost: 1.19,
    when: () => held().length < 4,
    note: 'Equipe até 3 itens para causar +19% de dano.',
  },
  brave: {
    name: 'Battle Armor',
    symbol: 'ring',
    k: 6,
    guard: 0.77,
    when: () => p.ult > 0,
    note: 'Receba 23% menos dano durante a recarga do seu especial.',
  },
  poised: {
    name: 'Steadfast',
    symbol: 'star',
    k: 5,
    boost: 1.17,
    when: () => p.ult <= 0,
    note: 'Cause +17% de dano enquanto seu especial estiver pronto.',
  },
};
// A primeira opção acompanha o elemento. As outras duas variam por espécie.
const alternativeAbilities = {
  Bulbasaur: ['chlorophyll', 'leafGuard'],
  Charmander: ['flashFire', 'solar'],
  Squirtle: ['shell', 'rain'],
  Chikorita: ['leafGuard', 'recover'],
  Cyndaquil: ['rush', 'flashFire'],
  Totodile: ['fist', 'current'],
  Treecko: ['surge', 'cunning'],
  Torchic: ['fist', 'dance'],
  Mudkip: ['current', 'steady'],
  Turtwig: ['shell', 'sturdy'],
  Chimchar: ['fist', 'rush'],
  Piplup: ['current', 'duel'],
  Snivy: ['chlorophyll', 'focus'],
  Tepig: ['thick', 'fist'],
  Oshawott: ['shell', 'poised'],
  Chespin: ['sturdy', 'venom'],
  Fennekin: ['sniper', 'focus'],
  Froakie: ['protean', 'venom'],
  Rowlet: ['sniper', 'cunning'],
  Litten: ['duel', 'rush'],
  Popplio: ['rain', 'recover'],
  Grookey: ['fist', 'recover'],
  Scorbunny: ['protean', 'dance'],
  Sobble: ['current', 'sniper'],
  Sprigatito: ['protean', 'cunning'],
  Fuecoco: ['thick', 'duel'],
  Quaxly: ['dance', 'rush'],
};
function passiveOptions(i = starter) {
  return [['overgrow', 'blaze', 'torrent'][i % 3], ...alternativeAbilities[names[i]]];
}
function passiveOn(trait) {
  return !trait.when || trait.when();
}
function passiveStat(key) {
  const trait = abilityBook[p.passive];
  return trait?.[key] && passiveOn(trait) ? trait[key] : 0;
}
function attackPower() {
  return p.power + 0.1 * (p.band || 0) + passiveStat('might') + (p.buffs?.[1] > clock ? 0.5 : 0);
}
function passiveDamage(element, e) {
  const trait = abilityBook[p.passive];
  if (!trait?.boost || element == null || (trait.tag != null && trait.tag !== element) || !passiveOn(trait))
    return 1;
  if (trait.against) {
    if (!e || !trait.against(e, element)) return 1;
    p.procUntil = clock + 0.9;
  }
  return trait.boost;
}
function passiveDefense(types = []) {
  const trait = abilityBook[p.passive];
  if (trait?.resist && types.includes(trait.tag)) return trait.resist;
  return trait?.guard && passiveOn(trait) ? trait.guard : 1;
}
function passiveLit(trait) {
  return passiveOn(trait) && (!trait.against || p.procUntil > clock);
}
function tickPassive(dt) {
  const trait = abilityBook[p.passive];
  if (!trait || p.hp <= 0) return;
  if (p.passive === 'rush' && kills >= p.rushTarget) {
    p.rushTarget += 10 * Math.ceil((kills - p.rushTarget + 1) / 10);
    p.rushUntil = clock + 4;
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
      trait.badge ||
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
    hudBox(g, x + 116, y - 29, 60, 18, 4, '#41345f');
    label(g, 'U · Fusão', x + 146, y - 20, '#ffe796', 14, 1);
  }
}
function passiveRow() {
  const trait = abilityBook[p.passive];
  if (!trait)
    return '<div class="perk-summary">Nv. ' + firstEvolution() + ' · Escolha uma habilidade de família</div>';
  return (
    '<div class="perk-summary">' +
    icon(trait.symbol, trait.k) +
    '<span><b>' +
    trait.name +
    ' · ' +
    (passiveLit(trait) ? 'Ativa' : 'Em espera') +
    '</b> ' +
    trait.note +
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
        a.name +
        '</strong>' +
        a.note +
        '</span></button>'
      );
    })
    .join('');
  panel(
    monName() + ' · Escolha uma habilidade',
    '<p class="perk-intro">A habilidade funciona sozinha e continua com ' +
      third[starter] +
      '. Use seu especial com Espaço ou pelo toque.</p><div class="picks">' +
      cards +
      '</div><div class="help">↑ ↓ escolher · Enter confirmar · 1 a 3 atalho</div>',
    'offer perk-panel',
  );
  perkHighlight(0);
}
function choosePassive(index) {
  if (mode !== 'passive' || p.form !== 1 || p.passive || !Number.isInteger(index)) return;
  const id = passiveOptions()[index];
  if (!id) return;
  recordPerk('choosePassive', index);
  p.passive = id;
  if (id === 'rush') p.rushTarget = (kills || 0) + 10;
  draft(false);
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
