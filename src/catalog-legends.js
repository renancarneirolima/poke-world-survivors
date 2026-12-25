// Os lançamentos mantêm a posição do primeiro aviso quando o parceiro continua andando.
// Toda a sequência usa o relógio da partida para também funcionar no treino e no replay.
;(() => {
  function legend(id, name, type, shape, damage, cooldown, text, cast, stats = {}, paths = 'arc burst drain hunter') {
    catalogMove('legend', id, name, type, shape, damage, cooldown, text, cast, {
      stats: { amount: 1, ...stats },
      paths,
    });
  }

  function countCast({ key, echo }) {
    const counts = (p.legendCounts ??= {});
    if (!echo) counts[key] = (counts[key] || 0) + 1;
    return counts[key] || 1;
  }
  function groups(target, count, spacing = 96) {
    // Limita a busca de densidade quando já há centenas de selvagens.
    let pool = nearby(40, p, 500);
    const centers = [];
    while (pool.length && centers.length < count) {
      const aim = denseTarget(pool, 88, true);
      centers.push(movePoint(aim));
      pool = pool.filter((e) => dist(e, aim) > spacing);
    }
    return centers.length ? centers : [movePoint(target)];
  }
  function crown(g, point, icon, color, r, n, turn, size) {
    for (let j = 0; j < n; j++) {
      const a = turn + j * TAU / n;
      const q = offsetAt(point, a, r);
      stamp(g, icon, color, q.x, q.y, size, a);
    }
  }
  function sweep({ key, k, a, size, hit }, span, range, width, duration, repeat) {
    const dir = countCastDirection(key);
    const arc = span * dir;
    earlyField(key, k, 'star', p, width * size, duration, (e, z) => hit(e, 1, false, z), {
      span: range,
      interval: repeat,
      motion(z, t) {
        z.x = p.x;
        z.y = p.y;
        z.angle = a + arc * (t / duration - 0.5);
      },
      touch(e, z) {
        const diff = angle(z, e) - z.angle;
        const d = dist(e, z);
        const projection = Math.cos(diff) * d;
        return projection >= -e.r && projection <= range + e.r && Math.abs(Math.sin(diff) * d) <= z.r + e.r;
      },
      paint(g, z) {
        g.translate(z.x, z.y - 9);
        g.rotate(z.angle);
        for (let layer = 0; layer < 3; layer++) {
          const r = z.r * (1 - 0.38 * layer);
          rect(g, 0, -r, range, r * 2, tones[k][layer + 2] + (layer ? 'c0' : '58'));
        }
        for (let d = 20; d < range; d += 44) stamp(g, 'star', k, d, Math.sin(d + clock * 8) * z.r, 15, clock);
      },
    });
    return a + arc / 2;
  }
  function countCastDirection(key) {
    return p.legendCounts?.[key] % 2 === 0 ? -1 : 1;
  }
  function falling(c, at, delay, r, mult = 1, icon = 'star', color = c.k, after) {
    effect('mark', at, color, r * c.size, delay);
    const flight = Math.min(0.26, delay);
    earlyField(c.key, color, icon, at, 0, flight, () => {}, {
      delay: delay - flight,
      next: Infinity,
      checked: true,
      paint(g, z) {
        const f = (z.until - clock) / flight;
        const q = offsetAt(z, -1.22, 180 * f);
        for (let j = 3; j >= 0; j--) {
          const trail = offsetAt(q, -1.22, j * 12);
          stamp(g, j ? 'beam' : icon, color, trail.x, trail.y, (34 - j * 7) * c.size, j ? 1.92 : f * TAU);
        }
      },
    });
    later(delay, () => {
      burst(at.x, at.y, color, r * c.size, 12);
      c.circle(at, r, mult, 'ring', after);
    });
  }

  legend('whirlwind', 'Whirlwind', 'FLYING', 'storm', 17, 4.6,
    'Um redemoinho percorre a multidão, arrasta os selvagens e os arremessa com a última rajada.',
    ({ key, k, size, target, duration, amount, circle, hit }) => {
      for (const center of groups(target, amount, 130)) {
        const start = runRandom() * TAU;
        const cyclone = earlyField(key, k, 'wing', center, 48 * size, duration, (e, z) => hit(e, 1, false, z), {
          interval: 0.32,
          motion(z, age) {
            z.x = center.x + 35 * Math.sin(age * 2.1) * Math.cos(start + age);
            z.y = center.y + 35 * Math.sin(age * 2.1) * Math.sin(start + age);
          },
          paint(g, z) {
            for (let i = 0; i < 4; i++) {
              const plane = { x: z.x + 6 * Math.sin(clock * 8 + i), y: z.y - 10 * i };
              crown(g, plane, 'wing', i % 2 ? 5 : 2, z.r * (0.38 + i / 5), 4 + i, clock * 6 + i, 18);
            }
          },
        });
        ongoingMove(key, duration, (dt) => {
          for (const e of en) if (!e.big && dist(e, cyclone) < 115 * size) pullToCenter(e, cyclone, 95, dt);
        });
        later(duration, () => circle(cyclone, 92, 2.2, 'ring', (e) => knockBack(e, angle(cyclone, e), 205)));
      }
    }, { duration: 3.2, amount: [1, [7, 1, 0]] }, 'arc burst vortex hunter');

  legend('sacredFire', 'Sacred Fire', 'FIRE', 'shot', 34, 3.4,
    'Uma fênix cruza o grupo. Brasas ficam pelo caminho, queimando quem passar.',
    ({ key, k, a, size, fire, hit, amount, duration }) => {
      for (let i = 0; i < amount; i++) {
        const origin = movePoint(p);
        const dir = a + (i - (amount - 1) / 2) * 0.46;
        const phoenix = fire(dir, 1, 480, Infinity, 25);
        phoenix.drawMachine = (g, b) => {
          const flap = 12 + 6 * Math.sin(b.age * 24);
          for (const side of [-1, 1]) {
            const wing = offsetAt(b, b.angle + side * 1.8, flap);
            stamp(g, 'wing', 6, wing.x, wing.y, 31, b.angle + side * flap / 22);
          }
          stamp(g, 'flame', 1, b.x, b.y, 34, b.angle + 1.57);
        };
        const speed = Math.hypot(phoenix.vx, phoenix.vy);
        for (let d = 40; d < 620; d += 44) {
          earlyField(key, k, 'flame', offsetAt(origin, dir, d), 20 * size, duration, (e, z) => {
            hit(e, 0.25, false, z, false, { knockback: 0 });
          }, { delay: d / speed, interval: 0.5, pool: true });
        }
      }
    }, { duration: 2.4, amount: [1, [7, 1, 0]], status: 'burn', chance: 0.5, time: 3, power: 0.4 }, 'burst arc cruel hunter');

  legend('originPulse', 'Origin Pulse', 'WATER', 'wave', 36, 3.4,
    'Uma maré circular afasta os inimigos. Jatos de luz se abrem a partir da onda.',
    ({ key, k, a, size, hit, duration, amount }) => {
      const center = movePoint(p);
      earlyRing(key, k, 5, 300 * size, duration, (e) => hit(e, 1, false, center), {
        fixed: true, touch: (e, z) => Math.abs(dist(z, e) - z.r) <= 15 + e.r,
        paint(g, z) {
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#3b87fd77', 18);
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#deffff', 3);
          crown(g, z, 'drop', 2, z.r, 18, clock, 19);
        },
      });
      later(duration * 0.32, () => {
        for (let i = 0; i < amount; i++) {
          const dir = a + TAU * i / amount;
          const source = offsetAt(center, dir, 88 * size);
          lineAttack(source, dir, 345, 13 * size, k, (e) => hit(e, 0.6, false, source));
        }
      });
    }, { duration: 0.7, amount: 6, knockback: 130 });

  legend('scorchingSands', 'Scorching Sands', 'GROUND', 'wave', 32, 2.6,
    'Uma muralha de areia avança em leque e deixa faixas de solo escaldante.',
    ({ key, k, a, size, hit, duration }) => {
      const origin = movePoint(p);
      const front = earlyField(key, k, 'coal', origin, 0, 0.86, (e) => hit(e, 1, false, origin), {
        motion(z, age) { z.r = 360 * age; },
        touch(e, z) {
          return Math.abs(dist(z, e) - z.r) <= 28 * size + e.r && Math.cos(angle(z, e) - a) > 0.8;
        },
        paint(g, z) {
          pulseArc(g, z.x, z.y, z.r, a - 0.64, a + 0.64, '#f9b94788', 23);
          for (let i = -5; i <= 5; i++) {
            const q = offsetAt(z, a + 0.12 * i, z.r);
            stamp(g, 'coal', i % 2 ? 1 : k, q.x, q.y, 22, clock * 8);
          }
        },
      });
      for (let i = 1; i <= 4; i++) {
        later(i * 0.18, () => {
          for (let j = -1; j <= 1; j++) {
            const site = offsetAt(front, a + j * 0.37, 64 * i);
            earlyField(key, k, 'flame', site, 29 * size, duration, (e, z) =>
              hit(e, 0.25, false, z, false, { knockback: 0 }), { pool: true, interval: 0.48 });
          }
        });
      }
    }, { duration: 2.4, status: 'burn', chance: 0.3, time: 2.5, power: 0.35, knockback: 100 }, 'cruel drain burst hunter');

  legend('dragonAscent', 'Dragon Ascent', 'FLYING', 'dash', 62, 3.4,
    'Um clarão verde sobe e mergulha como um cometa sobre os maiores grupos. O último mergulho rompe o chão.',
    (c) => {
      const sites = groups(c.target, c.amount);
      effect('beam', p, 0, 166, 0.27, -Math.PI / 2, 13);
      for (let i = 0; i < c.amount; i++) {
        const at = sites[i % sites.length];
        const wait = 0.46 + 0.3 * i;
        falling(c, at, wait, 68, 1, 'wing', 0);
        if (i === c.amount - 1) later(wait, () => { effect('root', at, 0, 75 * c.size); shake = Math.max(shake, 3); });
      }
    }, { amount: 2, knockback: 165 });

  legend('roarOfTime', 'Roar of Time', 'DRAGON', 'wave', 75, 5.4,
    'O relógio paralisa os selvagens. Na volta do tempo, os atingidos sofrem uma segunda pancada. O primeiro golpe quebra o gelo com dano ×1,5.',
    ({ key, k, hit, size, duration }) => {
      const caught = new Set();
      earlyRing(key, k, 4, 440 * size, 0.8, (e, z) => {
        hit(e, 1, false, z);
        freezeFoe(e, duration);
        caught.add(e);
      }, { fixed: true, paint(g, z) {
        pulseArc(g, z.x, z.y, z.r, 0, TAU, '#d6b3ff', 3);
        crown(g, z, 'gem', k, z.r, 12, 0, 12);
        const tip = offsetAt(z, (clock - z.born) * TAU / 0.8, z.r);
        g.beginPath();
        g.moveTo(z.x, z.y);
        g.lineTo(tip.x, tip.y);
        g.stroke();
      } });
      later(duration * 0.92, () => {
        for (const e of caught) if (e.hp > 0 && en.includes(e)) {
          hit(e, 0.6);
          burst(e.x, e.y, k, 15, 5);
        }
      });
    }, { duration: 1.3 }, 'burst drain cruel hunter');

  legend('mistBall', 'Mist Ball', 'PSYCHIC', 'orb', 19, 2.4,
    'Esferas se abrem sobre grupos separados. A névoa causa dano contínuo e reduz a força de quem fica dentro.',
    ({ key, k, size, target, amount, duration, circle, hit }) => {
      for (const at of groups(target, amount)) {
        const travel = clamp(dist(p, at) / 250, 0.12, 0.8);
        const origin = movePoint(p);
        earlyField(key, k, 'orb', origin, 14, travel, () => {}, {
          checked: true, next: Infinity,
          motion(z, t) {
            z.x = origin.x + (at.x - origin.x) * t / travel;
            z.y = origin.y + (at.y - origin.y) * t / travel - Math.sin(t / travel * Math.PI) * 32;
          },
        });
        later(travel, () => {
          circle(at, 67);
          earlyField(key, k, 'wing', at, 67 * size, duration, (e, z) => hit(e, 0.46, false, z), {
            interval: 0.5, startHit: clock + 0.46, pool: true,
          });
        });
      }
    }, { duration: 2.6, amount: 2, status: 'weaken', chance: 1, time: 3, power: 0.3 }, 'cruel execute vortex arc');

  legend('lusterPurge', 'Luster Purge', 'PSYCHIC', 'beam', 45, 2.4,
    'Um raio marca os inimigos e inverte a direção da varredura a cada uso.',
    (c) => { countCast(c); sweep(c, 1.75, 490, 19, c.duration); },
    { duration: 0.55, status: 'mark', chance: 0.6, time: 4, power: 0.15, knockback: 65 }, 'arc burst cruel drain');

  legend('psychoBoost', 'Psycho Boost', 'PSYCHIC', 'orb', 39, 3,
    'O núcleo se concentra sobre você e lança cometas guiados que explodem ao atingir o alvo.',
    ({ key, k, target, amount, fire, circle }) => {
      effect('mark', { x: p.x, y: p.y - 35 }, k, 26, 0.32);
      const foes = nearby(amount, p, 520);
      if (!foes.length) foes.push(target);
      for (let i = 0; i < amount; i++) later(0.3 + i * 0.07, () => {
        const origin = { x: p.x, y: p.y - 35 };
        const aim = foes[i % foes.length];
        const b = fire(angle(origin, aim), 0.65, 490, 1, 11, (e, shot) => circle(shot, 41, 0.62), origin);
        Object.assign(b, { pathKey: key, target: aim, seeking: true, turnRate: 10, icon: 'orb' });
      });
    }, { amount: 4 }, 'split burst drain hunter');

  legend('wish', 'Wish', 'NORMAL', 'star', 35, 3.6,
    'Chove uma estrela por alvo. Cada impacto devolve parte do dano em PV.',
    (c) => {
      const list = nearby(c.amount, p, 490);
      if (!list.length) list.push(c.target);
      list.forEach((enemy, i) => falling(c, movePoint(enemy), 0.36 + 0.09 * i, 43, 1, 'star', 6,
        () => healFromHit(c.key, c.stats.damage, c.echo ? 0.015 : 0.03)));
    }, { amount: 6, knockback: 58 }, 'arc burst echo hunter');

  function launchHalo(c, icon, homing) {
    const list = nearby(c.amount, p, 510);
    if (!list.length) list.push(c.target);
    for (let i = 0; i < c.amount; i++) {
      const heading = c.a + i * TAU / c.amount;
      const wait = 0.27 + i * 0.027;
      const orb = earlyField(c.key, c.k, icon, p, 11 * c.size, wait, () => {}, {
        next: Infinity, checked: true,
        motion(z, age) { Object.assign(z, offsetAt(p, heading + age, 42 * c.size)); },
      });
      later(wait, () => {
        const aim = list[i % list.length];
        const dir = angle(orb, aim);
        const shot = c.fire(dir, 1, homing ? 470 : 555, homing ? 1 : 4, 9, null, movePoint(orb));
        shot.icon = icon;
        if (homing) Object.assign(shot, { pathKey: c.key, target: aim, seeking: true, turnRate: 12 });
      });
    }
  }
  legend('ancientPower', 'Ancient Power', 'ROCK', 'orb', 29, 2.4,
    'Rochas flutuam e partem em rajada. Há 15% de chance de ganhar força, velocidade e resistência por quatro segundos.',
    (c) => {
      launchHalo(c, 'coal', false);
      if (!c.echo && runRandom() < 0.15) {
        addBoost(1, 4);
        addBoost(9, 4);
        p.guardUntil = Math.max(p.guardUntil || 0, clock + 4);
        effect('root', p, 6, 65);
      }
    }, { amount: 6, knockback: 88 }, 'guide burst execute hunter');
  legend('magicalLeaf', 'Magical Leaf', 'GRASS', 'shot', 17, 1.8,
    'Dez folhas se erguem e perseguem o grupo. Se um alvo cair, a folha procura outro.',
    (c) => launchHalo(c, 'leaf', true), { amount: 10 }, 'bounce burst split hunter');

  legend('darkVoid', 'Dark Void', 'DARK', 'field', 38, 3,
    'Fendas escuras adormecem a multidão. Os pesadelos causam dano sem acordar os alvos. Outro golpe interrompe o sono.',
    (c) => {
      for (const at of groups(c.target, c.amount)) {
        falling(c, at, 0.34, 81, 1, 'orb', 5, (e) => {
          const wake = e.sleepUntil;
          for (let i = 1; i <= 4; i++) later(0.45 * i, () => {
            if (wake > clock && e.sleepUntil === wake && e.hp > 0 && en.includes(e))
              damage(e, c.stats.damage * (c.echo ? 0.09 : 0.18), c.k, false, false, null);
          });
        });
        effect('roar', at, 5, 81 * c.size, 2);
      }
    }, { amount: 2, status: 'sleep', chance: 1, time: 2.2, power: 0 }, 'burst drain hunter execute');

  legend('lunarBlessing', 'Lunar Blessing', 'PSYCHIC', 'orb', 23, 2.4,
    'Luas crescentes partem e voltam. A cada três usos, a lua cheia cura você e emite uma onda de luz.',
    (c) => {
      const full = countCast(c) % 3 === 0;
      for (let i = 0; i < c.amount; i++) {
        const b = c.fire(c.a + i * TAU / c.amount, 1, 370, Infinity, 13);
        Object.assign(b, { pathKey: c.key, returnAt: 0.58, recall: true, icon: 'wing' });
      }
      if (full) {
        c.circle(p, 176, 2);
        if (!c.echo) heal(p.max * 0.08);
        effect('mark', { x: p.x, y: p.y - 34 }, 6, 23, 0.55);
      }
    }, { amount: 4 }, 'split arc burst hunter');

  legend('teraStarstorm', 'Tera Starstorm', 'NORMAL', 'star', 32, 3,
    'Um prisma reúne sete cores e derruba estrelas sobre grupos diferentes. Com poucos grupos, as estrelas se concentram.',
    (c) => {
      const sites = groups(c.target, c.amount);
      earlyField(c.key, c.k, 'gem', p, 21, 0.42, () => {}, {
        next: Infinity, checked: true, paint(g) {
          for (let j = 0; j < 7; j++) {
            const q = offsetAt({ x: p.x, y: p.y - 32 }, j * TAU / 7 + clock * 3, 22);
            stamp(g, 'gem', j, q.x, q.y, 19, j * TAU / 7);
          }
        },
      });
      for (let i = 0; i < c.amount; i++) falling(c, sites[i % sites.length], 0.54 + i * 0.12, 61, 1, 'star', i % 7);
    }, { amount: 4, knockback: 50 });
})();
