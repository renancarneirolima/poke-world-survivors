// As distâncias de corrida e as áreas de impacto usam a escala do campo.
Object.assign(castCues, {
  highHorsepower: ['rumble', 300],
  lowKick: ['kick', 140],
  hornDrill: ['drill', 200],
  morningSun: ['crit', 300],
  bounce: ['windCut', 150],
});
Object.assign(extraIcons, {
  rockRise: [
    '       aa',
    '      adea',
    '     adedca',
    '     aedcca',
    '    adeccba',
    '  a addccba a',
    ' acaaddccbaca',
    ' adcadccbacda',
    'adccacccbaccca',
    'adcbacbbbabcca',
    'abccabbbbabbaa',
    ' abbabbbbaaba',
    '  aaabbbbaa',
    '     aaaa',
  ],
  kickHeel: [
    '         aaa',
    ' aa     aeca',
    '   a   aedba',
    '      aedcba',
    '     aedcba',
    ' aa aedccbba',
    '   aedccbbba',
    '  aedcccabba',
    '  adeccabbba',
    ' aeedcaabaa',
    'addcaaba',
    'abbaaba',
    ' aaaa',
  ],
  drillTip: [
    '             a',
    '           ada',
    '         aedca',
    '       aeedca',
    '     aeedccba',
    '   aedddabca',
    '  aedcaabbca',
    ' aecaaccbba',
    ' acaacecca',
    'acaaedcbaa',
    'abadebbaa',
    'ababbaa',
    ' abba',
    '  aa',
  ],
  sunRays: [
    '       c',
    '       d',
    '  c    e    c',
    '   e  aaa  e',
    '    acdddca',
    '    cdeeedc',
    '   adeeeeeda',
    'cdeadeeeeedaedc',
    '   adeeeeeda',
    '    cdeeedc',
    '    acdddca',
    '   e  aaa  e',
    '  c    e    c',
    '       d',
    '       c',
  ],
  hopBall: [
    '      aa',
    '    adedda',
    '   acdeedca',
    '   acddccba',
    '   abcccaba',
    '    abbbba',
    '      aa',
    '   d      d',
    '  d   ee   d',
    ' c  d    d  c',
    '  ad  ee  da',
    'aabcccccccbaa',
    '   aaaaaaa',
  ],
});

// A rosca gira com o tempo do golpe. As faíscas só aparecem na perfuração.
function paintDrillGrooves(g, age, r, grinding) {
  for (let i = 0; i < 3; i++) {
    const f = (i / 3 + age * 5) % 1;
    const h = r * (0.56 - f * 0.4);
    const x = (f * 1.68 - 0.91) * r;
    oval(g, x, 0, 1.7, h, '#3f405296');
    rect(g, x, -h, 2, h, '#fff7c8');
    rect(g, -r * (1.1 + f), (i - 1) * r * 0.45, 6, 2, '#fffae2');
  }
  if (!grinding) return;
  for (let j = 0; j < (lightEffects() ? 4 : 8); j++) {
    const phase = (age * 9 + j * 0.39) % 1;
    const a = j * 2.4;
    const x = r * (1.15 + phase * Math.cos(a)), y = r * phase * 1.42 * Math.sin(a);
    rect(g, x - 2, y - 1, 5 - phase * 3, 3, j % 2 ? '#ffe462' : '#fff');
  }
}

function paintGallopRock(g, z) {
  const age = clock - z.born;
  if (z.interval) {
    // Os fragmentos continuam sobre o caminho enquanto o último pulso ainda pode acertar.
    const f = clamp(age / 0.55, 0, 1);
    const h = z.r * (1.63 + z.power) * Math.min(1, age * 11, Math.max(0, 2 - f * 3));
    const n = lightEffects() ? 4 : 8;
    oval(g, z.x, z.y, z.r, z.r * 0.5, '#422036b3');
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + z.x;
      const d = z.r * (0.31 + 0.7 * Math.min(1, 2 * f));
      const x = z.x + d * Math.cos(a), y = z.y + d * Math.sin(a) * 0.52;
      const jump = Math.sin(Math.min(1, f * 1.75) * Math.PI) * z.r * (i % 2 ? 0.58 : 1.16);
      rect(g, x - 4, y - jump, 9, 7, '#733338');
      rect(g, x - 4, y - jump, 7, 3, f < 0.46 ? '#ffbb62' : '#c2896b');
    }
    if (h > 0) {
      stamp(g, 'rockRise', z.k, z.x, z.y - h * 0.43, h * 1.44, 0.14);
      rect(g, z.x - 3, z.y - h * 0.73, 3, h * 0.49, '#ffdb8f');
    }
    if (f > 0.36 && f < 0.74) {
      g.translate(z.x, z.y);
      g.scale(1, 0.5);
      pulseArc(g, 0, 0, z.r * (f - 0.3) * 3, 0, TAU, '#ffde9c', 3);
    }
    return;
  }
  const rise = Math.min(1, age / 0.075, (z.until - clock) / 0.09);
  const height = z.r * (1 + z.power) * rise;
  g.globalAlpha *= Math.min(1, (z.until - clock) / 0.14);
  oval(g, z.x, z.y, z.r, 0.43 * z.r, '#55391c72');
  g.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = TAU * i / 5 + z.x;
    const x = z.r * Math.cos(a), y = z.r * Math.sin(a) * 0.57;
    g.moveTo(z.x, z.y);
    g.lineTo(z.x + x * 0.45, z.y + y * 0.45);
    g.lineTo(z.x + x * 0.53 + y * 0.33, z.y + y * 0.55 - x * 0.17);
    g.lineTo(z.x + x, z.y + y);
  }
  g.strokeStyle = '#492732';
  g.lineWidth = 3;
  g.stroke();
  stamp(g, 'rockRise', z.k, z.x, z.y - height * 0.32, height);
  if (!lightEffects()) {
    const f = age / 0.3;
    const count = z.power >= 0.85 ? 5 : z.power >= 0.55 ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const x = z.x + (i * 2 / (count - 1) - 1) * z.r * f;
      const y = z.y - Math.sin(f * Math.PI) * (0.72 + i % 3 * 0.21) * z.r * (1 + z.power);
      rect(g, x - 3, y - 3, 7, 6, '#804625');
      rect(g, x - 3, y - 3, 5, 2, '#edac62');
    }
  }
  for (const side of [-1, 1]) {
    const t = Math.min(1, (clock - z.born) / 0.29);
    const x = z.x + side * z.r * (0.44 + 0.56 * t);
    const y = z.y - Math.sin(Math.PI * t) * z.r * 0.8;
    rect(g, x, y, 4, 4, tones[z.k][side + 2]);
  }
}

function paintGallopSun(g, z) {
  const t = (clock - z.born) / (z.until - z.born);
  const y = z.y - 32 - t * 24;
  const up = !!p.evolved[z.key];
  const n = lightEffects() ? 6 : 11;
  if (up) {
    const w = Math.sin(t * Math.PI) * 19 + 3;
    rect(g, z.x - w, z.y - 150, w * 2, 150, '#ffd84063');
    rect(g, z.x - w * 0.33, z.y - 150, w * 0.66, 150, '#fff9b9ae');
    for (let i = 0; i < n; i++) {
      const h = 136 * ((t * 1.57 + i * 0.38) % 1);
      const x = z.x + 31 * Math.sin(i * 9 + t * 7);
      rect(g, x - 4, z.y - h - 1, 9, 3, '#ffea74');
      rect(g, x - 1, z.y - h - 5, 3, 11, '#fff');
    }
  }
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n + t * 1.3;
    const d = z.r * Math.min(1, t * 2.6);
    if (up) pulseArc(g, z.x, z.y, d, a, a + 0.27, '#ffe667', 4);
    else rect(g, z.x + d * Math.cos(a), z.y + d * Math.sin(a), 4, 5, '#fffaab');
  }
  glow(g, z.x, y, 24 + 12 * Math.sin(t * Math.PI), 6, 0.65);
  stamp(g, 'sunRays', 6, z.x, y, 30 + 10 * Math.sin(t * Math.PI), t * 1.3);
}

function gallopTarget(radius) {
  let best,
    highest = -1,
    nearest = Infinity;
  for (const e of en) {
    if (e.hp <= 0) continue;
    const d = dist(p, e);
    if (d > radius) continue;
    const priority = (e.big ? 1000 : 0) + (e.mass ?? (e.heavy || e.alpha ? 1.5 : 1));
    if (priority > highest || (priority === highest && d < nearest)) {
      best = e;
      highest = priority;
      nearest = d;
    }
  }
  return best;
}

extraMove(
  {
    key: 'highHorsepower',
    name: 'High Horsepower',
    type: 'GROUND',
    icon: 'rockRise',
    text: 'Ergue uma fileira de rochas. Quanto mais você corre entre ataques, maior o dano.',
    paths: 'burst trail hunter echo',
    stats: {
      damage: [16, [2, 4], [4, 4, 0], [5, 5], [7, 6, 0], [8, 7]],
      cooldown: [2.2, [4, 0, -0.3], [6, -0.2]],
      amount: [1, [3, 1], [7, 0, 1], [8, 1]],
      area: [1, [6, 0.2]],
      knockback: 130,
    },
    recipe:
      'scarf|Headlong Rush|Abre três fileiras de pilares que acertam várias vezes. Uma corrida completa aumenta sua velocidade em 25% por 1,2 s.',
    upgrade: {
      damage: [30, [2, 7], [5, 9]],
      cooldown: [2, [4, -0.2]],
      amount: [2, [3, 1], [5, 1]],
      area: [1, [4, 0.2]],
      knockback: 150,
    },
    upTags: ['punch'],
    reach: (s, up) => (14 + (2 + s.amount) * (up ? 18 : 17) + (up ? 12 : 11) * s.area) * unitScale,
  },
  ({ key, k, up, stats, size, amount, a, hit, echo }) => {
    // Teletransportes e investidas não contam como passos. O eco reutiliza a carga original.
    const walked = p.expedition?.distance ?? p.trainingWalked ?? 0;
    if (!echo) {
      p.gallopCharge = clamp((walked - (p.gallopAt ?? walked)) / (220 * unitScale), 0, 1);
      p.gallopAt = walked;
    }
    const power = 1 - (up ? 0.55 : 0.65) * (1 - (p.gallopCharge || 0));
    if (power >= 0.99) {
      shake = Math.max(shake || 0, up ? 4 : 3);
      if (up) p.gallopUntil = clock + 1.2;
    }
    const push = stats.knockback * (0.6 + power * 0.4);
    const radius = (up ? 12 : 11) * size * unitScale;
    for (const offset of up ? [-0.32, 0, 0.32] : [0]) {
      const dir = a + offset;
      const mult = power * (offset ? 0.7 : 1);
      for (let i = 0; i < amount + 3; i++) {
        const spot = offsetAt(p, dir, (14 + i * (up ? 18 : 17)) * unitScale);
        const delay = i * (up ? 0.05 : 0.055);
        earlyField(
          key,
          k,
          'rockRise',
          spot,
          radius,
          up ? 0.55 : 0.3,
          (e) => hit(e, mult, false, offsetAt(e, dir, -1), false, { knockback: push }),
          {
            paint: paintGallopRock,
            power,
            delay,
            interval: up ? 0.25 : 0,
            endHit: clock + delay + (up ? 0.55 : 0.09),
          },
        );
      }
    }
  },
);

function kickPower(e) {
  if (e.big) return 1.5 * 1.3;
  return e.mass >= 1.5 || e.heavy || e.alpha ? 1.5 : 1;
}

extraMove(
  {
    key: 'lowKick',
    name: 'Low Kick',
    type: 'FIGHTING',
    icon: 'kickHeel',
    text: 'Desfere uma rasteira que pode causar lentidão. Causa mais dano contra alvos pesados e chefes.',
    paths: 'burst arc hunter echo',
    stats: {
      damage: [13, [2, 3], [4, 3, 0], [5, 4], [7, 5, 0], [8, 6]],
      cooldown: [1.5, [4, 0, -0.25], [6, -0.2]],
      area: [1, [3, 0.15], [7, 0, 0.2], [8, 0.15]],
      knockback: 60,
      status: 'slow',
      chance: 0.6,
      time: 1.2,
      power: 0.5,
      statusChance: [0, [6, 0.15]],
    },
    recipe:
      'band|Axe Kick|Mira no inimigo mais pesado e desfere um chute de cima para baixo. O impacto solta uma onda que pode confundir.',
    upgrade: {
      damage: [44, [2, 10], [5, 14]],
      cooldown: [1.9, [4, -0.3]],
      area: [1, [3, 0.2], [5, 0.15]],
      knockback: 110,
      status: 'confuse',
      chance: 0.3,
      time: 2,
      power: 0,
      statusChance: [0, [4, 0.15]],
    },
    reach: (s, up) => (up ? 130 : 34 * s.area + 8) * unitScale,
  },
  ({ key, k, a, size, up, hit, stats }) => {
    if (!up) {
      earlyBeam(
        key,
        k,
        'kickHeel',
        p,
        a - 1.2,
        34 * size * unitScale,
        8 * unitScale,
        0.18,
        (e) => hit(e, kickPower(e)),
        { follow: true, spin: 2.4 / 0.18 },
      );
      return;
    }
    const spot = movePoint(gallopTarget(130 * unitScale) || offsetAt(p, a, 40 * unitScale));
    const radius = 20 * size * unitScale;
    earlyDrop(key, k, 'kickHeel', spot, radius, 0.32, (e, z) =>
      hit(e, kickPower(e), false, z, false, { knockback: stats.knockback * 1.6 }),
    );
    earlyField(key, k, 'ring', spot, 6 * unitScale, 0.22, (e, z) => hit(e, 0.45, false, z), {
      delay: 0.32,
      ring: true,
      motion: (z, t) => {
        z.r = (6 + ((34 * size - 6) * t) / 0.22) * unitScale;
      },
    });
    later(0.32, () => {
      effect('cut', spot, k, radius, 0.18, Math.PI / 2, 12);
      sfx('hammer', 120);
    });
  },
);

extraMove(
  {
    key: 'hornDrill',
    name: 'Horn Drill',
    type: 'NORMAL',
    icon: 'drillTip',
    text: 'Perfura o alvo mais pesado seis vezes. O último golpe derruba um selvagem comum se restarem até 40% dos PV.',
    paths: 'burst cruel hunter echo',
    stats: {
      damage: [14, [2, 4], [4, 4, 0], [5, 5], [7, 7, 2], [8, 7]],
      cooldown: [3.6, [3, -0.3], [4, 0, -0.4], [6, -0.3]],
      knockback: 120,
    },
    recipe:
      'crown|Hyper Drill|Perfura mais rápido. O golpe final ignora escudos e derruba alvos comuns com até 45% dos PV. Uma lança atravessa os que estão atrás.',
    upgrade: {
      damage: [26, [2, 7], [4, 5], [5, 10]],
      cooldown: [3, [3, -0.3], [5, -0.3]],
      area: [1, [4, 0.25]],
      knockback: 140,
    },
    reach: (_, up) => (up ? 140 : 120) * unitScale,
  },
  ({ key, k, up, hit, fire }) => {
    const target = gallopTarget((up ? 140 : 120) * unitScale);
    if (!target) return;
    const step = up ? 0.075 : 0.09;
    const dir = angle(p, target),
      origin = movePoint(target);
    // A broca acompanha o alvo. A lança segue a reta escolhida no início da perfuração.
    earlyField(key, k, 'drillTip', target, 6 * unitScale, 6 * step, null, {
      startHit: Infinity,
      motion: (z, t) => {
        if (target.hp <= 0) z.dead = true;
        z.x = target.x;
        z.y = target.y - target.r;
        z.angle = (t * TAU) / (step * 2);
      },
      paint: (g, z) => {
        // A ponta perfura sempre pelo lado de entrada, não orbita o alvo.
        const age = clock - z.born, r = z.r * 1.14;
        const push = Math.min(1, age / step) * (0.8 + 0.2 * Math.cos(TAU * age / step));
        g.translate(z.x, z.y);
        g.rotate(dir);
        g.translate(-r - (1 - push) * z.origin.r, 0);
        stamp(g, 'drillCone', 6, 0, 0, r * 2.6);
        paintDrillGrooves(g, age, r, age >= step * 0.6);
      },
    });
    for (let i = 1; i <= 6; i++) {
      later(step * i, () => {
        if (target.hp <= 0) return;
        hit(target, 0.35, false, p, false, { knockback: 0 });
        if (target.hp > 0) slowFoe(target, 0.3, 0.7);
        effect('cut', target, k, 7 * unitScale, 0.12, (i * TAU) / 3, 7);
      });
    }
    later(6 * step, () => {
      if (target.hp > 0) {
        const finish = () => {
          hit(target, (up ? 2.6 : 2.4) * (target.big ? (up ? 1.8 : 1.6) : 1), true);
          earlyFinish(target, up ? 0.45 : 0.4, k);
        };
        if (up) throughWard(target, finish);
        else finish();
        effect('ring', target, k, 22 * unitScale, 0.3);
        shake = Math.max(shake || 0, 4);
        sfx('hammer', 120);
      }
      if (!up) return;
      const b = fire(dir, 1.2, 520 * unitScale, Infinity, 9 * unitScale, null, origin);
      b.icon = 'drillTip';
      b.len = (110 * unitScale) / Math.hypot(b.vx, b.vy);
      const strike = b.impact;
      b.impact = (e) =>
        throughWard(e, () => {
          strike(e);
          earlyFinish(e, 0.25, k);
        });
    });
  },
);

extraMove(
  {
    key: 'morningSun',
    name: 'Morning Sun',
    type: 'NORMAL',
    icon: 'sunRays',
    text: 'Recupera PV e atinge inimigos próximos. A cura é maior sob sol forte e menor sob chuva, neve, areia ou neblina.',
    paths: 'burst drain cruel arc',
    stats: {
      damage: [8, [2, 3], [5, 4], [7, 6, 0], [8, 6]],
      cooldown: [7, [3, -0.5], [4, 0, -0.8], [6, -0.5], [8, -0.4]],
      area: [1, [4, 0.25, 0], [6, 0.15], [7, 0, 0.2]],
      knockback: 110,
    },
    recipe:
      'clay|Revival Blessing|Recupera mais PV. A cura que ultrapassa seus PV máximos amplia a explosão solar e aumenta o dano.',
    upgrade: {
      damage: [18, [2, 5], [4, 4], [5, 8]],
      cooldown: [6.5, [3, -0.5], [5, -0.5]],
      area: [1, [4, 0.2]],
      knockback: 140,
    },
  },
  ({ key, k, rank, up, hit, stats, size }) => {
    const sunny = sky?.id === 'sun';
    const fraction = sunny ? 0.12 : !sky || sky.id === 'clear' ? 0.075 : 0.035;
    const growth = [1, 1.1, 1.1, 1.2, 1.3, 1.3, 1.4, 1.5][clamp(rank - (up ? 5 : 1), 0, 7)];
    const amount = p.max * fraction * growth * (up ? 1.4 : 1);
    const flare = up ? Math.max(0, amount * rules().heal - (p.max - p.hp)) * 1.6 : 0;
    heal(amount);
    const radius = (flare ? 64 : up ? 46 : 36) * unitScale * size * (sunny ? (up ? 1.2 : 1.25) : 1);
    const push = stats.knockback * (flare ? 1.5 : 1);
    const halo = offsetAt(p, -Math.PI / 2, 8 * unitScale);
    earlyField(
      key,
      k,
      'sunRays',
      halo,
      radius,
      up ? 0.8 : 0.7,
      (e, z) => hit(e, 1 + flare / stats.damage, false, z, false, { knockback: push }),
      {
        paint: paintGallopSun,
        endHit: clock + (up ? 0.14 : 0.12),
        motion: (z) => {
          z.x = p.x;
          z.y = p.y - 8 * unitScale;
        },
      },
    );
    effect('ring', halo, k, radius, up ? 0.8 : 0.7);
    burst(halo.x, halo.y, k, radius * 0.5, flare ? 22 : 12);
    if (flare) shake = Math.max(shake || 0, 3);
  },
);

extraMove(
  {
    key: 'bounce',
    name: 'Bounce',
    type: 'FLYING',
    icon: 'hopBall',
    text: 'Salta enquanto você se move. Cada pouso gera uma onda maior e mais forte que pode paralisar.',
    paths: 'burst trail hunter arc',
    stats: {
      damage: [11, [2, 3], [4, 3, 0], [5, 4], [7, 5, 0], [8, 5]],
      cooldown: [3, [6, -0.3]],
      amount: [1, [3, 1], [7, 0, 1]],
      area: [1, [4, 0, 0.2], [8, 0.15]],
      knockback: 90,
      status: 'paralysis',
      chance: 0.3,
      time: 1,
      power: 0,
      statusChance: [0, [6, 0.1]],
    },
    recipe:
      'feather|Sky Drop|Depois dos saltos, um mergulho atinge o grupo mais numeroso e puxa os inimigos para o centro.',
    upgrade: {
      damage: [20, [2, 5], [5, 8]],
      cooldown: [3.2, [5, -0.3]],
      amount: [2, [3, 1]],
      area: [1, [4, 0.2]],
      knockback: 100,
      status: 'paralysis',
      chance: 0.35,
      time: 1.1,
      power: 0,
      statusChance: [0, [4, 0.1]],
    },
  },
  ({ key, k, up, amount, size, hit, stats, a }) => {
    const interval = up ? 0.4 : 0.42,
      count = 1 + amount;
    const start = (p.bounceStart = clock);
    // O salto só desloca o desenho. A sombra e as colisões seguem os pés.
    ongoingMove(key, interval * count, (_, age) => {
      if (p.bounceStart !== start) return false;
      const phase = age / interval;
      p.lift = phase >= count ? 0 : Math.abs(Math.sin(phase * Math.PI)) * (up ? 16 : 14) * unitScale;
    });
    for (let i = 0; i < count; i++) {
      const radius = (up ? 24 : 22) * unitScale * size * (1 + i * (up ? 0.2 : 0.22));
      const delay = (i + 1) * interval;
      earlyRing(key, k, radius, radius, 0.08, (e, z) => hit(e, 1 + i * 0.15, false, z), { delay });
      later(delay, () => {
        effect('ring', p, k, radius, 0.32);
        sfx('kick', 100);
      });
    }
    if (!up) return;
    const crowd = denseTarget(earlyTargets(Infinity, 150 * unitScale), 34 * unitScale);
    const spot = movePoint(crowd || offsetAt(p, a, 50 * unitScale));
    const radius = 34 * unitScale * size,
      delay = count * interval + 0.55;
    earlyField(
      key,
      k,
      'wing',
      spot,
      radius,
      0.16,
      (e, z) => hit(e, 2.2, false, z, false, { knockback: stats.knockback * 0.5 }),
      { delay, interval: 0.08, pool: true },
    );
    later(delay, () => {
      sfx('swipe', 120);
      effect('ring', spot, k, radius, 0.45);
      ongoingMove(key, 0.16, (dt) => {
        for (const e of en) if (e.hp > 0 && dist(e, spot) <= radius + e.r) pullToCenter(e, spot, 140, dt);
      });
    });
  },
);
