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
function family(name, start, middle, last, health, speed, power) {
  const id = names.indexOf(name);
  if (id < 0 || families[id]) throw Error('Família inválida ' + name);
  families[id] = { sets: [start, middle, last].map((group) => group.split(' ')), health, speed, power };
}
function opening(i = starter) {
  return families[i]?.sets[0][0] || 'basic';
}
function freshMoves(form = p.form) {
  return families[starter]?.sets[form] || [];
}
function sharedGear(key, name, color, icon) {
  trinkets[key] = [name, icon, color, '+12% de dano nos golpes que usam este item na receita.'];
  gear.push(key);
  ranks[key] = 3;
}
function defineMove(key, name, type, icon, seconds, text, recipe, cast) {
  if (techniques[key]) throw Error('Golpe repetido ' + key);
  const [item, result, detail] = (recipe || '').split('|');
  const tag = tags.indexOf(type);
  if (tag < 0 || (item && !gear.includes(item))) throw Error('Dados inválidos ' + key);
  techniques[key] = { name, tag, k: paintType[tag], icon, seconds, text, result, detail, cast };
  if (item) recipeItems[key] = item;
  routes[key] = [
    ['surge', 'Onda de impacto', 'O primeiro acerto de cada uso causa uma pequena explosão.'],
    ['echo', 'Eco', 'Repete o golpe após um instante com metade do dano.'],
  ];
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
function forget(key) {
  if (gear.includes(key)) {
    p[key] = 0;
    return;
  }
  delete p.moves[key];
  delete p.evolved[key];
  delete p.mods[key];
  delete p.cooldowns[key];
  if (key === 'wisp') wisps = [];
  if (key === 'trail') zones = [];
  if (key === 'basic') {
    p.jet = null;
    p.fires = p.fires.filter((f) => f.blast);
    p.cast = null;
  }
  if (key === 'ice') p.blizzard = 0;
}
function swapPrompt(index) {
  const card = offer.cards[index],
    items = gear.includes(card.key);
  const keys = items ? held() : Object.keys(p.moves).filter((k) => k !== opening());
  mode = 'swap';
  panel(
    'Trocar ' + (items ? 'item' : 'golpe') + '?',
    '<p>Escolha o que sai para entrar ' +
      info(card.key).name +
      '. A troca perde os níveis do que sair.</p><div class="trades">' +
      keys
        .map((k, i) => '<button onclick="trade(' + index + ',' + i + ')">' + slot(k) + info(k).name + '</button>')
        .join('') +
      '</div><p><button onclick="renderOffer()">Voltar às cartas</button></p>',
    'offer',
  );
}
function trade(index, i) {
  if (mode !== 'swap') return;
  let card = offer.cards[index];
  let old = (gear.includes(card.key) ? held() : Object.keys(p.moves).filter((k) => k !== opening()))[i];
  if (!old) return;
  forget(old);
  mode = 'pick';
  take(index);
}
function familyBonus() {
  const f = families[starter];
  p.cooldowns = {};
  for (let item of gear) p[item] = 0;
  if (!f) return;
  p.hp = p.max = 100 + f.health;
  p.pace = f.speed;
  p.power = 1 + f.power / 100;
}
function newlyLearned() {
  const unlocked = freshMoves();
  return unlocked.length
    ? 'Novos golpes · ' + unlocked.map((key) => info(key).name).join(' e ')
    : 'Seu parceiro ficou mais forte.';
}
