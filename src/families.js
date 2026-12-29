// Cada linha ganha dois golpes por evolução. O primeiro da lista é o golpe de assinatura.
const families = {},
  techniques = {},
  trinkets = {};
const tags = [
  'GRASS',
  'FIRE',
  'WATER',
  'DRAGON',
  'POISON',
  'FLYING',
  'ITEM',
  'GHOST',
  'ELECTRIC',
  'ICE',
  'NORMAL',
  'FIGHTING',
  'GROUND',
  'PSYCHIC',
  'DARK',
  'STEEL',
  'BUG',
  'ROCK',
  'FAIRY',
];
const paintType = [0, 1, 2, 3, 4, 5, 6, 3, 6, 2, 6, 1, 6, 3, 5, 5, 0, 6, 4];
function family(name, start, middle, last) {
  const id = names.indexOf(name);
  if (id < 0 || families[id]) throw Error('Família inválida ' + name);
  const stats = partnerStats[ids[id]][1][0];
  const health = stats.maxHp || 0,
    speed = stats.speed || 0,
    power = Math.round((stats.might || 0) * 100);
  families[id] = { sets: [start, middle, last].map((group) => group.split(' ')), health, speed, power };
}
function opening(i = starter) {
  return partners.family(i)?.signature || partners.family(i)?.sets[0][0] || 'basic';
}
function freshMoves(form = p.form) {
  return partners.family()?.sets[form] || [];
}
const passiveGear = {
  wideLens: '+10% na área dos golpes.',
  dice: '+1 projétil nos ataques compatíveis.',
  herb: 'Abater com o especial reduz a recarga em 0,25 s por nível.',
  crown: '+6 pontos percentuais na chance de causar efeitos.',
  metro: 'Ativa outro golpe ao usar o especial.',

  left: 'Recupera 0,3 PV por segundo.',
  scarf: '+5,5 de velocidade de movimento.',
  vest: '+20 PV máximos e +1 de defesa. Reduz cada acerto pela metade do dano no máximo.',
  toxin: '+20% de dano de queimadura e veneno.',
};
function equipmentRank(key, rank) {
  if (key === 'vest') {
    const delta = 20 * (rank - levelOf(key));
    p.max += delta;
    p.hp = Math.min(p.max, p.hp + Math.max(delta, 0));
  }
  if (key === 'left' && !rank) p.regen = 0;
  p[key] = rank;
}
function tickEquipment(dt) {
  const rate = (p.recovery || 0) + (p.talent?.stats.regen || 0) + 0.3 * (p.left || 0);
  if (!rate || p.hp >= p.max || p.hp <= 0) return;
  p.regen = (p.regen || 0) + rate * dt;
  if (p.regen >= 1) {
    const gain = Math.floor(p.regen);
    heal(gain);
    p.regen -= gain;
  }
}
function walkSpeed() {
  const speed = baseWalk + p.pace + 5.5 * (p.scarf || 0) + passiveStat('speed') + legendBonus('speed') + (p.rocketUntil > clock ? 6 : 0);
  const tempo = (p.guardUntil > clock ? 1.15 : 1) * (p.thrashUntil > clock || p.dizzyUntil > clock ? 0.6 : 1);
  const stance = p.deoxys ? legendTraits.stances[p.deoxys].speed : 1;
  return unitScale * stance * (speed + (p.buffs?.[9] > clock ? 30 : 0)) * tempo * (p.gallopUntil > clock ? 1.25 : 1)
    * familyHaste() * (p.lanceUntil > clock ? 0.55 : 1)
    * (p.rotom ? [1, 1, 0.95, 1.1, 1][p.appliance] : 1);
}
function afterDefense(d) {
  const defense = (p.armor || 0) + (p.vest || 0) + passiveStat('armor') + legendBonus('armor');
  return Math.max(1, Math.round(d - Math.min(defense, d * 0.5)));
}
function sharedGear(key, name, color, icon) {
  trinkets[key] = [
    name,
    icon,
    color,
    passiveGear[key] || '+10% de dano nos golpes do tipo ' + tags[gearType[key]] + '.',
  ];
  gear.push(key);
  ranks[key] ??= 3;
}
function defineMove(key, name, type, icon, seconds, text, recipe, cast) {
  if (techniques[key]) throw Error('Golpe repetido ' + key);
  const [item, result, detail] = (recipe || '').split('|');
  const tag = tags.indexOf(type);
  if (tag < 0 || (item && !gear.includes(item))) throw Error('Dados inválidos ' + key);
  techniques[key] = { name, tag, k: paintType[tag], icon, seconds, text, result, detail, cast };
  if (item) recipeItems[key] = item;
  if (!pathsByMove[key]) throw Error('Especializações ausentes para ' + name);
}
function held() {
  return gear.filter((k) => p[k] > 0);
}
function pairedItems() {
  return [
    ...new Set(
      Object.keys(p.moves)
        .map((key) => recipeItems[key])
        .filter(Boolean),
    ),
  ];
}
function canReplace(key) {
  if (!p || key === 'hp' || levelOf(key)) return false;
  return gear.includes(key) ? held().length >= 6 : Object.keys(p.moves).length >= 6;
}
function endMove(key) {
  extraMoves[key]?.onForget?.();
  if (p.legendShield?.key === key) p.legendShield = null;
  if (key === 'dex_fieryDance') p.danceMightUntil = 0;
  if (key === 'dex_chargeBeam') p.chargeMightUntil = 0;
  if (p.legendCounts) delete p.legendCounts[key];
  if (key === 'dex_dig' && p.flight?.dig) clearClimateMove('fly');
  else if (key !== 'fly' || !p.flight?.dig) clearClimateMove(key);
  if (key === 'protect') p.protectUntil = 0;
  if (key === 'hyperBeam') p.beamRootUntil = 0;
  if (key === 'discharge') p.dischargeWalk = 0;
  if (key === 'meteorBeam' || key === 'ironHead') clearMachineBuff(key);
  if (p.cast?.key === key) p.cast = null;
  if (p.lunge?.options.key === key) p.lunge = null;
  if (p.nextLunges) p.nextLunges = p.nextLunges.filter((l) => l.options.key !== key);
  if (shots)
    shots = shots.filter((b) => b.moveKey !== key && b.pathKey !== key && !(key === 'ball' && b.ballStats));
  delayed = delayed.filter((t) => t.key !== key);
  for (const fields of ['patches', 'moveFields', 'ongoingMoves'])
    if (p[fields]) p[fields] = p[fields].filter((z) => z.key !== key);
  if (p.siphons) delete p.siphons[key];
  if (key === 'highHorsepower') p.gallopAt = p.gallopUntil = p.gallopCharge = undefined;
  if (key === 'bounce') p.lift = 0;
  if (key === 'orbit') p.orbitState = null;
  if (key === 'wisp') wisps = [];
  if (key === 'step' && p.stepBoost) {
    p.pace -= p.stepBoost;
    p.danceSteps = p.stepBoost = p.stepUntil = 0;
  }
  if (key === 'trail') {
    p.flamePosition = null;
    zones = [];
    p.lastTrail = null;
    p.flameSteps = p.wheelAura = 0;
  }
  if (key === 'basic') {
    p.jet = null;
    p.fires = (p.fires || []).filter((f) => f.blast);
  }
  if (key === 'ice') p.blizzard = 0;
  if (key === 'dragon') p.roar = null;
}
function evolveTechnique(key) {
  const share = moveDrain(key);
  endMove(key);
  if (p.mods) delete p.mods[key];
  if (share) (p.inherited ??= {})[key] = share;
  p.evolved[key] = true;
  if (key === 'basic') p.cd = 0.3;
  else if (['dragon', 'ball', 'trail'].includes(key)) p[key] = 0.3;
  else if (['wisp', 'ice', 'bolt'].includes(key)) p[key] = clock + 0.3;
  else (p.cooldowns ??= {})[key] = clock + 0.3;
}
function forget(key) {
  if (gear.includes(key)) {
    restItem(key);
    equipmentRank(key, 0);
    return;
  }
  endMove(key);
  if (p.inherited) delete p.inherited[key];
  delete p.moves[key];
  delete p.evolved[key];
  delete p.mods[key];
  delete p.cooldowns[key];
}
function swapPrompt(index) {
  const card = offer.cards[index],
    items = gear.includes(card.key);
  const keys = items ? held() : Object.keys(p.moves).filter((k) => k !== 'fusion' && k !== opening());
  mode = 'swap';
  panel(
    'Trocar ' + (items ? 'item' : 'golpe') + '?',
    '<p>Escolha o que sai para entrar ' +
      info(card.key).name +
      '. A troca perde os níveis do que sair.</p><div class="trades">' +
      keys
        .map(
          (k, i) =>
            '<button onclick="trade(' + index + ',' + i + ')">' + slot(k) + info(k).name + '</button>',
        )
        .join('') +
      '</div><p><button onclick="cancelSwap()">Voltar às cartas</button></p>',
    'offer',
  );
}
function cancelSwap() {
  recordAction('cancelSwap');
  renderOffer();
}
function trade(index, i) {
  if (mode !== 'swap') return;
  let card = offer.cards[index];
  let old = (
    gear.includes(card.key) ? held() : Object.keys(p.moves).filter((k) => k !== 'fusion' && k !== opening())
  )[i];
  if (!old) return;
  recordAction('trade', index, i);
  forget(old);
  mode = 'pick';
  take(index, true);
}
function familyBonus() {
  const f = partners.family();
  p.cooldowns = {};
  for (let item of gear) p[item] = 0;
  if (!f) return;
  p.max = baseHp;
  p.power = 1;
  p.pace = 0;
  addFormStats();
  p.hp = p.max;
  Object.defineProperty(p, 'amount', {
    configurable: true,
    get() {
      return (this.extraShots || 0) + (this.dice || 0);
    },
  });
}

function newlyLearned() {
  const unlocked = freshMoves();
  return unlocked.length
    ? 'Novos golpes · ' + unlocked.map((key) => info(key).name).join(' e ')
    : 'Seu parceiro ficou mais forte.';
}
