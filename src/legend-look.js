// A preparação, o voo e o contato leem o mesmo relógio de combate, sem sorteios visuais.
const legendLook = (() => {
  const rainbow = ['#ff6d4d', '#ffa329', '#fff362', '#91f080', '#69dfff', '#cd91ff'];
  function spark(g, x, y, d, color = '#fff') {
    rect(g, x - d, y - 1, d * 2, 2, color);
    rect(g, x - 1, y - d, 2, d * 2, color);
    rect(g, x - 1, y - 1, 2, 2, '#fff');
  }
  function bolt(g, length, amp, phase, width, edge) {
    g.beginPath();
    g.moveTo(0, 0);
    const n = lightEffects() ? 6 : 10;
    for (let i = 1; i < n; i++)
      g.lineTo(length * i / n, amp * Math.sin(phase + i * 4.1) * (i % 2 ? 1 : 0.54));
    g.lineTo(length, 0);
    g.lineWidth = width;
    g.strokeStyle = edge;
    g.stroke();
    g.lineWidth = Math.max(1, width * 0.37);
    g.strokeStyle = '#ffffe0';
    g.stroke();
  }

  // Sinais curtos já chegam transladados à origem e alinhados com o ângulo do golpe.
  function action(g, v, u) {
    const key = v.key, r = v.r;
    if (v.style === 'beam') {
      if (key === 'dex_electricTerrain' || key === 'dex_nastyPlot') {
        const cloud = key === 'dex_nastyPlot';
        bolt(g, r, cloud ? 16 : 11, Math.floor(u * 4) + v.x, 8 - 6 * u, cloud ? '#ffae37' : '#ffda49');
        spark(g, r, 0, 14 - u * 9);
      } else if (key === 'dex_skitterSmack') {
        const end = r * Math.min(1, u * 1.05), start = Math.max(0, end - 112);
        rect(g, start, -4, end - start, 8, '#7ae4fb70');
        rect(g, start, -1, end - start, 3, '#fbffff');
        for (let j = 1; j < 6; j++) rect(g, end - j * 14, 7 * Math.sin(j * 2 + u * 11), 7, 2, '#c7f6ff');
      } else if (key === 'dex_spacialRend') {
        const width = v.width * Math.sin(u * Math.PI) + 1;
        rect(g, 0, -width, r, width * 2, '#58276fcf');
        rect(g, 0, -1, r, 3, '#ffdffa');
        const x = Math.min(1, u * 2) * r;
        spark(g, x, 0, 13);
        for (let j = 0; j < 8; j++) {
          const d = (j + 0.5) * r / 8;
          rect(g, d, (width + 20 * u) * Math.sin(j * 18), 9, 3, '#e196fc');
        }
      } else return false;
      return true;
    }
    if (v.style === 'mark' && (key === 'dex_overheat' || key === 'dex_iceBurn')) {
      const ice = key === 'dex_iceBurn', d = (1 - u) * r;
      for (let i = 0; i < 8; i++) {
        const a = TAU * i / 8 + u * 3.8;
        stamp(g, ice ? 'gem' : 'flame', ice ? 2 : 1, Math.cos(a) * d, Math.sin(a) * d, 9 + 10 * u, a);
      }
      glow(g, 0, 0, r * u, ice ? 2 : 1, 0.7);
      return true;
    }
    if (v.style !== 'ring') return false;
    const color = burstColor[key];
    if (!color) return false;
    const icy = key === 'dex_glaciate' || key === 'dex_snowscape', time = key === 'dex_roarOfTime';
    const d = r * (time ? (1 - u) ** 2 : 1 - (1 - u) ** 3);
    if (time || icy) disk(g, 0, 0, d, '#e9ffff1c');
    if (key === 'dex_telekinesis') g.rotate(Math.atan2(v.y - p.y, v.x - p.x));
    pulseArc(g, 0, 0, d, 0, TAU, color, 7 - 5 * u);
    const n = lightEffects() ? 6 : 12;
    for (let i = 0; i < n; i++) {
      const dir = key === 'dex_telekinesis' ? i / n * 1.8 - 0.9 : TAU * i / n;
      const x = d * Math.cos(dir), y = d * Math.sin(dir);
      if (icy) stamp(g, 'gem', 2, x, y + 16 * u, 8 + i % 3 * 5, dir + u * 6);
      else if (time) {
        g.save();
        g.rotate(dir);
        bolt(g, d, 19, i * 4.6, 3, '#754bec');
        g.restore();
      } else if (key === 'dex_psychoBoost') {
        pulseArc(g, 0, 0, d * 0.73, dir + u, dir + u + 0.26, '#feccff', 4);
        rect(g, x, y, 4, 4, '#f5edff');
      } else {
        g.save();
        g.translate(x, y);
        g.rotate(dir + (key === 'dex_whirlwind' ? 0.62 : 0));
        rect(g, -r * 0.23, -1, r * 0.31, 3, color);
        if (key === 'dex_metalBurst') disk(g, 0, 0, 4, '#404559');
        else spark(g, 0, 0, 4);
        g.restore();
      }
    }
    return true;
  }
  const burstColor = {
    dex_whirlwind: '#e3efff', dex_roarOfTime: '#bdbaff', dex_glaciate: '#f1ffff',
    dex_snowscape: '#a1e6ff', dex_psychoBoost: '#fb77d2', dex_telekinesis: '#dd90ff',
    dex_metalBurst: '#cbd5f5', dex_nastyPlot: '#ffbf34', dex_electricTerrain: '#fff386',
  };

  // Campos sem um desenho local. A extensão do feixe é a que já foi alcançada no mapa.
  function lance(g, z, age) {
    const sea = z.key === 'dex_originPulse';
    const w = Math.max(2, z.r * (1 - age * 0.8)), color = sea ? '#4de3ff' : tones[z.k][3];
    g.rotate(z.angle);
    rect(g, 0, -w, z.span, 2 * w, color + '68');
    for (const s of [-1, 1]) rect(g, 0, s * w * 0.65 - 1, z.span, 3, sea ? '#c6faff' : '#ffe57a');
    rect(g, 0, -w * 0.22, z.span, w * 0.44, '#fffeff');
    for (let i = age * 97 % 42; i < z.span; i += 42) {
      if (sea) {
        rect(g, i, -w, 4, w, '#d8fffe');
        rect(g, i, -w, 9, 3, '#d8fffe');
      } else spark(g, i, Math.sin(i) * w * 0.76, 5, color);
    }
    stamp(g, sea ? 'drop' : 'gem', z.k, z.span, 0, w * 2, Math.PI / 2);
  }
  function halo(g, z, age) {
    const t = clock * 5 + z.x * 0.05;
    const d = z.r * Math.min(1, age * 4), h = (1 - age) ** 2;
    if (z.key === 'dex_ancientPower') {
      oval(g, 0, 20, z.r * 0.87, 4, '#5c3c4e48');
      stamp(g, 'dex_boulder', z.k, 0, h * 23, d * 2.48, t);
      for (let i = 0; i < 3; i++) spark(g, (i - 1) * d, 20 - (age * 49 + i * 11) % 38, 3, '#ffbd73');
    } else if (z.key === 'dex_magicalLeaf') {
      stamp(g, 'leaf', 0, 0, h * 18, d * 2.5, t);
      spark(g, Math.cos(t) * d, Math.sin(t) * d + h * 18, 5, rainbow[Math.floor(age * 6) % 6]);
    } else if (z.key === 'dex_diamondStorm') {
      glow(g, 0, 0, d * 2.1, z.k);
      stamp(g, 'gem', z.k, 0, 3 * Math.cos(t), d * 2.4, 0.35 * Math.sin(t));
      spark(g, d * Math.cos(t), d * Math.sin(t), 3 + age * 3);
    } else if (z.icon === 'dex_orb') {
      disk(g, 0, 0, d, '#68237e');
      disk(g, 0, 0, d * 0.73, '#ff89e5');
      stamp(g, 'star', 4, 0, 0, d * 1.5, clock * 6);
      g.scale(1, 0.5);
      for (let i = 0; i < 3; i++) pulseArc(g, 0, 0, 30, t + i * 2.1, t + i * 2.1 + 1.7, '#ffcdff', 3);
    } else stamp(g, 'orb', 4, 0, 0, d * 1.7, t);
  }
  function embers(g, z, age) {
    const sacred = z.key === 'dex_sacredFire', r = z.r, t = clock * 6 + z.x + z.y;
    g.globalAlpha *= Math.min(1, 4 * (1 - age));
    oval(g, 0, 0, r, r * 0.73, sacred ? '#ffb41d50' : '#a7492b52');
    if (!sacred) {
      g.rotate(z.x);
      bolt(g, r * 0.94, 7, z.x, 3, '#ee470c');
      g.rotate(2.5);
      bolt(g, r * 0.86, 4, z.y, 3, '#e44a1b');
    } else stamp(g, 'flame', 1, 0, -5, r * (1.25 + 0.3 * Math.sin(t)));
    for (let i = 0; i < 3; i++) {
      const h = (clock * 28 + i * 13 + Math.abs(z.x)) % 27;
      rect(g, Math.cos(i * 2 + t) * r * 0.58, -h, 3, 4, sacred ? rainbow[(i * 2 + 1) % 6] : '#ffe275');
    }
  }
  function shock(g, z, u) {
    const steel = z.key === 'dex_doubleIronBash', solar = z.key === 'dex_sunsteelStrike';
    const color = steel ? '#9fa8ca' : solar ? '#ffc038' : '#fdbce4';
    if (solar) disk(g, 0, 0, z.r, '#ffbc3352');
    if (steel) g.scale(1, 0.73);
    pulseArc(g, 0, 0, z.r, 0, TAU, color, 11 - u * 7);
    pulseArc(g, 0, 0, z.r * 0.91, 0, TAU, '#ffffe9', 3);
    const n = lightEffects() ? 8 : 16;
    for (let i = 0; i < n; i++) {
      g.rotate(TAU / n);
      if (steel) stamp(g, 'dex_boulder', 5, z.r, 0, 11 + i % 4 * 4, 6 * u);
      else {
        rect(g, z.r * 0.65, -2, z.r * (i % 2 ? 0.34 : 0.58), 4, i % 2 ? color : '#fff9ab');
        if (!solar) spark(g, z.r, 0, 5, color);
      }
    }
  }
  function mist(g, z, age) {
    const r = z.r;
    g.rotate(angle(z.origin, z));
    for (let i = 4; i >= 1; i--) {
      const d = i * 0.75 * r;
      disk(g, -d, r * 0.5 * Math.sin(age * 12 + i), r * (0.88 - i * 0.1), '#ffddf781');
    }
    disk(g, 0, 0, r, '#de7797');
    disk(g, 0, 0, r * 0.83, '#ffe1ff');
    stamp(g, 'wing', 4, 0, 0, 1.85 * r, -0.6 + 0.25 * Math.cos(age * 24));
    spark(g, 0, -r * 0.72, 5);
  }
  function teeth(g, z, age) {
    const gap = Math.max(0, 1 - age * 3) * z.r * 0.52;
    for (let side = 0; side < 2; side++) {
      g.rotate(Math.PI);
      for (let i = -3; i <= 3; i++) {
        const x = z.r * i * 0.24, y = gap + z.r * (0.24 - 0.02 * i * i);
        for (let j = 0; j < 5; j++) {
          const w = (5 - j) * z.r / 50;
          rect(g, x - w, y - j * z.r * 0.06, 2 * w, z.r * 0.09, side ? '#fff6b6' : '#fff');
        }
      }
    }
  }
  const fields = {
    dex_sacredFire: embers, dex_scorchingSands: embers,
    dex_originPulse: lance, dex_judgment: lance, dex_mistBall: mist,
    dex_psychoBoost: halo, dex_ancientPower: halo, dex_magicalLeaf: halo, dex_diamondStorm: halo,
    dex_lunarBlessing: shock, dex_doubleIronBash: shock, dex_sunsteelStrike: shock,
    dex_belch: teeth,
    dex_thunderCage(g, z, age) {
      g.rotate(z.born);
      oval(g, 0, 0, z.r, z.r * 0.7, '#91623675');
      bolt(g, z.r, 6, Math.floor(age * 10), 4, '#ffbf03');
    },
  };
  function field(g, z) {
    const draw = fields[z.key];
    if (z.paint || !draw) return false;
    g.save();
    g.translate(z.x, z.y);
    draw(g, z, (clock - z.born) / (z.until - z.born));
    g.restore();
    return true;
  }

  function psychic(g, b) {
    const love = b.moveKey === 'dex_heartSwap', r = b.r;
    const color = love ? '#ff86b6' : b.k === 6 ? '#ffbe30' : b.k === 4 ? '#f58ecd' : '#86bbff';
    const dir = Math.atan2(b.vy, b.vx);
    g.translate(0, Math.sin(b.age * 14) * (love ? 3 : 1));
    for (let i = 1; i < 5; i++) {
      const dx = i * 7 * Math.cos(dir), dy = i * 7 * Math.sin(dir);
      if (love) spark(g, -dx, -dy + 6 * Math.sin(i + b.age * 15), 4 - i * 0.56, color);
      else disk(g, -dx, -dy, r * (1 - i / 5), color + '88');
    }
    if (love) stamp(g, 'heart', b.k, 0, 0, r * 2.38, 0.25 * Math.cos(b.age * 16));
    else {
      disk(g, 0, 0, r, color);
      disk(g, 0, 0, r * 0.62, '#fff9ef');
      const orbit = b.age * 16;
      for (let i = 0; i < 3; i++) {
        const a = orbit + i * TAU / 3;
        spark(g, Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3, 4, color);
      }
    }
  }
  function needle(g, b) {
    const color = b.moveKey === 'dex_skitterSmack' ? '#99ecff' : '#c582ff';
    g.rotate(Math.atan2(b.vy, b.vx));
    const r = b.r;
    if (b.moveKey === 'dex_skitterSmack') {
      for (let i = 0; i < 3; i++) {
        const y = (i - 1) * r * 0.6;
        rect(g, -r * 2 - i * 2, y - 2, 2 * r, 4, color);
        rect(g, -r, y - 1, 1.4 * r, 2, '#fff');
      }
      stamp(g, 'crescent', 2, 0, 0, r * 2.6);
    } else {
      rect(g, -r * 3.8, -1, r * 3, 2, color);
      stamp(g, 'barb', 3, 0, 0, r * 3.8);
      spark(g, 1.65 * r, 0, 3 + Math.sin(b.age * 26), color);
    }
  }
  function shot(g, b) {
    const key = b.moveKey;
    if (key !== 'dex_mysticalPower' && key !== 'dex_heartSwap' &&
        key !== 'dex_fellStinger' && key !== 'dex_skitterSmack') return false;
    g.save();
    g.translate(b.x, b.y);
    if (key === 'dex_mysticalPower' || key === 'dex_heartSwap') psychic(g, b);
    else needle(g, b);
    g.restore();
    return true;
  }

  function cyclone(g, z) {
    const strength = clamp(Math.min((clock - z.born) / 0.35, (z.until - clock) / 0.28), 0, 1);
    const t = clock * 8 + z.born;
    g.translate(z.x, z.y);
    g.globalAlpha *= strength;
    oval(g, 0, 0, z.r, z.r * 0.58, '#92a4e535');
    const n = lightEffects() ? 4 : 7;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), r = z.r * (0.22 + 0.78 * f) * strength;
      const a = t - f * 4.8, x = Math.cos(a) * f * 9, y = -f * 1.4 * z.r * strength;
      g.save();
      g.translate(x, y);
      g.scale(1, 0.39);
      pulseArc(g, 0, 0, r, a, a + 5, '#7b98d49c', 13);
      pulseArc(g, 0, 0, r, a + 1, a + 4.3, '#def7ff', 7);
      g.restore();
      stamp(g, i % 2 ? 'wing' : 'leaf', i % 2 ? 5 : 0, x + r * Math.cos(a), y + r * 0.39 * Math.sin(a), 13, a);
    }
  }
  function wings(g, b) {
    const t = 19 * b.age;
    g.save();
    g.translate(b.x, b.y);
    g.rotate(Math.atan2(b.vy, b.vx));
    for (let i = 0; i < rainbow.length; i++) {
      const dy = (i - 2.5) * 5;
      for (let j = 0; j < 3; j++) {
        const x = -16 - j * 18 - (b.age * 97 + i * 7) % 18;
        rect(g, x, dy + 4 * Math.sin(t + j + i * 0.5), 13 - j * 3, 4 - j, rainbow[i]);
      }
    }
    for (const side of [-1, 1]) {
      const flap = 0.7 + 0.25 * Math.cos(t);
      stamp(g, 'wing', 1, -2, side * 27 * flap, 38, side * flap);
      stamp(g, 'wing', 6, 3, side * 20 * flap, 29, side * flap);
    }
    stamp(g, 'flame', 1, 4, 0, 40, Math.PI / 2);
    spark(g, 15, -2, 5);
    g.restore();
  }
  function wire(g, z, dx, dy) {
    const t = clock - z.born;
    glow(g, z.x, z.y, 19, 6);
    if (t >= 0.15) {
      g.save();
      g.translate(z.x, z.y);
      g.rotate(Math.atan2(dy, dx));
      bolt(g, Math.hypot(dx, dy), 9, Math.floor(clock * 26) + z.x, 5, '#efac1b');
      g.restore();
    }
    rect(g, z.x - 6, z.y - 9, 12, 17, '#37374b');
    rect(g, z.x - 4, z.y - 7, 8, 9, Math.sin(t * 25) > 0 ? '#ffdd44' : '#ffffcd');
    for (const s of [-1, 1]) rect(g, z.x + s * 3 - 1, z.y + 8, 3, 5, '#ede8de');
  }
  // As indicações duram entre lançamentos e desaparecem ao abandonar o golpe.
  function charge(g) {
    const moves = p?.moves;
    if (!moves) return;
    const heat = moves.dex_overheat && p.legendCounts?.dex_overheat % 3;
    const gold = moves.dex_ancientPower && p.legendBuffs?.dex_ancientPower?.until > clock;
    const steel = moves.dex_metalBurst && p.legendBuffs?.dex_metalBurst?.until > clock;
    if (!heat && !gold && !steel) return;
    g.save();
    g.translate(p.x, p.y - 8);
    if (heat || gold) {
      const n = lightEffects() ? 5 : 8;
      for (let i = 0; i < n; i++) {
        const d = (i * 13 + 44 * clock) % 39;
        const x = (i % 2 ? 1 : -1) * (19 + 6 * Math.sin(clock * 4 + i));
        if (gold) spark(g, x, -d, 3, i % 2 ? '#ff9bd4' : '#ffdf69');
        if (heat === 2) stamp(g, 'flame', 1, x, -d * 0.56, 16 - d * 0.25);
        else if (heat) rect(g, x, -d * 0.8, 3, 4, i % 2 ? '#ff812e' : '#ffce4e');
      }
    }
    if (steel) {
      for (let i = 0; i < 4; i++) {
        const a = TAU * i / 4 + clock * 1.4;
        const x = Math.cos(a) * 28, y = Math.sin(a) * 17;
        rect(g, x - 5, y - 6, 10, 13, '#4a556d');
        rect(g, x - 4, y - 5, 8, 10, '#92a2bf');
        rect(g, x - 4, y - 5, 7, 2, '#e3f7ff');
      }
    }
    g.restore();
  }
  return { action, field, shot, cyclone, wings, wire, bolt, spark, charge };
})();
