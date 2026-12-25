// Arcos desenhados no mundo. A colisão acontece no ponto visto no instante do lançamento.
function catalogLob(c, point, time, icon, height, land, k = c.k, size = 24) {
  const from = movePoint(p), to = movePoint(point);
  earlyField(c.key, k, icon, to, 1, time, () => {}, {
    checked: true, next: Infinity,
    paint(g, z) {
      const f = clamp((clock - z.born) / time, 0, 1);
      const x = from.x + (to.x - from.x) * f, y = from.y + (to.y - from.y) * f;
      const rise = height * 4 * f * (1 - f);
      g.globalAlpha *= 0.4;
      stamp(g, 'ring', k, x, y, size, 0);
      g.globalAlpha = 1;
      stamp(g, icon, k, x, y - rise, size * c.size, f * TAU);
    },
  });
  later(time, () => land(to));
}

catalogMove('ultra', 'acidSpray', 'Acid Spray', 'POISON', 'orb', 11, 1.85,
  'Cospe gotas corrosivas em leque. Cada uma deixa uma poça que pode envenenar os inimigos.',
  c => {
    const range = Math.min(315, dist(p, c.target));
    for (let i = 0; i < c.amount; i++) {
      const where = offsetAt(p, shotAngle(c.a, i, c.amount, 0.32), range);
      catalogLob(c, where, 0.36 + i * 0.032, 'dex_orb', 34, at => {
        c.circle(at, 24, 1);
        earlyField(c.key, c.k, 'dex_orb', at, 28 * c.size, c.duration, e => c.hit(e, 0.23), {
          interval: 0.42, paint(g, z) {
            g.globalAlpha *= 0.57;
            stamp(g, 'orb', z.k, z.x, z.y, z.r * 2.2);
            for (let j = 0; j < 3; j++) {
              const pos = offsetAt(z, j * 2.1 + clock, z.r * 0.56);
              stamp(g, 'ring', z.k, pos.x, pos.y, 9 + Math.sin(j + clock * 7) * 4);
            }
          },
        });
      }, c.k, 17);
    }
  }, { reach: 315, stats: { amount: [3, [3,1], [8,1]], duration: 1.65, knockback: 8,
    status: 'poison', chance: 0.32, time: 3, power: 0.25 } });

catalogMove('ultra', 'powerUpPunch', 'Power-Up Punch', 'FIGHTING', 'strike', 19, 1.3,
  'Concentra força no punho. A cada acerto ganha alcance de explosão e 12% de dano, até seis vezes. Sofrer dano quebra a sequência.',
  c => {
    const stacks = p.pumpHits || 0;
    const at = movePoint(c.target);
    effect('beam', p, c.k, dist(at, p), 0.14, c.a, 7 + stacks);
    c.circle(at, 35 + 4 * stacks, 1 + 0.12 * stacks);
    burst(at.x, at.y, c.k, 23 + stacks * 3, 9);
    if (!c.echo) p.pumpHits = Math.min(6, stacks + 1);
  }, { reach: 178, tags: ['punch'], stats: { knockback: 115 } });

catalogMove('ultra', 'skitterSmack', 'Skitter Smack', 'BUG', 'dash', 14, 1.65,
  'Lança rastros cortantes em sequência. Quem cruza o caminho pode ter seu ataque reduzido por 3 s.',
  ({ a, fire, amount }) => {
    multiple(amount, 0.09, i => movingShot(fire, [shotAngle(a, i, amount, 0.26), 1, 820, Infinity, 12], b => {
      b.len = 0.46;
      b.icon = 'dex_slash';
    }));
  }, { reach: 362, stats: { amount: [2,[6,1]], status: 'weaken', power: 0.3, time: 3, chance: 0.42 } });

catalogMove('ultra', 'tailGlow', 'Tail Glow', 'ELECTRIC', 'star', 7, 3.8,
  'Fios elétricos giram entre o parceiro e pontos luminosos. Os pulsos nos fios podem paralisar.',
  c => {
    const reach = 132 * c.size;
    for (let i = 0; i < c.amount; i++) {
      const line = (age) => c.a + i * TAU / c.amount + age * 1.85;
      earlyField(c.key, c.k, 'star', p, reach, c.duration, e => c.hit(e), {
        interval: 0.38, checked: true,
        touch(e, z, t) {
          const dir = line(t), x = e.x - p.x, y = e.y - p.y;
          const proj = clamp(x * Math.cos(dir) + y * Math.sin(dir), 0, reach);
          return dist(e, offsetAt(p, dir, proj)) < e.r + 9 * c.size;
        },
        paint(g, z) {
          const dir = line(clock - z.born);
          for (let j = 1; j <= 14; j++) {
            const q = offsetAt(p, dir, reach * j / 14);
            stamp(g, j === 14 ? 'star' : 'dex_orb', c.k, q.x, q.y + 3 * Math.sin(clock * 38 + j), j === 14 ? 24 : 10);
          }
        },
      });
    }
  }, { reach: s => 132 * s.area, stats: { amount: [3,[8,1]], duration: [2.1,[6,0.4]], knockback: 8,
      status: 'paralysis', chance: 0.2, time: 1, power: 0 } });

catalogMove('ultra', 'autotomize', 'Autotomize', 'STEEL', 'storm', 20, 3,
  'Dispara peças da armadura como foguetes contra vários alvos. O parceiro fica mais leve e corre 15% mais rápido.',
  c => {
    const sites = nearby(c.amount, p, 418).map(movePoint);
    if (!sites.length) return;
    p.rocketUntil = clock + c.duration;
    multiple(c.amount, 0.14, i => {
      catalogLob(c, sites[i % sites.length], 0.63, 'dex_dash', 142, at => {
        c.circle(at, 55);
        burst(at.x, at.y, 6, 38, 13);
      });
    });
  }, { reach: 418, stats: { amount: [2,[5,1]], duration: 2.1, knockback: 74 } });

catalogMove('ultra', 'guillotine', 'Guillotine', 'NORMAL', 'slash', 23, 1.9,
  'Fecha duas lâminas em X. Finaliza selvagens comuns com 8% dos PV ou menos.',
  c => {
    const at = movePoint(c.target), r = 66 * c.size;
    multiple(c.amount, 0.16, i => {
      const dir = c.a + (i % 2 ? 0.8 : -0.8);
      lineAttack(offsetAt(at, dir, -r), dir, 2 * r, 10 * c.size, c.k, e => {
        c.hit(e);
        if (e.hp > 0 && e.hp <= 0.08 * e.max && !e.big && !e.elite && !e.legend && !e.alpha)
          damage(e, Math.ceil(e.hp), c.k, true, false, null);
      });
    });
  }, { reach: 285, paths: 'drain hunter arc burst', stats: { amount: 2, knockback: 32 } });

catalogMove('ultra', 'belch', 'Belch', 'DARK', 'fang', 17, 2.4,
  'Abre uma boca que suga os inimigos e rouba vida. Na terceira ativação, expele uma onda de choque.',
  c => {
    if (!c.echo) p.mawCycle = ((p.mawCycle || 0) + 1) % 3;
    if (p.mawCycle === 0) {
      c.circle(p, 160, 2.15, 'roar', e => knockBack(e, angle(p, e), 155));
      return;
    }
    const spot = movePoint(c.target);
    earlyField(c.key, c.k, 'dex_fang', spot, 60 * c.size, c.duration, (e, z) => {
      const before = e.hp;
      c.hit(e, 0.4, false, z);
      healFromHit(c.key, before - Math.max(0,e.hp), 0.12);
    }, { interval: 0.32, pull: 139 * c.size, paint(g, z) {
      stamp(g, 'ring', z.k, z.x, z.y, z.r * 2.2, clock * 4);
      stamp(g, 'dex_fang', z.k, z.x, z.y, 64 + 18 * Math.sin(clock * 19));
    } });
  }, { reach: 310, paths: 'hunter burst arc cruel', stats: { duration: 1.23, knockback: 0 } });

catalogMove('ultra', 'wideGuard', 'Wide Guard', 'ROCK', 'guard', 13, 4.3,
  'Ergue um semicírculo de rochas que repele inimigos e intercepta disparos na frente do parceiro.',
  c => {
    const blocks = Math.min(11, c.amount);
    for (let j = 0; j < blocks; j++) {
      const dir = c.a + 1.8 * (j / (blocks - 1) - 0.5);
      const block = offsetAt(p, dir, 60 * c.size);
      earlyField(c.key, c.k, 'rock', block, 19 * c.size, c.duration, e => c.hit(e), {
        interval: 0.62, paint(g,z) {
          const h = 14 * Math.min(1, (clock - z.born) * 7);
          stamp(g, 'dex_guard', 6, z.x, z.y - h, z.r * 2.3, dir + Math.PI / 2);
        },
      });
      ongoingMove(c.key, c.duration, () => {
        for (const b of shots) if (b.bad && b.len > 0 && !b.puddle && dist(block, b) <= b.r + 19 * c.size) {
          b.len = 0;
          burst(b.x, b.y, c.k, 15, 4);
        }
      });
    }
    c.cut(c.a, 65, 1.08, 0.68);
  }, { reach: s => 79 * s.area, stats: { amount: [5,[6,2]], duration: 2.25, knockback: 163 } });

catalogMove('ultra', 'mindBlown', 'Mind Blown', 'FIRE', 'star', 29, 2.45,
  'Arremessa um núcleo explosivo. Cada inimigo é atingido uma vez conforme a explosão cresce e pode pegar fogo.',
  c => {
    const sites = nearby(c.amount, p, 415).map(movePoint);
    sites.forEach((site, i) => catalogLob(c, site, 0.54 + 0.11 * i, 'dex_star', 80, at => {
      const radius = 96 * c.size;
      burst(at.x, at.y, 1, radius, 22);
      earlyField(c.key, c.k, 'ring', at, 12, 0.34, e => c.hit(e, 1, false, at), {
        motion(z,t) { z.r = radius * Math.min(1, 0.1 + 3.3 * t); },
        paint(g,z) {
          stamp(g, 'ring', z.k, z.x, z.y, z.r * 2.3);
          for (let i = 0; i < 13; i++) {
            const q = offsetAt(z, i * TAU / 13 + (clock - z.born), z.r);
            stamp(g, 'flame', i % 2 ? 1 : 6, q.x, q.y, 27, i * 0.48);
          }
        },
      });
    }, 1, 32));
  }, { reach: 415, stats: { knockback: 105, status: 'burn', chance: 0.45, time: 3, power: 0.27 } });

catalogMove('ultra', 'fellStinger', 'Fell Stinger', 'BUG', 'shot', 9, 1.3,
  'Ferrões perseguem alvos diferentes e param no impacto. Um abate com o ferrão aumenta o dano do parceiro em 15% por 5 s.',
  c => {
    const targets = nearby(c.amount, p, 370);
    if (!targets.length) return;
    for (let i = 0; i < c.amount; i++) {
      const t = targets[i % targets.length];
      movingShot(c.fire, [angle(p,t), 1, 560, 1, 6, e => {
        if (e.hp <= 0) p.stingerUntil = clock + 5;
      }], b => { b.target = t; b.turnRate = 7; b.len = 1.12; });
    }
  }, { reach: 370, paths: 'burst arc hunter split', stats: { amount: [3,[5,1]], knockback: 24 } });

catalogMove('ultra', 'poisonTail', 'Poison Tail', 'POISON', 'fang', 8, 1.18,
  'A cauda golpeia várias vezes. Cada picada tem chance de envenenar e aproveita as cargas anteriores.',
  c => multiple(c.amount, 0.088, i => {
    const victim = closeTarget(c.target, 128 * c.size);
    if (!victim) return;
    const d = angle(p,victim);
    effect('cut', victim, c.k, 26 * c.size, 0.2, d + (i % 2 ? 1 : -1), 9);
    const stacks = victim.poison?.until > clock ? victim.poison.stacks : 0;
    c.hit(victim, 1 + stacks * 0.12);
  }), { reach: s => 128 * s.area, tags: [], stats: { amount: [3,[6,1]], status: 'poison',
    chance: 0.46, power: 0.32, time: 3, knockback: 32 } });

extraMoves.dex_belch.onForget = () => { p.mawCycle = 0; };
extraMoves.dex_powerUpPunch.onForget = () => { p.pumpHits = 0; };
extraMoves.dex_autotomize.onForget = () => { p.rocketUntil = 0; };
extraMoves.dex_fellStinger.onForget = () => { p.stingerUntil = 0; };
