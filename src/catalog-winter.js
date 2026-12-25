// Os efeitos de inverno já funcionam fora da neve e ganham interações com alvos gelados.
catalogMove(
  'winter',
  'uproar',
  'Uproar',
  'NORMAL',
  'wave',
  8,
  1.8,
  'Emite ondas sonoras sucessivas. A primeira acorda os alvos e causa o dobro de dano em quem estava dormindo.',
  (c) =>
    multiple(c.amount, 0.22, (index) => {
      earlyRing(c.key, c.k, 8, 100 * c.size, 0.31, (e) => {
        const asleep = index === 0 && e.sleepUntil > clock;
        c.hit(e, asleep ? 2 : 1, asleep);
      });
    }),
  { reach: (s) => 94 * s.area, tags: ['sound'], stats: { amount: [2, [5, 1]], knockback: 30 } },
);

catalogMove(
  'winter',
  'hail',
  'Hail',
  'ICE',
  'storm',
  9,
  1.7,
  'Faz granizo cair sobre inimigos próximos. Cada pedra deixa lascas de gelo no ponto de impacto.',
  (c) => {
    const foes = nearby(c.amount, p, 424);
    if (!foes.length) return;
    multiple(c.amount, 0.077, (i) => {
      const spot = movePoint(foes[i % foes.length]);
      earlyField(c.key, c.k, 'dex_star', spot, 0, 0.36, () => {}, {
        checked: true,
        next: Infinity,
        paint(g, z) {
          const delta = z.until - clock;
          stamp(g, 'ring', z.k, z.x, z.y, 39 * c.size);
          stamp(g, 'dex_star', z.k, z.x - delta * 80, z.y - delta * 460, 26 * c.size, delta * 11);
        },
      });
      later(0.36, () => {
        c.circle(spot, 34);
        burst(spot.x, spot.y, 2, 27, 8);
        earlyField(c.key, c.k, 'dex_star', spot, 25 * c.size, 0.38, (e) => c.hit(e, 0.3), { pool: true });
      });
    });
  },
  { reach: 420, stats: { amount: [2, [3, 1], [6, 1]], status: 'slow', chance: 1, time: 1.4, power: 0.4 } },
);

catalogMove(
  'winter',
  'iceSpinner',
  'Ice Spinner',
  'ICE',
  'dash',
  13,
  2.4,
  'Gira em direção ao alvo acumulando neve. A cada quatro investidas, a bola explode ao tocar o primeiro inimigo.',
  (c) => {
    if (!c.echo) p.snowSpin = ((p.snowSpin || 0) % 4) + 1;
    const tier = p.snowSpin || 1;
    let full = tier === 4;
    earlyField(c.key, c.k, 'ring', p, 0, 0.28, () => {}, {
      next: Infinity,
      checked: true,
      paint(g, z) {
        const t = (clock - z.born) * 14,
          r = (19 + 5 * tier) * c.size;
        stamp(g, 'ring', 2, p.x, p.y, r * 2.5, t);
        for (let i = 0; i < tier + 2; i++) {
          const q = offsetAt(p, t + (TAU * i) / (tier + 2), r);
          stamp(g, 'dex_star', 2, q.x, q.y, 19, t);
        }
      },
    });
    moveLunge(c.a, Math.min(293, dist(p, c.target) + 40), {
      radius: (20 + tier * 5) * c.size,
      time: 0.2,
      hit(e) {
        c.hit(e, 1 + 0.15 * tier);
        if (full) {
          full = false;
          c.circle(e, 78, 1.3, 'ring', (foe) => freezeFoe(foe, 0.65));
        }
      },
    });
  },
  { reach: 300, stats: { knockback: 66 } },
);

catalogMove(
  'winter',
  'bodyPress',
  'Body Press',
  'FIGHTING',
  'wave',
  14,
  2.3,
  'Pula e golpeia o chão com o corpo. Cada ponto de defesa aumenta o dano em 8%.',
  (c) => {
    effect('mark', p, c.k, 70 * c.size, 0.2);
    later(0.2, () => {
      const armor = (p.armor || 0) + (p.vest || 0) + passiveStat('armor');
      burst(p.x, p.y, 6, 52, 14);
      earlyRing(c.key, c.k, 20, 86 * c.size, 0.18, (e) => c.hit(e, 1 + 0.08 * armor));
      shake = Math.max(shake, 2.8);
    });
  },
  { reach: (s) => 78 * s.area, stats: { knockback: 80 } },
);

extraIcons.winterGift = [
  '   aa aa',
  '  adcacda',
  '  aabcbaa',
  'aaaaaaaaaaa',
  'adcdcecddca',
  'adddcecddda',
  'aaaaaaaaaaa',
  ' accceccca',
  ' accceccba',
  ' abbcecbba',
  ' aaaaaaaaa',
];
catalogMove(
  'winter',
  'present',
  'Present',
  'NORMAL',
  'star',
  10,
  1.7,
  'Arremessa presentes explosivos de três tamanhos. Há 13% de chance de um presente curativo devolver 6% dos PV no lugar da explosão.',
  (c) => {
    const roll = runRandom();
    const healGift = roll >= 0.87 && p.hp < p.max;
    const [r, mul] = roll < 0.45 ? [34, 0.8] : roll < 0.75 ? [46, 1.3] : [66, 2.2];
    const at = healGift ? p : c.target;
    catalogLob(
      c,
      at,
      0.44,
      'winterGift',
      66,
      (pos) => {
        if (healGift) {
          heal(p.max * 0.06);
          effect('ring', p, 0, 46, 0.4);
        } else {
          burst(pos.x, pos.y, c.k, r * c.size, 12);
          c.circle(pos, r, mul);
        }
      },
      healGift ? 0 : 1,
      30,
    );
  },
  { reach: 355, stats: { knockback: 50 } },
);
techniques.dex_present.icon = 'winterGift';

catalogMove(
  'winter',
  'psyshieldBash',
  'Psyshield Bash',
  'PSYCHIC',
  'dash',
  13,
  1.7,
  'Avança protegido por uma barreira psíquica. Causa o dobro de dano contra alvos adormecidos.',
  (c) => {
    effect('beam', p, c.k, Math.min(275, dist(p, c.target)), 0.21, c.a, 23);
    moveLunge(c.a, Math.min(270, dist(p, c.target) + 26), {
      time: 0.21,
      inv: 0.44,
      radius: 22 * c.size,
      hit(e) {
        const asleep = e.sleepUntil > clock;
        c.hit(e, asleep ? 2 : 1, asleep);
        effect('ring', e, c.k, 28 * c.size, 0.22);
      },
    });
  },
  { reach: 275, stats: { knockback: 60 } },
);

catalogMove(
  'winter',
  'mirrorShot',
  'Mirror Shot',
  'STEEL',
  'shot',
  8,
  1.35,
  'Reflete um feixe prateado que atravessa até três alvos. A luz causa 50% a mais contra alvos com frio ou congelados.',
  (c) => {
    for (let i = 0; i < c.amount; i++)
      movingShot(c.fire, [shotAngle(c.a, i, c.amount, 0.18), 1, 490, 3, 9], (b) => {
        b.icon = 'dex_star';
        b.impact = (e) => {
          const chilled = e.frozen > clock || e.chill > clock;
          c.hit(e, chilled ? 1.5 : 1, chilled, b, true);
        };
      });
  },
  { stats: { amount: [1, [5, 1]], knockback: 16 } },
);

catalogMove(
  'winter',
  'headbutt',
  'Headbutt',
  'NORMAL',
  'strike',
  15,
  1.5,
  'Com a cabeça coberta de gelo, bate mais forte e empurra. Sem o bloco de gelo, dá duas cabeçadas rápidas. O bloco volta a cada três ataques.',
  (c) => {
    const block = !p.headBlock;
    if (!c.echo) p.headBlock = ((p.headBlock || 0) + 1) % 3;
    multiple(block ? 1 : 2, 0.14, () => {
      const t = closeTarget(c.target, 89 * c.size);
      if (!t) return;
      c.hit(t, block ? 1.5 : 0.66, block, p, false, { knockback: block ? 103 : 27 });
      effect('ring', t, block ? 2 : c.k, (block ? 36 : 21) * c.size, 0.2);
      if (block) burst(t.x, t.y, 2, 26, 7);
    });
  },
  { reach: (s) => 89 * s.area, stats: { knockback: 60 } },
);

catalogMove(
  'winter',
  'chillingWater',
  'Chilling Water',
  'WATER',
  'wave',
  8,
  1.7,
  'Dispara pulsos de água cada vez mais rápidos. O jato esfria os inimigos e o último pulso pode congelá-los.',
  (c) =>
    multiple(c.amount, 0.065, (i) => {
      const last = i === c.amount - 1;
      c.fire(c.a, 1, 420 + 65 * i, 1, 8 + i, (e) => {
        slowFoe(e, 1.35, 0.42);
        if (last && runRandom() < 0.35) freezeFoe(e, 0.75);
      });
    }),
  { paths: 'guide split burst arc', stats: { amount: [4, [6, 1]], knockback: 28 } },
);

catalogMove(
  'winter',
  'rockThrow',
  'Rock Throw',
  'ROCK',
  'storm',
  13,
  1.9,
  'Atira pedras em arco em alvos próximos. A pancada levanta poeira e empurra os vizinhos.',
  (c) => {
    const foes = nearby(c.amount, p, 410);
    if (!foes.length) return;
    multiple(c.amount, 0.15, (i) =>
      catalogLob(
        c,
        foes[i % foes.length],
        0.51,
        'coal',
        81,
        (at) => {
          burst(at.x, at.y, c.k, 33, 9);
          c.circle(at, 42);
        },
        6,
        34,
      ),
    );
  },
  { reach: 410, stats: { amount: [1, [3, 1], [8, 1]], knockback: 70 } },
);
extraMoves.dex_headbutt.onForget = () => {
  p.headBlock = 0;
};
extraMoves.dex_iceSpinner.onForget = () => {
  p.snowSpin = 0;
};
