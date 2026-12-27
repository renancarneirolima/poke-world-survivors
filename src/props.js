// Cada linha é um tipo de recompensa. Pares de pesos no início e aos 15 min.
// Colunas: bola, árvore, mato, selvagem. Um número sozinho tem peso constante.
const supplyOdds = new Map([
  [
    7,
    [
      [8, 3],
      [3, 2],
      [3, 2],
      [5, 3],
    ],
  ],
  [0, [[0, 5], [0, 2], 0, [0, 3]]],
  [5, [3, 1, 0, 2]],
  [8, [3, 0, 3, 2]],
  [16, [2, 0, 1.5, 1]],
  [14, [1.5, 0, 0, 0.5]],
  [15, [[1, 1.5], 1.5, 1, 0]],
  [11, [[2, 3], 0, [2, 3], 1]],
  [4, [[2, 3], 0, [1, 2], 0]],
  [12, [[2, 3], 0, [2, 3], 1]],
  [1, [3, 0, 0, 1]],
  [9, [3, 0, 2, 1]],
  [10, [[0.3, 0.8], 0, 0, 0.5]],
  [13, [0, 10, [3, 2], 0]],
]);
function supplyWeight(kind, source, seconds) {
  const w = supplyOdds.get(kind)[source];
  if (typeof w === 'number') return w;
  const t = clamp(seconds / 900, 0, 1);
  return (1 - t) * w[0] + t * w[1];
}
function chooseSupply(source, seconds = clock, roll = lootRandom()) {
  // A fração de uma única rolagem atravessa os intervalos acumulados.
  let total = 0;
  for (const id of supplyOdds.keys()) total += supplyWeight(id, source, seconds);
  let cursor = total * roll;
  for (const id of supplyOdds.keys()) {
    cursor -= supplyWeight(id, source, seconds);
    if (cursor < 0) return id;
  }
  return 7;
}
const propSize = 160;
let props = [],
  propArea = '',
  damagedProps = new Map();
function resetProps() {
  props = [];
  propArea = '';
  damagedProps.clear();
}
function propSpot(i, j, style) {
  const random = rng(Math.floor(seed(mapSeed + 4242 + i, j - 451) * 4294967296));
  if (random() >= (style === 'archipelago' ? 0.396 : 0.22)) return;
  const type = random();
  const kind = type < 0.4 ? 0 : type < 0.65 ? 1 : 2;
  const x = propSize * i + 24 + Math.floor(random() * 112),
    y = propSize * j + 24 + Math.floor(random() * 112);
  return { key: 'prop/' + i + '/' + j, x, y, kind, r: kind === 0 ? 6 : 8, hp: kind === 1 ? 3 : 1, ready: 0 };
}
function refreshProps() {
  const x = Math.floor(p.x / propSize),
    y = Math.floor(p.y / propSize),
    reach = Math.ceil(Math.hypot(W || 800, H || 506) / (propSize * 2)) + 1,
    area = x + ',' + y + ',' + reach;
  if (propArea === area) return;
  props = [];
  propArea = area;
  const style = mapStyle();
  for (let j = y - reach; j <= y + reach; j++)
    for (let i = x - reach; i <= x + reach; i++) {
      const spot = propSpot(i, j, style);
      if (!spot || spent.has(spot.key) || landmarkSpace(spot.x, spot.y)) continue;
      if (terrainBlocked(spot.x, spot.y, 14) || terrainSurface(spot.x, spot.y) === 'water') continue;
      props.push(damagedProps.get(spot.key) || spot);
    }
}
function strikeProp(o) {
  if (o.hp < 1 || o.ready > clock) return;
  o.ready = clock + 0.2;
  o.hp--;
  burst(o.x, o.y - 6, o.kind === 0 ? 6 : 0, o.hp ? 10 : 21, o.hp ? 4 : 9);
  if (o.hp) damagedProps.set(o.key, o);
  else {
    sfx('break', 80);
    spent.add(o.key);
    journalMission('prop');
    damagedProps.delete(o.key);
    dropSupply(o.x, o.y - 2, chooseSupply(o.kind));
  }
}
// Os objetos não viram alvos e não descontam perfuração do tiro.
function hitProps(x, y, radius) {
  if (typeof oddities !== 'undefined') oddities.contact(x, y, x, y, radius);
  for (const o of props) {
    const r = o.r + radius,
      dx = x - o.x,
      dy = y - o.y;
    if (Math.abs(dx) <= r && dx * dx + dy * dy <= r * r) strikeProp(o);
  }
}
function sliceProps(x, y, endX, endY, radius) {
  if (typeof oddities !== 'undefined') oddities.contact(x, y, endX, endY, radius);
  const dx = endX - x,
    dy = endY - y,
    l2 = dx * dx + dy * dy || 1;
  for (const o of props) {
    const t = clamp(((o.x - x) * dx + (o.y - y) * dy) / l2, 0, 1);
    if ((x + dx * t - o.x) ** 2 + (y + dy * t - o.y) ** 2 <= (o.r + radius) ** 2) strikeProp(o);
  }
}
function updateProps() {
  refreshProps();
  if (!props.length) return;
  for (const f of p.fires || []) hitProps(f.x, f.y, f.r);
  if (p.dash) hitProps(p.x, p.y, 17);
  if (p.jet?.reach) {
    const jet = p.jet,
      dx = jet.reach * Math.cos(jet.a),
      dy = jet.reach * Math.sin(jet.a);
    sliceProps(p.x, p.y, p.x + dx, p.y + dy, 7);
    sliceProps(p.x + dx * 0.55, p.y + dy * 0.55, p.x + dx, p.y + dy, jet.width * 0.8);
  }
  props = props.filter((o) => o.hp);
}
function itemBall(g, x, y) {
  disk(g, x, y, 9, '#191933');
  disk(g, x, y, 7, '#ff4c44');
  rect(g, x - 6, y + 1, 13, 4, '#f8fcff');
  rect(g, x - 4, y + 5, 9, 2, '#aed4ea');
  rect(g, x - 4, y - 5, 3, 2, '#fffbb8');
  rect(g, x - 8, y - 1, 17, 3, '#171933');
  disk(g, x, y, 4, '#191933');
  disk(g, x, y, 2, 'white');
}
const propNames = ['Bola de item', 'Árvore de frutas', 'Mato alto'];
function paintProps(g) {
  for (const o of props) {
    if (!o.hp || Math.abs(o.x - p.x) > W / 2 + 26 || Math.abs(o.y - p.y) > H / 2 + 36) continue;
    const x = o.x + (o.ready > clock ? Math.cos(clock * 61) * 3 : 0),
      y = o.y;
    oval(g, x, y + 5, 12, 4, '#15183966');
    if (o.kind === 0) {
      glow(g, x, y - 3, 21, 6, 0.45);
      itemBall(g, x, y - 3);
    } else if (o.kind === 1) {
      rect(g, x - 4, y - 15, 9, 19, '#452235');
      rect(g, x - 2, y - 10, 4, 13, '#d48445');
      for (const [a, b] of [
        [-7, -12],
        [7, -12],
        [0, -20],
      ]) {
        pixoval(g, x + a, y + b, 10, 10, '#12383a');
        pixoval(g, x + a, y + b - 1, 8, 8, '#35934b');
        pixoval(g, x + a - 2, y + b - 4, 5, 4, '#8bd34e');
      }
      for (const d of [0, -8, 8].slice(0, o.hp)) {
        const h = d === 0 ? -19 : -10;
        disk(g, x + d, y + h, 5, '#212042');
        disk(g, x + d, y + h, 4, '#5777ef');
        rect(g, x + d - 2, y + h - 2, 3, 2, '#bff7ff');
      }
    } else {
      for (let i = -2; i <= 2; i++) {
        let h = 15 - (i % 2) * 4;
        for (let t = 0; t < h; t += 3) {
          const a = x + 4 * i + Math.round((i * t) / 6);
          rect(g, a - 3, y + 1 - t, 7, 5, '#17423d');
          rect(g, a - 1, y + 1 - t, 4, 4, t > h - 6 ? '#c1e644' : t > 6 ? '#72ca31' : '#309b49');
        }
      }
    }
    stamp(g, 'star', 6, x + 9, y - (o.kind === 1 ? 28 : 14), 7 + 3 * Math.sin(4 * clock + x));
    if (dist(o, p) < 76) {
      const progress = o.kind === 1 && o.hp < 3 ? 1 - o.hp / 3 : null;
      siteCaption(g, o, propNames[o.kind], o.kind === 1 ? 53 : 31, '#fff1b0', progress);
    }
  }
}
