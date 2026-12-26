// Arcos desenhados no mundo. A colisão acontece no ponto visto no instante do lançamento.
function catalogLob(c, point, time, icon, height, land, k = c.k, size = 24, origin = p, delay = 0) {
  const from = movePoint(origin),
    to = movePoint(point);
  earlyField(c.key, k, icon, to, 1, time, () => {}, {
    delay,
    checked: true,
    next: Infinity,
    paint(g, z) {
      const f = clamp((clock - z.born) / time, 0, 1);
      const x = from.x + (to.x - from.x) * f,
        y = from.y + (to.y - from.y) * f;
      const rise = height * 4 * f * (1 - f);
      g.globalAlpha *= 0.4;
      stamp(g, 'ring', k, x, y, size, 0);
      g.globalAlpha = 1;
      stamp(g, icon, k, x, y - rise, size * c.size, f * TAU);
    },
  });
  later(delay + time, () => land(to));
}

// Os alvos de lançamentos múltiplos são escolhidos antes da primeira queda.
// A distância mínima impede que uma única aglomeração receba todas as quedas.
function specialCrowd(count, spacing, reach) {
  let list = earlyTargets(Infinity, reach).filter(inSight);
  const picks = [];
  while (list.length && picks.length < count) {
    const foe = denseTarget(list, 100, true);
    picks.push(foe);
    list = list.filter((e) => dist(foe, e) > spacing);
  }
  return picks;
}
function specialGuard(c, duration) {
  if (p.legendShield?.until > clock || p.protectUntil > clock || p.thornsUntil > clock) return;
  p.legendShield = {
    key: c.key,
    until: clock + duration,
    block() {
      p.legendShield = null;
      p.inv = Math.max(p.inv || 0, 0.3);
      burst(p.x, p.y - 12, c.k, 36, 9);
      effect('ring', p, c.k, 48, 0.25);
      return true;
    },
  };
}
// O raio de colisão e o desenho crescem juntos até o fim do clarão.
function specialBlast(c, at, first, radius, expand, life, mul = 1, options = {}) {
  const { follow, hit, icon = 'star', color = c.k, delay = 0, force = c.stats.knockback } = options;
  return earlyField(
    c.key,
    color,
    icon,
    at,
    first,
    life,
    hit || ((e, z) => c.hit(e, mul, false, z, false, { knockback: force })),
    {
      delay,
      motion(z, t) {
        if (follow) Object.assign(z, movePoint(p));
        z.r = first + (radius * c.size - first) * Math.min(1, t / expand);
      },
      paint(g, z) {
        const t = clock - z.born;
        g.globalAlpha *= 1 - (0.65 * t) / life;
        disk(g, z.x, z.y, z.r, tones[color][3] + '33');
        stamp(g, 'ring', color, z.x, z.y, z.r * 2.3);
        for (let i = 0; i < 14; i++) {
          const a = (i * TAU) / 14 + t;
          const q = offsetAt(z, a, z.r);
          stamp(g, icon, i % 3 ? color : 6, q.x, q.y, 16 + 8 * Math.sin(i + 4 * t), a);
          if (c.key === 'dex_mindBlown') {
            const spark = offsetAt(z, a + 0.4, z.r * 0.7);
            rect(g, spark.x, spark.y, 5, 8, tones[i % 7][3]);
          }
        }
      },
    },
  );
}

catalogMove(
  'ultra',
  'acidSpray',
  'Acid Spray',
  'POISON',
  'orb',
  22,
  1.8,
  'Cada gota atravessa até dois alvos e deixa uma poça no fim do trajeto. Tanto as gotas quanto as poças podem confundir.',
  (c) => {
    const from = movePoint(p);
    for (let i = 0; i < c.amount; i++) {
      const a = c.a + (i - (c.amount - 1) / 2) * 0.2;
      const b = c.fire(a, 1, 340, 2, 10, null, from);
      b.len = 0.75;
      const at = { x: from.x + b.vx * b.len, y: from.y + b.vy * b.len };
      earlyField(
        c.key,
        c.k,
        'dex_orb',
        at,
        22 * c.size,
        c.duration,
        (e, z) => c.hit(e, 0.25, false, z, false, { knockback: 0 }),
        {
          interval: 0.5,
          delay: b.len,
          paint(g, z) {
            g.globalAlpha *= 0.65;
            stamp(g, 'orb', z.k, z.x, z.y, z.r * 2.2);
            for (let j = 0; j < 3; j++) {
              const pos = offsetAt(z, j * 2.1 + clock, z.r * 0.56);
              stamp(g, 'ring', z.k, pos.x, pos.y, 9 + Math.sin(j + clock * 7) * 4);
            }
          },
        },
      );
    }
  },
  {
    reach: 440,
    stats: {
      amount: 5,
      speed: 170,
      pierce: 2,
      duration: 1.6,
      knockback: 25,
      status: 'confuse',
      chance: 0.3,
      time: 2,
      power: 0,
    },
  },
);

catalogMove(
  'ultra',
  'powerUpPunch',
  'Power-Up Punch',
  'FIGHTING',
  'strike',
  50,
  1.3,
  'Cada soco certeiro amplia o próximo impacto e soma 12% de dano, até seis vezes. Sofrer dano desfaz a sequência.',
  (c) => {
    const stacks = p.pumpHits || 0,
      at = movePoint(nearby(1, p, 180)[0] || c.target);
    let connected = false;
    if (stacks === 6) shake = Math.max(shake, 2);
    earlyField(
      c.key,
      c.k,
      'dex_strike',
      at,
      (36 + 4 * stacks) * c.size,
      0.3,
      (e) => {
        c.hit(e, 1 + stacks * 0.12);
        if (!connected && !c.echo) p.pumpHits = Math.min(6, stacks + 1);
        connected = true;
      },
      {
        endHit: clock + 0.08,
        paint(g, z) {
          const t = clock - z.born;
          stamp(g, 'ring', c.k, z.x, z.y, z.r * (1.4 + t * 4));
          stamp(g, 'dex_strike', c.k, z.x, z.y - 24 * t, z.r * 1.7, c.a);
          for (let i = 0; i < stacks; i++)
            stamp(g, 'star', 6, z.x + (i - (stacks - 1) / 2) * 10, z.y - z.r, 10);
        },
      },
    );
  },
  { reach: 180, tags: ['punch'], stats: { knockback: 140 } },
);

catalogMove(
  'ultra',
  'skitterSmack',
  'Skitter Smack',
  'BUG',
  'dash',
  34,
  1.6,
  'Corta vários grupos com investidas em sequência. Cada acerto pode reduzir o ataque do alvo em 25% por três segundos.',
  (c) => {
    const sites = specialCrowd(c.amount, 60, 480).map(movePoint);
    const from = movePoint(p);
    multiple(c.amount, 0.06, (i) => {
      const dir = sites[i] ? angle(from, sites[i]) : c.a + (i - (c.amount - 1) / 2) * 0.5;
      const b = c.fire(dir, 1, 860, Infinity, 14, null, from);
      b.len = 0.42;
      b.icon = 'dex_slash';
      effect('beam', from, c.k, Math.hypot(b.vx, b.vy) * b.len, 0.44, dir, 4);
    });
  },
  {
    reach: 480,
    stats: { amount: 2, speed: 430, knockback: 60, status: 'weaken', power: 0.25, time: 3, chance: 0.5 },
  },
);

catalogMove(
  'ultra',
  'tailGlow',
  'Tail Glow',
  'ELECTRIC',
  'star',
  16,
  3.6,
  'Pontos luminosos formam uma cerca móvel ao seu redor. Cada fio dá choques repetidos e pode paralisar.',
  (c) => {
    const nodes = Array.from({ length: c.amount }, (_, i) => {
      const dir = clock * 0.9 + (TAU * i) / c.amount;
      return { x: Math.cos(dir) * 132 * c.size, y: Math.sin(dir) * 99 * c.size - 16 };
    });
    nodes.forEach((node, i) => {
      const next = nodes[(i + 1) % nodes.length];
      const dx = next.x - node.x,
        dy = next.y - node.y;
      const count = Math.max(2, Math.ceil(Math.hypot(dx, dy) / 18));
      earlyField(c.key, c.k, 'star', p, 12 * c.size, c.duration + 0.15, (e, z) => c.hit(e, 1, false, z), {
        delay: i * 0.05,
        startHit: clock + i * 0.05 + 0.15,
        interval: 0.35,
        motion(z) {
          z.x = p.x + node.x;
          z.y = p.y + node.y;
        },
        touch(e, z) {
          const step = clamp(
            Math.round((count * ((e.x - z.x) * dx + (e.y - z.y) * dy)) / (dx * dx + dy * dy)),
            0,
            count - 1,
          );
          return Math.hypot(e.x - z.x - (step * dx) / count, e.y - z.y - (step * dy) / count) <= e.r + z.r;
        },
        paint(g, z) {
          stamp(g, 'dex_star', c.k, z.x, z.y, 28, clock * 2);
          if (clock < z.born + 0.15) return;
          for (let j = 0; j < count * 2; j++) {
            const f = j / (2 * count);
            stamp(
              g,
              'dex_orb',
              j % 3 ? c.k : 6,
              z.x + dx * f,
              z.y + dy * f + Math.sin(j + clock * 33) * 3,
              12,
            );
          }
        },
      });
    });
  },
  {
    reach: (s) => 144 * s.area,
    stats: { amount: 3, duration: 2.4, knockback: 10, status: 'paralysis', chance: 0.12, time: 1, power: 0 },
  },
);

function ultraBarrage(c, rockets) {
  const sites = specialCrowd(c.amount, 140, rockets ? 480 : 440).map(movePoint);
  const origin = movePoint(p);
  for (let i = 0; i < c.amount; i++) {
    const dir = rockets ? i * 2.1 + 0.4 : i * 2.4 + 0.6;
    const at = sites[i] || offsetAt(origin, dir, rockets ? 160 : 140);
    if (!sites[i]) at.y = origin.y + (at.y - origin.y) * 0.7;
    const flight = rockets ? 0.7 : 0.55;
    const from = { x: origin.x + (rockets ? (i % 2 ? 16 : -16) : 0), y: origin.y - (rockets ? 32 : 40) };
    catalogLob(
      c,
      at,
      flight,
      rockets ? 'dex_dash' : 'dex_star',
      rockets ? 150 : 90,
      (spot) => {
        burst(spot.x, spot.y, 1, 54, 16);
        specialBlast(c, spot, 16, rockets ? 60 : 92, rockets ? 0.2 : 0.25, rockets ? 0.4 : 0.45, 1, {
          icon: 'flame',
          color: 1,
        });
      },
      c.k,
      rockets ? 25 : 35,
      from,
      0.12 * i,
    );
  }
}
catalogMove(
  'ultra',
  'autotomize',
  'Autotomize',
  'STEEL',
  'storm',
  56,
  3,
  'Dispara placas como foguetes sobre os grupos maiores. A explosão pode queimar. Você ganha 6 de velocidade por 2,4 segundos.',
  (c) => {
    p.rocketUntil = clock + 2.4;
    ultraBarrage(c, true);
  },
  { reach: 480, stats: { amount: 3, knockback: 80, status: 'burn', chance: 0.3, time: 2, power: 0 } },
);

catalogMove(
  'ultra',
  'guillotine',
  'Guillotine',
  'NORMAL',
  'slash',
  58,
  1.8,
  'Corta cada grupo em X. As duas lâminas acertam cada inimigo uma vez no total e finalizam selvagens comuns com até 8% dos PV.',
  (c) => {
    const sites = specialCrowd(c.amount, 80, 400);
    for (let i = 0; i < c.amount; i++) {
      const at = sites[i] ? movePoint(sites[i]) : offsetAt(p, i * 2.4 + clock, 100);
      const hits = new WeakMap(),
        half = 64 * c.size;
      for (let j = 0; j < 2; j++) {
        const dir = (j ? -0.7 : 0.7) + (i % 2 ? 0.3 : 0),
          delay = i * 0.07 + j * 0.09;
        earlyField(
          c.key,
          c.k,
          'dex_slash',
          at,
          12 * c.size,
          0.32,
          (e) => {
            c.hit(e);
            if (e.hp > 0 && e.hp <= e.max * 0.08 && !e.big && !e.legend && !e.alpha && !e.elite)
              damage(e, Math.ceil(e.hp), c.k, true, false, null);
          },
          {
            delay,
            hits,
            endHit: clock + delay + 0.08,
            touch(e, z) {
              const d = (e.x - z.x) * Math.cos(dir) + (e.y - z.y) * Math.sin(dir);
              const step = clamp(Math.round((d * 3) / half), -3, 3);
              return dist(e, offsetAt(z, dir, (step * half) / 3)) <= e.r + z.r;
            },
            paint(g, z) {
              g.translate(z.x, z.y);
              g.rotate(dir);
              const w = Math.max(1, (7 * (z.until - clock)) / 0.32);
              rect(g, -half, -w, half * 2, w * 2, '#8098e9');
              rect(g, -half, -w / 2, half * 2, w, '#fbfff9');
              stamp(g, 'star', 5, half - 10, 0, w * 4);
            },
          },
        );
      }
    }
  },
  { reach: 400, stats: { amount: 2, knockback: 40 } },
);

catalogMove(
  'ultra',
  'belch',
  'Belch',
  'DARK',
  'fang',
  44,
  2.4,
  'Puxa a multidão e recupera vida ao fechar a boca. Na terceira ativação, solta uma onda de choque ao redor do parceiro.',
  (c) => {
    if (!c.echo) p.mawCycle = ((p.mawCycle || 0) + 1) % 3;
    if (p.mawCycle === 0) {
      specialBlast(c, p, 20, 148, 0.25, 0.4, 2.2, {
        follow: true,
        force: c.stats.knockback * 2,
        icon: 'dex_fang',
      });
      shake = Math.max(shake, 3);
      return;
    }
    const spot = movePoint(specialCrowd(1, 120, 340)[0] || c.target),
      radius = 60 * c.size;
    earlyField(
      c.key,
      c.k,
      'dex_fang',
      spot,
      radius,
      c.duration,
      (e, z) => c.hit(e, 0.35, false, z, false, { knockback: 0 }),
      {
        interval: 0.3,
        paint(g, z) {
          stamp(g, 'ring', z.k, z.x, z.y, z.r * 2.2, clock * 4);
          stamp(g, 'dex_fang', z.k, z.x, z.y, z.r * (1.15 + 0.3 * Math.sin(clock * 19)));
        },
      },
    );
    ongoingMove(c.key, c.duration, (dt) => {
      for (const e of en) if (dist(e, spot) < radius + e.r) pullToCenter(e, spot, 150, dt);
    });
    earlyField(
      c.key,
      c.k,
      'dex_fang',
      spot,
      radius * 0.8,
      0.25,
      (e, z) => {
        const before = e.hp;
        c.hit(e, 1, false, z);
        healFromHit(c.key, before - Math.max(0, e.hp), 0.12);
      },
      { delay: c.duration, endHit: clock + c.duration + 0.08, angle: 0 },
    );
  },
  { reach: 340, stats: { duration: 1.2, knockback: 60 } },
);

catalogMove(
  'ultra',
  'wideGuard',
  'Wide Guard',
  'ROCK',
  'guard',
  30,
  3.6,
  'Uma muralha acompanha o parceiro e empurra inimigos. Bloqueia o primeiro golpe recebido em até 1,2 segundo.',
  (c) => {
    specialGuard(c, 1.2);
    for (let i = 0; i < c.amount; i++) {
      const dir = c.a + 1.5 * (i / Math.max(1, c.amount - 1) - 0.5);
      const dx = 68 * c.size * Math.cos(dir),
        dy = 54.4 * c.size * Math.sin(dir) - 8;
      earlyField(c.key, c.k, 'rock', p, 18 * c.size, c.duration, (e) => c.hit(e), {
        interval: 0.6,
        delay: 0.03 * i,
        motion(z) {
          z.x = p.x + dx;
          z.y = p.y + dy;
        },
        paint(g, z) {
          const h = 14 * Math.min(1, (clock - z.born) / 0.18);
          stamp(g, 'dex_guard', 6, z.x, z.y - h, z.r * 2.3, dir + Math.PI / 2);
          if (p.legendShield?.key === c.key && p.legendShield.until > clock)
            stamp(g, 'star', 6, z.x, z.y - h, 12, clock);
        },
      });
    }
  },
  { reach: (s) => 86 * s.area, stats: { amount: 5, duration: 2.4, knockback: 170 } },
);

catalogMove(
  'ultra',
  'mindBlown',
  'Mind Blown',
  'FIRE',
  'star',
  68,
  2.4,
  'Lança um núcleo incendiário sobre o maior grupo. A explosão se abre com fogo e confetes e pode queimar os inimigos.',
  (c) => ultraBarrage(c, false),
  { reach: 440, stats: { knockback: 120, status: 'burn', chance: 0.35, time: 2, power: 0 } },
);

catalogMove(
  'ultra',
  'fellStinger',
  'Fell Stinger',
  'BUG',
  'shot',
  26,
  1.2,
  'Lança ferrões que perseguem vários alvos. Um abate com o ferrão aumenta o dano do parceiro em 15% por 5 segundos.',
  (c) => {
    const targets = specialCrowd(c.amount, 40, 520),
      from = movePoint(p);
    multiple(c.amount, 0.04, (i) => {
      const b = c.fire(
        c.a + 0.35 * (i - (c.amount - 1) / 2),
        1,
        600,
        1,
        6,
        (e) => {
          if (e.hp <= 0) p.stingerUntil = clock + 5;
        },
        from,
      );
      Object.assign(b, { target: targets[i], seeking: true, pathKey: c.key, turnRate: 7, len: 1.1 });
    });
  },
  { reach: 520, stats: { amount: 4, speed: 300, pierce: 1, knockback: 30 } },
);

catalogMove(
  'ultra',
  'poisonTail',
  'Poison Tail',
  'POISON',
  'fang',
  18,
  1.1,
  'Espeta os inimigos com a cauda em rápida sequência. Cada picada pode envenenar os alvos que tocar.',
  (c) => {
    const dir = angle(p, nearby(1, p, 128)[0] || c.target);
    for (let i = 0; i < c.amount; i++) {
      const a = dir + (i ? (i % 2 ? 0.25 : -0.25) : 0),
        delay = i * 0.08;
      earlyField(c.key, c.k, 'dex_fang', p, 16 * c.size, 0.14, (e) => c.hit(e), {
        delay,
        endHit: clock + delay + 0.06,
        motion(z) {
          Object.assign(z, offsetAt(p, a, 44));
        },
        paint(g, z) {
          g.translate(p.x, p.y);
          g.rotate(a);
          rect(g, 5, -3, 39, 6, '#b05edb');
          stamp(g, 'dex_dash', c.k, 44, 0, 34 * c.size, 0);
          stamp(g, 'star', c.k, 54, 0, 17, clock * 8);
        },
      });
    }
  },
  {
    reach: 128,
    tags: [],
    stats: { amount: 3, knockback: 50, status: 'poison', chance: 0.4, power: 0.32, time: 3 },
  },
);

extraMoves.dex_belch.onForget = () => {
  p.mawCycle = 0;
};
extraMoves.dex_powerUpPunch.onForget = () => {
  p.pumpHits = 0;
};
extraMoves.dex_autotomize.onForget = () => {
  p.rocketUntil = 0;
};
extraMoves.dex_fellStinger.onForget = () => {
  p.stingerUntil = 0;
};
