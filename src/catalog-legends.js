// Cada golpe renova o próprio bônus sem acumular com os usos anteriores.
function legendBonus(stat) {
  if (!p?.legendBuffs) return 0;
  let value = 0;
  for (const key in p.legendBuffs) {
    const buff = p.legendBuffs[key];
    if (p.moves?.[key] && buff.until > clock) value += buff.stats[stat] || 0;
  }
  return value;
}

// Os lançamentos mantêm a posição do primeiro aviso quando o parceiro continua andando.
// Toda a sequência usa o relógio da partida para também funcionar no treino e no replay.
;(() => {
  function empower(c, stats, time = c.duration) {
    (p.legendBuffs ??= {})[c.key] = { stats, until: clock + time };
  }
  // Alcance de ativação independente da área de contato. Assim, um chefe
  // distante não gasta a recarga quando um selvagem já está perto de nós.
  const range = {
    whirlwind: 440, sacredFire: 520, scorchingSands: 347, dragonAscent: 480,
    mistBall: 480, wish: 510, darkVoid: 460, teraStarstorm: 520, thunderclap: 360,
    rockWrecker: 460, telekinesis: 420,
  };
  const scaled = {
    originPulse: 300, roarOfTime: 460, lusterPurge: 360, snowscape: 184,
    electricTerrain: 192, burningBulwark: 178, aquaRing: 148, glaciate: 216,
    metalBurst: 196, secretSword: 252, ivyCudgel: 148, springtideStorm: 68,
    sandsearStorm: 315, iceBurn: 344,
  };
  function legend(id, name, type, shape, text, cast) {
    const stats = catalogBalance[id].stats;
    const reach = scaled[id] ? s => scaled[id] * s.area : range[id] || 470;
    catalogMove('legend', id, name, type, shape, stats.damage[0] ?? stats.damage,
      stats.cooldown[0] ?? stats.cooldown, text, cast, { reach });
    extraMoves['dex_' + id].onForget = () => {
      if (p.legendBuffs) delete p.legendBuffs['dex_' + id];
    };
  }

  function countCast({ key, echo }) {
    const counts = (p.legendCounts ??= {});
    if (!echo) counts[key] = (counts[key] || 0) + 1;
    return counts[key] || 1;
  }
  function fork(c, index) {
    return c.rank >= 4 && hasPath(c.key, pathsByMove[c.key][0][index][0]);
  }
  // Cada marca reserva uma região. Disparos que sobram cobrem os flancos,
  // em vez de multiplicar o dano em um único alvo.
  function groups(target, count, spacing = 96, reach = 500) {
    let pool = nearby(40, p, reach);
    const centers = [];
    while (pool.length && centers.length < count) {
      const aim = denseTarget(pool, 100, true);
      centers.push(movePoint(aim));
      pool = pool.filter((e) => dist(e, aim) > spacing);
    }
    if (!centers.length) centers.push(movePoint(target));
    return centers;
  }
  function sites(c, spacing, reach) {
    const points = groups(c.target, c.amount, spacing, reach);
    while (points.length < c.amount) {
      const i = points.length;
      points.push(offsetAt(p, c.a + i * 2.4, 122 + (i % 4) * 14));
    }
    return points;
  }
  function impact(c, at, r, mult = 1, options = {}, k = c.k) {
    const radius = r * c.size;
    effect('ring', at, k, radius, 0.34);
    hitProps(at.x, at.y, radius);
    for (const e of nearby(Infinity, at, radius))
      c.hit(e, typeof mult === 'function' ? mult(e) : mult, false, at, false, options);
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

  legend('whirlwind', 'Whirlwind', 'FLYING', 'storm',
    'Um redemoinho percorre a multidão, arrasta os selvagens e os arremessa com a última rajada.',
    (c) => {
      sites(c, 160, 440).forEach((center, i) => {
        let dir = runRandom() * TAU, last = 0;
        const delay = 0.15 * i;
        const cyclone = earlyField(c.key, c.k, 'wing', center, 48 * c.size, c.duration,
          (e, z) => c.hit(e, 1, false, z), {
            delay, interval: 0.3,
            motion(z, t) {
              const dt = t - last;
              last = t;
              const turn = angle(z, p) - dir;
              dir += dt * (dist(z, p) > 280 ? Math.atan2(Math.sin(turn), Math.cos(turn)) * 4 : (runRandom() - 0.5) * 5);
              Object.assign(z, offsetAt(z, dir, dt * c.stats.speed * unitScale));
              for (const e of en) if (dist(e, z) <= z.r + e.r) pullToCenter(e, z, 150, dt);
            },
            paint(g, z) {
              for (let j = 0; j < 4; j++) {
                const plane = { x: z.x + 6 * Math.sin(clock * 8 + j), y: z.y - 10 * j };
                crown(g, plane, 'wing', j % 2 ? 5 : 2, z.r * (0.38 + j / 5), 4 + j, clock * 6 + j, 18);
              }
            },
          });
        later(delay + c.duration - 0.05, () => {
          impact(c, cyclone, 92, 2.2, { knockback: 260 });
          burst(cyclone.x, cyclone.y, 5, 90, 14);
        });
      });
    });

  legend('sacredFire', 'Sacred Fire', 'FIRE', 'shot',
    'Uma fênix cruza o grupo. Brasas ficam pelo caminho, queimando quem passar.',
    ({ key, k, target, size, fire, hit, amount, duration }) => {
      const a = angle(p, groups(target, 1, 0, 520)[0]);
      const reach = 840 * Math.max(1, size);
      for (let i = 0; i < amount; i++) {
        const origin = movePoint(p);
        const dir = a + (i - (amount - 1) / 2) * 0.55;
        const phoenix = fire(dir, 1, 480, Infinity, 30);
        phoenix.drawMachine = (g, b) => {
          const flap = 12 + 6 * Math.sin(b.age * 24);
          for (const side of [-1, 1]) {
            const wing = offsetAt(b, b.angle + side * 1.8, flap);
            stamp(g, 'wing', 6, wing.x, wing.y, 31, b.angle + side * flap / 22);
          }
          stamp(g, 'flame', 1, b.x, b.y, 34, b.angle + 1.57);
        };
        const speed = Math.hypot(phoenix.vx, phoenix.vy);
        phoenix.len = reach / speed;
        for (let d = 44; d < reach; d += 44) {
          earlyField(key, k, 'flame', offsetAt(origin, dir, d), 20 * size, duration, (e, z) => {
            hit(e, 0.3, false, z, false, { knockback: 0 });
          }, { delay: d / speed, interval: 0.5, pool: true });
        }
      }
    }, { duration: 2.4, amount: [1, [7, 1, 0]], status: 'burn', chance: 0.5, time: 3, power: 0.4 }, 'burst arc cruel hunter');

  legend('originPulse', 'Origin Pulse', 'WATER', 'wave',
    'Uma maré circular afasta os inimigos. Jatos de luz se abrem a partir da onda.',
    (c) => {
      const center = movePoint(p);
      earlyRing(c.key, c.k, 20, 300 * c.size, c.duration, (e, z) => c.hit(e, 1, false, z), {
        paint(g, z) {
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#3b87fd77', 18);
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#deffff', 3);
          crown(g, z, 'drop', 2, z.r, 18, clock, 19);
        },
      });
      const start = clock * 0.9;
      later(0.22, () => {
        for (let i = 0; i < c.amount; i++) {
          const dir = start + TAU * i / c.amount;
          const length = 360 * c.size;
          const from = offsetAt(center, dir, length / 9);
          earlyBeam(c.key, 2, 'drop', from, dir, length * 8 / 9, 16 * c.size, 0.27,
            (e) => c.hit(e, 0.6, false, center, false, { knockback: 40 }), { grow: length / 0.108 });
        }
      });
      shake = Math.max(shake, 2.5);
    });

  legend('scorchingSands', 'Scorching Sands', 'GROUND', 'wave',
    'Uma muralha de areia avança em leque e deixa faixas de solo escaldante.',
    (c) => {
      const origin = movePoint(p), speed = c.stats.speed * unitScale;
      const span = Math.min(1.4, c.size) * 1.2;
      for (let i = 0; i < c.amount; i++) {
        const a = c.a + (i - (c.amount - 1) / 2) * Math.PI * 0.6;
        const arc = 52 * c.size;
        earlyField(c.key, c.k, 'coal', origin, 22 * c.size, 0.85, (e) => c.hit(e, 1, false, origin), {
          motion(z, t) { Object.assign(z, offsetAt(origin, a, t * speed)); },
          touch(e, z) {
            const d = clamp(Math.atan2(Math.sin(angle(z, e) - a), Math.cos(angle(z, e) - a)), -span / 2, span / 2);
            return dist(e, offsetAt(z, a + d, arc)) <= z.r + e.r;
          },
          paint(g, z) {
            pulseArc(g, z.x, z.y, arc, a - span / 2, a + span / 2, '#f9b94788', z.r * 1.7);
            for (let j = -4; j <= 4; j++) {
              const q = offsetAt(z, a + span * j / 8, arc);
              stamp(g, 'coal', j % 2 ? 1 : c.k, q.x, q.y, 22, clock * 8);
            }
          },
        });
        for (let row = 1; row <= 4; row++) {
          const delay = row * 0.1955;
          for (let side = -1; side <= 1; side++) {
            const at = offsetAt(origin, a + span * side * 0.32, delay * speed);
            earlyField(c.key, c.k, 'flame', at, 26 * c.size, c.duration, (e, z) =>
              c.hit(e, 0.25, false, z, false, { knockback: 0 }), { delay, pool: true, interval: 0.5 });
          }
        }
      }
    });

  legend('dragonAscent', 'Dragon Ascent', 'FLYING', 'dash',
    'Um clarão verde sobe e mergulha como um cometa sobre os maiores grupos. O último mergulho rompe o chão.',
    (c) => {
      effect('beam', p, 0, 166, 0.45, -Math.PI / 2, 13);
      sites(c, 140, 480).forEach((at, i) => {
        const wait = 0.55 + 0.3 * i;
        falling(c, at, wait, 68, 1, 'wing', 0);
        later(wait, () => {
          fracture(c, at, 68 * c.size);
          shake = Math.max(shake, 3);
        });
      });
    });

  legend('roarOfTime', 'Roar of Time', 'DRAGON', 'wave',
    'Uma onda pode congelar os inimigos. Ao fim da pausa, um segundo impacto quebra o gelo em quem ainda estiver congelado.',
    (c) => {
      earlyRing(c.key, c.k, 24, 460 * c.size, 0.8, (e, z) => c.hit(e, 1, false, z), {
        paint(g, z) {
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#d6b3ff', 3);
          crown(g, z, 'gem', c.k, z.r, 12, 0, 12);
        },
      });
      earlyField(c.key, c.k, null, p, 32, 0.8 + c.duration, null, {
        startHit: Infinity, motion(z) { Object.assign(z, movePoint(p)); },
        paint(g, z) {
          const at = { x: z.x, y: z.y - 52 };
          const t = clock - z.born;
          const progress = t < 0.4 ? t : t < 0.4 + c.duration ? 0.4 : t - c.duration;
          pulseArc(g, at.x, at.y, 24, 0, TAU, '#e5cdff', 2);
          crown(g, at, 'gem', 5, 24, 12, 0, 8);
          const tip = offsetAt(at, TAU * (progress / 0.8 - 0.25), 21);
          g.beginPath();
          g.moveTo(at.x - 12, at.y);
          g.lineTo(at.x, at.y);
          g.lineTo(tip.x, tip.y);
          g.stroke();
        },
      });
      later(0.4 + c.duration, () => {
        impact(c, p, 460, 0.6, { knockback: 90, status: false });
        shake = Math.max(shake, 3);
      });
    });

  legend('mistBall', 'Mist Ball', 'PSYCHIC', 'orb',
    'Esferas atravessam os inimigos, deixando uma névoa que causa dano contínuo e reduz a força dos atingidos.',
    (c) => {
      const origin = movePoint(p), targets = nearby(c.amount, p, 480);
      const speed = c.stats.speed * unitScale;
      for (let i = 0; i < c.amount; i++) {
        const e = targets[i], dir = e ? angle(origin, e) : c.a + TAU * i / c.amount;
        const travel = e ? clamp(dist(origin, e) / speed, 0.5, 1.5) : 1;
        const at = offsetAt(origin, dir, speed * travel);
        earlyField(c.key, c.k, 'orb', origin, 18 * c.size, travel, (f, z) => c.hit(f, 1, false, z), {
          interval: 0.4, delay: i * 0.1,
          motion(z, t) { Object.assign(z, offsetAt(origin, dir, t * speed)); },
        });
        earlyField(c.key, c.k, 'wing', at, 60 * c.size, c.duration,
          (f, z) => c.hit(f, 0.5, false, z, false, { knockback: 0 }), {
            interval: 0.5, delay: travel + i * 0.1, pool: true,
            paint(g, z) {
              disk(g, z.x, z.y, z.r, '#f2b8f445');
              crown(g, z, 'wing', 4, z.r * 0.7, 7, clock * 0.8, 22);
            },
          });
      }
    });

  legend('lusterPurge', 'Luster Purge', 'PSYCHIC', 'beam',
    'Um raio marca os inimigos e inverte a direção da varredura a cada uso.',
    (c) => {
      countCast(c);
      for (let i = 0; i < c.amount; i++)
        sweep({ ...c, a: c.a + TAU * i / c.amount }, 1.5, 360 * c.size, 18, c.duration);
    });

  // Os projéteis se formam junto ao parceiro, mas só escolhem o alvo quando partem.
  function launchHalo(c, icon, radius, width, wait, interval, lifetime, turnRate, boom = false) {
    const chased = new Set();
    for (let i = 0; i < c.amount; i++) {
      const heading = clock + i * TAU / c.amount, delay = wait + i * interval;
      const place = () => ({
        x: p.x + radius * Math.cos(heading),
        y: p.y - (boom ? 60 : 20) + radius * Math.sin(heading) * (boom ? 0.5 : 0.65),
      });
      earlyField(c.key, c.k, icon, place(), width * c.size, delay, null, {
        startHit: Infinity,
        motion(z) { Object.assign(z, place()); },
      });
      later(delay, () => {
        const at = place(), choices = nearby(c.amount + 1, at, 560);
        const aim = choices.find(e => !chased.has(e)) || choices[0];
        if (aim && turnRate) chased.add(aim);
        const dir = aim ? angle(at, aim) : heading;
        const shot = c.fire(dir, 1, 480, c.stats.pierce, width, null, at);
        Object.assign(shot, { icon, len: lifetime });
        if (turnRate) Object.assign(shot, { pathKey: c.key, target: aim, seeking: true, turnRate });
        if (boom) {
          let spent = false;
          const detonate = (power) => {
            if (spent) return;
            spent = true;
            c.circle(shot, 52, power);
            burst(shot.x, shot.y, c.k, 44, 12);
            shake = Math.max(shake, 1.5);
          };
          shot.pierce = 1;
          shot.impact = () => detonate(1);
          later(lifetime, () => detonate(0.5));
        }
      });
    }
  }
  legend('psychoBoost', 'Psycho Boost', 'PSYCHIC', 'orb',
    'Um núcleo suspenso lança cometas guiados. Eles explodem com força total no contato ou com metade da força ao se dissipar.',
    (c) => {
      earlyField(c.key, c.k, 'dex_orb', p, 20, 0.6 + c.amount * 0.06, null, {
        startHit: Infinity, motion(z) { z.x = p.x; z.y = p.y - 60; },
      });
      launchHalo(c, 'orb', 30, 12, 0.5, 0.06, 1.8, 6, true);
    });

  legend('wish', 'Wish', 'NORMAL', 'star',
    'Estrelas caem sobre pontos diferentes. Cada impacto recupera 25% do dano causado em PV, até o limite de cura por segundo.',
    (c) => {
      const list = nearby(Infinity, p, 510).filter(inSight);
      if (!list.length) list.push(c.target);
      earlyField(c.key, 6, 'star', p, 18, 0.7, null, {
        startHit: Infinity, motion(z) { z.x = p.x; z.y = p.y - 60; },
      });
      for (let i = 0; i < c.amount; i++) {
        const at = list.length ? movePoint(list.splice(Math.floor(runRandom() * list.length), 1)[0])
          : { x: p.x + 480 * (runRandom() - 0.5), y: p.y + 280 * (runRandom() - 0.5) };
        falling(c, at, 0.45 + 0.08 * i, 36, 1, 'star', 6);
      }
    });

  legend('ancientPower', 'Ancient Power', 'ROCK', 'orb',
    'Rochas flutuam e partem em rajada. Há 30% de chance de melhorar força, área, recarga, velocidade e defesa. O primeiro caminho dobra essa chance.',
    (c) => {
      launchHalo(c, 'coal', 60 * c.size, 14, 0.5, 0.04, 1.2, 0);
      if (runRandom() < (fork(c, 0) ? 0.6 : 0.3)) {
        empower(c, { might: 0.12, area: 0.08, cooldown: -0.06, speed: 8, armor: 1 });
        effect('root', p, 6, 65);
      }
    });
  legend('magicalLeaf', 'Magical Leaf', 'GRASS', 'shot',
    'Folhas se erguem e perseguem o grupo. Se um alvo cair, a folha procura outro.',
    (c) => launchHalo(c, 'leaf', 68 * c.size, 10, 0.3, 0.025, 1.6, 10));

  legend('darkVoid', 'Dark Void', 'DARK', 'field',
    'Orbes de sombra abrem fendas que adormecem os alvos. Outro golpe interrompe o sono.',
    (c) => {
      const origin = movePoint(p);
      sites(c, 180, 460).forEach((at, i) => {
        const delay = i * 0.08;
        catalogLob(c, at, 0.4, 'orb', 18, () => {}, 5, 24, origin, delay);
        earlyField(c.key, 5, null, at, 88 * c.size, c.duration, null, {
          delay: delay + 0.4, startHit: Infinity,
          paint(g, z) {
            const r = z.r * Math.min(1, (clock - z.born) / 0.3);
            disk(g, z.x, z.y, r, '#240e4459');
            pulseArc(g, z.x, z.y, r, 0, TAU, '#b277ddad', 3);
            crown(g, z, 'orb', 5, r * 0.75, 6, -clock, 12);
          },
        });
        earlyField(c.key, 5, null, at, 16, 0.4, (e, z) => c.hit(e, 1, false, z), {
          delay: delay + 0.4,
          motion(z, age) { z.r = 16 + (88 * c.size - 16) * Math.min(1, age / 0.3); },
        });
      });
    });

  legend('lunarBlessing', 'Lunar Blessing', 'PSYCHIC', 'orb',
    'Luas crescentes partem e voltam. A lua cheia emite uma onda de luz e cura 6% dos PV máximos a cada três usos, ou a cada dois no primeiro caminho.',
    (c) => {
      const period = fork(c, 0) ? 2 : 3;
      const phase = (countCast(c) - 1) % period + 1;
      const full = phase === period;
      for (let i = 0; i < c.amount; i++) {
        const b = c.fire(c.a + i * TAU / c.amount, 1, 380, Infinity, 14);
        Object.assign(b, { pathKey: c.key, returnAt: 210 / Math.hypot(b.vx, b.vy), recall: true, icon: 'wing', len: 6 });
        b.drawMachine = (g, z) => {
          pulseArc(g, z.x, z.y, z.r, z.angle - 1.5, z.angle + 1.5, '#ffceec', 7);
          pulseArc(g, z.x, z.y, z.r, z.angle - 1.1, z.angle + 1.1, '#fff7c4', 3);
        };
      }
      earlyField(c.key, 6, null, p, 14, full ? 0.6 : c.stats.cooldown, null, {
        startHit: Infinity, motion(z) { z.x = p.x; z.y = p.y - 54; },
        paint(g, z) {
          disk(g, z.x, z.y, z.r, '#feeac3');
          if (!full) disk(g, z.x + z.r * phase / period, z.y - 3, z.r, '#644e86');
        },
      });
      if (full) {
        heal(p.max * 0.06);
        later(0.35, () => earlyRing(c.key, 6, 20, 156 * c.size, 0.25,
          (e, z) => c.hit(e, 2.2, false, z, false, { knockback: 2 * c.stats.knockback })));
      }
    });

  legend('teraStarstorm', 'Tera Starstorm', 'NORMAL', 'star',
    'Um prisma reúne sete cores e derruba estrelas em sequência sobre a multidão.',
    (c) => {
      earlyField(c.key, c.k, 'gem', p, 21, 0.65, null, {
        startHit: Infinity, motion(z) { Object.assign(z, movePoint(p)); },
        paint(g, z) {
          for (let j = 0; j < 7; j++) {
            const q = offsetAt({ x: z.x, y: z.y - 56 }, j * TAU / 7 + clock * 3, 22);
            stamp(g, 'gem', j, q.x, q.y, 19, j * TAU / 7);
          }
        },
      });
      sites(c, 68, 520).forEach((at, i) => falling(c, at, 0.45 + i * 0.07, 40, 1, 'star', i % 7));
    });

  // O campo é uma única colisão por inimigo. Os seis braços só se separam na quebra.
  legend('snowscape', 'Snowscape', 'ICE', 'field',
    'Um floco gigante reduz a velocidade dos inimigos. As pontas e o centro estilhaçam juntos e podem congelar.',
    (c) => {
      const center = movePoint(p);
      const tips = Array.from({ length: c.amount }, (_, i) => offsetAt(center, c.a + TAU * i / c.amount, 106 * c.size));
      earlyField(c.key, c.k, 'gem', center, 125 * c.size, c.duration, (e) => slowFoe(e, c.duration, 0.42), {
        paint(g, z) {
          for (const at of tips) {
            g.strokeStyle = '#a8eeffaa';
            g.lineWidth = 5;
            g.beginPath();
            g.moveTo(z.x, z.y);
            g.lineTo(at.x, at.y);
            g.stroke();
            for (let j = 1; j <= 2; j++)
              stamp(g, 'gem', 2, (at.x * j + z.x * (2 - j)) / 2, (at.y * j + z.y * (2 - j)) / 2, j * 13, clock * 2);
          }
        },
      });
      later(c.duration, () => {
        c.circle(center, 63);
        for (const at of tips) {
          c.circle(at, 48);
          burst(at.x, at.y, 2, 32, 8);
        }
      });
    }, { amount: 6, duration: 1.3, status: 'freeze', chance: 0.3, time: 1.1, power: 0 }, 'arc hunter burst cruel');

  function lightning(c, at, radius) {
    const cloud = { x: at.x, y: at.y - 150 };
    effect('beam', cloud, 6, 150, 0.2, Math.PI / 2, 7);
    c.circle(at, radius);
  }
  legend('electricTerrain', 'Electric Terrain', 'ELECTRIC', 'field',
    'Um campo segue você. A cada meio segundo um raio atinge um alvo no campo e pode paralisar os vizinhos.',
    (c) => {
      const field = earlyField(c.key, c.k, 'star', p, 175 * c.size, c.duration, null, {
        startHit: Infinity,
        motion(z) { Object.assign(z, movePoint(p)); },
        paint(g, z) {
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#f1c95a99', 3);
          crown(g, z, 'star', 6, z.r, 10, clock, 14);
        },
      });
      let beat = 0;
      multiple(Math.ceil(c.duration / 0.48), 0.48, () => {
        const foes = nearby(Infinity, p, field.r);
        for (let j = 0; j < Math.min(c.amount, foes.length); j++)
          lightning(c, foes[(beat + j) % foes.length], 45);
        beat++;
      });
    }, { duration: 2.6, status: 'paralysis', chance: 0.25, time: 1.2, power: 0 });

  legend('overheat', 'Overheat', 'FIRE', 'shot',
    'Abre um leque de plumas ardentes. A cada três disparos, descarrega o calor em uma explosão ao redor de você.',
    (c) => {
      if (countCast(c) % 3 === 0) {
        effect('mark', p, 1, 42 * c.size, 0.22);
        later(0.22, () => {
          c.circle(p, 190, 3, 'ring', (e) => inflict(e, 1, true));
          burst(p.x, p.y, 1, 155 * c.size, 30);
        });
      } else {
        for (let j = 0; j < c.amount; j++) {
          const b = c.fire(c.a + (j - (c.amount - 1) / 2) * 0.22, 1, 535, 3, 9);
          b.icon = 'wing';
        }
      }
    }, { amount: 5, status: 'burn', chance: 0.35, time: 3, power: 0.4 }, 'split burst cruel hunter');

  legend('thunderclap', 'Thunderclap', 'ELECTRIC', 'strike',
    'O raio salta de inimigo em inimigo, sem se repetir. O trovão explode ao fim da corrente.',
    (c) => {
      const chain = new Set();
      function leap(from, e) {
        if (!e || e.hp <= 0 || !en.includes(e)) return c.circle(from, 74, 1.4);
        links.push({ x: from.x, y: from.y, bx: e.x, by: e.y, t: clock });
        chain.add(e);
        c.hit(e, 1, false, from);
        const next = chain.size < c.amount && nearby(Infinity, e, 206 * c.size).find((foe) => !chain.has(foe));
        const at = movePoint(e);
        later(0.062, () => leap(at, next));
      }
      leap(p, c.target);
    }, { amount: 7, status: 'paralysis', chance: 0.3, time: 1, power: 0 }, 'burst drain cruel hunter');

  legend('burningBulwark', 'Burning Bulwark', 'FIRE', 'guard',
    'Bloqueia um golpe e queima quem encostar. Ao quebrar ou expirar, a carapaça lança um anel de magma.',
    (c) => {
      let broken = false;
      const duration = Math.min(c.duration, c.stats.cooldown * 0.6);
      const shell = earlyField(c.key, c.k, 'flame', p, 35 * c.size, duration, (e) => {
        c.hit(e, 0.32);
        inflict(e, 1, true);
      }, {
        interval: 0.55,
        motion(z) { Object.assign(z, movePoint(p)); },
        paint(g, z) {
          pulseArc(g, z.x, z.y - 8, z.r, 0, TAU, '#ff7028bb', 4);
          crown(g, { x: z.x, y: z.y - 8 }, 'flame', 1, z.r, 7, clock * 2, 16);
        },
      });
      function erupt() {
        if (broken) return;
        shell.dead = broken = true;
        if (p.legendShield === shield) p.legendShield = null;
        c.circle(p, 91);
        for (let i = 0; i < c.amount; i++) {
          const b = c.fire(c.a + TAU * i / c.amount, 0.55, 300, 2, 9);
          b.icon = 'flame';
          b.len = 0.77;
        }
      }
      const shield = {
        key: c.key, until: clock + duration,
        block(attacker) {
          if (attacker) inflict(attacker, 1, true);
          p.inv = Math.max(0.35, p.inv || 0);
          castAs(c.key, erupt);
          return true;
        },
      };
      p.legendShield = shield;
      later(duration, erupt);
    }, { amount: 9, duration: 2.4, status: 'burn', chance: 0.45, time: 3, power: 0.4 }, 'cruel drain burst hunter');

  legend('aquaRing', 'Aqua Ring', 'WATER', 'wave',
    'Uma espiral d’água varre o caminho. A borda da corrente mantém os inimigos afastados e recupera PV aos poucos.',
    (c) => {
      earlyField(c.key, c.k, 'drop', p, 8, c.duration, (e, z) => c.hit(e, 1, false, z), {
        interval: 0.45,
        motion(z, age) {
          Object.assign(z, movePoint(p));
          z.r = (8 + 95 * Math.min(1, age / 0.65)) * c.size;
        },
        touch: (e, z) => Math.abs(dist(z, e) - z.r) <= e.r + 19,
        paint(g, z) {
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#42bef17a', 18);
          crown(g, z, 'drop', 2, z.r, c.amount, clock * 2.5, 24);
        },
      });
      multiple(3, c.duration / 3, () => heal(0.012 * p.max));
    }, { duration: 3, amount: 14, knockback: 156 });

  function fracture(c, center, radius) {
    earlyField(c.key, 6, null, center, radius, 0.7, null, {
      startHit: Infinity, paint: paintRift, size: Math.max(0.1, (radius - 16) / 144),
      duration: 0.26, count: 1, direction: c.a, up: false,
      visualSeed: Math.round(clock * 90 + center.x * 3 + center.y * 17),
    });
  }
  legend('rockWrecker', 'Rock Wrecker', 'ROCK', 'strike',
    'Uma rocha enorme cai sobre o grupo, racha o chão e rola através dos inimigos.',
    (c) => {
      for (const center of groups(c.target, c.amount)) {
        const dir = angle(p, center);
        falling(c, center, 0.42, 87, 1, 'coal');
        later(0.42, () => {
          fracture(c, center, 87 * c.size);
          const stone = c.fire(dir, 0.8, 310, Infinity, 32, null, center);
          stone.len = c.duration;
          stone.drawMachine = (g, b) => stamp(g, 'coal', 6, b.x, b.y, b.r * 2, b.age * 6);
        });
      }
    }, { knockback: 170, duration: 1.3 }, 'arc hunter burst execute');

  legend('glaciate', 'Glaciate', 'ICE', 'wave',
    'O ar esfria em volta do ponto de lançamento. O domo se fecha e o impacto final pode congelar os inimigos.',
    (c) => {
      const center = movePoint(p);
      earlyField(c.key, c.k, 'ring', center, 165 * c.size, c.duration, (e) => slowFoe(e, 0.6, 0.65), {
        interval: 0.42,
        motion(z, age) { z.r = (32 + 133 * Math.min(1, age / 0.54)) * c.size; },
        paint(g, z) {
          disk(g, z.x, z.y, z.r, '#a9ebff37');
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#99eeff', 3);
          crown(g, z, 'gem', 2, z.r * (z.until - clock) / c.duration, 13, clock, 16);
        },
      });
      later(c.duration, () => c.circle(center, 165, (e) => e.chill > clock ? 1.4 : 1));
    }, { duration: 1.3, status: 'freeze', chance: 0.4, time: 1.2, power: 0 }, 'cruel drain burst hunter');

  legend('metalBurst', 'Metal Burst', 'STEEL', 'guard',
    'Endurece a defesa e explode em fragmentos de aço. Cada pancada sofrida desde o último uso aumenta o contra-ataque.',
    (c) => {
      const counters = (p.legendCounts ??= {});
      const recent = (p.recentHits || []).filter((h) => h.at > (counters[c.key] ?? clock - c.stats.cooldown)).length;
      counters[c.key] = clock;
      const force = 1 + 0.34 * recent;
      p.guardUntil = Math.max(p.guardUntil || 0, clock + Math.min(c.duration, c.stats.cooldown * 0.65));
      c.circle(p, 96, force * 1.2);
      for (let i = 0; i < c.amount; i++) {
        const b = c.fire(c.a + TAU * i / c.amount, force, 540, 2, 9);
        b.icon = 'gem';
      }
    }, { amount: 8, knockback: 106, duration: 1.85 }, 'split burst arc hunter');

  legend('telekinesis', 'Telekinesis', 'PSYCHIC', 'strike',
    'Suspende os mais próximos e os lança contra o grupo. Chefes resistem ao arremesso e sofrem a pressão no lugar.',
    (c) => {
      const foes = nearby(c.amount, p, 495);
      if (!foes.length) foes.push(c.target);
      for (const e of foes) {
        immobilize(e, c.duration);
        effect('mark', e, 3, e.r + 13, c.duration);
        c.hit(e, 0.35);
        later(c.duration, () => {
          if (e.hp <= 0 || !en.includes(e)) return;
          const others = nearby(28, e, 250).filter((f) => f !== e);
          const dir = others.length ? angle(e, denseTarget(others, 75)) : angle(p, e);
          c.hit(e, 0.85, false, p, false, { knockback: 0 });
          if (e.big) return;
          knockBack(e, dir, 192);
          const shard = c.fire(dir, 0.72, 480, 1, 17, (foe) => c.circle(foe, 39, 0.36), movePoint(e));
          shard.hit.add(e.uid);
          shard.len = 0.51;
          shard.icon = 'orb';
        });
      }
    }, { amount: 5, duration: 0.75, knockback: 0 });

  legend('judgment', 'Judgment', 'NORMAL', 'beam',
    'As placas douradas soltam lanças de luz. O tipo dos raios depende do bioma atual.',
    (c) => {
      const tag = [9, 2, 8, 0, 4, 17, 1, 12][biome?.id] ?? 10;
      const color = paintType[tag];
      const origin = movePoint(p);
      const list = nearby(c.amount, p, 495);
      if (!list.length) list.push(c.target);
      earlyField(c.key, 6, 'gem', origin, 45, 0.38, null, {
        startHit: Infinity,
        paint(g, z) {
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#ffdf7a', 3);
          crown(g, z, 'gem', color, z.r, c.amount, clock * 4, 23);
        },
      });
      list.forEach((e, j) => later(0.33 + j * 0.085, () => {
        const at = offsetAt(origin, j * TAU / c.amount + clock * 4, 45);
        lineAttack(at, angle(at, e), 518, 13 * c.size, color,
          (f) => c.hit(f, 1, false, at, false, { k: color, tag }));
      }));
    }, { amount: 4, knockback: 78 });

  legend('coreEnforcer', 'Core Enforcer', 'DRAGON', 'beam',
    'Desenha um Z de luz sobre o grupo em três traços. Cada traço causa dano e desacelera.',
    (c) => {
      const center = groups(c.target, 1)[0];
      const w = 96 * c.size, h = 47 * c.size;
      const corners = [[-w,-h], [w,-h], [-w,h], [w,h]].map(([x,y]) => ({ x: center.x + x, y: center.y + y }));
      for (let i = 0; i < 3; i++) later(i * 0.12, () => {
        const from = corners[i], to = corners[i + 1];
        const dir = angle(from, to);
        const length = dist(from, to);
        lineAttack(from, dir, length, 17 * c.size, 0, (e) => c.hit(e, 1, false, from));
        effect('beam', from, 0, length, 0.74 - i * 0.12, dir, 5);
      });
    }, { status: 'slow', chance: 1, time: 1.6, power: 0.4, knockback: 37 }, 'cruel drain burst hunter');

  legend('sunsteelStrike', 'Sunsteel Strike', 'STEEL', 'dash',
    'Um cometa de aço atravessa a linha inimiga e explode como um pequeno sol logo depois do alvo.',
    (c) => {
      const start = movePoint(p);
      const aim = groups(c.target, 1)[0];
      const dir = angle(start, aim);
      const end = offsetAt(aim, dir, 26);
      const time = dist(start, end) / 620;
      earlyField(c.key, 6, 'star', start, 27 * c.size, time, (e, z) => c.hit(e, 1, false, z), {
        motion(z, age) { Object.assign(z, offsetAt(start, dir, age * 620)); },
        paint(g, z) {
          for (let i = 4; i >= 0; i--) {
            const q = offsetAt(z, dir, -i * 13);
            stamp(g, i ? 'flame' : 'star', i > 1 ? 1 : 6, q.x, q.y, z.r * 2 - i * 5, dir + Math.PI / 2);
          }
        },
      });
      later(time, () => {
        effect('ring', end, 6, 86 * c.size);
        c.circle(end, 81, 1.3);
        burst(end.x, end.y, 6, 75, 18);
      });
    }, { knockback: 100 });

  legend('moongeistBeam', 'Moongeist Beam', 'GHOST', 'beam',
    'Um facho de luar varre o campo repetidas vezes. A lua no fim do arco continua causando dano.',
    (c) => {
      countCast(c);
      const endDir = sweep(c, 2.3, 432, 30, c.duration, 0.11);
      later(c.duration, () => {
        const moon = offsetAt(p, endDir, 245 * c.size);
        earlyField(c.key, c.k, 'orb', moon, 76 * c.size, 1.5, (e, z) => c.hit(e, 1, false, z), {
          pool: true, interval: 0.34,
        });
      });
    }, { duration: 1.25 }, 'arc hunter burst drain');

  legend('wickedBlow', 'Wicked Blow', 'DARK', 'strike',
    'Um soco certeiro no alvo mais próximo. O acerto é crítico e lança o alvo para trás.',
    (c) => {
      const aim = nearby(1, p, 440)[0] || c.target;
      const start = offsetAt(aim, angle(aim, p), 52);
      effect('beam', start, c.k, 57, 0.18, angle(start, aim), 14);
      burst(aim.x, aim.y, c.k, 41, 12);
      c.hit(aim, 1.5, true);
    }, { knockback: 170 }, 'arc drain execute hunter');

  legend('doubleIronBash', 'Double Iron Bash', 'STEEL', 'orb',
    'Duas porcas de aço giram e voltam até você. Cada retorno termina em uma pancada no chão.',
    (c) => {
      multiple(c.amount, 0.18, (i) => {
        const b = c.fire(c.a + (i - (c.amount - 1) / 2) * 0.24, 1, 445, Infinity, 16);
        Object.assign(b, { pathKey: c.key, recall: true, returnAt: 0.46, icon: 'ring' });
        b.drawMachine = (g, shot) => {
          stamp(g, 'ring', shot.k, shot.x, shot.y, shot.r * 2, shot.age * 6);
          crown(g, shot, 'gem', shot.k, shot.r * 0.85, 6, shot.age * 7, 10);
        };
        ongoingMove(c.key, 1.7, () => {
          if (b.age < b.len && b.age < 1.55) return;
          c.circle(b, 74, 0.87);
          return false;
        });
      });
    }, { amount: 2, knockback: 62 }, 'split burst drain hunter');

  legend('crushGrip', 'Crush Grip', 'NORMAL', 'strike',
    'Uma mão se fecha três vezes sobre o inimigo de mais PV máximos. Quanto maior o alvo, mais forte o aperto.',
    (c) => {
      const list = nearby(Infinity, p, 508).sort((a, b) => b.max - a.max).slice(0, c.amount);
      if (!list.length) list.push(c.target);
      for (const enemy of list) {
        immobilize(enemy, 0.76);
        const force = 1 + Math.min(1, Math.sqrt(enemy.max || 0) / 42);
        multiple(3, 0.27, (i) => {
          if (enemy.hp <= 0 || !en.includes(enemy)) return;
          for (const side of [-1, 1])
            effect('cut', offsetAt(enemy, side * Math.PI / 2, 22), c.k, 30 * c.size, 0.22, -side * Math.PI / 2, 15);
          c.hit(enemy, force * (0.85 + 0.15 * i));
        });
      }
    }, { amount: [1, [7, 1, 0]], knockback: 0 }, 'arc drain burst hunter');

  function seam(c, center, dir, length, width, delay, multiplier) {
    const from = offsetAt(center, dir, -length / 2);
    effect('beam', from, c.k, length, delay, dir, 1.5);
    later(delay, () => lineAttack(from, dir, length, width * c.size, c.k,
      (e) => c.hit(e, multiplier, false, center)));
  }
  legend('spacialRend', 'Spacial Rend', 'DRAGON', 'slash',
    'Fendas finas se abrem em cortes paralelos. A orientação muda a cada uso.',
    (c) => {
      const aim = groups(c.target, 1)[0];
      const dir = c.a + 1.57 + (countCast(c) % 7 - 3) * 0.23;
      for (let i = 0; i < c.amount; i++) {
        const center = offsetAt(aim, dir + Math.PI / 2, (i - (c.amount - 1) / 2) * 41 * c.size);
        seam(c, center, dir, 390 * c.size, 24, 0.32 + i * 0.055, 1);
      }
    }, { amount: [2, [7, 1, 0]], knockback: 45 }, 'vortex drain arc execute');

  function guided(c, icon, colors, onHit) {
    const enemies = nearby(c.amount, p, 530);
    if (!enemies.length) enemies.push(c.target);
    for (let i = 0; i < c.amount; i++) {
      const at = offsetAt(p, i * TAU / c.amount + c.a, 43 * c.size);
      const foe = enemies[i % enemies.length];
      const color = colors[i % colors.length];
      effect('mark', at, color, 15, 0.2);
      later(0.2, () => {
        const b = c.fire(angle(at, foe), 1, 432, 1, 10, onHit, at);
        Object.assign(b, { icon, k: color, target: foe, turnRate: 12, seeking: true, pathKey: c.key });
      });
    }
  }
  legend('mysticalPower', 'Mystical Power', 'PSYCHIC', 'orb',
    'Ouro, rosa e azul formam três orbes teleguiados. O trio aumenta a força de todos os golpes por um instante.',
    (c) => {
      addBoost(1, 0.8);
      guided(c, 'orb', [6, 4, 5]);
    }, { amount: 3 }, 'split execute burst hunter');

  legend('retaliate', 'Retaliate', 'NORMAL', 'slash',
    'Dois cortes em X atravessam os inimigos. A força aumenta até o dobro conforme você perde PV.',
    (c) => {
      const at = movePoint(c.target);
      const mult = 2 - clamp(p.hp / p.max, 0, 1);
      for (const side of [-1, 1])
        seam(c, at, c.a + side * 0.785, 176 * c.size, 16, side < 0 ? 0.1 : 0.17, mult * 0.75);
    }, { knockback: 55 });

  legend('secretSword', 'Secret Sword', 'FIGHTING', 'slash',
    'O chifre vira uma espada d’água e varre um arco amplo. Se ganhar uma segunda lâmina, ela corta na direção oposta.',
    (c) => {
      for (let j = 0; j < c.amount; j++) {
        later(j * 0.14, () => {
          countCast(c);
          sweep({ ...c, k: 2 }, 2.75, 265 * c.size, 17, 0.38);
        });
      }
    }, { amount: [1, [7, 1, 0]], knockback: 90 });

  legend('hyperspaceFury', 'Hyperspace Fury', 'DARK', 'strike',
    'Portais dourados se abrem sobre grupos. De cada portal saem cinco socos que podem acumular marcas.',
    (c) => {
      for (const center of groups(c.target, c.amount, 128)) {
        effect('roar', center, 6, 58 * c.size, 1.06);
        multiple(5, 0.18, (i) => {
          const angle = c.a + i * 2.4;
          const from = offsetAt(center, angle, -53 * c.size);
          effect('beam', from, 3, 63 * c.size, 0.14, angle, 16);
          c.circle(center, 59);
        });
      }
    }, { amount: 2, status: 'mark', chance: 0.5, time: 4, power: 0.15 }, 'cruel drain vortex burst');

  legend('heartSwap', 'Heart Swap', 'PSYCHIC', 'orb',
    'Corações perseguem os inimigos e enfraquecem os atingidos. Cada acerto transfere força a você.',
    (c) => guided(c, 'heart', [4, 3], () => addBoost(1, 0.42)),
    { amount: 4, status: 'weaken', chance: 1, power: 0.3, time: 3 }, 'bounce drain cruel hunter');

  legend('diamondStorm', 'Diamond Storm', 'ROCK', 'storm',
    'Diamantes giram para fora e reforçam sua defesa enquanto se espalham.',
    (c) => {
      p.guardUntil = Math.max(p.guardUntil || 0, clock + Math.min(c.duration, c.stats.cooldown * 0.65));
      for (let i = 0; i < c.amount; i++) {
        const start = movePoint(p);
        const dir = c.a + i * TAU / c.amount;
        earlyField(c.key, c.k, 'gem', start, 17 * c.size, 1.35, (e, z) => c.hit(e, 1, false, z), {
          motion(z, t) {
            z.angle = dir + Math.min(0.63, t) * 3.4;
            Object.assign(z, offsetAt(start, z.angle, 6 + 315 * t));
          },
        });
      }
    }, { amount: 8, duration: 1.8, knockback: 43 });

  legend('plasmaFists', 'Plasma Fists', 'ELECTRIC', 'strike',
    'Golpeia os grupos em sequência e descarrega faíscas nos inimigos ao redor de cada soco.',
    (c) => {
      let previous = movePoint(p);
      const sites = groups(c.target, c.amount, 96);
      sites.forEach((at, i) => later(i * 0.15, () => {
        links.push({ x: previous.x, y: previous.y, bx: at.x, by: at.y, t: clock });
        previous = at;
        burst(at.x, at.y, 6, 43, 14);
        c.circle(at, 55);
        const arcs = nearby(Infinity, at, 122 * c.size).filter((e) => dist(at, e) > 55 * c.size).slice(0, 3);
        for (const enemy of arcs) {
          links.push({ x: at.x, y: at.y, bx: enemy.x, by: enemy.y, t: clock });
          c.hit(enemy, 0.55, false, at);
        }
      }));
    }, { amount: 3, status: 'paralysis', chance: 0.15, time: 1.2, power: 0 }, 'cruel hunter execute drain');

  legend('ivyCudgel', 'Ivy Cudgel', 'GRASS', 'strike',
    'Uma clava descreve um arco e bate no chão. A máscara alterna entre planta, água, fogo e pedra a cada golpe.',
    (c) => {
      const tag = [0, 2, 1, 17][(countCast(c) - 1) % 4];
      const k = paintType[tag];
      const center = offsetAt(p, c.a, Math.min(dist(p, c.target), 103 * c.size));
      effect('cut', p, k, 85 * c.size, 0.29, c.a, 25);
      for (const e of nearby(Infinity, p, 109 * c.size))
        if (Math.cos(angle(p, e) - c.a) > 0.41) c.hit(e, 0.63, false, p, false, { tag, k });
      later(0.22, () => {
        effect(tag === 0 ? 'root' : 'ring', center, k, 66 * c.size);
        hitProps(center.x, center.y, 66 * c.size);
        for (const e of nearby(Infinity, center, 66 * c.size)) {
          c.hit(e, 1, false, center, false, { tag, k, knockback: tag === 17 ? 193 : 70 });
          if (tag === 1) inflict(e, 1, true);
          if (tag === 2) slowFoe(e, 1.25, 0.4);
          if (tag === 0) immobilize(e, 0.42);
        }
      });
    }, {}, 'arc drain cruel hunter');

  legend('thunderCage', 'Thunder Cage', 'ELECTRIC', 'field',
    'Grades elétricas prendem o grupo e podem paralisar. Quanto maior sua velocidade de movimento, mais forte a descarga.',
    (c) => {
      const power = clamp(walkSpeed() / (baseWalk * unitScale), 0.75, 2.1);
      for (const center of groups(c.target, c.amount)) {
        earlyField(c.key, c.k, 'ring', center, 78 * c.size, c.duration, (e, z) => {
          c.hit(e, power, false, z);
          if (dist(e, z) > 10) knockBack(e, angle(e, z), 114);
        }, {
          pull: 112 * c.size, interval: 0.36,
          paint(g, z) {
            pulseArc(g, z.x, z.y, z.r, 0, TAU, '#eabb46', 3);
            for (let i = -3; i <= 3; i++) {
              const dx = i * z.r * 0.28, length = Math.sqrt(z.r * z.r - dx * dx);
              g.beginPath();
              for (let j = 0; j <= 10; j++) {
                const x = z.x + dx + 5 * Math.sin(j * 7.9 + i + Math.floor(clock * 17));
                const y = z.y + (j / 5 - 1) * length;
                if (j === 0) g.moveTo(x, y);
                else g.lineTo(x, y);
              }
              g.strokeStyle = '#fff2a7be';
              g.lineWidth = 2;
              g.stroke();
            }
          },
        });
      }
    }, { duration: 2.4, status: 'paralysis', chance: 0.25, time: 1.2, power: 0, knockback: 0 }, 'cruel burst drain hunter');

  legend('dragonEnergy', 'Dragon Energy', 'DRAGON', 'beam',
    'Canhões de dragão disparam na direção do grupo. Com os PV cheios, o raio causa o dobro do dano mínimo.',
    (c) => {
      const power = 0.8 + 0.8 * clamp(p.hp / p.max, 0, 1);
      const dir = angle(p, groups(c.target, 1)[0]);
      for (let i = 0; i < c.amount; i++) {
        const a = dir + (i - (c.amount - 1) / 2) * 0.17;
        c.line(a, 535, 29, power);
        const at = offsetAt(p, a, 174 * c.size);
        for (const side of [-1, 1]) effect('cut', at, c.k, 51, 0.3, a + side * 1.48, 15);
      }
    }, { amount: [1, [7, 1, 0]], knockback: 80 }, 'rear split burst hunter');

  legend('bleakwindStorm', 'Bleakwind Storm', 'FLYING', 'shot',
    'Rajadas geladas atravessam a horda, empurram e podem desacelerar. O vento a favor acelera você e seus golpes.',
    (c) => {
      addBoost(9, 1.15);
      for (let i = 0; i < c.amount; i++) {
        const b = c.fire(c.a + (i - (c.amount - 1) / 2) * 0.19, 1, 475, Infinity, 14);
        b.icon = 'wing';
        b.k = 2;
      }
    }, { amount: 7, knockback: 95, status: 'slow', chance: 0.5, time: 1.5, power: 0.35 }, 'split burst cruel hunter');

  legend('nastyPlot', 'Nasty Plot', 'ELECTRIC', 'storm',
    'Concentra força e chama uma nuvem sobre o grupo. A chuva dobra o número de raios lançados.',
    (c) => {
      const amount = sky?.id === 'rain' ? 8 : 4;
      const at = groups(c.target, 1)[0];
      addBoost(1, 1.1);
      earlyField(c.key, 5, 'orb', at, 79 * c.size, 1.58, null, {
        startHit: Infinity,
        paint(g, z) {
          for (let i = -2; i <= 2; i++)
            stamp(g, 'orb', 5, z.x + i * 19, z.y - 125 + Math.abs(i) * 5 + 4 * Math.cos(clock * 4 + i), 44);
        },
      });
      multiple(amount, 1.48 / amount, () => {
        const strike = nearby(1, at, 91 * c.size)[0] || at;
        lightning(c, strike, 45);
      });
    }, { status: 'paralysis', chance: 0.3, time: 1.2, power: 0 }, 'arc drain burst cruel');

  legend('sandsearStorm', 'Sandsear Storm', 'GROUND', 'storm',
    'Braços de areia ardente saem em espiral. Cada braço deixa três ondas de grãos que podem queimar.',
    (c) => {
      const start = movePoint(p);
      for (let i = 0; i < c.amount; i++) {
        const dir = c.a + i * TAU / c.amount;
        for (let j = 0; j < 3; j++) {
          earlyField(c.key, c.k, 'coal', start, 18 * c.size, 1.4, (e, z) => c.hit(e, 1, false, z), {
            delay: 0.09 * j,
            motion(z, t) {
              z.angle = dir + t * 1.86 + 0.18 * j;
              Object.assign(z, offsetAt(start, z.angle, (t + 0.025) * 305));
            },
            paint(g, z) {
              stamp(g, 'flame', 1, z.x, z.y, z.r * 2.2, z.angle + 1.57);
              stamp(g, 'coal', 6, z.x, z.y, z.r * 1.4, z.angle + clock * 6);
            },
          });
        }
      }
    }, { amount: 3, status: 'burn', chance: 0.3, time: 3, power: 0.35 }, 'cruel drain execute hunter');

  legend('springtideStorm', 'Springtide Storm', 'FAIRY', 'orb',
    'Corações e pétalas confundem e marcam. Repetir em até quatro segundos soma 20% de dano, até +40%.',
    (c) => {
      const counters = (p.legendCounts ??= {});
      const previous = counters[c.key];
      const level = previous?.until > clock ? Math.min(3, previous.level + 1) : 1;
      counters[c.key] = { level, until: clock + 4 };
      const hits = new WeakMap();
      for (let i = 0; i < c.amount; i++)
        earlyOrb(c.key, c.k, i % 2 ? 'leaf' : 'heart', i * TAU / c.amount, 52 * c.size, 3.35, 21 * c.size,
          c.duration, 0.42, (e, z) => {
            c.hit(e, 1 + (level - 1) * 0.2, false, z);
            setModifier(e, { status: 'mark', power: 0.07, time: 2 });
          }, { hits });
    }, { duration: 2.6, amount: 8, status: 'confuse', chance: 0.25, time: 2, power: 0 }, 'cruel burst drain hunter');

  legend('iceBurn', 'Ice Burn', 'ICE', 'wave',
    'Um sopro de fogo gelado deixa o chão ardendo. Alvos já resfriados sofrem dano extra.',
    (c) => {
      const origin = movePoint(p);
      const dir = angle(origin, groups(c.target, 1)[0]);
      effect('mark', p, 2, 32, 0.35);
      later(0.35, () => {
        const hits = new WeakMap();
        for (let i = 0; i < 6; i++) {
          const at = offsetAt(origin, dir, 26 + 65 * i);
          const radius = (37 + 12 * i) * c.size;
          earlyField(c.key, c.k, 'flame', at, radius, c.duration, (e, z, age) => {
            const chilled = e.chill > clock || e.frozen > clock;
            c.hit(e, (age < 0.16 ? 1 : 0.19) * (chilled ? 1.45 : 1), false, origin);
          }, {
            delay: i * 0.06, interval: 0.52, hits,
            paint(g, z) {
              disk(g, z.x, z.y, z.r, '#72dcff38');
              crown(g, z, 'flame', 2, z.r * 0.78, 6, z.born + clock, 21);
              crown(g, z, 'gem', 5, z.r * 0.43, 4, -clock, 15);
            },
          });
        }
      });
    }, { duration: 3, status: 'burn', chance: 0.6, time: 3, power: 0.4, knockback: 42 }, 'cruel drain burst hunter');
})();
