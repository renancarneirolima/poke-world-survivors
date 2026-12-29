const gear = ['item', 'band', 'pull', 'speed', 'clay', 'egg'];
const ranks = {
  item: 3,
  band: 5,
  pull: 5,
  speed: 5,
  clay: 5,
  egg: 5,
  left: 5,
  scarf: 5,
  toxin: 5,
  crown: 5,
  dice: 2,
  metro: 2,
  wideLens: 5,
};
const gearType = {
  magnet: 8,
  barb: 4,
  powder: 16,
  coat: 15,
  fang: 3,
  feather: 5,
  frost: 9,
  silk: 10,
  stone: 17,
  glasses: 14,
  belt: 11,
  sand: 12,
  fairy: 18,
  spoon: 13,
  spell: 7,
};
function damageBonus(tag) {
  const key = tag === partners.element('item') ? 'item' : typeGear[tag];
  const trait = abilityBook[p.passive];
  const bonus = trait?.typeDamage && trait.tag === tag ? trait.typeDamage : 0;
  const talent = p.talent?.stats;
  const element = tag === 18 ? talent?.fairy : tag === 9 ? talent?.ice : tag === 2 ? talent?.water : 0;
  return bonus + (trait?.elements?.[tag] || 0) + (p.species ? speciesTraits.typeBonus(tag) : 0)
    + (element || 0) + (key ? 0.1 * (p[key] || 0) : 0);
}
const typeGear = Object.fromEntries(Object.entries(gearType).map(([k, v]) => [v, k]));
function moveType(k) {
  if (k === 'fusion') return p.fusion.tag;
  return techniques[k]?.tag ?? { dragon: 3, bolt: 8, ice: 9, wisp: 1 }[k] ?? partners.element(k);
}

const moveLimit = 8;
let offer;
function levelOf(key) {
  return gear.includes(key) ? p[key] || 0 : p.moves[key] || 0;
}
function capFor(key) {
  if (key === 'fusion') return 5;
  return ranks[key] || (p.evolved[key] ? 12 : extraMoves[key]?.maxLevel ?? moveLimit);
}
function learnableMoves() {
  return partners.family().sets.slice(0, p.form + 1).flat();
}
function weightedDraw(candidates, amount, random = cardRandom) {
  let out = [];
  while (candidates.length && out.length < amount) {
    let ticket = random() * candidates.reduce((sum, v) => sum + v[1], 0);
    let index = candidates.findIndex((v) => (ticket -= v[1]) < 0);
    out.push(candidates.splice(index, 1)[0][0]);
  }
  return out;
}

// Peso e elegibilidade são calculados antes do sorteio, também nas trocas.
function cardPool(previous = []) {
  const slots = Object.keys(p.moves);
  const moves = p.curses?.includes('choiceBand') ? slots : new Set([...learnableMoves(), ...slots]);
  const availableTypes = new Set([...partners.family().sets.flat(), ...slots].map(moveType));
  const since = partners.level(starter, p.form);
  const fresh = p.form > 0 && p.lv >= since && p.lv < since + 3 ? freshMoves() : [];
  const pool = [];
  for (const key of moves) {
    if (p.banished?.has(key)) continue;
    const rank = levelOf(key);
    if (previous.includes(key) || rank >= capFor(key) || (!rank && slots.length >= 6)) continue;
    pool.push([key, rank ? 1.3 : fresh.includes(key) ? 2 : 1]);
  }
  // Com seis itens, só vale sugerir uma troca para um golpe no máximo que ainda pode evoluir.
  const swaps =
    held().length >= 6
      ? slots.filter((k) => !p.evolved[k] && p.moves[k] >= moveLimit).map((k) => recipeItems[k])
      : null;
  for (const key of gear) {
    if (p.banished?.has(key)) continue;
    const rank = levelOf(key);
    if (previous.includes(key) || rank >= capFor(key) || p.resting?.[key] > p.lv) continue;
    if (
      !rank &&
      ((swaps && !swaps.includes(key)) || (gearType[key] != null && !availableTypes.has(gearType[key])))
    )
      continue;
    pool.push([key, rank ? 1 : 0.8]);
  }
  return pool;
}
function rollOffer(initial, prize = false, previous = []) {
  if (initial) {
    const pool = learnableMoves()
      .filter((k) => !p.moves[k])
      .map((k) => [k, 1]);
    return { initial, prize, cards: weightedDraw(pool, 3).map((key) => ({ key, gain: 1 })) };
  }
  const cards = [];
  for (const key of Object.keys(p.moves)) {
    if (!previous.includes(key) && readyFor(key) && cards.length < 3) cards.push({ key, evolve: true, gain: 0 });
  }
  const pool = cardPool(previous);
  const picks = weightedDraw(prize ? pool.filter(([key]) => !unlockAt({ key, gain: 1 })) : pool, 3 - cards.length);
  for (const key of picks) {
    const roll = cardRandom();
    const luck = p.legendKey === 'jirachi';
    const shinyOdds = shinyCardOdds * (p.shinyCards ? 2 : 1) * (luck ? 2 : 1);
    const free = !prize && roll < shinyOdds;
    // Cada especialização usa uma carta de um nível. A shiny ainda dá outra escolha.
    const canDouble = levelOf(key) + 2 <= capFor(key) && !unlockAt({ key, gain: 2 });
    const double = canDouble && !free && (prize || roll < shinyOdds + rareCardOdds + (luck ? 0.1 : 0));
    cards.push({ key, gain: double ? 2 : 1, free });
  }
  if (cards.length < 3 && cards.every((c) => canReplace(c.key))) cards.push({ key: 'hp', gain: 1 });
  return { initial, prize, cards };
}
function restItem(key) {
  (p.resting ??= {})[key] = p.lv + 5;
}

function reroll() {
  if (mode !== 'pick' || !p.rerolls || offer.initial || offer.prize) return;
  recordAction('reroll');
  p.rerolls--;
  draft(false, false, opts);
}
function applyCard(card, choice) {
  if (canReplace(card.key)) return;
  if (choice) (p.mods[card.key] ??= []).push(choice);
  let { key, gain } = card;
  if (card.evolve) {
    if (readyFor(key)) evolveTechnique(key);
    return;
  }
  if (key === 'hp') {
    heal(40);
  } else if (gear.includes(key)) equipmentRank(key, Math.min(capFor(key), levelOf(key) + gain));
  else p.moves[key] = Math.min(capFor(key), levelOf(key) + gain);
}
function areaScale() {
  return 1 + (p.area || 0) + passiveStat('area') + legendBonus('area') + (p.wideLens || 0) * 0.1;
}
function durationScale() {
  return 1 + (p.duration || 0) + legendBonus('duration') + (p.clay || 0) * 0.12;
}

function remainingChoices(cards, chosenIndex) {
  // Uma troca shiny pode remover o item exigido por outra carta da mesma rodada.
  const full = Object.keys(p.moves).length >= 6;
  const available = cards.filter((c, i) => {
    if (i === chosenIndex || p.resting?.[c.key] > p.lv) return false;
    if (c.evolve) return readyFor(c.key);
    return !full || c.key === 'hp' || p.moves[c.key] || gear.includes(c.key);
  });
  if (!available.length) available.push({ key: 'hp', gain: 1 });
  return available;
}

function ballCard() {
  const ready = Object.keys(p.moves).find(readyFor);
  if (ready) return { key: ready, evolve: true, gain: 0 };
  const pool = cardPool().filter(([key]) => !unlockAt({ key, gain: 1 }));
  const [key = 'hp'] = weightedDraw(pool, 1);
  return { key, gain: 1 };
}
function banishCard() {
  if (!p.banishes || mode !== 'pick' || offer.initial || offer.branch || offer.prize) return;
  const card = offer.cards[chosen];
  if (!card || card.evolve || card.key === 'hp') return;
  recordAction('banish', chosen);
  p.banishes--;
  p.banished.add(card.key);
  offer.cards.splice(chosen, 1);
  const [next] = rollOffer(false, false, opts).cards;
  if (next?.key !== 'hp' || !offer.cards.length) offer.cards.push(next);
  renderOffer();
}
