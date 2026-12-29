// Color ramps from shadow to sunlight. Each biome has its own canopy, ground, trail and accent.
const biomes = [
  [
    'Bosque da Geada',
    '93b3db a1bfe2 a9c9ea bad7f0 d4e9fa',
    '152945 19425b 226283 338d99 78c7c6',
    'ac9697 c4abaa',
    '#dffaff',
  ],
  [
    'Praia de Coral',
    'd2a16c e4b479 efc98c f4d998 fce9b2',
    '24395d 246763 31a171 6ac26b abda76',
    'bf9257 dbab6e',
    '#74ebfd',
  ],
  [
    'Vale do Trovão',
    '619653 84b963 a1c55e b7d374 cfe78e',
    '25384b 226054 428757 79b34a b6d251',
    'c29269 eeb56c',
    '#ffed6c',
  ],
  [
    'Jardim de Jade',
    '34846c 46a572 60bc71 82d47b a3e57c',
    '20334d 21565b 187764 32a35a 83c95b',
    'bc8659 d6a56e',
    '#60ffab',
  ],
  [
    'Pântano Violeta',
    '4f537c 64577b 72658e 81799f 9d96bd',
    '272440 36325a 534787 7357ad bc7cdb',
    '655068 977582',
    '#f6aaff',
  ],
  [
    'Pico da Lua',
    '7586bc 939ed5 aebce7 c0ccf8 e1edff',
    '272e60 33497a 406089 5595b6 a0dcef',
    '8581a3 a7a6ba',
    '#92e3ff',
  ],
  [
    'Caldeira Solar',
    '653848 774751 865055 985657 b96651',
    '34243d 5c3447 9a3e37 d36037 f5a341',
    '563244 633942',
    '#ff8642',
  ],
  [
    'Templo da Terra',
    '79945d a0a85e b6bc6e cccc79 e1d995',
    '293646 50543f 818742 bbb548 edca58',
    'ab7359 d39a60',
    '#ffda61',
  ],
].map(([name, g, b, p, a], id) => ({ name, g: ramp(g), b: ramp(b), p: ramp(p), a, id }));
function ramp(s) {
  return s.split(' ').map((n) => '#' + n);
}
function seed(x, y = 0) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rng(i) {
  return () => seed(++i, 993);
}
function cv(w, h = w) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function rect(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
}
function oval(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, TAU);
  g.fill();
}
function disk(g, x, y, r, c) {
  oval(g, x, y, r, r, c);
}
function pixoval(g, x, y, w, h, c) {
  for (let a = -h; a <= h; a += 2) {
    let dx = Math.round(w * Math.sqrt(1 - (a * a) / ((h + 1) * (h + 1))));
    rect(g, x - dx, y + a, dx * 2, 2, c);
  }
}
function tree(g, x, y, m, z = 1, v = 0) {
  let r = rng(321 + v * 238),
    b = m.b,
    ice = m.id === 0 || m.id === 5;
  g.save();
  g.translate(x | 0, y | 0);
  g.scale(z, z);
  const box = (x, y, w, h, c) => rect(g, x, y, w, h, c);
  pixoval(g, 4, 0, 23, 6, '#18243a30');
  pixoval(g, 0, -1, 14, 4, '#1514395c');
  box(-5, -23, 10, 24, '#251e37');
  box(-3, -20, 6, 19, '#784443');
  box(-3, -14, 2, 12, '#bb7c57');
  if (m.id === 1) {
    for (let j = 0; j < 6; j++) {
      box(-4, -10 - j * 7, 8, 7, '#6f463a');
      box(-3, -10 - j * 7, 6, 5, '#bf8152');
      box(-3, -10 - j * 7, 2, 4, '#f6b55c');
    }
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 14; j++) {
        let d = i * 2.4,
          x = Math.cos(d) * 2.45 * j,
          y = -46 + Math.sin(d) * 1.35 * j + (0.22 * j - 3) * j;
        box(x - 4, y, 8, 8, b[0]);
        box(x - 3, y, 7, 6, b[(i % 3) + 1]);
        box(x - 3, y, 6, 2, b[4]);
      }
  } else if (ice || m.id === 2) {
    for (let i = 0; i < 4; i++) {
      let h = -19 - i * 13,
        w = 24 - i * 4;
      for (let u = 0; u < w; u += 2)
        for (let sign of [-1, 1]) {
          let x = sign * u - 1,
            y = h + Math.floor(u * 0.43 + Math.sin(u * 0.53) * 1.8 + r() * 1.6),
            len = 5 + Math.floor(r() * 6);
          box(x, y - len, 2, len + 4, b[0]);
          box(x, y - len, 2, len + 1, b[1]);
          box(x, y - len, 2, len * 0.7, b[r() > 0.52 ? 2 : 3]);
        }
      for (let j = 0; j < 9; j++) {
        let a = w - Math.round((w * j) / 9),
          y = h - j * 2;
        box(-a - 1, y, 2 * a + 2, 3, b[0]);
        box(-a + 1, y, 2 * a - 2, 3, b[j < 4 ? 2 : 3]);
        for (let u = -a + 1; u < a; u += 3) if (r() > 0.63) box(u, y, 3, 2, b[u > 0 ? 1 : 3]);
      }
      for (let j = 0; j < 3; j++) {
        let x = (j - 1) * w * 0.57,
          y = h + (j === 1 ? -9 : -4);
        pixoval(g, x, y + 1, (w * 0.36) | 0, 4, ice ? '#6592b7' : b[2]);
        pixoval(g, x - 1, y - 2, (w * 0.36) | 0, 4, ice ? '#acd5ec' : b[3]);
        pixoval(g, x - 2, y - 3, (w * 0.31) | 0, 3, ice ? '#e2f6ff' : b[4]);
        if (ice) box(x - 3, y + 1, 3, 4, '#d6f1ff');
      }
    }
  } else {
    for (let j = 0; j < 15; j++) {
      let x = (r() - 0.5) * (j > 10 ? 28 : 44),
        y = -17 - j * 2.5,
        w = 9 + ((r() * 8) | 0);
      pixoval(g, x, y, w + 2, 11, b[0]);
      pixoval(g, x, y - 1, w, 10, b[1]);
      pixoval(g, x - 1, y - 4, w - 1, 9, b[2]);
      pixoval(g, x - 4, y - 8, w - 5, 6, b[3]);
      for (let l = 0; l < 6; l++) box(x - r() * 9, y - r() * 6 - 7, 4, 2, b[4]);
    }
  }
  g.restore();
}
function rock(g, x, y, m, scale) {
  g.save();
  g.translate(x | 0, y | 0);
  g.scale(scale, scale);
  pixoval(g, 2, 0, 14, 4, '#17183844');
  pixoval(g, 0, -6, 12, 9, '#2a3146');
  pixoval(g, 0, -7, 10, 8, '#51637a');
  pixoval(g, -2, -10, 8, 5, '#869bb1');
  pixoval(g, -3, -12, 7, 3, [0, 5].includes(m.id) ? '#e4f8ff' : '#b4beb9');
  rect(g, 3, -8, 3, 3, '#455168');
  rect(g, 5, -10, 2, 2, '#455168');
  g.restore();
}
function ruin(g, x, y, m) {
  let p = ['#343555', '#5b6586', '#808ea7', '#b5becf', '#e1e5eb'];
  pixoval(g, x + 6, y, 19, 6, '#26203d42');
  for (let [w, t, h] of [
    [15, 0, 10],
    [12, -8, 7],
    [9, -14, 43],
    [13, -53, 6],
    [16, -57, 7],
  ]) {
    rect(g, x - w, y + t - h, 2 * w, h + 2, p[0]);
    rect(g, x - w + 2, y + t - h, 2 * w - 4, h, p[2]);
    rect(g, x + w - 6, y + t - h, 4, h, p[1]);
    rect(g, x - w + 3, y + t - h, 3, h, p[3]);
    rect(g, x - w + 1, y + t - h, 2 * w - 2, 2, p[3]);
  }
  for (let i = 0; i < 3; i++) rect(g, x + i * 4 - 5, y - 52, 2, 36, p[1]);
  pixoval(g, x, y - 64, 16, 5, p[0]);
  pixoval(g, x, y - 65, 15, 4, [0, 5].includes(m.id) ? '#dbf4ff' : p[3]);
  rect(g, x - 3, y - 39, 7, 10, p[0]);
  rect(g, x - 2, y - 37, 5, 6, m.a);
}
// O mundo é reconstruído pela semente. As células de geometria também são
// consultadas por IA e minimapa, sem precisar desenhar ou alocar canvas.
const chunks = new Map(),
  landCells = new Map(),
  TILE = 288;
const zoneIds = [
  [1, 2, 3],
  [4, 5, 7],
  [0, 6, 7],
  [0, 1, 2, 3, 4, 5, 6, 7],
];
let terrainSeed,
  zoneX,
  zoneY,
  adjacentZones = [];
function useSeed() {
  if (terrainSeed === mapSeed) return;
  terrainSeed = mapSeed;
  chunks.clear();
  landCells.clear();
  zoneX = zoneY = null;
}
function lattice(x, y, salt) {
  const a = Math.floor(x),
    b = Math.floor(y);
  const dx = x - a,
    dy = y - b,
    u = dx * dx * (3 - 2 * dx),
    v = dy * dy * (3 - 2 * dy);
  const left = a + salt,
    right = left + 1;
  return (
    (seed(left, b) * (1 - u) + seed(right, b) * u) * (1 - v) +
    (seed(left, b + 1) * (1 - u) + seed(right, b + 1) * u) * v -
    0.5
  );
}
function regionPoint(i, j) {
  if (!i && !j) {
    const id = Math.floor(seed(mapSeed, 48317) * biomes.length);
    return { x: 0, y: 0, bias: 2 * 1100 * 380, id };
  }
  const k = mapSeed + i;
  const x = (i + 0.6 * (seed(k, j + 71) - 0.5)) * 1100;
  const y = (j + 0.6 * (seed(k, j - 27) - 0.5)) * 1100;
  const radius = Math.hypot(x, y) / (0.9 + 0.2 * seed(k, j + 83));
  const pool = zoneIds[radius < 2400 ? 0 : radius < 4400 ? 1 : radius < 7200 ? 2 : 3];
  return { x, y, bias: 0, id: pool[Math.floor(seed(k, j + 214) * pool.length)] };
}
function biomeAt(x, y, previous, blend = false) {
  useSeed();
  const t = Math.min(1, (x * x + y * y) / 810000);
  const a =
    x +
    t * (540 * lattice(x / 760, y / 760, terrainSeed + 811) + 48 * lattice(x / 120, y / 120, terrainSeed - 313));
  const b =
    y +
    t * (540 * lattice(x / 760, y / 760, terrainSeed - 611) + 48 * lattice(x / 120, y / 120, terrainSeed + 525));
  const i = Math.round(a / 1100),
    j = Math.round(b / 1100);
  if (i !== zoneX || j !== zoneY) {
    zoneX = i;
    zoneY = j;
    let n = 0;
    for (let yy = j - 1; yy <= j + 1; yy++)
      for (let xx = i - 1; xx <= i + 1; xx++) adjacentZones[n++] = regionPoint(xx, yy);
  }
  let best = Infinity,
    next = Infinity,
    id = 0,
    other = 0;
  for (const site of adjacentZones) {
    const d = (a - site.x) ** 2 + (b - site.y) ** 2 - site.bias - (site.id === previous?.id ? 20 * 2200 : 0);
    if (d < best) {
      if (blend && id !== site.id) {
        next = best;
        other = id;
      }
      best = d;
      id = site.id;
    } else if (blend && id !== site.id && d < next) {
      next = d;
      other = site.id;
    }
  }
  // Pontilhado na faixa de 36 px. A troca de habitat usa só a região dominante.
  if (blend && next - best < 36 * 2200 && seed(x, y) * 2 < 1 - (next - best) / (36 * 2200)) return biomes[other];
  return biomes[id];
}
// O entroncamento fica diante da casa inicial. O primeiro braço também
// passa pela entrada da enfermaria. Os demais seguem em direções sorteadas.
let roadPlan;
function roadsForSeed() {
  if (roadPlan && roadPlan.seed === mapSeed) return roadPlan;
  const house = district(0, 0).find(o => o.tutorial);
  const clinic = [[1, 0], [0, 1], [-1, 0], [0, -1]]
    .flatMap(([i, j]) => district(i, j)).find(o => o.clinic);
  const random = rng(Math.floor(seed(mapSeed, 27563) * 4294967296));
  const x = house.x, y = house.y + 38;
  const dx = clinic.x - house.x, dy = clinic.y - house.y;
  const distance = Math.hypot(dx, dy), start = Math.atan2(dy, dx);
  const count = random() < 0.4 ? 3 : 4;
  const arms = [];
  for (let i = 0; i < count; i++) {
    const angle = start + (i * TAU) / count + (i ? (random() - 0.5) * 0.52 : 0);
    const stop = i ? -1 : Math.max(2, Math.round(distance / 340));
    const span = i ? 280 + random() * 170 : distance / stop;
    arms.push({
      cos: Math.cos(angle), sin: Math.sin(angle), span, stop,
      sway: span * (0.22 + random() * 0.1), salt: Math.floor(random() * 4294967296),
    });
  }
  roadPlan = { seed: mapSeed, x, y, arms };
  return roadPlan;
}
// Os nós dependem do índice no mundo, sem consumir os sorteios do combate.
// A interpolação tem inclinação zero nas emendas, inclusive entre blocos.
function roadOffset(arm, index) {
  if (index === 0 || index === arm.stop) return 0;
  const v = seed(arm.salt, index) * 2 - 1;
  return arm.sway * (0.68 * v + (v < 0 ? -0.32 : 0.32));
}
function roadBend(arm, along) {
  const u = along / arm.span, index = Math.floor(u), t = u - index;
  const a = roadOffset(arm, index), b = roadOffset(arm, index + 1);
  return a + (b - a) * t * t * (3 - 2 * t);
}
function pathAt(x, y, limit = Infinity) {
  const plan = roadsForSeed();
  const dx = x - plan.x, dy = y - plan.y;
  let best = Math.min(limit, Math.sqrt(dx * dx + dy * dy));
  for (const arm of plan.arms) {
    const along = dx * arm.cos + dy * arm.sin;
    if (along <= 0) continue;
    const side = dy * arm.cos - dx * arm.sin;
    if (Math.abs(side) - arm.sway >= best) continue;
    best = Math.min(best, Math.abs(side - roadBend(arm, along)));
  }
  return best;
}
// Com deslocamento de até 0,32 do intervalo, a inclinação máxima é 0,96.
// A folga cobre a projeção do raio mesmo nas curvas mais acentuadas.
function nearRoad(x, y, radius) {
  const clearance = 34 + 1.4 * radius;
  return pathAt(x, y, clearance) < clearance;
}
// A primeira tabela determina o grupo principal. A segunda controla as peças
// isoladas, na ordem arbusto, pedra e árvore. Os pesos não são percentuais.
const landRules = {
  route: [{ open: 29, stone: 15, tree: 18, bush: 12, log: 7, cliff: 11, ruin: 4 }, 3, [5, 3, 3]],
  plains: [{ open: 64, bush: 14, log: 6, stone: 5, tree: 6, cliff: 3, ruin: 2 }, 1, [6, 2, 2]],
  archipelago: [{ open: 80, tree: 9, stone: 6, bush: 4, ruin: 2 }, 2, [3, 3, 4]],
  canyon: [{ ridge: 56, cliff: 12, stone: 12, open: 13, log: 3, ruin: 4 }, 2, [2, 6, 1]],
  forest: [{ thicket: 46, tree: 28, bush: 10, log: 7, open: 7, stone: 2 }, 4, [4, 1, 6]],
  ruins: [{ columns: 56, open: 11, stone: 11, ruin: 7, bush: 8, tree: 6, cliff: 3 }, 3, [3, 5, 2]],
};
function mapStyle() {
  const draw = seed(mapSeed, 7329) * 13;
  return draw < 3
    ? 'route'
    : draw < 5
      ? 'plains'
      : draw < 7
        ? 'archipelago'
        : draw < 9
          ? 'canyon'
          : draw < 11
            ? 'forest'
            : 'ruins';
}
const landFeet = {
  stone: [13, 6, 3],
  tree: [7, 4, 1],
  bush: [10, 4, 2],
  log: [19, 5, 2],
  ruin: [15, 7, 1],
  column: [13, 6, 1],
  cliff: [33, 17, 8],
};
// Uma tentativa em 32 células, antes de reservar caminhos, construções e
// margens. O sorteio é local e independe da ordem de exploração.
const lakeRate = 1 / 32;
function lakeRoll(i, j) {
  return seed(mapSeed + i * 7919, j * 3119 + 21487);
}
function chooseLake(i, j) {
  const roll = lakeRoll(i, j);
  if (roll >= lakeRate) return null;
  // Se dois blocos vizinhos forem sorteados, apenas o menor valor vence.
  for (let v = j - 1; v <= j + 1; v++)
    for (let u = i - 1; u <= i + 1; u++)
      if (lakeRoll(u, v) < roll) return null;
  const random = rng(Math.floor(seed(mapSeed + i * 1759, j * 9277 - 112) * 4294967296));
  // Os grandes perdem mais posições para edifícios e estradas. Com essa
  // compensação, cerca de um terço dos lagos gerados é grande.
  const big = random() < 0.385;
  const size = Math.floor(big ? 109 + random() * 10 : 55 + random() * 14);
  const x = (i + 0.5) * TILE, cy = (j + 0.5) * TILE;
  const margin = size + 10;
  if (Math.hypot(x, cy) < 490 || nearRoad(x, cy, size + 15)) return null;
  for (let v = Math.round((cy - margin) / districtSize); v <= Math.round((cy + margin) / districtSize); v++)
    for (let u = Math.round((x - margin) / districtSize); u <= Math.round((x + margin) / districtSize); u++)
      if (district(u,v).some(o => Math.abs(x - o.x) < margin + 116 && Math.abs(cy - o.y) < margin + 160))
        return null;
  const m = biomeAt(x, cy);
  return {
    x, cy, size, big, shape: lakeShapes[Math.floor(random() * lakeShapes.length)], angle: random() * TAU,
    surface: m.id === 0 || m.id === 5 ? 'ice' : 'water',
  };
}
const lakeShapes = [
  [[-0.61,-0.33,0.24],[-0.52,0.05,0.32],[-0.25,0.37,0.35],[0.17,0.38,0.44],[0.51,0.04,0.34],[0.62,-0.28,0.2]], // meia-lua
  [[-0.5,0.22,0.39],[-0.17,0.31,0.31],[0.08,-0.02,0.31],[0.34,-0.27,0.49]], // dois braços
  [[-0.4,-0.43,0.38],[-0.32,0,0.42],[-0.22,0.4,0.46],[0.23,0.35,0.34],[0.55,0.26,0.29]], // cotovelo
  [[-0.47,-0.25,0.39],[0.02,-0.12,0.49],[0.49,-0.34,0.35],[0.17,0.25,0.38],[0.02,0.59,0.31]], // três pontas
  [[-0.59,0.3,0.26],[-0.53,-0.08,0.33],[-0.32,-0.42,0.35],[0.03,-0.17,0.29],[0.13,0.22,0.27],[0.42,0.4,0.36],[0.65,0.08,0.24]], // sinuoso
];
// Uma única grade de profundidade serve ao desenho, à física e ao minimapa.
// As bordas seguem a união suavizada de lobos, com pequenas ondulações por semente.
const lakeStep = 3, lakeWidth = TILE / lakeStep;
function lakeMask(lake) {
  if (lake.mask) return lake.mask;
  const { angle, shape, size } = lake;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const lobes = shape.map(([x,y,r]) => [(x*cos-y*sin)*size, (x*sin+y*cos)*size, r*size]);
  const data = lake.mask = new Int8Array(lakeWidth * lakeWidth).fill(-127);
  const edge = Math.floor((TILE / 2 - size - 12) / lakeStep);
  const smooth = size * 0.22;
  for (let row = edge; row < lakeWidth - edge; row++) {
    const y = (row + 0.5) * lakeStep - TILE / 2;
    for (let col = edge; col < lakeWidth - edge; col++) {
      const x = (col + 0.5) * lakeStep - TILE / 2;
      let d = -TILE;
      for (const [u,v,r] of lobes) {
        const depth = r - Math.sqrt((x-u)**2 + (y-v)**2);
        const blend = Math.max(0, smooth - Math.abs(depth - d));
        d = Math.max(d, depth) + blend * blend / (4 * smooth);
      }
      d += 2.2 * Math.sin(x*0.16+y*0.09+angle) + 1.6 * Math.cos(y*0.21-x*0.08);
      data[row * lakeWidth + col] = Math.max(-127, Math.floor(d));
    }
  }
  return data;
}
function lakeDepth(lake, x, y) {
  const i = Math.floor((x - lake.x + TILE/2) / lakeStep);
  const j = Math.floor((y - lake.cy + TILE/2) / lakeStep);
  if (i < 0 || i >= lakeWidth || j < 0 || j >= lakeWidth) return -127;
  return lakeMask(lake)[j * lakeWidth + i];
}

// O mapa é ilimitado. Para as coordenadas usuais, evite alocar uma string
// em cada consulta de colisão. Fora dessa faixa, preserve as coordenadas inteiras.
function cellKey(i, j) {
  return Math.abs(i) < 32768 && Math.abs(j) < 32768 ? j * 65536 + i : i + '_' + j;
}
function landCell(i, j) {
  useSeed();
  const key = cellKey(i, j);
  let cached = landCells.get(key);
  if (cached) return cached;
  const stuff = [],
    X = i * TILE,
    Y = j * TILE,
    cell = { stuff, lake: null };
  if (landCells.size >= 240) landCells.delete(landCells.keys().next().value);
  landCells.set(key, cell);
  if (Math.hypot(clamp(0, X, X + TILE), clamp(0, Y, Y + TILE)) < 320) return cell;
  cell.lake = chooseLake(i, j);
  if (cell.lake) return cell;
  const [weights, max, scatter] = landRules[mapStyle()];
  const random = rng(Math.floor(seed(mapSeed + i, j + 149) * 1e8));
  const pick = (a, b) => a + Math.floor(random() * (b - a + 1));
  let roll = random() * Object.values(weights).reduce((a, b) => a + b, 0);
  const kind = Object.keys(weights).find((k) => (roll -= weights[k]) < 0);
  const addPiece = (type, x, y, isScatter = false) => {
    const s = type === 'cliff' ? 1 : 0.85 + 0.3 * random();
    const [w, h, b] = landFeet[type];
    const rx = w * s,
      ry = h * s,
      cy = y - b * s;
    if (
      x - rx < X + 22 ||
      x + rx > X + TILE - 22 ||
      cy - ry < Y + 22 ||
      cy + ry > Y + TILE - 22 ||
      landmarkSpace(x, y) ||
      nearRoad(x, cy, Math.max(rx, ry))
    )
      return;
    if (isScatter && stuff.some((o) => (o.x - x) ** 2 + (o.y - y) ** 2 < 1600 || containsFoot(o, x, y, 22)))
      return;
    stuff.push({ type, x, y, cy, rx, ry, s, m: biomeAt(x, y), v: pick(0, 4) });
  };
  const x = X + pick(90, 198),
    y = Y + pick(82, 206);
  if (kind === 'ridge' || kind === 'cliff') {
    const vertical = random() < 0.5,
      span = kind === 'ridge' ? 2 : 1;
    for (let n = -span; n <= span; n++) {
      const dx = vertical ? pick(-5, 5) : n * 43,
        dy = vertical ? n * 31 : pick(-5, 5);
      addPiece('cliff', X + 144 + dx, Y + 144 + dy);
    }
  } else if (kind === 'columns' || kind === 'thicket') {
    const grove = kind === 'thicket',
      gap = pick(-2, 2);
    for (let n = -2; n <= 2; n++)
      for (const side of [-1, 1]) {
        if (n === gap && side === 1) continue;
        const bx = X + 144 + n * 44,
          by = Y + 144 + side * 46;
        addPiece(grove ? 'tree' : 'column', bx, by + pick(-5, 5));
        if (grove && random() < 0.5) addPiece('bush', bx + 17, by + 10);
      }
  } else if (kind !== 'open') {
    addPiece(kind, x, y);
    if (kind !== 'ruin') {
      const count = kind === 'log' ? 1 : kind === 'tree' ? pick(2, 4) : kind === 'bush' ? pick(1, 4) : pick(1, 2);
      const start = random() * TAU;
      for (let n = 0; n < count; n++) {
        const angle = start + (TAU * n) / count;
        addPiece(
          kind === 'log' ? 'stone' : kind,
          x + Math.round(36 * Math.cos(angle)),
          y + Math.round(28 * Math.sin(angle)),
        );
      }
    }
  }
  const count = Math.floor(random() * (max + 1)),
    [bush, stone, tree] = scatter;
  for (let n = 0; n < count; n++) {
    const w = random() * (bush + stone + tree);
    addPiece(w < bush ? 'bush' : w < bush + stone ? 'stone' : 'tree', X + pick(38, 250), Y + pick(38, 250), true);
  }
  return cell;
}
function terrainCell(x, y) {
  return landCell(Math.floor(x / TILE), Math.floor(y / TILE));
}
function containsFoot(o, x, y, r) {
  return ((x - o.x) / (o.rx + r)) ** 2 + ((y - o.cy) / (o.ry + r)) ** 2 < 1;
}
function terrainSurface(x, y) {
  if (rifts.active) return 'land';
  const { lake } = terrainCell(x, y);
  return lake && lakeDepth(lake, x, y) >= 0 ? lake.surface : 'land';
}
function terrainBlocked(x, y, r = 0) {
  if (rifts.active) return false;
  for (const o of terrainCell(x, y).stuff) if (containsFoot(o, x, y, r)) return true;
  return false;
}
function terrainRadar(x, y) {
  const m = biomeAt(x, y),
    surface = terrainSurface(x, y);
  if (surface === 'water') return '#3897cf';
  if (surface === 'ice') return '#acf1ff';
  if (terrainBlocked(x, y, 15)) return m.b[1];
  return pathAt(x, y, 33) < 33 ? m.p[1] : m.g[seed(Math.floor(x / 113), Math.floor(y / 117)) < 0.54 ? 1 : 0];
}

// A colisão usa a base, não a copa. Um tipo Fantasma atravessa peças pequenas.
function terrainType(o, k) {
  if (o.types) return o.types.includes(k);
  if (o === p)
    return (
      (k === 2 && starter % 3 === 2) ||
      (k === 5 && (o.id === 6 || o.id === 722 || o.id === 723)) ||
      (k === 7 && (o.id === 724 || o.id === 911))
    );
  if (k === 5) return [16, 41, 177, 187, 278].includes(o.id);
  if (k === 7) return [92, 200, 355].includes(o.id);
  if (k === 2) return [54, 72, 86, 90, 98, 116, 120, 170, 278, 363].includes(o.id);
  return false;
}
function floatsOver(o) {
  return o.big || terrainType(o, 5) || terrainType(o, 7);
}
function foeSpeed(e) {
  const slow = afflictionSpeed(e);
  return e.s * wildTerrainPace(e) * slow * (e.flash > 0 ? 0.35 : 1);
}
function wildTerrainPace(e) {
  if (floatsOver(e) || terrainType(e, 2)) return 1;
  return terrainSurface(e.x, e.y) === 'water' ? 0.62 : 1;
}
function pushOffLand(o, r, phase, slide) {
  const pieces = terrainCell(o.x, o.y).stuff;
  for (let pass = 0; pass < 3; pass++) {
    let touched = false;
    for (const w of pieces) {
      if (phase && w.type !== 'cliff' && w.type !== 'ruin') continue;
      const dx = o.x - w.x,
        dy = o.y - w.cy,
        rx = w.rx + r,
        ry = w.ry + r;
      if (Math.abs(dx) >= rx || Math.abs(dy) >= ry) continue;
      const distance = (dx / rx) ** 2 + (dy / ry) ** 2;
      if (distance >= 1) continue;
      const scale = distance ? 1.00001 / Math.sqrt(distance) : 0;
      o.x = w.x + dx * scale;
      o.y = w.cy + (distance ? dy * scale : ry);
      // Desvio tangencial no primeiro toque para não prender a horda numa quina.
      if (slide && pass === 0) {
        const a = Math.atan2((o.y - w.cy) / (ry * ry), (o.x - w.x) / (rx * rx));
        const tx = -Math.sin(a),
          ty = Math.cos(a);
        const toward = (p.x - o.x) * tx + (p.y - o.y) * ty;
        const dir = toward === 0 ? (o.uid % 2 ? -1 : 1) : Math.sign(toward);
        o.x += dir * tx * slide;
        o.y += dir * ty * slide;
      }
      touched = true;
    }
    if (!touched) return;
  }
  // Saltos e recuos podem acabar bem no meio de um grupo sobreposto.
  if (!phase && terrainBlocked(o.x, o.y, r)) {
    for (let reach = 6; reach <= 162; reach += 6)
      for (let i = 0; i < 16; i++) {
        const angle = (i * TAU) / 16,
          x = o.x + Math.cos(angle) * reach,
          y = o.y + Math.sin(angle) * reach;
        if (!terrainBlocked(x, y, r)) {
          o.x = x;
          o.y = y;
          return;
        }
      }
  }
}
function wildFoot(o) {
  return Math.min(20, (o.r ?? 10) * 0.8);
}
function settleTerrain(o, dt = 0) {
  if (rifts.active) return rifts.bound(o);
  if (o === p) pushOffLand(o, 8, terrainType(o, 7), 0);
  else if (floatsOver(o)) return;
  else pushOffLand(o, wildFoot(o), false, dt * (o.s || 0) * 0.5);
  if (typeof collideLandmark === 'function') collideLandmark(o);
}
function clearTerrainDrop(o) {
  pushOffLand(o, 10, false, 0);
  return o;
}
function walkTerrain(a, dt, strength = 1) {
  const surface = terrainSurface(p.x, p.y);
  if (p.expedition) camp.explore(surface, a === null, dt);
  const water = terrainType(p, 2),
    fly = terrainType(p, 5) || ['levitate','clearBody','fullMetalBody'].includes(p.passive) || p.apex?.active?.immune?.includes('terrain'),
    ice = terrainType(p, 9);
  const pace = surface === 'water' ? (water ? 1.15 : fly ? 1 : 0.62) : surface === 'ice' && ice ? 1.1 : 1;
  const speed = a === null ? 0 : walkSpeed() * pace * strength;
  const grip = surface === 'ice' && !ice && !fly ? 1 - Math.exp(-2.6 * dt) : 1;
  p.glideX = speed * Math.cos(a) * grip + (p.glideX || 0) * (1 - grip);
  p.glideY = speed * Math.sin(a) * grip + (p.glideY || 0) * (1 - grip);
  p.moving = a !== null;
  if (p.moving) p.angle = a;
  p.x += p.glideX * dt;
  p.y += p.glideY * dt;
  settleTerrain(p);
}
function paintLake(g, lake, X, Y, r) {
  const ice = lake.surface === 'ice';
  const colors = ice
    ? ['#e4f7ff', '#6188ac', '#cbffff', '#91e0eb', '#77c5e2', '#6ab4db']
    : ['#ecd59d', '#896f55', '#cbffef', '#62d5d3', '#379fc5', '#267bb3'];
  const mask = lakeMask(lake);
  // Agrupe pixels da mesma faixa de profundidade e grave o resultado no bloco.
  for (let j = 0; j < lakeWidth; j++) {
    let from = 0, band = -1;
    for (let i = 0; i <= lakeWidth; i++) {
      const d = i === lakeWidth ? -127 : mask[j * lakeWidth + i];
      const next = d < -7 ? -1 : d < -3 ? 0 : d < 0 ? 1 : d < 3 ? 2 : d < 8 ? 3 : d < 18 ? 4 : 5;
      if (next === band) continue;
      if (band >= 0) rect(g, from * lakeStep, j * lakeStep, (i - from) * lakeStep, lakeStep, colors[band]);
      from = i;
      band = next;
    }
  }
  const samples = lake.big ? 230 : 85;
  let pads = 0;
  for (let n = 0; n < samples; n++) {
    const x = Math.floor((r() - 0.5) * lake.size * 2) + TILE/2;
    const y = Math.floor((r() - 0.5) * lake.size * 2) + TILE/2;
    const d = lakeDepth(lake, X+x, Y+y);
    if (d >= -8 && d < -3) {
      rect(g, x, y, 4, 2, ice ? '#a2c8de' : '#bf975e');
      rect(g, x, y-1, 3, 1, '#fff9db');
    } else if (d > 12 && ice) {
      for (let k = -4; k <= 4; k += 2) rect(g, x+k, y-k, 5, 2, '#f1ffff80');
      rect(g, x+5, y+1, 3, 2, '#dcffff99');
    } else if (d > 12) {
      rect(g, x-4, y, 5 + Math.floor(r()*7), 2, '#72dbf080');
      rect(g, x+1, y+3, 4, 1, '#a8ffff80');
      if (d < 24 && pads < (lake.big ? 4 : 2) && r() < 0.32) {
        pixoval(g, x, y+2, 6, 3, '#116f80');
        pixoval(g, x, y, 6, 3, '#449951');
        rect(g, x-4, y-2, 6, 2, '#a0dd66');
        if (pads++ % 2 === 0) {
          rect(g, x-1, y-4, 5, 3, '#ff9ccc');
          rect(g, x, y-6, 2, 4, '#fff3da');
        }
      }
    }
  }
}
function drawShrub(g, m, variant) {
  const snow = m.id === 0 || m.id === 5;
  pixoval(g, 48, 95, 17, 4, '#282b4940');
  for (const [x, y] of [
    [40, 86],
    [56, 87],
    [48, 82],
    [47, 89],
  ]) {
    pixoval(g, x, y, 9, 7, m.b[0]);
    pixoval(g, x, y - 1, 8, 6, m.b[2]);
    pixoval(g, x - 2, y - 4, 6, 3, snow ? '#e6faff' : m.b[3]);
    rect(g, x + 2, y, 3, 2, m.b[1]);
    if (variant % 2 === 0) rect(g, x - 4, y - 1, 2, 2, m.b[4]);
  }
}
function drawFallenLog(g, m) {
  pixoval(g, 48, 95, 24, 4, '#282b4945');
  rect(g, 29, 80, 38, 16, '#392d40');
  rect(g, 29, 82, 38, 11, '#75444b');
  for (let j = 0; j < 3; j++) rect(g, 30, 83 + j * 3, 28 - j * 4, 1, '#b47558');
  pixoval(g, 65, 87, 7, 8, '#392d40');
  pixoval(g, 65, 87, 5, 6, '#d79a68');
  pixoval(g, 65, 87, 3, 3, '#834f42');
  rect(g, 31, 79, 18, 4, m.id === 0 || m.id === 5 ? '#e6faff' : m.b[2]);
}
function drawCrag(g, m, v) {
  const snow = m.id === 0 || m.id === 5;
  const lift = v * 2;
  pixoval(g, 48, 88, 40, 14, '#241e39aa');
  for (let i = 0; i < 3; i++) {
    const x = 48 + (i - 1) * 17,
      y = 90 - (i === 1 ? 13 + lift : 5);
    pixoval(g, x, y - 6, 19, 17, '#2a3146');
    pixoval(g, x, y - 8, 17, 15, '#51637a');
    for (let j = 0; j < 3; j++) rect(g, x - 12 + j * 9, y - 9, 4, 8 + j * 2, '#39475e');
    pixoval(g, x - 1, y - 16, 16, 8, '#8996a2');
    pixoval(g, x - 3, y - 18, 13, 6, snow ? '#dff5ff' : '#a6b1ad');
    rect(g, x + 2, y - 17, 5, 2, '#8b9aab');
  }
}
function chunk(i, j) {
  useSeed();
  let key = [i, j].join('_');
  if (chunks.has(key)) return chunks.get(key);
  let can = cv(TILE),
    g = can.getContext('2d'),
    r = rng(Math.floor(seed(i + mapSeed, j + 17) * 1e7)),
    X = i * TILE,
    Y = j * TILE,
    cell = landCell(i, j),
    stuff = cell.stuff;

  for (let y = 0; y < TILE; y += 4)
    for (let x = 0; x < TILE; x += 4) {
      let a = X + x,
        b = Y + y,
        m = biomeAt(a, b, null, true),
        G = m.g,
        t =
          Math.sin(a * 0.037 + Math.cos(b * 0.021)) +
          Math.sin(b * 0.052 + a * 0.017) +
          Math.cos(b * 0.06 - a * 0.013) * 0.4 +
          r() * 0.42,
        h = pathAt(a, b, 25) + r() * 5;
      if (h < 25) rect(g, x, y, 4, 4, m.p[h < 20 ? 1 : 0]);
      else if (t < -0.7 || t > 1.5) rect(g, x, y, 4, 4, G[t < -0.7 ? 1 : 3]);
      else rect(g, x, y, 4, 4, G[2]);
    }
  for (let n = 0; n < 1170; n++) {
    let x = r() * TILE,
      y = r() * TILE;
    rect(g, x, y, r() * 5 + 1, 1 + r(), r() > 0.5 ? '#fffeda24' : '#20366812');
  }
  for (let n = 0; n < 22; n++) {
    let u = r() * TILE,
      v = r() * TILE,
      flower = r() > 0.67;
    for (let k = 0; k < 10; k++) {
      let x = u + r() * 38,
        y = v + r() * 28;
      if (pathAt(X + x, Y + y, 26) < 26) continue;
      let m = biomeAt(X + x, Y + y),
        G = m.g;
      if (m.id === 0 || m.id === 5) {
        rect(g, x, y, 6, 2, '#577ba951');
        rect(g, x + 1, y - 1, 4, 1, '#e5f9ff');
        if (k > 4) continue;
      }
      if (m.id === 6) {
        rect(g, x, y, 7, 2, G[1]);
        rect(g, x + 2, y - 2, 3, 2, G[4]);
        continue;
      }
      for (let d of [-1, 0, 1]) {
        rect(g, x + d * 3, y - 1, 2, 3, m.b[2]);
        rect(g, x + d * 4, y - 3, 2, 2, m.b[3]);
      }
      if (flower && k % 3 === 0) {
        let c = ['#fff3a1', '#ff8298', '#f7f9fb'][n % 3];
        rect(g, x - 2, y - 5, 6, 2, c);
        rect(g, x, y - 7, 2, 6, c);
        rect(g, x, y - 5, 2, 2, '#ffb53d');
      }
    }
  }
  if (cell.lake) paintLake(g, cell.lake, X, Y, r);
  // No ponto de partida há só pedrinhas e folhas baixas, sem colisão.
  if (Math.hypot(X + 144, Y + 144) < 600)
    for (let n = 0; n < 12; n++) {
      const x = Math.floor(r() * TILE),
        y = Math.floor(r() * TILE),
        u = X + x,
        v = Y + y;
      if (pathAt(u, v, 33) < 33 || landmarkSpace(u, v) || Math.hypot(u, v) < 78 || terrainSurface(u, v) !== 'land')
        continue;
      const m = biomeAt(u, v);
      if (r() < 0.4) {
        rock(g, x, y, m, 0.32 + r() * 0.24);
        rock(g, x + 8, y + 2, m, 0.22);
      } else {
        pixoval(g, x, y, 10, 3, '#34457433');
        for (let j = -2; j <= 2; j++) {
          let h = 4 + Math.floor(r() * 7);
          rect(g, x + j * 3, y - h, 2, h, m.b[2]);
          rect(g, x + j * 3, y - h, 2, 3, m.b[4]);
          if (j % 2) rect(g, x + j * 3 - 1, y - h - 2, 4, 3, m.g[4]);
        }
      }
    }
  let res = { can, stuff };
  chunks.set(key, res);
  if (chunks.size > 84) chunks.delete(chunks.keys().next().value);
  return res;
}
let decorations = {};
function decor(g, o, m, alpha = 1) {
  let key = m.id + '-' + o.type + o.v,
    can = decorations[key];
  if (!can) {
    can = decorations[key] = cv(100, 108);
    let d = can.getContext('2d');
    if (o.type === 'stone') rock(d, 48, 95, m, 1);
    else if (o.type === 'tree') tree(d, 48, 95, m, 1, o.v);
    else if (o.type === 'log') drawFallenLog(d, m);
    else if (o.type === 'bush') drawShrub(d, m, o.v);
    else if (o.type === 'cliff') drawCrag(d, m, o.v);
    else ruin(d, 48, 95, m);
  }
  g.globalAlpha = alpha;
  g.drawImage(
    can,
    Math.round(o.x - 48 * o.s),
    Math.round(o.y - 95 * o.s),
    Math.round(100 * o.s),
    Math.round(108 * o.s),
  );
  g.globalAlpha = 1;
}
function terrain(g, l, t, w, h, m) {
  let objects = [];
  for (let i = Math.floor((l - 60) / TILE); i <= (l + w + 60) / TILE; i++)
    for (let j = Math.floor((t - 15) / TILE); j <= (t + h + 120) / TILE; j++) {
      let ch = chunk(i, j);
      g.drawImage(ch.can, i * TILE, j * TILE);
      for (let o of ch.stuff)
        if (o.x > l - 60 && o.x < l + w + 60 && o.y > t - 20 && o.y < t + h + 120) objects.push(o);
    }
  objects.sort((a, b) => a.y - b.y);
  return objects;
}
function weather(g, w, h, m, time, amt = 60, dx = 0, dy = 0) {
  for (let i = 0; i < amt; i++) {
    let size = 1 + (i % 3),
      x = (((seed(i, 14) * w + time * 5 * ((i % 4) - 1) - dx * 0.25) % w) + w) % w,
      y = (((seed(i, 5) * h + time * size * (m.id === 6 ? -13 : 9) - dy * 0.25) % h) + h) % h;
    rect(
      g,
      x + Math.sin(i + time) * 6,
      y,
      size,
      size,
      m.id === 6 ? '#ffb64c' : m.id === 0 || m.id === 5 ? '#ffffffae' : m.a + '88',
    );
  }
}
// The art and the walking lanes share one coordinate system.
// Everything rooted below a lane is painted after its walkers.
function drawCottage(g, x, y, k, lights = [], chimneys = [], snow = true) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  const box = (x, y, w, h, c) => rect(g, x, y, w, h, c);
  pixoval(g, 3, 1, 41, 7, '#34478488');
  box(-33, -40, 66, 42, '#30203d');
  box(-30, -35, 60, 33, '#9c5352');
  for (let i = 0; i < 7; i++) box(-30, -33 + 5 * i, 60, 2, '#c6755d');
  for (let i of [-30, -11, 8, 27]) box(i, -35, 4, 35, '#582f43');
  box(-8, -24, 16, 25, '#3b263f');
  box(-6, -22, 12, 21, '#904349');
  box(-4, -19, 8, 8, '#ffb858');
  box(2, -9, 2, 3, '#f7dc94');
  box(-11, 0, 22, 3, '#705074');
  box(-13, 3, 26, 3, '#c0c9eb');
  for (let i of [-19, 19]) {
    box(i - 8, -24, 16, 19, '#382743');
    box(i - 6, -22, 12, 13, '#ff9a3e');
    box(i - 4, -20, 8, 11, '#ffed85');
    box(i - 1, -22, 2, 14, '#a45441');
    box(i - 6, -17, 12, 2, '#a45441');
    box(i - 9, -9, 18, 3, '#d0e9ff');
    lights.push([x + i * k, y - 14 * k, 22 * k]);
  }
  box(18, -65, 11, 26, '#432b47');
  box(21, -62, 6, 22, '#9d5756');
  box(16, -66, 15, 4, '#462e48');
  box(16, -69, 15, 4, '#def4ff');
  chimneys.push([x + 24 * k, y - 69 * k]);
  for (let i = 0; i < 16; i++) {
    let a = 21 + i * 1.3;
    box(-a, -61 + i * 2, a * 2, 4, '#382045');
    box(
      -a + 2,
      -61 + i * 2,
      2 * a - 4,
      2,
      snow ? (i < 11 ? '#c1d9fc' : i < 13 ? '#7799d6' : '#a54453') : i % 3 === 1 ? '#ac3c46' : '#e45940',
    );
    if (i < 6) box(-a + 3, -61 + i * 2, a * 1.55, 2, snow ? '#eefaff' : '#ff9f58');
  }
  for (let i = 0; i <= 15; i++) {
    let a = i * 1.22;
    box(-a - 3, -63 + i * 2, a * 2 + 6, 4, '#d0ebff');
    box(-a, -61 + i * 2, a * 2, 4, '#512941');
    if (i >= 4) box(-a + 4, -61 + i * 2, a * 2 - 8, 3, '#ac5351');
  }
  pixoval(g, 0, -40, 7, 7, '#422341');
  pixoval(g, 0, -40, 5, 5, '#ffc864');
  box(-1, -45, 2, 12, '#91384b');
  box(-5, -41, 11, 2, '#91384b');
  for (let i = -36; i <= 36; i += 6)
    box(i, -29 + (i % 4), 2, 3, ['#ff906a', '#fff389', '#59ffe0'][((i + 36) / 6) % 3]);
  g.restore();
}
// Cores do céu ao horizonte, reflexos do rio e dupla que passeia na vila, na ordem dos biomas.
const villageStyles = [
  ['101735 304487 9469be ff9ba8 ffe2bb', '193f85 285fa6 2975b5 94eaff', [220, 613]],
  ['134384 207cbb 58cbc8 ffc77c fff0ac', '126493 1c92bb 27bcca a4ffec', [98, 54]],
  ['17204c 39427a 75609c e98b79 ffd065', '184163 287999 4d99ae fde599', [25, 179]],
  ['142459 317aa0 67c3bb b9e393 ffee95', '0b4b60 0e7585 31a394 9affe5', [43, 10]],
  ['211538 492866 883f94 d270a3 ffa48c', '322d61 513d79 715795 eea7ff', [92, 88]],
  ['100e3f 282474 584eb8 969de7 c2f5ff', '201c67 39398d 6765ca b9d9ff', [35, 74]],
  ['32132b 742444 c2413a ff7733 ffd569', '8a282d df4522 ff8429 fff484', [58, 37]],
  ['31214c 774262 cd725a ffae55 fff18d', '34415c 376673 5f9492 ffdfa1', [27, 104]],
].map(([sky, river, walkers]) => ({ sky: ramp(sky), river: ramp(river), walkers }));
function village(w, h, m) {
  const back = cv(w, h),
    front = cv(w, h),
    g = back.getContext('2d'),
    f = front.getContext('2d');
  const r = rng(905 + 617 * m.id),
    lights = [],
    chimneys = [],
    snow = m.id === 0 || m.id === 5,
    { sky, river: water, walkers } = villageStyles[m.id];
  let edge = Math.max(58, Math.min(140, w * 0.12)),
    z = clamp(edge / 94, 0.68, 1.4);
  let road = Math.round(h * 0.654),
    riverX = w - edge * 0.52,
    rw = Math.floor(edge * 0.26);
  const river = (y) => Math.round(riverX + Math.sin((y - road) * 0.033) * Math.min(22, edge * 0.17));
  const gradient = (y, b, stops) => {
    const t = g.createLinearGradient(0, y, 0, b);
    stops.forEach(([at, c]) => t.addColorStop(at, c));
    rect(g, 0, y, w, b - y, t);
  };
  gradient(0, h * 0.48, [0, 0.33, 0.67, 0.86, 1].map((at, i) => [at, sky[i]]));
  if (snow) {
    for (let x = 0; x < w; x += 2) {
      const y = h * (0.1 + 0.04 * Math.sin(x * 0.016) + 0.035 * Math.sin(x * 0.037));
      const b = y + 18 + r() * 12, grad = g.createLinearGradient(0, b - 55, 0, b);
      grad.addColorStop(0, m.a + '00');
      grad.addColorStop(0.83, m.id === 0 ? '#31ebdb42' : '#a780ff85');
      grad.addColorStop(1, m.a + '00');
      rect(g, x, b - 55, 2, 56, grad);
    }
  } else {
    for (let n = 0; n < w / 44; n++) {
      const x = r() * w, y = h * (0.09 + 0.21 * r());
      for (let j = 0; j < 4; j++)
        rect(g, x + 12 * j, y - (j % 3) * 3, 18 + 34 * r(), 4, sky[4] + '26');
    }
  }
  if (snow || m.id === 4) {
    for (let j = 0; j < w * 0.29; j++) {
      let x = r() * w,
        y = r() * h * 0.31;
      rect(g, x, y, 1, 1, '#d5edff');
      if (j % 12 === 0) {
        rect(g, x - 2, y, 5, 1, '#e6f5ff');
        rect(g, x, y - 2, 1, 5, '#fff');
      }
    }
  }
  let mx = Math.floor(edge * 0.5),
    my = Math.round(h * 0.173);
  for (let n of [31, 25, 20]) pixoval(g, mx, my, n, n, sky[4] + '1c');
  if (m.id === 0 || m.id === 4) {
    for (let j = -14; j <= 14; j++)
      for (let i = -14; i <= 14; i++)
        if (i * i + j * j <= 190 && (i - 6) ** 2 + (j + 5) ** 2 > 153) rect(g, mx + i, my + j, 1, 1, '#fff9d3');
  } else {
    pixoval(g, mx, my, 15, 15, m.id === 5 ? '#e2f7ff' : '#fff3ad');
    if (m.id === 5) {
      for (const [x, y] of [[-8, -3], [4, 5], [-2, 8]]) pixoval(g, mx + x, my + y, 3, 3, '#badcff');
    } else {
      for (let j = 0; j < 3; j++) rect(g, mx - 18 + 4 * j, my + 4 * j + 3, 36 - 8 * j, 2, sky[2]);
    }
  }
  for (let layer = 0; layer < 2; layer++) {
    let far = layer === 0;
    for (let x = -50; x < w + 95; x += 36 + r() * 35) {
      let top = h * (far ? 0.23 : 0.3) + r() * 31,
        base = h * 0.51,
        cap = 16 + r() * 11;
      for (let y = 0; y < base - top; y += 2) {
        let l = 1 + Math.floor((y * 0.81 + r() * 4) / 2) * 2,
          x0 = x - l;
        rect(g, x0, top + y, 2 * l, 2, far ? sky[1] : m.b[0]);
        rect(g, x0, top + y, l + Math.sin(y * 0.18) * y * 0.24, 2, far ? sky[2] : m.b[1]);
        if (y < cap) {
          rect(g, x0, top + y, 2 * l, 2, snow ? sky[3] : m.b[2]);
          rect(g, x0, top + y, l * 0.94, 2, snow ? '#dbdfff' : m.b[3]);
        }
      }
    }
  }
  for (let layer = 0; layer < 2; layer++)
    for (let x = -10; x < w + 20; x += 5 + r() * 8) {
      let y = h * (0.44 + layer * 0.047),
        size = 12 + r() ** 2 * 33;
      for (let j = 0; j < size; j += 2) {
        let b = Math.floor(0.24 * j * (1 - 0.24 * Math.sin(j * 0.6)));
        rect(g, x - b, y - size + j, 2 * b + 1, size - j + 1, layer ? m.b[0] : m.b[1]);
      }
    }
  gradient(h * 0.467, h, [
    [0, m.g[1]],
    [0.2, m.g[0]],
    [0.48, m.g[3]],
    [0.92, m.g[1]],
    [1, m.g[0]],
  ]);
  for (let i = 0; i < w * 0.7; i++) {
    let x = r() * w,
      y = h * (0.48 + r() * 0.53);
    pixoval(g, x, y, 4 + ~~(r() * 23), 1 + ~~(r() * 3), i % 2 ? m.g[4] + '63' : m.b[0] + '26');
    rect(g, x, y, 2, 1, m.a + 'ab');
  }
  for (let x = 0; x < w; x += 2) {
    let y = road + Math.sin(x * 0.025) * 2;
    rect(g, x, y - 20 + r() * 4, 2, 36 + r() * 3, m.g[0]);
    rect(g, x, y - 16 + r() * 4, 2, 31 + r() * 3, m.p[0]);
    rect(g, x, y - 12 + r() * 3, 2, 23 + r() * 3, m.p[1]);
    for (let j = 0; j < 3; j++) rect(g, x, y - 12 + r() * 24, 2 + 3 * r(), 1, r() > 0.5 ? '#ffe5bd70' : m.p[0]);
  }
  for (let y = Math.floor(h * 0.469); y < h; y += 2) {
    let x = river(y);
    for (let [b, c] of [
      [rw + 8, m.g[4]],
      [rw + 6, m.g[0]],
      [rw + 4, m.b[0]],
      [rw, water[0]],
      [rw - 2, water[1]],
      [rw - 6, water[2]],
    ])
      rect(g, x - b, y, 2 * b, 2, c);
    rect(g, x - rw + r() * (2 * rw - 12), y, 5 + r() * 10, 1, r() > 0.6 ? water[3] : water[1]);
  }
  function lamp(x, y) {
    rect(g, x - 2, y - 28, 5, 28, '#30294c');
    rect(g, x - 3, y - 5, 7, 5, '#23213e');
    rect(g, x - 5, y - 35, 11, 12, '#3b3051');
    rect(g, x - 3, y - 34, 7, 9, '#ff9d42');
    rect(g, x - 2, y - 33, 4, 7, '#fff3b0');
    rect(g, x - 6, y - 36, 13, 3, '#342950');
    pixoval(g, x, y - 37, 6, 2, snow ? '#d5edff' : '#ab6955');
    lights.push([x, y - 29, 26]);
  }
  const cottage = (x, y, k) => drawCottage(g, x, y, k, lights, chimneys, snow);
  for (let i = 0; i < w; i += 14 + ~~(r() * 14)) {
    if (Math.abs(i - river(h * 0.5)) < rw + 16) continue;
    tree(g, i, h * (0.49 + r() * 0.036), m, 0.47 + r() * 0.44, i % 5);
  }
  tree(g, 0, h * 0.538, m, 1.07, 4);
  tree(g, edge * 0.99, h * 0.55, m, 0.91, 1);
  cottage(Math.round(edge * 0.5), Math.round(h * 0.56), z);
  cottage(Math.round(w - edge * 1.42), Math.round(h * 0.534), z * 0.91);
  tree(g, w - edge * 1.12, h * 0.567, m, 1.1, 3);
  tree(g, w, h * 0.541, m, 0.88, 2);
  const bridge = rw + 16;
  rect(g, riverX - bridge, road - 16, 2 * bridge, 39, '#392b4e');
  for (let n = -bridge; n < bridge; n += 6) {
    rect(g, riverX + n, road - 15, 5, 34, '#996353');
    rect(g, riverX + n, road - 14, 2, 31, '#cd9172');
  }
  function rail(c, y) {
    rect(c, riverX - bridge, y - 4, bridge * 2, 5, '#5e3c4b');
    rect(c, riverX - bridge, y - 5, bridge * 2, 2, '#ffd0ac');
    for (let n = -bridge; n <= bridge; n += bridge / 2) {
      rect(c, riverX + n - 3, y - 9, 6, 17, '#4d3349');
      rect(c, riverX + n - 2, y - 8, 2, 15, '#996553');
      rect(c, riverX + n - 4, y - 10, 8, 3, snow ? '#d8e9ff' : '#efa877');
    }
  }
  rail(g, road - 20);
  rail(f, road + 16);
  lamp(edge * 0.13, road - 25);
  lamp(edge * 0.91, road - 25);
  lamp(riverX - bridge, road - 22);
  for (let n = 0; n < 2; n++) {
    for (let j = 0; j < 10; j++) {
      let x = n === 0 ? r() * edge * 1.45 : w - edge * 1.5 + r() * edge * 1.55,
        y = h * (0.75 + r() * 0.22);
      if (Math.abs(x - river(y)) < rw + 11) continue;
      rock(f, x, y, m, 0.48 + r() * 0.5);
    }
  }
  for (let [x, y, k] of [
    [0.06, 0.848, 1.1],
    [1.02, 0.87, 1.34],
    [0.27, 0.94, 1.45],
    [1.2, 0.988, 1.4],
  ]) {
    // Em telas baixas, limite as copas de até 80 px à faixa abaixo da estrada.
    const scale = Math.min(z * k, Math.max(0, h * y - road - 12) / 80);
    tree(f, x * edge, h * y, m, scale, 1);
    tree(f, w - x * edge, h * (y + 0.01), m, scale, 2);
  }
  return { back, front, road, lights, chimneys, edge, rw, river, riverX, z, walkers, ripple: water[3] + 'af' };
}
function paintVillage(g, v, time) {
  const { back, front, road, lights, chimneys, edge, rw, river, riverX, z } = v;
  g.drawImage(back, 0, 0);
  for (let [x, y, r] of lights) glow(g, x, y, r, 6, 0.55 + 0.06 * Math.cos(time * 3 + x));
  for (let [x, y] of chimneys)
    for (let n = 0; n < 6; n++) {
      let t = (time * 0.29 + n / 6) % 1;
      g.globalAlpha = 0.58 * (1 - t);
      pixoval(
        g,
        x + Math.floor(12 * t + 2 * Math.sin(t * 8)),
        y - t * 37 - 3,
        Math.floor(3 + 6 * t),
        Math.floor(2 + 4 * t),
        '#d3dfff',
      );
    }
  g.globalAlpha = 1;
  for (let j = 0; j < 18; j++) {
    let y = back.height * (0.49 + ((seed(j, 84) * 0.5 + time * 0.036) % 0.5));
    if (Math.abs(y - road) < 31) continue;
    rect(g, river(y) + (seed(j, 4) - 0.5) * rw * 1.3, y, 2 + seed(j, 2) * 7, 1, v.ripple);
  }
  // Turn around at the ends of each clear stretch, with a short idle at each end.
  function walk(id, cx, span, speed, phase, sz) {
    let t = (time * speed + phase) % 2,
      flip = t >= 1,
      u = Math.min(1, (t % 1) / 0.85);
    let x = cx + span * (flip ? 1 - 2 * u : 2 * u - 1),
      s = sz * z;
    oval(g, x, road + 3, 0.4 * s, 0.108 * s, '#36254b66');
    draw(g, id, x, road + 2 - s * 0.39, s, { moving: u < 1, walk: time * 0.84, angle: flip ? Math.PI : 0 }, phase);
  }
  walk(v.walkers[0], edge * 0.53, edge * 0.335, 0.22, 0, 27);
  walk(v.walkers[1], riverX, edge * 0.365, 0.17, 1.23, 27);
  g.drawImage(front, 0, 0);
}
