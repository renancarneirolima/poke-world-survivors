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
      if (id === 'metalBurst') p.receivedHits = 0;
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
    });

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

  legend('snowscape', 'Snowscape', 'ICE', 'field',
    'Dois cristais de cada braço do floco se afastam e desaceleram os alvos. Ao estilhaçar, cada cristal pode congelar os inimigos próximos.',
    (c) => {
      const center = movePoint(p), life = 0.45 + c.duration;
      for (let i = 0; i < c.amount; i++) {
        const dir = clock * 0.7 + TAU * i / c.amount;
        for (const reach of [92, 184]) {
          const tip = earlyField(c.key, 2, 'gem', center, 18 * c.size, life, (e, z) => {
            c.hit(e, 0.25, false, z, false, { knockback: 0, status: false });
            slowFoe(e, 1, 0.35);
          }, {
            interval: 0.5,
            motion(z, age) {
              const d = reach * c.size * (1 - Math.exp(-age * 5));
              z.x = center.x + d * Math.cos(dir);
              z.y = center.y + 0.75 * d * Math.sin(dir);
            },
            paint(g, z) {
              if (reach === 184) {
                g.lineWidth = 3;
                g.strokeStyle = '#a8eeffaa';
                g.beginPath();
                g.moveTo(center.x, center.y);
                g.lineTo(z.x, z.y);
                g.stroke();
              }
              stamp(g, 'gem', 2, z.x, z.y, z.r * 1.8, clock * 2);
            },
          });
          later(life, () => {
            c.circle(tip, 44);
            burst(tip.x, tip.y, 2, 32, 8);
          });
        }
      }
    });

  function lightning(c, at, radius) {
    const cloud = { x: at.x, y: at.y - 150 };
    effect('beam', cloud, 6, 150, 0.2, Math.PI / 2, 7);
    c.circle(at, radius);
  }
  legend('electricTerrain', 'Electric Terrain', 'ELECTRIC', 'field',
    'Um campo elétrico acompanha você. A cada 0,2 s, raios atingem inimigos dentro da área e podem paralisar os vizinhos.',
    (c) => {
      const radius = 192 * c.size;
      earlyField(c.key, 6, null, p, radius, c.duration, null, {
        startHit: Infinity,
        motion(z) { Object.assign(z, movePoint(p)); },
        paint(g, z) {
          g.translate(z.x, z.y);
          g.scale(1, 0.7);
          pulseArc(g, 0, 0, z.r, 0, TAU, '#f1c95a99', 3);
          crown(g, { x: 0, y: 0 }, 'star', 6, z.r, 10, clock, 14);
        },
      });
      for (let t = 0.1; t + 1e-7 < c.duration; t += 0.2) later(t, () => {
        const foes = en.filter(e => e.hp > 0 && Math.hypot(e.x - p.x, (e.y - p.y) / 0.7) <= radius);
        if (!foes.length) {
          const at = offsetAt(p, runRandom() * TAU, radius * 0.62);
          effect('ring', { x: at.x, y: p.y + (at.y - p.y) * 0.7 }, 6, 21, 0.17);
        }
        for (let i = 0; i < c.amount && foes.length; i++) {
          const at = foes.splice(Math.floor(runRandom() * foes.length), 1)[0];
          lightning(c, at, 26);
        }
      });
    });

  legend('overheat', 'Overheat', 'FIRE', 'shot',
    'Abre um leque de plumas ardentes. A cada três disparos, descarrega o calor em uma explosão ao redor de você.',
    (c) => {
      if (countCast(c) % 3 === 0) {
        effect('mark', p, 1, 42 * c.size, 0.35);
        later(0.35, () => {
          earlyRing(c.key, 1, 24, 224 * c.size, 0.25, (e, z) => {
            c.hit(e, 3, false, z, false, { status: false, knockback: 3 * c.stats.knockback });
            if (e.hp > 0) addDot(e, 1, c.stats.time, c.stats.damage * 1.5 * c.stats.power);
          }, {
            paint(g, z) {
              pulseArc(g, z.x, z.y, z.r, 0, TAU, '#ff713fa3', 16);
              crown(g, z, 'flame', 1, z.r, 17, clock * 2, 25);
            },
          });
          burst(p.x, p.y, 1, 185 * c.size, 30);
        });
      } else {
        for (let j = 0; j < c.amount; j++) {
          const b = c.fire(c.a + (j - (c.amount - 1) / 2) * 0.16, 1, 540, 3, 14);
          b.icon = 'wing';
          b.len = 0.85;
        }
      }
    });

  legend('thunderclap', 'Thunderclap', 'ELECTRIC', 'strike',
    'O raio salta de inimigo em inimigo. Cada descarga atinge a área próxima e a corrente termina em uma explosão.',
    (c) => {
      const chain = new Set();
      let from = movePoint(p);
      for (let i = 0; i < c.amount; i++) {
        const foe = nearby(Infinity, from, i ? 184 * c.size : 360).find(e => !chain.has(e));
        if (!foe) break;
        chain.add(foe);
        const at = movePoint(foe), prev = from;
        later(0.035 * i, () => {
          links.push({ x: prev.x, y: prev.y, bx: at.x, by: at.y, t: clock });
          c.circle(at, 24);
        });
        from = at;
      }
      if (chain.size) later(0.035 * chain.size, () => {
        impact(c, from, 80, 1.6, { knockback: c.stats.knockback * 4 });
        burst(from.x, from.y, 6, 73, 15);
      });
    });

  legend('burningBulwark', 'Burning Bulwark', 'FIRE', 'guard',
    'Bloqueia um golpe e pode queimar quem encostar. Ao quebrar ou expirar, a carapaça ergue dois anéis de gêiseres de magma.',
    (c) => {
      let broken = false;
      const duration = c.duration;
      const shell = earlyField(c.key, c.k, 'flame', p, 44 * c.size, duration, (e) => {
        c.hit(e, 0.18, false, p, false, { knockback: 40 });
      }, {
        interval: 0.35,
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
        const at = movePoint(p), count = Math.max(4, c.amount);
        for (let ring = 0; ring < 2; ring++) {
          for (let i = 0; i < count; i++) {
            const q = offsetAt(at, TAU * (i + ring / 2) / count, (ring ? 148 : 76) * c.size);
            q.y = at.y + (q.y - at.y) * 0.7;
            earlyField(c.key, 1, 'flame', q, 34 * c.size, 0.5, (e, z) => c.hit(e, 1, false, z), {
              delay: ring * 0.16 + i * 0.01, pool: true,
              touch: (e, z, t) => t < 0.08 && dist(z, e) <= z.r + e.r,
              paint(g, z) {
                const h = Math.sin((clock - z.born) * TAU) * 51;
                oval(g, z.x, z.y, z.r, z.r * 0.47, '#f24e229c');
                rect(g, z.x - 9, z.y - h, 18, h, '#ffcc55b5');
                stamp(g, 'flame', 1, z.x, z.y - h, 42);
              },
            });
          }
        }
        shake = Math.max(shake, 2.5);
      }
      const shield = {
        key: c.key, until: clock + duration,
        block() {
          p.inv = Math.max(0.35, p.inv || 0);
          castAs(c.key, erupt);
          return true;
        },
      };
      p.legendShield = shield;
      later(duration, erupt);
    });

  legend('aquaRing', 'Aqua Ring', 'WATER', 'wave',
    'Uma espiral d’água varre o caminho. As gotas formam um anel que afasta os inimigos e recupera PV ao acertar.',
    (c) => {
      const start = clock * 1.7, hits = new WeakMap();
      for (let i = -1; i < c.amount; i++) {
        const head = i < 0;
        const part = head ? 0 : i / c.amount;
        const spin = head ? TAU / 0.55 : c.stats.speed;
        earlyField(c.key, 2, 'drop', p, (head ? 28 : 22) * c.size, head ? 0.55 : c.duration, (e, z) =>
          c.hit(e, head ? 1 : 0.5, false, z, false, { knockback: c.stats.knockback * (head ? 1 : 0.6) }), {
          interval: head ? 0 : 0.5, delay: part * 0.275, hits: head ? new WeakMap() : hits,
          motion(z, t) {
            z.angle = start + TAU * part + spin * t;
            const r = 32 + (148 * c.size - 32) * Math.min(1, t / 0.5);
            Object.assign(z, offsetAt(p, z.angle, r));
          },
          paint(g, z) {
            const r = dist(p, z);
            pulseArc(g, p.x, p.y, r, z.angle - (head ? 1 : 0.26), z.angle + 0.1, '#42bef17a', head ? 26 : 16);
            stamp(g, 'drop', 2, z.x, z.y, head ? 46 : 24, z.angle + Math.PI);
          },
        });
      }
    });

  function fracture(c, center, radius) {
    earlyField(c.key, 6, null, center, radius, 0.7, null, {
      startHit: Infinity, paint: paintRift, size: Math.max(0.1, (radius - 16) / 144),
      duration: 0.26, count: 1, direction: c.a, up: false,
      visualSeed: Math.round(clock * 90 + center.x * 3 + center.y * 17),
    });
  }
  legend('rockWrecker', 'Rock Wrecker', 'ROCK', 'strike',
    'Uma rocha é lançada em arco sobre o grupo, racha o chão e rola através dos inimigos.',
    (c) => {
      const origin = movePoint(p);
      sites(c, 180, 460).forEach((at, i) => {
        const dir = angle(origin, at), delay = 0.55 + i * 0.2;
        effect('mark', at, c.k, 72 * c.size, delay);
        catalogLob(c, at, 0.55, 'coal', 102, () => {
          c.circle(at, 72);
          shake = Math.max(shake, 3);
          fracture(c, at, 72 * c.size);
          earlyField(c.key, 6, 'coal', at, 34 * c.size, c.duration, (e, z) =>
            c.hit(e, 0.55, false, z), {
              interval: 0.6,
              motion(z, t) { Object.assign(z, offsetAt(at, dir, t * c.stats.speed * unitScale)); },
              paint(g, z) { stamp(g, 'coal', 6, z.x, z.y, z.r * 2, (clock - z.born) * 6); },
            });
        }, 6, 68, origin, i * 0.2);
      });
    });

  legend('glaciate', 'Glaciate', 'ICE', 'wave',
    'Um domo em expansão acompanha você e resfria os inimigos. O impacto final é mais forte contra alvos frios e pode eliminar selvagens com até 12% dos PV.',
    (c) => {
      earlyField(c.key, 2, null, p, 32, c.duration, (e, z) => {
        c.hit(e, 0.12, false, z, false, { knockback: 0, status: false });
        slowFoe(e, 1.2, 0.5);
      }, {
        interval: 0.3,
        motion(z, age) {
          Object.assign(z, movePoint(p));
          z.r = 32 + (216 * c.size - 32) * Math.min(1, age / (c.duration * 0.6));
        },
        paint(g, z) {
          disk(g, z.x, z.y, z.r, '#a9ebff37');
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#99eeff', 3);
          crown(g, z, 'gem', 2, z.r * (z.until - clock) / c.duration, 13, clock, 16);
        },
      });
      later(c.duration, () => {
        c.circle(p, 216, (e) => e.chill > clock || e.frozen > clock ? 1.3 : 1, 'ring', (e) => {
          if (!e.big && !e.legend && !e.elite && !e.alpha && e.hp > 0 && e.hp <= e.max * 0.12)
            damage(e, Math.ceil(e.hp), c.k, true, false, null);
        });
        burst(p.x, p.y, 2, 180 * c.size, 18);
      });
    });

  legend('metalBurst', 'Metal Burst', 'STEEL', 'guard',
    'Reforça a defesa e dispara aço em todas as direções. Cada acerto sofrido desde o último uso acrescenta um fragmento e 35% de dano, até seis acertos.',
    (c) => {
      const counters = (p.legendCounts ??= {});
      const total = p.receivedHits || 0;
      const recent = clamp(total - (counters[c.key] ?? 0), 0, 6);
      counters[c.key] = total;
      const force = 1 + 0.35 * recent, count = c.amount + recent;
      empower(c, { armor: fork(c, 0) ? 4 : 2 });
      c.circle(p, 124, force);
      earlyField(c.key, c.k, null, p, 28, 0.45, null, {
        startHit: Infinity,
        motion(z) { Object.assign(z, movePoint(p)); },
        paint(g, z) { crown(g, z, 'gem', c.k, 28, 6 + recent, clock * 4, 17); },
      });
      for (let i = 0; i < count; i++) {
        const b = c.fire(clock * 0.5 + TAU * i / count, force * 0.55, 560, 2, 12);
        b.icon = 'gem';
        b.len = 0.9;
        b.impact = e => c.hit(e, force * 0.55, false, b, true, { knockback: c.stats.knockback * 0.5 });
      }
    });

  legend('telekinesis', 'Telekinesis', 'PSYCHIC', 'strike',
    'Suspende os inimigos mais próximos e os lança para longe, atingindo outros no trajeto. Chefes resistem ao arremesso e sofrem 80% a mais no impacto.',
    (c) => {
      for (const e of nearby(c.amount, p, 420)) {
        c.hit(e, 0.2);
        freezeFoe(e, c.duration + 0.15);
        earlyField(c.key, 3, null, e, e.r + 13, c.duration, null, {
          startHit: Infinity, motion(z) { z.dead = e.hp <= 0; Object.assign(z, movePoint(e)); },
          paint(g, z) {
            const h = 32 * Math.sin(Math.PI * (clock - z.born) / c.duration);
            for (let j = 0; j < 3; j++)
              oval(g, z.x, z.y - h - j * 7, z.r, 5, j === 1 ? '#e451ee6e' : '#dfbaff61');
          },
        });
        later(c.duration - 0.05, () => {
          if (e.hp <= 0 || !en.includes(e)) return;
          const at = movePoint(e), dir = angle(p, e);
          impact(c, at, Math.max(44, e.r + 12) / c.size, foe => foe.big ? 1.8 : 1);
          if (e.big || e.hp <= 0 || p.training || e.brace || e.dash) return;
          startPush(e, dir, 114);
          earlyField(c.key, 3, null, at, e.r, 0.15, (f, z) => c.hit(f, 0.6, false, z), {
            motion(z) { z.dead = !e.push || e.hp <= 0; Object.assign(z, movePoint(e)); },
            touch: (f, z) => f !== e && dist(z, f) <= f.r + z.r,
          });
        });
      }
    });

  legend('judgment', 'Judgment', 'NORMAL', 'beam',
    'As placas douradas soltam lanças de luz. O tipo dos raios depende do bioma atual.',
    (c) => {
      const tag = [9, 2, 8, 0, 4, 17, 1, 12][biome?.id] ?? 10;
      const k = paintType[tag], origin = movePoint(p);
      const list = groups(c.target, c.amount, 100, 520);
      earlyField(c.key, 6, 'gem', p, 45, 0.6 + c.amount * 0.07, null, {
        startHit: Infinity,
        motion(z) { z.x = p.x; z.y = p.y - 55; },
        paint(g, z) {
          pulseArc(g, z.x, z.y, z.r, 0, TAU, '#ffdf7a', 3);
          crown(g, z, 'gem', k, z.r, c.amount, clock * 4, 23);
        },
      });
      for (let i = 0; i < c.amount; i++) {
        const dir = list[i] ? angle(origin, list[i]) : clock + i * TAU / c.amount;
        const length = 500 * c.size;
        later(0.45 + i * 0.07, () => {
          earlyBeam(c.key, k, 'gem', origin, dir, length, 18 * c.size, 0.36,
            (e) => c.hit(e, 1, false, origin, false, { k, tag }), { grow: length / 0.096 });
        });
      }
    });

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
    });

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
    });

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
    });

  legend('wickedBlow', 'Wicked Blow', 'DARK', 'strike',
    'Um soco certeiro no alvo mais próximo. O acerto é crítico e lança o alvo para trás.',
    (c) => {
      const aim = nearby(1, p, 440)[0] || c.target;
      const start = offsetAt(aim, angle(aim, p), 52);
      effect('beam', start, c.k, 57, 0.18, angle(start, aim), 14);
      burst(aim.x, aim.y, c.k, 41, 12);
      c.hit(aim, 1.5, true);
    });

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
    });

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
    });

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
    });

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
    });

  legend('retaliate', 'Retaliate', 'NORMAL', 'slash',
    'Dois cortes em X atravessam os inimigos. A força aumenta até o dobro conforme você perde PV.',
    (c) => {
      const at = movePoint(c.target);
      const mult = 2 - clamp(p.hp / p.max, 0, 1);
      for (const side of [-1, 1])
        seam(c, at, c.a + side * 0.785, 176 * c.size, 16, side < 0 ? 0.1 : 0.17, mult * 0.75);
    });

  legend('secretSword', 'Secret Sword', 'FIGHTING', 'slash',
    'O chifre vira uma espada d’água e varre um arco amplo. Se ganhar uma segunda lâmina, ela corta na direção oposta.',
    (c) => {
      for (let j = 0; j < c.amount; j++) {
        later(j * 0.14, () => {
          countCast(c);
          sweep({ ...c, k: 2 }, 2.75, 265 * c.size, 17, 0.38);
        });
      }
    });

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
    });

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
    });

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
    });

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
    });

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
    });

  legend('bleakwindStorm', 'Bleakwind Storm', 'FLYING', 'shot',
    'Rajadas geladas atravessam a horda, empurram e podem desacelerar. O vento a favor acelera você e seus golpes.',
    (c) => {
      addBoost(9, 1.15);
      for (let i = 0; i < c.amount; i++) {
        const b = c.fire(c.a + (i - (c.amount - 1) / 2) * 0.19, 1, 475, Infinity, 14);
        b.icon = 'wing';
        b.k = 2;
      }
    });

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
    });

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
    });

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
    });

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
    });
})();
