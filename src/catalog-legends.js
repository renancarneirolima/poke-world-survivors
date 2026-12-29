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
  extraIcons.dex_knuckle = [
    '    aaaa', '  aadeeda aa', ' aeeddddaadea', ' adcccddaadda',
    ' aacccaacdda', 'aeeaccddccca', 'addacccaabba', 'accaaaaccbba',
    'abbdddcacbba', ' abccccbbba', '  abbbbbba', '   aaaaaa',
  ];
  function empower(c, stats, time = c.duration) {
    (p.legendBuffs ??= {})[c.key] = { stats, until: clock + time };
  }
  // Alcance de ativação independente da área de contato. Assim, um chefe
  // distante não gasta a recarga quando um selvagem já está perto de nós.
  const range = {
    whirlwind: 440, sacredFire: 520, scorchingSands: 347, dragonAscent: 480,
    mistBall: 480, wish: 510, darkVoid: 460, teraStarstorm: 520, thunderclap: 360,
    rockWrecker: 460, telekinesis: 420, coreEnforcer: 480, sunsteelStrike: 520,
    wickedBlow: 340, crushGrip: 480, spacialRend: 520, hyperspaceFury: 480, plasmaFists: 340,
    thunderCage: 440, bleakwindStorm: 440, nastyPlot: 480, sandsearStorm: 400,
  };
  const scaled = {
    originPulse: 300, roarOfTime: 460, lusterPurge: 360, snowscape: 184,
    electricTerrain: 192, burningBulwark: 178, aquaRing: 148, glaciate: 216,
    metalBurst: 196, secretSword: 300, ivyCudgel: 136, springtideStorm: 104,
    iceBurn: 330, moongeistBeam: 380, retaliate: 124, dragonEnergy: 420,
  };
  function legend(id, name, type, shape, text, cast) {
    const reach = scaled[id] ? s => scaled[id] * s.area : range[id] || 470;
    catalogMove('legend', id, name, type, shape, text, cast, reach);
    extraMoves['dex_' + id].onForget = () => {
      if (p.legendBuffs) delete p.legendBuffs['dex_' + id];
      if (id === 'metalBurst') p.receivedHits = 0;
      if (id === 'telekinesis') {
        for (const z of p.moveFields || []) if (z.key === 'dex_telekinesis') z.release?.();
      }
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
  function sweep({ key, k, a, size, hit }, span, range, width, duration, repeat, direction, power = 1) {
    const arc = span * (direction ?? countCastDirection(key));
    earlyField(key, k, 'star', p, width * size, duration, (e, z) => hit(e, power, false, z), {
      span: range, angle: a - arc / 2,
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
        catalogMotion.legend(g, z, arc);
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
        catalogMotion.falling(g, z, c.size);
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
            paint(g, z) { legendLook.cyclone(g, z); },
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
        phoenix.drawMachine = (g, b) => legendLook.wings(g, b);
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
          for (let j = 0; j < 12; j++) {
            const dir = clock * 1.6 + TAU * j / 12;
            pulseArc(g, z.x, z.y, z.r * 0.94, dir, dir + 0.29, '#81ffff', 5);
            const m = offsetAt(z, dir, z.r);
            stamp(g, 'drop', 2, m.x, m.y, 19, dir + Math.PI / 2);
          }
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
            pulseArc(g, z.x, z.y, arc - 14, a - span / 2, a + span / 2, '#ca511e70', z.r * 1.4);
            pulseArc(g, z.x, z.y, arc, a - span / 2, a + span / 2, '#f9b94799', z.r * 1.7);
            pulseArc(g, z.x, z.y, arc + 10, a - span / 2, a + span / 2, '#ffed9e', 4);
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
          pulseArc(g, z.x, z.y, z.r * 0.83, 0, TAU, '#8e96ec9d', 3);
          g.translate(z.x, z.y);
          for (let i = 0; i < 12; i++) {
            g.rotate(TAU / 12);
            const h = i % 3 ? 7 : 14;
            rect(g, z.r - h, -2, h, 4, i % 3 ? '#d6b3ff' : '#fff');
          }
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
              for (let i = 0; i < 7; i++) {
                const a = i * TAU / 7 + clock * 0.73;
                const q = offsetAt(z, a, z.r * (0.42 + 0.19 * Math.cos(i * 2 + clock * 3)));
                oval(g, q.x, q.y, 0.42 * z.r, 0.31 * z.r, i % 2 ? '#f5ebff56' : '#ffa5c950');
                if (Math.cos(clock * 4 + i) > 0.8) legendLook.spark(g, q.x, q.y, 5, '#fb6586');
              }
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
      launchHalo(c, 'dex_boulder', 60 * c.size, 14, 0.5, 0.04, 1.2, 0);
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
          if (full) {
            g.translate(0, -25 * (clock - z.born));
            glow(g, z.x, z.y, z.r * 2.5, 6, 0.78);
            pulseArc(g, z.x, z.y, z.r + 2, 0, TAU, '#ffa1d2', 3);
          }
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
              const left = z.until - clock;
              if (left < 0.42 && Math.floor(23 * left) % 2) disk(g, z.x, z.y, z.r, '#e3ffffdf');
              stamp(g, 'gem', 2, z.x, z.y, z.r * 1.8, clock * 2);
              legendLook.spark(g, z.x + Math.cos(clock * 6) * z.r, z.y - z.r * 0.5, 5);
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
          for (let i = 0; i < 6; i++) {
            g.rotate(TAU / 6);
            const phase = clock * 12 + i * 4;
            g.save();
            g.translate(z.r * 0.45, 0);
            g.globalAlpha *= 0.48;
            legendLook.bolt(g, z.r * 0.55, 10, phase, 3, '#ffd034');
            g.restore();
            legendLook.spark(g, z.r, 0, 7 + 2 * Math.cos(phase), '#ffdc4f');
          }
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
              for (const side of [-1, 1])
                stamp(g, 'wing', 1, z.x + side * z.r * 0.63, z.y - 14, 0.71 * z.r, side * 0.7);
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
          for (let i = 0; i < 7; i++) {
            const a = clock * 1.3 + TAU * i / 7;
            const q = offsetAt(z, a, z.r);
            stamp(g, 'dex_boulder', 6, q.x, q.y - 8, 23, a);
            legendLook.spark(g, q.x, q.y - 8, 3 + 2 * Math.sin(clock * 10 + i), '#ff8d27');
          }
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
            if (head) for (const side of [-1, 1]) {
              pulseArc(g, p.x, p.y, r + side * 7, z.angle - 0.93, z.angle, side < 0 ? '#fff' : '#a97bdc', 4);
            }
            stamp(g, 'drop', 2, z.x, z.y, head ? 46 : 24, z.angle + Math.PI);
            legendLook.spark(g, z.x + 9 * Math.sin(clock * 12), z.y - 6, 5, '#adfffc');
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
        catalogLob(c, at, 0.55, 'dex_boulder', 102, () => {
          c.circle(at, 72);
          shake = Math.max(shake, 3);
          fracture(c, at, 72 * c.size);
          earlyField(c.key, 6, 'dex_boulder', at, 34 * c.size, c.duration, (e, z) =>
            c.hit(e, 0.55, false, z), {
              interval: 0.6,
              motion(z, t) { Object.assign(z, offsetAt(at, dir, t * c.stats.speed * unitScale)); },
              paint(g, z) { stamp(g, 'dex_boulder', 6, z.x, z.y, z.r * 2, (clock - z.born) * 6); },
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
          const f = (clock - z.born) / c.duration;
          for (let i = 0; i < 12; i++) {
            const a = TAU * i / 12;
            const q = offsetAt(z, a, z.r * 0.94);
            stamp(g, 'iceLance', 2, q.x, q.y, 12 + 28 * f, a);
            const dust = offsetAt(z, a + clock, z.r * ((i * 0.38 + f) % 1));
            legendLook.spark(g, dust.x, dust.y, 4);
          }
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
        paint(g, z) {
          const ring = 28 + (clock - z.born) * 47;
          pulseArc(g, z.x, z.y, ring, 0, TAU, recent > 2 ? '#ff704d' : '#9eaccb', 9);
          crown(g, z, 'gem', recent > 2 ? 1 : c.k, ring, 6 + recent, clock * 4, 17);
        },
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
        freezeFoe(e, c.duration + 0.15, 'lift');
        const lift = earlyField(c.key, 3, null, e, e.r + 13, c.duration, null, {
          startHit: Infinity,
          release() {
            if (!e.big) e.flyLift = 0;
            this.dead = true;
          },
          motion(z, t) {
            if (e.hp <= 0) return z.release();
            Object.assign(z, movePoint(e));
            if (!e.big) e.flyLift = Math.max(0, 32 * Math.sin(Math.PI * t / c.duration));
          },
          paint(g, z) {
            const h = e.flyLift || 0;
            g.save();
            g.translate(p.x, p.y - 8);
            g.rotate(Math.atan2(z.y - h - p.y, z.x - p.x));
            g.globalAlpha *= 0.56;
            legendLook.bolt(g, Math.hypot(z.x - p.x, z.y - h - p.y), 10, clock * 9, 3, '#a355ff');
            g.restore();
            for (let j = 0; j < 3; j++)
              oval(g, z.x, z.y - h - j * 7, z.r, 5, j === 1 ? '#e451ee6e' : '#dfbaff61');
          },
        });
        later(c.duration - 0.05, () => {
          lift.release();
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
      const tag = p.passive === 'multitype' ? legendTraits.territory() : [9, 2, 8, 0, 4, 17, 1, 12][biome?.id] ?? 10;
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

  // Um feixe por grupo. A zona ativa avança do núcleo à ponta e os
  // acertos ficam no feixe, de modo que um alvo só seja atingido uma vez.
  function nihilLight(c) {
    const origin = { x: p.x, y: p.y - 8*unitScale };
    const reach = 230*unitScale*c.size, radius = 10*unitScale*c.size;
    const points = groups(c.target,c.amount,110*unitScale,reach);
    for (let j = 0; j < c.amount; j++) {
      const heading = points[j] ? angle(origin,points[j]) : p.angle + (j - (c.amount-1)/2)*.5;
      const co = Math.cos(heading), si = Math.sin(heading);
      earlyField(c.key,3,'gem',origin,radius,.60, e => {
        const ward = e.ignoreWard;
        e.ignoreWard = true;
        try { c.hit(e, 1, false, origin); } finally { e.ignoreWard = ward; }
      }, {
        delay: .12*j, angle: heading, sweep: reach/.14, span: 0,
        motion(z, t) {
          const last = z.span;
          z.span = Math.min(1,t/.14)*reach;
          if (z.span > last)
            sliceProps(z.x+last*co,z.y+last*si,z.x+z.span*co,z.y+z.span*si,z.r);
          if (t > .45) z.next = Infinity;
        },
        touch(e,z) {
          const x=e.x-z.x, y=e.y-z.y, d=clamp(x*co+y*si,0,z.span);
          return Math.hypot(x-d*co,y-d*si) <= e.r+z.r;
        },
        paint(g,z) {
          g.translate(z.x,z.y);
          g.rotate(z.angle);
          const time = clock-z.born;
          g.globalAlpha *= Math.min(1, (.60-time)/.15);
          for (let x=0; x<z.span; x+=8) {
            const r = Math.round(radius*(.82+.14*Math.cos(x*.12-time*45)));
            rect(g,x,-r-2,8,2*r+4,'#2b356f');
            rect(g,x,-r,8,2*r,'#52ef9e');
            rect(g,x,-r*.58,8,r*1.16,'#caff68');
            rect(g,x,-3,8,6,'#ffffef');
          }
          for(let x=(time*370)%43;x<z.span;x+=43) {
            const y = Math.round(radius*Math.cos(x*.05));
            rect(g,x,y-3,6,6,'#fff');
            rect(g,x+1,-y-3,4,4,'#9bfcff');
          }
          stamp(g,'gem',0,z.span,0,30,time*5);
        },
      });
    }
  }
  legend('coreEnforcer', 'Core Enforcer', 'DRAGON', 'beam',
    'Desenha um Z de luz sobre o grupo em três traços. Cada traço causa dano e desacelera.',
    (c) => {
      if (p.apex?.active?.id === 'zygarde') return nihilLight(c);
      sites(c, 220, 480).forEach((center, index) => {
        const w = 120 * c.size, h = 76 * Math.min(1.3, c.size);
        const corners = [[-w,-h], [w,-h], [-w,h], [w,h]].map(([x,y]) => ({ x: center.x + x, y: center.y + y }));
        for (let i = 0; i < 3; i++) {
          const from = corners[i], to = corners[i + 1];
          const dir = angle(from, to), length = dist(from, to);
          earlyBeam(c.key, 0, 'gem', from, dir, length, 18 * c.size, 0.79 - i * 0.12,
            (e) => c.hit(e, 1, false, from), {
              delay: 0.2 * index + 0.12 * i, grow: length / 0.12,
              paint(g, z) {
                g.translate(z.x, z.y);
                g.rotate(z.angle);
                rect(g, 0, -z.r, z.span, 2 * z.r, '#9afa7344');
                rect(g, 0, -3, z.span, 6, '#c6ff85');
                for (let d = (clock * 99) % 41; d < z.span; d += 41)
                  stamp(g, 'gem', 0, d, z.r * 0.62 * Math.sin(d * 0.17), 13, clock * 3);
                stamp(g, 'gem', 0, 0, 0, 22, clock * 2);
                stamp(g, 'gem', 0, z.span, 0, 22, clock * 2);
              },
            });
        }
      });
    });

  function nova(c, at, radius, time, power, k, delay, knockback = c.stats.knockback, status = true) {
    earlyField(c.key, k, null, at, 16, time + 0.08, (e, z) =>
      c.hit(e, power, false, z, false, { knockback, status }), {
        delay, ring: true,
        motion(z, t) { z.r = 16 + (radius * c.size - 16) * Math.min(1, t / time); },
      });
  }
  legend('sunsteelStrike', 'Sunsteel Strike', 'STEEL', 'dash',
    'Um cometa de aço atravessa a linha inimiga e explode como um pequeno sol logo depois do alvo.',
    (c) => {
      const start = movePoint(p), aim = groups(c.target, 1, 0, 520)[0];
      const reach = Math.min(460 * Math.max(1, c.size * 0.9), dist(start, aim) + 52);
      const speed = c.stats.speed * unitScale, time = reach / speed;
      for (let j = 0; j < c.amount; j++) {
        const dir = angle(start, aim) + (j - (c.amount - 1) / 2) * 0.6;
        const end = offsetAt(start, dir, reach);
        earlyField(c.key, 6, 'star', start, 26 * c.size, time, (e, z) => c.hit(e, 1, false, z), {
          motion(z, age) { Object.assign(z, offsetAt(start, dir, age * speed)); },
          paint(g, z) {
            for (let i = 4; i >= 0; i--) {
              const q = offsetAt(z, dir, -i * 13);
              stamp(g, i ? 'flame' : 'star', i > 1 ? 1 : 6, q.x, q.y, Math.max(3, z.r * 2 - i * 5), dir + Math.PI / 2);
            }
          },
        });
        nova(c, end, 104, 0.22, 0.8, 6, time);
        later(time, () => burst(end.x, end.y, 6, 90, 18));
      }
    });

  legend('moongeistBeam', 'Moongeist Beam', 'GHOST', 'beam',
    'Um facho de luar varre o campo. A lua no fim do arco continua causando dano.',
    (c) => {
      const reach = 380 * c.size;
      for (let i = 0; i < c.amount; i++) {
        const dir = sweep({ ...c, a: c.a + TAU * i / c.amount }, 1.7, reach, 18, 0.75, 0.25, i % 2 ? -1 : 1);
        const moon = offsetAt(p, dir, reach);
        earlyField(c.key, c.k, 'orb', moon, 52 * c.size, 1.4,
          (e, z) => c.hit(e, 0.5, false, z, false, { knockback: 0 }), {
            delay: 0.75, pool: true, interval: 0.35,
            paint(g, z) {
              disk(g, z.x, z.y, z.r, '#702f9666');
              disk(g, z.x, z.y, z.r * 0.68, '#fae6fa');
              disk(g, z.x + 10, z.y - 9, z.r * 0.62, '#8e68c8');
            },
          });
      }
    });

  function fist(c, at, dir, delay, radius) {
    const from = offsetAt(at, dir, -52);
    effect('mark', at, c.k, radius * c.size, Math.max(0.04, delay));
    earlyField(c.key, c.k, 'dex_knuckle', from, 20, 0.22, null, {
      delay: Math.max(0, delay - 0.12), startHit: Infinity,
      motion(z, t) { Object.assign(z, offsetAt(from, dir, 52 * Math.min(1, t / 0.12))); },
      paint(g, z) {
        catalogMotion.fist(g, z, dir, radius * c.size);
      },
    });
    later(delay, () => {
      burst(at.x, at.y, c.k, radius, 10);
      c.circle(at, radius);
    });
  }
  legend('wickedBlow', 'Wicked Blow', 'DARK', 'strike',
    'Marca os inimigos mais próximos e soca a área ao redor de cada um com força suficiente para empurrá-los.',
    (c) => {
      const list = nearby(c.amount, p, 340);
      for (let i = 0; i < c.amount; i++) {
        const at = movePoint(list[i] || offsetAt(p, c.a, 68));
        fist(c, at, angle(p, at), 0.14 + i * 0.1, 40);
      }
    });

  legend('doubleIronBash', 'Double Iron Bash', 'STEEL', 'orb',
    'Porcas de aço se abrem em leque e voltam até você. Uma pancada no chão atinge a área ao redor do parceiro.',
    (c) => {
      for (let i = 0; i < c.amount; i++) {
        const dir = c.a + (i % 2 ? -1 : 1) * 0.35 * (1 + Math.floor(i / 2)) + (i >= 2 ? Math.PI : 0);
        const b = c.fire(dir, 1, 440, Infinity, 18);
        b.returnAt = 240 * Math.max(1, c.size) / Math.hypot(b.vx, b.vy);
        Object.assign(b, { pathKey: c.key, recall: true, len: 6, icon: 'ring' });
        b.drawMachine = (g, shot) => {
          stamp(g, 'ring', shot.k, shot.x, shot.y, shot.r * 2, shot.age * 6);
          crown(g, shot, 'gem', shot.k, shot.r * 0.85, 6, shot.age * 7, 10);
        };
      }
      later(0.55, () => {
        earlyRing(c.key, c.k, 20, 92 * c.size, 0.2, (e, z) =>
          c.hit(e, 1.2, false, z, false, { knockback: c.stats.knockback * 1.4 }));
        burst(p.x, p.y, c.k, 84, 14);
      });
    });

  legend('crushGrip', 'Crush Grip', 'NORMAL', 'strike',
    'Aperta cinco vezes o inimigo com mais PV restantes. O aperto causa 60% a mais contra chefes e inimigos de elite.',
    (c) => {
      const list = nearby(Infinity, p, 480).filter(inSight).sort((a, b) => b.hp - a.hp);
      if (!list.length) list.push(c.target);
      for (const enemy of list.slice(0, c.amount)) {
        for (let i = 1; i <= 5; i++) later(i * 0.18, () => {
          if (enemy.hp <= 0 || !en.includes(enemy)) return;
          for (const side of [-1, 1])
            effect('cut', offsetAt(enemy, side * Math.PI / 2, 22), c.k, 30 * c.size, 0.18, -side * Math.PI / 2, 15);
          c.hit(enemy, enemy.big || enemy.elite ? 1.6 : 1);
        });
      }
    });

  legend('spacialRend', 'Spacial Rend', 'DRAGON', 'slash',
    'Fendas finas se abrem em cortes paralelos. No nível 4, escolha cortes cruzados ou fendas duradouras que puxam os inimigos.',
    (c) => {
      const aim = groups(c.target, 1, 0, 520)[0];
      const dir = angle(p, aim) + Math.PI / 2 + (countCast(c) % 4 - 1.5) * 0.18;
      const vacuum = fork(c, 1), length = 480 * c.size;
      for (const direction of fork(c, 0) ? [dir, dir + Math.PI / 2] : [dir]) {
        for (let i = 0; i < c.amount; i++) {
          const center = offsetAt(aim, direction + Math.PI / 2, (i - (c.amount - 1) / 2) * 52 * c.size);
          const from = offsetAt(center, direction, -length / 2);
          effect('beam', from, c.k, length, 0.32, direction, 1.5);
          earlyField(c.key, c.k, null, center, length / 2, vacuum ? 0.9 : 0.08,
            (e) => c.hit(e, 1, false, center), {
              delay: 0.32, interval: vacuum ? 0.3 : 0, checked: true,
              touch(e) {
                const diff = angle(center, e) - direction;
                return Math.abs(Math.cos(diff) * dist(center, e)) <= length / 2 + e.r &&
                  Math.abs(Math.sin(diff) * dist(center, e)) <= 16 * c.size + e.r;
              },
              paint(g, z) {
                g.translate(from.x, from.y);
                g.rotate(direction);
                const width = c.size * (13 + Math.sin(clock * 26) * 3);
                rect(g, 0, -width, length, 2 * width, '#963fbba5');
                rect(g, 0, -2, length, 4, '#fff0fd');
                for (let d = 12; d < length; d += 37)
                  stamp(g, 'gem', z.k, d, width * Math.sin(clock * 7 + d), 16, clock);
              },
            });
          later(0.32, () => {
            const end = offsetAt(center, direction, length / 2);
            sliceProps(from.x, from.y, end.x, end.y, 16 * c.size);
            if (!vacuum) return effect('beam', from, c.k, length, 0.35, direction, 14 * c.size);
            ongoingMove(c.key, 0.9, (dt) => {
              const x = Math.cos(direction), y = Math.sin(direction);
              for (const e of en) {
                if (e.hp <= 0) continue;
                const along = clamp((e.x - from.x) * x + (e.y - from.y) * y, 0, length);
                const point = offsetAt(from, direction, along);
                if (dist(e, point) <= 16 * c.size + e.r) pullToCenter(e, point, 220, dt);
              }
            });
          });
        }
      }
    });

  function guided(c, icon, colors, radius, turnRate, life, onHit) {
    const start = movePoint(p), turn = clock * 1.5, r = radius * c.size;
    earlyField(c.key, c.k, null, p, r, 0.35, null, {
      startHit: Infinity, motion(z) { Object.assign(z, movePoint(p)); },
      paint(g, z) {
        const r = z.r * Math.min(1, 0.6 + (clock - z.born) * 3);
        g.translate(z.x, z.y);
        if (icon === 'heart') g.scale(1, 0.72);
        for (let i = 0; i < 12; i++) {
          const a = clock * 3 + i * TAU / 12;
          const tint = colors[i % colors.length];
          pulseArc(g, 0, 0, r, a, a + 0.36, tones[tint][3], 3);
          if (i % 3 === 0) stamp(g, icon, tint, r * Math.cos(a), r * Math.sin(a), 17);
        }
      },
    });
    multiple(c.amount, 0.05, (i) => {
      const at = offsetAt(start, turn + i * TAU / c.amount, r);
      const foe = nearby(1, at, 520)[0] || c.target;
      const b = c.fire(angle(at, foe), 1, 400, 1, 12, onHit, at);
      Object.assign(b, { icon, k: colors[i % colors.length], target: foe, turnRate, len: life, seeking: true, pathKey: c.key });
    });
  }
  legend('mysticalPower', 'Mystical Power', 'PSYCHIC', 'orb',
    'Orbes dourados, rosas e azuis perseguem os inimigos. O lançamento aumenta a força dos golpes em 8% por alguns segundos.',
    (c) => {
      empower(c, { might: 0.08 });
      guided(c, 'orb', [6, 4, 5], 60, 9, 2.6);
    });

  legend('retaliate', 'Retaliate', 'NORMAL', 'slash',
    'Desfere dois cortes em sentidos opostos. O dano aumenta conforme você perde PV, até 70% a mais.',
    (c) => {
      const power = 1 + 0.7 * (1 - clamp(p.hp / p.max, 0, 1));
      for (const side of [1, -1]) later(side < 0 ? 0.14 : 0, () =>
        sweep(c, 1.6, 124 * c.size, 16, 0.2, 0, side, power));
    });

  legend('secretSword', 'Secret Sword', 'FIGHTING', 'slash',
    'O chifre vira uma espada d’água e varre um arco amplo. Uma segunda lâmina corta na direção oposta.',
    (c) => {
      const first = countCast(c) % 2 ? -1 : 1;
      for (let j = 0; j < c.amount; j++) later(j ? 0.336 : 0, () =>
        sweep({ ...c, k: 2 }, 2.6, 300 * c.size, 18, 0.42, 0, j % 2 ? -first : first));
    });

  legend('hyperspaceFury', 'Hyperspace Fury', 'DARK', 'strike',
    'Portais dourados se abrem sobre grupos. Cada um lança uma série de socos que podem acumular marcas. A duração aumenta o número de socos.',
    (c) => {
      const count = Math.max(1, Math.round(c.duration));
      sites(c, 140, 480).forEach((center, j) => {
        const time = 0.6 + count * 0.07;
        earlyField(c.key, 6, null, center, 48, time, null, {
          startHit: Infinity,
          paint(g, z) {
            const radius = z.r * Math.min(1, (clock - z.born) / 0.3, (z.until - clock) / 0.3);
            disk(g, z.x, z.y, radius, '#4134668f');
            pulseArc(g, z.x, z.y, radius, 0, TAU, '#ffca5c', 6);
            crown(g, z, 'star', 6, radius, 5, clock * 3, 14);
          },
        });
        for (let i = 0; i < count; i++) {
          const dir = clock + j * 1.3 + TAU * i / count;
          const at = offsetAt(center, dir, 18 + 5 * (i % 5));
          at.y = center.y + (at.y - center.y) * 0.7;
          fist(c, at, dir, 0.3 + i * 0.07, 26);
        }
      });
    });

  legend('heartSwap', 'Heart Swap', 'PSYCHIC', 'orb',
    'Corações enfraquecem os alvos e aumentam sua força em 12% por três segundos. No nível 4, escolha confusão ou cura de 1% dos PV por acerto.',
    (c) => guided(c, 'heart', [4, 3], 44, 8, 2.4, (e) => {
      empower(c, { might: 0.12 }, 3);
      if (fork(c, 0) && e.hp > 0) confuseFoe(e, 1.6);
      if (fork(c, 1)) heal(p.max * 0.01);
    }));

  legend('diamondStorm', 'Diamond Storm', 'ROCK', 'storm',
    'Um anel de diamantes reforça a defesa. As pedras se soltam em sequência e atravessam até dois alvos cada.',
    (c) => {
      empower(c, { armor: 1 });
      const start = movePoint(p), turn = clock * 2.3;
      for (let i = 0; i < c.amount; i++) {
        const dir = turn + i * TAU / c.amount;
        const at = offsetAt(start, dir, 36 * c.size);
        const wait = 0.22 + i * 0.025;
        earlyField(c.key, i % 2 ? 4 : 2, 'gem', at, 11 * c.size, wait, null, { startHit: Infinity });
        later(wait, () => {
          const b = c.fire(dir + 0.35, 1, 340, 2, 10, null, at);
          b.icon = 'gem';
          b.k = [4, 2, 3][i % 3];
          b.len = 1.4;
        });
      }
    });

  legend('plasmaFists', 'Plasma Fists', 'ELECTRIC', 'strike',
    'Golpeia grupos próximos em sequência. Cada soco pode paralisar e solta uma segunda descarga em volta do impacto.',
    (c) => {
      const list = groups(c.target, c.amount, 52, 340);
      for (let i = 0; i < c.amount; i++) {
        const at = list[i] || offsetAt(p, c.a + (i - (c.amount - 1) / 2) * 0.5, 92);
        const dir = angle(p, at);
        fist(c, at, dir, i * 0.11, 30);
        nova(c, at, 60, 0.12, 0.45, 6, 0.04 + i * 0.11, 20, false);
      }
    });

  function paintMaskBurst(g, z) {
    const t = (clock - z.born) / (z.until - z.born);
    const lift = z.r * 4 * t * (1 - t);
    glow(g, z.x, z.y, z.r * 1.3, z.k, 0.75 * (1 - t));
    stamp(g, z.icon, z.k, z.x, z.y - lift, z.r * (1.4 - t));
    if (lightEffects()) return;
    for (const side of [-1, 1]) {
      const dx = side * z.r * (0.28 + t);
      stamp(g, z.icon, z.k, z.x + dx, z.y - lift * 0.48, z.r * 0.61, side * t * 3);
    }
  }
  function maskBursts(c, center) {
    const icon = { 0: 'leaf', 1: 'flame', 2: 'drop', 17: 'gem' }[p.maskType];
    const scale = unitScale * c.size;
    for (let i = 0; i < 6; i++) {
      const a = c.a + i * TAU / 6;
      const at = { x: center.x + 40 * scale * Math.cos(a), y: center.y + 32 * scale * Math.sin(a) };
      const delay = 0.22 + 0.03 * i;
      // Os fragmentos continuam visíveis após a janela de dano.
      earlyField(c.key, c.k, icon, at, 13 * scale, 0.42,
        (e, z) => c.hit(e, 0.6, false, z, false, { knockback: c.stats.knockback * 0.5 }),
        { delay, endHit: clock + delay + 0.1, paint: paintMaskBurst });
    }
  }
  legend('ivyCudgel', 'Ivy Cudgel', 'GRASS', 'strike',
    'Varre a frente com a clava e bate no chão. O segundo caminho inverte o arco. Ogerpon Terastalizada causa seis explosões do tipo da máscara ao redor do impacto.',
    (c) => {
      const center = offsetAt(p, c.a, 92.8 * c.size);
      sweep(c, 2.2, 116 * c.size, 20, 0.16, 0, fork(c, 1) ? -1 : 1);
      nova(c, center, 56, 0.1, 1, c.k, 0.16);
      if (p.pathLegend === 'ogerpon' && battleForms.element() >= 0) maskBursts(c, center);
      later(0.16, () => {
        effect('root', center, c.k, 56 * c.size);
        burst(center.x, center.y, c.k, 47 * c.size, 9);
      });
    });

  legend('thunderCage', 'Thunder Cage', 'ELECTRIC', 'field',
    'Grades elétricas atraem inimigos e podem paralisá-los. Sua velocidade fortalece as descargas em até 80%. Ao andar, você deixa faíscas no chão.',
    (c) => {
      const power = 1 + clamp((walkSpeed() / unitScale - 68) * 0.012, 0, 0.8);
      let last = p.expedition?.distance ?? p.trainingWalked ?? 0;
      ongoingMove(c.key, fork(c, 1) ? 4 : 2, () => {
        const d = p.expedition?.distance ?? p.trainingWalked ?? 0;
        if (d - last < 28) return;
        last = d - (d - last) % 28;
        earlyField(c.key, 6, 'star', movePoint(p), 14 * c.size, 0.9,
          (e, z) => c.hit(e, 0.6 * power, false, z), { interval: 0.4, pool: true });
      });
      for (const center of sites(c, 160, 440)) {
        const radius = 68 * c.size;
        ongoingMove(c.key, c.duration, (dt) => {
          for (const e of en) if (dist(center, e) <= e.r + radius) pullToCenter(e, center, 70, dt);
        });
        earlyField(c.key, c.k, 'ring', center, radius, c.duration, (e, z) =>
          c.hit(e, power, false, z), {
          interval: 0.35,
          paint(g, z) {
            disk(g, z.x, z.y, z.r, '#f6c62329');
            pulseArc(g, z.x, z.y, z.r, 0, TAU, '#eabb46', 3);
            const bars = lightEffects() ? 6 : 10;
            for (let i = 0; i < bars; i++) {
              const dx = ((2 * i + 1) / bars - 1) * z.r, length = Math.sqrt(z.r * z.r - dx * dx);
              legendLook.spark(g, z.x + dx, z.y + length, 4 + 2 * Math.sin(clock * 13 + i), '#ffe13d');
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
    'Concentra um feixe sobre a multidão. Com poucos PV, a potência cai até 40%. No segundo caminho, uma mordida atinge a ponta do feixe.',
    (c) => {
      const power = 0.4 + 0.6 * clamp(p.hp / p.max, 0, 1);
      const origin = movePoint(p), dir = angle(origin, groups(c.target, 1, 0, 520)[0]);
      const reach = 420 * c.size;
      for (let i = 0; i < c.amount; i++) {
        const a = dir + (i - (c.amount - 1) / 2) * 0.32;
        const at = offsetAt(origin, a, reach);
        effect('beam', origin, c.k, reach, 0.32, a, 2);
        earlyBeam(c.key, c.k, 'gem', offsetAt(origin, a, 36), a, reach - 36, 26 * c.size, 0.12,
          (e) => c.hit(e, power, false, origin), { delay: 0.32 });
        later(0.32, () => {
          effect('beam', origin, c.k, reach, 0.3, a, 26 * c.size);
          shake = Math.max(shake, 3);
        });
        if (fork(c, 1)) later(0.42, () => {
          c.circle(at, 68, 0.8 * power);
          for (const side of [-1, 1]) effect('cut', at, c.k, 54 * c.size, 0.3, a + side * 1.48, 15);
        });
      }
    });

  legend('bleakwindStorm', 'Bleakwind Storm', 'FLYING', 'shot',
    'Rajadas geladas atravessam a horda, empurram e podem desacelerar. O vento a favor acelera você e reduz a recarga dos golpes.',
    (c) => {
      const origin = movePoint(p);
      empower(c, { speed: 14, cooldown: -0.06 });
      for (let i = 0; i < c.amount; i++) {
        const dir = c.a + (i - (c.amount - 1) / 2) * 1.3 / Math.max(1, c.amount - 1);
        later(i % 2 * 0.05, () => {
          const b = c.fire(dir, 1, 480, Infinity, 18, null, origin);
          b.len = 1.1;
          b.drawMachine = (g, z) => {
            g.save();
            g.translate(z.x, z.y);
            g.rotate(dir);
            const r = z.r * 1.18;
            pulseArc(g, -r * 0.56, 0, r, -1.38, 1.38, '#206986', 11);
            pulseArc(g, -r * 0.56, 0, r, -1.32, 1.32, '#beffff', 6);
            for (let i = 0; i < 6; i++) {
              const x = -8 - (i * 11 + z.age * 79) % 42;
              legendLook.spark(g, x, r * 0.67 * Math.sin(4.4 * i + z.age * 9), 3, '#abddff');
            }
            g.restore();
          };
        });
      }
    });

  legend('nastyPlot', 'Nasty Plot', 'ELECTRIC', 'storm',
    'Aumenta a força em 12% por três segundos e chama nuvens de raios. Na chuva caem o dobro de raios, em intervalos menores.',
    (c) => {
      const wet = sky?.id === 'rain';
      const count = Math.round(c.duration) * (wet ? 2 : 1), beat = wet ? 0.175 : 0.28;
      empower(c, { might: 0.12 }, 3);
      sites(c, 180, 480).forEach((at, j) => {
        earlyField(c.key, 5, 'orb', at, 88, 0.95 + count * beat, null, {
          startHit: Infinity,
          paint(g, z) {
            g.translate(z.x, z.y - 130);
            for (let i = -2; i <= 2; i++) {
              const h = Math.abs(i) * 5 + 4 * Math.cos(clock * 4 + i);
              oval(g, i * 19, h, 22, 17, wet ? '#563480' : '#4b4c72');
              oval(g, i * 19, h - 6, 19, 11, wet ? '#8b68ab' : '#777a96');
            }
            if (wet) for (let i = 0; i < 11; i++)
              rect(g, i * 9 - 45, 19 + (clock * 160 + i * 74) % 89, 2, 8, '#b4e0ffbd');
            g.translate(-39, 10);
            legendLook.bolt(g, 78, 7, Math.floor(clock * 18), 4, '#ffb330');
          },
        });
        for (let i = 0; i < count; i++) {
          const q = offsetAt(at, 2.4 * i + j, 18 + (5 * i % 7) * 8);
          q.y = at.y + (q.y - at.y) * 0.7;
          later(0.45 + i * beat, () => lightning(c, q, 26));
        }
      });
    });

  legend('sandsearStorm', 'Sandsear Storm', 'GROUND', 'storm',
    'Dispara rajadas de areia ardente em espiral. Cada braço solta seis projéteis, ou nove no segundo caminho.',
    (c) => {
      const start = movePoint(p), angle0 = c.a + (countCast(c) % 8) * 0.4;
      multiple(fork(c, 1) ? 9 : 6, 0.07, (j) => {
        for (let i = 0; i < c.amount; i++) {
          const dir = angle0 + i * TAU / c.amount + j * 0.42;
          const b = c.fire(dir, 1, 300, Infinity, 14, null, start);
          b.len = 1.6;
          b.drawMachine = (g, z) => {
            stamp(g, 'flame', 1, z.x, z.y, z.r * 2.2, z.angle + Math.PI / 2);
            stamp(g, 'coal', 6, z.x, z.y, z.r * 1.4, z.angle + clock * 6);
            disk(g, z.x, z.y, z.r * 0.38, '#fff4bf');
            for (let i = 0; i < 3; i++) {
              const q = offsetAt(z, z.angle + 0.23 * Math.sin(i * 2.1 + z.age * 11), -13 - (i * 12 + z.age * 103) % 33);
              rect(g, q.x, q.y, 4, 3, i % 2 ? '#ff7e38' : '#ffc855');
            }
          };
        }
      });
    });

  legend('springtideStorm', 'Springtide Storm', 'FAIRY', 'orb',
    'Pétalas giram ao redor de você e podem confundir. Cada uso seguido soma 3% de força, até cinco vezes ou oito no segundo caminho.',
    (c) => {
      const counters = (p.legendCounts ??= {});
      const active = p.legendBuffs?.[c.key]?.until > clock;
      const stacks = active ? Math.min(fork(c, 1) ? 8 : 5, (counters[c.key] || 0) + 1) : 1;
      counters[c.key] = stacks;
      empower(c, { might: stacks * 0.03 }, c.duration + c.stats.cooldown);
      const hits = new WeakMap();
      for (let i = 0; i < c.amount; i++)
        earlyOrb(c.key, c.k, i % 2 ? 'leaf' : 'heart', clock + i * TAU / c.amount, 88 * c.size, 3.2, 16 * c.size,
          c.duration, 0.4, (e, z) => c.hit(e, 1, false, z), { hits });
    });

  legend('iceBurn', 'Ice Burn', 'ICE', 'wave',
    'Carrega um sopro de fogo gelado que deixa três focos ardendo no chão. O sopro causa 30% a mais em inimigos resfriados ou congelados.',
    (c) => {
      const origin = movePoint(p);
      const aim = angle(origin, groups(c.target, 1, 0, 480)[0]);
      effect('mark', origin, 2, 52 * c.size, 0.42);
      for (let j = 0; j < c.amount; j++) {
        const dir = aim + (j - (c.amount - 1) / 2) * 0.7;
        const hits = new WeakMap();
        for (let i = 0; i < 7; i++) {
          const at = offsetAt(origin, dir, 32 + (300 * c.size - 32) * i / 6);
          const r = (22 + 38 * i / 6) * c.size;
          const delay = 0.42 + i * 0.03;
          earlyField(c.key, c.k, null, at, r, 0.3, (e) => {
            const chilled = e.chill > clock || e.frozen > clock;
            c.hit(e, chilled ? 1.3 : 1, false, origin);
          }, {
            delay, hits, endHit: clock + delay + 0.12,
            paint(g, z) {
              disk(g, z.x, z.y, z.r, '#72dcff4a');
              crown(g, z, 'gem', 5, z.r * 0.72, 5, -clock * 3, 17);
              stamp(g, 'flame', 2, z.x, z.y, z.r * 1.5, dir + Math.PI / 2);
            },
          });
          if (i % 2) earlyField(c.key, c.k, 'flame', at, 32 * c.size, c.duration,
            (e, z) => c.hit(e, 0.16, false, z, false, { knockback: 0 }), {
              delay, interval: 0.5,
              paint(g, z) {
                disk(g, z.x, z.y, z.r, '#a2e4ff52');
                crown(g, z, 'flame', 2, z.r * 0.68, 5, z.born + clock, 19);
              },
            });
        }
      }
    });
})();
