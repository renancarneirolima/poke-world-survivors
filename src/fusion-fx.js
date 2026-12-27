// As marcas ficam no chão. Golpes altos cruzam os atores na segunda passagem.
// O instante e a área vêm dos mesmos campos que registram os acertos.
const fusionFx = (() => {
  const spectrum = ['#ff5f76', '#ff9e46', '#fff080', '#70e698', '#60deff', '#aa92ff'];
  function ellipse(g, x, y, r, h, tint, width) {
    g.beginPath();
    g.ellipse(x, y, r, h, 0, 0, TAU);
    g.strokeStyle = tint;
    g.lineWidth = width;
    g.stroke();
  }
  function glint(g, x, y, size, tint) {
    rect(g, x - size, y - 1, 2 * size, 2, tint);
    rect(g, x - 1, y - size, 2, 2 * size, '#fff');
  }
  function arc(g, x, y, u, v, shade, core, n = 6) {
    const tick = Math.floor(clock * 21);
    g.beginPath();
    g.moveTo(x, y);
    for (let i = 1; i < n; i++) {
      const d = i / n;
      g.lineTo(Math.round(x + d * (u - x) + 6 * Math.sin(15.2 * i + tick)),
        Math.round(y + d * (v - y) + 7 * Math.cos(11 * i + tick)));
    }
    g.lineTo(u, v);
    g.strokeStyle = shade;
    g.lineWidth = 5;
    g.stroke();
    g.strokeStyle = core;
    g.lineWidth = 2;
    g.stroke();
  }
  function rainbow(g, lean) {
    const r = 80, t = clock * 1.8;
    g.save();
    g.translate(p.x, p.y - 16);
    g.globalAlpha = 0.72 * Math.min(1, (p.rainbowUntil - clock) * 2.5);
    for (let i = 0; i < spectrum.length; i++)
      pulseArc(g, 0, 0, r - i * 4, Math.PI + 0.29, TAU - 0.29, spectrum[i], 4.5);
    for (let j = 0; j < (lean ? 3 : 7); j++) {
      const a = 3.55 + 2.3 * ((t * 0.14 + j / 7) % 1);
      const d = r - j % 5 * 4;
      glint(g, Math.cos(a) * d, Math.sin(a) * d, 4 + 2 * Math.sin(5 * t + j), '#fffeab');
    }
    g.restore();
  }
  function sea(g, r, t, lean) {
    disk(g, 0, 0, r, '#df392834');
    const n = lean ? 14 : 28;
    for (let j = 0; j < n; j++) {
      const a = j * TAU / n, q = (t * 2 + j * 0.618) % 1;
      const dist = j % 3 ? r * 0.95 : r * (0.34 + 0.42 * q);
      const x = dist * Math.cos(a), y = dist * Math.sin(a);
      stamp(g, 'flame', 1, x, y - q * 11, 13 + 16 * Math.sin(q * Math.PI), 0.24 * Math.cos(5 * a + t * 8));
      if (!lean) rect(g, x, y - 30 * q, 3, 4, '#ffec62');
    }
  }
  function marsh(g, z, r, t, lean) {
    disk(g, 0, 0, r, '#12594470');
    pulseArc(g, 0, 0, r - 2, 0, TAU, '#97d85780', 4);
    // As plantas atravessam a borda conforme o parceiro se desloca.
    const step = lean ? 79 : 53;
    for (let i = Math.ceil((z.x - r) / step); i * step <= z.x + r; i++) {
      for (let j = Math.ceil((z.y - r) / step); j * step <= z.y + r; j++) {
        const x = i * step - z.x + 11 * Math.sin(j * 13);
        const y = j * step - z.y + 12 * Math.sin(i * 17);
        if (x * x + y * y > (r - 7) ** 2) continue;
        const cycle = (t * 1.8 + 0.5 * Math.sin(i - j * 7) + 1) % 1;
        if ((i + j) & 1) {
          oval(g, x, y, 8, 3, '#214d44');
          rect(g, x, y - 15, 3, 15, '#a4de54');
          rect(g, x, y - 17, 3, 5, '#f4af44');
          stamp(g, 'leaf', 0, x - 3, y - 4, 14, -1 + cycle * 0.28);
        } else {
          ellipse(g, x, y, 4 + cycle * 10, 2 + cycle * 4, '#83dfba8c', 2);
          if (cycle < 0.8) disk(g, x, y - cycle * 8, 2 + cycle * 2, '#bcefb8');
        }
      }
    }
  }
  function pillar(g, tag, r, phase, lean) {
    const t = clamp(phase / 0.42, 0, 1);
    const lift = Math.sin(Math.PI * Math.sqrt(t));
    const h = (tag === 2 ? 112 : 83) * lift;
    if (h < 1) return;
    if (tag === 1) {
      for (let j = -1; j <= 1; j++) {
        const height = h * (1 - 0.31 * Math.abs(j)), x = j * r * 0.46;
        rect(g, x - 6, -height * 0.77, 12, height * 0.77, '#f5441a');
        rect(g, x - 3, -height * 0.67, 6, height * 0.67, '#ffb628');
        stamp(g, 'flame', 1, x + Math.sin(t * 12 + j) * 4, -height * 0.8, r * 1.35, 0.24 * j);
        if (!lean) rect(g, x + 3, -t * 95, 3, 5, '#ffeb68');
      }
    } else if (tag === 2) {
      const w = Math.max(2, r * 0.47 * lift);
      rect(g, -w, -h, w * 2, h, '#1d7fe4');
      rect(g, -0.65 * w, -h, w, h, '#6eefff');
      for (let j = 0; j < (lean ? 5 : 10); j++) {
        const q = (j * 0.618 + t * 1.7) % 1, dx = r * Math.cos(j * 8);
        rect(g, dx * 0.32, -q * h, 3, 9, '#fff');
        disk(g, dx * 0.65, -h + 4 * Math.sin(j + t * 12), 7, j % 2 ? '#affbff' : '#fff');
        rect(g, dx * (1 + q), -h + q * q * h, 4, 6, '#bdfaff');
      }
      ellipse(g, 0, 0, r * (0.6 + t), r * 0.32, '#c1ffff', 3);
    } else {
      for (let j = -1; j <= 1; j += 2) {
        for (let i = 0; i <= 12; i++) {
          const x = Math.sin(t * 4 + i * 0.46) * r * 0.39 * j, y = -h * i / 12;
          rect(g, x - 4, y - 4, 8, 10, '#18653a');
          rect(g, x - 2, y - 4, 3, 9, '#94d959');
          if (i % 4 === 0) stamp(g, 'leaf', 0, x + 6 * j, y, i === 12 ? 24 : 16, j * 1.1);
        }
      }
    }
  }

  // Cada núcleo tem quatro poses de 32 px. O elétrico é cortado por um raio,
  // enquanto as placas de basalto do cometa ígneo giram sobre a lava.
  const cores = [];
  function cometCore(electric, pose) {
    const index = (electric ? 4 : 0) + pose;
    if (cores[index]) return cores[index];
    const c = cv(32), ink = c.getContext('2d');
    const a = pose * TAU / 4;
    const cos = Math.cos(a), sin = Math.sin(a);
    for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
      const x = i - 15.5, y = j - 15.5;
      const d = Math.hypot(x, y);
      if (d > 15.65) continue;
      let color;
      if (electric) {
        const zig = y < 1 ? 0.8 - y * 0.69 : 2.1 - y * 0.78;
        const edge = Math.abs(x - zig + (y > 0 ? -2.1 : 1.9));
        const arc = Math.cos(Math.atan2(y, x) * 3 + d * 0.41 + a);
        if (d > 14.5) color = '#32194a';
        else if (edge < 4.9 - Math.abs(y) * 0.29) color = edge < 2.4 ? '#fffef2' : '#ffef59';
        else if (edge < 6 - Math.abs(y) * 0.24) color = '#ef8925';
        else if (d > 12 && arc > -0.52) color = arc > 0.5 ? '#e0fcff' : '#5beafe';
        else color = arc > 0.71 ? '#9164ff' : d > 8 ? '#3f379f' : '#7025b9';
      } else {
        const u = x * cos - y * sin, v = y * cos + x * sin;
        const fault = Math.min(Math.abs(u + v * 0.34 + Math.abs(v + 4) * 0.28),
          Math.abs(v - Math.abs(u - 3) * 0.45 + 2), Math.abs(u - v - 11));
        if (d > 14.7) color = '#9e2b24';
        else if (d > 12.4) color = y > x ? '#ff8d21' : '#ffe460';
        else if (fault < 1.1 || d < 4.5) color = d < 5.5 ? '#fffada' : '#ffcf38';
        else if (fault < 2.4 || d > 10.6) color = '#fe5721';
        else color = x + y < 0 ? '#ab362a' : '#521e32';
      }
      rect(ink, i, j, 1, 1, color);
    }
    return (cores[index] = c);
  }
  function comet(g, electric, r, phase, lean) {
    const k = electric ? 6 : 1;
    const light = electric ? '#fff897' : '#ff9f31';
    if (phase < 0) {
      const t = -phase / 0.6;
      g.translate(-Math.round(t * 113), -Math.round(t * 245));
      if (!lean) glow(g, 0, 0, r * 1.25, k, 0.8);
      if (electric) {
        for (let i = -1; i <= 1; i++)
          arc(g, 0, 0, -48 + i * 25, -96 + i * 8, '#ef831e', '#fffbc4');
      } else {
        for (let i = 7; i >= 1; i--)
          stamp(g, 'flame', k, -5 * i + Math.sin(i + phase * 30) * 4, -10 * i, r * (1.14 - 0.12 * i), -0.46);
      }
      const core = cometCore(electric, Math.floor(clock * 16) % 4);
      const radius = Math.round(r * 0.53);
      g.drawImage(core, -radius, -radius, 2 * radius, 2 * radius);
    } else {
      const pulse = 1 - phase / 0.4;
      const w = 0.38 * r * pulse;
      rect(g, -w, -152 * pulse, w * 2, 152 * pulse, light + 'a8');
      rect(g, -w * 0.35, -131 * pulse, w * 0.7, 131 * pulse, '#fffed7');
      if (electric) arc(g, 0, 0, 0, -170 * pulse, '#ec9413', '#fff');
      else stamp(g, 'flame', 1, 0, -46 * pulse, 81 * pulse);
    }
  }
  function mist(g, r, t, lean) {
    const n = lean ? 7 : 15;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + t * 0.68;
      const x = r * Math.cos(a), y = r * Math.sin(a);
      if (!lean) oval(g, x, y, 20, 9, '#c3faff55');
      stamp(g, 'iceLance', 2, x, y, 16 + 5 * Math.sin(i + t * 8), a + 0.75);
      if (i % 2) glint(g, x * 0.88, y * 0.88, 4, '#89d9ff');
    }
  }
  function curse(g, t) {
    const y = 13 * Math.sin(t * 7) - 24;
    const gap = 9 * Math.min(1, t * 6) * (1 - clamp((t - 0.16) * 12, 0, 1));
    glow(g, 0, y, 33, 3, 0.7);
    pixoval(g, 0, y, 15, 14, '#281d4e');
    pixoval(g, 0, y - 1, 13, 11, '#cabbf9');
    for (const side of [-1, 1]) {
      pixoval(g, side * 6, y, 4, 5, '#31204e');
      rect(g, 6 * side - 1, y - 1, 2, 3, '#ff688b');
    }
    rect(g, -8, y + 7, 16, gap + 6, '#34203e');
    for (let i = -6; i <= 6; i += 4) {
      rect(g, i - 1, y + 6, 3, 4, '#fff');
      rect(g, i - 1, y + 11 + gap, 3, 3, '#e8dcff');
    }
  }

  function ground(g, z, tag, r, t, phase, lean) {
    if (z.kind === 'sea') return sea(g, r, t, lean);
    if (z.kind === 'swamp') return marsh(g, z, r, t, lean);
    if (z.kind === 'mist') {
      disk(g, 0, 0, r, '#d3ffff33');
      pulseArc(g, 0, 0, r, 0, TAU, '#b1f8ff', 3);
    } else if (z.kind === 'pool') {
      oval(g, 0, 0, r, r * 0.78, '#1789d69c');
      ellipse(g, 0, 0, r, r * 0.78, '#93efff', 3);
      const f = (t * 1.8) % 1;
      ellipse(g, 0, 0, r * f, r * f * 0.72, '#f8ffb7', 2);
      for (let j = 0; j < 3; j++)
        glint(g, Math.sin(t * 6 + j * 7) * 0.7 * r, Math.cos(j * 4 - t * 4) * 0.55 * r, 4, '#fde35a');
    } else if (z.kind === 'crater') {
      disk(g, 0, 0, r, '#381d47a3');
      const n = lean ? 5 : 10;
      for (let i = 0; i < n; i++) {
        const a = TAU * i / n, x = r * Math.cos(a), y = r * Math.sin(a);
        if (tag === 8) arc(g, x * 0.34, y * 0.34, x, y, '#db6b2c', '#fff9b4', 3);
        else stamp(g, 'flame', 1, x * 0.78, y * 0.78 - 6, 18 + 5 * Math.cos(14 * t + i));
      }
    } else if (z.kind === 'pillar' || z.kind === 'comet') {
      const accent = tones[paintType[tag]][3];
      const d = phase < 0 ? clamp(t / z.rise, 0, 1) : 1 + phase;
      if (phase < 0) oval(g, 0, 0, d * r, d * r * 0.56, '#28193873');
      ellipse(g, 0, 0, r * d, r * d * 0.55, accent, 3);
      if (phase >= 0 && z.kind === 'comet')
        pulseArc(g, 0, 0, r * Math.min(1, phase * 5), 0, TAU, '#fff8d0', 5);
    }
  }
  function paint(g, air) {
    const f = p.fusion;
    if (!f) return;
    const lean = lightEffects();
    if (air && p.rainbowUntil > clock) rainbow(g, lean);
    let previous;
    for (const z of f.fields) {
      const t = clock - z.starts;
      if (t < 0 || clock >= z.ends) continue;
      const phase = t - (z.rise || 0), r = fusionReach(z);
      g.save();
      g.globalAlpha = Math.min(1, (z.ends - clock) / 0.22);
      if (air && z.kind === 'pool') {
        if (previous && dist(previous, z) < 420)
          arc(g, previous.x, previous.y, z.x, z.y, '#ef8726aa', '#fff58e', 9);
        previous = z;
      }
      g.translate(Math.round(z.x), Math.round(z.y));
      if (!air) ground(g, z, f.tag, r, t, phase, lean);
      else if (z.kind === 'pillar' && phase >= 0) pillar(g, f.tag, r, phase, lean);
      else if (z.kind === 'comet') comet(g, f.tag === 8, r, phase, lean);
      else if (z.kind === 'pool' && phase >= 0 && phase % 0.6 < 0.2)
        arc(g, 0, 0, Math.cos(t * 11) * 16, -34, '#fdac32', '#fff');
      else if (z.kind === 'mist') mist(g, r, t, lean);
      else if (z.kind === 'bite') curse(g, t);
      else if (z.kind === 'hex') {
        arc(g, z.from.x - z.x, z.from.y - z.y - 8, 0, -8, '#4d256e', '#e294ff');
        stamp(g, 'orb', 3, 0, -8, 12 + t * 38);
      }
      g.restore();
    }
  }
  return { paint };
})();
