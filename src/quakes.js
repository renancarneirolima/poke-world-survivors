// As fissuras são fixadas no ponto de lançamento. A malha nasce uma vez por
// movimento com uma semente visual própria e não consome o sorteio da partida.
function quakeTrack(origin, size, duration, count, direction, up) {
  const reach = up ? 232 * size : 16 + 144 * size;
  const life = up ? 0.51 : duration + (count - 1) * 0.35;
  earlyField('quake', 6, null, origin, reach, life + 0.44, null, {
    startHit: Infinity,
    paint: paintRift,
    size,
    duration,
    count,
    direction,
    up,
    visualSeed: Math.round(clock * 90) ^ Math.round(origin.x * 37 + origin.y * 29),
  });
}
function carveRift(z) {
  const random = rng(z.visualSeed);
  const half = Math.ceil(z.r / 2) + 4;
  const c = cv(2 * half),
    ink = c.getContext('2d');
  ink.translate(half, half);
  ink.lineCap = 'square';
  ink.lineJoin = 'bevel';
  const spurs = [],
    fragments = [];
  const steps = z.up ? 15 : 10;
  const rays = z.up ? z.count : 9;
  function point(a, r, side) {
    return {
      x: Math.round(r * Math.cos(a) - side * Math.sin(a)),
      y: Math.round(r * Math.sin(a) + side * Math.cos(a)),
    };
  }
  for (let i = 0; i < rays; i++) {
    const a = z.direction + (i * TAU) / rays + (z.up ? 0 : (random() - 0.5) * 0.32);
    let prev = point(a, 5, 0);
    const end = z.r * (z.up ? 0.5 : 0.44 + random() * 0.055);
    for (let j = 1; j <= steps; j++) {
      const t = j / steps;
      const next = point(a, end * t, (random() - 0.5) * (z.up ? 8 : 11));
      const width = z.up ? 5.5 + 3 * Math.sin(Math.PI * t) : 1 + 3 * (1 - t);
      spurs.push([prev, next, width]);
      if (j > 1 && j < steps && random() < 0.51) {
        const turn = a + (random() < 0.5 ? -1 : 1) * (0.56 + random() * 0.7);
        let branch = next;
        const len = Math.min((1 - t) * end, 10 + random() * 15);
        for (let n = 1; n <= 3; n++) {
          const delta = point(turn, (n * len) / 3, (random() - 0.5) * 5);
          const tip = { x: next.x + delta.x, y: next.y + delta.y };
          spurs.push([branch, tip, (z.up ? 3 : 1.7) * (1 - n * 0.22)]);
          branch = tip;
        }
      }
      if (j % 2 === 0 || j === steps)
        fragments.push({
          x: next.x * 2,
          y: next.y * 2,
          angle: a + random() * 1.8 - 0.9,
          height: 8 + random() * 19,
          size: 3 + Math.floor(random() * 5),
          t,
        });
      prev = next;
    }
  }
  // Talude iluminado, borda de terra e núcleo escuro ficam num único bitmap.
  for (const [color, extra, dy] of [
    ['#ebc48c', 2, 1],
    ['#875339', 1.65, 0],
    ['#392939', 0, 0],
    ['#211b2c', -2, 0],
  ]) {
    ink.strokeStyle = color;
    for (const [a, b, w] of spurs) {
      if (w + extra < 0.5) continue;
      ink.beginPath();
      ink.moveTo(a.x, a.y + dy);
      ink.lineTo(b.x, b.y + dy);
      ink.lineWidth = w + extra;
      ink.stroke();
    }
  }
  return { c, fragments };
}
// Silhueta mineral irregular em volta do epicentro. A mesma faixa acompanha
// cada pulso da onda de dano, sem criar uma nova colisão nem recalcular os blocos.
function quakeRidge(seed) {
  const c = cv(192), ink = c.getContext('2d');
  const roll = rng(seed ^ 0x713d2);
  for (let i = 0; i < 116; i++) {
    const a = i * TAU / 116;
    const d = 86 + roll() * 4;
    const x = Math.round(96 + Math.cos(a) * d), y = Math.round(96 + Math.sin(a) * d);
    const h = 2 + Math.floor(roll() * 5), w = 3 + Math.floor(roll() * 4);
    const side = roll() > 0.5;
    rect(ink, x - w / 2, y + 1, w + 1, 2, '#35253296');
    rect(ink, x - w / 2, y - h + 1, w, h + 1, '#482a2f');
    rect(ink, x - w / 2, y - h, w - 1, h, side ? '#915338' : '#a46542');
    rect(ink, x - w / 2, y - h, w - 1, 2, side ? '#e3a560' : '#c68950');
    rect(ink, x - w / 2, y - h, w - 2, 1, '#ffdc8a');
    if (h > 4) rect(ink, x, y - h - 3, 2, 2, '#ecc690');
    if (i % 3 === 0) {
      const dust = d - 6 - roll() * 7;
      rect(ink, 96 + dust * Math.cos(a), 96 + dust * Math.sin(a), 4, 2, '#efcf90b8');
    }
  }
  return c;
}
function paintQuakeFront(g, z, age, alpha) {
  if (z.key !== 'quake') return;
  if (z.up) {
    // Fissure abre corredores. As pontas avançam em cada direção do golpe.
    const t = age / 0.21;
    if (t >= 1) return;
    for (let i = 0; i < z.count; i++) {
      const angle = z.direction + i * TAU / z.count;
      const r = (32 + 30 * Math.floor(7 * t)) * z.size;
      const x = r * Math.cos(angle), y = r * Math.sin(angle);
      g.globalAlpha = alpha * Math.min(1, 5 * (1 - t));
      for (let j = -3; j <= 3; j++) {
        const h = 18 - Math.abs(j) * 4;
        rect(g, x + j * 3, y - h, 3, h, j < 0 ? '#b27549' : '#583138');
        rect(g, x + j * 3, y - h, 3, 4, '#ffd084');
      }
    }
    return;
  }
  for (let wave = 0; wave < z.count; wave++) {
    const t = (age - 0.35 * wave) / z.duration;
    if (t < 0 || t >= 1.12) continue;
    const radius = Math.round((16 + (z.r - 16) * Math.min(1, t)) * 96 / 88);
    g.globalAlpha = alpha * Math.min(1, t * 6, (1.12 - t) * 5);
    g.drawImage(z.mesh.ridge ??= quakeRidge(z.visualSeed), -radius, -radius, radius * 2, radius * 2);
  }
}
function paintRift(g, z) {
  const age = clock - z.born;
  const { c, fragments } = (z.mesh ??= carveRift(z));
  const alpha = g.globalAlpha * Math.min(1, (z.until - clock) / 0.44);
  const range = z.up ? (52 + 30 * Math.floor(age / 0.035)) * z.size : 16 + (144 * z.size * age) / z.duration;
  g.translate(Math.round(z.x), Math.round(z.y));
  g.imageSmoothingEnabled = false;
  g.save();
  if (range < z.r) {
    g.beginPath();
    g.arc(0, 0, range, 0, TAU);
    g.clip();
  }
  g.globalAlpha = 0.88 * alpha;
  g.drawImage(c, -c.width, -c.height, c.width * 2, c.height * 2);
  g.restore();
  paintQuakeFront(g, z, age, alpha);
  const stride = lightEffects() ? 2 : 1;
  for (let i = 0; i < fragments.length; i += stride) {
    const f = fragments[i];
    const delay = z.up
      ? Math.max(0, Math.floor(f.t * 7) - 1) * 0.035
      : z.duration * clamp((Math.hypot(f.x, f.y) - 16) / (z.r - 16), 0, 1);
    const wave = z.up ? 0 : clamp(Math.floor((age - delay) / 0.35), 0, z.count - 1);
    const t = (age - delay - wave * 0.35) / 0.38;
    if (t < 0 || t > 1) continue;
    const dx = Math.cos(f.angle) * t,
      dy = Math.sin(f.angle) * t;
    const x = f.x + dx * 16,
      y = f.y + dy * 16;
    const lift = 4 * t * (1 - t) * f.height;
    const r = f.size;
    g.globalAlpha = alpha * (1 - t) * 0.55;
    oval(g, f.x + dx * 25, f.y + dy * 25 - 5 * t, r + 12 * t, r * 0.65 + 6 * t, '#e9cc99');
    oval(g, x, y + 2, r * 0.82, 2, '#3d2732');
    g.globalAlpha = alpha * Math.min(1, (1 - t) * 4);
    rect(g, x - r / 2 - 1, y - lift, r + 2, r, '#412433');
    rect(g, x - r / 2, y - lift - 1, r, r - 1, '#9b5d40');
    rect(g, x - r / 2, y - lift - 1, r - 1, 2, '#ffd591');
  }
}
