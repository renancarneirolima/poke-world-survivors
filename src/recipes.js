// As receitas preservam o espaço do golpe e os itens continuam equipados.
const recipeItems = {
  basic: 'item',
  orbit: 'item',
  ball: 'band',
  trail: 'clay',
  wisp: 'item',
  bolt: 'magnet',
  ice: 'frost',
  dragon: 'fang',
};
function resultName(key) {
  if (techniques[key]) return techniques[key].result;
  const k = partners.element(key);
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
      'Pares de folhas giram em espiral e se afastam de você.',
      'Lança uma rajada de chamas que pode queimar os alvos e incendeia o chão na ponta.',
      'Jatos de água se abrem em leque, empurram os alvos e explodem no fim do alcance.',
    ][partners.element(key)],
    ball: 'A bola explode ao cair e lança seis brasas ao redor. Cada brasa pode atingir dois alvos.',
    orbit:
      partners.element(key) === 2
        ? 'Lança ondas em direções diferentes. Cada onda empurra e desacelera os inimigos atingidos.'
        : 'Atinge os inimigos com explosões em forma de estrela que deixam o chão em chamas.',
    trail: 'Ao correr, deixa um rastro de fogo mais largo e solta ondas de calor a cada trecho percorrido.',
    dragon: 'Rajadas em leque seguidas de um rugido que empurra os inimigos ao redor.',
    wisp: 'A fogueira queima quem se aproxima. Cada chama disparada para no primeiro alvo.',
    ice: 'Uma chuva de cristais atinge os inimigos e deixa áreas de gelo que causam dano e lentidão.',
    bolt: 'A cada salto, o raio se divide entre até dois inimigos próximos.',
  }[key];
}
function readyFor(key) {
  const held = recipeItems[key];
  return !!(held && !p.evolved[key] && p.moves[key] >= moveLimit && p[held] && (key !== 'basic' || partners.finalForm()));
}
function recipeLine(key) {
  if (gear.includes(key)) key = Object.keys(p.moves).find((k) => recipeItems[k] === key && !p.evolved[k]);
  if (!recipeItems[key] || p.evolved[key]) return '';
  let item = recipeItems[key];
  let form = key === 'basic' && !partners.finalForm() ? ' · ' + partners.title(starter, 2) : '';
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
    evolutionSlot(key) +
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
