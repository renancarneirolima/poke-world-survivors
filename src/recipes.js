// As receitas preservam o espaço do golpe e os itens continuam equipados.
const recipeItems = {
  basic: 'item',
  orbit: 'item',
  ball: 'band',
  trail: 'clay',
  wisp: 'item',
  bolt: 'pull',
  ice: 'frost',
  dragon: 'fang',
};
function resultName(key) {
  if (techniques[key]) return techniques[key].result;
  const k = starter % 3;
  return {
    basic: finals[k],
    orbit: ['Petal Blizzard', 'Fire Blast', 'Surf'][k],
    ball: ['Bullet Seed', 'Searing Shot', 'Aqua Jet'][k],
    trail: ['Grass Pledge', 'Raging Fury', 'Water Pledge'][k],
    wisp: 'Inferno',
    bolt: 'Thunderbolt',
    ice: 'Blizzard',
    dragon: 'Outrage',
  }[key];
}
function technique(key) {
  if (techniques[key]) return techniques[key].detail;
  return {
    basic: [
      'Uma tempestade de folhas curvas corta vários alvos.',
      'Um jato contínuo queima vários alvos e deixa o chão em chamas na ponta.',
      'Jatos concentrados ganham velocidade e atravessam a horda.',
    ][starter % 3],
    ball: 'Mais um quique. Cada explosão lança seis projéteis ao redor.',
    orbit: 'A órbita se expande e contrai, acerta mais rápido e causa mais dano.',
    trail: 'Ao desaparecer, cada trecho do rastro explode nos inimigos próximos.',
    dragon: 'Três pulsos cobrem um leque e atravessam os inimigos.',
    wisp: 'Acende uma fogueira que atinge até três alvos por vez e queima inimigos próximos.',
    ice: 'Uma segunda onda perfura os inimigos e os congela por instantes.',
    bolt: 'O raio ganha alcance e atinge também os inimigos ao redor de cada salto.',
  }[key];
}
function readyFor(key) {
  const held = recipeItems[key];
  return !!(held && !p.evolved[key] && p.moves[key] >= moveLimit && p[held] && (key !== 'basic' || p.form === 2));
}
function recipeLine(key) {
  if (gear.includes(key)) key = Object.keys(p.moves).find((k) => recipeItems[k] === key && !p.evolved[k]);
  if (!recipeItems[key] || p.evolved[key]) return '';
  let item = recipeItems[key];
  let form = key === 'basic' && p.form < 2 ? ' · ' + third[starter] : '';
  const text = info(item).name;
  return (
    '<span class="recipe">' +
    slot(key) +
    ' ' +
    (levelOf(key) ? levelOf(key) + '/8' : 'Nv. 8') +
    ' + ' +
    slot(item) +
    '<span class="' +
    (p[item] ? 'owned' : '') +
    '">' +
    text +
    '</span> → ' +
    resultName(key) +
    form +
    '</span>'
  );
}
function explode(x, y, r, d, k, element = k) {
  hitProps(x, y, r);
  for (let e of en) if (e.hp > 0 && Math.hypot(x - e.x, y - e.y) < r + e.r) damage(e, d, k, false, false, element);
  burst(x, y, k, r, 9);
}
function fireShards(b) {
  for (let i = 0; i < 6; i++) {
    shoot(b, b.angle + (TAU * i) / 6, b.k, b.d * 0.43, 224, 4, 2);
    shots.at(-1).len = 0.59;
  }
}
function coldWave(rank, offset, enhanced) {
  let count = 8 + rank * 2 + (hasPath('ice', 'burst') ? 8 : 0);
  for (let i = 0; i < count; i++) {
    shoot(
      p,
      (TAU * i) / count + offset,
      2,
      (10 + 6 * rank) * (1 + 0.12 * p.frost) * boostHit('ice'),
      enhanced ? 249 : 210,
      5,
      enhanced ? 4 : 2,
    );
    shots.at(-1).freeze = enhanced ? 2 : 1;
  }
}
