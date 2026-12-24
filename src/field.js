// Pontos fixos por partida. Os objetos coletados não voltam ao recarregar o terreno.
const supplies = [
  ['Super Potion', 'heart', 4, '+35 PV'],
  ['X Attack', 'star', 1, '+35% de dano por 15 s'],
  ['Lucky Egg', 'seed', 6, 'Experiência em dobro por 12 s'],
  ['Max Ether', 'drop', 5, 'Especial recarregado'],
  ['Repel', 'wing', 2, 'Afasta os selvagens por 6 s'],
  ['Rare Candy', 'gem', 3, '+1 nível'],
  ['Poké Ball', 'orb', 4, 'Carta de recompensa'],
];
let spent = new Set(),
  fieldPoints = [],
  fieldArea = '',
  fieldDrops = [],
  siteCache = new Map();
function resetField() {
  spent.clear();
  siteCache.clear();
  fieldArea = '';
  fieldDrops = [];
  p.buffs = {};
  visit = null;
  defense = null;
  waypoint = null;
  refreshField();
}
function district(i, j) {
  const id = i + ',' + j;
  if (siteCache.has(id)) return siteCache.get(id);
  const sample = rng(Math.floor(seed(mapSeed + i * 4187, j * 719 - 97) * 1e7));
  const X = i * 900,
    Y = j * 800,
    start = i === 0 && j === 0;
  let points = [];
  // Três faixas mantêm os tesouros afastados uns dos outros e das casas.
  for (let n = 0; n < 3; n++) {
    const x = X + [-282, 64, 309][n] + Math.round(sample() * 118 - 59);
    const y = Y + [54, 259, -307][n] + Math.round(sample() * 106 - 53);
    let roll = sample(),
      kind = roll < 0.07 ? 5 : roll < 0.17 ? 6 : Math.floor(sample() * 5);
    points.push({
      key: id + '/' + n,
      x: start && n === 0 ? -176 : x,
      y: start && n === 0 ? 86 : y,
      kind: start && n === 0 ? 1 : kind,
    });
  }
  points.push({
    key: id + '/cabin',
    kind: -1,
    x: start ? 197 : X + Math.round(sample() * 368 - 184),
    y: start ? -18 : Y + Math.round(sample() * 160 - 100),
    clinic: !start && (i + j) % 2 !== 0,
  });
  if (start || biomeAt(X + 291, Y + 185).id === 1 || seed(i + 94, j - 42) < 0.12)
    points.push({ key: id + '/beacon', kind: -2, x: X + 291, y: Y + 185 });
  if (siteCache.size > 75) siteCache.delete(siteCache.keys().next().value);
  siteCache.set(id, points);
  return points;
}
function refreshField() {
  const i = Math.round(p.x / 900),
    j = Math.round(p.y / 800);
  let tag = i + ',' + j;
  if (fieldArea === tag) return;
  fieldArea = tag;
  fieldPoints = [];
  for (let y = j - 2; y <= j + 2; y++) for (let x = i - 2; x <= i + 2; x++) fieldPoints.push(...district(x, y));
}
function landmarkSpace(x, y) {
  const points = district(Math.round(x / 900), Math.round(y / 800));
  return points.some((o) =>
    o.kind === -2
      ? Math.abs(o.x - x) < 96 && y > o.y - 158 && y < o.y + 97
      : o.kind === -1
        ? Math.abs(o.x - x) < 105 && y > o.y - 134 && y < o.y + 103
        : Math.abs(o.x - x) < 43 && Math.abs(o.y - y) < 62,
  );
}
function grantPrize(title) {
  p.prizes++;
  (p.prizeTitles ??= []).push(title);
}
function gift(kind) {
  let duration = [0, 15, 12, 0, 6][kind] || 0;
  if (duration) p.buffs[kind] = clock + duration;
  if (kind === 0) heal(35);
  if (kind === 3) p.ult = 0;
  if (kind === 4) shots = shots.filter((b) => !b.bad || dist(p, b) > 176);
  if (kind === 5) p.xp += needXP();
  if (kind === 6) grantPrize('Poké Ball · Escolha uma carta');
  say(supplies[kind][0] + ' · ' + supplies[kind][3], 1.7);
  burst(p.x, p.y, supplies[kind][2], 37, 12);
}
function eliteDrop(e) {
  fieldDrops.push({ x: e.x, y: e.y, kind: pickRandom([0, 1, 2, 3, 4, 6]), expires: clock + 60 });
}
function checkSupply(o) {
  if (Math.abs(o.x - p.x) > 23 || dist(o, p) > 22 || p.dash) return false;
  if ((o.kind === 0 && p.hp >= p.max) || (o.kind === 3 && p.ult <= 0)) return false;
  gift(o.kind);
  return true;
}
function updateField(dt) {
  refreshField();
  visitCabin(dt);
  chargeBeacon(dt);
  for (let o of fieldPoints)
    if (o.kind >= 0 && Math.abs(o.x - p.x) < 24 && !spent.has(o.key) && checkSupply(o)) spent.add(o.key);
  checkPin();
  fieldDrops = fieldDrops.filter((o) => o.expires > clock && !checkSupply(o));
}
function drawSupply(g, o) {
  let { x, y, kind } = o;
  let [name, symbol, k] = supplies[kind];
  oval(g, x, y + 7, 11, 4, '#191d4659');
  y -= 6 + Math.sin(clock * 3 + x) * 2.7;
  glow(g, x, y, 24, k, 0.65);
  disk(g, x, y, 12, '#191d45');
  disk(g, x, y, 10, '#fff1ac');
  disk(g, x, y, 9, '#272344');
  if (kind === 6) {
    disk(g, x, y, 8, '#ff4d48');
    rect(g, x - 6, y + 2, 13, 4, '#fff');
    rect(g, x - 7, y - 1, 15, 3, '#171933');
    disk(g, x, y, 4, '#191933');
    disk(g, x, y, 2, 'white');
  } else stamp(g, symbol, k, x, y, 17);
  stamp(g, 'star', 6, x + 10, y - 8, 6 + 3 * Math.sin(clock * 7));
  if (dist(p, o) < 104) label(g, name, x, y - 19, '#fff1af', 15, 2);
}
function paintField(g) {
  const visible = (o) => Math.abs(o.x - p.x) < W / 2 + 70 && Math.abs(o.y - p.y) < H / 2 + 110;
  for (let o of fieldPoints) if (o.kind >= 0 && visible(o) && !spent.has(o.key)) drawSupply(g, o);
  for (let o of fieldDrops) if (visible(o)) drawSupply(g, o);
  if (p.buffs[4] > clock) {
    g.lineWidth = 2;
    g.strokeStyle = '#71efffa1';
    g.beginPath();
    g.arc(p.x, p.y, 132 + 4 * Math.sin(clock * 5), 0, TAU);
    g.stroke();
  }
}
function buffHud(g) {
  let y = H - 81;
  for (let kind of [1, 2, 4]) {
    if (!(p.buffs[kind] > clock)) continue;
    let [name, symbol, k] = supplies[kind];
    hudBox(g, 10, y - 9, 106, 18, 4);
    stamp(g, symbol, k, 21, y, 15);
    label(g, name, 32, y, 'white', 14, 1, 'left');
    label(g, Math.ceil(p.buffs[kind] - clock) + 's', 111, y, '#ffe068', 13, 1, 'right');
    y -= 23;
  }
}
