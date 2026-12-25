// As MT dos chefes chegam ao nível 8 e têm duas escolhas de especialização.
Object.assign(castCues, {
  rockSlide: ['rockSlide', 300],
  yawn: ['echo', 250],
  iceBeam: ['iceBeam', 200],
  discharge: ['discharge', 200],
  heatWave: ['heatWave', 250],
  thunderFang: ['electroBall', 180],
  lavaPlume: ['eruption', 250],
  auroraBeam: ['sheerCold', 300],
  meteorBeam: ['charge', 250],
  icyWind: ['windCut', 170],
  ironHead: ['hammer', 220],
  psystrike: ['psystrike', 200],
});
Object.assign(extraIcons, {
  tmBoulder: [
    '    aaaa',
    '  aadddda',
    ' addeedcca',
    ' accddcccca',
    'abcccccbbba',
    'abbcccbccba',
    ' abbbcccbba',
    '  aabbabaa',
    '    aaaa',
  ],
  tmFang: [
    'aa      aa',
    'aca    aca',
    'acda  adca',
    'adedaaedda',
    ' accddcca',
    '  aaaaaa',
    '  aaaaaa',
    ' accddcca',
    'adedaaedda',
    'acda  adca',
    'aca    aca',
    'aa      aa',
  ],
  tmIce: [
    '     a',
    '    ada',
    '  a acea a',
    '  acceeca',
    '   addda',
    'aadcececdaa',
    '   addda',
    '  aceecca',
    '  a aeca a',
    '    ada',
    '     a',
  ],
  tmBolt: [
    '      aaa',
    '     adea',
    '    adea',
    '   adea',
    '  adeaaaaa',
    ' adeeeeda',
    'aaadeeda',
    '  adeca',
    ' adeca',
    ' adca',
    'aca',
    'aa',
  ],
  tmLava: [
    '        ac',
    '  bc  acdca',
    ' acda bdea  b',
    '  aa  ceca acd',
    '    aceddca a',
    '   abedbdcba',
    '  abcdcacdcba',
    ' abecbaaaaecba',
    'abecbaaddeaecba',
    'acbadeedceabbca',
    'aabddcdddddcbba',
    ' aabbbbbbbbbaa',
    '    aaaaaaaa',
  ],
  tmYawn: [
    '          aaa',
    '       a adeda',
    '      ada acca',
    '   aaa a   aa',
    ' aaddda',
    ' adedcca',
    'aecbbcca',
    'adcddcca',
    'acbbbbba',
    ' abccba',
    '  aaaa',
  ],
  tmComet: [
    '          aaa',
    '      a  ada',
    '    aba adda',
    '   abdaadea aa',
    '  abdcedccaaea',
    ' aadddcddccca',
    ' addeedcccca',
    'adbccddcba',
    'abcdbcbba',
    'abbcbcbba',
    ' abbbbba',
    '  aaaaa',
  ],
  tmAurora: [
    '    aa     da',
    '   adca   ada',
    '  addeca adea',
    ' adceccaadeda',
    'adcadccdeeda',
    'aca adcecca',
    'a  adeccaa   a',
    '  adccaacaa da',
    '  adca  cccda',
    ' adca    aaa',
    ' aca',
    ' aa',
  ],
  tmWind: [
    '        aaa',
    '       acdda',
    '  a  accaada',
    '  adccaaada',
    '  aaddddaa   a',
    '    aaa    ada',
    ' aadddeededda',
    'adcccccdddaa',
    'aaadccaaaa',
    '   aacdda',
    '     aacdca',
    '     adda',
    '     aaa',
  ],
  tmPsy: [
    '  aaaa',
    ' adccca   aa',
    'acdaaaaccede',
    'ada adeadecda',
    'acaaceedaa ca',
    ' aaabdcdbaa ca',
    '  aabbcbaa ca',
    '    aaaa  aca',
    '  accaaaaada',
    ' adedcccca',
    '  aaaaaaa',
  ],
  tmShield: [
    '    aa',
    '  aadeedaa',
    'adeedceeda',
    'adccecccda',
    'acccecccca',
    'acccecccca',
    ' abbecbba',
    ' abbecbba',
    '  abccba',
    '   abba',
    '    aa',
  ],
});

// Um mesmo bônus é renovado, nunca somado duas vezes. O esquecimento
// interrompe os temporizadores, portanto também retira o bônus de imediato.
function clearMachineBuff(key) {
  if (key === 'meteorBeam' && p.meteorCharge) {
    p.power -= p.meteorCharge.power;
    p.pace -= 4;
    p.meteorCharge = null;
  }
  if (key === 'ironHead' && p.ironGuard) {
    p.armor -= 2;
    p.ironGuard = null;
  }
}

extraMove(
  {
    key: 'rockSlide',
    name: 'Rock Slide',
    type: 'ROCK',
    icon: 'tmBoulder',
    text: 'Uma fileira de rochas cai na direção do inimigo mais próximo. Cada impacto empurra os alvos.',
    paths: 'burst echo trail arc',
    stats: {
      damage: [16, [3, 5], [4, 3, -3], [6, 6], [7, 0, 4], [8, 5]],
      cooldown: [1.7, [5, -0.3]],
      amount: [4, [2, 1], [4, 0, 2], [8, 2]],
      area: [1, [7, 0.25, 0]],
      knockback: 50,
    },
  },
  ({ key, k, a, amount, size, hit }) => {
    for (let i = 0; i < amount; i++) {
      const dest = offsetAt(p, a, (26 + 19 * i) * size * unitScale);
      const spot = offsetAt(dest, a + Math.PI / 2, (runRandom() - 0.5) * 12 * unitScale);
      const delay = 0.34 + i * 0.07;
      earlyField(key, k, 'tmBoulder', spot, 11 * unitScale * size, 0.06, (e, z) => hit(e, 1, false, z), {
        delay,
        fall: 0.34,
      });
      later(delay, () => burst(spot.x, spot.y, k, 20, 7));
    }
  },
);

extraMove(
  {
    key: 'yawn',
    name: 'Yawn',
    type: 'NORMAL',
    icon: 'tmYawn',
    text: 'Bolhas estouram onde há mais inimigos e fazem o grupo dormir. Causam o dobro de dano em quem já dorme.',
    paths: 'echo burst arc trail',
    stats: {
      damage: [12, [3, 4], [4, 1, 2], [6, 5], [7, 4, 0], [8, 4]],
      cooldown: [3.4, [5, -0.4]],
      amount: [1, [7, 0, 1], [8, 1]],
      area: [1, [2, 0.15], [4, 0, 0.2], [7, 0, 0.1]],
      knockback: 10,
      status: 'sleep',
      chance: 1,
      time: 2.4,
      power: 0,
    },
  },
  ({ key, k, amount, size, hit }) => {
    const start = { x: p.x, y: p.y - 14 * unitScale };
    const spots = fusionGroups(Math.hypot(W, H) / (2 * unitScale), 24 * size, amount);
    for (const [i, o] of spots.entries()) {
      const delay = 0.9 + i * 0.15;
      earlyField(
        key,
        k,
        'orb',
        o,
        24 * unitScale * size,
        0.06,
        (e, z) => hit(e, e.sleepUntil > clock ? 2 : 1, false, z),
        { delay, bubble: start },
      );
      later(delay, () => burst(o.x, o.y, 5, 24 * size, 6));
    }
  },
);

extraMove(
  {
    key: 'iceBeam',
    name: 'Ice Beam',
    type: 'ICE',
    icon: 'tmIce',
    text: 'Um raio atravessa os alvos à frente e pode congelá-los. O próximo acerto quebra o gelo e causa 1,5× de dano.',
    paths: 'trail echo arc burst',
    stats: {
      damage: [16, [2, 5], [4, -3, 0], [6, 6], [7, 4, 0], [8, 4]],
      cooldown: [1.8, [5, -0.2]],
      amount: [1, [4, 1, 0], [8, 1]],
      area: [1, [4, 0, 0.2]],
      duration: 0.45,
      knockback: 30,
      status: 'freeze',
      chance: 0.2,
      time: 1.2,
      power: 0,
      statusChance: [0, [3, 0.1], [7, 0, 0.15]],
    },
  },
  ({ key, k, a, amount, size, duration, hit }) => {
    for (let i = 0; i < amount; i++) {
      const dir = a + 0.42 * (i - (amount - 1) / 2);
      earlyBeam(
        key,
        k,
        'tmIce',
        p,
        dir,
        150 * unitScale * size,
        6 * unitScale * size,
        duration,
        (e, z) => hit(e, 1, false, z),
        { follow: true },
      );
    }
  },
);

extraMove(
  {
    key: 'discharge',
    name: 'Discharge',
    type: 'ELECTRIC',
    icon: 'tmBolt',
    text: 'Uma descarga se expande ao seu redor. Caminhe entre os pulsos para ampliar o raio e o dano. Pode paralisar.',
    paths: 'arc burst echo trail',
    stats: {
      damage: [18, [2, 6], [4, 0, 4], [6, 7], [7, 0, 5], [8, 8]],
      cooldown: [1.35, [5, -0.15]],
      area: [1, [3, 0.15], [7, 0.15, 0], [8, 0.15]],
      knockback: 70,
      status: 'paralysis',
      chance: 0.2,
      time: 1,
      power: 0,
      statusChance: [0, [4, 0.15, 0], [7, 0, 0.1]],
    },
  },
  ({ key, k, size, hit, echo }) => {
    if (!echo) {
      p.lastDischarge = clamp((p.dischargeWalk || 0) / (220 * unitScale), 0, 1);
      p.dischargeWalk = 0;
    }
    const charge = p.lastDischarge || 0;
    const reach = (30 + 32 * charge) * unitScale * size;
    earlyField(key, k, null, p, 6 * unitScale, 0.18, (e, z) => hit(e, 0.7 + 0.8 * charge, false, z), {
      ring: true,
      lightning: true,
      motion(z, t) {
        z.x = p.x;
        z.y = p.y - 6 * unitScale;
        z.r = 6 * unitScale + (reach - 6 * unitScale) * Math.min(1, t / 0.16);
      },
    });
  },
);

extraMove(
  {
    key: 'heatWave',
    name: 'Heat Wave',
    type: 'FIRE',
    icon: 'flame',
    text: 'Lança uma frente de calor em arco. A onda se alarga e pode queimar inimigos pelo caminho.',
    paths: 'split rear burst echo',
    stats: {
      damage: [13, [2, 4], [4, -2, 2], [6, 5], [7, 0, 3], [8, 5]],
      cooldown: [2.2, [5, -0.25]],
      amount: [1, [8, 1]],
      speed: 130,
      knockback: 60,
      status: 'burn',
      chance: 0.4,
      time: 2.5,
      power: 0.35,
      statusChance: [0, [3, 0.1]],
      statusDamage: [0, [7, 0.3, 0]],
    },
  },
  ({ a, amount, fire, size }) => {
    multiple(amount, 0.22, () => {
      // As nove fatias pertencem à mesma onda, com um acerto por alvo em cada direção.
      const front = new Set(),
        rear = new Set();
      for (let i = -4; i <= 4; i++) {
        const dir = a + (i * 1.25) / 8;
        movingShot(fire, [dir, 1, 0, Infinity, 6 * unitScale], (b) => {
          b.hit = Math.cos(b.angle - dir) > 0 ? front : rear;
          Object.assign(b, offsetAt(p, b.angle, 14 * unitScale));
          b.len = 1.1;
          b.growth = 12 * unitScale * size;
          b.drawMachine = drawHeatWave;
          // Uma única crista cobre as nove áreas de colisão.
          if (i === 0) b.crest = movePoint(p);
        });
      }
    });
  },
);

extraMove(
  {
    key: 'thunderFang',
    name: 'Thunder Fang',
    type: 'ELECTRIC',
    icon: 'tmFang',
    text: 'Morde alvos próximos e pode paralisá-los. Contra inimigos já paralisados, a mordida causa 60% mais dano.',
    paths: 'arc burst echo trail',
    tags: ['bite'],
    reach: 120 * unitScale,
    stats: {
      damage: [16, [2, 4], [4, 0, 5], [6, 5], [7, 0, 6], [8, 4]],
      cooldown: [0.9, [5, -0.1]],
      amount: [1, [3, 1], [7, 1, 0], [8, 1]],
      area: [1, [7, 0, 0.2]],
      knockback: 60,
      status: 'paralysis',
      chance: 0.25,
      time: 1.2,
      power: 0,
      statusChance: [0, [4, 0.15, 0]],
    },
  },
  ({ key, k, amount, hit, size }) => {
    for (const [i, e] of earlyTargets(amount, 120 * unitScale).entries()) {
      const spot = movePoint(e);
      earlyField(
        key,
        k,
        'tmFang',
        spot,
        12 * size * unitScale,
        0.045,
        (foe, z) => hit(foe, foe.paralyzedUntil > clock ? 1.6 : 1, false, z),
        {
          delay: 0.1 + i * 0.08,
          fang: true,
        },
      );
    }
  },
);

extraMove(
  {
    key: 'lavaPlume',
    name: 'Lava Plume',
    type: 'FIRE',
    icon: 'tmLava',
    text: 'Erupções ao redor do parceiro deixam poças de lava. Quem pisa nelas sofre dano a cada meio segundo.',
    paths: 'trail burst echo arc',
    stats: {
      damage: [14, [3, 4], [4, 0, 3], [6, 5], [8, 4]],
      cooldown: [2.6, [5, -0.3]],
      amount: [4, [2, 1], [8, 2]],
      area: [1, [7, 0.25, 0]],
      duration: [2.4, [4, 1.2, 0], [7, 0, 0.8]],
      knockback: 70,
      status: 'burn',
      chance: 0.35,
      time: 2.5,
      power: 0.35,
      statusDamage: [0, [7, 0, 0.3]],
    },
  },
  ({ key, k, amount, size, duration, hit }) => {
    const offset = runRandom() * TAU;
    for (let i = 0; i < amount; i++) {
      const dir = offset + (i * TAU) / amount;
      const o = offsetAt(p, dir, (40 + 24 * runRandom()) * unitScale * size);
      o.y = p.y + (o.y - p.y) * 0.8;
      const delay = 0.12 + i * 0.06;
      earlyField(key, k, 'tmLava', o, 13 * unitScale * size, 0.08, (e, z) => hit(e, 1, false, z), {
        delay,
        angle: 0,
      });
      later(delay, () => burst(o.x, o.y, 1, 25 * size, 8));
      earlyField(
        key,
        k,
        null,
        o,
        11 * unitScale * size,
        Math.max(0.05, duration - 0.22),
        (e, z) => hit(e, 0.35, false, z, false, { knockback: 0 }),
        { delay: delay + 0.1, interval: 0.5, lava: true },
      );
    }
  },
);

extraMove(
  {
    key: 'auroraBeam',
    name: 'Aurora Beam',
    type: 'ICE',
    icon: 'tmAurora',
    text: 'Uma faixa de luz varre o campo e pode reduzir em 30% o dano que os alvos causam por 3 segundos.',
    paths: 'burst echo arc twin',
    stats: {
      damage: [15, [2, 4], [6, 5], [7, 4, 0], [8, 6]],
      cooldown: [2, [5, -0.25]],
      amount: [1, [4, 1, 0]],
      area: [1, [4, 0, 0.2], [7, 0, 0.15], [8, 0.15]],
      duration: [0.45, [7, 0, 0.2]],
      knockback: 40,
      status: 'weaken',
      chance: 0.5,
      time: 3,
      power: 0.3,
      statusChance: [0, [3, 0.15]],
    },
  },
  ({ key, k, a, amount, hit, size, duration }) => {
    const sweep = (heading, spin, length) => {
      earlyBeam(
        key,
        k,
        'beam',
        p,
        heading,
        length * unitScale * size,
        6 * unitScale * size,
        duration,
        (e, z) => hit(e, 1, false, z),
        {
          spin: spin / duration,
          follow: true,
        },
      );
      p.moveFields.at(-1).aurora = true;
    };
    for (let i = 0; i < amount; i++) {
      const center = a + (TAU * i) / amount;
      sweep(center - 0.75, 1.5, 118);
      if (hasPath(key, 'twin')) sweep(center + Math.PI + 0.6, -1.2, 118 * 1.65);
    }
  },
);

// A órbita antes de disparar é puramente visual. Ao esquecer o golpe, a
// mesma remoção da ação pendente também remove o desenho de preparação.
function chargeMachineOrb(delay, origin, rise, launch) {
  later(delay, launch);
  delayed.at(-1).machineOrb = { origin, rise };
}

extraMove(
  {
    key: 'meteorBeam',
    name: 'Meteor Beam',
    type: 'ROCK',
    icon: 'tmComet',
    text: 'Carrega meteoros que perseguem inimigos. A carga aumenta seu dano e sua velocidade por 4 segundos.',
    paths: 'split bounce burst trail',
    stats: {
      damage: [12, [3, 4], [4, 3, 0], [6, 5], [7, 0, 4]],
      cooldown: [1.8, [5, -0.2]],
      amount: [3, [2, 1], [4, 0, 1], [7, 1, 0], [8, 2]],
      speed: 170,
      pierce: 1,
      knockback: 50,
    },
  },
  ({ key, amount, fire, rank }) => {
    const phase = runRandom() * TAU;
    for (let i = 0; i < amount; i++) {
      const dir = phase + (i * TAU) / amount;
      const from = {
        x: p.x + 18 * unitScale * Math.cos(dir),
        y: p.y + unitScale * (12 * Math.sin(dir) - 14),
      };
      chargeMachineOrb(0.3 + 0.05 * i, from, true, () => {
        const foe = nearest(from);
        const b = fire(foe ? angle(from, foe) : -Math.PI / 2, 1, 0, 1, 5 * unitScale, null, from);
        Object.assign(b, from, { turnRate: 6, len: 2.4, pathKey: key, seeking: true, target: foe });
      });
    }
    clearMachineBuff(key);
    const charge = (p.meteorCharge = { power: 0.06 + 0.01 * (rank - 1) });
    p.power += charge.power;
    p.pace += 4;
    later(4 * durationScale(), () => {
      if (p.meteorCharge === charge) clearMachineBuff(key);
    });
  },
);

extraMove(
  {
    key: 'icyWind',
    name: 'Icy Wind',
    type: 'ICE',
    icon: 'tmWind',
    text: 'Sopra na direção da caminhada. Os cristais empurram os alvos e reduzem sua velocidade em 45%.',
    paths: 'rear split burst echo',
    stats: {
      damage: [7, [3, 3], [4, 2, 0], [6, 3], [7, 2, 0], [8, 3]],
      cooldown: [2.2, [5, -0.25]],
      amount: [5, [2, 1], [7, 0, 2], [8, 2]],
      speed: [170, [4, 0, -20]],
      area: [1, [4, 0, 0.3]],
      knockback: 90,
      status: 'slow',
      chance: 1,
      time: 1.6,
      power: 0.45,
    },
  },
  ({ amount, fire }) => {
    const facing = p.angle;
    for (let i = 0; i < amount; i++) {
      const side = i - (amount - 1) * 0.5;
      const scale = 0.9 + 0.2 * runRandom();
      later(0.03 * Math.abs(side), () => {
        movingShot(fire, [facing + side * 0.2, 1, 0, Infinity, 9 * unitScale], (b) => {
          b.drawMachine = drawIcyWind;
          b.drag = 1.6;
          b.vx *= scale;
          b.vy *= scale;
          b.len = 0.9;
        });
      });
    }
  },
);

extraMove(
  {
    key: 'ironHead',
    name: 'Iron Head',
    type: 'STEEL',
    icon: 'tmShield',
    text: 'Ganha 2 de defesa e causa dano por contato. Bloqueia um acerto e revida com estilhaços de aço.',
    paths: 'burst echo arc trail',
    stats: {
      damage: [26, [2, 6], [4, 0, -4], [5, 8], [7, 8, 0], [8, 10]],
      cooldown: [4.5, [4, 0, -0.8], [8, -0.5]],
      amount: [8, [4, 4, 0], [7, 0, 2]],
      speed: 210,
      duration: [1.5, [3, 0.2], [6, 0.2]],
      area: [1, [7, 0.2, 0]],
      knockback: 150,
      status: 'sleep',
      chance: 0.3,
      time: 0.5,
      power: 0,
      statusChance: [0, [7, 0, 0.25]],
    },
  },
  ({ key, k, hit, size, duration, amount, stats, fire }) => {
    earlyField(key, k, null, p, 17 * size * unitScale, duration, (e, z) => hit(e, 0.4, false, z), {
      interval: 0.5,
      ring: true,
      motion(z) {
        z.x = p.x;
        z.y = p.y - 6 * unitScale;
      },
    });
    const span = Math.min(duration, 0.6 * stats.cooldown);
    clearMachineBuff(key);
    p.armor = (p.armor || 0) + 2;
    const guard = (p.ironGuard = {
      until: clock + span,
      spent: false,
      block() {
        if (guard.spent) return false;
        guard.spent = true;
        p.inv = Math.max(p.inv || 0, 0.25);
        const phase = runRandom() * TAU;
        for (let i = 0; i < amount; i++) {
          const b = fire(phase + (i * TAU) / amount, 1, 0, 2, 4 * unitScale);
          b.len = 0.9;
          b.icon = 'beam';
          b.impact = (e) => hit(e, 1, false, b, true, { status: false, knockback: stats.knockback * 0.5 });
        }
        burst(p.x, p.y - 10, 5, 35, 15);
        sfx('hammer', 180);
        return true;
      },
    });
    later(span, () => {
      if (p.ironGuard === guard) clearMachineBuff(key);
    });
  },
);

extraMove(
  {
    key: 'psystrike',
    name: 'Psystrike',
    type: 'PSYCHIC',
    icon: 'tmPsy',
    text: 'Orbes psíquicos se formam ao seu redor e disparam em alvos distintos. Atravessam inimigos e escudos.',
    paths: 'boomerang guide rear split',
    stats: {
      damage: [18, [3, 5], [4, 3, -3], [6, 6], [7, 0, 5], [8, 5]],
      cooldown: [1.5, [5, -0.2]],
      amount: [2, [2, 1], [4, 0, 1], [7, 1, 0], [8, 1]],
      speed: 280,
      knockback: 70,
    },
  },
  ({ amount, fire }) => {
    const targets = earlyTargets(amount, 260 * unitScale);
    for (let i = 0; i < amount; i++) {
      const dir = clock * 2 + (i * TAU) / amount;
      const from = {
        x: p.x + 16 * unitScale * Math.cos(dir),
        y: p.y + unitScale * (9.6 * Math.sin(dir) - 10),
      };
      const foe = targets[i % Math.max(1, targets.length)];
      const heading = foe ? angle(from, foe) : p.angle + (i - (amount - 1) / 2) * 0.3;
      chargeMachineOrb(0.3 + i * 0.05, from, false, () => {
        movingShot(fire, [heading, 1, 0, Infinity, 6 * unitScale, null, from], (b) => {
          Object.assign(b, from, { len: 1.2 });
          const hit = b.impact;
          b.impact = (e) => throughWard(e, () => hit(e));
        });
      });
    }
  },
);

function drawHeatWave(g, b) {
  if (!b.crest) return;
  const reach = dist(b, b.crest),
    halfArc = 0.63;
  g.save();
  g.translate(b.crest.x, b.crest.y);
  g.rotate(b.angle);
  g.globalAlpha = clamp((b.len - b.age) * 5, 0, 1);
  g.lineCap = 'round';
  for (const [color, width, offset] of [
    ['#b3222266', 2, -0.06],
    ['#ed4814', 1.15, -0.02],
    ['#ff9d18', 0.72, 0.15],
    ['#fff589', 0.26, 0.3],
  ]) {
    g.beginPath();
    g.arc(0, 0, reach + offset * b.r, -halfArc, halfArc);
    g.lineWidth = b.r * width;
    g.strokeStyle = color;
    g.stroke();
  }
  const n = Math.ceil(reach / 11);
  for (let i = 0; i <= n; i++) {
    const a = ((2 * i) / n - 1) * halfArc;
    const d = reach - b.r * (0.45 + 0.24 * Math.sin(i * 7 + clock * 18));
    const c = Math.cos(a),
      s = Math.sin(a);
    stamp(g, 'flame', 1, d * c, d * s, 1.4 * b.r, a - Math.PI / 2);
    const edge = reach + b.r * (0.25 + 0.48 * Math.sin(i * 3 + clock * 22));
    rect(g, edge * c, edge * s, 3, 3, '#fffac6');
  }
  g.restore();
}

function drawIcyWind(g, b) {
  g.save();
  g.translate(b.x, b.y);
  g.rotate(b.angle);
  g.globalAlpha = clamp((b.len - b.age) * 5, 0, 1);
  const trail = Math.min(b.age * 280, 2.6 * b.r);
  g.lineCap = 'round';
  for (const [color, width] of [
    ['#308fd6a6', 6],
    ['#c6f8ff', 2],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(-trail, -0.32 * b.r);
    g.quadraticCurveTo(-0.45 * trail, 0.16 * b.r, 0, -0.25 * b.r);
    g.arc(0, -0.55 * b.r, 0.3 * b.r, Math.PI / 2, -Math.PI, true);
    g.stroke();
    g.beginPath();
    g.moveTo(-0.74 * trail, 0.24 * b.r);
    g.lineTo(0.3 * b.r, 0.24 * b.r);
    g.stroke();
  }
  stamp(g, 'tmIce', 2, 0.17 * b.r, 0.33 * b.r, 0.92 * b.r, clock * 4);
  g.restore();
}

// Preparos, brilho da aurora e armadura usam o relógio do combate.
// Desenhar um quadro não altera o sorteio nem as colisões.
const machineRainbow = ['#ff7894', '#ffb759', '#fff295', '#7afbb0', '#81d7ff', '#cfa2ff'];
function paintMachineFx(g) {
  if (p.ironGuard?.until > clock && !p.ironGuard.spent)
    stamp(g, 'tmShield', 5, p.x, p.y - 48, 21 + Math.sin(clock * 11));
  for (const task of delayed) {
    const orb = task.machineOrb;
    if (!orb) continue;
    const t = 1 - (task.at - clock) / 0.3;
    if (t < 0) continue;
    const { x, y } = orb.origin;
    const k = orb.rise ? 6 : 3;
    const height = y + (orb.rise ? (1 - t) * 10 * unitScale : 0);
    glow(g, x, height, 18 + 18 * t, k, 0.7);
    stamp(g, orb.rise ? 'tmComet' : 'tmPsy', k, x, height, 8 + 15 * t, t * 4);
  }
  if (!p.moveFields?.length) return;
  for (const z of p.moveFields) {
    const wait = z.born - clock;
    if (wait > 0) {
      if (z.fall && wait <= z.fall) {
        const t = wait / z.fall;
        oval(g, z.x, z.y, z.r * (1 - 0.7 * t), z.r * 0.35, '#2625396f');
        stamp(g, 'tmBoulder', 6, z.x, z.y - 136 * t * (2 - t), z.r * (2 - 0.5 * t), t * 4);
      }
      if (z.bubble && wait <= 0.9) {
        const t = 1 - wait / 0.9;
        const x = z.bubble.x + (z.x - z.bubble.x) * t;
        const y = z.bubble.y + (z.y - z.bubble.y) * t - 48 * Math.sin(t * Math.PI);
        const r = z.r * (0.22 + 0.78 * t);
        disk(g, x, y, r, '#b3c6ff66');
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.strokeStyle = '#d9d9ff';
        g.lineWidth = 2;
        g.stroke();
        disk(g, x - r * 0.3, y - r * 0.5, r * 0.14, '#ffffff');
        stamp(g, 'star', 3, x + r * 0.25, y + r * 0.1, r * 0.6, t);
      }
      if (z.fang && wait <= 0.1) {
        for (const side of [-1, 1]) {
          const y = z.y + side * wait * 220;
          for (const offset of [-1, 1])
            stamp(g, 'beam', 6, z.x + offset * z.r * 0.4, y, z.r * 1.3, (side * Math.PI) / 2);
        }
      }
    } else if (z.lava) {
      const age = clock - z.born;
      const r = z.r * Math.min(1, (z.until - clock) * 4);
      if (r <= 0) continue;
      const { x, y } = z;
      oval(g, x, y + 2, r, r * 0.78, '#702439');
      oval(g, x, y, r * 0.94, r * 0.74, '#ef4320');
      oval(g, x, y, r * 0.8, r * 0.6, '#ff9122');
      for (let i = 0; i < 6; i++) {
        const a = (TAU * i) / 6;
        const h = (age * 2 + i * 0.37) % 1;
        const dx = x + 0.57 * r * Math.cos(a);
        const dy = y + 0.38 * r * Math.sin(a);
        oval(g, dx, dy, r * 0.28, r * 0.15, h > 0.65 ? '#ffe24b' : '#f45c16');
        if (h > 0.65) disk(g, dx, dy - r * 2 * (h - 0.65), r * (1 - h) * 0.46, '#fff7ab');
      }
      if (age < 0.32) stamp(g, 'tmLava', 1, x, y - r * (1 - age / 0.32), 2 * r * (1 - age / 0.32));
    } else if (z.lightning) {
      g.save();
      g.translate(z.x, z.y);
      g.lineWidth = 2;
      for (let arm = 0; arm < 8; arm++) {
        g.rotate(TAU / 8);
        g.strokeStyle = arm % 2 ? '#ffcc33' : '#ffffe0';
        g.beginPath();
        g.moveTo(0, 0);
        for (let j = 1; j <= 5; j++) g.lineTo((z.r * j) / 5, Math.sin(arm + j * 3 + clock * 40) * z.r * 0.11);
        g.stroke();
      }
      g.restore();
    } else if (z.aurora) {
      g.save();
      g.translate(z.x, z.y);
      g.rotate(z.angle);
      g.globalAlpha = 0.8;
      for (let i = 0; i < machineRainbow.length; i++)
        rect(g, 0, ((i - 3) * z.r) / 3, z.span, 1 + z.r / 3, machineRainbow[i]);
      stamp(g, 'tmIce', 2, z.span, 0, z.r * 2, clock * 5);
      g.restore();
    }
  }
}

const bossMachines = {
  95: 'rockSlide',
  143: 'yawn',
  144: 'iceBeam',
  145: 'discharge',
  146: 'heatWave',
  243: 'thunderFang',
  244: 'lavaPlume',
  245: 'auroraBeam',
  377: 'meteorBeam',
  378: 'icyWind',
  379: 'ironHead',
  150: 'psystrike',
};
for (const [id, key] of Object.entries(bossMachines)) extraMoves[key].boss = Number(id);
