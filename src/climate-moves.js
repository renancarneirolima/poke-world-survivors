// As quatro MTs de clima usam a mesma frente do mapa. Os lançamentos
// continuam independentes, mas apenas um clima altera o dano de cada vez.
const moveSkies = {
  rainDance: 'rain',
  sunnyDay: 'sun',
  sandstorm: 'sand',
  snow: 'snow',
};
Object.assign(castCues, {
  rainDance: ['splash', 300],
  sunnyDay: ['solarBeam', 400],
  sandstorm: ['rumble', 400],
  snow: ['sheerCold', 300],
  swordsDance: ['swipe', 250],
  drainPunch: ['focusPunch', 200],
  thunderWave: ['discharge', 250],
  fly: ['whoosh', 200],
});
Object.assign(extraIcons, {
  rainCloud: [
    '     aaa',
    '   aadeedaa',
    '  addeeddcca',
    ' aeddcccddca',
    'adcccbbbcccca',
    'abbbbbbbbcbba',
    ' aaaaaaaaaaa',
    '   d   d   d',
    '  dd  dd  dd',
    '  c   c   c',
    '    e   e',
    '   de  de',
    '   c   c',
  ],
  tmSun: [
    '      c',
    '  c   d   c',
    '   d  e  d',
    '    addda',
    '   adeedca',
    '   dedddcb',
    'cdeeeeeccbedc',
    '   deddccb',
    '   adcccba',
    '    abbba',
    '   d  e  d',
    '  c   d   c',
    '      c',
  ],
  sandGust: [
    '          aa',
    '    d    adea',
    ' c   aaaaadca',
    '  addeeedcca',
    '   aabbbbaa',
    'a      ddca',
    ' acdddeedcba',
    '  aabbbbbaa',
    '     ddcaaa',
    '   acddcba',
    '    aabbaa',
    '  d  aca   c',
    '      a',
  ],
  hailChunk: [
    '      a',
    '     aea',
    ' a   aea   a',
    'aca  ada  aca',
    ' ada aca ada',
    '  adaccada',
    'aaadeeeedaaa',
    'ceddecdeeddc',
    'aaaedeeedaaa',
    '  acaddeca',
    ' ada aca ada',
    'aca  ada  aca',
    ' a   aea   a',
    '     aea',
    '      a',
  ],
  whirlBlade: [
    '          aa',
    '         aea',
    '        aeda',
    '       aedca',
    '      aedca',
    '     aedca',
    '    aedca',
    '  a aeca',
    '  acada',
    '   acaa',
    '  abaca',
    ' abba a',
    ' aba',
    '  a',
  ],
  drainFist: [
    '     aaaa',
    '  aaadeecaaa',
    ' adecadecadea',
    ' adecadecadca',
    ' adccabccabca',
    ' abbaaaaaabba',
    'aabdddedcccca',
    'adccbbcccccba',
    'adcaabccccba',
    ' abccbbbbba',
    '  abbbbbba',
    '   aaaaaa',
  ],
  waveZap: [
    '    aa    aa',
    '   aea   aea',
    '  aeda  aeda',
    ' aedca aedca',
    'acdca acdca',
    'aedda aedda',
    'aaadca aadca',
    '   aeda  aeda',
    '  aeca  aeca',
    ' aeca  aeca',
    ' aca   aca',
    ' aa    aa',
  ],
  skyWing: [
    '     aa',
    '    aeda',
    '   aeedca',
    '  aedaddca',
    ' aecaaadcca',
    ' acaa adcca',
    '     adcca',
    '    adccba',
    '   adccba',
    ' adeccba',
    'adbccba',
    'abbbba',
    ' aaa',
  ],
});

function climateShelter(id) {
  return (id === 'sand' && hasPath('sandstorm', 'drain')) || (id === 'snow' && hasPath('snow', 'cruel'));
}

function clearClimateMove(key) {
  if (p.forecasts) delete p.forecasts[key];
  if (key === 'swordsDance' && p.bladeDance) {
    p.power -= p.bladeDance.bonus;
    p.bladeDance = null;
  }
  if (key === 'fly' && p.flight) {
    // Ao esquecer o golpe em voo, devolve a proteção que ainda restava de antes da subida.
    if (clock < p.flight.until && p.inv <= p.flight.until - clock + 1e-7)
      p.inv = Math.max(0, p.flight.prior - clock);
    p.flyLift = 0;
    p.hidden = false;
    p.flyLanded = clock;
    p.flight = null;
  }
}

function paintSkyDrop(g, z) {
  const { x, y, k, r, key } = z;
  const time = clock - z.startHit, lean = lightEffects();
  g.translate(Math.round(x), Math.round(y));
  if (time < 0) {
    const h = (-time / 0.35) ** 1.5 * 95 * unitScale;
    oval(g, 0, 0, r * (1 + 2 * time), r * 0.27, '#23345552');
    if (key === 'sunnyDay') {
      rect(g, -4, -h - 84, 8, 84, '#ffcf48');
      rect(g, -2, -h - 84, 4, 84, '#fff6cc');
      stamp(g, z.icon, 6, 0, -h, r * 1.27, time * 8);
    } else if (key === 'rainDance') {
      for (let i = -1; i <= 1; i++)
        rect(g, 6 * i - 1, -h - 36 + Math.abs(i) * 12, 3, 23, '#85f4ff');
      stamp(g, z.icon, 2, 0, -h, r * 1.25);
    } else {
      const sand = key === 'sandstorm';
      if (sand) for (let i = 1; i <= (lean ? 2 : 5); i++) {
        const d = h + i * 7;
        rect(g, -0.4 * d + Math.sin(11 * time + i) * 6, -d, 6 - i, 6 - i, '#f6c376');
      }
      stamp(g, z.icon, k, sand ? -0.4 * h : 0, -h, r * 1.27, -time * (sand ? 12 : 7));
    }
    return;
  }
  const f = clamp(time / 0.3, 0, 1), d = r * (0.25 + f);
  g.globalAlpha *= 1 - f * f;
  if (key === 'sunnyDay') {
    const h = 128 * (1 - f);
    rect(g, -r / 3, -h, r * 0.67, h, '#ffba36a6');
    rect(g, -3, -h, 6, h, '#fff6ad');
    glow(g, 0, 0, r * 2.3, 6, 0.9);
    rect(g, -1.4 * d, -2, 2.8 * d, 4, '#fff498');
  }
  if (key === 'rainDance') {
    g.save();
    g.scale(1, 0.45);
    pulseArc(g, 0, 0, d, 0, TAU, '#9bffff', 4);
    pulseArc(g, 0, 0, d * 0.63, 0, TAU, '#349dfd', 3);
    g.restore();
  }
  const n = lean ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n, dx = d * Math.cos(a), dy = d * Math.sin(a);
    const lift = Math.sin(Math.PI * f) * r * (i % 2 ? 0.58 : 0.97);
    if (key === 'snow') {
      stamp(g, 'iceLance', 2, dx, dy * 0.7 - lift, 18 - f * 7, a + f);
      rect(g, dx, dy, 3, 3, '#fff');
    } else if (key === 'sandstorm') {
      oval(g, dx, dy * 0.48, 6 + f * 7, 4 + f * 3, '#dcab658e');
      rect(g, dx + f * 9, dy * 0.51 - lift, 6, 6, '#90553c');
      rect(g, dx + f * 9, dy * 0.51 - lift, 5, 3, '#ffd695');
    } else if (key === 'sunnyDay') {
      rect(g, dx - 1, dy - 5, 3, 10, '#ffde51');
      rect(g, dx - 5, dy - 1, 10, 3, '#fff9cc');
    } else {
      rect(g, dx - 2, dy * 0.55 - lift, 5, 7, '#4cc3ff');
      rect(g, dx - 1, dy * 0.55 - lift, 3, 3, '#fff');
    }
  }
}

// Escolhe sem repetição e fixa a posição de cada queda. As melhorias
// obtidas durante a chuva já entram no cálculo da próxima leva.
function weatherVolley(key) {
  const s = attackStats(key),
    { k, tag } = techniques[key];
  const candidates = en.filter((e) => e.hp > 0 && dist(p, e) <= 150 * unitScale);
  if (key === 'sunnyDay' && hasPath(key, 'cruel')) {
    const reach = 56 * unitScale * s.area;
    effect('ring', p, k, reach, 0.33);
    for (const e of candidates) if (dist(e, p) <= reach) addDot(e, 1, 2.5, s.damage * 0.15);
  }
  const freeze = key === 'snow' && hasPath(key, 'cruel');
  const icon = { rainDance: 'drop', sunnyDay: 'tmSun', sandstorm: 'coal', snow: 'hailChunk' }[key];
  for (let i = 0; i < s.amount && candidates.length; i++) {
    const index = Math.floor(runRandom() * candidates.length);
    const at = movePoint(candidates[index]);
    candidates[index] = candidates.at(-1);
    candidates.pop();
    earlyField(
      key,
      k,
      icon,
      at,
      13 * unitScale * s.area,
      0.65,
      (e, z) => {
        if (hasPath(key, 'trail')) pathPatch(key, e, s.damage, k, tag, s);
        moveImpact(key, s, k, e, z, 1, tag);
        if (freeze && runRandom() < 0.25) freezeFoe(e, 1.1);
      },
      { startHit: clock + 0.35, endHit: clock + 0.43, paint: paintSkyDrop },
    );
  }
}

function invokeWeather({ key, duration, k }) {
  setClimate(moveSkies[key], duration);
  burst(p.x, p.y - 20, k, 42, 14);
  const forecasts = (p.forecasts ??= {});
  if (forecasts[key]) {
    forecasts[key].until = clock + duration;
    return;
  }
  const front = (forecasts[key] = { until: clock + duration, next: clock + 0.9 });
  ongoingMove(key, Infinity, (dt) => {
    if (clock >= front.until) {
      delete forecasts[key];
      return false;
    }
    if (key === 'rainDance' && sky?.id === 'rain' && hasPath(key, 'drain')) heal(p.max * 0.008 * dt);
    if (clock + 1e-9 < front.next) return;
    front.next += 0.9;
    weatherVolley(key);
  });
}

for (const [key, name, type, icon, paths, text] of [
  [
    'rainDance',
    'Rain Dance',
    'WATER',
    'rainCloud',
    'arc drain burst trail',
    'Chama a chuva. Gotas pesadas caem sobre alvos próximos e respingam nos vizinhos.',
  ],
  [
    'sunnyDay',
    'Sunny Day',
    'FIRE',
    'tmSun',
    'trail cruel hunter burst',
    'Chama o sol forte. Feixes de luz atingem pontos ocupados pelos inimigos.',
  ],
  [
    'sandstorm',
    'Sandstorm',
    'ROCK',
    'sandGust',
    'arc drain hunter burst',
    'Chama uma tempestade de areia e derruba pedras. Pokémon de Terra, Pedra ou Aço resistem ao clima.',
  ],
  [
    'snow',
    'Snow',
    'ICE',
    'hailChunk',
    'trail cruel burst hunter',
    'Chama uma nevasca com granizo. O clima desgasta os PV de quem não é do tipo Gelo.',
  ],
]) {
  extraMove(
    {
      key,
      name,
      type,
      icon,
      text,
      paths,
      stats: {
        damage: [10, [2, 2], [4, 0, 1], [6, 3], [7, 4, 0], [8, 2]],
        cooldown: [60, [5, -8]],
        amount: [2, [4, 1, 0], [8, 1]],
        duration: [40, [3, 5], [4, 15, 0]],
        area: [1, [7, 0, 0.4]],
        knockback: 20,
      },
    },
    invokeWeather,
  );
}

extraMove(
  {
    key: 'swordsDance',
    name: 'Swords Dance',
    type: 'NORMAL',
    icon: 'whirlBlade',
    tags: ['slice'],
    text: 'Espadas giram ao redor do parceiro. Cada dança aumenta o dano em 8%, até três vezes enquanto o bônus durar.',
    paths: 'twin hunter burst drain',
    stats: {
      damage: [6, [4, 2, 0], [6, 3], [7, 0, 2], [8, 3]],
      cooldown: [7, [2, -1], [5, -0.5]],
      amount: [3, [7, 2, 0], [8, 1]],
      duration: [5, [3, 1.2], [4, 0, 3], [7, 0, 2]],
      knockback: 50,
    },
  },
  ({ key, k, size, amount, duration, hit }) => {
    const twin = hasPath(key, 'twin');
    const previous = p.bladeDance?.until > clock ? p.bladeDance.stacks : 0;
    const stacks = Math.min(twin ? 5 : 3, previous + 1);
    clearClimateMove(key);
    const dance = (p.bladeDance = { stacks, bonus: stacks * 0.08, until: clock + duration });
    p.power += dance.bonus;
    later(duration, () => {
      if (p.bladeDance === dance) clearClimateMove(key);
    });
    for (const side of twin ? [1, -1] : [1]) {
      const radius = 24 * unitScale * size * (side < 0 ? 1.65 : 1);
      for (let i = 0; i < amount; i++)
        earlyOrb(
          key,
          k,
          'whirlBlade',
          clock * 3 + (i * TAU) / amount,
          radius,
          side * 7,
          7 * unitScale * size,
          0.75,
          0.25,
          (e, z) => hit(e, 1, false, z),
        );
    }
  },
);

extraMove(
  {
    key: 'drainPunch',
    name: 'Drain Punch',
    type: 'FIGHTING',
    icon: 'drainFist',
    tags: ['punch'],
    text: 'Soca o alvo mais próximo e recupera 35% do dano causado, até 10% dos PV máximos por segundo.',
    paths: 'echo execute burst hunter',
    reach: (s) => 29 * unitScale * s.area,
    stats: {
      damage: [20, [2, 4], [5, 5], [7, 6, 3], [8, 6]],
      cooldown: [0.9, [3, -0.1], [6, -0.1]],
      amount: [1, [4, 1, 0]],
      area: [1, [4, 0.4, 0], [8, 0.15]],
      statusChance: [0, [4, 0, 0.2], [7, 0, 0.1]],
      knockback: 70,
    },
  },
  ({ key, k, size, amount, a, hit }) => {
    const d = 16 * unitScale * size;
    for (let i = 0; i < amount; i++) {
      const dir = a + 0.7 * (i - (amount - 1) / 2);
      const delay = 0.08 * i;
      earlyField(key, k, 'drainFist', p, 13 * unitScale * size, 0.26, (e) => hit(e), {
        delay,
        endHit: clock + delay + 0.1,
        angle: dir,
        motion: (z, t) => {
          const speed = t < 0.1 ? 1 : 1 - (t - 0.1) / 0.16;
          Object.assign(z, offsetAt(p, dir, d * speed));
        },
      });
    }
  },
);

extraMove(
  {
    key: 'thunderWave',
    name: 'Thunder Wave',
    type: 'ELECTRIC',
    icon: 'waveZap',
    text: 'Solta uma onda elétrica em leque. Cada inimigo atingido é paralisado uma vez por onda.',
    paths: 'arc cruel echo hunter',
    reach: 220 * unitScale,
    stats: {
      damage: [5, [3, 3], [6, 3], [7, 0, 4], [8, 3]],
      cooldown: [3.2, [2, -0.3], [5, -0.3]],
      amount: [1, [4, 2, 0], [7, 2, 0]],
      speed: 230,
      area: [1, [7, 0.2, 0]],
      status: 'paralysis',
      chance: 1,
      time: [2, [4, 0, 1.5], [7, 0, 1], [8, 0.5]],
      power: 0,
      duration: [2, [4, 0, 1.5], [7, 0, 1], [8, 0.5]],
    },
  },
  ({ amount, a, fire, stats }) => {
    const hits = new Set(),
      width = 0.32 + 0.1 * (amount - 1);
    for (let i = 0; i < amount + 4; i++) {
      const dir = a + width * ((2 * i) / (amount + 3) - 1);
      const start = offsetAt(p, dir, 0.04 * stats.speed * unitScale);
      const b = fire(dir, 1, stats.speed * unitScale, Infinity, 11 * unitScale, null, start);
      b.hit = hits;
      b.len = 0.6;
    }
  },
);

// Durante Fly os selvagens comuns perdem a mira. Ataques já lançados,
// inclusive o pavio do Voltorb, continuam seguindo o próprio relógio.
function flyWander(e, dt) {
  if (
    (!p.flight && !p.talent?.posing) ||
    e.big ||
    e.alpha ||
    e.dash ||
    e.cast ||
    e.jumpWild ||
    e.beam ||
    e.fuse > 0 ||
    e.spitter?.charging
  )
    return false;
  const dir = TAU * seed(e.uid, Math.round((p.flight?.at ?? p.talent?.poseAt ?? clock) * 90));
  const pace = foeSpeed(e) * dt;
  e.angle = dir;
  e.moving = true;
  e.x += Math.cos(dir) * pace;
  e.y += Math.sin(dir) * pace;
  tickPose(e, dt);
  return true;
}

extraMove(
  {
    key: 'fly',
    name: 'Fly',
    type: 'FLYING',
    icon: 'skyWing',
    text: 'Decola por um instante. Você se move protegido e atinge a área em que pousar. Aguarda 0,75 s após Protect ou Needle Arm.',
    paths: 'burst trail hunter arc',
    stats: {
      damage: [30, [2, 6], [4, 6, 0], [5, 8], [7, 10, 0], [8, 10]],
      cooldown: [7, [3, -0.7], [4, 0, -1.5], [6, -0.7], [7, 0, -1]],
      area: [1, [4, 0.35, 0], [7, 0.15, 0]],
      duration: 0.9,
      knockback: 160,
    },
  },
  ({ key, k, size, duration, stats, hit }) => {
    if (
      p.hidden ||
      (p.protectUntil && clock < p.protectUntil + 0.75) ||
      (p.thornsUntil && clock < p.thornsUntil + 0.75)
    )
      return;
    // Mesmo com recarga mínima, a proteção total ocupa no máximo metade do ciclo.
    const time = Math.min(duration, stats.cooldown / 2 - 0.35);
    p.flight = { at: clock, until: clock + time, prior: clock + Math.max(0, p.inv || 0) };
    p.hidden = true;
    p.inv = Math.max(p.inv || 0, time);
    burst(p.x, p.y, k, 26, 12);
    ongoingMove(key, time, (_, age) => {
      if (age < time) {
        p.flyLift = 34 * unitScale * Math.min(1, (4 * age) / time, 4 * (1 - age / time));
        return;
      }
      clearClimateMove(key);
      p.inv = Math.max(p.inv || 0, 0.35);
      const radius = 38 * size * unitScale;
      earlyRing(key, k, 8 * unitScale, radius, 0.12, (e, z) => hit(e, 1, false, z), { fixed: true });
      effect('ring', p, k, radius, 0.4, 0, 6, key);
      burst(p.x, p.y, k, radius, 18);
      shake = Math.max(shake || 0, 4);
      sfx('rumble', 200);
    });
  },
);

// Os efeitos específicos de cada escolha aparecem junto da especialização comum.
for (const [key, fork, index, bonus] of [
  ['rainDance', 0, 1, 'Durante a chuva, também recupera 0,8% dos PV máximos por segundo.'],
  ['sunnyDay', 0, 1, 'Cada clarão também queima os inimigos próximos.'],
  ['sandstorm', 0, 1, 'Você também fica imune ao desgaste da areia.'],
  ['snow', 0, 1, 'Você fica imune à neve e o granizo tem 25% de chance de congelar.'],
  ['swordsDance', 0, 0, 'O limite da dança sobe para cinco acúmulos.'],
  ['drainPunch', 0, 1, 'A drenagem aumenta em 20 pontos percentuais.'],
  ['drainPunch', 1, 1, 'A drenagem aumenta em 10 pontos percentuais.'],
])
  pathsByMove[key][fork][index][2] += ' ' + bonus;
