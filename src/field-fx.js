// Efeitos desenhados sobre os campos já calculados pelos golpes. As trajetórias
// de voo da lama só existem nesta camada. O ponto de impacto continua fixo.
const fieldFx = (() => {
  function stroke(g, width, color) {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  }

  // O chicote corre na faixa de colisão. A versão evoluída já traz o ângulo
  // da varredura a cada passo, inclusive para os chicotes que saem em sequência.
  function whip(g, z, age, lean) {
    const power = z.sweep !== undefined;
    const t = age / (z.until - z.born);
    const reach = z.span * (power ? 1 : Math.min(1, 0.33 + t * 4, 0.25 + (1 - t) * 5));
    const thickness = power ? 12 : 8;
    const steps = lean ? 14 : 26;
    const wave = u => Math.sin(7 * u - t * 10) * z.r * u * (power ? 0.46 : 0.81);
    g.translate(Math.round(z.x), Math.round(z.y));
    g.rotate(z.angle);
    if (power) {
      g.beginPath();
      g.arc(0, 0, reach, -0.34, 0.34);
      stroke(g, z.r, '#79e86442');
      stroke(g, 5, '#bbfc73c9');
      stroke(g, 2, '#fffeba');
    }
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      g.lineTo(Math.round(reach * u), Math.round(wave(u)));
    }
    stroke(g, thickness, '#103a39');
    stroke(g, thickness - 3, '#358735');
    stroke(g, thickness - 6, '#b9ed59');
    const n = power ? 7 : 5;
    for (let i = 1; i < n; i++) {
      const u = i / n, sign = i % 2 ? 1 : -1;
      stamp(g, 'leaf', 0, reach * u, wave(u) + sign * thickness, thickness * 2, 0.8 + sign * 0.99);
    }
    const y = wave(1);
    stamp(g, 'leaf', 0, reach, y, thickness * 2.3, 0.8);
    const snap = Math.max(0, 1 - Math.abs(t - 0.42) * 3.5);
    if (snap > 0) {
      if (!lean) glow(g, reach, y, 24 * snap, 0, 0.7);
      const d = Math.ceil(snap * 15);
      rect(g, reach - d, y - 1, d * 2, 3, '#ffffb2');
      rect(g, reach - 1, y - d, 3, d * 2, '#fff');
    }
  }

  // A rajada e os três anéis de cada ciclone usam a mesma espiral.
  // Os contornos são montados uma única vez.
  const windSide = 96;
  let wind;
  function whirl(g, x, y, w, h, angle) {
    if (!wind) {
      wind = cv(windSide, windSide);
      const c = wind.getContext('2d');
      c.translate(windSide / 2, windSide / 2);
      for (let pass = 0; pass < 2; pass++) for (let arm = 0; arm < 3; arm++) {
        for (let i = 0; i <= 92; i++) {
          const t = i / 92, a = arm * TAU / 3 + t * 1.81;
          const r = 45 - 10 * (1 - t) ** 2;
          const width = Math.ceil(4.2 * Math.sin(t * 3.03));
          const xx = Math.round(r * Math.cos(a)), yy = Math.round(r * Math.sin(a));
          if (!pass) {
            rect(c, xx - 1, yy - 1, width + 2, width + 2, '#346899');
            continue;
          }
          rect(c, xx, yy, width, width, t > 0.45 ? '#fffffa' : '#a3eafb');
          rect(c, xx * 0.84, yy * 0.84, 1, 1, '#a7faff');
        }
      }
    }
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(w / windSide, h / windSide);
    g.rotate(angle);
    g.drawImage(wind, -windSide / 2, -windSide / 2);
    g.restore();
  }

  function gale(g, z, age, lean) {
    const r = z.r, cyclone = !!z.pull, twist = age * (cyclone ? -9 : 11);
    if (cyclone) {
      oval(g, z.x, z.y + 6, r * 0.68, r * 0.23, '#24426164');
      for (let i = 0; i < 3; i++) {
        const w = r * (0.95 + i * 0.62);
        const x = z.x + i * 2.5 * Math.sin(twist + i);
        whirl(g, x, z.y - i * r * 0.5, w, w * 0.52, twist - i * 0.66);
      }
    } else {
      whirl(g, z.x, z.y, 2 * r, 2 * r, twist);
      if (!lean) {
        const opacity = g.globalAlpha;
        g.globalAlpha *= 0.47;
        whirl(g, z.x, z.y, r * 1.46, r * 1.46, twist * 0.77 + 1.4);
        g.globalAlpha = opacity;
      }
    }
    for (let i = 0; i < (lean ? 2 : 5); i++) {
      const a = twist + i * 2.31;
      const orbit = r * (0.77 + 0.18 * Math.sin(i - age * 5));
      const x = z.x + orbit * Math.cos(a);
      const y = z.y + orbit * Math.sin(a) * (cyclone ? 0.54 : 1) - (cyclone ? (i % 3) * r * 0.5 : 0);
      stamp(g, 'leaf', i % 2 ? 0 : 5, x, y, 12 + 3 * Math.sin(a), a * 1.7);
    }
  }

  const splashOrigins = new WeakMap();
  function lob(pos, up, opts) {
    const fragment = up && !!opts.interval;
    let source = p;
    if (fragment) {
      // Cada trio de gotas é criado logo após o impacto principal que o lançou.
      const fields = p.moveFields || [];
      for (let i = fields.length - 1; i >= 0; i--) {
        if (fields[i].key === 'sludge' && !fields[i].interval) {
          source = fields[i];
          break;
        }
      }
    }
    splashOrigins.set(pos, {
      x: source.x, y: source.y - (fragment ? 0 : 18), fragment,
      time: fragment ? 0.26 : up ? 0.5 : 0.4,
    });
  }
  function glob(g, x, y, r, wobble) {
    const w = r * (1 + wobble), h = r * (1 - wobble);
    pixoval(g, x, y, w + 2, h + 1, '#321640');
    pixoval(g, x, y, w, h, '#8134ad');
    pixoval(g, x - 1, y - 2, w * 0.8, h * 0.66, '#c95ad7');
    rect(g, x - w * 0.48, y - h * 0.54, w * 0.6, 2, '#fff1ff');
    rect(g, x - w * 0.66, y - h * 0.34, 2, 2, '#fff1ff');
  }
  function flight(g, z) {
    const start = splashOrigins.get(z.origin);
    if (!start) return;
    const t = 1 - (z.born - clock) / start.time;
    if (t < 0) return;
    const r = start.fragment ? 7 : Math.min(17, z.r * 0.29);
    const x = start.x + t * (z.x - start.x);
    const floor = start.y + t * (z.y - start.y);
    const h = start.fragment ? 35 : 73;
    const lift = 4 * t * (1 - t) * h;
    g.save();
    g.globalAlpha = 1;
    oval(g, x, floor, r * (1 - 0.52 * lift / h), r * 0.32, '#24133566');
    if (!lightEffects() && !start.fragment) {
      for (let i = 1; i <= 4; i++) {
        const f = t - i * 0.055;
        if (f <= 0) continue;
        const dx = start.x + f * (z.x - start.x) + 4 * Math.cos(i * 3);
        const dy = start.y + f * (z.y - start.y) - 4 * f * (1 - f) * h + i * i;
        rect(g, dx, dy, 7 - i, 9 - i, '#76359e');
        rect(g, dx, dy, 5 - i, 2, '#e389ec');
      }
    }
    glob(g, x, floor - lift, r, 0.13 * Math.sin(15 * t));
    g.restore();
  }

  let puddle;
  function sludge(g, z, age, lean) {
    if (!puddle) {
      puddle = cv(52);
      const ink = puddle.getContext('2d');
      // Ondulações suaves na borda e duas ilhas menores de lodo.
      for (let y = -25; y <= 25; y++) for (let x = -25; x <= 25; x++) {
        const a = Math.atan2(y, x);
        const edge = 23 + 1.7 * Math.sin(a * 5) + Math.cos(a * 8);
        const d = edge - Math.hypot(x, y);
        if (d < 0) continue;
        const color = d < 1.3 ? '#371344' : d < 2.2 ? '#da7acc' : d < 5 ? '#7b3b98' : '#a847b9';
        rect(ink, 26 + x, 26 + y, 1, 1, color);
      }
      pixoval(ink, 16, 19, 7, 4, '#7c318a');
      pixoval(ink, 32, 34, 9, 4, '#73338a');
    }
    const alpha = g.globalAlpha;
    const r = z.r * Math.min(1, 0.35 + age * 5);
    g.globalAlpha *= 0.8 * Math.min(1, (z.until - clock) / (z.interval ? 0.36 : 0.06));
    g.drawImage(puddle, Math.round(z.x - r), Math.round(z.y - r * 0.84), 2 * r, r * 1.68);
    g.globalAlpha = alpha;
    if (age < 0.27) {
      const t = age / 0.27;
      for (let i = 0; i < (lean ? 4 : 8); i++) {
        const a = i * 2.4;
        const x = z.x + z.r * Math.cos(a) * t;
        const y = z.y + z.r * Math.sin(a) * t * 0.7 - 4 * t * (1 - t) * (23 + (i % 3) * 6);
        rect(g, x, y, 7, 8, '#612481');
        rect(g, x + 1, y - 1, 5, 6, '#d579ee');
        rect(g, x + 2, y, 2, 2, '#fff');
      }
    }
    for (let i = 0; i < (lean ? 3 : 6); i++) {
      const q = (age * 1.73 + i * 0.39) % 1;
      const x = z.x + r * 0.63 * Math.cos(i * 4.6 + 0.5);
      const y = z.y + r * 0.42 * Math.sin(i * 2.1) - q * 7;
      if (q < 0.82) glob(g, x, y, 2 + q * 3, 0);
      else {
        const split = 4 + (q - 0.82) * 20;
        rect(g, x - split, y, 2, 2, '#ffcaff');
        rect(g, x + split, y, 2, 2, '#ffcaff');
        rect(g, x, y - split, 2, 2, '#fff');
      }
    }
  }

  // Complementa o raio e as ramificações de tempest.js. O sinal no chão
  // marca apenas os raios do parceiro e fica preso ao ponto de impacto.
  function charge(g, z, lean) {
    const age = clock - z.startHit;
    const size = z.r;
    if (age < 0) {
      const f = 1 - clamp(-age / 0.22, 0, 1);
      oval(g, z.x, z.y, size * f, size * f * 0.56, '#2f285567');
      g.beginPath();
      g.setLineDash([5, 4]);
      g.lineDashOffset = -f * 28;
      g.ellipse(z.x, z.y, size, size * 0.6, 0, 0, TAU);
      stroke(g, 2, '#fff78d');
      for (let i = 0; !lean && i < 4; i++) {
        const a = i * TAU / 4 + f * 2;
        rect(g, z.x + size * Math.cos(a), z.y + size * Math.sin(a) * 0.6 - 20 * (1 - f), 3, 5, '#ffffb2');
      }
      return;
    }
    const f = clamp(age / (z.until - z.startHit), 0, 1);
    g.globalAlpha *= 1 - f;
    oval(g, z.x, z.y, size * 0.93, size * 0.49, '#4f2948a3');
    g.beginPath();
    for (let i = 0; i < 7; i++) {
      const angle = i * TAU / 7 + z.x;
      g.moveTo(z.x, z.y);
      for (let j = 1; j <= 4; j++) {
        const a = angle + (j % 2 ? 0.22 : -0.05), d = 0.31 * j * size;
        g.lineTo(Math.round(z.x + Math.cos(a) * d), Math.round(z.y + Math.sin(a) * d * 0.57));
      }
    }
    stroke(g, 4, '#5b3137');
    stroke(g, 2, f < 0.36 ? '#fffece' : '#fd9f36');
    if (age < 0.065 && !lean) {
      g.globalAlpha *= 0.73 * (1 - age / 0.065);
      oval(g, z.x, z.y - 5, size, size * 0.63, '#fff5ac');
    }
  }

  function paint(g, z) {
    const underBolt = z.key === 'thunder' && z.from && !z.fork;
    if (!underBolt && (z.paint || (z.key !== 'vine' && z.key !== 'gust' && z.key !== 'sludge'))) return false;
    const age = clock - z.born, lean = lightEffects();
    g.save();
    if (underBolt) charge(g, z, lean);
    else if (z.key === 'vine') whip(g, z, age, lean);
    else if (z.key === 'gust') gale(g, z, age, lean);
    else sludge(g, z, age, lean);
    g.restore();
    return !underBolt;
  }
  return { paint, lob, flight };
})();
