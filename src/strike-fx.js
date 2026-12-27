// Contato, voo e aterrissagem usam somente a pose e o relógio de cada campo.
// Os golpes com um desenho próprio, inclusive a joelhada sem alvo, têm prioridade.
const strikeFx = (() => {
  function sparks(g, r, t, color, lean) {
    const n = lean ? 5 : 9;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + 0.25;
      const d = r * (0.44 + t * (i % 2 ? 0.92 : 0.61));
      const x = d * Math.cos(a), y = d * Math.sin(a);
      const w = 2 + Math.ceil(3 * (1 - t));
      rect(g, x - w / 2, y - w / 2, w, w, color);
      rect(g, x - 1, y - 1, 2, 2, '#fff');
    }
  }

  // Uma lâmina curva com a borda em duas cores e um ponto de luz na ponta.
  function slash(g, r, t, edge, center, lean) {
    const end = Math.min(1, 0.38 + 2.2 * t);
    const start = Math.max(0, (t - 0.46) * 1.74);
    const a = (start - 0.5) * 1.68, b = (end - 0.5) * 1.68;
    pulseArc(g, -r, 0, r, a, b, edge, 7);
    pulseArc(g, -r, 0, r, a, b, center, 3);
    const x = r * (Math.cos(b) - 1), y = r * Math.sin(b);
    rect(g, x - 2, y - 2, 5, 5, '#fff');
    if (!lean) {
      rect(g, x - 7, y, 14, 1, '#fff');
      rect(g, x, y - 7, 1, 14, '#fff');
    }
  }

  function claws(g, z, t, lean) {
    const dark = z.key === 'dex_beatUp';
    const sign = dark && Math.round(z.delay / 0.07) % 2 ? -1 : 1;
    g.scale(sign, 1);
    g.rotate(dark ? -0.76 : z.angle);
    if (!lean) glow(g, 0, 0, z.r * 1.45, z.k, 0.72);
    for (let i = -1; i <= 1; i++) {
      g.save();
      g.translate(z.r * (0.35 * i + 0.1), i * -2);
      slash(g, z.r * (i ? 1.21 : 1.55), t, dark ? '#291c44' : '#9c4137', dark ? '#e78cff' : '#fff9cc', lean);
      g.restore();
    }
  }

  // A máscara fecha os olhos durante a reverência e os abre no corte.
  function mask(g, r, t, strike) {
    const width = r * (strike ? 0.69 : 0.53 + 0.15 * t);
    const blink = strike ? 1 : 1 - t;
    g.save();
    g.translate(0, -r * (strike ? 0.24 + 0.5 * t : 0.62 - 0.38 * t));
    g.scale(width / 8, width / 8);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      for (let x = 0; x < 8; x++) {
        const y = -3 - Math.floor(x / 2), h = 8 + Math.floor(x / 2) - Math.floor(x * x / 10);
        rect(g, x, y, 1, h, '#290e40');
        rect(g, x, y, 1, 1, x < 5 ? '#bb6ef8' : '#f2b3ff');
        if (x > 0 && x < 6) rect(g, x, -Math.floor(x / 2), 1, 1 + Math.round(blink), strike ? '#ff4089' : '#ebbcff');
      }
      rect(g, 1, 2, 2, 1, '#ffd2fe');
      g.restore();
    }
    g.restore();
  }

  function trick(g, z, t, lean) {
    const r = z.r;
    if (!lean) glow(g, 0, 0, r * 1.54, z.k, 0.85);
    mask(g, r, t, true);
    g.rotate(0.8);
    slash(g, r * 1.8, 0.12 + 0.85 * t, '#591856', '#ff7fc8', lean);
  }

  // A batida curta usa o mesmo martelo da queda, em escala menor.
  function hammer(g) {
    rect(g, -51, -15, 53, 11, '#37263c');
    rect(g, -49, -12, 36, 5, '#a45b61');
    for (let x = -44; x < -21; x += 7) rect(g, x, -13, 3, 7, '#ffd39b');
    rect(g, -18, -32, 36, 43, '#362b52');
    rect(g, -15, -28, 30, 32, '#a43b80');
    rect(g, -13, -28, 24, 25, '#ec78aa');
    rect(g, -10, -28, 5, 25, '#ffd3da');
    for (const y of [-32, -2]) {
      rect(g, -22, y, 44, 11, '#362b52');
      rect(g, -19, y + 2, 38, 7, '#8ca6cc');
      rect(g, -19, y + 2, 30, 3, '#effbff');
      for (const x of [-14, 10]) rect(g, x, y + 3, 4, 4, '#4d4878');
    }
    rect(g, -2, -20, 4, 12, '#fff4cd');
    rect(g, -6, -16, 12, 4, '#fff4cd');
  }

  function tap(g, z, t, lean) {
    const f = Math.min(1, 2.7 * t);
    g.rotate(z.angle);
    if (!lean) sparks(g, z.r, t, '#ffbfe5', true);
    g.translate(-z.r, 0);
    g.rotate(-0.88 * (1 - f) - 0.35 * Math.max(0, t - 0.42));
    g.translate(z.r, 0);
    g.scale(z.r / 32, z.r / 32);
    hammer(g);
  }

  function kick(g, z, t, lean) {
    const high = z.key === 'dex_highJumpKick';
    const r = z.r;
    if (z.icon === 'dex_dash') {
      // O salto já traz a altura e o sentido da trajetória.
      oval(g, 0, p.y - z.y + 3, 15, 5, '#17192d62');
      g.rotate(z.angle ?? p.angle);
      for (let i = -1; i <= 1; i++) {
        const d = 27 + 12 * Math.sin(Math.PI * t) - 5 * i * i;
        rect(g, -d, i * 7, d - 3, 4, '#e16338');
        rect(g, -d + 6, i * 7, d - 9, 2, '#ffe38c');
      }
      stamp(g, 'eventBoot', z.k, 3, 0, 32, (t - 0.5) * (high ? 2.4 : 1.25));
      return;
    }
    g.scale(1, 0.62);
    const radius = r * (0.38 + 0.64 * t);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + t * 0.35;
      pulseArc(g, 0, 0, radius, a, a + 1.1, '#cf4225', 7);
      pulseArc(g, 0, 0, radius, a, a + 1.1, '#fff5aa', 3);
    }
    sparks(g, r, t, '#ffa03b', lean);
    g.scale(1, 1 / 0.62);
    stamp(g, 'eventBoot', z.k, 0, -r * (1 - t) * 0.35, high ? 42 : 37, 0.4);
  }

  function hand(g, z, t, lean) {
    const r = z.r;
    const punch = z.key === 'dex_dynamicPunch';
    const thrust = Math.min(1, t * 3.5);
    g.rotate(z.angle ?? angle(p, z));
    if (!lean) glow(g, 0, 0, 1.5 * r, z.k, 0.83);
    if (punch) {
      sparks(g, r, t, '#f67028', lean);
      for (let i = 0; i < 7; i++) {
        g.rotate(TAU / 7);
        const d = r * (0.3 + 0.66 * thrust);
        rect(g, d * 0.4, -2, d * 0.6, 4, '#ffe18b');
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const d = r * (0.55 + t * 0.48 + i * 0.29);
        pulseArc(g, -r * 0.45, 0, d, -0.91, 0.91, i ? '#ff9925' : '#fff7c6', i ? 3 : 6);
      }
    }
    const x = r * (thrust - 1) * 0.52;
    if (punch) {
      stamp(g, 'blastGlove', 1, x, 0, r * (1.35 - 0.21 * t), 0.33 * (t - 0.5));
    } else {
      stamp(g, 'auraPalm', 2, x, 0, r * (1.4 + 0.46 * thrust), -0.24 * (1 - thrust));
      const w = 3 + 6 * (1 - thrust);
      rect(g, x - 6 - w, -1, 2 * w, 3, '#fff');
      rect(g, x - 7, -w, 3, 2 * w, '#fff');
    }
  }

  function swing(g, z, t, lean) {
    const bone = z.key === 'dex_boneRush';
    const r = z.r;
    g.rotate(z.angle);
    g.translate(-r * 1.45, 0);
    const head = -0.8 + Math.min(1, 1.8 * t) * 1.58;
    pulseArc(g, 0, 0, r * 1.78, head - 0.87, head, bone ? '#e99d4788' : '#f9b07680', r * 0.61);
    pulseArc(g, 0, 0, r * 1.92, head - 1.36, head, '#fff5c2', 2);
    g.rotate(head);
    if (bone) {
      // Um osso claro distingue a arma mesmo contra os cortes da mesma cor.
      const end = Math.round(r * 2.12), grip = Math.round(r * 0.32);
      rect(g, grip, -5, end - grip, 10, '#512e31');
      for (let layer = 0; layer < 2; layer++) {
        const w = 7 - layer * 2;
        const color = layer ? '#ffe6ac' : '#512e31';
        for (const x of [grip, end]) for (const y of [-4, 4]) pixoval(g, x, y, w, w, color);
      }
      rect(g, grip, -3, end - grip, 6, '#f9d49c');
      rect(g, grip, -3, end - grip, 3, '#fffbd5');
      rect(g, end - 2, -7, 5, 3, '#fff');
    } else {
      for (let i = 1; i <= 6; i++) {
        const y = -Math.sin(i * 0.72 - t * 4) * r * 0.28;
        const w = r * (0.17 + i * 0.047);
        pixoval(g, r * i * 0.31, y, w, w, '#5d3948');
        pixoval(g, r * i * 0.31, y - 1, w - 2, w - 2, i % 2 ? '#f2a369' : '#ffe3a4');
      }
    }
    if (!lean) stamp(g, 'star', z.k, 2.15 * r, 0, 18 * Math.sin(Math.PI * t), t);
  }

  function bite(g, z, _t, lean) {
    const r = z.r;
    const snap = z.startHit - z.born;
    const gap = Math.min(1, Math.abs(clock - z.startHit) / snap) * r * 0.63;
    for (const side of [-1, 1]) {
      g.save();
      g.scale(1, side);
      g.translate(0, -gap);
      pulseArc(g, 0, 0, r, Math.PI + 0.3, TAU - 0.3, '#474428', 6);
      pulseArc(g, 0, 0, r, Math.PI + 0.3, TAU - 0.3, '#d8ed54', 3);
      for (const i of [-1, 1]) {
        const x = r * 0.69 * i;
        for (let j = 0; j < 4; j++) rect(g, x - 4 + j, -r * 0.76 + j * 3, 8 - j * 2, 3, '#fffddd');
      }
      g.restore();
    }
    if (clock >= z.startHit) {
      const age = (clock - z.startHit) / (z.until - z.startHit);
      const dx = p.x - z.x, dy = p.y - z.y;
      for (let i = 0; i < (lean ? 1 : 3); i++) {
        const f = Math.min(1, age * 1.34 - i * 0.16);
        if (f <= 0) continue;
        const x = dx * f, y = dy * f - 16 * Math.sin(f * Math.PI);
        if (!lean) glow(g, x, y, 13, 0, 0.8);
        stamp(g, 'heart', 0, x, y, i ? 9 : 14);
      }
    }
  }

  function air(g, z, t, lean) {
    const r = z.r;
    if (z.key === 'dex_aerialAce') {
      g.rotate(z.angle - 0.83);
      for (let i = 0; i < 2; i++) {
        g.translate(r * 0.22, 0);
        slash(g, r * (i ? 1.1 : 1.7), t, '#3865b0', i ? '#a4ecff' : '#fff', lean);
      }
      return;
    }
    g.scale(Math.sign(z.angle), 1);
    g.rotate(1.3 * t - 0.65);
    // As pontas das penas varrem lados opostos na passagem de cada asa.
    for (let i = 0; i < 4; i++) {
      const d = r * (1.24 - i * 0.17);
      const a = -1.5 + i * 0.35;
      pulseArc(g, -r * 0.66, r * 0.5, d, a, 0.32, '#2c5292', 8);
      pulseArc(g, -r * 0.66, r * 0.5, d, a, 0.29, i % 2 ? '#c3e8ff' : '#fff', 5);
    }
    if (!lean) slash(g, r * 1.1, t, '#5badf5', '#fff', false);
  }

  const fields = {
    dex_beatUp: claws, dex_falseSurrender: trick, dex_gigatonHammer: tap, dex_highJumpKick: kick, dex_jumpKick: kick,
    dex_forcePalm: hand, dex_dynamicPunch: hand, dex_flail: swing, dex_boneRush: swing,
    dex_leechLife: bite, dex_furySwipes: claws, dex_aerialAce: air, dex_dualWingbeat: air,
  };
  function paint(g, z) {
    if (z.paint) return false;
    const draw = fields[z.key];
    if (!draw) return false;
    const life = z.until - z.born;
    const t = (clock - z.born) / life;
    g.save();
    // Em contatos de 60 ms a atenuação padrão já começaria antes do golpe.
    if (life < 0.08) g.globalAlpha = Math.min(1, (1 - t) * 2);
    g.translate(Math.round(z.x), Math.round(z.y));
    draw(g, z, t, lightEffects());
    g.restore();
    return true;
  }
  return { paint, mask, hammer };
})();
