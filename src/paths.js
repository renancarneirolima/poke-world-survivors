// As duas decisões pertencem ao espaço do golpe e sobrevivem à evolução.
const routes = {
  basic: [
    ['guide', 'Mira guiada', 'Os projéteis fazem curvas para alcançar o alvo.'],
    ['rear', 'Retaguarda', 'Lança um disparo extra para trás da direção de tiro.'],
  ],
  orbit: [
    ['reach', 'Órbita larga', 'Gira 21 pontos mais longe para segurar grupos.'],
    ['spin', 'Rotação rápida', 'Aumenta em 40% a velocidade da órbita.'],
  ],
  trail: [
    ['wide', 'Trilha larga', 'Aumenta em 55% a largura da trilha.'],
    ['stay', 'Rastro duradouro', 'O rastro permanece mais 2 segundos.'],
  ],
  ball: [
    ['bounce', 'Mais um quique', 'A esfera salta para mais um alvo antes de sumir.'],
    ['splash', 'Explosão ampla', 'O raio de cada explosão aumenta em 35%.'],
  ],
  wisp: [
    ['reach', 'Sentinela', 'O fogo-fátuo alcança inimigos 45% mais distantes.'],
    ['stay', 'Fogo persistente', 'Cada fogo-fátuo permanece por mais 2 segundos.'],
  ],
  dragon: [
    ['wide', 'Dragon Pulse', 'Aumenta a largura do pulso em 50%.'],
    ['rear', 'Eco reverso', 'Lança outro pulso no sentido contrário.'],
  ],
  ice: [
    ['stay', 'Frio intenso', 'A lentidão dura mais 1,5 segundo.'],
    ['burst', 'Cristais extras', 'Cada onda lança mais oito cristais.'],
  ],
  bolt: [
    ['reach', 'Arco longo', 'O raio pode saltar 45% mais longe.'],
    ['jump', 'Descarga', 'A descarga salta para mais três alvos.'],
  ],
};
const mastery = [
  ['force', 'Potência', 'Aumenta o dano deste golpe em 30%.'],
  ['tempo', 'Ritmo', 'Reduz em 22% o intervalo entre ataques deste golpe.'],
];
function unlockAt(card) {
  if (card.evolve || !routes[card.key]) return 0;
  let rank = levelOf(card.key);
  return [4, 7].find((n) => rank < n && rank + card.gain >= n) || 0;
}
function hasPath(key, id, preview) {
  return (preview !== undefined && preview === id) || !!p.mods[key]?.includes(id);
}
function boostHit(key, preview) {
  return hasPath(key, 'force', preview) ? 1.3 : 1;
}
function paceOf(key, preview) {
  const cd = 1 + (p.cooldown || 0) + passiveStat('cooldown') - 0.08 * (p.speed || 0);
  return (
    (cd >= 0.7 ? cd : 0.7 + 0.5 * (cd - 0.7)) *
    (hasPath(key, 'tempo', preview) ? 0.78 : 1) *
    (p.buffs?.[9] > clock ? 0.85 : 1)
  );
}
function forkChoices(key, rank) {
  if (rank === 4) return routes[key];
  if (key === 'basic')
    return [
      ['split', 'Fragmentação', 'O primeiro impacto divide o disparo em duas faíscas com 45% do dano.'],
      ['tempo', 'Rajada', 'Reduz a recarga em 22%.'],
    ];
  return mastery;
}
function prettyStat(value) {
  return String(+value.toFixed(2)).replace('.', ',');
}
// Mantém o estado do parceiro intacto mesmo quando a escolha é cancelada.
function projectedStats(card, path) {
  const key = card.key;
  const rank = Math.min(capFor(key), levelOf(key) + card.gain);
  return attackStats(key, rank, card.evolve || !!p.evolved[key], path);
}
function statPreview(key, s, up) {
  const multiplier = hitMultiplier(moveType(key));
  const row = {
    'Dano/acerto': s.damage * multiplier,
    'Recarga (s)': s.cooldown,
    Quantidade: s.amount,
    'Área ×': s.area,
    'Duração (s)': s.duration,
    Perfuração: s.pierce,
    Velocidade: s.speed,
  };
  if (s.status && !(up && key === 'basic' && starter % 3 === 1)) {
    row['Chance (%)'] = Math.min(1, s.chance) * 100;
    row['Estado (s)'] = s.time;
    if (s.status === 'burn' || s.status === 'poison')
      row[s.status === 'burn' ? 'Queimadura/s' : 'Veneno/s'] =
        2 * Math.max(1, Math.round(s.damage * s.power * 0.5 * (1 + 0.2 * (p.toxin || 0))));
  }
  return row;
}
function cardChange(card, path) {
  const key = card.key;
  const before = statPreview(key, attackStats(key), p.evolved[key]);
  const after = statPreview(key, projectedStats(card, path), card.evolve || p.evolved[key]);
  return Object.keys(after)
    .filter(
      (k) =>
        Number.isFinite(after[k]) && Number.isFinite(before[k]) && prettyStat(before[k]) !== prettyStat(after[k]),
    )
    .map((k) => k + ' ' + prettyStat(before[k]) + ' → ' + prettyStat(after[k]))
    .join(' · ');
}
function activeStats() {
  const percent = (v) => prettyStat(v * 100) + '%';
  const lasting = [
    'Dano ' + percent(attackPower()),
    'Área ' + percent(areaScale()),
    'Duração ' + percent(durationScale()),
    'Velocidade ' + prettyStat(walkSpeed() / unitScale - (p.buffs[9] > clock ? 30 : 0)),
  ];
  const temp = Object.entries(p.buffs)
    .filter(([, until]) => until > clock)
    .map(([key, until]) => supplies[key][0] + ' ' + Math.ceil(until - clock) + ' s');
  if (sky) temp.push(sky.name + ' ' + Math.ceil(sky.until - clock) + ' s');
  if (p.guardUntil > clock) temp.push('Guarda ' + Math.ceil(p.guardUntil - clock) + ' s');
  return (
    '<div class="stat-summary"><b>Forma e itens</b> ' +
    lasting.join(' · ') +
    '<br><b>Temporários</b> ' +
    (temp.join(' · ') || 'Nenhum') +
    '</div>'
  );
}
function selectPath(i) {
  let card = offer.cards[i],
    rank = unlockAt(card);
  offer.branch = { i, rank, options: forkChoices(card.key, rank) };
  opts = offer.branch.options.map((o) => o[0]);
  let title = info(card.key).name + ' · Nv. ' + (levelOf(card.key) + card.gain);
  panel(
    title,
    '<p>Especialização do nível ' +
      rank +
      ' · Escolha seu caminho.</p><div class="picks">' +
      offer.branch.options
        .map(
          ([id, name, desc], index) =>
            '<button class="pick" onpointerenter="highlight(' +
            index +
            ')" onclick="take(' +
            index +
            ')"><span class="index">' +
            (index + 1) +
            '</span>' +
            slot(card.key) +
            '<span class="desc"><strong>' +
            name +
            '</strong>' +
            desc +
            '<small class="delta">' +
            cardChange(card, id) +
            '</small></span></button>',
        )
        .join('') +
      '</div><p><button onclick="backToCards()">Voltar às cartas</button></p><div class="help">1 ou 2 para escolher · Esc para voltar</div>',
    'offer',
  );
  highlight(0);
}
function backToCards() {
  recordAction('backToCards');
  delete offer.branch;
  renderOffer();
}
function steer(b, dt) {
  let t = b.target;
  if (!t || t.hp <= 0 || b.hit.has(t.uid)) return;
  const delta = angle(b, t) - b.angle;
  b.angle += clamp(Math.atan2(Math.sin(delta), Math.cos(delta)), -dt * 5, dt * 5);
  let v = Math.hypot(b.vx, b.vy);
  b.vx = v * Math.cos(b.angle);
  b.vy = v * Math.sin(b.angle);
}
function splitOnHit(b, e) {
  b.split = false;
  for (let sign of [-1, 1]) {
    shoot(b, b.angle + sign * 0.65, b.k, b.d * 0.45, 248, 4, 1);
    const shard = shots.at(-1);
    shard.hit.add(e.uid);
    shard.len = 0.49;
  }
}
