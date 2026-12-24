// A mudança de tempo segue o relógio de combate e para junto com as cartas.
const fronts = [
  { name: 'Chuva', k: 2, symbol: 'drop', tip: 'Água +50%   ·   Fogo −25%' },
  { name: 'Sol forte', k: 1, symbol: 'star', tip: 'Fogo +50%   ·   Água −25%' },
];
let sky = null;
function forecast(t) {
  if (t < 62) return null;
  const period = Math.floor((t - 62) / 70),
    start = 62 + period * 70;
  if (t >= start + 28) return null;
  return { ...fronts[period % 2], start, until: start + 28 };
}
function updateClimate() {
  if (sky && clock < sky.until) return;
  if (!sky && (clock < 62 || (clock - 62) % 70 >= 28)) return;
  sky = forecast(clock);
}
function climateFactor(element) {
  if (!sky || !(element === 1 || element === 2)) return 1;
  return sky.k === element ? 1.5 : 0.75;
}
function paintClimate(g) {
  if (!sky) return;
  const t = clock - sky.start;
  g.save();
  g.globalAlpha = clamp(Math.min(t, sky.until - clock), 0, 1);
  if (sky.k === 2) {
    rect(g, 0, 0, W, H, '#1a37652a');
    g.strokeStyle = '#c1e5ffb0';
    g.lineWidth = 1.15;
    g.beginPath();
    for (let i = 0; i < Math.ceil((W * H) / 3500); i++) {
      const speed = 220 + 123 * seed(i, 71);
      const x = (((seed(i, 7) * W - speed * 0.39 * t - p.x * 0.34) % W) + W) % W;
      const y = (((seed(i, 9) * H + speed * t - p.y * 0.34) % H) + H) % H;
      const len = 5 + (i % 6);
      g.moveTo(x, y);
      g.lineTo(x - len * 0.39, y + len);
    }
    g.stroke();
    g.strokeStyle = '#b4eaff8a';
    g.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      const age = t * 1.6 + i * 0.17,
        n = Math.floor(age);
      const x = (((seed(i, n) * W - p.x) % W) + W) % W,
        y = (((seed(n, i) * H - p.y) % H) + H) % H;
      g.beginPath();
      g.ellipse(x, y, 1 + 5 * (age - n), 1 + 2 * (age - n), 0, 0, TAU);
      g.stroke();
    }
  } else {
    rect(g, 0, 0, W, H, '#ffbc3916');
    for (let i = -1; i < 8; i++) {
      const x = (i * W) / 6 + Math.sin(t * 0.4 + i) * 49,
        w = 28 + seed(i, 43) * 78;
      g.fillStyle = '#fff3ae13';
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + w, 0);
      g.lineTo(x + w - H * 0.36, H);
      g.lineTo(x - H * 0.47, H);
      g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = (((W * seed(i, 3) + t * 17 - p.x * 0.56) % W) + W) % W,
        y = (((H * seed(i, 21) - t * 26 - p.y * 0.56) % H) + H) % H;
      stamp(g, 'star', 6, x, y, 4 + 3 * Math.sin(i + t * 3));
    }
  }
  g.restore();
}
function climateHud(g) {
  if (!sky) return;
  const sm = W < 545;
  if (sm) {
    stamp(g, sky.symbol, sky.k, W / 2 + 42, 28, 17);
  } else {
    const x = W / 2 - 63;
    stamp(g, sky.symbol, sky.k, x, 29, 21);
    label(g, Math.ceil(sky.until - clock) + 's', x - 13, 29, 'white', 14, 1, 'right');
  }
  if (clock - sky.start < 3.2 && clock >= msgUntil) {
    const y = boss ? 105 : sm ? 96 : 79;
    hudBox(g, W / 2 - 99, y - 14, 198, 42);
    label(g, sky.name, W / 2, y, sky.k === 2 ? '#84dfff' : '#ffdc71', 19, 1);
    label(g, sky.tip, W / 2, y + 16, '#eef4ff', 16, 1);
  }
}
