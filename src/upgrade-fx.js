// Desenhos das evoluções. As poses seguem o relógio, o raio e a trajetória reais.
// Com o atlas já criado, a versão leve reduz as partículas e as imagens residuais.
const upgradeFx = (() => {
  const half = TAU / 4;
  const fields = new Set('solar drum venom spikes gyro bounce trail roost ice cannon cold shuriken voice rock blade quick crunch focus mach stones lowKick hornDrill swift ball'.split(' '));
  const shots = new Set('pins shell cold shuriken hex electro hornDrill ball dragon'.split(' '));
  const actions = new Set('solar tail brine quick song turn self sucker psyshock future shackle bounce lowKick hornDrill dragon'.split(' '));

  function image(g, key, size, x = 0, y = 0, a = 0) {
    const sprite = moveIconCanvas(key, true);
    g.save();
    g.translate(Math.round(x), Math.round(y));
    if (a) g.rotate(a);
    g.drawImage(sprite, -size / 2, -size / 2, size, size);
    g.restore();
  }

  function scatter(g, r, u, color, n = 12, phase = 0) {
    if (lightEffects()) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const a = phase + i * TAU / n, d = r * (0.47 + u * 0.53) * (0.78 + 0.1 * (i % 3));
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      rect(g, x - 2, y - 2, 4, 4, color);
      rect(g, x - 1, y - 1, 2, 2, '#fff');
    }
  }

  function shock(g, r, color) {
    pulseArc(g, 0, 0, r, 0, TAU, color + '72', 6);
    pulseArc(g, 0, 0, r - 2, 0, TAU, color, 2);
  }

  // A coroa gira em torno de um cubo vazado. Os dentes e os aros são pré-desenhados.
  let gear;
  function grind(g, r) {
    if (!gear) {
      gear = cv(42);
      const c = gear.getContext('2d');
      c.translate(21, 21);
      for (let i = 0; i < 10; i++) {
        rect(c, 11, -3, 9, 6, '#212747');
        rect(c, 12, -2, 7, 4, '#8399c7');
        rect(c, 15, -2, 4, 1, '#eaf8ff');
        c.rotate(TAU / 10);
      }
      pulseArc(c, 0, 0, 11, 0, TAU, '#243452', 11);
      pulseArc(c, 0, 0, 11, 0, TAU, '#93a7cc', 8);
      pulseArc(c, 0, 0, 14, 0, TAU, '#e9fdff', 2);
      for (let i = 0; i < 5; i++) {
        rect(c, 9, -2, 4, 4, '#48568c');
        rect(c, 10, -1, 2, 2, 'white');
        c.rotate(TAU / 5);
      }
    }
    g.rotate(clock * 11);
    g.drawImage(gear, -r, -r, r * 2, r * 2);
    scatter(g, r * 1.5, clock * 8 % 1, '#ffaf27', 6);
  }

  function whirl(g, r) {
    g.rotate(clock * 14);
    for (let i = 0; i < 3; i++) {
      stamp(g, 'crescent', 2, r * 0.46, 0, 1.68 * r, 0.5);
      g.rotate(TAU / 3);
    }
    stamp(g, 'orb', 2, 0, 0, r * 0.87);
  }

  function drill(g, r, trail) {
    const step = lightEffects() ? 7 : 4;
    for (let x = 0; x < trail; x += step) {
      const y = Math.sin(x * 0.17 + clock * 27) * r * (0.9 - 0.5 * x / trail);
      rect(g, -x, y, step, 3, '#ffaf23');
      rect(g, -x, -y, step, 2, '#fff9b5');
    }
    stamp(g, 'drillCone', 6, -r * 0.32, 0, r * 3);
    for (let i = 0; i < 3; i++) {
      const t = (i / 3 + clock * 4) % 1;
      oval(g, r * (2.3 * t - 1.4), 0, 1.7, r * (1 - t) + 1, '#fff2a5');
    }
    rect(g, r * 0.93, -1, 6, 2, '#fff');
  }

  // O prisma fica na origem. As pontas acompanham a frente dos três feixes.
  function tri(g, z) {
    const age = clock - z.born;
    const end = Math.min(z.span, age * z.sweep);
    const start = Math.max(0, z.span - (z.until - clock) * z.sweep);
    if (end <= start) return;
    const t = tones[z.k], r = z.r * (0.83 + 0.17 * Math.sin(age * 40));
    g.rotate(z.angle);
    rect(g, start, -r, end - start, 2 * r, t[0] + 'ab');
    rect(g, start, -0.77 * r, end - start, r * 1.54, t[2]);
    rect(g, start, -0.32 * r, end - start, r * 0.64, t[4]);
    const step = lightEffects() ? 58 : 37;
    for (let x = start + age * 730 % step; x < end; x += step) {
      const y = Math.sin((x - age * 730) * 0.081) * r;
      if (z.k === 1) stamp(g, 'flame', 1, x, y, 14, -half);
      else if (z.k === 2) stamp(g, 'iceLance', 2, x, y, 18);
      else stamp(g, 'thunder', 6, x, y, 15, half);
    }
    g.translate(end, 0);
    stamp(g, 'star', z.k, 0, 0, r * 3.68, age * 16);
    scatter(g, r * 2.3, age * 7 % 1, t[3], 6, age * 6);
  }

  function draw(g, b) {
    const key = b.moveKey;
    if (!shots.has(key) || !p.evolved[key] || b.bad || b.drawMachine) return false;
    if (key === 'ball' && b.k !== 1) return false;
    if (key === 'ball' && b.arc) {
      g.save();
      shotFx.draw(g, b);
      const t = b.age / b.arc, h = Math.sin(t * Math.PI);
      g.translate(b.x, b.y - h * 66);
      const size = 11 + 4 * h;
      stamp(g, 'orb', 6, 0, 0, size * 2);
      pixoval(g, 0, 0, size * 0.48, size * 0.5, '#fffce2');
      scatter(g, size * 1.83, 1, '#ff9326', 7, t * 9);
      g.restore();
      return true;
    }
    const r = Math.max(7, b.r), lean = lightEffects(), a = b.angle;
    g.save();
    g.translate(Math.round(b.x), Math.round(b.y));
    g.rotate(a);
    if (!lean) glow(g, 0, 0, r * 2.3, b.k, 0.42);
    if (key === 'hornDrill') {
      drill(g, r, Math.min(114, b.age * Math.hypot(b.vx, b.vy)));
    } else if (key === 'dragon') {
      g.globalAlpha *= Math.min(1, 3 * (1 - b.age / b.len));
      stamp(g, 'flame', 4, -r * 0.54, 0, r * 2, -half);
      stamp(g, 'flame', 3, 0, 0, r * (1.65 + Math.sin(b.age * 33) * 0.21), -half);
      if (!lean) stamp(g, 'orb', 4, r * 0.2, 0, r * 0.62);
    } else if (key === 'ball') {
      for (let j = lean ? 2 : 4; j > 0; j--)
        stamp(g, 'flame', 1, -j * r * 0.87, Math.sin(clock * 24 + j) * 3, r * (2.3 - j * 0.44), -half);
      stamp(g, 'orb', 1, 0, 0, 2.3 * r);
      rect(g, -3, -3, 7, 7, '#fff6c4');
    } else if (key === 'shuriken') {
      whirl(g, r);
    } else if (key === 'pins') {
      stamp(g, 'drillCone', 0, 0, 0, r * 2.45);
      for (let i = 0; i < 3; i++) {
        const u = (clock * 3 + i / 3) % 1, h = r * (1.23 - 0.88 * u);
        oval(g, (u * 2 - 1) * r, 0, 2, h, '#e9ff8dbe');
      }
    } else if (key === 'shell') {
      for (let j = lean ? 1 : 3; j >= 0; j--) {
        g.globalAlpha = 1 - j * 0.26;
        stamp(g, 'crescent', 2, -j * r * 0.42, 0, r * (2.5 - j * 0.12), Math.sin(clock * 22) * 0.17);
      }
      scatter(g, r, clock * 6 % 1, '#73efff', 8);
    } else if (key === 'cold') {
      for (let i = 0; i < (lean ? 3 : 7); i++) {
        const t = (clock * 4 + i * 0.31) % 1;
        rect(g, -r * (0.6 + t * 3), r * Math.sin(i * 39 + clock * 5), 7, 3, '#b4fbff');
      }
      stamp(g, 'iceLance', 2, 0, 0, r * 3.2);
    } else if (key === 'electro') {
      for (let j = lean ? 2 : 4; j > 0; j--)
        stamp(g, 'orb', 5, -j * r * 0.69, j * j * 0.47, r * (1.85 - j * 0.29));
      stamp(g, 'orb', 6, 0, 0, r * 2.3);
      scatter(g, r * 1.4, 1, '#ffe76b', 6, clock * 11);
    } else {
      for (let i = lean ? 1 : 3; i > 0; i--)
        stamp(g, 'flame', 3, -r * i * 0.7, Math.sin(clock * 18 + i) * 3, r * (2 - i * 0.4), -a);
      image(g, key, 2.55 * r, 0, 0, -a);
    }
    g.restore();
    return true;
  }

  function fall(g, z) {
    const wait = z.born - clock;
    if (!z.pool || !p.evolved[z.key] || wait > 0.23 || wait < 0) return false;
    if (z.key === 'ice' && z.interval) return false;
    const h = 104 * (wait / 0.23) ** 0.75;
    if (z.key === 'ice') stamp(g, 'iceLance', 2, z.x - h * 0.18, z.y - h, 32, 1.39);
    else if (z.key === 'stones') image(g, z.key, 50, z.x - h * 0.35, z.y - h, -h * 0.018);
    else if (z.key === 'bounce') image(g, z.key, 54, z.x, z.y - h);
    else return false;
    return true;
  }

  function ray(g, z, u) {
    const steel = z.key === 'cannon', sun = z.key === 'solar';
    const t = tones[steel ? 5 : sun ? 6 : 0], l = z.span;
    const w = z.r * (0.54 + 0.41 * Math.sin(Math.PI * u));
    g.rotate(z.angle);
    rect(g, 0, -w, l, w * 2, t[1] + '66');
    rect(g, 0, -w * 0.66, l, w * 1.32, t[2]);
    rect(g, 0, -w * 0.27, l, w * 0.54, t[4]);
    for (let x = (clock * 410) % 38; x < l; x += 38) {
      const y = Math.sin(x * 0.052 + clock * 8) * w;
      if (steel) rect(g, x, y, Math.min(l - x, 21), 3, '#e3f9ff');
      else stamp(g, sun ? 'star' : 'leaf', sun ? 6 : 0, x, y, sun ? 12 : 19, clock * 5 + x);
    }
    g.translate(l, 0);
    if (steel) {
      stamp(g, 'star', 5, 0, 0, 3.1 * w, clock * 9);
      scatter(g, 2 * w, clock * 8 % 1, '#8ddfff', 8);
    } else image(g, z.key, 2.4 * w, 0, 0, -z.angle);
  }

  function drain(g, z, r) {
    const dx = p.x - z.x, dy = p.y - z.y, d = Math.hypot(dx, dy);
    g.rotate(Math.atan2(dy, dx));
    g.beginPath();
    g.moveTo(0, 0);
    const bend = Math.sin(clock * 7 + z.born) * 24;
    g.quadraticCurveTo(d / 2, bend, d, 0);
    g.lineWidth = 5;
    g.strokeStyle = '#154a38';
    g.stroke();
    g.lineWidth = 2;
    g.strokeStyle = '#90ec50';
    g.stroke();
    for (let i = 0; i < 4; i++) {
      const u = (clock * 1.3 + i / 4) % 1;
      stamp(g, i % 2 ? 'leaf' : 'orb', 0, u * d, 2 * u * (1 - u) * bend, 11, u * 4);
    }
    stamp(g, 'seed', 0, 0, 0, r * 1.45);
  }

  function crest(g, key, r, u) {
    const voice = key === 'voice', flame = key === 'trail';
    const n = lightEffects() ? 8 : 16;
    shock(g, r, voice ? '#ffa0da' : flame ? '#ff713b' : '#af5bd4');
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n + clock * (voice ? 0.54 : 1.4);
      const x = r * Math.cos(a), y = r * Math.sin(a), h = 4 * Math.sin(i + clock * 11);
      if (voice) stamp(g, 'heart', 4, x, y + h, 15 + h, 0.25 * Math.cos(a));
      else if (flame) stamp(g, 'flame', 1, x, y - 8, 20 + 8 * (1 - u) + h);
      else {
        stamp(g, 'orb', 3, x, y, 23 + h);
        rect(g, x, y - 12 - h, 4, 4, '#f6c8ff');
      }
    }
  }

  function spires(g, r, u, stone) {
    pixoval(g, 0, 1, r, r * 0.42, stone ? '#4a28366f' : '#86e9ffa3');
    const speed = Math.min(1, u * 6);
    for (let j = -1; j <= 1; j++) {
      const h = Math.min(56, r * (j ? 1.06 : 1.67)) * (0.47 + 0.53 * speed);
      const x = j * r * 0.43;
      if (stone) {
        // Facetas com ponta deslocada e fraturas que se abrem enquanto a pedra sobe.
        for (let y = 0; y < h; y += 3) {
          const f = y / h, w = 1 + h * 0.26 * (1 - f ** 2);
          const center = x + Math.floor(f * (h * j * 0.24 + 5) / 2) * 2;
          const cut = f > 0.33 && f < 0.45 ? 3 : 0;
          rect(g, center - w - 1, -y - 3, w * 2 + 2, 3, '#4d3343');
          rect(g, center - w + cut, -y - 2, w, 3, '#945450');
          rect(g, center, -y - 2, w - 1, 3, f < 0.7 ? '#c88861' : '#e3af78');
          if (f > 0.51) rect(g, center + w - 2, -y - 2, 2, 3, '#ffe1a6');
        }
      } else stamp(g, 'iceLance', 2, x, -h * 0.45, h, -half + j * 0.46);
    }
    if (stone) scatter(g, r, u, '#efc390', 8);
  }

  function paint(g, z) {
    const key = z.key;
    if (!fields.has(key) || !p.evolved[key]) return false;
    if (z.paint && key !== 'hornDrill' && !(key === 'swift' && z.sweep)) return false;
    if (key === 'ball' && z.k !== 1) return false;
    const u = clamp((clock - z.born) / (z.until - z.born), 0, 1), r = z.r;
    g.save();
    g.translate(Math.round(z.x), Math.round(z.y));
    if (key === 'swift') tri(g, z);
    else if (key === 'ball') {
      const d = r * (0.3 + u * 0.7);
      shock(g, d, '#ffbd48');
      glow(g, 0, 0, r, 1, 0.85);
      for (let i = 0; i < 6; i++) {
        g.rotate(TAU / 6);
        stamp(g, 'flame', 1, d * 0.71, 0, 0.54 * r, -half);
      }
    } else if (key === 'lowKick') {
      if (z.ring) {
        shock(g, r, '#ffa23c');
        scatter(g, r, u, '#ffdc78');
      } else {
        stamp(g, 'quake', 6, 0, 0, r * 2);
        stamp(g, 'kickHeel', 6, 4, -14, 54);
      }
    } else if (key === 'hornDrill') {
      const thrust = Math.sin(u * 6 * Math.PI) ** 2;
      shock(g, 32 - 19 * u, '#f8ba45');
      g.rotate(z.angle || 0);
      g.translate(-39 + thrust * 18, 0);
      drill(g, 18, 0);
    } else if (z.span) ray(g, z, u);
    else if (key === 'gyro') grind(g, r);
    else if (key === 'drum') drain(g, z, r);
    else if (key === 'shuriken') whirl(g, r);
    else if (key === 'spikes') {
      const a = clock * 5;
      for (let i = 0; i < 3; i++) {
        stamp(g, 'barb', 3, 0, 0, r * 1.87, a + i * TAU / 3);
      }
    } else if (z.ring) {
      if (key === 'voice' || key === 'trail' || key === 'venom') crest(g, key, r, u);
      else {
        shock(g, r, key === 'focus' ? '#ff9048' : '#a5e8ff');
        scatter(g, r, u, tones[z.k][3], 12);
      }
    } else if (key === 'ice' || key === 'rock') spires(g, r, u, key === 'rock');
    else if (key === 'stones' && !z.pool) {
      stamp(g, 'gem', 6, 0, -4 + 3 * Math.sin(clock * 6 + z.x), r * 1.48, clock * 2);
    } else if (key === 'crunch') {
      const h = Math.abs(Math.sin((clock - z.born) * 14)) * r * 0.59;
      pixoval(g, 0, 0, r, r * 0.6, '#33143894');
      for (const side of [-1, 1]) {
        rect(g, -r * 0.79, (h + 6) * side - 4, r * 1.58, 8, '#751c51');
        for (let i = -2; i <= 2; i++)
          stamp(g, 'barb', 5, i * r * 0.32, h * side, i % 2 ? 12 : 18, -side * half);
      }
    } else if (key === 'cold') {
      for (let i = 0; i < 8; i++) {
        g.rotate(TAU / 8);
        stamp(g, 'iceLance', 2, r * (0.28 + u * 0.55), 0, 0.6 * r);
      }
    } else if (key === 'venom') {
      pixoval(g, 0, 0, r, r * 0.51, '#9f46cab5');
      for (let i = 1; i <= 4; i++)
        stamp(g, 'orb', 3, Math.sin(i * 3) * r * u, -r * u * i / 3, r * (1 - i / 8));
    } else {
      const punch = key === 'focus' || key === 'mach';
      const y = key === 'focus' ? r * (0.67 - 1.64 * u) : 0;
      if (punch) {
        for (let j = -2; j <= 2; j++)
          rect(g, r * j * 0.32, y, 3, r * (1 - u), '#ffce70');
      }
      if (key === 'stones') stamp(g, 'quake', 6, 0, 0, 2 * r);
      image(g, key, Math.min(72, r * (1.2 + 0.7 * Math.sin(u * Math.PI))), 0, y,
        key === 'stones' ? u * 1.31 : key === 'solar' ? clock * 2 : 0);
      scatter(g, r, u, tones[z.k][3]);
    }
    g.restore();
    return true;
  }

  function link(g, l) {
    const key = l.key;
    if ((key !== 'roost' && key !== 'bolt' && key !== 'electro') || !p.evolved[key]) return false;
    const dir = Math.atan2(l.by - l.y, l.bx - l.x), d = Math.hypot(l.bx - l.x, l.by - l.y);
    g.save();
    g.globalAlpha = clamp(1 - (clock - l.t) / 0.2, 0, 1);
    g.translate(l.x, l.y);
    g.rotate(dir);
    if (key === 'roost') {
      rect(g, 0, -7, d, 14, '#351335');
      rect(g, 0, -5, d, 10, '#c92f68');
      rect(g, 0, -1, d, 3, '#fffce3');
      for (const s of [-1, 1]) stamp(g, 'wing', 3, 0, s * 21, 39, s * 0.65);
    } else {
      g.beginPath();
      g.moveTo(0, 0);
      for (let i = 1; i < 12; i++)
        g.lineTo(d * i / 12, Math.sin(i * 8 + Math.floor(clock * 22)) * (key === 'bolt' ? 12 : 5));
      g.lineTo(d, 0);
      g.strokeStyle = key === 'bolt' ? '#fcb52f' : '#7160ef';
      g.lineWidth = key === 'bolt' ? 8 : 6;
      g.stroke();
      g.strokeStyle = key === 'bolt' ? '#ffffb3' : '#84ffff';
      g.lineWidth = 2;
      g.stroke();
      if (key === 'bolt') stamp(g, 'star', 6, d, 0, 33, clock * 15);
    }
    g.restore();
    return true;
  }

  function action(g, v) {
    const key = v.key;
    if (!actions.has(key) || !p.evolved[key]) return false;
    const u = clamp((clock - v.start) / v.time, 0, 1), r = v.r;
    if (v.style === 'mark' && key !== 'lowKick' && key !== 'brine' && !(key === 'solar' && r === 21)) return false;
    g.save();
    g.translate(v.x, v.y);
    g.globalAlpha *= Math.min(1, (1 - u) * 4);
    if (key === 'lowKick') {
      if (v.style === 'mark') {
        const h = (1 - u * u) * 84;
        pixoval(g, 0, 1, 9 + u * r * 0.53, 6, '#36233488');
        for (let i = -1; i <= 1; i++)
          rect(g, i * 12 + h * 0.24, -h - 45, 3, 33, '#fff9a9');
        stamp(g, 'kickHeel', 6, 5 + h * 0.24, -14 - h, 54, (u - 1) * 0.7);
      } else {
        scatter(g, r, u, '#ffb851');
        rect(g, -r * (1 - u), -2, r * 2 * (1 - u), 4, '#fffad1');
      }
    } else if (key === 'hornDrill') {
      const final = v.style === 'ring';
      if (final) {
        shock(g, r * (0.24 + 0.76 * u), '#ffe774');
        glow(g, 0, 0, r, 6, 0.97);
      }
      scatter(g, 1.3 * r, u, '#ffdf64', final ? 14 : 4, v.a);
      g.rotate(v.a);
      const d = (final ? 1.63 : 0.82) * r * (1 - u);
      rect(g, -d, -2, 2 * d, 4, '#fffde4');
      rect(g, -2, -d, 4, 2 * d, '#fffde4');
    } else if (key === 'dragon') {
      shock(g, r, '#ff497b');
      const n = lightEffects() ? 8 : 16;
      for (let i = 0; i < n; i++) {
        g.rotate(TAU / n);
        stamp(g, 'flame', i % 2 ? 4 : 3, r, 0, 18 + 12 * u, -half);
      }
      image(g, key, 46, 0, -36 - u * 22);
    } else if (v.style === 'mark') {
      if (key === 'solar') image(g, key, 18 + 28 * u, 0, -28, u * TAU);
      else {
        shock(g, r * (0.5 + 0.5 * u), '#6bccff');
        stamp(g, 'drop', 2, (p.x - v.x) * (1 - u), (p.y - v.y) * (1 - u) - Math.sin(Math.PI * u) * 105, 24);
      }
    } else if (v.style === 'cut') {
      const tail = key === 'tail', a = v.a + (tail ? u * TAU : (u - 0.5) * 2.6);
      g.rotate(a);
      if (tail) {
        const n = lightEffects() ? 10 : 18;
        for (let i = 1; i <= n; i++) {
          const f = i / n;
          stamp(g, 'orb', 3, r * f, -r * Math.sin(f * Math.PI) * 0.22, 29 - 15 * f);
        }
      }
      pulseArc(g, 0, 0, r, -1.55, 0, tail ? '#762ea1' : '#34162f', 17);
      pulseArc(g, 0, 0, r + 6, -1.42, 0, tail ? '#ff95c6' : '#ffd250', 4);
      image(g, key, 37, r, 0, half);
    } else if (v.style === 'beam') {
      g.rotate(v.a);
      const x = r * Math.min(1, u * 1.8), ghost = key === 'shackle';
      for (let i = -2; i <= 2; i++)
        rect(g, 0, i * 5, x * (1 - Math.abs(i) * 0.12), 3, ghost ? '#995cff' : '#fff8ae');
      if (ghost) stamp(g, 'barb', 3, x, 0, 28);
      else image(g, key, 30, x, 0);
    } else if (v.style === 'roar') {
      const hole = key === 'future';
      disk(g, 0, 0, r, hole ? '#28174dad' : '#ab378650');
      for (let i = 0; i < 3; i++) {
        const t = (clock * 1.25 + i / 3) % 1;
        pulseArc(g, 0, 0, r * (1 - t), TAU * t, TAU * t + 4.88, hole ? '#ffbc55' : '#ff96ec', 3);
      }
      image(g, key, Math.min(64, r * 0.9), 0, -7 + 4 * Math.sin(clock * 6), hole ? clock * 2 : 0);
    } else {
      const radius = r * Math.min(1, 0.24 + u * 1.14);
      const fire = key === 'song' || key === 'self';
      shock(g, radius, fire ? '#ff9738' : tones[v.k][3]);
      scatter(g, r, u, tones[v.k][2], 16, u * 0.45);
      if (key === 'self') {
        glow(g, 0, 0, radius, 1, 0.9);
        for (let i = 0; i < 9; i++)
          stamp(g, 'flame', 1, Math.cos(i * TAU / 9) * radius * 0.6,
            Math.sin(i * TAU / 9) * radius * 0.6, radius * (0.85 - u * 0.4));
      } else if (key === 'brine' || key === 'song') {
        const height = Math.sin(Math.PI * u) * 67;
        const tint = tones[fire ? 1 : 2];
        for (let j = 0; j < height; j += 4) {
          const f = j / height, wave = Math.sin(j * 0.21 - clock * 18);
          const x = 5 * f * wave, w = 12 + 2 * wave + f * (fire ? -8 : 3);
          rect(g, x - w - 2, -j - 3, 2 * w + 4, 4, tint[1]);
          rect(g, x - w, -j - 3, 2 * w, 4, tint[2]);
          rect(g, x - w * 0.54, -j - 3, w * 0.89, 4, tint[3]);
          rect(g, x - w * 0.45, -j - 3, w * 0.22, 4, tint[4]);
        }
        for (let j = -2; j <= 2; j++) {
          const t = (clock * 3 + j * 0.27 + 1) % 1;
          const x = j * (fire ? 5 : 8 + t * 7), y = -height * (1 - Math.abs(j) * 0.09);
          if (fire) stamp(g, 'flame', 1, x, y + Math.abs(j) * 5 - t * 8, 23 + t * 7);
          else {
            pixoval(g, j * 6, y + 3 * t, 7, 5, '#eaffff');
            rect(g, x, y - 12 * Math.sin(t * Math.PI) + t * t * 10, 4, 5, '#91f6ff');
          }
        }
      } else image(g, key, Math.min(64, radius), 0, -u * 12);
    }
    g.restore();
    return true;
  }

  return { paint, draw, action, fall, link };
})();
