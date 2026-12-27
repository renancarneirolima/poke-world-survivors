// Somente desenho. A posição, o tempo e os acertos são definidos por catalog-family.
const familyLook = (() => {
  extraIcons.blastGlove = [
    '       aaaaaa',
    '     aadeeeeda',
    '   aaccccccdeda',
    '  adcaabbbbcda',
    'aaecaccccccddda',
    'addabbbbbbccdda',
    'abcaacccccbaaaa',
    'aecaadccccccdda',
    'adcaabddaabcdda',
    'abcabccccbaaaa',
    ' aaaaabbbbccda',
    '      aaaaaaa',
  ];
  const white = '#fffded';
  const weather = {
    sun: ['#e34020', '#ffbf41', 'flame', 1],
    rain: ['#3062d7', '#73ddff', 'drop', 2],
    snow: ['#72acda', '#edffff', 'tmIce', 2],
    sand: ['#9f5036', '#ecc070', 'tmBoulder', 6],
    clear: ['#827baa', '#eedff8', 'star', 6],
  };
  function sparkle(g, x, y, d, ink) {
    rect(g, x - d, y - 1, 2 * d, 3, ink);
    rect(g, x - 1, y - d, 3, 2 * d, ink);
    rect(g, x - 1, y - 1, 3, 3, white);
  }

  function lob(g, z, from, variant) {
    const t = (clock - z.born) / (z.until - z.born);
    const wishing = z.key === 'dex_lastResort';
    const full = variant === 'nova';
    const x = wishing ? z.x : from.x + (z.x - from.x) * t;
    const floor = wishing ? z.y : from.y + (z.y - from.y) * t;
    const h = wishing ? (full ? 153 : 96) * (1 - t * t) : Math.sin(t * Math.PI) * 61;
    const s = z.r * (0.22 + 0.45 * t);
    oval(g, z.x, z.y, s, s / 2, '#30184153');
    if (wishing) {
      const d = full ? 62 : 37;
      for (let i = 1; i <= (lightEffects() ? 2 : 4); i++)
        rect(g, x - d / (i + 2), floor - h - 10 * i, 2 * d / (i + 2), 13, '#ffcf5165');
      stamp(g, 'star', 6, x, floor - h, d, 3.8 * t);
      return;
    }
    g.translate(x, floor - h);
    g.rotate(TAU * t);
    if (z.key === 'dex_appleAcid') {
      // Casca, talo e folha se distinguem da semente usada pelo ícone provisório.
      for (const side of [-1, 1]) {
        pixoval(g, 4 * side, 0, 9, 11, '#792942');
        pixoval(g, 4 * side, 0, 7, 9, side < 0 ? '#ff4652' : '#d73336');
      }
      rect(g, -2, -15, 4, 8, '#683738');
      rect(g, 2, -15, 8, 5, '#67942d');
      rect(g, 4, -15, 5, 2, '#e4f268');
      rect(g, -8, -6, 4, 4, '#ffdab4');
    } else {
      const [rim, face, mark, k] = weather[variant];
      disk(g, 0, 0, 16, rim);
      disk(g, 0, -1, 13, face);
      stamp(g, mark, k, 0, 0, 21);
      rect(g, -10, -10, 4, 3, white);
    }
  }

  function impact(g, v, t) {
    const d = v.r * Math.sqrt(t);
    const acid = v.key === 'dex_appleAcid', wishing = v.key === 'dex_lastResort';
    const full = v.style === 'nova';
    const front = weather[v.style] || weather.clear;
    const color = acid ? '#aeef38' : wishing ? '#ffd345' : front[1];
    const n = (full ? 12 : 8) / (lightEffects() ? 2 : 1);
    if (acid) oval(g, 0, 0, d, d * 0.61, '#a6fa427d');
    else {
      pulseArc(g, 0, 0, d, 0, TAU, color, 6 - t * 4);
      if (full) pulseArc(g, 0, 0, d * 0.74, 0, TAU, white, 3);
    }
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + 0.36, x = d * Math.cos(a), y = d * Math.sin(a);
      if (acid) {
        const drop = y * 0.6 - (13 + i % 3 * 9) * Math.sin(Math.PI * t);
        disk(g, x, drop, 7 - t * 4, '#65892a');
        disk(g, x, drop - 1, 5 - t * 4, i % 2 ? color : '#e6fd59');
      } else if (wishing) sparkle(g, x, y, (full ? 10 : 6) * (1 - t), color);
      else stamp(g, front[2], front[3], x, y - t * 11, 21 - 12 * t, a + 3 * t);
    }
    if (wishing && t < 0.5) stamp(g, 'star', 6, 0, 0, (1 - t * 2) * (full ? 68 : 32));
  }

  function sweep(g, z, sign, size) {
    const fire = z.key === 'dex_bitterBlade', r = z.r;
    const edge = fire ? '#632b9e' : '#577acf';
    const face = fire ? '#eb77ff' : '#b6f3ff';
    g.translate(z.x, z.y);
    g.rotate(z.dir ?? 0);
    g.scale(1, sign);
    const n = lightEffects() ? 4 : 7;
    for (let i = n; i > 0; i--) {
      const f = i / n;
      g.save();
      g.rotate(-0.68 * f);
      g.globalAlpha *= (1 - f * 0.8) * 0.7;
      rect(g, 17 * size, -4, r - 17 * size, 8, face);
      if (fire) {
        const x = r * (0.85 + 0.13 * Math.cos(i * 4 + clock * 27));
        stamp(g, 'flame', 3, x, 0, 27 - 13 * f, -0.55);
      }
      g.restore();
    }
    // A ponta da espada segue o segmento usado pelo teste de colisão.
    g.scale(size, size);
    const end = r / size;
    rect(g, 7, -3, 20, 6, '#493563');
    rect(g, 20, -13, 7, 26, fire ? '#cc8cff' : '#ffbe36');
    rect(g, 26, -7, end - 42, 14, edge);
    rect(g, 26, -4, end - 42, 8, face);
    rect(g, 26, -4, end - 42, 3, white);
    for (let i = 0; i < 4; i++) {
      const w = 7 - i * 1.5;
      rect(g, end - 16 + 4 * i, -w, 4, 2 * w, edge);
      rect(g, end - 16 + 4 * i, 1 - w, 4, w, white);
    }
    sparkle(g, end, 0, 5, face);
  }

  function cross(g, z, crit) {
    const t = (clock - z.born) / (z.until - z.born);
    const r = z.r * (crit ? 1.2 : 1);
    g.translate(z.x, z.y);
    for (let j = 0; j < 2; j++) {
      const progress = clamp(t * 4 - j * 0.55, 0, 1);
      if (!progress) continue;
      g.save();
      g.rotate(j ? 2.38 : 0.76);
      const x = r * (progress * 2 - 1);
      const width = 10 - t * 7;
      rect(g, -r, -width, x + r, width * 2, crit ? '#b23e72' : '#6b2587');
      rect(g, -r, -width / 2, x + r, width, crit ? '#ffd43d' : '#f485f1');
      rect(g, -r, -width / 2, x + r, 2, white);
      sparkle(g, x, 0, 7 * (1 - t), '#efb6fc');
      for (let i = 1; i <= 3; i++)
        disk(g, x - r * i * 0.3, Math.sin(i * 2 + j) * t * r * 0.7, 5 - t * 4, '#d259de');
      g.restore();
    }
  }

  function snarl(g, z, i) {
    const t = (clock - z.born) / (z.until - z.born);
    const ink = ['#934ac7', '#4456bc', '#bf3255'][i % 3];
    g.translate(z.x, z.y);
    g.rotate(z.angle);
    for (let j = 0; j < 3; j++) {
      const span = 0.7 + 0.45 * t + j * 0.08;
      const r = z.r * (0.92 - j * 0.17);
      pulseArc(g, -9 * j, 0, r, -span, span, '#30183f', 9);
      pulseArc(g, -9 * j, 0, r, -span, span, ink, 6);
      pulseArc(g, -9 * j, 0, r + 2, -span, span, '#ffdbfb', 2);
    }
    for (const side of [-1, 1]) rect(g, z.r * 0.45, side * z.r * 0.38 - 2, 6, 4, '#ff375e');
  }

  function twister(g, z) {
    const r = z.r, dt = clock - z.born;
    g.translate(z.x, z.y);
    oval(g, 0, 0, r, r * 0.43, '#52297144');
    const count = lightEffects() ? 5 : 8;
    for (let i = 0; i < count; i++) {
      const f = (i + 1) / count, d = r * (0.16 + 0.8 * f);
      const a = 10 * dt - 6 * f;
      g.save();
      g.translate(0.23 * r * Math.sin(a), -r * f * 1.88);
      g.scale(1, 0.35);
      pulseArc(g, 0, 0, d, a, a + 5.5, '#803eceab', 12);
      pulseArc(g, 0, 0, d, a + 1, a + 3.6, i % 2 ? '#ffc6ff' : '#b7ecff', 7);
      g.restore();
      const x = Math.cos(a) * d * 1.27;
      rect(g, x, -r * f * 1.84 + Math.sin(a) * d * 0.51, 6, 4, i % 2 ? '#755563' : '#9d784f');
    }
  }

  function sand(g, z) {
    const count = lightEffects() ? 18 : 30;
    const r = z.r, t = clock - z.born;
    g.translate(z.x, z.y);
    disk(g, 0, 0, r, '#ddb56035');
    for (let i = 0; i < count; i++) {
      const f = 1 - ((i / count + t * 0.42) % 1);
      const a = 3.6 * t + i * 2.4, d = r * (0.26 + 0.72 * f);
      const color = i % 3 ? '#c5834a' : '#ffdf8a';
      pulseArc(g, 0, 0, d, a, a + 0.38, color, 2 + 5 * f);
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      rect(g, x - 2, y - 2, 6, 6, '#865232');
      rect(g, x - 2, y - 2, 4, 3, '#ffe19d');
    }
  }

  function dig(g, z) {
    const t = (clock - z.born) / (z.until - z.born);
    const r = z.r;
    oval(g, z.x, z.y, r * 0.84, r * 0.48, '#5b34204a');
    const n = lightEffects() ? 8 : 14;
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n;
      const x = z.x + r * Math.cos(a), floor = z.y + r * Math.sin(a) * 0.71;
      oval(g, x, floor, 8, 3, '#55282050');
      const h = (24 + 11 * (i % 3)) * Math.sin(t * Math.PI);
      stamp(g, 'tmBoulder', 6, x, floor - h, 11 + i % 4 * 3, a + 4 * t);
      rect(g, x - 4, floor - h * 0.48, 6, 4, '#e4a269');
    }
  }

  function song(g, v, t) {
    const r = Math.max(3, v.r * t);
    pulseArc(g, 0, 0, r, 0, TAU, '#42183b80', 16);
    pulseArc(g, 0, 0, r, 0, TAU, '#eb78f3', 3);
    const n = lightEffects() ? 8 : 16;
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n + t;
      const x = r * Math.cos(a), y = r * Math.sin(a) + Math.sin(a * 4 + 10 * t) * 6;
      const color = i % 2 ? '#ffe0ee' : '#e679fa';
      disk(g, x, y, 7, '#592963');
      disk(g, x, y, 5, color);
      rect(g, x + 3, y - 16, 3, 16, color);
      rect(g, x + 4, y - 16, 8, 4, color);
    }
  }

  function trail(g, z) {
    const t = (clock - z.born) / (z.until - z.born);
    const fire = z.key === 'dex_flareBlitz';
    const r = z.r;
    oval(g, z.x, z.y, r, r * 0.56, fire ? '#cf48135a' : '#7bc4ff76');
    const n = lightEffects() ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n;
      const x = z.x + r * Math.cos(a) * 0.6;
      const floor = z.y + 0.35 * r * Math.sin(a);
      if (fire) {
        const d = (1 - 0.5 * t) * (19 + 8 * Math.sin(i * 4 + clock * 21));
        stamp(g, 'flame', 1, x, floor - d * 0.36, d, 0.15 * Math.cos(clock * 17 + i));
      } else {
        oval(g, x, floor, 7, 6, '#edfaffcf');
        stamp(g, 'tmIce', 2, x, floor - 24 * ((t + i * 0.3) % 1), 14, 4 * t + i);
      }
    }
  }

  function brawl(g, z) {
    const t = clock - z.born, r = z.r;
    g.translate(z.x + 4 * Math.sin(t * 46), z.y + 3 * Math.cos(t * 38));
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 5 * t;
      const d = r * (0.58 + 0.11 * Math.cos(3 * a + 13 * t));
      const x = d * Math.cos(a), y = d * Math.sin(a);
      disk(g, x, y + 3, 0.48 * r, '#cb739bac');
      disk(g, x, y, 0.45 * r, '#ffcee7db');
    }
    for (let i = 0; i < 4; i++) {
      const a = 2.4 * i + t * 4;
      const d = r * (1 + 0.28 * Math.cos(t * 25 + i));
      const icon = i === 0 ? 'heart' : i === 1 ? 'eventFist' : 'star';
      stamp(g, icon, i < 2 ? 4 : 6, d * Math.cos(a), d * Math.sin(a), i < 2 ? 24 : 16, a);
    }
  }

  function action(g, v, t) {
    const r = v.r;
    if (v.key === 'dex_furyCutter' && v.style === 'cut') {
      const hot = p.furyChain > 1;
      const a = clamp(t * 1.7 - 0.8, 0, 1) * 2.1 - 1.12;
      const b = Math.min(1, t * 3 + 0.08) * 2.1 - 1.12;
      pulseArc(g, 0, 0, r, a, b, hot ? '#94b329' : '#24773c', 11);
      pulseArc(g, 0, 0, r + 1, a, b, hot ? '#fff680' : '#b1f56b', 6);
      pulseArc(g, 0, 0, r + 3, a, b, white, 2);
      sparkle(g, Math.cos(b) * r, Math.sin(b) * r, hot ? 10 : 6, '#eeff6a');
    } else if (v.key === 'dex_flail' && v.style === 'cut') {
      const d = r * (0.63 + 0.34 * t);
      pulseArc(g, 0, 0, d, -1 + t, 0.6 + t, '#c5efff', 4);
      for (let i = -1; i <= 1; i++) {
        const a = i * 0.8 + t * 0.4, l = d + t * 16;
        stamp(g, 'drop', p.hp < p.max * 0.35 ? 4 : 2, l * Math.cos(a), l * Math.sin(a) + t * t * 16, 14, a);
      }
    } else if (v.key === 'dex_gigatonHammer' && v.style === 'mark') {
      const w = r * (0.18 + 0.3 * t);
      pixoval(g, 0, 0, w, 0.37 * w, '#37263c75');
      for (const side of [-1, 1]) {
        const y = -r * (0.74 - t * 0.56);
        for (let i = 0; i < 4; i++) {
          rect(g, side * (w + i * 3), y - i * 3, 4, 5, '#e478aa');
          rect(g, side * (w + i * 3), y - i * 3, 4, 2, white);
        }
      }
    } else if (v.key === 'dex_falseSurrender' && v.style === 'mark') {
      pixoval(g, 0, 6, r * (1 - 0.4 * t), 5, '#2b113b68');
      strikeFx.mask(g, r, t, false);
    } else if (v.key === 'dex_dynamicPunch' && v.style === 'mark') {
      const dx = -19 * t;
      disk(g, dx, 0, r * (0.35 + 0.21 * t), '#ffbb4b85');
      stamp(g, 'blastGlove', t > 0.74 ? 1 : 6, dx, 0, r * (0.94 + 0.2 * t), -0.3);
    } else if (v.key === 'dex_dynamicPunch' && v.style === 'ring') {
      const d = r * Math.sqrt(t);
      disk(g, 0, 0, d, '#ff62307f');
      pulseArc(g, 0, 0, d, 0, TAU, '#ffec6c', 6 - 4 * t);
      for (let i = 0; i < 8; i++) {
        const a = TAU * i / 8;
        stamp(g, 'flame', 1, d * Math.cos(a), d * Math.sin(a), 23 - 15 * t, a + Math.PI / 2);
      }
    } else if (v.key === 'dex_forcePalm' && v.style === 'cut') {
      pulseArc(g, 0, 0, r * (0.4 + t), 0, TAU, '#81e5ff', 3);
      pulseArc(g, 0, 0, r * (0.6 + t), -0.87, 0.87, '#e0ffff', 4);
    } else if (v.key === 'dex_perishSong' && v.style === 'ring') song(g, v, t);
    else if (v.key === 'dex_appleAcid' || v.key === 'dex_lastResort' || v.key === 'dex_weatherBall') {
      impact(g, v, t);
    } else return false;
    return true;
  }

  return { action, lob, sweep, cross, snarl, twister, sand, dig, trail, brawl };
})();
