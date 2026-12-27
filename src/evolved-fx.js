// Efeitos desenhados na grade do cenário. Só a renderização consulta o relógio.
// Um atlas pequeno por motivo, reaproveitado para todas as áreas e direções.
const evolvedFx = (() => {
  function sheet(w, h, count, paint) {
    let image;
    return (g, frame, x, y, width, height = width * h / w) => {
      if (!image) {
        image = cv(w * count, h);
        const c = image.getContext('2d');
        for (let i = 0; i < count; i++) {
          c.save();
          c.translate(i * w, 0);
          c.beginPath();
          c.rect(0, 0, w, h);
          c.clip();
          paint(c, i, TAU * i / count);
          c.restore();
        }
      }
      g.drawImage(image, (frame % count) * w, 0, w, h, Math.round(x - width / 2), Math.round(y - height / 2),
        Math.max(1, Math.round(width)), Math.max(1, Math.round(height)));
    };
  }
  const fire = ['#771437', '#d42c22', '#ff6e12', '#ffcc30', '#fffeb9', '#ffffff'];
  const spirit = ['#272149', '#5032bb', '#445aff', '#63caff', '#dcfeff', '#ffffff'];
  const coal = ['#611b33', '#a92521', '#ef4922', '#ff7b22', '#ffad42', '#ffe582'];
  const frame = (rate = 13, offset = 0) => Math.floor(clock * rate + offset);
  // Leitura por linhas de um pavio que oscila, com a cor mais quente junto à base.
  function tongue(c, x, y, width, height, phase, colors) {
    for (let row = 0; row < height; row++) {
      const f = row / height;
      const mid = x + Math.round(width * f * (0.43 * Math.sin(7 * f + phase) + 0.29 * Math.sin(phase)));
      const r = Math.round(width * Math.sin((0.18 + f * 0.82) * Math.PI) * (1 - 0.72 * f));
      rect(c, mid - r - 1, y - row, r * 2 + 3, 1, colors[0]);
      if (!r) continue;
      rect(c, mid - r, y - row, r * 2 + 1, 1, colors[2]);
      if (r < 2) continue;
      rect(c, mid - r + 1, y - row, r * 2 - 1, 1, colors[3]);
      if (f < 0.5 && r >= 3) rect(c, mid - r + 2, y - row, r * 2 - 3, 1, colors[4]);
    }
  }
  const flame = sheet(24, 28, 6, (c, i, phase) => {
    tongue(c, 5, 24, 5, 15 + Math.round(3 * Math.sin(phase)), phase + 1, fire);
    tongue(c, 18, 24, 5, 17 - Math.round(4 * Math.sin(phase)), -phase, fire);
    tongue(c, 12, 25, 7, 23 + Math.round(2 * Math.cos(phase)), phase, fire);
    rect(c, 9, 22, 6, 2, fire[5]);
    rect(c, 2 + i, 10 - i, 2, 2, fire[3]);
    rect(c, 20 - i, (i * 3) % 10 + 2, 1, 2, fire[4]);
  });
  const wisp = sheet(22, 26, 6, (c, i, phase) => {
    tongue(c, 11, 23, 9, 21 + Math.round(2 * Math.sin(phase)), phase, spirit);
    // Dos dois lados sobem pequenas fagulhas que contornam o núcleo.
    for (const sign of [-1, 1]) {
      const dx = sign * Math.round(8 + Math.cos(phase + sign));
      const y = 13 + Math.round(4 * Math.sin(phase) * sign);
      rect(c, 10 + dx, y, 3, 4, spirit[1]);
      rect(c, 11 + dx, y - 2, 2, 5, spirit[3]);
    }
    rect(c, 8, 17, 7, 2, '#ffffff');
    rect(c, 10, 14, 2, 8, '#ffffff');
  });
  // Cada chama viaja com o próprio centro de acerto. A cauda esfria antes do núcleo.
  function fireball(colors) {
    return sheet(26, 22, 5, (c, i, phase) => {
      for (let row = -9; row <= 9; row++) {
        const r = Math.round(Math.sqrt(81 - row * row));
        const x = 15 - r;
        const flicker = Math.round(2 + 2 * Math.sin(phase + row * 1.34));
        rect(c, x - flicker - 1, 11 + row, 2 * r + flicker + 3, 1, colors[0]);
        rect(c, x - flicker, 11 + row, 2 * r + flicker + 1, 1, colors[1]);
        if (r < 4) continue;
        rect(c, x - flicker + 2, 11 + row, r * 2 + flicker - 2, 1, colors[2]);
        if (r < 7) continue;
        rect(c, x + 3, 11 + row, r * 2 - 5, 1, colors[3]);
        if (Math.abs(row) <= 4) rect(c, x + 5 - flicker, 11 + row, r * 2 - 9 + flicker, 1, colors[4]);
      }
      rect(c, 15, 9, 5, 4, colors[5]);
    });
  }
  const hotBall = fireball(fire), blueBall = fireball(spirit);
  // A faixa de fogo vem de cada projétil, sem unir trajetórias que já se separaram.
  function jetTrail(colors) {
    return sheet(39, 22, 5, (c, i, phase) => {
      for (let row = -9; row <= 9; row++) {
        const r = Math.sqrt(81 - row * row), right = Math.round(29 + r);
        const wave = Math.sin(phase + row * 1.34);
        const left = Math.round(25 - r * (2.15 + 0.54 * wave));
        rect(c, left, 11 + row, right - left + 1, 1, colors[1]);
        if (r < 4) continue;
        rect(c, left + 2, 11 + row, right - left - 3, 1, colors[2]);
        if (r < 6) continue;
        rect(c, left + 6, 11 + row, right - left - 10, 1, colors[3]);
        if (r >= 8) rect(c, left + 9, 11 + row, right - left - 15, 1, colors[4]);
      }
      rect(c, 25, 10, 5 + i, 2, colors[5]);
      rect(c, 2 + i, 2, 2, 1, colors[3]);
      rect(c, 8 - i, 18, 4, 2, colors[2]);
    });
  }
  const hotJet = jetTrail(fire), warmJet = jetTrail(coal);
  const smoke = sheet(26, 22, 5, (c, i, phase) => {
    pixoval(c, 11, 12, 9, 6, '#4d344a');
    pixoval(c, 9, 9, 6, 6, '#76505a');
    pixoval(c, 15, 8 + Math.round(Math.cos(phase)), 8, 6, '#92645e');
    pixoval(c, 13, 8, 6, 4, '#bc8470');
    rect(c, 9 + i, 11, 3, 3, '#faab64');
    rect(c, 7 - i, 16 - 2 * i, 2, 2, '#ffe792');
  });
  const scorch = sheet(45, 45, 1, c => {
    pixoval(c, 22, 22, 22, 20, '#65143544');
    pixoval(c, 22, 22, 17, 16, '#46173573');
    for (let i = 0; i < 37; i++) {
      const x = 22 + Math.sqrt(i) * 3 * Math.cos(2.4 * i);
      const y = 22 + Math.sqrt(i) * 3 * Math.sin(2.4 * i);
      rect(c, x - 2, y, 4, 2, '#45162f7c');
      rect(c, x, y, 2, 1, i % 3 ? '#c43d2a' : '#ff9336');
    }
  });

  function plume(g, z) {
    const t = (clock - z.born) / (z.until - z.born);
    const lite = lightEffects();
    g.globalAlpha *= Math.min(1, (1 - t) * 4);
    g.translate(Math.round(z.x), Math.round(z.y));
    g.rotate(z.angle - Math.PI / 2);
    const d = z.r * 2.7, phase = frame(21, z.born * 10);
    if (t < 0.81) {
      if (!lite) glow(g, 0, 0, d * 0.88, 1, 0.74);
      const jet = t < 0.51 ? hotJet : warmJet;
      const length = Math.min(4.2 * z.r, Math.hypot(z.x - z.origin.x, z.y - z.origin.y) + z.r);
      jet(g, phase, z.r - length * 0.5, 0, length, d * 0.84);
      if (t < 0.45) rect(g, -z.r * 0.9, -2, z.r * 1.2, 4, '#fffed3');
    }
    if (t > 0.64) {
      g.globalAlpha *= Math.min(1, (t - 0.64) * 5) * 0.75;
      smoke(g, phase, z.r * 0.16, 0, d);
    }
  }

  function ground(g, f) {
    const life = f.until - clock;
    const fade = Math.min(1, life * 2);
    const count = lightEffects() ? 5 : 9;
    g.save();
    g.globalAlpha *= fade;
    scorch(g, 0, f.x, f.y, f.r * 2);
    glow(g, f.x, f.y, f.r * 1.35, 1, 0.55);
    for (let i = 0; i < count; i++) {
      const a = i * 2.4, r = f.r * 0.86 * Math.sqrt(i / count);
      flame(g, frame(14, i * 2), f.x + Math.cos(a) * r, f.y + Math.sin(a) * r - 7,
        (0.62 + fade * 0.38) * Math.min(32, 14 + f.r * 0.18 + 3 * Math.sin(i + clock * 16)));
    }
    g.restore();
  }

  function lantern(g, w) {
    const lite = lightEffects();
    const age = w.s.duration - (w.until - clock);
    const grow = Math.min(1, age * 10, (w.until - clock) * 4);
    const f = frame(12, w.until * 4);
    g.save();
    g.globalAlpha *= grow;
    if (w.bonfire) {
      const r = 30 * shotScale * w.s.area;
      scorch(g, 0, w.x, w.y, r * 2);
      glow(g, w.x, w.y - 12, r, 1, 0.9);
      const count = lite ? 5 : 9;
      for (let i = 0; i < count; i++) {
        const a = i * TAU / count + clock * 0.45;
        const x = w.x + 0.84 * r * Math.cos(a), y = w.y + 0.84 * r * Math.sin(a);
        flame(g, f + i, x, y - 5, 15 + 4 * Math.sin(i + clock * 10));
      }
      flame(g, f, w.x, w.y - 18, 48);
    } else {
      const y = w.y - 16 + 4 * Math.sin(clock * 6 + w.until);
      pixoval(g, w.x, w.y + 2, 11, 2, '#1716455f');
      glow(g, w.x, y, 28, 5, 0.95);
      wisp(g, f, w.x, y, 26);
    }
    g.restore();
  }

  function wispShot(g, b) {
    const blue = b.k === 5, colors = blue ? spirit : fire;
    const f = frame(19, b.age * 8);
    g.save();
    g.translate(Math.round(b.x), Math.round(b.y));
    g.rotate(Math.atan2(b.vy, b.vx));
    if (!lightEffects()) {
      glow(g, 0, 0, b.r * 2.9, b.k, 0.78);
      for (let i = 1; i < 5; i++)
        rect(g, -b.r * (1 + i * 0.55), 3 * Math.sin(i * 2 + b.age * 24), 6 - i, 3, colors[5 - i]);
    }
    (blue ? blueBall : hotBall)(g, f, -2, 0, b.r * 2.8);
    g.restore();
  }

  function spin(g, j) {
    const a = orbAngle(j), r = orbitRadius(j), dir = outerOrb(j) ? -1 : 1;
    const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
    const size = p.orbitState.area;
    const lite = lightEffects();
    g.save();
    const alpha = g.globalAlpha * Math.min(1, (p.orbitState.active - clock) * 8);
    // A curva acompanha inclusive o segundo anel, que gira em sentido contrário.
    for (let i = lite ? 5 : 9; i > 0; i--) {
      const t = i / (lite ? 6 : 10), b = a - dir * t * 0.94;
      g.globalAlpha = alpha * (1 - t);
      const u = p.x + Math.cos(b) * r, v = p.y + Math.sin(b) * r;
      hotBall(g, frame(15, i), u, v, (1 - 0.75 * t) * 23 * size);
      if (!lite && i % 2) rect(g, u + 4, v - 5 - t * 20, 3, 3, fire[3]);
    }
    g.globalAlpha = alpha;
    glow(g, x, y, 24 * size, 1, 0.8);
    flame(g, frame(16, j), x, y - 4, 27 * size);
    g.restore();
  }

  // O anel fica vazado depois do estouro, para o jogador enxergar o centro da explosão.
  const shock = sheet(96, 96, 10, (c, i) => {
    const t = i / 9;
    const hot = i < 4;
    if (hot) {
      pixoval(c, 48, 48, 42, 42, '#f9442488');
      pixoval(c, 48, 48, 33, 32, '#ffab2dba');
      pixoval(c, 48, 48, 26 - i * 5, 26 - i * 5, '#fffcca');
    }
    for (let j = 0; j < 300; j++) {
      const a = j * TAU / 300;
      const radius = 43 + (1 - t) * (Math.sin(a * 17) + Math.cos(a * 11));
      const x = Math.cos(a), y = Math.sin(a);
      const width = Math.round(2 + (1 - t) * 3);
      rect(c, 46 + radius * x, 46 + radius * y, width, width, hot ? fire[2] : fire[1]);
      rect(c, 47 + (radius - 1) * x, 47 + (radius - 1) * y, 2, 2, hot ? fire[5] : fire[3]);
      if (i > 2 && j % 5 < 3)
        rect(c, 48 + (radius - 3 - t * 9) * x, 48 + (radius - 3 - t * 9) * y, 1, 1, fire[4]);
    }
  });
  function dash(g) {
    if (!embers.length && !p.dash && !blast) return;
    const lite = lightEffects(), alpha = g.globalAlpha;
    g.save();
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i], fade = 1 - (clock - e.t) / 0.32;
      // Use a hora de criação, para que a chama não salte quando o rastro encurta.
      const index = Math.round(e.t * 90);
      if (index % (lite ? 4 : 2)) continue;
      g.globalAlpha = alpha * fade;
      pixoval(g, e.x, e.y + 2, 12, 4, '#4f153592');
      flame(g, frame(15, index), e.x, e.y - 11, 12 + 19 * fade);
      if (!lite && index % 6 === 0) {
        g.globalAlpha *= 0.4;
        draw(g, p.id, e.x, e.y, 32 + p.form * 6, { moving: true, walk: e.t * 2, angle: e.angle });
      }
    }
    g.globalAlpha = alpha;
    if (p.dash) {
      const x = p.x, y = p.y - 12, r = 26 + 4 * p.form;
      glow(g, x, y, r * 1.85, 1, 0.85);
      hotBall(g, frame(21), x, y, r * 2.7);
      const count = lite ? 5 : 8;
      for (let i = 0; i < count; i++) {
        const a = i * TAU / count + p.dash.t * 15;
        flame(g, frame(19, i), x + r * Math.cos(a), y + r * Math.sin(a), 14 + (i % 3) * 3);
      }
    }
    if (blast) {
      const { x, y, t, radius } = blast;
      const u = clamp((clock - t) / 0.54, 0, 1), r = radius * (1 - 0.86 * (1 - u) ** 4);
      g.globalAlpha = alpha * Math.min(1, (1 - u) * 2.6);
      glow(g, x, y, r * 1.25, 1, 1 - u);
      shock(g, Math.min(9, Math.floor(u * 10)), x, y, 2.16 * r);
      const count = lite ? 9 : 17;
      for (let i = 0; i < count; i++) {
        const a = i * TAU / count;
        const d = r * (0.74 + 0.11 * Math.sin(i * 4));
        const size = (32 + 9 * Math.cos(i * 13)) * (1 - u * 0.66);
        const plume = u < 0.55 || i % 2 ? flame : smoke;
        plume(g, frame(19, i), x + d * Math.cos(a), y + d * Math.sin(a) - 22 * u, size);
      }
    }
    g.restore();
  }

  function starFire(g, z) {
    const age = clock - z.born;
    const r = z.r * Math.min(1, 0.3 + age * 14, (z.until - clock) * 9);
    if (r < 1) return;
    scorch(g, 0, z.x, z.y, r * 1.86);
    if (!lightEffects()) glow(g, z.x, z.y, r * 1.65, 1, 0.77);
    flame(g, frame(15, z.born * 8), z.x, z.y - r * 0.4, r * 1.6);
  }
  return { plume, ground, lantern, wispShot, spin, dash, starFire };
})();
