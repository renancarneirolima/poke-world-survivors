// Poses dos golpes naturais dos parceiros. O movimento e a direção vêm do
// disparo ou da área de contato. O desenho não mantém temporizadores próprios.
const partnerFx = (() => {
  const ivory = '#fffde2', aqua = '#9bf8ff';
  function star(g, x, y, d, color = ivory) {
    rect(g, x - d, y - 1, 2 * d + 1, 3, color);
    rect(g, x - 1, y - d, 3, 2 * d + 1, color);
    rect(g, x - 1, y - 1, 3, 3, '#fff');
  }
  // Lâmina de concha com nervuras e um reflexo que corre pela borda.
  const scallop = pixelFx.sheet(21, 21, 6, (x, y, a) => {
    const u = x + 8, r = Math.hypot(u, y), theta = Math.atan2(y, u);
    const rib = Math.cos(theta * 19);
    const edge = 16 + rib - 4 * theta * theta - r;
    if (u < 0 || edge < 0 || Math.abs(y) > u * 1.16 + 1) return;
    if (edge < 1.3 || u < 2 || Math.abs(y) > u + 1) return '#19386c';
    if (edge < 3 || Math.abs(theta - Math.sin(a) * 0.6) < 0.11) return ivory;
    return rib > 0.3 ? '#cffaff' : rib > -0.7 ? '#5ecded' : '#2578ba';
  });
  const evilEye = pixelFx.sheet(23, 19, 8, (x, y, a) => {
    const q = Math.abs(x), edge = Math.abs(y) + q * q / 16;
    const lid = 5 - 4 * Math.max(0, Math.cos(a));
    if (edge > 7) {
      const tail = Math.abs(x + 2 * Math.sin(a + y * 0.5));
      if (tail > 7 && tail < 10 && y < -3) return '#d482fb';
      return;
    }
    if (edge > lid) return edge > 6 ? '#b454dc' : '#34204f';
    if (q <= 1) return x === 0 && y === -1 ? ivory : '#232046';
    return edge < 3 ? '#ffe891' : '#ff5d85';
  });
  // O cabo fica atrás do tronco. A casca e os anéis da madeira giram juntos.
  const mallet = pixelFx.sheet(29, 29, 4, (x, y, a) => {
    const v = y + 4;
    const end = Math.hypot((x - 7) * 1.45, v);
    if (end <= 8) {
      if (end >= 7) return '#492438';
      return end < 2 || Math.abs(end - 4) < 0.8 ? '#b86336' : '#ffd285';
    }
    if (x < 8 && x >= -12 && Math.abs(v) <= 7) {
      if (x === -12 || Math.abs(v) === 7) return '#492438';
      if (x === -9 || x === -8) return v < 1 ? '#b9f264' : '#528338';
      if (v === -5 && Math.abs(x + 4 * Math.sin(a)) < 4) return '#ffce74';
      return v > 3 || (v + Math.round(Math.cos(x * 0.55)) + 9) % 5 === 0 ? '#683340' : '#b96435';
    }
    if (y > 0 && Math.abs(x + 1) < 3) return x === -1 ? '#e69c48' : '#532637';
  });
  function traps(g, key, r, y, lean) {
    const rock = key === 'stones';
    pixoval(g, 0, 4, r * 0.8, r * 0.36, '#24213974');
    for (const i of [-1, 1, 0]) {
      const phase = clock * 4 + i * 2;
      // Mesmo sem as gotas do perfil completo, o veneno pulsa até a ponta.
      const h = r * (i ? 0.85 : 1.35) + (rock ? 0 : 2 * Math.sin(phase));
      const base = (i ? 0 : r * 0.45) + (rock ? y + 3 * Math.sin(phase) : 0);
      const x = i * r * 0.53;
      for (let j = 0; j < 7; j++) {
        const w = Math.round(r * (rock ? 0.39 - 0.085 * Math.abs(j - 4) : 0.06 + j * 0.055));
        const left = x + i * (7 - j) * 0.6 - w, top = base + (j - 7) * h / 7;
        rect(g, left - 1, top, 2 * w + 3, h / 7 + 2, rock ? '#45283c' : '#44204e');
        if (j === 6) continue;
        rect(g, left, top, 2 * w, h / 7, rock ? '#ad5c42' : '#9b39b2');
        rect(g, left, top, w, h / 7, rock ? '#ffbd75' : '#fd8dec');
      }
      if (!lean && !rock) {
        const rise = (clock * 1.3 + i * 0.36 + 1) % 1;
        rect(g, x + 3 * i, base - h - 8 * rise, 3, 3, '#ffbaf5');
      }
    }
    if (!lean && y < -3) star(g, 0, y - r * 0.54, -y);
  }
  function burstDots(g, r, t, color, n, lift = 0) {
    if (lightEffects()) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      const d = r * (0.5 + (i % 4) * 0.14);
      const x = d * Math.cos(a);
      const y = d * Math.sin(a) - lift * Math.sin(Math.PI * t);
      const w = i % 2 ? 4 : 6;
      rect(g, x - 2, y, w, w, color);
      rect(g, x - 2, y, w - 2, 2, ivory);
    }
  }

  // O alcance de Whirlpool é o disco sob o parceiro. O centro continua
  // translúcido para deixar o jogador e a barra de vida visíveis.
  function whirl(g) {
    const r = orbitRadius(), a = orbAngle(0), lean = lightEffects();
    g.save();
    g.translate(Math.round(p.x), Math.round(p.y));
    pulseArc(g, 0, 0, r * 0.78, 0, TAU, '#2888d54a', r * 0.46);
    for (let i = 0; i < (lean ? 2 : 4); i++) {
      const d = r * (0.98 - 0.12 * i);
      const head = a + i * 2.87;
      pulseArc(g, 0, 0, d, head - 2.9, head, '#1753a5a0', 10);
      pulseArc(g, 0, 0, d, head - 2.8, head, '#48bded', 6);
      pulseArc(g, 0, 0, d, head - 1.6, head, aqua, 3);
      stamp(g, 'drop', 2, d * Math.cos(head), d * Math.sin(head), 16, head);
    }
    if (!lean) for (let i = 0; i < 18; i++) {
      const theta = i * 2.4 + a * 0.83;
      const radius = r * (0.68 + 0.33 * Math.sin(i + a));
      rect(g, radius * Math.cos(theta), radius * Math.sin(theta), 3, 3, ivory);
    }
    g.restore();
  }
  function solar(g, z, t, lean) {
    const h = z.r * Math.min(1, 0.4 + 6 * Math.sin(t * Math.PI));
    const len = z.span;
    g.rotate(z.angle);
    rect(g, 0, -h, len, h * 2, '#82cd4590');
    rect(g, 0, -h * 0.71, len, h * 1.42, '#ffdb43');
    rect(g, 0, -h * 0.4, len, h * 0.8, '#ffffc1');
    for (let i = 0; i < (lean ? 4 : 10); i++) {
      const x = len * ((i * 0.39 + 2 * t) % 1);
      const y = (i % 2 ? -1 : 1) * h * (0.8 + 0.44 * Math.sin(i * 4 + t * 21));
      rect(g, x, y, Math.min(23, len - x), 3, i % 3 ? ivory : '#8bed50');
    }
    if (!lean) glow(g, len, 0, z.r * 2.1, 6, 0.9);
    star(g, len, 0, z.r * 1.1);
  }

  function wave(g, z, t, lean) {
    const cold = z.key === 'cold', root = z.key === 'drum', spin = z.key === 'spin';
    const color = cold ? aqua : root ? '#97ea50' : '#ffe885';
    const r = z.r;
    const n = lean ? 6 : 10;
    if (!spin) disk(g, 0, 0, r, color + '22');
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + (spin ? 22 * t : 0.22 * Math.sin(t * 6));
      const x = r * Math.cos(a), y = r * Math.sin(a);
      const sweep = (spin ? 4.5 : 5.6) / n;
      pulseArc(g, 0, 0, r, a, a + sweep, color, 5);
      pulseArc(g, 0, 0, r + 1, a, a + sweep * 0.65, ivory, 2);
      if (root) {
        const d = 9 + 12 * Math.sin(t * Math.PI);
        rect(g, x - 3, y - d, 6, d, '#763d28');
        rect(g, x, y - d, 3, d, '#d28944');
        stamp(g, 'leaf', 0, x + 3, y - d, 15, a);
      } else if (cold) stamp(g, 'iceLance', 2, x, y, 13 + 15 * t, a);
      else if (i % 2) star(g, x, y, 4);
    }
  }
  function weapon(g, z, t, lean) {
    const r = z.r;
    const key = z.key;
    if (key === 'petals') {
      g.rotate(z.angle || 0);
      if (!lean) {
        rect(g, -2 * r, 3, r, 2, '#ffe8c1');
        rect(g, -r, -6, 5, 4, '#ff75b9');
      }
      g.rotate(15 * t);
      pixoval(g, 0, 0, r, r * 0.55, '#a9427e');
      pixoval(g, 1, -1, r * 0.85, r * 0.4, '#ff95bc');
      rect(g, -5, -3, 10, 2, '#ffe7dc');
    } else if (key === 'gyro') {
      g.rotate(clock * 14);
      for (let i = 0; i < 8; i++) {
        g.rotate(TAU / 8);
        rect(g, r - 7, -4, 9, 8, '#2a3958');
        rect(g, r - 7, -2, 8, 4, '#adcce9');
      }
      pulseArc(g, 0, 0, r * 0.62, 0, TAU, '#27365c', 11);
      pulseArc(g, 0, 0, r * 0.62, 0, TAU, '#92b1cb', 7);
      pulseArc(g, 0, 0, r * 0.62, 0, 2, '#fff', 3);
      rect(g, -3, -3, 6, 6, '#a8eaff');
    } else {
      const leaf = key === 'blade';
      g.rotate(z.angle || 0);
      for (let i = 0; i < 2; i++) {
        const d = r * (1.32 - 0.35 * i);
        pulseArc(g, -r * 0.6, 0, d, -0.96, 0.96, leaf ? '#386939' : '#275294', 7);
        pulseArc(g, -r * 0.6, 0, d, -0.96, 0.96, leaf ? '#aff952' : aqua, 4);
      }
      if (leaf) stamp(g, 'leaf', 0, 0, 0, r * 1.7, 0.8);
      else {
        scallop(g, t * 8, 0, 0, r * 1.5);
        if (!lean) for (let i = -2; i <= 2; i++) {
          rect(g, -r * (0.5 + t) - Math.abs(i) * 3, i * r * (0.2 + t * 0.27), 5, 3, aqua);
        }
      }
      star(g, r * 0.64, r * Math.sin(t * 6) * 0.6, 5);
    }
  }

  function ground(g, z, t, lean) {
    const r = z.r, key = z.key;
    if (key === 'stones' || key === 'spikes') {
      const y = -2 - 3 * Math.sin(clock * 5 + z.x);
      traps(g, key, r, y, lean);
    } else if (key === 'rock') {
      oval(g, 0, 0, r, r * 0.63, '#4523368c');
      stamp(g, 'tmBoulder', 6, 0, -r * 0.26, r * 1.45);
      burstDots(g, r * (0.8 + t), t, '#b98757', 11, 12);
    } else {
      const from = key === 'focus' || key === 'thrash' ? 0 : angle(p, z);
      const boot = key === 'kick';
      g.rotate(from);
      if (!lean) glow(g, 0, 0, r * 1.43, z.k, 0.75);
      const x = (Math.min(1, 4 * t) - 1) * r;
      for (let i = -1; i <= 1; i++) rect(g, x - r * 1.32, i * 8, r, 3, '#ffb533');
      stamp(g, boot ? 'eventBoot' : 'eventFist', z.k, x, 0, r * 1.86, boot ? 0.82 - 1.6 * t : 0);
      if (key === 'focus' || key === 'thrash') burstDots(g, r * (0.92 + t), t, '#ee7329', 10);
    }
  }
  function jaws(g, r, gap) {
    for (const side of [-1, 1]) {
      g.save();
      g.scale(1, side);
      g.translate(0, -gap);
      pulseArc(g, 0, 0, r, Math.PI, TAU, '#281738', 8);
      pulseArc(g, 0, 0, r, Math.PI, TAU, '#ab5bba', 4);
      for (let i = -2; i <= 2; i++) {
        const x = i * r * 0.43, y = -r * Math.sqrt(1 - (x / r) ** 2);
        for (let j = 0; j < 5; j++) {
          rect(g, x - 5 + j, y + j * (i % 2 ? 3 : 2), 10 - 2 * j, 4, j ? ivory : '#ac87c6');
        }
      }
      g.restore();
    }
  }
  const areas = {
    solar, drum: wave, cold: wave, spin: wave, petals: weapon, blade: weapon, shell: weapon, gyro: weapon,
    spikes: ground, stones: ground, rock: ground, kick: ground, mach: ground, thrash: ground,
    focus: (g, z, t, lean) => (z.ring ? wave : ground)(g, z, t, lean),
    crunch(g, z, t) {
      jaws(g, z.r, 4 * t);
      burstDots(g, z.r * (0.7 + 0.88 * t), t, '#ea6fb8', 10);
    },
  };
  function paint(g, z) {
    const draw = areas[z.key];
    if (!draw || z.paint || p?.evolved?.[z.key]) return false;
    g.save();
    g.translate(Math.round(z.x), Math.round(z.y));
    draw(g, z, (clock - z.born) / (z.until - z.born), lightEffects());
    g.restore();
    return true;
  }

  // Disparos lineares, teleguiados e bumerangues. Até os rastros seguem a
  // velocidade atual, incluindo o momento em que Psyshock muda de sentido.
  function dart(g, b, r, t, lean) {
    const key = b.moveKey;
    const steel = key === 'cannon', water = key === 'sniper';
    const dark = key === 'shackle';
    const edge = dark ? '#491974' : steel ? '#4579b2' : water ? '#1c72b8' : '#668732';
    const core = dark ? '#da9cfd' : steel || water ? aqua : '#f1fa6c';
    const len = r * (steel || water ? 4 : 2.7);
    rect(g, -len, -2, len, 4, edge);
    rect(g, -len + 3, -1, len, 2, core);
    if (!lean) {
      const d = -len * (0.6 + 0.25 * Math.cos(t * 23));
      rect(g, d, -r * 0.55, r, 2, core);
      rect(g, d - r, r * 0.55, r * 0.68, 2, ivory);
    }
    if (steel || water) {
      pixoval(g, 0, 0, r * 1.1, r * 0.85, edge);
      pixoval(g, 1, -1, r * 0.96, r * 0.71, core);
      pixoval(g, 0, 0, r * 0.88, r * 0.43, ivory);
      if (steel) star(g, 0, 0, r + 4 * Math.sin(t * 19));
    } else {
      for (let i = 0; i < 6; i++) {
        const h = r * (1 - i / 6);
        rect(g, (i - 2) * r / 3, -h, r / 3 + 1, h * 2, edge);
        rect(g, (i - 2) * r / 3, 1 - h, r / 3 + 1, h * 0.75, core);
      }
      for (let i = 0; i < 3; i++) rect(g, -len + i * 2, i * 2 - 6, 3, 12 - i * 4, core);
    }
  }
  function psychic(g, b, r, t, lean) {
    const orb = b.moveKey === 'psyshock';
    if (orb) {
      pixoval(g, 0, 0, r, r, '#461a78');
      pixoval(g, 0, -1, r * 0.84, r * 0.84, '#e361ef');
      pixoval(g, 0, -2, r * 0.51, r * 0.51, '#ffedff');
    }
    for (let i = 0; i < (lean ? 1 : 3); i++) {
      const a = orb ? t * 12 + i * 1.93 : 0;
      const d = r * (orb ? 1.41 : 1 - 0.15 * i);
      const x = orb ? 0 : -i * 0.82 * r;
      g.beginPath();
      g.ellipse(x, 0, d * (orb ? 0.6 : 0.43), d, a, 0, TAU);
      g.lineWidth = orb ? 2 : 3;
      g.strokeStyle = ['#ff9af5', '#9cf9ff', '#bb83ff'][i];
      g.stroke();
      rect(g, x + d * Math.sin(a), -d * Math.cos(a), 3, 3, ivory);
    }
  }
  function spinning(g, b, r, t, lean) {
    const key = b.moveKey;
    if (key === 'mach') {
      for (let i = 0; i < 3; i++)
        pulseArc(g, -i * 6, 0, r, -1.36, 1.36, ['#fffbc7', '#ffcd41', '#de4821'][i], 4);
    } else if (key === 'shuriken') {
      g.rotate(t * 23);
      for (let i = 0; i < 4; i++) {
        g.rotate(Math.PI / 2);
        rect(g, 0, -4, 1.5 * r, 5, '#2069a2');
        rect(g, 2, -2, 1.26 * r, 3, aqua);
        rect(g, r, 0, r * 0.5, 3, '#fff');
      }
      disk(g, 0, 0, r * 0.53, ivory);
      disk(g, 0, 0, r * 0.31, '#438fcc');
    } else if (key === 'flower') {
      const n = lean ? 4 : 6;
      for (let i = 0; i < n; i++) {
        g.rotate(TAU / n);
        pixoval(g, r * 0.65, 0, r * 0.51, r * 0.36, '#ff89b2');
        rect(g, r * 0.76, -2, 3, 3, '#ffe5cb');
      }
      disk(g, 0, 0, r * 0.46, '#ffce31');
      star(g, 0, 0, 4);
    } else {
      for (let i = 0; i < (lean ? 2 : 4); i++) {
        const a = i * 2.4 + t * 7;
        pulseArc(g, 0, 0, r * (0.9 - i * 0.13), a - 1.82, a, '#ccf895', 3);
        stamp(g, 'leaf', 0, r * Math.cos(a), r * Math.sin(a), 20, a + 1.7);
      }
    }
  }
  function round(g, b, r, t, lean) {
    const electric = b.moveKey === 'electro', bubble = b.moveKey === 'aria';
    disk(g, 0, 0, r, electric ? '#ffc323' : bubble ? '#74e3ff69' : '#af4ada');
    pulseArc(g, 0, 0, r, 0, TAU, bubble ? aqua : electric ? '#fff788' : '#5f1c91', 2);
    pulseArc(g, 0, 0, r * 0.77, 3.5, 4.65, ivory, 3);
    if (electric) {
      star(g, 0, 0, r - 2, ivory);
      for (let i = 0; i < (lean ? 2 : 4); i++) {
        g.rotate(Math.PI / 2);
        g.beginPath();
        g.moveTo(r, 0);
        g.lineTo(r + 4, -5);
        g.lineTo(r + 4, -1);
        g.lineTo(r + 9 + 4 * Math.sin(45 * t + i), -4);
        g.strokeStyle = '#fff897';
        g.stroke();
      }
    } else if (bubble) {
      pulseArc(g, 0, 0, r - 2, 0.6, 1.47, '#e39cff', 2);
      star(g, r * Math.cos(t * 6), r * Math.sin(t * 6), 4);
    } else for (let i = 1; i <= 3; i++)
      disk(g, -r * (i * 0.76 + 0.5), r * 0.47 * Math.cos(t * 20 + i * 4), 6 - i, '#d572e6');
  }
  function musical(g, b, r, t) {
    const song = b.moveKey === 'song';
    if (song) stamp(g, 'flame', 1, -r, 0, r * 2.8, -Math.PI / 2);
    else stamp(g, 'heart', 4, 0, 0, r * 2.25, 0.43 * Math.sin(t * 19));
    const x = -3, y = Math.round(Math.sin(t * 17) * 4);
    const ink = song ? '#ffed7e' : '#ff90d7';
    rect(g, x + 4, y - 8, 4, 14, '#58254d');
    rect(g, x + 5, y - 8, 2, 14, ivory);
    rect(g, x + 5, y - 8, 8, 4, ink);
    pixoval(g, x + 1, y + 6, 5, 4, '#58254d');
    pixoval(g, x + 1, y + 5, 4, 3, ivory);
    star(g, -r, y - 4, 3);
  }
  const shots = {
    pins: dart, shackle: dart, sniper: dart, cannon: dart,
    psyshock: psychic, psybeam: psychic, aria: round, electro: round, venom: round,
    mach: spinning, shuriken: spinning, tornado: spinning, flower: spinning,
    song: musical, voice: musical,
    ice(g, b, r, t, lean) {
      const d = Math.min(t * 3, 1);
      if (d > 0.3) oval(g, 0, 3, r * 1.45, r * 0.53, '#94e9ffc9');
      stamp(g, 'iceLance', 2, 0, 0, r * 3, 0);
      if (!lean) star(g, 6 * Math.cos(t * 6), -r * 0.7, 4);
    },
  };
  function draw(g, b) {
    const render = shots[b.moveKey];
    if (!render || b.bad || b.drawMachine || p?.evolved?.[b.moveKey]) return false;
    const t = b.age || 0, lean = lightEffects(), key = b.moveKey;
    g.save();
    g.translate(Math.round(b.x), Math.round(b.y));
    if (!lean) glow(g, 0, 0, b.r * 2.12, b.k, 0.62);
    if (key === 'flower') g.rotate(t * 6);
    else if (key !== 'tornado' && key !== 'aria')
      g.rotate(b.vx || b.vy ? Math.atan2(b.vy, b.vx) : b.angle || 0);
    render(g, b, b.r, t, lean);
    g.restore();
    return true;
  }

  // As preparações compartilham o ponto já escolhido pelo golpe. A carga
  // solar segue o parceiro enquanto as quedas mantêm o destino original.
  function mark(g, v, t, lean) {
    const r = v.r;
    switch (v.key) {
      case 'solar': {
        const d = 5 + r * t;
        g.translate(p.x - v.x, p.y - v.y - 27);
        if (!lean) glow(g, 0, 0, d * 2, 6, 0.88);
        disk(g, 0, 0, d, '#ffbd37');
        disk(g, 0, 0, d * 0.8, ivory);
        for (let i = 0; i < (lean ? 4 : 8); i++) {
          const a = i * 2.4 + 4 * t;
          const dist = d + 34 * ((1 - t + i * 0.37) % 1);
          star(g, dist * Math.cos(a), dist * Math.sin(a), 3);
        }
        break;
      }
      case 'rock':
        oval(g, 0, 0, r * t, r * t * 0.51, '#29204086');
        stamp(g, 'tmBoulder', 6, 0, -r * 0.26 - 122 * (1 - t * t), 1.45 * r, (t - 1) * 2.3);
        break;
      case 'crunch':
        jaws(g, r, (1 - t) * r * 0.89);
        break;
      case 'sniper':
        g.rotate(t * 2);
        for (let i = 0; i < 4; i++) {
          g.rotate(Math.PI / 2);
          pulseArc(g, 0, 0, r * (1.36 - t * 0.41), 0.2, 1.37, aqua, 2);
          rect(g, r * 0.65, -1, 13, 2, ivory);
        }
        star(g, 0, 0, 4);
        break;
      case 'hex':
        evilEye(g, 8 * t, 0, -13 * t, 42 + t * 5);
        burstDots(g, r * (1 + t), t, '#b465f2', 7);
        break;
      case 'future':
        g.scale(1, 0.59);
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6 + t * 4;
          pulseArc(g, 0, 0, r, a, a + 0.9, '#df87ff', 4);
          star(g, r * Math.cos(a), r * Math.sin(a), 5);
        }
        pulseArc(g, 0, 0, r * (1 - t), 0, TAU, ivory, 2);
        break;
      case 'leech':
        g.translate((p.x - v.x) * (1 - t), (p.y - v.y) * (1 - t));
        oval(g, 0, 1, 7, 3, '#14202f72');
        stamp(g, 'seed', 0, 0, -44 * Math.sin(t * Math.PI), 20, t * 8);
        break;
      case 'eruption':
      case 'brine':
      case 'hammer':
        oval(g, 0, 0, r * 0.83, r * 0.45, tones[v.k][2] + '55');
        if (v.key === 'hammer') {
          g.translate(0, (t * t - 1) * 68);
          g.rotate(-1.21 * (1 - t));
          mallet(g, t * 5, 0, 0, 64);
          if (!lean) stamp(g, 'leaf', 0, -20, -18 - t * 19, 17, 4 * t);
        } else burstDots(g, r * (1.17 - 0.65 * t), t, v.key === 'brine' ? aqua : '#ff8a28', 8, 8);
        break;
      default: return false;
    }
    return true;
  }
  // Brine sobe num jato central que se divide em arco. A água mais antiga
  // já cai nas bordas enquanto a espuma ainda sobe no centro.
  function brine(g, r, t, lean) {
    const size = r * Math.min(1, 0.38 + t * 2);
    const h = (48 + r * 0.66) * Math.sin(Math.PI * Math.sqrt(t));
    oval(g, 0, 0, size, size * 0.48, '#2e94e57f');
    for (const side of [-1, 1]) {
      const x = side * size * 0.84;
      const y = -h * 0.58;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(0, -h * 1.15, x, y);
      g.lineWidth = Math.max(3, r * 0.57 * (1 - t));
      g.strokeStyle = '#1675c6';
      g.stroke();
      g.lineWidth *= 0.7;
      g.strokeStyle = '#54d8fe';
      g.stroke();
      g.lineWidth = 3;
      g.strokeStyle = ivory;
      g.stroke();
      for (let i = 0; i < (lean ? 2 : 4); i++) {
        const f = (t + 0.29 * i) % 1;
        const dx = x * (0.6 + 0.83 * f);
        const dy = y * (1 - f) - (11 + i * 6) * 4 * f * (1 - f);
        stamp(g, 'drop', 2, dx, dy, 16 - i * 1.5, side * (f * 2.6 - 0.6));
      }
    }
    rect(g, -4, -h, 8, h, aqua);
    stamp(g, 'drop', 2, 0, -h, 22);
    star(g, -3, -h - 2, 5);
    for (let i = -2; i <= 2; i++) {
      const x = size * i / 3;
      pixoval(g, x, size * 0.2 * Math.cos(i), 6, i % 2 ? 6 : 4, ivory);
    }
  }

  // Eruption abre uma cratera por baixo dos fragmentos incandescentes.
  function eruption(g, r, t, lean) {
    const radius = r * Math.min(1, 0.42 + t * 2.7);
    const height = Math.sin(Math.PI * Math.sqrt(t));
    oval(g, 0, 0, radius, radius * 0.5, '#532129');
    oval(g, 0, 0, radius * 0.83, radius * 0.36, '#ed5018');
    oval(g, 0, 0, radius * 0.66, radius * 0.22, '#ffce26');
    if (!lean) glow(g, 0, -22 * height, r * 1.62, 1, 0.88);
    for (let i = -2; i <= 2; i++) {
      const x = radius * i * 0.27;
      const h = height * (i === 0 ? 69 : 29 + 11 * Math.sin(16 * t + i));
      const w = i === 0 ? 24 : 15;
      const drift = 4 * i + 3 * Math.sin(t * 12 + i);
      const bands = lean ? 4 : 8;
      for (let j = 0; j < bands; j++) {
        const f = j / bands, span = w * (1.24 - f);
        const dx = x + drift * f + (j % 2 ? 1 : -1);
        const y = -h * (j + 1) / bands;
        rect(g, dx - span / 2, y, span, h / bands + 1, '#ed4012');
        rect(g, dx - span / 4, y, span / 2, h / bands + 1, '#ffcf25');
      }
      stamp(g, 'flame', 1, x + drift, -h, w * 1.25, i * 0.14);
    }
    for (let i = 0; i < (lean ? 5 : 10); i++) {
      const f = Math.min(1, t * (1.1 + i % 3 * 0.1));
      const x = Math.cos(i * 2.4) * radius * (0.3 + f * 0.94);
      const y = -4 * f * (1 - f) * (37 + (i % 5) * 14) + 8 * Math.sin(i * 2.4);
      const d = 6 + i % 4;
      rect(g, x, y, d, d, '#5a2329');
      rect(g, x, y + 1, d - 2, d - 3, '#f4460d');
      rect(g, x + 1, y + 2, 3, 2, '#fff283');
    }
  }

  // O olho de Future Sight fecha quando a descarga chega ao solo.
  function future(g, r, t, lean) {
    const open = 1 - Math.min(1, t * 1.48);
    const width = 8 + 12 * Math.sin(t * Math.PI);
    const h = Math.min(148, 92 + r * 0.63);
    const d = r * Math.min(1, 0.26 + 1.64 * t);
    g.save();
    g.scale(1, 0.59);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - t;
      pulseArc(g, 0, 0, d, a, a + 0.92, '#ff89ff', 4);
      star(g, d * Math.cos(a), d * Math.sin(a), 5);
    }
    g.restore();
    rect(g, -width, -h, width * 2, h, '#9a41f487');
    rect(g, -width * 0.46, -h, width * 0.92, h, '#ff85e2');
    rect(g, -3, -h, 6, h, ivory);
    for (let i = 0; i < (lean ? 1 : 3); i++) {
      const q = (t * 1.75 + i / 3) % 1;
      g.beginPath();
      g.ellipse(0, -h * (1 - q), width * (1 + q), 6 + 5 * q, 0, 0, TAU);
      g.lineWidth = 2;
      g.strokeStyle = aqua;
      g.stroke();
    }
    pixoval(g, 0, -h, 28, 4 + 14 * open, '#401256');
    pixoval(g, 0, -h, 23, 2 + 12 * open, ivory);
    if (open > 0.04) {
      pixoval(g, 0, -h, 10, 12 * open, '#d72ba6');
      pixoval(g, 0, -h, 5, 10 * open, '#421764');
      rect(g, -4, -h - 3, 4, 3, ivory);
    }
    star(g, 0, 0, 13 + width);
  }

  function action(g, v, t) {
    const key = v.key;
    if (!key || p?.evolved?.[key]) return false;
    const lean = lightEffects();
    if (v.style === 'mark') return mark(g, v, t, lean);
    if (key === 'hornDrill') {
      const final = v.style === 'ring';
      const r = v.r * (0.28 + t * 0.82);
      if (final) {
        const color = t < 0.25 ? ivory : '#ff7237';
        g.translate(0, -12);
        stamp(g, 'star', 1, 0, 0, v.r * (1.42 - t), t);
        star(g, 0, 0, v.r * (1 - t) * 0.66, color);
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8 + t;
          pulseArc(g, 0, 0, r, a, a + 0.34, i % 2 ? '#ffcc54' : color, 3);
        }
      } else {
        burstDots(g, r, t, '#ffeb90', 6, 16);
      }
      return true;
    }
    const r = v.r, d = r * (1 - (1 - t) ** 3);
    if (v.style === 'cut') {
      if (key === 'lariat') {
        // Os braços extras usam a mesma espessura e um alcance 65% maior.
        const outer = r > 36 * unitScale * (v.width / 8) * 1.2;
        const sweep = (outer ? -1 : 1) * t * v.time * 10;
        g.rotate(sweep);
        rect(g, r * 0.21, -v.width, r * 0.78, v.width * 2, '#371b54');
        rect(g, r * 0.26, -v.width + 2, r * 0.73, v.width * 0.74, '#ad6cc8');
        stamp(g, 'eventFist', 3, r, 0, v.width * 4);
        pulseArc(g, 0, 0, r, outer ? 0 : -0.58, outer ? 0.58 : 0, '#f099ff', 3);
      } else if (key === 'tail') {
        for (let i = 0; i < 8; i++) {
          const a = -0.65 + t * 1.6 - 0.07 * i;
          const x = r * i / 8 * Math.cos(a), y = r * i / 8 * Math.sin(a);
          pixoval(g, x, y, 14 - i, 13 - i, '#3a2357');
          pixoval(g, x, y - 2, 12 - i, 10 - i, i % 2 ? '#bf77fd' : '#9961dc');
        }
      } else if (key === 'sucker') {
        stamp(g, 'eventFist', 5, 0, -13 * t, r * 2.4, -0.56);
        burstDots(g, d, t, '#bc73dc', 9);
      } else return false;
    } else if (key === 'quick' && v.style === 'beam') {
      const x = r * Math.min(1, t * 5);
      for (let i = -2; i <= 2; i++) {
        const w = x * (0.93 - Math.abs(i) * 0.22);
        rect(g, x - w, 5 * i, w, 3, i % 2 ? '#ffcb53' : ivory);
      }
      star(g, x, 0, 7);
    } else if (key === 'hammer' && v.style === 'root') {
      burstDots(g, d, t, '#a16d4a', 13, 27);
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4;
        stamp(g, 'leaf', 0, d * Math.cos(a), d * Math.sin(a), 17, a + 8 * t);
      }
    } else if (v.style === 'ring') {
      if (key === 'future') future(g, r, t, lean);
      else if (key === 'brine') brine(g, r, t, lean);
      else if (key === 'eruption') eruption(g, r, t, lean);
      else if (key === 'aria') {
        // Os fragmentos da bolha sobem enquanto a onda de Aqua Step segue o chão.
        for (let i = 0; i < (lean ? 4 : 8); i++) {
          const a = i * 2.4;
          const x = d * Math.cos(a);
          const y = d * Math.sin(a) - 16 * t;
          const size = (5 + i % 3 * 3) * (1 - t);
          if (size < 3) star(g, x, y, 3);
          else {
            pulseArc(g, x, y, size, 0, TAU, i % 2 ? aqua : '#f7bdff', 2);
            rect(g, x - size * 0.6, y - size * 0.6, 3, 2, ivory);
          }
        }
      } else if (key === 'step' || key === 'roost' || key === 'echoed') {
        const sound = key === 'echoed';
        const color = sound ? '#ffbf55' : key === 'roost' ? ivory : aqua;
        const r0 = sound ? r * t : d;
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6 + 2 * t;
          pulseArc(g, 0, 0, r0, a, a + 0.85, color, 3);
          if (sound) pulseArc(g, 0, 0, r0 * 0.75, a, a + 0.58, ivory, 2);
          else stamp(g, key === 'roost' ? 'wing' : 'drop', v.k, r0 * Math.cos(a), r0 * Math.sin(a), 16, a);
        }
      } else if (key === 'charge' || key === 'self') {
        const radius = key === 'self' ? r * Math.min(1, 2 * t) : d;
        pulseArc(g, 0, 0, radius, 0, TAU, '#f77030', 9);
        pulseArc(g, 0, 0, radius, 0, TAU, '#fff2a1', 4);
        if (!lean) glow(g, 0, 0, radius, 1, 0.86);
        if (key === 'self') {
          for (let i = 0; i < (lean ? 5 : 10); i++) {
            const a = i * 2.4;
            const x = radius * 0.72 * Math.cos(a);
            const y = radius * 0.72 * Math.sin(a) - 24 * t;
            const s = (8 + i % 4 * 3) * (1 + 0.5 * t);
            disk(g, x, y, s, t < 0.32 ? '#ee652f' : '#6a52646e');
            disk(g, x, y - s * 0.33, s * 0.68, t < 0.32 ? '#fff28e' : '#dbb79a6b');
          }
          if (t < 0.31) star(g, 0, 0, radius * 0.66);
        }
        burstDots(g, radius, t, '#f7621e', 15, 18);
      } else return false;
    } else return false;
    return true;
  }
  function movement(g) {
    const lunge = p.lunge;
    const turn = lunge?.options.key === 'turn' && !p.evolved.turn;
    const wheel = p.moves.trail && !p.evolved.trail && p.moving && !p.hidden;
    if (!turn && !wheel) return false;
    g.save();
    g.translate(Math.round(p.x), Math.round(p.y));
    if (wheel) {
      for (let i = 0; i < 4; i++) {
        const a = clock * 8 + i * TAU / 4;
        pulseArc(g, 0, 0, 24, a - 1.1, a, '#ca4021', 6);
        pulseArc(g, 0, 0, 24, a - 0.77, a, '#ffda55', 3);
        stamp(g, 'flame', 1, 24 * Math.cos(a), 24 * Math.sin(a), 17, a);
      }
    }
    if (turn) {
      const len = Math.min(95, lunge.distance * lunge.age / lunge.options.time);
      g.rotate(lunge.dir);
      for (let i = -1; i <= 1; i++) {
        rect(g, -len, i * 8 - 2, len, 5, '#458348');
        rect(g, -len, i * 8, len, 2, '#cbff72');
      }
      pulseArc(g, 0, 0, lunge.options.radius, -1.36, 1.36, '#ccff5d', 6);
      pulseArc(g, 0, 0, lunge.options.radius, -1.33, 1.33, ivory, 2);
      star(g, lunge.options.radius, 0, 5);
    }
    g.restore();
    return true;
  }
  function thorns(g) {
    if (transit || p.hidden || !(p.thornsUntil > clock)) return;
    const left = p.thornsUntil - clock;
    const pulse = Math.sin(left * 14);
    const count = lightEffects() ? 10 : 14;
    const [w, h] = fieldBody(p.id);
    const base = Math.max(p.r + 5, 20, Math.max(w, h) * fieldScale(p) * 0.45);
    g.save();
    g.translate(Math.round(p.x), Math.round(p.y - h * fieldScale(p) * 0.5));
    if (left < 0.32) g.globalAlpha *= 0.44 + 0.56 * Math.cos(left * 22) ** 2;
    for (let i = 0; i < count; i++) {
      const a = i * TAU / count + 0.13, c = Math.cos(a), s = Math.sin(a) * 0.86;
      const len = (i % 2 ? 11 : 15) + 2.5 * pulse;
      const x = c * (base + len * 0.38), y = s * (base + len * 0.38);
      stamp(g, 'barb', 0, x, y, len * 1.46, a);
      rect(g, x + c * len * 0.68 - 1, y + s * len * 0.68 - 1, 3, 3, '#ecffc4');
    }
    g.restore();
  }
  return { paint, draw, action, whirl, movement, thorns };
})();
