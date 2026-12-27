// Golpes do tutor. A mira usa o alvo no momento do disparo e não altera p.angle.
Object.assign(castCues, {
  dragonPulse: ['dragonTail', 210],
  waterPulse: ['brine', 180],
  auraSphere: ['charge', 180],
  shadowClaw: ['swipe', 140],
  dragonDarts: ['zip', 120],
  fireFang: ['flameRush', 180],
  bubbleBeam: ['splash', 180],
});
Object.assign(extraIcons, {
  dragonPulse: [
    '      aa     a',
    '  a  ada   aa',
    '  acadea  aca',
    '  acdddaccdaa',
    '   accedddeca',
    ' aacbadeaddca',
    'abcccaabccdda',
    ' abddc a abba',
    '  aabcaaa',
    '   abccdaa',
    '  aabddca',
    ' abccbaa',
    ' aaaa',
  ],
  waterPulse: [
    '      aaa',
    '  aaddeddca',
    ' adedcbaabca',
    'adeba    acda',
    'adc   aad adda',
    'aca   ada aeda',
    'aca       acda',
    'aba  aad  ada',
    ' aca adaa aca',
    ' abca    aca',
    '  abbcddcba',
    '    aaaaba',
  ],
  auraSphere: [
    '     aa   a',
    '  aaadbaadca',
    ' addceedaccba',
    ' adceeeeccada',
    'acdeedeedacda',
    'adceeeeecadca',
    'abcdeeedaabca',
    ' aaccddcdaaba',
    ' adabbbbca a',
    'acaaabaaa',
    ' a   a',
  ],
  shadowClaw: [
    '         a    a',
    '     a  ada  ada',
    '    ada aca  aca',
    '    ada aca aca',
    '   ada aca aca',
    '   adaaca aca',
    '  ada aca aba',
    ' aca aca aba',
    ' aca abaaba',
    ' ab aba ab',
    'aa  aa aa',
  ],
  dragonDarts: [
    '  aaa',
    '   adca',
    '   adeca',
    ' aaaacdebaa',
    ' abccdedddcaa',
    'abdeedacdeeeda',
    ' acbcbdccbbba',
    ' aaaabccaaa',
    '   aeca',
    '  acca',
    ' aaa',
  ],
  fireFang: [
    '   a      a',
    ' aaca aa aca',
    'acdedaccadeca',
    'acdedeededcca',
    'acdeadddaedca',
    ' aeda b aeda',
    ' aca     aca',
    '  a       a',
    '  a      aa',
    ' aca   aaca',
    ' adca aadedca',
    ' acdddcdeeca',
    '  abccccbba',
    '    aaaaa',
  ],
  bubbleBeam: [
    '        aaa',
    '       adeda',
    '   aa  adcca',
    '  aeda  aaa',
    '  adca',
    '   aa     a',
    '  aaaa   ada',
    ' aeddca   a',
    'aed  bca',
    'aca  aca',
    'aba  ada',
    ' acccda',
    '  aaaa',
  ],
});

extraMove(
  {
    key: 'dragonPulse',
    name: 'Dragon Pulse',
    type: 'DRAGON',
    icon: 'dragonPulse',
    text: 'Libera um pulso de energia ao redor do ponto de disparo. A onda se expande e empurra cada alvo uma vez.',
    paths: 'trail drain cruel burst',
    reach: (s) => (6 + (58 * s.area * 0.3) / 0.32) * unitScale,
    stats: {
      damage: [8, [2, 2], [4, 2, 0], [5, 2], [7, 3, 0], [8, 3]],
      cooldown: [1.8, [4, 0, -0.2], [7, 0, -0.2]],
      area: [1, [3, 0.15], [6, 0.15]],
      knockback: 34,
    },
  },
  ({ key, k, size, hit, a }) => {
    const start = movePoint(p);
    earlyField(key, k, null, start, 6 * unitScale, 0.4, (e, z) => hit(e, 1, false, z), {
      endHit: clock + 0.3,
      angle: a,
      motion(z, t) {
        z.r = (6 + (58 * size * t) / 0.32) * unitScale;
      },
      paint: drawDragonPulse,
    });
  },
);

extraMove(
  {
    key: 'waterPulse',
    name: 'Water Pulse',
    type: 'WATER',
    icon: 'waterPulse',
    text: 'Dispara anéis de água em leque. Cada anel pode reduzir a velocidade do alvo em 40% por um segundo.',
    paths: 'split guide burst bounce',
    reach: 260 * unitScale,
    stats: {
      damage: [7, [2, 2], [4, 2, 0], [5, 2], [7, 3, 0], [8, 3]],
      cooldown: [1.2, [4, 0, -0.12]],
      amount: [1, [3, 1], [7, 0, 1]],
      speed: 190,
      pierce: [1, [6, 1]],
      knockback: 20,
      status: 'slow',
      chance: 0.25,
      time: 1,
      power: 0.4,
    },
  },
  ({ fire, a, amount }) => {
    const from = movePoint(p);
    multiple(amount, 0.05, (i) => {
      const heading = a + (i - (amount - 1) / 2) * 0.3;
      const b = fire(heading, 1, 0, 1, 5 * unitScale, null, from);
      Object.assign(b, from, { len: 1.2, drawMachine: drawWaterPulse });
    });
  },
);

extraMove(
  {
    key: 'auraSphere',
    name: 'Aura Sphere',
    type: 'FIGHTING',
    icon: 'auraSphere',
    text: 'Uma esfera de aura persegue o inimigo mais próximo. Se perder o alvo, procura outro enquanto estiver no ar.',
    paths: 'split burst hunter bounce',
    reach: 260 * unitScale,
    stats: {
      damage: [9, [2, 2], [4, 2, 0], [5, 2], [7, 3, 0], [8, 3]],
      cooldown: [1.4, [4, 0, -0.12]],
      amount: [1, [6, 1]],
      speed: 175,
      pierce: [1, [3, 1]],
      knockback: 30,
      area: [1, [7, 0, 0.2]],
    },
  },
  ({ key, fire, a, amount }) => {
    const from = movePoint(p);
    multiple(amount, 0.06, (i) => {
      const b = fire(a + (i - (amount - 1) / 2) * 0.5, 1, 0, 1, 6 * unitScale, null, from);
      Object.assign(b, from, {
        len: 2.2,
        pathKey: key,
        seeking: true,
        turnRate: 5,
        drawMachine: drawAuraSphere,
      });
    });
  },
);
// A esfera usa tons azuis. A afinidade continua sendo de luta.
techniques.auraSphere.k = 2;

extraMove(
  {
    key: 'shadowClaw',
    name: 'Shadow Claw',
    type: 'GHOST',
    icon: 'shadowClaw',
    text: 'Três garras de sombra varrem um arco à frente do parceiro. Cada alvo recebe um único corte.',
    paths: 'cruel drain hunter burst',
    tags: ['slice'],
    reach: (s) => 48 * s.area * unitScale,
    stats: {
      damage: [9, [2, 2], [4, 2, 0], [5, 2], [7, 3, 0], [8, 3]],
      cooldown: [1.35, [4, 0, -0.15], [6, -0.12]],
      area: [1, [3, 0.2], [7, 0, 0.2]],
      knockback: 30,
    },
  },
  ({ key, k, a, size, hit }) => {
    const inner = 12 * unitScale,
      outer = 40 * size * unitScale;
    earlyField(key, k, null, p, 8 * size * unitScale, 0.18, (e, z) => hit(e, 1, false, z), {
      start: a - 1.2,
      inner,
      outer,
      paint: drawShadowClaw,
      motion(z, t) {
        z.x = p.x;
        z.y = p.y;
        z.angle = z.start + (2.4 * t) / 0.18;
        const from = offsetAt(z, z.angle, inner),
          to = offsetAt(z, z.angle, outer);
        sliceProps(from.x, from.y, to.x, to.y, z.r);
      },
      touch(e, z) {
        const dx = e.x - z.x,
          dy = e.y - z.y,
          c = Math.cos(z.angle),
          s = Math.sin(z.angle);
        const length = clamp(dx * c + dy * s, inner, outer);
        return Math.hypot(dx - c * length, dy - s * length) <= e.r + z.r;
      },
    });
  },
);

extraMove(
  {
    key: 'dragonDarts',
    name: 'Dragon Darts',
    type: 'DRAGON',
    icon: 'dragonDarts',
    text: 'Divide a rajada entre os inimigos mais próximos. Os dardos saem alternando os lados e fazem curvas até os alvos.',
    paths: 'split halo bounce hunter',
    reach: 300 * unitScale,
    stats: {
      damage: [11, [2, 3], [4, 16, -7], [5, 4], [7, 3, 16], [8, 3]],
      cooldown: [1.3, [4, -0.1, -0.15], [8, -0.2]],
      amount: [2, [6, 2]],
      speed: [240, [3, 40]],
      pierce: 1,
      knockback: 25,
    },
  },
  ({ key, amount, fire, target }) => {
    const foes = earlyTargets(amount, 300 * unitScale);
    if (!foes.length) foes.push(target);
    const origin = movePoint(p);
    let index = 0;
    for (const [i, foe] of foes.entries()) {
      const quota = Math.floor(amount / foes.length) + (i < amount % foes.length ? 1 : 0);
      for (let n = 0; n < quota; n++, index++) {
        const side = index % 2 === 0 ? -1 : 1;
        const from = { x: origin.x + side * 4 * unitScale, y: origin.y - 10 * unitScale };
        // Os dardos abrem em leque. Perto do parceiro, o ângulo menor evita
        // que a distância de giro seja maior que a distância até o alvo.
        const dir = angle(from, foe) + side * Math.min(0.9, dist(from, foe) / (78 * unitScale));
        const release = () => {
          const b = fire(dir, 1, 0, 1, 4 * unitScale, null, from);
          b.drawMachine = drawDragonDart;
          if (b.halo === undefined)
            Object.assign(b, from, { len: 1.6, pathKey: key, turnRate: 9, seeking: true, target: foe });
        };
        if (!index) release();
        else later(0.07 * index, release);
      }
    }
  },
);

extraMove(
  {
    key: 'fireFang',
    name: 'Fire Fang',
    type: 'FIRE',
    icon: 'fireFang',
    text: 'Morde inimigos próximos e pode queimar. Se o alvo já estiver queimando, a mordida o interrompe por um instante.',
    paths: 'cruel burst trail arc',
    tags: ['bite'],
    reach: 70 * unitScale,
    stats: {
      damage: [16, [2, 5], [4, 0, 4], [6, 6], [8, 4]],
      cooldown: [1.3, [5, -0.2]],
      amount: [1, [4, 1, 0], [8, 1]],
      area: [1, [7, 0, 0.2]],
      knockback: 50,
      status: 'burn',
      chance: 0.3,
      time: 2.5,
      power: 0.3,
      statusChance: [0, [3, 0.15], [7, 0.1, 0]],
      statusDamage: [0, [7, 0.4, 0]],
    },
  },
  ({ key, k, amount, size, hit }) => {
    const foes = earlyTargets(amount, 70 * unitScale);
    for (const [i, foe] of foes.entries()) {
      const flinch = foe.burning?.until > clock;
      const at = clock + 0.08 * i + 0.12;
      earlyField(
        key,
        k,
        null,
        movePoint(foe),
        11 * unitScale * size,
        0.38,
        (e, z) => {
          hit(e, 1, false, z, false, { status: !flinch });
          if (flinch && e.hp > 0)
            e.sleepUntil = Math.max(e.sleepUntil || 0, clock + 0.7 * (e.big ? 0.35 : 1));
        },
        { delay: 0.08 * i, flinch, startHit: at, endHit: at + 0.06, paint: drawFireFang },
      );
    }
  },
);

extraMove(
  {
    key: 'bubbleBeam',
    name: 'Bubble Beam',
    type: 'WATER',
    icon: 'bubbleBeam',
    text: 'Uma sequência de bolhas cada vez mais lentas. Cada bolha que estoura reduz a velocidade do alvo em 35%.',
    paths: 'split guide bounce rear',
    reach: 240 * unitScale,
    stats: {
      damage: [7, [3, 2], [4, -1, 0], [6, 2], [7, 1, 0], [8, 1]],
      cooldown: [1.5, [7, 0, 0.1]],
      amount: [6, [2, 2], [5, 2], [8, 3]],
      area: [1, [6, 0.2]],
      speed: [175, [4, 0, -30]],
      pierce: 1,
      knockback: 25,
      status: 'slow',
      chance: 1,
      time: 1.2,
      power: 0.35,
    },
  },
  ({ amount, fire, a }) => {
    const from = movePoint(p);
    for (let i = 0; i < amount; i++) {
      const heading = a + (i ? (runRandom() - 0.5) * 0.28 : 0);
      const life = 1.25 + 0.25 * runRandom();
      const speed = 1 - (0.45 * i) / amount;
      const release = () =>
        movingShot(fire, [heading, 1, 0, 1, (3 + (i % 3)) * unitScale, null, from], (b) => {
          b.vx *= speed;
          b.vy *= speed;
          Object.assign(b, from, { len: life, drawMachine: drawBubbleBeam });
        });
      if (!i) release();
      else later(0.025 * i, release);
    }
  },
);

// Os desenhos abaixo usam o raio da colisão e o relógio da partida.
// Os centros das colisões ficam nos pés dos sprites. A energia passa pelo corpo.
function pulseArc(g, x, y, r, a, b, color, width) {
  g.beginPath();
  g.arc(x, y, Math.max(1, r), a, b);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

function drawDragonPulse(g, z) {
  const age = (clock - z.born) / 0.4;
  const radius = z.r;
  const head = z.angle + age * TAU;
  g.translate(z.x, z.y - 12);
  g.globalAlpha *= clamp((1 - age) * 4, 0, 1);
  g.lineCap = 'round';
  pulseArc(g, 0, 0, radius, 0, TAU, '#481f8a72', 16);
  pulseArc(g, 0, 0, radius, 0, TAU, '#a560ff', 7);
  const dashes = lightEffects() ? 12 : 24;
  g.setLineDash([radius * 4 / dashes, radius * (TAU - 4) / dashes]);
  g.lineDashOffset = -radius * age;
  pulseArc(g, 0, 0, radius + 2, 0, TAU, '#c5f9ff', 3);
  g.setLineDash([]);
  for (let i = 0; i < 2; i++) {
    const a = head + i * Math.PI;
    for (let j = 0; j < 16; j++) {
      const angle = a - j * 0.166;
      const r = radius + Math.sin(j * 0.64 + age * 13) * 6;
      const x = Math.cos(angle) * r,
        y = Math.sin(angle) * r;
      const d = (1 - j / 18) * 13;
      disk(g, x, y, d * 0.58, '#5f30bd');
      disk(g, x, y, d * 0.38, j % 2 ? '#ff95f1' : '#7ee9fc');
    }
    const x = radius * Math.cos(a),
      y = radius * Math.sin(a);
    glow(g, x, y, 38, 3, 0.65);
    stamp(g, 'dragonPulse', 3, x, y, 34, a + Math.PI / 2);
  }
  for (let i = 0; i < 11; i++) {
    const a = (TAU * i) / 11 - age * 0.6;
    const r = radius * (0.78 + 0.08 * Math.sin(i));
    rect(g, Math.cos(a) * r, Math.sin(a) * r, 3, 3, '#e3f8ff');
  }
}

function drawWaterPulse(g, b) {
  const r = b.r;
  g.save();
  g.translate(b.x, b.y - 10);
  g.rotate(b.vx || b.vy ? Math.atan2(b.vy, b.vx) : b.angle);
  const fade = g.globalAlpha * clamp((b.len - b.age) / 0.19, 0, 1);
  g.lineCap = 'round';
  for (let i = 2; i >= 0; i--) {
    const phase = (b.age * 5 + (3 - i) / 3) % 1;
    const d = r * (1.32 + phase * 0.23 - i * 0.21);
    g.globalAlpha = fade * (1 - i * 0.28);
    const x = -i * 0.99 * r;
    g.beginPath();
    g.ellipse(x, 0, d * 0.48, d, 0, 0, TAU);
    g.strokeStyle = '#1259c5';
    g.lineWidth = 5;
    g.stroke();
    g.strokeStyle = '#54e8ff';
    g.lineWidth = 3;
    g.stroke();
    const spin = b.age * 14 + i;
    g.setLineDash([5, 3]);
    g.beginPath();
    g.ellipse(x, 0, d * 0.48, d, 0, spin, spin + 2);
    g.strokeStyle = '#f7feff';
    g.lineWidth = 2;
    g.stroke();
    g.setLineDash([]);
  }
  disk(g, 2, 0, r * 0.45, '#dfffff');
  g.restore();
}

function drawAuraSphere(g, b) {
  const r = b.r * (1 + 0.08 * Math.sin(clock * 27));
  g.save();
  g.translate(b.x, b.y - 10);
  glow(g, 0, 0, r * 2.7, 2, 0.68);
  disk(g, 0, 0, r * 1.1, '#15309f');
  disk(g, 0, 0, r * 0.94, '#2696ff');
  disk(g, 0, 0, r * 0.75, '#6bfaff');
  disk(g, 0, 0, r * 0.51, '#ffffff');
  for (let i = 0; i < 3; i++) {
    g.rotate(Math.PI / 3);
    const a = b.age * 10 + (TAU * i) / 3;
    g.beginPath();
    g.ellipse(0, 0, r * 1.48, r * 0.46, 0, a, a + 4.5);
    g.lineWidth = 1.6;
    g.strokeStyle = i === 1 ? '#82feff' : '#e4fcff';
    g.stroke();
    disk(g, r * 1.48 * Math.cos(a), r * 0.46 * Math.sin(a), 2, '#ffffff');
  }
  g.restore();
}

function drawShadowClaw(g, z) {
  const tip = z.angle;
  if (!Number.isFinite(tip)) return;
  g.translate(z.x, z.y - 10);
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const reach = z.outer - i * (z.outer - z.inner) * 0.32;
    const a = tip - i * 0.12;
    const begin = Math.max(z.start - 0.3, a - 1.74);
    pulseArc(g, 0, 0, reach, begin, a, '#26094cc0', 13);
    pulseArc(g, 0, 0, reach, begin + 0.1, a + 0.04, '#9956f7', 8);
    pulseArc(g, 0, 0, reach + 2, begin + 0.18, a + 0.03, '#fbc6ff', 3);
    const x = reach * Math.cos(a),
      y = reach * Math.sin(a);
    // As pontas das garras percorrem o mesmo arco da varredura.
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(-6, -9);
    g.quadraticCurveTo(7, -5, 4, 15);
    g.lineTo(-4, 0);
    g.closePath();
    g.fillStyle = '#f6d9ff';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#682daf';
    g.stroke();
    g.restore();
  }
}

function drawDragonDart(g, b) {
  g.save();
  g.translate(b.x, b.y - 8);
  g.rotate(b.angle);
  const r = b.r;
  for (let i = 9; i >= 1; i--) {
    const x = -r * (0.75 + i * 0.36),
      y = Math.sin(b.age * 27 - i * 0.6) * r * 0.4;
    const width = r * (1 - i / 11);
    rect(g, x, y - width / 2, width, width, '#7229b9');
    rect(g, x, y - width / 3, width, width * 0.6, i % 2 ? '#fb98fa' : '#66f4ed');
  }
  g.scale(1.28, 0.82);
  stamp(g, 'dragonDarts', 3, 0, 0, r * 3.6);
  disk(g, 0.69 * r, -0.12 * r, 1.9, '#eeffff');
  g.restore();
}

function drawFireFang(g, z) {
  const t = clock - z.born;
  const u = clamp(t / 0.12, 0, 1);
  const r = z.r;
  g.translate(z.x, z.y - 10);
  g.globalAlpha *= clamp((0.38 - t) / 0.2, 0, 1);
  if (t > 0.12) {
    glow(g, 0, 0, r * 2, 1, 0.65);
    for (let i = 0; i < 6; i++) {
      const a = (TAU * i) / 6;
      const d = r * (0.5 + (t - 0.12) * 5);
      stamp(
        g,
        z.flinch ? 'star' : 'flame',
        z.flinch ? 6 : 1,
        Math.cos(a) * d,
        Math.sin(a) * d,
        13,
        a + Math.PI / 2,
      );
    }
  }
  for (const side of [-1, 1]) {
    g.save();
    g.scale(1, side);
    g.translate(0, -r * (1 - u) * 1.65);
    pulseArc(g, 0, 0, r, Math.PI * 1.12, Math.PI * 1.88, '#b72723', 8);
    pulseArc(g, 0, 0, r, Math.PI * 1.12, Math.PI * 1.88, '#feb931', 4);
    for (let i = -1; i <= 1; i++) {
      const x = i * r * 0.61,
        y = -r * (1 - i * i * 0.22);
      const h = r * (i === 0 ? 0.53 : 1.12);
      g.beginPath();
      g.moveTo(x - r * 0.24, y);
      g.lineTo(x + r * 0.24, y);
      g.lineTo(x * 0.88, y + h);
      g.closePath();
      g.fillStyle = '#ffffc8';
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = '#ec6118';
      g.stroke();
    }
    g.restore();
  }
}

function drawBubbleBeam(g, b) {
  const r = b.r + 1.35 * Math.sin(b.age * 21 + b.r);
  g.save();
  g.globalAlpha *= clamp((b.len - b.age) / 0.14, 0, 1);
  const x = Math.round(b.x),
    y = Math.round(b.y - 9);
  disk(g, x, y, r, '#62d4ff80');
  pulseArc(g, x, y, r, 0, TAU, '#66e8ff', 1.5);
  pulseArc(g, x, y, r * 0.88, 0.2, 1.8, '#7177ee', 2);
  pulseArc(g, x, y, r * 0.84, 2.8, 4.7, '#efffff', 1.8);
  disk(g, x - r * 0.27, y - r * 0.41, Math.max(1, r * 0.21), '#ffffff');
  disk(g, x + r * 0.33, y + r * 0.51, 1, '#f7a6ff');
  g.restore();
}
