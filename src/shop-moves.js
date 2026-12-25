// As MTs usam a mesma rolagem de níveis e os mesmos espaços de golpe dos iniciais.
Object.assign(extraIcons, {
  payDay: [
    '    aaaaa',
    '  aaddeecaa',
    ' acdeeeeedda',
    ' acdeaaaeedca',
    'abdeabcdaedca',
    'acdeaeedaedca',
    'acdeaaaadddca',
    'acddaeddddcca',
    'abccaaadcddba',
    ' accccccccba',
    '  abbbbbbaa',
    '    aaaaa',
  ],
  thief: [
    '       a    a',
    '   a  aa   aa',
    '  aa aea  aea',
    ' aea aea  ada',
    ' aea ada adca',
    ' ada adcaaca',
    ' ada accaaca',
    ' acbaacbaaba',
    '  aca ababa',
    '  aba aba a',
    '   aa aa',
    '    a  a',
  ],
  protect: [
    '     aaaa',
    '   aaddeeaa',
    ' aaaddeedcaaa',
    'acceeedeedccba',
    'aceedcdddcdeba',
    'aceddcdddcdeba',
    'acdddcdddcdcba',
    ' abddcdddccba',
    ' abcccddcccba',
    '  abbcdccaba',
    '   abbccaba',
    '    abbcba',
    '     abba',
    '      aa',
  ],
  hyperBeam: [
    '        ba     e',
    '         dda  e',
    '         bdeee',
    '          beeedb',
    '        aceeeddb',
    '       aceeeca',
    '      adeedba',
    '  aaaadeeda',
    ' addeeeeda',
    'adeeeeeea',
    'aceeeeedba',
    'abdeedcba',
    ' abbccba',
    '   aaa',
  ],
  shadowBall: [
    '    aaaaa',
    '  aadddccaa',
    ' aeeedaaaaca',
    'adddaabbbaaaa',
    'adeaabccbaaada',
    'accaacddeaabda',
    'abcaacdbeaabca',
    'aadaabccaaadca',
    ' aacaabaadeda',
    '  aacaadeeca',
    '   aabbccaa',
    '     aaa',
  ],
  energyBall: [
    '     aaaa',
    '   aaddebaa',
    '  abddddaaca',
    ' abccaeaecaba',
    ' aceeeeeeeeba',
    'adeeeeedeeeeba',
    'abcdeeeeeedcca',
    'accceeeeecccca',
    ' aacccecccdea',
    ' acaacdcaada',
    '  aabcdbbaa',
    '     aaaa',
  ],
  clearSmog: [
    '   aaa    aa',
    '  aedea  aeda',
    '  adcca   aa',
    '   aaa aaaa',
    '     aadecca',
    ' aaaaddeddcbba',
    'addeecddddccba',
    'adceedccccbbba',
    'abcdddcbbbccba',
    ' abcccbcbbbba',
    '  abbaabaaa',
    '    aa',
  ],
});

// Não há prêmios de campo no treino. O limite é por partida, mesmo ao reaprender a MT.
function payDayCoin(e, luck) {
  if (p.training || p.payDayCoins >= 120 || lootRandom() >= luck) return;
  p.payDayCoins = (p.payDayCoins || 0) + 1;
  dropSupply(e.x, e.y - 8, 17, 10);
  burst(e.x, e.y - e.r, 6, 12, 5);
}

extraMove(
  {
    key: 'payDay',
    name: 'Pay Day',
    type: 'NORMAL',
    icon: 'payDay',
    text: 'Lança moedas em leque. Cada acerto tem de 6% a 11% de chance de deixar ₽10, até 120 moedas por partida.',
    reach: 210 * unitScale,
    paths: 'burst split echo bounce',
    stats: {
      damage: [9, [3, 3], [4, 2, -2], [6, 4], [7, 0, 4], [8, 3]],
      amount: [3, [2, 1], [4, 0, 2], [7, 2, 0], [8, 1]],
      cooldown: [1.1, [5, -0.15]],
      statusChance: [0, [4, 0.03, 0], [7, 0, 0.02]],
      speed: 230,
      pierce: 1,
      knockback: 40,
    },
  },
  ({ a, amount, fire, stats }) => {
    const origin = movePoint(p);
    const luck = 0.06 + stats.statusChance;
    sfx('coin', 120);
    multiple(amount, 0.04, (i) => {
      const dir = a + (i - (amount - 1) / 2) * 0.32;
      const b = fire(dir, 1, 0, 1, 5 * unitScale, (e) => payDayCoin(e, luck), origin);
      b.len = 1.1;
    });
  },
);

function theftTarget(e) {
  return !!(e.alpha || e.big || e.legend);
}
function takePrize(e) {
  if (p.training || e.robbed || lootRandom() >= 0.35) return;
  e.robbed = true;
  dropSupply(e.x + 8 * unitScale, e.y, chooseSupply(0));
  dropSupply(e.x - 6 * unitScale, e.y, 17, 50);
  burst(e.x, e.y - e.r, 6, 23, 10);
  sfx('open', 220);
}
extraMove(
  {
    key: 'thief',
    name: 'Thief',
    type: 'DARK',
    icon: 'thief',
    text: 'Prioriza Alfas e chefes. Causa 30% mais dano neles, com 35% de chance de roubar um item e ₽50 uma vez de cada um.',
    reach: 120 * unitScale,
    tags: ['slice'],
    paths: 'arc drain hunter burst',
    stats: {
      damage: [22, [2, 5], [4, 0, 4], [6, 6], [7, 6, 0], [8, 5]],
      amount: [1, [3, 1], [4, 1, 0], [8, 1]],
      cooldown: [1.2, [5, -0.15]],
      area: [1, [7, 0, 0.3]],
      knockback: 60,
    },
  },
  ({ key, k, size, amount, hit }) => {
    const targets = earlyTargets(Infinity, 120 * unitScale);
    targets.sort((a, b) => Number(theftTarget(b)) - Number(theftTarget(a)));
    if (targets.length) sfx('swipe', 160);
    targets.slice(0, amount).forEach((t, i) => {
      const delay = 0.07 * i,
        startHit = clock + delay + 0.08;
      earlyField(
        key,
        k,
        'thief',
        movePoint(t),
        13 * size * unitScale,
        0.4,
        (e, z) => {
          const steal = theftTarget(e);
          hit(e, steal ? 1.3 : 1, false, z);
          if (steal) takePrize(e);
        },
        {
          delay,
          startHit,
          endHit: startHit + 0.04,
          paint(g, z) {
            const progress = clamp((clock - z.born) / 0.16, 0, 1);
            stamp(
              g,
              z.icon,
              z.k,
              z.x + (i % 2 ? -1 : 1) * (progress - 0.5) * z.r,
              z.y - 12 + z.r * (progress - 0.8),
              2.2 * z.r,
              i % 2 ? -0.65 : 0.65,
            );
          },
        },
      );
    });
  },
);

extraMove(
  {
    key: 'protect',
    name: 'Protect',
    type: 'NORMAL',
    icon: 'protect',
    text: 'Uma bolha segue você, bloqueia os danos e empurra quem encostar nela. Não pode emendar com Fly ou Needle Arm.',
    paths: 'burst echo drain arc',
    stats: {
      damage: [6, [4, 8, 0], [7, 6, 0]],
      duration: [1, [2, 0.2], [4, 0, 0.3], [5, 0.2], [8, 0.3]],
      cooldown: [12, [3, -1], [6, -1], [7, 0, -1.5], [8, -1]],
      area: [1, [7, 0, 0.2]],
      knockback: 170,
    },
  },
  ({ key, k, size, stats, hit }) => {
    if (p.flight || p.flyLanded + 0.75 > clock || (p.thornsUntil && clock < p.thornsUntil + 0.75)) return;
    const span = Math.min(stats.duration, 0.6 * stats.cooldown);
    p.protectUntil = Math.max(p.protectUntil || 0, clock + span);
    sfx('open', 150);
    earlyField(key, k, 'protect', p, 17 * size * unitScale, span, (e, z) => hit(e, 1, false, z), {
      interval: 0.25,
      motion(z) {
        z.x = p.x;
        z.y = p.y;
      },
      paint(g, z) {
        const y = z.y - 12;
        disk(g, z.x, y, z.r, '#62e1ff38');
        g.lineWidth = 2;
        g.strokeStyle = '#ccfbff';
        g.beginPath();
        g.arc(z.x, y, z.r, 0, TAU);
        g.stroke();
        g.beginPath();
        g.arc(z.x, y, z.r - 4, 3.7, 4.5);
        g.stroke();
        stamp(g, z.icon, z.k, z.x + z.r * 0.7, y + z.r * 0.65, 18);
      },
    });
  },
);

extraMove(
  {
    key: 'hyperBeam',
    name: 'Hyper Beam',
    type: 'NORMAL',
    icon: 'hyperBeam',
    text: 'Para por 0,7 s para carregar e disparar um feixe que atinge a fileira várias vezes.',
    reach: 260 * unitScale,
    paths: 'burst trail hunter arc',
    stats: {
      damage: [34, [2, 8], [4, 12, 0], [5, 10], [7, 10, -6], [8, 14]],
      cooldown: [9, [3, -0.8], [6, -0.8]],
      amount: [1, [7, 0, 1]],
      area: [1, [4, 0, 0.25], [8, 0.15]],
      duration: 0.5,
      knockback: 90,
    },
  },
  ({ key, k, a, size, duration, amount, hit }) => {
    p.beamRootUntil = Math.max(p.beamRootUntil || 0, clock + 0.7);
    sfx('charge', 200);
    earlyField(key, k, 'hyperBeam', p, 4, 0.4, null, {
      startHit: Infinity,
      motion(z) {
        Object.assign(z, offsetAt(p, a, 16));
      },
      paint(g, z) {
        const r = (clock - z.born) * 90;
        glow(g, z.x, z.y, r, k);
        stamp(g, z.icon, k, z.x, z.y, r, a + Math.PI / 4);
      },
    });
    later(0.4, () => {
      sfx('beam', 180);
      for (let i = 0; i < amount; i++) {
        const dir = a + (i - (amount - 1) / 2) * 0.3;
        earlyBeam(
          key,
          k,
          'hyperBeam',
          p,
          dir,
          240 * unitScale * size,
          11 * unitScale * size,
          duration,
          (e, z) => hit(e, 1, false, z),
          { follow: true, interval: 0.12, paint: paintHyperBeam },
        );
      }
    });
  },
);
function paintHyperBeam(g, z) {
  const radius = z.r * (0.9 + 0.1 * Math.cos((clock - z.born) * 60));
  g.translate(z.x, z.y - 7);
  g.rotate(z.angle);
  rect(g, 0, -radius, z.span, 2 * radius, '#ff792683');
  rect(g, 0, -radius * 0.72, z.span, 1.44 * radius, '#ffce37');
  rect(g, 0, -radius * 0.35, z.span, 0.7 * radius, '#fffce2');
  for (let x = ((clock - z.born) * 550) % 68; x < z.span; x += 68) {
    rect(g, x, -radius * 0.95, 14, 2, '#fffbc3');
    rect(g, x + 10, radius * 0.78, 17, 2, '#fffbc3');
  }
  glow(g, z.span, 0, 2.5 * radius, z.k);
  stamp(g, 'star', z.k, z.span, 0, 3.5 * radius, clock * 7);
}

extraMove(
  {
    key: 'shadowBall',
    name: 'Shadow Ball',
    type: 'GHOST',
    icon: 'shadowBall',
    text: 'Uma esfera sombria persegue os inimigos. Cada marca aumenta em 12% o dano recebido por 3 s, até três marcas.',
    reach: 220 * unitScale,
    paths: 'split cruel echo hunter',
    stats: {
      damage: [18, [2, 4], [6, 5], [7, 0, 6], [8, 6]],
      cooldown: [1.5, [5, -0.15]],
      amount: [1, [4, 1, 0], [7, 1, 0]],
      area: [1, [7, 0.2, 0]],
      speed: 120,
      pierce: [2, [3, 1], [8, 1]],
      knockback: 50,
      status: 'mark',
      chance: 0.35,
      power: 0.12,
      time: 3,
      statusChance: [0, [4, 0, 0.2]],
    },
  },
  ({ key, fire, a, amount, target }) => {
    const origin = movePoint(p);
    sfx('curse', 200);
    multiple(amount, 0.08, (i) => {
      const dir = a + (i - (amount - 1) / 2) * 0.4;
      const b = fire(dir, 1, 0, 1, 8 * unitScale, null, origin);
      Object.assign(b, { len: 2.2, pathKey: key, target, seeking: true, turnRate: 3.5 });
    });
  },
);

extraMove(
  {
    key: 'energyBall',
    name: 'Energy Ball',
    type: 'GRASS',
    icon: 'energyBall',
    text: 'Explode no primeiro alvo e causa 60% do dano aos vizinhos. O alvo direto não recebe a explosão.',
    reach: 210 * unitScale,
    paths: 'bounce drain burst guide',
    stats: {
      damage: [16, [2, 4], [4, 0, 3], [6, 5], [7, 0, 2], [8, 6]],
      cooldown: [1.3, [5, -0.12]],
      area: [1, [3, 0.2], [7, 0.3, 0], [8, 0.15]],
      amount: [1, [4, 1, 0], [7, 0, 1]],
      speed: 220,
      pierce: 1,
      knockback: 60,
    },
  },
  ({ key, k, fire, a, amount, size, stats }) => {
    const origin = movePoint(p);
    sfx('seedPop', 150);
    const explodeBall = (target, b) => {
      const radius = 26 * unitScale * size;
      burst(target.x, target.y, k, radius, 10);
      // A explosão não dispara outros ricochetes, drenagem ou estouros.
      const blast = earlyField(
        key,
        k,
        'star',
        movePoint(target),
        radius,
        0.32,
        (e, z) => {
          damage(e, b.d * 0.6, k, false, false, moveType(key));
          knockBack(e, angle(z, e), stats.knockback);
        },
        { endHit: clock + 0.08, ring: true },
      );
      blast.hits.set(target, Infinity);
    };
    multiple(amount, 0.06, (i) => {
      const dir = a + (i - (amount - 1) / 2) * 0.3;
      fire(dir, 1, 0, 1, 6 * unitScale, explodeBall, origin).len = 1.3;
    });
  },
);

extraMove(
  {
    key: 'clearSmog',
    name: 'Clear Smog',
    type: 'POISON',
    icon: 'clearSmog',
    text: 'Cobre o grupo mais denso com uma nuvem venenosa. Atinge quem ficar nela a cada 0,5 s.',
    reach: 170 * unitScale,
    paths: 'echo vortex cruel burst',
    stats: {
      damage: [5, [2, 2], [6, 2], [7, 2, 0], [8, 3]],
      cooldown: [3.2, [5, -0.3]],
      duration: [3, [3, 0.8], [7, 0, 0.5]],
      area: [1, [4, 0, 0.2], [8, 0.2]],
      amount: [1, [4, 1, 0], [7, 0, 1]],
      status: 'poison',
      chance: 0.5,
      time: 3,
      power: 0.4,
      statusDamage: [0, [6, 0.2]],
    },
  },
  ({ key, k, amount, size, hit, duration }) => {
    let pool = en.filter((e) => inSight(e) && dist(p, e) <= 170 * unitScale);
    sfx('sludge', 250);
    for (let i = 0; i < amount && pool.length; i++) {
      const t = denseTarget(pool, 50 * unitScale, true);
      earlyField(
        key,
        k,
        'clearSmog',
        movePoint(t),
        24 * unitScale * size,
        duration,
        (e, z) => hit(e, 1, false, z),
        {
          delay: i * 0.1,
          interval: 0.5,
          paint: paintSmog,
        },
      );
      pool = pool.filter((e) => dist(t, e) > 40 * unitScale);
    }
  },
);

function paintSmog(g, z) {
  const t = clock - z.born;
  oval(g, z.x, z.y, z.r, z.r * 0.68, '#723faf40');
  g.globalAlpha *= 0.58;
  for (let i = 0; i < 7; i++) {
    const theta = (i * TAU) / 7 + t * 0.8;
    const x = z.x + Math.cos(theta) * z.r * 0.63,
      y = z.y + Math.sin(theta) * z.r * 0.42;
    pixoval(g, x, y - 8 + 4 * Math.cos(i * 7 + t * 4), Math.round(0.39 * z.r), 12, '#a458b8a0');
    if (i % 2) stamp(g, z.icon, 3, x, y - 16 - 13 * ((i + t) % 1), 20);
  }
}
