catalogMove(
  'regional',
  'metalClaw',
  'Metal Claw',
  'STEEL',
  'slash',
  9,
  0.9,
  'Afia as garras a cada ataque bem-sucedido. Bônus de 8% por acerto, até seis vezes. Perde a sequência ao sofrer dano.',
  (c) => {
    const stacks = p.metalClawHits || 0;
    let landed = false;
    c.cut(c.a, 94, 0.89, 1 + 0.08 * stacks, () => {
      landed = true;
    });
    if (landed && !c.echo) p.metalClawHits = Math.min(6, stacks + 1);
    effect('cut', p, c.k, 56 * c.size, 0.22, c.a + 0.26, 10);
  },
  { reach: (s) => 92 * s.area, stats: { knockback: 30 } },
);

catalogMove(
  'regional',
  'shellSideArm',
  'Shell Side Arm',
  'POISON',
  'orb',
  13,
  1.5,
  'De perto, bate com a concha e causa 35% mais dano. De longe, cospe veneno que para no primeiro alvo.',
  (c) => {
    if (dist(p, c.target) <= 88 * c.size) {
      c.cut(c.a, 99, 0.91, 1.35);
      effect('ring', c.target, 2, 31 * c.size, 0.27);
    } else c.fire(c.a, 1, 380, 1, 10);
  },
  {
    reach: 370,
    paths: 'cruel hunter arc burst',
    stats: { knockback: 60, status: 'poison', chance: 0.42, time: 3, power: 0.3 },
  },
);

catalogMove(
  'regional',
  'obstruct',
  'Obstruct',
  'DARK',
  'guard',
  18,
  4.6,
  'Cruza os braços e reduz o dano recebido. O X cresce para fora e deixa uma marca que aumenta em 20% o dano recebido pelo alvo.',
  (c) => {
    p.obstructUntil = clock + Math.min(c.duration, c.stats.cooldown * 0.6);
    for (const dir of [-0.76, 0.76]) {
      const span = 95 * c.size;
      effect('beam', offsetAt(p, dir, -span), c.k, span * 2, 0.42, dir, 14);
    }
    earlyRing(c.key, c.k, 13, 95 * c.size, 0.33, (e) => c.hit(e));
  },
  {
    reach: (s) => 92 * s.area,
    paths: 'arc hunter burst drain',
    stats: { duration: 1.8, status: 'mark', time: 4, power: 0.2, chance: 1, knockback: 128 },
  },
);

catalogMove(
  'regional',
  'meteorAssault',
  'Meteor Assault',
  'FIGHTING',
  'dash',
  28,
  2.7,
  'Uma estocada longa atravessa o grupo e termina com um golpe de lança. Após a investida você fica mais lento por meio segundo.',
  (c) => {
    const range = Math.min(236, dist(p, c.target) + 45);
    effect('beam', p, c.k, range, 0.3, c.a, 13);
    moveLunge(c.a, range, {
      time: 0.26,
      inv: 0.3,
      radius: 22 * c.size,
      hit(e) {
        c.hit(e);
      },
      done() {
        p.lanceUntil = clock + 0.5;
        c.cut(c.a, 88, 0.63, 0.6);
      },
    });
  },
  { reach: 300, stats: { knockback: 120 } },
);

catalogMove(
  'regional',
  'chloroblast',
  'Chloroblast',
  'GRASS',
  'star',
  30,
  3,
  'Explode uma esfera de clorofila na multidão. Um acerto custa 5% dos PV máximos sem consumir o último ponto.',
  (c) => {
    const site = denseTarget(nearby(24), 88 * c.size) || c.target;
    catalogLob(c, site, 0.38, 'dex_star', 46, (at) => {
      let landed = false;
      c.circle(at, 88, 1, 'ring', () => {
        landed = true;
      });
      if (landed && !c.echo && p.hp > 1) {
        const loss = Math.min(p.hp - 1, Math.ceil(p.max * 0.05));
        p.hp -= loss;
        popNumber(p, 'hurt', loss, '#ff8e96', '−');
      }
      for (let i = 0; i < 9; i++) effect('cut', at, i % 2 ? 0 : 6, 69 * c.size, 0.35, (i * TAU) / 9, 9);
    });
  },
  { reach: 420, paths: 'trail hunter drain burst', stats: { knockback: 110 } },
);

catalogMove(
  'regional',
  'bitterMalice',
  'Bitter Malice',
  'GHOST',
  'storm',
  12,
  1.9,
  'Libera uma maldição que reduz o ataque e a velocidade. Alvos que já sofrem efeitos negativos recebem 40% a mais.',
  (c) => {
    const at = movePoint(c.target);
    effect('cut', at, c.k, 42 * c.size, 0.4, -c.a, 12);
    c.circle(
      at,
      60,
      (e) => (afflicted(e) || e.weaken?.until > clock ? 1.4 : 1),
      'ring',
      (e) => slowFoe(e, 1.6, 0.35),
    );
  },
  { reach: 300, stats: { knockback: 20, status: 'weaken', chance: 1, time: 3, power: 0.4 } },
);

catalogMove(
  'regional',
  'poisonSting',
  'Poison Sting',
  'POISON',
  'shot',
  6,
  1.6,
  'Lança espinhos em todas as direções. Ganha quatro espinhos após evoluir e causa 50% a mais contra alvos envenenados.',
  (c) => {
    const count = c.amount + (p.form > 0 ? 4 : 0);
    for (let i = 0; i < count; i++)
      movingShot(c.fire, [c.a + (i * TAU) / count, 1, 345, 1, 7], (b) => {
        b.len = 0.66;
        const impact = b.impact;
        b.impact = (e) => (e.poison?.until > clock ? c.hit(e, 1.5, false, b, true) : impact(e));
      });
  },
  {
    reach: 220,
    paths: 'cruel guide split burst',
    stats: { amount: [8, [6, 2]], knockback: 18, status: 'poison', chance: 0.55, time: 3, power: 0.28 },
  },
);

catalogMove(
  'regional',
  'toxic',
  'Toxic',
  'POISON',
  'field',
  5,
  2.6,
  'Deixa uma poça tóxica que pulsa a cada meio segundo. Ao atingir três cargas de veneno, o alvo contamina vizinhos uma vez por poça.',
  (c) => {
    const spread = new Set();
    catalogLob(c, c.target, 0.3, 'dex_orb', 48, (at) => {
      earlyField(
        c.key,
        c.k,
        'orb',
        at,
        53 * c.size,
        c.duration,
        (e, z) => {
          c.hit(e, 1, false, z);
          if (e.poison?.stacks >= 3 && e.poison.until > clock && !spread.has(e)) {
            spread.add(e);
            effect('ring', e, c.k, 78, 0.36);
            for (const other of nearby(5, e, 78)) if (other !== e) addDot(other, 0, 2.5, e.poison.power);
          }
        },
        {
          interval: 0.5,
          paint(g, z) {
            g.globalAlpha *= 0.53;
            stamp(g, 'orb', z.k, z.x, z.y, z.r * 2.2);
            for (let j = 0; j < 7; j++) {
              const q = offsetAt(z, 2.4 * j, z.r * (0.15 + 0.12 * j));
              stamp(g, 'dex_orb', z.k, q.x, q.y - ((j + clock * 12) % 10), 14);
            }
          },
        },
      );
    });
  },
  {
    reach: 335,
    paths: 'vortex cruel burst drain',
    stats: { duration: 3.4, knockback: 0, status: 'poison', chance: 1, time: 3.1, power: 0.38 },
  },
);

catalogMove(
  'regional',
  'ragingBull',
  'Raging Bull',
  'FIGHTING',
  'dash',
  22,
  2.2,
  'Atropela a horda e causa 30% a mais contra chefes. Parceiros de fogo podem queimar e os de água podem retardar.',
  (c) => {
    const tag = [11, 1, 2][starter % 3],
      color = paintType[tag];
    const len = Math.min(206, dist(p, c.target) + 50);
    effect('beam', p, color, len, 0.29, c.a, 17);
    moveLunge(c.a, len, {
      time: 0.24,
      inv: 0.3,
      radius: 26 * c.size,
      hit(e) {
        c.hit(e, e.big || e.legend ? 1.3 : 1, false, p, false, { tag, k: color });
        if (tag === 1 && runRandom() < 0.5) addDot(e, 1, 3, c.stats.damage * 0.175);
        if (tag === 2 && runRandom() < 0.6) slowFoe(e, 1.5, 0.4);
      },
      done() {
        c.circle(p, 70, 0.5);
      },
    });
  },
  { reach: 260, stats: { knockback: 150 } },
);

extraMoves.dex_metalClaw.onForget = () => {
  p.metalClawHits = 0;
};
extraMoves.dex_obstruct.onForget = () => {
  p.obstructUntil = 0;
};
extraMoves.dex_meteorAssault.onForget = () => {
  p.lanceUntil = 0;
};
