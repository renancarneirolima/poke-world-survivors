const gear = ['item', 'band', 'pull', 'speed', 'clay', 'lens'];
const ranks = { item: 4, band: 4, pull: 4, speed: 4, clay: 4, lens: 4 };
const moveLimit = 8;
let offer;
function levelOf(key) {
  return gear.includes(key) ? p[key] || 0 : p.moves[key] || 0;
}
function capFor(key) {
  return ranks[key] || (p.evolved[key] ? 10 : moveLimit);
}
function learnableMoves() {
  return families[starter].sets.slice(0, p.form + 1).flat();
}
function weightedDraw(candidates, amount) {
  let out = [];
  while (candidates.length && out.length < amount) {
    let ticket = Math.random() * candidates.reduce((sum, v) => sum + v[1], 0);
    let index = candidates.findIndex((v) => (ticket -= v[1]) < 0);
    out.push(candidates.splice(index, 1)[0][0]);
  }
  return out;
}
const shinyCardOdds = 1 / 64,
  rareCardOdds = 0.1;
function rollOffer(initial, prize = false, previous = []) {
  const cards = [];
  if (initial) {
    const picks =
      starter === 1
        ? ['wisp', 'ball', 'trail']
        : weightedDraw(
            learnableMoves()
              .slice(1)
              .map((k) => [k, 1]),
            3,
          );
    return { initial, prize, cards: picks.map((key) => ({ key, gain: 1 })) };
  }
  for (let key of Object.keys(p.moves))
    if (readyFor(key) && cards.length < 3) cards.push({ key, evolve: true, gain: 0 });
  const paired = pairedItems();
  const eligible = [
    ...learnableMoves(),
    ...new Set([...held(), ...paired, ...Object.keys(passiveGear), 'band', 'speed', 'lens', 'pull', 'clay']),
  ];
  const firstInForm = p.form === 1 ? firstEvolution() : 28;
  const newMoves = p.form > 0 && p.lv < firstInForm + 3 ? freshMoves() : [];
  let pool = [];
  const full = Object.keys(p.moves).length >= 6;
  for (let key of eligible) {
    const rank = levelOf(key),
      isGear = gear.includes(key);
    if (
      rank >= capFor(key) ||
      (!isGear && !rank && full && !newMoves.includes(key)) ||
      (isGear && !rank && held().length >= 6 && !paired.includes(key))
    )
      continue;
    let weight = isGear ? (rank ? 1 : 0.9) : rank ? 2.4 : 1.65;
    if (passiveGear[key] && !paired.includes(key)) {
      weight *= rank ? 0.75 : 0.52;
      if ((key === 'vest' || key === 'left') && p.hp < p.max * 0.6) weight *= 2.7;
      if (key === 'toxin' && !rank && starter % 3 === 2) weight *= 0.25;
    }
    if (key === opening()) weight = 3.4;
    if (key === 'item' && !rank && p.lv >= 6) weight = 4.1;
    if (isGear && !rank && Object.keys(p.moves).some((m) => p.moves[m] >= 6 && recipeItems[m] === key))
      weight += 8;
    if (!rank && newMoves.includes(key)) weight *= 2.75;
    if (previous.includes(key)) weight *= 0.14;
    pool.push([key, weight]);
  }
  if (p.hp / p.max < 0.6) pool.push(['hp', p.hp / p.max < 0.3 ? 14 : 5]);
  const picks = [];
  if (p.form && p.lv === firstInForm && !previous.length) {
    let newOne = newMoves.find((k) => !p.moves[k]);
    if (newOne) picks.push(newOne);
  }
  if (!previous.length) {
    let need = Object.keys(p.moves)
      .filter((k) => p.moves[k] >= 6 && !p.evolved[k] && recipeItems[k] && !p[recipeItems[k]])
      .sort((a, b) => p.moves[b] - p.moves[a])[0];
    if (need) picks.push(recipeItems[need]);
    else if (!p.item && p.lv >= 8 && paired.includes('item')) picks.push('item');
  }
  let known = pool.filter(([k]) => p.moves[k]);
  if (known.length) picks.push(...weightedDraw(known, 1));
  picks.push(
    ...weightedDraw(
      pool.filter(([k]) => !picks.includes(k)),
      3 - picks.length,
    ),
  );
  if (!picks.length && !cards.length) picks.push('hp');
  for (let key of picks.slice(0, 3 - cards.length)) {
    let roll = Math.random();
    let free = key !== 'hp' && !prize && (cards.length > 0 || picks.length > 1) && roll < shinyCardOdds;
    let double =
      key !== 'hp' && !free && (prize || roll < rareCardOdds + shinyCardOdds) && levelOf(key) + 2 <= capFor(key);
    cards.push({ key, gain: double ? 2 : 1, free });
  }
  return { initial, prize, cards };
}
function reroll() {
  if (mode !== 'pick' || !p.rerolls || offer.initial || offer.prize) return;
  p.rerolls--;
  draft(false, false, opts);
}
function applyCard(card, choice) {
  if (canReplace(card.key)) return;
  if (choice) (p.mods[card.key] ??= []).push(choice);
  let { key, gain } = card;
  if (card.evolve) {
    if (readyFor(key)) p.evolved[key] = true;
    return;
  }
  if (key === 'hp') {
    p.max += 15;
    p.hp = Math.min(p.max, p.hp + 55);
  } else if (gear.includes(key)) equipmentRank(key, Math.min(capFor(key), levelOf(key) + gain));
  else p.moves[key] = Math.min(capFor(key), levelOf(key) + gain);
}
function areaScale() {
  return 1 + p.clay * 0.09;
}

function remainingChoices(cards, chosenIndex) {
  let available = cards.filter((c, i) => i !== chosenIndex);
  // A escolha grátis pode ter acabado de preencher o sexto espaço.
  if (Object.keys(p.moves).length >= 6)
    available = available.filter((c) => c.key === 'hp' || p.moves[c.key] || gear.includes(c.key));
  if (!available.length) available.push({ key: 'hp', gain: 1 });
  return available;
}
