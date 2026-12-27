// Efeitos das MTs. A orientação é a do disparo depois de curvas e ricochetes.
const tutorFx = (() => {
  function star(g, x, y, d, color) {
    rect(g, x - d, y - 1, 2 * d, 2, color);
    rect(g, x - 1, y - d, 2, 2 * d, color);
    rect(g, x - 1, y - 1, 2, 2, '#fff');
  }
  function coin(g, r, t, tail, lean) {
    for (let i = 1; i <= (lean ? 2 : 5); i++)
      star(g, -tail * i / 5, Math.sin(i * 6.9 - t) * r * 0.58, 5 - 0.6 * i, '#ffe862');
    const scale = Math.max(0.18, Math.abs(Math.cos(t * 1.6)));
    oval(g, -2, 0, scale * r + 1, r, '#7d3818');
    g.scale(scale, 1);
    stamp(g, 'payDay', 6, 0, 0, 2.72 * r);
    if (scale > 0.8) star(g, r * 0.48, -r * 0.56, 6, '#fffbd9');
  }
  function ball(g, key, r, t, tail, lean) {
    const dark = key === 'shadowBall';
    const bright = dark ? '#de92ff' : '#d9ff8f';
    const rim = dark ? '#7328b5' : '#419339';
    const wobble = Math.sin(1.4 * t) * r * 0.13;
    const count = lean ? 3 : 6;
    for (let i = count; i >= 1; i--) {
      const f = i / count;
      const x = -f * tail, y = r * Math.cos(t - i) * 0.51;
      if (dark) {
        oval(g, x, y, r * (1 - f * 0.8), r * (0.52 - f * 0.42), '#391958ab');
        rect(g, x, y - 1, 6, 3, rim);
      } else rect(g, x, y, r * (0.68 - f * 0.4), 3, i % 2 ? '#91df37' : bright);
    }
    oval(g, 0, 0, r + wobble, r - wobble, rim);
    disk(g, 0, 0, r * 0.79, dark ? '#281439' : '#9fe549');
    disk(g, -1, -1, r * 0.45, bright);
    star(g, -1, -1, r * 0.54, '#fff');
    for (let j = 0; j < 2; j++) {
      const a = t * 0.8 + Math.PI * j;
      pulseArc(g, 0, 0, r + 1, a, a + 1.65, bright, 2);
      star(g, r * Math.cos(a), r * Math.sin(a), 4, bright);
    }
  }
  function wave(g, r, t, lean) {
    for (let i = lean ? 0 : 1; i >= 0; i--) {
      g.beginPath();
      for (let n = 0; n <= 8; n++) {
        const y = n / 4 - 1;
        const x = r * (0.45 - 0.7 * y * y - i * 0.49) + Math.sin(n * 4 + Math.floor(t * 2)) * 4;
        g.lineTo(Math.round(x), Math.round(y * r));
      }
      g.strokeStyle = i ? '#946022' : '#fa9f20';
      g.lineWidth = 6;
      g.stroke();
      g.strokeStyle = i ? '#ffd538' : '#ffffb3';
      g.lineWidth = 2;
      g.stroke();
    }
    star(g, r * 0.5, r * 0.65 * Math.sin(t), 5, '#fff886');
  }
  function falling(g, key, r, t, tail, lean) {
    const steel = key === 'ironHead', rock = key === 'meteorBeam';
    const color = steel ? '#becbfe' : rock ? '#ffb247' : '#fc98fb';
    if (steel) {
      for (let s = -1; s <= 1; s++) rect(g, -tail, s * 4, tail * (s ? 0.62 : 1), 2, color);
      stamp(g, 'beam', 5, 0, 0, r * 2.95, 0.77);
      star(g, r * 0.5, -r * Math.sin(t) * 0.3, 4, '#fff');
      return;
    }
    for (let j = lean ? 3 : 6; j >= 1; j--) {
      const size = (7 - j) * r / 6;
      const x = -tail * j / 6;
      if (rock) stamp(g, 'flame', 1, x, Math.sin(t + j) * 3, size * 2.5, -1.57);
      else {
        const y = Math.sin(t - j * 0.75) * size;
        rect(g, x, y, size, 3, '#a665ff');
        rect(g, x, -y, size, 3, color);
      }
    }
    if (rock) {
      stamp(g, 'tmBoulder', 6, 0, 0, 2.55 * r, t);
      pulseArc(g, 0, 0, r, -1.42, 1.42, '#fff396', 3);
    } else {
      stamp(g, 'tmPsy', 3, 0, 0, 2.88 * r, t * 0.72);
      pulseArc(g, 0, 0, r + 2, t, t + 4, color, 2);
      star(g, 1, -1, 4, '#fff');
    }
  }
  const shots = new Set(['payDay', 'thunderWave', 'energyBall', 'shadowBall', 'psystrike', 'ironHead', 'meteorBeam']);
  function draw(g, b, angle) {
    const key = b.moveKey;
    if (!shots.has(key)) return false;
    const r = b.r, t = b.age * 13, lean = lightEffects();
    const tail = Math.min(4.2 * r, b.age * Math.hypot(b.vx, b.vy));
    g.save();
    g.translate(Math.round(b.x), Math.round(b.y));
    g.rotate(angle);
    if (!lean) glow(g, 0, 0, 2.42 * r, b.k, 0.48);
    if (key === 'payDay') coin(g, r, t, tail, lean);
    else if (key === 'thunderWave') wave(g, r, t, lean);
    else if (key === 'energyBall' || key === 'shadowBall') ball(g, key, r, t, tail, lean);
    else falling(g, key, r, t, tail, lean);
    g.restore();
    return true;
  }

  function beam(g, z, t, lean) {
    const r = z.r, length = z.span, aurora = z.key === 'auroraBeam';
    g.rotate(z.angle);
    if (aurora) {
      for (let j = 0; j < machineRainbow.length; j++)
        rect(g, 0, r * (j / 3 - 1), length, r / 3 + 1, machineRainbow[j]);
    } else {
      rect(g, 0, -r, length, 2 * r, '#2767bc9e');
      rect(g, 0, -r * 0.7, length, r * 1.4, '#71dffd');
    }
    const width = 3 + 1.3 * Math.sin(35 * t);
    rect(g, 0, -width / 2, length, width, '#fbffff');
    const gap = lean ? 44 : 24;
    for (let j = 0; j < length / gap; j++) {
      const x = (j * gap + t * 162) % length;
      const side = j % 2 ? 1 : -1;
      if (aurora) star(g, x, Math.sin(t * 19 + j) * r * 0.84, 4, '#fff');
      else {
        const h = r * (1 + 0.38 * Math.sin(16 * t + j));
        stamp(g, 'iceLance', 2, x, side * r * 0.78, 1.85 * h, 0.76 + side * 0.96);
      }
    }
    star(g, length, 0, r * (1.14 + 0.31 * Math.sin(t * 26)), '#abfcff');
  }
  function kick(g, z, t, lean) {
    const d = z.span, r = z.r, end = z.angle;
    const sweep = Math.min(t * 2.4 / 0.18, 1.55);
    const start = end - sweep;
    pulseArc(g, 0, 0, d - r * 0.34, start, end, '#de492791', r);
    pulseArc(g, 0, 0, d, start, end, '#fbb952', 7);
    pulseArc(g, 0, 0, d + 2, start, end, '#fffbd3', 3);
    g.rotate(end);
    stamp(g, 'kickHeel', z.k, d, 0, 37, 0.6);
    if (!lean) for (let i = 0; i < 4; i++)
      rect(g, d - 11 + 22 * Math.cos(t * 19 + i), i * -6, 5, 3, '#ffe095');
  }
  // A sombra e a preparação antecedem a janela de dano. Uma queda ou
  // mordida termina no instante reservado para o impacto do próprio campo.
  function fang(g, r, open, lean) {
    for (const side of [-1, 1]) {
      const y = side * (r * open + r * 0.53);
      for (let j = -2; j <= 2; j++) {
        const len = r * (j % 2 ? 0.35 : 0.68);
        const x = 0.39 * r * j;
        const top = y - side * r * Math.abs(j) * 0.065;
        rect(g, x - 5, top - 3, 11, 6, '#fa8527');
        for (let i = 0; i < 4; i++) {
          const w = 5 - i;
          rect(g, x - w, top - side * len * i / 4 - 2, w * 2, 5, i < 2 ? '#ffe440' : '#fffeb5');
        }
      }
      if (!lean) star(g, r * 0.71 * side, y, 6, '#fffab4');
    }
    stamp(g, 'waveZap', 6, 0, 0, r * (1.8 - 0.72 * open), Math.sin(clock * 44) * 0.3);
  }
  function sleepZ(g, x, y, w) {
    rect(g, x, y, w, 2, '#fff');
    for (let i = 1; i <= 3; i++)
      rect(g, x + w * (1 - i / 4), y + w * i / 4, 3, 3, '#efe1ff');
    rect(g, x, y + w, w, 2, '#fff');
  }
  function approach(g, z, wait) {
    const r = z.r;
    if (z.fall && wait <= z.fall) {
      const t = 1 - wait / z.fall;
      const y = z.y - 156 * (1 - t * t);
      oval(g, z.x, z.y, r * (0.25 + 0.75 * t), r * 0.35, '#2625396f');
      if (!lightEffects()) for (let i = -1; i <= 1; i++) {
        const x = z.x + (r + 4) * Math.sin(i * 15 + t * 2);
        rect(g, x, y - r * (i + 1.7), 3, 8 + t * 12, '#fff1b9');
        stamp(g, 'tmBoulder', 6, x, y + r * (i - 0.75), r * 0.51, t * 8);
      }
      stamp(g, 'tmBoulder', 6, z.x, y, r * (1.42 + t), t * 5);
    } else if (z.bubble && wait <= 0.9) {
      const t = 1 - wait / 0.9, u = 1 - (1 - t) ** 2;
      const x = z.bubble.x + (z.x - z.bubble.x) * u;
      const y = z.bubble.y + (z.y - z.bubble.y) * u - 48 * Math.sin(t * Math.PI);
      const d = r * (0.19 + 0.81 * t) * (1 + 0.04 * Math.sin(t * 19));
      disk(g, x, y, d, '#a390d86c');
      pulseArc(g, x, y, d, 0, TAU, '#eadfff', 2);
      pulseArc(g, x, y, d * 0.83, 3.52, 4.68, '#fff', 4);
      sleepZ(g, x - d / 6, y - d / 6, 0.33 * d);
      if (!lightEffects()) sleepZ(g, x + d * 0.6, y - d * 1.32, 0.22 * d);
    } else if (z.fang && wait <= 0.1) {
      g.save();
      g.translate(z.x, z.y);
      fang(g, r, wait * 10, lightEffects());
      g.restore();
    }
  }
  function plume(g, r, t, lean) {
    const h = r * (2.9 - t * 2.4);
    for (let j = -2; j <= 2; j++) {
      const x = r * 0.33 * j;
      const height = h * (1 - Math.abs(j) * 0.24);
      rect(g, x - r * 0.19, -height, r * 0.38, height, j % 2 ? '#ff4817' : '#ffa326');
      rect(g, x, -height, 3, height, '#ffe477');
      disk(g, x, -height, r * 0.23, '#ffb434');
    }
    if (!lean) for (let i = 0; i < 7; i++) {
      const x = (i - 3) * r * (0.24 + t * 0.28);
      const y = -r * (1 - t) * (1 + 2 * Math.abs(Math.cos(i * 13)));
      rect(g, x, y, 6, 8, '#fa5f23');
      rect(g, x, y, 4, 5, '#ffe364');
    }
  }
  function machine(g, z, r, f, lean) {
    if (z.fang) return fang(g, r, 0.13 * f, lean);
    if (z.lightning) {
      const rays = lean ? 5 : 9;
      disk(g, 0, 0, r * 0.18, '#fffec2');
      pulseArc(g, 0, 0, r, 0, TAU, '#ffe875', 3);
      for (let i = 0; i < rays; i++) {
        g.rotate(TAU / rays);
        g.beginPath();
        g.moveTo(0, 0);
        for (let j = 1; j <= 5; j++) {
          const d = Math.sin(Math.floor(f * 6) + i + 7.9 * j) * r * 0.12;
          g.lineTo(r * j / 5, d);
          if (i % 2 && j === 3) {
            g.lineTo(r * 0.8, d + r * 0.26);
            g.moveTo(r * j / 5, d);
          }
        }
        g.strokeStyle = '#f8a21f';
        g.lineWidth = 5;
        g.stroke();
        g.strokeStyle = '#fffdd5';
        g.lineWidth = 2;
        g.stroke();
      }
    } else if (z.key === 'lavaPlume') plume(g, r, f * 0.22, lean);
    else {
      if (z.fall) stamp(g, 'tmBoulder', 6, 0, -8 * Math.sin(f * Math.PI), r * (2.15 - f), 0.6);
      const dist = r * (0.55 + f * 0.75);
      const n = lean ? 6 : 11;
      if (z.bubble) pulseArc(g, 0, 0, dist, 0, TAU, '#cfbeff', 3);
      for (let i = 0; i < n; i++) {
        const x = dist * Math.cos(i * TAU / n), y = dist * Math.sin(i * TAU / n);
        if (z.bubble) {
          if (!(i % 3)) sleepZ(g, x, y - 9 * f, 9);
          else disk(g, x, y, 4, '#e2dbff');
        } else {
          oval(g, x, y * 0.53, 6 + f * 8, 5 + f * 2, '#e6c09c8a');
          rect(g, x, y * 0.6 - 12 * f, 6, 4, '#915432');
        }
      }
    }
  }
  function field(g, z) {
    const key = z.key;
    if (z.paint || z.lava || !fields.has(key) || (key === 'lowKick' && !z.span)) return false;
    const t = clock - z.born, f = t / (z.until - z.born), r = z.r, lean = lightEffects();
    g.save();
    g.translate(Math.round(z.x), Math.round(z.y));
    if (z.lightning || z.fall || z.bubble || z.fang || key === 'lavaPlume') machine(g, z, r, f, lean);
    else if (key === 'iceBeam' || key === 'auroraBeam') beam(g, z, t, lean);
    else if (key === 'lowKick') kick(g, z, t, lean);
    else if (key === 'energyBall') {
      const reach = r * Math.min(1, 0.19 + 2.5 * f);
      g.globalAlpha *= 1 - f;
      pulseArc(g, 0, 0, reach, 0, TAU, '#7cd83e', 6);
      pulseArc(g, 0, 0, reach - 1, 0, TAU, '#eeffac', 2);
      for (let j = 0; j < (lean ? 4 : 8); j++) {
        const a = j * 2.4 + f;
        star(g, Math.cos(a) * reach, Math.sin(a) * reach, 5, '#cbff60');
      }
    } else if (key === 'swordsDance') {
      g.rotate(z.angle);
      const d = dist(z, p);
      pulseArc(g, 0, d, d, -2.23, -1.57, '#ffe9acbb', 4);
      stamp(g, 'whirlBlade', 5, 0, 0, 2.65 * r, 0.78);
      star(g, r, 0, 3 + 2 * Math.sin(24 * t), '#ffe18a');
    } else if (key === 'drainPunch') {
      g.rotate(z.angle);
      glow(g, 0, 0, r * 1.88, 0, 0.88);
      pulseArc(g, 0, 0, r * (0.6 + 0.56 * f), -1.52, 1.52, '#c1fd6f', 4);
      stamp(g, 'drainFist', z.k, 0, 0, r * 1.97, Math.PI / 2);
      for (let i = 0; i < (lean ? 3 : 6); i++)
        star(g, -r * ((f + i / 6) % 1), r * 0.5 * Math.sin(i * 4 + f * 4), 4, '#8cff85');
    } else if (key === 'ironHead') {
      const spent = p.ironGuard?.spent;
      g.globalAlpha *= spent ? 0.36 : 0.9;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + t;
        pulseArc(g, 0, 0, r, a, a + 0.64, i % 2 ? '#697acb' : '#96d2fd', 5);
        pulseArc(g, 0, 0, r - 2, a, a + 0.59, '#e7ffff', 2);
      }
    }
    g.restore();
    return true;
  }
  const fields = new Set(['iceBeam', 'auroraBeam', 'lowKick', 'energyBall', 'swordsDance', 'drainPunch',
    'ironHead', 'rockSlide', 'yawn', 'thunderFang', 'lavaPlume', 'discharge']);
  function landing(g, v, t) {
    if (v.style !== 'ring') return false;
    const thorn = v.key === 'spikes', fly = v.key === 'fly';
    if (!thorn && !fly && v.key !== 'bounce') return false;
    const d = v.r * (1 - (1 - t) ** 3);
    const count = lightEffects() ? 6 : 10;
    if (thorn) {
      const moving = p.evolved.spikes;
      oval(g, 0, 0, d, d * 0.57, '#8625a845');
      for (let i = 0; i < count; i++) {
        const a = i * TAU / count + (moving ? t : 0);
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        const lift = (1 - t) * t * (moving ? 74 : 43);
        if (moving || i % 2) stamp(g, 'barb', 3, x, y - lift, 19 - t * 6, a);
        else disk(g, x, y - lift, 5 - t * 3, '#cc66f4');
        rect(g, x, y - lift - 2, 3, 2, '#ffe8ff');
      }
    } else {
      const accent = fly ? '#9edfff' : '#fdb642';
      g.scale(1, fly ? 0.7 : 0.47);
      pulseArc(g, 0, 0, d, 0, TAU, accent, 8 - 5 * t);
      pulseArc(g, 0, 0, d * 0.86, 0, TAU, '#fffee2', 3);
      for (let i = 0; i < count; i++) {
        const a = i * TAU / count + t * 0.4;
        const x = d * Math.cos(a), y = d * Math.sin(a) - 31 * Math.sin(t * Math.PI);
        if (fly) stamp(g, 'wing', 5, x, y, 19, a + t * 3);
        else {
          oval(g, x, y + 4, 11, 9, '#ffd4978c');
          rect(g, x - 2, y - 5, 5, 8, '#ac6740');
        }
      }
    }
    return true;
  }
  return { draw, field, approach, plume, landing };
})();
