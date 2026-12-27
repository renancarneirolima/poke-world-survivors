// Campos que já possuem trajetória e colisão. A animação só lê suas coordenadas.
const catalogField = (() => {
  const rays = new Set(['dex_chargeBeam', 'dex_dragonEnergy']);
  // As duas faixas trocam de lado enquanto os dentes de luz avançam até o alvo.
  function dragonRay(g, length, halfWidth, phase, lean) {
    const step = lean ? 13 : 8;
    for (let x = 0; x < length; x += step) {
      const w = Math.min(length - x, step);
      const crest = Math.sin(0.071 * x - phase);
      const h = halfWidth * (0.66 + 0.29 * Math.abs(crest));
      rect(g, x, -h, w, h * 2, '#562490b8');
      const y = Math.round(crest * h * 0.74);
      const band = Math.max(2, Math.round(h * 0.25));
      rect(g, x, y - band, w, 2 * band, '#b365f9');
      rect(g, x, -y - band, w, 2 * band, '#ff99d3');
      if (!lean && Math.abs(crest) > 0.89) rect(g, x, -1.35 * y, w, band, '#ffe2a5');
    }
    const core = Math.min(3, halfWidth * 0.28);
    rect(g, 0, -core, length, core * 2, '#fffaeb');
  }
  function beam(g, z, age, f, lean) {
    const dragon = z.key === 'dex_dragonEnergy', r = z.r;
    g.rotate(z.angle);
    const length = z.span, phase = age * 27;
    if (dragon) {
      const w = r * (0.5 + 0.48 * Math.sin(Math.PI * f));
      dragonRay(g, length, w, phase, lean);
      stamp(g, 'dex_fang', 3, length, 0, r * 2, -Math.PI / 2);
    } else {
      const step = lean ? 26 : 16;
      rect(g, 0, -4, length, 8, '#ffac184d');
      for (let i = 0; i < 2; i++) {
        g.beginPath();
        g.moveTo(0, 0);
        for (let x = step; x < length; x += step)
          g.lineTo(x, Math.floor(Math.sin(x * 0.18 + 4 * i + Math.floor(phase)) * r));
        g.lineTo(length, 0);
        g.strokeStyle = i ? '#ffff95' : '#f79211';
        g.lineWidth = i ? 3 : 5;
        g.stroke();
      }
      stamp(g, 'thunder', 6, length * ((age * 6) % 1), 0, 26, Math.PI / 2);
      glow(g, length, 0, 24 + 10 * Math.sin(phase), 6);
    }
  }
  function orbit(g, z, age, f, lean) {
    const r = z.r, a = z.angle || 0;
    if (z.key === 'dex_curse') {
      const pulse = Math.max(0, 1 - (age % 0.5) * 5);
      const rise = Math.sin(age * 7) * 3;
      disk(g, 0, rise, r + 5 * pulse, '#41204bc4');
      pulseArc(g, 0, rise, r + 8 * pulse, age * 6, age * 6 + 5.1, '#cd8fff', 2);
      // Fantasma de Curse. A cada pulso, o prego desce e os olhos acendem.
      g.translate(0, rise);
      const s = r / 9;
      pixoval(g, 0, -s, 6 * s, 6 * s, '#a85bd8');
      for (let i = -2; i <= 2; i++) {
        const h = 5 + Math.sin(age * 13 + i * 2);
        rect(g, (2 * i - 1) * s, 0, 2 * s, h * s, '#a85bd8');
      }
      for (const i of [-1, 1]) rect(g, (i * 2.5 - 1) * s, -2 * s, 2 * s, 3 * s, pulse > 0.3 ? '#fffeb1' : '#311647');
      g.rotate(-0.57);
      const y = -(11 - 4 * pulse) * s;
      rect(g, -s, y, s * 2, s * 7, '#b7b7ed');
      rect(g, -3 * s, y, 6 * s, 2 * s, '#fff2ea');
      return;
    }
    if (z.key === 'dex_fieryDance') {
      oval(g, 0, 3, r, r * 0.37, '#ffac2b72');
      g.rotate(a);
      for (let j = lean ? 2 : 5; j > 0; j--) {
        const x = Math.sin(age * 26 + j * 1.4) * r * 0.58;
        rect(g, x, j * r * 0.52, 7 - j, 7 - j, j % 2 ? '#ff9726' : '#fffeb5');
      }
      stamp(g, 'flame', 1, 0, 0, r * 2.87, 0.3 * Math.sin(age * 15));
      stamp(g, 'flame', 6, 0, 0, r * 1.62);
      return;
    }
    const d = dist(z, p);
    g.rotate(a);
    pulseArc(g, 0, d, d, -2.23, -1.57, '#ffe8f3a8', 4);
    for (let i = 1; i <= (lean ? 2 : 4); i++) {
      const t = 0.14 * i;
      const x = -d * Math.sin(t), y = d * (1 - Math.cos(t));
      stamp(g, i % 2 ? 'leaf' : 'heart', i % 2 ? 0 : 4, x, y, 17 - i * 2, age * 7 - i);
    }
    g.rotate(age * 4);
    g.scale(0.82, 0.82);
    const reach = r * (0.6 + Math.sin(age * 12) * 0.13);
    for (let j = 0; j < 5; j++) {
      g.rotate(TAU / 5);
      pixoval(g, reach, 0, r * 0.59, r * 0.42, '#c54581');
      pixoval(g, reach, -1, r * 0.49, r * 0.31, j % 2 ? '#ffa6ce' : '#ffdbdf');
      rect(g, reach * 0.72, -2, r * 0.48, 3, '#fff6e1');
    }
    pixoval(g, 0, 0, r * 0.34, r * 0.34, '#ffdf65');
  }
  function mass(g, z, age, f, lean) {
    const r = z.r, ice = z.key === 'dex_avalanche', roll = z.key === 'dex_rollout';
    if (ice) {
      for (let i = 1; i <= (lean ? 3 : 6); i++) {
        const x = Math.sin(12 * i + 13 * age) * r;
        rect(g, x, -r - i * 4, 4, 6, i % 2 ? '#b6e8ff' : '#fff');
        if (f > 0.68) rect(g, x * (1 + 4 * (f - 0.68)), -Math.abs(x), 6, 5, '#efffff');
      }
      disk(g, 0, 0, r, '#4190cd');
      disk(g, -2, -2, r * 0.87, '#daf7ff');
      stamp(g, 'tmIce', 2, 0, 0, 2 * r, age * 11);
      return;
    }
    const a = roll ? p.angle : angle(z.origin, z);
    const bounce = Math.abs(Math.sin(age * 19 + z.x * 0.037));
    const y = roll ? -6 : -r * (0.22 + 0.25 * bounce);
    oval(g, 0, 4, r, r * 0.41, '#5d332c');
    if (!roll) oval(g, 0, -1, r * 0.92, r * 0.53, '#b57245');
    for (let i = 1; i <= (lean ? 2 : 4); i++) {
      const dist = r * (0.53 + i * 0.4);
      const x = -dist * Math.cos(a), h = -dist * Math.sin(a) + Math.sin(19 * age + i) * r * 0.4;
      oval(g, x, h, r * 0.38, r * 0.25, '#e8bc8888');
      rect(g, x, h, 4, 4, '#966043');
    }
    stamp(g, 'tmBoulder', 6, 0, y, r * (roll ? 2.65 : 1.8), z.angle);
    if (roll) pulseArc(g, 0, y, r, z.angle, z.angle + 4.2, '#ffe1ab', 4);
    else stamp(g, 'tmBoulder', 6, 8 - 17 * bounce, y - r * 0.72, 14, -z.angle);
  }
  function arcShot(g, z, age, f, lean) {
    const r = z.r;
    if (z.key === 'dex_ingrain') {
      for (let i = 0; i < 7; i++) {
        g.rotate(TAU / 7);
        rect(g, 0, -3, r * f, 7, '#744937');
        rect(g, 0, -2, r * f, 3, '#c0ed52');
        stamp(g, 'leaf', 0, r * f, -4, 15, -0.63);
      }
    } else if (z.key === 'dex_eggBomb') {
      stamp(g, 'eventEgg', 6, 0, 0, 2.25 * r, Math.sin(f * 11) * 0.41);
      for (let j = 1; j <= 3; j++)
        rect(g, j * -8, Math.cos(14 * f + j) * 10, 4, 4, '#ffe898');
    } else if (z.key === 'dex_hammerArm') {
      for (const side of [-1, 1]) {
        const h = 23 * Math.sin(Math.PI * f);
        rect(g, side * r * 0.75 - 6, -h - 21, 12, 28, '#994a36');
        stamp(g, 'eventFist', 1, side * r * 0.74, -h, r * 1.92, side * (1 - f) * 0.38);
      }
    } else if (z.key === 'dex_sludge') {
      oval(g, 0, 0, r * 1.2, r * (1 + 0.21 * Math.sin(f * 12)), '#512065');
      disk(g, -2, -2, r * 0.86, '#aa4cca');
      disk(g, 3, -r * 0.54, r * 0.24, '#ffabed');
      for (let j = 1; j < 4; j++)
        disk(g, Math.cos(16 * f + 8 * j) * r, j * r * 0.64, 6 - j, '#982ab2');
    } else {
      const h = Math.max(0, z.origin.y - z.y);
      const mid = z.origin.x === z.x;
      if (mid) {
        rect(g, -7, 0, 14, h, '#2586ddbb');
        rect(g, -3, 0, 5, h, '#b1ffff');
        oval(g, 0, 0, 14, 7, '#cfffff');
      }
      stamp(g, 'drop', 2, 0, 0, r * 1.6, mid ? 0 : Math.sign(z.x - z.origin.x) * f * 1.9);
      if (!lean) rect(g, 6, 8, 4, 5, '#fff');
    }
  }
  function shock(g, key, r, f, lean) {
    const slam = key === 'dex_bodySlam';
    const green = key === 'dex_ingrain', venom = key === 'dex_sludge';
    const tint = slam ? '#f6bf69' : venom ? '#d670ff' : green ? '#72ca49' : '#ff8c35';
    pulseArc(g, 0, 0, r, 0, TAU, tint, 6);
    if (key === 'dex_gigaImpact') pulseArc(g, 0, 0, r * 0.78, 0, TAU, '#ffe7ab', 4);
    const n = lean ? 6 : 12;
    for (let j = 0; j < n; j++) {
      const a = TAU * j / n;
      const x = r * Math.cos(a), y = r * Math.sin(a);
      const h = Math.sin(f * Math.PI) * 20;
      if (slam) {
        oval(g, x, y, 12, 5, '#ffc4788e');
        rect(g, x - 2, y - h, 6, 6, '#8f613f');
      } else if (green) {
        rect(g, x - 3, y - h, 6, h, '#784b36');
        stamp(g, 'leaf', 0, x, y - h, 20, a + f);
      } else if (venom) {
        disk(g, x, y - h, 6, '#a649bf');
        rect(g, x, y - h - 3, 3, 3, '#ffcaff');
      } else if (key === 'dex_eggBomb') {
        stamp(g, 'eventShard', 6, x, y - h, 14, a + 7 * f);
      } else {
        g.save();
        g.rotate(a);
        rect(g, r * 0.39, -2, r * 0.61, 4, '#fb5227');
        rect(g, r * 0.7, -1, r * 0.38, 2, '#fff7ba');
        g.restore();
      }
    }
  }
  const groups = {
    dex_springtideStorm: orbit, dex_curse: orbit, dex_fieryDance: orbit,
    dex_avalanche: mass, dex_rollout: mass, dex_bulldoze: mass,
    dex_eggBomb: arcShot, dex_hammerArm: arcShot, dex_sludge: arcShot,
    dex_ingrain: arcShot, dex_dive: arcShot,
  };
  function paint(g, z) {
    if (z.paint) return false;
    const key = z.key;
    const draw = rays.has(key) ? beam : groups[key];
    const slam = key === 'dex_bodySlam' || key === 'dex_gigaImpact';
    if (!draw && !slam) return false;
    const age = clock - z.born, f = age / (z.until - z.born);
    g.save();
    g.translate(Math.round(z.x), Math.round(z.y));
    if (slam) shock(g, key, z.r, f, lightEffects());
    else if (z.pool && !z.icon && key !== 'dex_ingrain') {
      oval(g, 0, 0, z.r * (0.4 + 0.6 * f), z.r * 0.4, tones[z.k][3] + '77');
    } else draw(g, z, age, f, lightEffects());
    g.restore();
    return true;
  }
  function action(g, v, f) {
    if (v.key === 'dex_dragonEnergy' && v.style === 'beam' && v.width > 2) {
      dragonRay(g, v.r, v.width * (1 - f), f * 9, lightEffects());
      return true;
    }
    if (v.style !== 'ring' && v.style !== 'root') return false;
    if (!['dex_eggBomb','dex_hammerArm','dex_sludge','dex_ingrain'].includes(v.key)) return false;
    shock(g, v.key, v.r * Math.min(1, 0.3 + 2 * f), f, lightEffects());
    return true;
  }
  return { paint, action };
})();
