const elements = ['grass', 'fire', 'water', 'dragon', 'danger', 'ghost', 'gold'];
const tones = [
  '174c46 268544 67c637 cff955 f4ffc7',
  '931d25 e53613 ff8022 ffcc42 fffadd',
  '1d439c 2676ea 32bcfc 8df5ff efffff',
  '57119b 812bea b061ff e1a8ff ffffff',
  '670c37 c11737 fb274e ff826a ffffff',
  '293193 4162fc 829aff c2faff ffffff',
  '87322a dc7618 fdb72d ffe971 ffffff',
].map(ramp);
const mudPalette = ['#432432', '#744031', '#ad633b', '#e49b57', '#ffe4a1'];
const drawings = {
  ...extraIcons,
  iceLance: [
    '  aa',
    ' aedaaaa',
    'aceeddddaaa',
    ' addeeeeeeeddcaa',
    'abcdddddccca',
    ' acbccca',
    '  abaa',
  ],
  barb: [
    'aa',
    'acaaa  aa',
    ' acecaaedaaa',
    '  acdddeeeeeedaa',
    '  abcccddca',
    ' abbaa aba',
    'aa',
  ],
  crescent: [
    ' aa',
    '  aca',
    '   aeda',
    '    aecca',
    '     aedca',
    '     acedca',
    '      aedca',
    '      aedda',
    '     acedca',
    '     aedca',
    '    aecca',
    '   aeda',
    '  aca',
    ' aa',
  ],
  drillCone: [
    ' aaa',
    ' adca aa',
    ' acddaedaaa',
    'acccdeccedcaaa',
    'addeebdeebdeedaa',
    'abccdbccdbccca',
    ' acccaccaaa',
    ' abca aa',
    ' aaa',
  ],
  auraPalm: [
    '     aaaa',
    '   aacddca',
    '  aceddaaaaa',
    ' acccaacdddca',
    ' acddccaaaaa',
    'aadedddcdddeca',
    'acdedeeccaaaa',
    'acdeeedccddca',
    ' acdedccaaaa',
    '  acccccddca',
    '   abbcaaaa',
    '    aaa',
  ],
  quake: [
    '       aa',
    '   aa  aca  aa',
    '   aca ada aca',
    '    aa  a  aa',
    '     aaca',
    '  aaaddaaaadaa',
    ' acbbbaaadcccca',
    'abccbbbaaaabbba',
    ' aabbbacbaabaa',
    '   aaacbaaaa',
    '     aaa',
  ],
  mud: [
    '         aa',
    '   aa   adea',
    '  ada   accba',
    '   a     abba',
    '     aaa   a',
    '    aeddaaa',
    '   aeddddcba',
    '  addcccddcba',
    '  accbbcccbba',
    ' aacbbbabbbaaa',
    'abbbbbbbbbbbba',
    ' aaaaaaaaaaaa',
  ],
  flame: [
    '       a',
    '      aba',
    '     abba',
    '     abca',
    '   a abcca  a',
    '   baabccabb',
    '  abbbcdbbca',
    '  abccdcccba',
    ' abccddccbba',
    ' abccdedccba',
    ' abcddeedcba',
    '  abdeeedba',
    '   abcddba',
    '    aaaa',
  ],
  leaf: [
    '            aa',
    '         aaada',
    '      aaadddca',
    '    aacdddcca',
    '   acdeddcbca',
    '  acdddcbcca',
    ' acdddcbbcca',
    ' acdccbbcca',
    ' acdcbbcba',
    ' accbbcba',
    '  bbbaa',
    ' aba',
    'aa',
  ],
  orb: [
    '    aaaaa',
    '  aacdddcaa',
    ' abdeeddccba',
    ' acdeedcccca',
    'acdddcccccbaa',
    'acddcccccbbba',
    'acccccccbbbba',
    'abccccbbbbbba',
    'abbccbbbbbaba',
    ' abbbbbbbbaa',
    ' aabbbbbbbaa',
    '  aaaaaaaa',
    '    aaaaa',
  ],
  drop: [
    '      a',
    '     aea',
    '     ada',
    '    acdda',
    '   acddcca',
    '   acdcdca',
    '  acdcccdca',
    ' acddcccdcca',
    ' acedcccddba',
    ' acecccccbba',
    ' abcddcccbba',
    ' abbcdddbbba',
    '  abbbbbbba',
    '    aaaaa',
  ],
  beam: [
    '           e',
    '        aade',
    '     aaabcdde',
    '   aabcdddeee',
    'aabcdddeeeeee',
    '   aabcdddeee',
    '     aaabcdde',
    '        aade',
    '           e',
  ],
  ring: [
    '    aaaaa',
    '  abcccccca',
    ' abcdddddcca',
    ' acdeaaadcca',
    'acda    adcca',
    'acc      adca',
    'acd      aeca',
    'acc      adca',
    'accda   adcca',
    ' abccaaaccba',
    ' abbcccccbaa',
    '  abbbbbbba',
    '    aaaaa',
  ],
  seed: [
    '     aa aaa',
    '     accddba',
    '  aaaaccbaa',
    ' acddaaba',
    ' abbbabbaaa',
    '  aaaadddcba',
    '   abcddccba',
    '  abccdeccba',
    '  abccdcccba',
    '  abcccccba',
    '   abbbbba',
    '    aaaaa',
  ],
  coal: [
    '      aaa',
    '     adecaa',
    '    acddabba',
    '   acddabbba',
    '  acddabbbba',
    ' acddabbbba',
    'acddabbbba',
    'acadabbba',
    'abbaabba',
    ' abbaaa',
    '  aa',
  ],
  wing: [
    '        aaa',
    '      aadda',
    '    aaddeaa',
    '   acddaab',
    '  acddaddaa',
    ' acdaaddaa',
    ' acdddaab',
    ' acdaadba',
    'abddcab',
    ' aba a',
    'aa',
  ],
  heart: [
    ' aaaa   aaaa',
    'abedda aaccba',
    'aedddcaccccca',
    'addcccccccdda',
    'acccccccccbba',
    'abcccccccbbba',
    ' abbcccccbaa',
    '  abbcccbba',
    '   abbbbba',
    '    abbba',
    '     aba',
    '      a',
  ],
  gem: [
    '    aaaa',
    '   adeeda',
    '  acdddcca',
    ' abcccddcca',
    'abbbcccddbba',
    ' abbbbcccba',
    '  abbbccba',
    '   abbbba',
    '    aaaa',
  ],
  star: [
    '     a',
    '     d',
    '    ada',
    '    cdc',
    ' aaacdcaaa',
    'acddeeedddca',
    ' aaacdcaaa',
    '    cdc',
    '    ada',
    '     d',
    '     a',
  ],
};
const stamps = {};
function art(name, type = 0) {
  if (name === 'xp') return xpCandy(0, 3);
  let id = name + type;
  if (stamps[id]) return stamps[id];
  let c = cv(16),
    g = c.getContext('2d'),
    a = drawings[name] || drawings.orb,
    p = name === 'mud' ? mudPalette : tones[type],
    w = Math.max(...a.map((s) => s.length));
  a.forEach((row, y) =>
    [...row].forEach((v, x) => {
      if (v !== ' ')
        rect(
          g,
          x + Math.floor((16 - w) / 2),
          y + Math.floor((16 - a.length) / 2),
          1,
          1,
          p[v.charCodeAt(0) - 97],
        );
    }),
  );
  stamps[id] = c;
  return c;
}
function icon(n, k, cls = '') {
  return '<img class="ico ' + cls + '" alt="" src="' + art(n, k).toDataURL() + '">';
}
// Luzes dos golpes em faixas de cor, com pontilhado entre a chama e o ar.
// Cada tipo reutiliza a mesma textura pequena em todo o combate.
const halos = [], attackHalos = [];
function attackGlow(k) {
  if (attackHalos[k]) return attackHalos[k];
  const c = cv(32), g = c.getContext('2d');
  const ramp = [tones[k][3] + 'e0', tones[k][3] + '9c', tones[k][2] + '66',
    tones[k][2] + '39', tones[k][1] + '21'];
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const distance = Math.hypot(x - 15.5, y - 15.5);
      const band = Math.floor(distance / 3.15 + ((x + y) % 2 ? 0.23 : -0.11));
      if (band < ramp.length) rect(g, x, y, 1, 1, ramp[band]);
    }
  }
  return (attackHalos[k] = c);
}
function glow(g, x, y, size, k, str = 0.5) {
  if (g.canvas === moveSurface) {
    const alpha = g.globalAlpha;
    g.globalAlpha *= str;
    g.drawImage(attackGlow(k), x - size, y - size, size * 2, size * 2);
    g.globalAlpha = alpha;
    return;
  }
  if (!halos[k]) {
    let c = cv(64),
      gg = c.getContext('2d'),
      r = gg.createRadialGradient(32, 32, 1, 32, 32, 32);
    r.addColorStop(0, tones[k][3]);
    r.addColorStop(0.44, tones[k][2] + '75');
    r.addColorStop(1, tones[k][1] + '00');
    gg.fillStyle = r;
    gg.fillRect(0, 0, 64, 64);
    halos[k] = c;
  }
  let a = g.globalAlpha;
  g.globalAlpha = a * str;
  g.drawImage(halos[k], x - size, y - size, size * 2, size * 2);
  g.globalAlpha = a;
}
function stamp(g, name, k, x, y, size, angle = 0) {
  if (angle) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.rotate(angle);
    g.drawImage(art(name, k), -size / 2, -size / 2, size, size);
    g.restore();
  } else g.drawImage(art(name, k), Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}
// Um pixel da arte ocupa duas unidades do mapa. Os quatro quadros por cor
// incluem a sombra fixa no chão e uma versão sem sombra para a coleta.
const candyPixels = [
  '   aaa   ',
  'aaadcdaaa',
  'adbdecbda',
  ' abcccba ',
  'acbcdcbca',
  'aaabbbaaa',
  '   aaa   ',
];
const candyColors = [
  '12152a 193caa 3485ff 87dfff ffffff',
  '101b24 127137 32cf60 95ff9e ffffff',
  '23132a b73911 ff7418 ffd56a ffffff',
  '1a1030 6b20ab b250f6 f39dff ffffff',
].map(ramp);
const candyFrames = [];
function xpCandy(tier, pose) {
  const key = tier * 4 + pose;
  if (candyFrames[key]) return candyFrames[key];
  const s = unitScale,
    c = cv(9 * s, (pose === 3 ? 9 : 10) * s),
    g = c.getContext('2d');
  const top = pose === 3 ? 1 : pose;
  if (pose !== 3) {
    rect(g, 1.5 * s, 8 * s, 6 * s, s, '#12203559');
    rect(g, 2.5 * s, 9 * s, 4 * s, s, '#1220353d');
  }
  candyPixels.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === ' ') continue;
      rect(g, x * s, (y + top) * s, s, s, candyColors[tier][row.charCodeAt(x) - 97]);
    }
  });
  candyFrames[key] = c;
  return c;
}
function paintXp(g, drop) {
  const tier = drop.value >= 40 ? 3 : drop.value >= 10 ? 2 : drop.value >= 3 ? 1 : 0;
  const pose = drop.pull ? 3 : 1 + Math.round(1.2 * Math.sin(clock * 4 + drop.x * 0.31 + drop.y * 0.17));
  const sprite = xpCandy(tier, pose);
  const offset = sprite.width / 2;
  g.drawImage(sprite, Math.round(drop.x - offset), Math.round(drop.y - offset));
}

function burst(x, y, k, r = 14, count = 8, kind) {
  if (lightEffects()) {
    // A explosão continua visível, mesmo com o orçamento de faíscas cheio.
    if (rings.length >= 40 && r < 36) return;
    count = Math.min(128 - sparks.length, Math.ceil(count * 0.55));
  }
  if (kind !== 'evolved') rings.push({ x, y, k, r, age: 0, len: r > 36 ? 0.36 : 0.19 });
  for (let i = 0; i < count; i++) {
    let a = fxRandom() * TAU,
      s = (0.4 + fxRandom()) * r * 3;
    sparks.push({
      x,
      y,
      k,
      vx: s * Math.cos(a),
      vy: s * Math.sin(a) - 26,
      len: 0.18 + fxRandom() * 0.25,
      age: 0,
      w: 2 + fxRandom() * 3,
    });
  }
}
function tickFX(dt) {
  for (let o of sparks) {
    o.vy += 189 * dt;
    o.x += o.vx * dt;
    o.y += o.vy * dt;
  }
  for (let ar of [rings, sparks, numbers]) {
    let j = 0;
    for (let o of ar) {
      o.age += dt;
      if (o.age < o.len) ar[j++] = o;
    }
    ar.length = j;
  }
}
// O centro fica livre para a animação própria do golpe. Os estilhaços
// acompanham a borda do impacto e somem antes da próxima onda.
function impactRim(g, o, r, f, colors) {
  const count = lightEffects() ? 4 : 6;
  const turn = TAU / count;
  const span = turn * (0.81 - 0.44 * f);
  const size = 2 + Math.round(3 * (1 - f));
  const base = (o.k + 1) * 0.43 + f * (o.k % 2 ? 0.74 : -0.74);
  for (let j = 0; j < count; j++) {
    const a = base + j * turn;
    pulseArc(g, o.x, o.y, r, a, a + span, colors[j % 2 ? 3 : 2], size - 1);
    const c = Math.cos(a), s = Math.sin(a);
    const d = r * (0.92 + 0.15 * f);
    const x = o.x + c * d, y = o.y + s * d;
    if (o.k === 2) {
      // Espuma salta para fora, deixando uma gota menor junto da onda.
      rect(g, x, y - 9 * f, size, size + 2, colors[3]);
      rect(g, x - c * 6, y - s * 6, 3, 3, colors[4]);
    } else if (o.k === 0 || o.k === 1) {
      const lift = o.k === 1 ? 17 * f : 4 * Math.sin(a + f * 8);
      rect(g, x - size, y - lift, size * 2, size, colors[2]);
      rect(g, x, y - lift - size, size, size, colors[4]);
    } else {
      rect(g, x - size, y - 1, 2 * size, 3, colors[3]);
      rect(g, x - 1, y - size, 3, 2 * size, colors[4]);
    }
  }
}
function paintFX(g, includeShots = true) {
  for (let o of rings) {
    if (o.shot) {
      if (includeShots) shotFx.paint(g, o);
      continue;
    }
    let f = o.age / o.len,
      r = o.r * (1 - (1 - f) ** 3),
      p = tones[o.k];
    g.globalAlpha = 1 - f;
    glow(g, o.x, o.y, r * 1.4, o.k);
    if (o.r >= 36) impactRim(g, o, r, f, p);
    else pulseArc(g, o.x, o.y, r, 0, TAU, p[3], 1 + 3 * (1 - f));
  }
  for (let s of sparks) {
    let f = s.age / s.len;
    g.globalAlpha = 1 - f * 0.85;
    rect(g, s.x, s.y, s.w * (1 - f) + 1, s.w * (1 - f) + 1, tones[s.k][4 - Math.floor(f * 4)]);
  }
  g.globalAlpha = 1;
}
function paintDamageNumbers(g) {
  // Prioridade aos PV do parceiro, à cura e aos itens. Preserva a
  // contabilização de dano dos alvos mesmo com muitos impactos na tela.
  let remaining = lightEffects() ? 28 : Infinity;
  for (let i = numbers.length - 1; i >= 0; i--) {
    const n = numbers[i];
    if (remaining !== Infinity && ['hit', 'status', 'burst', 'ward'].includes(n.category) && --remaining < 0)
      continue;
    let f = n.age / n.len;
    g.globalAlpha = Math.min(1, (1 - f) * 3);
    label(
      g,
      n.text,
      n.x + n.dx * f,
      n.y - 28 * Math.sqrt(f),
      n.c,
      (n.big ? 19 : 15) + Math.round(4 * (1 - f) ** 5),
      2,
    );
  }
  g.globalAlpha = 1;
}
// O alcance do sopro cresce com cada pulso. Só o núcleo é opaco para
// manter os alvos e os avisos de perigo visíveis sob os leques de Outrage.
function paintBreath(g, b) {
  const f = b.age / b.len;
  const size = Math.min(26, b.r * 1.7);
  const alpha = Math.min(1, (1 - f) * 3.5);
  const twist = 26 * b.age + b.angle * 8;
  g.save();
  g.globalAlpha = alpha;
  glow(g, b.x, b.y, b.r * 1.45, 3, 0.58);
  g.translate(Math.round(b.x), Math.round(b.y));
  g.rotate(b.angle);
  for (let i = 3; i > 0; i--) {
    const d = Math.min(8, b.r * 0.4) * i;
    const side = Math.sin(twist + i) * (2 + i);
    const w = size * (0.32 - i * 0.05);
    rect(g, -d - w, side - w / 2, w * 1.7, w, i === 1 ? '#ae62ffb0' : '#7039ec8c');
    rect(g, -d, -side * 1.6, 2, 2, '#ffddff');
  }
  stamp(g, 'flame', 3, 0, 0, size, -Math.PI / 2 + Math.sin(twist) * 0.14);
  g.restore();
}
// A frente de lama acompanha a direção e o raio da colisão. A espuma
// alterna entre seis quadros em pixel art sem girar o ícone da carta.
const mudFrames = [];
function mudCrest(frame) {
  if (mudFrames[frame]) return mudFrames[frame];
  const tile = cv(36, 36), g = tile.getContext('2d');
  for (let y = -16; y <= 16; y++) {
    const t = y / 16, rim = Math.sqrt(1 - t * t);
    const phase = frame * TAU / 6 + y * 0.55;
    const front = Math.round(15 * rim - 2 + Math.sin(phase) * 0.85);
    const back = Math.round(front - rim * (12 + 2 * Math.cos(phase)) - 1);
    for (let x = back; x <= front; x++) {
      const d = front - x, edge = Math.abs(y) === 16 || x === back || !d;
      const shade = edge ? 0 : d === 1 || x < back + 3 ? 1 :
        d < 4 && Math.cos(phase * 2) > 0.15 ? 4 : d < 5 + Math.sin(phase) ? 3 : 2;
      rect(g, 18 + x, 18 + y, 1, 1, mudPalette[shade]);
    }
  }
  return (mudFrames[frame] = tile);
}
function paintMudShot(g, b) {
  const r = b.r;
  g.save();
  g.globalAlpha *= clamp((b.len - b.age) / 0.12, 0, 1);
  g.translate(Math.round(b.x), Math.round(b.y));
  g.rotate(b.angle);
  if (r < 7) {
    stamp(g, 'mud', 6, 0, 0, 3 * r);
  } else {
    // Os respingos se dispersam atrás da onda sem aumentar a área de dano.
    for (let i = 0; i < 10; i++) {
      const t = (b.age * 3 + i * 0.37) % 1;
      const x = (0.26 - t * 1.15) * r;
      const y = (i % 2 ? 1 : -1) * (0.32 + (i % 5) * 0.13 + t * 0.33) * r;
      const s = Math.max(2, Math.round(r * 0.17 * (1 - t)));
      rect(g, x, y, s + 2, s + 2, mudPalette[0]);
      rect(g, x + 1, y + 1, s, s, mudPalette[2 + (i % 2)]);
    }
    const d = Math.round((r * 18) / 16);
    g.drawImage(mudCrest(Math.floor(b.age * 16) % 6), -d, -d, 2 * d, 2 * d);
  }
  g.restore();
}
// A ponta acompanha a velocidade instantânea, inclusive depois de perseguir ou ricochetear.
const aimedShots = {
  dex_icicleSpear: ['iceLance', 2],
  dex_poisonSting: ['barb', 3],
  dex_fellStinger: ['barb', 0],
  dex_spikeCannon: ['barb', 6],
  dex_skitterSmack: ['crescent', 0],
  dex_psychoCut: ['crescent', 3],
  dex_airCutter: ['crescent', 5],
  dex_razorWind: ['crescent', 2],
  dex_magicalLeaf: ['leaf', 0],
  dex_forcePalm: ['auraPalm', 2],
  needles: ['barb', 0],
  drill: ['drillCone', 5],
};
function paintAimedShot(g, b, [shape, k]) {
  const a = b.vx || b.vy ? Math.atan2(b.vy, b.vx) : b.angle;
  const r = Math.max(6, b.r), t = tones[k];
  const flutter = Math.sin(20 * b.age);
  g.save();
  g.translate(Math.round(b.x), Math.round(b.y));
  g.rotate(a);
  glow(g, 0, 0, r * 2.6, k, 0.52);
  if (shape === 'crescent') {
    for (let i = 2; i >= 1; i--) {
      g.globalAlpha = 0.48 / i;
      stamp(g, shape, k, -i * r * 0.58, 0, r * (2.5 - i * 0.32));
    }
  } else if (shape === 'leaf') {
    for (let i = 1; i <= 6; i++) {
      const y = Math.sin(16 * b.age + i) * i;
      const x = -i * 6;
      rect(g, x - 2, y, 5, 1, t[3]);
      rect(g, x, y - 2, 1, 5, i % 2 ? '#fff1ac' : '#aaffbb');
    }
  } else if (shape === 'auraPalm') {
    pulseArc(g, 0, 0, r * (0.84 + 0.25 * flutter), 0, TAU, '#bafaff', 2);
  } else {
    for (let i = 1; i <= 6; i++) {
      const h = Math.max(1, Math.round(r * (7 - i) / 16));
      const x = -r * (0.5 + i * 0.48);
      g.globalAlpha = 1 - i / 7;
      rect(g, x, -h / 2, Math.ceil(r * 0.5), h, t[2]);
      if (shape === 'iceLance') rect(g, x, Math.sin(i + b.age * 26) * r * 0.6, 3, 3, t[4]);
    }
  }
  g.globalAlpha = 1;
  const turn = shape === 'leaf' ? Math.PI / 4 + 0.24 * flutter : 0;
  stamp(g, shape, k, 0, 0, r * (shape === 'barb' ? 2.94 : 2.5), turn);
  if (shape === 'drillCone') {
    const grinding = b.drillSpeed > 0 && Math.hypot(b.vx, b.vy) < b.drillSpeed * 0.68;
    paintDrillGrooves(g, b.age, r, grinding);
  }
  g.restore();
}
// Após a divisão, o fragmento conserva a chave e a cor do golpe, mas já
// não tem a função de desenho da frente original nem a sua trajetória.
function paintShard(g, b) {
  switch (b.moveKey) {
    case 'waterPulse': drawWaterPulse(g, b); return true;
    case 'auraSphere': drawAuraSphere(g, b); return true;
    case 'dragonDarts': drawDragonDart(g, b); return true;
    case 'bubbleBeam': drawBubbleBeam(g, b); return true;
    case 'heatWave':
    case 'dex_voltSwitch':
    case 'dex_forecast':
    case 'dex_metronome':
      break;
    default: return false;
  }
  g.save();
  g.translate(b.x, b.y);
  g.rotate(Math.atan2(b.vy, b.vx));
  const t = b.age * 22, r = b.r;
  if (b.moveKey === 'heatWave') {
    // Uma crista curta em vez de repetir as nove fatias da onda principal.
    for (let i = 0; i < 3; i++) {
      pulseArc(g, -r, 0, r * (1.1 + 0.48 * i), -1.05, 1.05, tones[1][i + 1], 4);
      rect(g, -i * 4, Math.sin(t + i * 2) * r, 3, 3, '#ffec8a');
    }
  } else if (b.moveKey === 'dex_voltSwitch') {
    const flip = Math.sin(t) < 0 ? -1 : 1;
    for (let i = -4; i <= 4; i++) {
      const y = (i < 0 ? -1 : 1) * flip * 3 - i * flip;
      rect(g, i * 2, y - 2, 4, 6, '#ffaf24');
      rect(g, i * 2, y, 4, 2, '#fffeb3');
    }
  } else if (b.moveKey === 'dex_forecast') {
    // A cor e a forma acompanham o clima em que o disparo nasceu.
    pulseArc(g, 0, 0, r + 4, t, t + 4.9, tones[b.k][3], 3);
    stamp(g, b.icon || 'star', b.k, 0, 0, r * 3.3, t * 0.3);
  } else {
    // Metronome mantém a técnica sorteada, com a oscilação que a identifica.
    const swing = Math.sin(t) * 0.48;
    g.rotate(swing);
    for (let i = 1; i < 4; i++) rect(g, -i * r, i * swing * 4, 4, 4, tones[b.k][4 - i]);
    stamp(g, b.icon || 'star', b.k, 0, 0, Math.max(14, r * 2.55), -Math.PI / 2);
  }
  g.restore();
  return true;
}
function paintBullet(g, b) {
  if (b.drawMachine) return b.drawMachine(g, b);
  if (!b.bad && paintShard(g, b)) return;
  if (!b.bad && legendLook.shot(g, b)) return;
  if (!b.bad && (upgradeFx.draw(g, b) || shotFx.draw(g, b) || partnerFx.draw(g, b))) return;
  if (b.moveKey === 'mud') return paintMudShot(g, b);
  if (!b.bad && aimedShots[b.moveKey]) return paintAimedShot(g, b, aimedShots[b.moveKey]);
  if (b.growth && b.k === 3 && !b.icon) return paintBreath(g, b);
  let a = b.angle,
    k = b.k,
    x = b.x,
    y = b.y,
    t = tones[k],
    r = b.r,
    arc = b.arc ? Math.sin((Math.PI * b.age) / b.arc) * 37 : 0;
  if (b.arc) {
    oval(g, x, y + 3, r * 0.9, r * 0.4, '#15163351');
    y -= arc;
  }
  let speed = b.arc ? 0.29 : 1;
  if (b.ultimate && k === 2) {
    for (let j = 1; j < 6; j++)
      stamp(g, 'orb', 2, x - Math.cos(a) * j * 9, y - Math.sin(a) * j * 9, 24 - j * 2);
  }
  for (let i = 8; i > 0; i--) {
    let s = Math.ceil(r * (1 - i / 10)),
      dx = Math.cos(a) * i * r * 0.66 * speed,
      dy = Math.sin(a) * i * r * 0.66 * speed;
    g.globalAlpha = (1 - i / 11) * 0.95;
    rect(g, x - dx - s / 2, y - dy - s / 2 + Math.sin(31 * clock + i) * 1.55, s, s, t[i > 5 ? 1 : 2]);
    if (i % 2 === 0) rect(g, x - dx - 3, y - dy + Math.sin(i + clock * 14) * 4, 2, 2, t[3]);
  }
  g.globalAlpha = 1;
  glow(g, x, y, r * 2.8, k, 0.68);
  if (b.hostileIcon) {
    disk(g, x, y, r + 2, '#8a1239');
    stamp(
      g,
      b.hostileIcon,
      k,
      x,
      y,
      r * 2.45,
      ['drop', 'flame'].includes(b.hostileIcon) ? a - Math.PI / 2 : clock * 4,
    );
  } else if (b.icon)
    stamp(g, b.icon, k, x, y, Math.max(15, r * 2.65), ['beam', 'wing'].includes(b.icon) ? a : clock * 7);
  else if (b.bossShot) {
    disk(g, x, y, r + 2, '#911e4c');
    stamp(g, ['leaf', 'flame', 'star', 'orb', 'orb', 'orb', 'star'][k], k, x, y, 2.6 * r, clock * 4);
  } else if (b.freeze) stamp(g, 'star', 2, x, y, 16, clock * 5);
  else if (b.arc) stamp(g, 'orb', k, x, y, Math.ceil(r * 2.85), clock * 6);
  else if (k === 0) stamp(g, 'leaf', k, x, y, b.ultimate ? 28 : 22, clock * 13);
  else if (k === 1 || k === 2) stamp(g, k === 1 ? 'flame' : 'drop', k, x, y, r * 2.85, a - Math.PI / 2);
  else if (k === 3) {
    stamp(g, 'ring', 3, x, y, r * 2.6, clock * 10);
    stamp(g, 'star', 3, x, y, r * 2);
  } else stamp(g, 'orb', k, x, y, r * 2.5);
}
function paintOrbit(g) {
  if (!p.moves.orbit) return;
  let k = partners.element('orbit');
  if (k === 2 && orbCount()) return partnerFx.whirl(g);
  for (let j = 0; j < orbCount(); j++) {
    if (k === 1 && typeof evolvedFx !== 'undefined') {
      evolvedFx.spin(g, j);
      continue;
    }
    let a = orbAngle(j),
      radius = orbitRadius(j);
    for (let h = 13; h >= 1; h--) {
      let d = a - h * 0.074 * (outerOrb(j) ? -1 : 1),
        q = 7 * (1 - h / 16),
        x = p.x + radius * Math.cos(d),
        y = p.y + radius * Math.sin(d);
      g.globalAlpha = 1 - h * 0.056;
      rect(g, x - q / 2, y - q / 2, q, q, tones[k][h > 10 ? 0 : h > 6 ? 1 : h > 3 ? 2 : 3]);
      if (h % 2) rect(g, x + Math.sin(h * j + clock * 13) * 6, y + 3, 2, 2, tones[k][1]);
    }
    g.globalAlpha = 1;
    let x = p.x + radius * Math.cos(a),
      y = p.y + radius * Math.sin(a);
    glow(g, x, y, 22, k, 0.65);
    stamp(
      g,
      ['leaf', 'flame', 'drop'][k],
      k,
      x,
      y,
      21 + Math.round(2 * Math.sin(20 * clock + j)),
      k === 1 ? 0 : a,
    );
  }
}
function label(g, text, x, y, c = '#fff', s = 20, outline = 3, align = 'center') {
  g.font = s + 'px pixel,monospace';
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = outline;
  g.strokeStyle = '#10182e';
  g.fillStyle = c;
  g.strokeText(text, Math.round(x), Math.round(y));
  g.fillText(text, Math.round(x), Math.round(y));
}
