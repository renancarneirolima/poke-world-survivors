// Habilidades de famílias. Alvos, deslocamentos e pulsos seguem o relógio da partida.
const familyRange = (reach) => (s) => reach * s.area;
function familyStatus(status, chance, time, power = 0, increment = 0) {
  return { status, chance, time, power, statusChance: [0, [5, increment]] };
}
function familyPriority(foes) {
  const tier = (e) => e.big || e.legend ? 2 : e.alpha || e.elite ? 1 : 0;
  return foes.sort((x, y) => tier(y) - tier(x) || y.max - x.max);
}
function familySiphon(key, e, fraction, impact) {
  const before = e.hp;
  impact();
  // O caminho de drenagem já recebe sua parcela através de pathHit.
  healFromHit(key, before - Math.max(0, e.hp), fraction - moveDrain(key));
}
// A animação pode se prolongar além da janela de contato. Cada instância
// mantém sua lista de acertos mesmo quando o parceiro muda de posição.
function familyMelee(key, k, icon, dir, reach, radius, active, strike, delay = 0) {
  return earlyField(key, k, icon, offsetAt(p, dir, reach), radius, active + 0.12, strike, {
    angle: dir, delay, endHit: clock + delay + active,
    motion(z) { Object.assign(z, offsetAt(p, dir, reach)); },
  });
}
function familySure(key, e, hit, mul = 1) {
  const resistance = Math.min(1, typeFactor(techniques[key].tag, e.types));
  throughWard(e, () => hit(e, mul / resistance));
}
function familyPulse(key, k, center, r, end, time, strike, opt = {}) {
  earlyField(key, k, null, center, r, time + 0.08, strike, {
    ring: true, endHit: clock + time + 1 / 90,
    motion(z, t) {
      Object.assign(z, movePoint(center));
      z.r = r + (end - r) * Math.min(t / time, 1);
    },
    ...opt,
  });
}
function familySwirl(g, z) {
  const age = clock - z.born;
  const tint = tones[z.k];
  oval(g, z.x, z.y, z.r, z.r * 0.57, tint[2] + '46');
  for (let i = 0; i < 24; i++) {
    const h = (i + 1) / 24;
    const a = (h * 3 + age * 1.6) * TAU;
    const span = z.r * (z.flat ? h : 0.24 + 0.74 * h);
    const x = z.x + Math.cos(a) * span;
    const y = z.y + Math.sin(a) * span * 0.55 - (z.flat ? 0 : z.r * h * 1.65);
    rect(g, x - 3, y - 2, 5 + 7 * h, 4, tint[2 + (i % 3)]);
  }
}

catalogMove('family', 'dreamEater', 'Dream Eater', 'PSYCHIC', 'fang', 11, 2.6,
  'Hipnotiza ao redor, depois devora sonhos. Prioriza os adormecidos, acorda com dano triplo e recupera 30% do dano.',
  ({ key, hit, amount, k, size, stats }) => {
    const foes = nearby(Infinity, p, 124 * size);
    effect('ring', p, k, 124 * size, 0.6);
    for (const e of foes) attackStatus(e, stats, stats.damage);
    foes.sort((x, y) => Number(y.sleepUntil > clock) - Number(x.sleepUntil > clock));
    foes.slice(0, amount).forEach((e, i) => {
      later(0.32 + 0.07 * i, () => {
        if (e.hp <= 0) return;
        const asleep = e.sleepUntil > clock;
        effect('cut', e, k, 22 * size, 0.16, angle(e, p), 12);
        familySiphon(key, e, 0.3, () => hit(e, asleep ? 3 : 1, asleep, p, false, { status: false }));
      });
    });
  }, { reach: familyRange(124), paths: 'arc drain burst hunter', tags: ['bite'],
    stats: { amount: [2, [2, 1], [8, 2]], knockback: 20, ...familyStatus('sleep', 0.5, 2.5, 0, 0.15) } });

catalogMove('family', 'forcePalm', 'Force Palm', 'FIGHTING', 'shot', 17, 1.4,
  'A palma atinge de perto. Se o alvo já estava paralisado, uma onda continua atrás dele com 80% da força.',
  ({ key, a, amount, k, hit, size, fire }) => {
    multiple(amount, 0.12, i => {
      const angle = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.55;
      const palm = offsetAt(p, angle, 32 * size);
      effect('cut', palm, k, 29 * size, 0.21, angle, 15);
      earlyField(key, k, 'dex_strike', palm, 24 * size, 0.1, (e, z) => {
        const charged = e.paralyzedUntil > clock;
        hit(e, 1, false, z);
        if (charged) {
          const from = movePoint(e);
          later(0.05, () => {
            const shot = fire(angle, 0.8, 460, Infinity, 18, null, from);
            shot.hit.add(e.uid);
            shot.len = 0.34;
            shot.icon = 'dex_wave';
          });
        }
      }, { motion: z => Object.assign(z, offsetAt(p, angle, 32 * size)) });
    });
  }, { reach: familyRange(56), paths: 'arc echo execute burst', tags: [],
    stats: { knockback: 60, amount: [1, [6, 1]], ...familyStatus('paralysis', 0.3, 1.6, 0, 0.15) } });

catalogMove('family', 'dig', 'Dig', 'GROUND', 'dash', 30, 4.5,
  'Entra na terra e escapa da perseguição. Emerge sob o maior alvo próximo, com prioridade para chefes.',
  ({ key, k, duration, stats, size, hit }) => {
    if (p.hidden || p.flight || p.protectUntil > clock || p.thornsUntil > clock) return;
    const time = Math.min(duration, Math.max(0.1, stats.cooldown * 0.5 - 0.45));
    p.flight = { at: clock, until: clock + time, prior: clock + Math.max(0, p.inv || 0), dig: true };
    p.hidden = true;
    p.inv = Math.max(p.inv || 0, time);
    burst(p.x, p.y, k, 29, 10);
    earlyField(key, k, null, p, 23, time, null, {
      startHit: Infinity,
      motion: (z) => Object.assign(z, movePoint(p)),
      paint(g, z) {
        oval(g, z.x, z.y, z.r, 9, '#693e2d');
        for (let i = 0; i < 12; i++) {
          const a = clock * 5 + i * TAU / 12;
          const at = offsetAt(z, a, z.r);
          rect(g, at.x, z.y + (at.y - z.y) * 0.45, 6, 4, i % 2 ? '#e2ad64' : '#a27556');
        }
      },
    });
    later(time, () => {
      if (!p.flight?.dig) return;
      clearClimateMove('fly');
      const to = familyPriority(nearby(Infinity, p, 320))[0];
      if (to) {
        p.x = to.x;
        p.y = to.y;
        if (!p.training) settleTerrain(p);
      }
      p.inv = Math.max(p.inv || 0, 0.45);
      burst(p.x, p.y, k, 72, 18);
      earlyRing(key, k, 20, 104 * size, 0.2, (e, z) => hit(e, 1, false, z), { fixed: true });
      shake = Math.max(3, shake || 0);
    });
  }, { reach: 320, paths: 'trail burst arc hunter', stats: { duration: 0.9, knockback: 120 } });

catalogMove('family', 'twister', 'Twister', 'DRAGON', 'storm', 8, 3.8,
  'Os funis percorrem a arena e voltam na sua direção quando se afastam. Cada um puxa os inimigos que toca.',
  ({ key, k, hit, amount, duration, size, a, stats }) => {
    for (let i = 0; i < amount; i++) {
      let dir = a + i * TAU / amount;
      earlyField(key, k, null, p, 26 * size, duration, (e, z) => hit(e, 1, false, z), {
        interval: 0.3, delay: i * 0.15, paint: familySwirl,
        motion(z, t) {
          const dt = t - (z.age || 0);
          z.age = t;
          dir += (runRandom() - 0.5) * 5 * dt;
          if (dist(z, p) > 180) {
            const toward = angle(z, p) - dir;
            dir += Math.atan2(Math.sin(toward), Math.cos(toward)) * Math.min(1, 4 * dt);
          }
          Object.assign(z, offsetAt(z, dir, (stats.speed || 55) * unitScale * dt));
          for (const e of en)
            if (e.hp > 0 && dist(z, e) <= z.r + e.r) pullToCenter(e, z, 150 * size, dt);
        },
      });
    }
  }, { reach: familyRange(192), paths: 'vortex arc drain burst',
    stats: { duration: [3.5, [6, 0.45]], amount: [1, [3, 1], [8, 1]], knockback: 10 } });

catalogMove('family', 'sandTomb', 'Sand Tomb', 'GROUND', 'field', 6, 6,
  'A areia gira junto de você, arranha a cada 0,45 s, atrasa os inimigos e reduz pela metade o dano de contato.',
  ({ key, k, hit, size, duration }) => {
    const live = p.moveFields?.find(z => z.key === key && !z.dead && z.until > clock);
    const strike = (e, z) => {
      hit(e, 1, false, z);
      setModifier(e, { status: 'weaken', time: 0.55, power: 0.5 });
    };
    if (live) {
      Object.assign(live, { r: 76 * size, until: clock + duration, strike });
      return;
    }
    earlyField(key, k, null, p, 76 * size, duration, strike,
      { interval: 0.45, flat: true, paint: familySwirl, motion: z => Object.assign(z, movePoint(p)) });
  }, { reach: familyRange(108), paths: 'vortex arc cruel burst',
    stats: { duration: [4, [5, 0.5]], ...familyStatus('slow', 1, 0.6, 0.3) } });

catalogMove('family', 'meteorMash', 'Meteor Mash', 'STEEL', 'star', 16, 1.8,
  'Punhos de metal caem adiante da horda. Cada acerto soma 6% ao próximo ataque, até 60%. Sofrer dano zera o bônus.',
  ({ key, k, hit, size, amount }) => {
    const last = p.recentHits?.at(-1);
    if (p.mashWound !== last) p.mashChain = 0;
    p.mashWound = last;
    const mult = 1 + 0.06 * (p.mashChain || 0);
    const foes = nearby(amount, p, 400);
    for (let i = 0; i < amount && foes.length; i++) {
      const e = foes[i];
      const point = e
        ? offsetAt(e, angle(e, p), Math.min((e.s || 0) * 0.42, dist(p, e) * 0.5))
        : offsetAt(p, angle(p, foes[0]) + (runRandom() - 0.5) * 0.6, 90 + 65 * runRandom());
      const delay = i * 0.14;
      earlyField(key, k, 'dex_strike', point, 0, 0.42, null, {
        delay, startHit: Infinity,
        paint(g, z) {
          const t = (z.until - clock) / 0.42;
          stamp(g, 'dex_strike', k, z.x - 75 * t, z.y - 165 * t, 46 * size, -0.4);
          for (let j = 1; j < 4; j++)
            stamp(g, 'star', 6, z.x - 75 * t - 7 * j, z.y - 165 * t - 15 * j, 21 - 4 * j);
        },
      });
      earlyDrop(key, k, 'star', point, 28 * size, 0.42 + delay, (foe, z) => {
        hit(foe, mult, false, z);
        p.mashChain = Math.min(10, (p.mashChain || 0) + 1);
      }, { life: 0.08 });
    }
  }, { reach: 400, paths: 'vortex burst arc hunter', tags: ['punch'],
    stats: { knockback: 70, amount: [1, [3, 1], [8, 1]] } });

catalogMove('family', 'zenHeadbutt', 'Zen Headbutt', 'PSYCHIC', 'dash', 20, 1.3,
  'Dá um salto de cabeça. A pressão psíquica interrompe os inimigos no trajeto por meio segundo.',
  ({ hit, a, target, k, size }) => {
    effect('cut', p, k, 54 * size, 0.16, a, 18);
    moveLunge(a, Math.min(92, dist(p, target) + 8), {
      time: 0.12, inv: 0.24, radius: 22 * size, hit: (e) => hit(e),
    });
  }, { reach: (s) => Math.min(144, 92 + 22 * s.area), paths: 'arc burst execute hunter',
    stats: { knockback: 110, ...familyStatus('sleep', 1, 0.5) } });

catalogMove('family', 'foulPlay', 'Foul Play', 'DARK', 'slash', 13, 1.8,
  'Garras ilusórias escolhem os golpes de contato mais fortes e usam essa força contra os donos, até 5×.',
  ({ k, amount, hit, size }) => {
    const foes = nearby(Infinity, p, 300 * size).sort((x, y) => (y.contact || 9) - (x.contact || 9));
    foes.slice(0, amount).forEach((e, i) => {
      effect('mark', e, k, 26 * size, 0.18);
      later(0.18 + 0.09 * i, () => {
        if (e.hp <= 0) return;
        effect('cut', e, k, 29 * size, 0.2, angle(e, p), 18);
        hit(e, clamp((e.contact || 9) / 9, 0.75, 5));
      });
    });
  }, { reach: familyRange(300), tags: [], paths: 'arc echo burst hunter',
    stats: { amount: [1, [2, 1], [6, 1]], knockback: 30 } });

catalogMove('family', 'bodySlam', 'Body Slam', 'NORMAL', 'dash', 22, 3.5,
  'Avança até a maior concentração de inimigos próximos e aterrissa numa onda que pode paralisar.',
  ({ target, key, hit, k, size }) => {
    const to = denseTarget(nearby(48, p, 240), 68, true) || target;
    effect('mark', to, k, 100 * size, 0.42);
    moveLunge(angle(p, to), Math.min(240, dist(p, to)), {
      time: 0.42, inv: 0.72, done() {
        earlyRing(key, k, 20, 100 * size, 0.2, (e, z) => hit(e, 1, false, z), { fixed: true });
        burst(p.x, p.y, k, 69, 15);
        shake = Math.max(4, shake || 0);
      },
    });
  }, { reach: 240, paths: 'trail arc burst hunter', stats: { knockback: 140, ...familyStatus('paralysis', 0.4, 1.6, 0, 0.2) } });

catalogMove('family', 'dynamicPunch', 'Dynamic Punch', 'FIGHTING', 'strike', 34, 3.2,
  'Carrega o punho por um instante. A pancada explode e confunde os selvagens, que podem trombar entre si.',
  ({ key, a, size, k, hit }) => {
    const r = 48 * size;
    effect('mark', offsetAt(p, a, r), k, 40 * size, 0.2);
    later(0.2, () => {
      const o = offsetAt(p, a, r);
      familyMelee(key, k, 'dex_strike', a, r, 40 * size, 0.07, (e, z) => hit(e, 1, false, z));
      effect('ring', o, k, 40 * size, 0.3);
      burst(o.x, o.y, k, 52, 14);
    });
  }, { reach: familyRange(88), tags: ['punch'], paths: 'trail arc cruel burst',
    stats: { knockback: 180, ...familyStatus('confuse', 1, 2) } });

catalogMove('family', 'rollout', 'Rollout', 'ROCK', 'orb', 5, 5,
  'Rola na direção em que você está virado. Cada impacto dobra a força do próximo até o limite de 5×.',
  ({ key, hit, k, size, duration, stats }) => {
    let power = 1;
    if (p.rolloutUntil > clock) return;
    p.rolloutUntil = clock + duration;
    earlyField(key, k, 'tmBoulder', p, 28 * size, duration, (e, z) => {
      hit(e, power, false, z);
      power = Math.min(5, power * 2);
    }, { interval: 0.5, motion(z, t) {
      const step = (stats.speed || 70) * unitScale * (t - (z.age || 0));
      z.age = t;
      if (!p.dash && !p.lunge && !p.hidden && (p.training || !transit)) {
        Object.assign(p, offsetAt(p, p.angle, step));
        if (!p.training) settleTerrain(p);
      }
      Object.assign(z, movePoint(p));
      z.angle = t * 9;
    } });
  }, { reach: familyRange(128), paths: 'trail drain burst hunter', stats: { knockback: 40, duration: [2, [5, 0.6]] } });

catalogMove('family', 'iceBall', 'Ice Ball', 'ICE', 'orb', 7, 1.6,
  'A bola de neve cresce e dobra o dano a cada acerto até 5×. A partir daí congela quem atravessar.',
  ({ a, amount, fire, hit, size }) => {
    for (let i = 0; i < amount; i++)
      movingShot(fire, [shotAngle(a, i, amount, 0.4), 1, 300, Infinity, 10], (b) => {
        b.len = 1.8;
        let power = 1;
        b.impact = (e) => {
          hit(e, power, false, b, true);
          if (power >= 5) freezeFoe(e, 1.2);
          power = Math.min(5, power * 2);
          b.r = Math.min(26 * size, b.r + 3 * size);
        };
      });
  }, { paths: 'guide rear burst cruel', stats: { amount: [1, [6, 1]], knockback: 30, ...familyStatus('slow', 1, 1, 0.35) } });

catalogMove('family', 'furyCutter', 'Fury Cutter', 'BUG', 'slash', 7, 0.8,
  'Cada corte certeiro fortalece o próximo até 4×. Errar interrompe a sequência.',
  ({ key, hit, a, size, k }) => {
    const steps = p.furyChain || 0;
    p.furyChain = 0;
    earlyField(key, k, null, p, 32 * size, 0.1, e => {
      hit(e, 1 + steps);
      p.furyChain = Math.min(3, steps + 1);
    }, { motion: z => Object.assign(z, offsetAt(p, a, 32 * size)), paint() {} });
    for (let i = 0; i <= steps; i++) effect('cut', p, k, (49 + 7 * i) * size, 0.22, a + (i % 2 ? 1 : -1) * i * 0.16, 13);
  }, { reach: familyRange(64), paths: 'arc drain execute burst', tags: ['slice'], stats: { knockback: 25 } });

// O desenho e o arco de colisão percorrem a mesma faixa. Um alvo só recebe um dano por corte.
function familySweep(key, k, amount, size, aim, reach, strike, gap = 0.28) {
  multiple(amount, gap, i => {
    const sign = i % 2 ? -1 : 1;
    const extent = reach * size;
    earlyField(key, k, null, p, extent, 0.21, strike, {
      sweep: true,
      motion(z, t) {
        Object.assign(z, movePoint(p));
        z.dir = aim + sign * (2.4 * Math.min(1, t / 0.2) - 1.2);
        const tip = offsetAt(p, z.dir, extent);
        sliceProps(z.x, z.y, tip.x, tip.y, 14 * size);
      },
      touch(e, z) {
        const proj = Math.cos(angle(p, e) - z.dir) * dist(e, p);
        return dist(e, offsetAt(p, z.dir, clamp(proj, 20, extent))) <= e.r + 14 * size;
      },
      paint(g, z) {
        for (let n = 5; n >= 0; n--) {
          g.globalAlpha = (6 - n) / 6;
          const dir = z.dir - sign * n * 0.086;
          const tip = offsetAt(z, dir, extent);
          const root = offsetAt(z, dir, 15 * size);
          g.beginPath();
          g.moveTo(root.x, root.y);
          g.lineTo(tip.x, tip.y);
          g.strokeStyle = tones[k][n === 0 ? 4 : 2];
          g.lineWidth = (n ? 7 : 3) * size;
          g.stroke();
          stamp(g, gap < 0.28 ? 'flame' : 'star', k, tip.x, tip.y, 17 * size, dir);
        }
      },
    });
  });
}

catalogMove('family', 'sacredSword', 'Sacred Sword', 'FIGHTING', 'slash', 16, 1.9,
  'A lâmina espectral varre um arco, atravessa escudos e ignora a resistência de tipo.',
  ({ key, a, hit, k, size, amount }) => {
    familySweep(key, k, amount, size, a, 92, e => familySure(key, e, hit));
  }, { reach: familyRange(106), paths: 'trail echo burst hunter', tags: ['slice'],
    stats: { knockback: 70, amount: [1, [6, 1]] } });

catalogMove('family', 'snarl', 'Snarl', 'DARK', 'wave', 10, 2,
  'O rugido salta de alvo em alvo. Cada onda seguinte ganha alcance e mais 15% de impacto.',
  ({ key, k, amount, size, hit, a }) => {
    const used = new Set();
    let from = movePoint(p), heading = a;
    for (let i = 0; i < amount; i++) {
      const foe = nearby(Infinity, from, i ? 220 * size : 340).find((e) => !used.has(e));
      if (foe) used.add(foe);
      const dir = foe ? angle(from, foe) : heading;
      heading = dir;
      const to = foe ? movePoint(foe) : offsetAt(from, dir, 112);
      const source = from;
      const speed = (dist(to, source) + 24) / 0.16;
      earlyField(key, k, 'dex_wave', source, (22 + 4 * i) * size, 0.22,
        e => hit(e, 1.15 ** i, false, source), {
          delay: i * 0.16, angle: dir,
          motion: (z, t) => Object.assign(z, offsetAt(source, dir, t * speed)),
          paint(g, z) {
            for (let j = 0; j < 3; j++) {
              const pos = offsetAt(z, dir, -8 * j);
              g.globalAlpha *= 0.8;
              stamp(g, z.icon, k, pos.x, pos.y, 2 * z.r * (1 - j * 0.15), dir - Math.PI / 2);
            }
          },
        });
      from = to;
    }
  }, { reach: 340, paths: 'arc trail burst cruel', tags: ['sound'], stats: { amount: [3, [3, 1], [8, 1]], knockback: 40 } });

catalogMove('family', 'gigaImpact', 'Giga Impact', 'NORMAL', 'dash', 42, 8,
  'Investida com 35% do dano no trajeto e uma onda de impacto na chegada. A recuperação interrompe a caminhada por um instante.',
  ({ key, a, k, target, hit, size, duration, stats }) => {
    moveLunge(a, Math.min(144, dist(target, p) + 12), {
      time: 0.18, inv: 0.43, radius: 24 * size,
      hit(e) { hit(e, 0.35, false, p, false, { knockback: 0.3 * stats.knockback }); },
      done() {
        earlyRing(key, k, 24, 128 * size, 0.18, (e,z) => hit(e, 1, false, z), { fixed: true });
        burst(p.x, p.y, k, 115, 22);
        shake = Math.max(6, shake || 0);
        p.beamRootUntil = Math.max(p.beamRootUntil || 0, clock + duration / durationScale());
      },
    });
  }, { reach: 220, paths: 'trail arc burst hunter', stats: { knockback: 260 } });

catalogMove('family', 'flail', 'Flail', 'NORMAL', 'wave', 9, 1.2,
  'Gira a cauda em todas as direções. Com poucos PV, o giro ganha pancadas e chega a triplicar o dano.',
  ({ key, k, amount, size, a, hit }) => {
    const lost = 1 - p.hp / p.max;
    const n = amount + Math.min(2, Math.floor(lost * 3));
    multiple(n, 0.075, (i) => {
      const dir = a + (i ? (runRandom() - 0.5) * 3.4 : 0);
      effect('cut', p, k, 65 * size, 0.19, dir, 15);
      familyMelee(key, k, 'dex_strike', dir, 34 * size, 22 * size, 0.08, e => hit(e, 1 + Math.min(2, lost * 2.5)));
    });
  }, { reach: familyRange(56), paths: 'trail drain arc burst', stats: { amount: [3, [6, 1]], knockback: 50 } });

function familyComboCount(amount) {
  const roll = runRandom();
  return (roll < 0.35 ? 2 : roll < 0.7 ? 3 : roll < 0.85 ? 4 : 5) + amount;
}
catalogMove('family', 'boneRush', 'Bone Rush', 'GROUND', 'strike', 10, 1.6,
  'Desfere de duas a cinco pancadas de osso mais uma por unidade de quantidade. A última empurra com força.',
  ({ key, a, k, size, amount, hit, stats }) => {
    const count = familyComboCount(amount);
    multiple(count, 0.1, (i) => {
      const last = i === count - 1;
      const dir = a + (i % 2 ? 0.4 : -0.4);
      effect('cut', p, k, (last ? 54 : 45) * size, 0.15, dir, 16);
      familyMelee(key, k, 'dex_strike', dir, (last ? 40 : 34) * size, (last ? 26 : 22) * size,
        0.07, e => hit(e, 1, false, p, false, { knockback: stats.knockback * (last ? 3 : 0.4) }));
    });
  }, { reach: familyRange(56), paths: 'trail echo burst execute', stats: { knockback: 35, amount: [1, [6, 1]] } });

// Uma invocação usa o nível, a mira e a chave de Metronome. Não ocupa outra vaga nem
// arma os contadores das habilidades naturais do parceiro.
const familyDraws = [
  ['ember', 'gun', 'leaf', 'thunder', 'sludge', 'gust', 'psyshock', 'quake', 'ice',
    'rock', 'pins', 'dragon', 'cannon', 'crunch', 'voice', 'dex_twister', 'dex_dynamicPunch', 'dex_snarl'],
  ['ember', 'orbit', 'gun', 'whirl', 'leaf', 'thunder', 'ice', 'rock', 'gust', 'pins', 'dragon', 'swift'],
];
function familyBreath({ key, a, hit, k, up, amount, size, fire }) {
  const origin = movePoint(p);
  const fan = (aim, count) => {
    for (let j = 0; j < count; j++) {
      const index = j - (count - 1) / 2;
      const dir = aim + index * (up ? 0.18 : 0.2);
      later(Math.abs(index) * (up ? 0.03 : 0.04), () => {
        const b = fire(dir + (runRandom() - 0.5) * 0.16, 1, 340, Infinity, 6, null, origin);
        const speed = 1.1 - runRandom() * (up ? 0.5 : 0.55);
        b.vx *= speed;
        b.vy *= speed;
        b.len = 0.45;
        b.growth = 28 * size;
      });
    }
  };
  if (!up) return fan(a, amount);
  multiple(amount, 0.16, i => fan(a + (i === amount - 1 ? 0 : i % 2 ? 0.3 : -0.3), Math.min(9, 3 + 2 * i)));
  later(amount * 0.16, () => familyPulse(key, k, p, 16, 16 + 128 * size, 0.32,
    (e, z) => hit(e, 1.2, false, z, false, { knockback: 220 })));
}
function familyBasic({ key, a, hit, k, up, amount, size, fire, duration, stats }) {
  const from = movePoint(p);
  if (!up) {
    multiple(amount, k === 2 ? 0.08 : 0, i => {
      const heading = k === 2 ? a + (runRandom() - 0.5) * 0.16 : shotAngle(a, i, amount, k ? 0.2 : 0.45);
      const b = fire(heading, 1, 300, Infinity, [12, 8, 10][k], null, from);
      if (!k) boomerangShot(b, 1.5, 0.6);
      b.len = [2.2 * duration, 1.6, 0.9][k];
    });
    return;
  }
  if (k === 0) {
    for (let i = 0; i < amount; i++) {
      const pair = Math.floor(i / 2);
      const dir = clock * 1.3 + pair * 0.55 + Math.PI * (i % 2);
      earlyOrb(key, k, 'leaf', dir, 24, stats.speed / 70, 12 * size, duration, 0.45,
        (e, z) => hit(e, 1, false, z), { spread: 144 * size, delay: pair * 0.06 });
    }
  } else if (k === 1) {
    multiple(amount, 0.05, () => {
      const b = fire(a + (runRandom() - 0.5) * 0.28, 1, 400, Infinity, 8, null, from);
      const speed = 0.9 + runRandom() * 0.2;
      b.vx *= speed;
      b.vy *= speed;
      b.len = 0.75;
      b.growth = size * 20;
    });
    earlyField(key, k, 'flame', offsetAt(from, a, stats.speed * shotScale * 0.62), 28 * size, duration,
      (e, z) => hit(e, 0.25, false, z, false, { knockback: 0 }), { delay: 0.3, interval: 0.5, pool: true });
  } else {
    const reach = 350 * size;
    for (let i = 0; i < amount; i++) {
      const dir = shotAngle(a, i, amount, 0.16);
      const delay = i * 0.04;
      earlyBeam(key, k, 'drop', from, dir, reach, 12 * size, reach / 2200 + 0.3,
        (e, z) => hit(e, 1, false, z), { grow: 2200, delay, paint: paintBeamFront });
      const impact = delay + reach / 2200;
      earlyField(key, k, 'drop', offsetAt(from, dir, reach), 32 * size, 0.4,
        (e, z) => hit(e, 0.6, false, z), { delay: impact, endHit: clock + impact + 0.06, paint: paintPumpSplash });
    }
  }
}
function familyInvoke({ key, rank, stats: owner, target, echo, a }, id, up) {
  const stage = Math.min(rank, up ? 5 : 8);
  const stats = attackStats(key, stage + (up ? 7 : 0), up, undefined, id);
  stats.damage *= owner.damage / 10 * (echo ? 0.5 : 1);
  const native = {
    ember: [1, 'flame'], gun: [2, 'drop'], leaf: [0, 'leaf'], ice: [9, 'tmIce'],
    dragon: [3, 'orb'], orbit: [1, 'flame'], whirl: [2, 'dex_wave'],
  }[id];
  const skill = techniques[id] || {
    tag: native[0], k: paintType[native[0]], icon: native[1],
    cast: id === 'dragon' ? familyBreath : familyBasic,
  };
  const first = p.moveFields?.length || 0;
  const ongoing = p.ongoingMoves?.length || 0;
  if (id === 'ice') coldWave(stage, a, key, stats, up);
  else if (id === 'orbit') fireBlastStar(stats, key, a);
  else if (id === 'whirl') surfWaves(stats, key, a);
  else performTechnique(key, target, false, { skill, rank: stage, up, stats });
  // O rastro de Earthquake e a desaceleração de Psyshock também terminam ao esquecer Metronome.
  for (let j = first; j < (p.moveFields?.length || 0); j++) p.moveFields[j].key = key;
  for (let j = ongoing; j < (p.ongoingMoves?.length || 0); j++) p.ongoingMoves[j].key = key;
  return earlyField(key, skill.k, skill.icon, p, 18, 0.8, null, {
    startHit: Infinity,
    motion(z) { z.x = p.x; z.y = p.y - 60; },
    paint(g, z) {
      const t = clock - z.born;
      disk(g, z.x, z.y, 17, up ? '#fff1ad' : '#e9efff');
      stamp(g, z.icon, z.k, z.x, z.y, 24, Math.sin(14 * t) * 0.26);
      if (key !== 'dex_metronome') return;
      g.translate(z.x, z.y + 30);
      g.rotate(0.45 * Math.sin(t * 22));
      rect(g, -7, -6, 14, 10, '#fff6eb');
      rect(g, -4, -15, 5, 16, '#fff6eb');
      rect(g, -7, 4, 14, 3, '#cc83a7');
    },
  });
}

catalogMove('family', 'metronome', 'Metronome', 'NORMAL', 'star', 8, 2.4,
  'Sorteia uma técnica e ajusta sua força ao nível de Metronome. Em 15% dos usos, chama uma técnica evoluída.',
  c => {
    const up = runRandom() < 0.15;
    const moves = familyDraws[Number(up)];
    familyInvoke(c, moves[Math.floor(runRandom() * moves.length)], up);
  }, { reach: 340 });

catalogMove('family', 'curse', 'Curse', 'GHOST', 'orb', 1.2, 9,
  'Gasta 15% dos PV atuais e amaldiçoa os mais fortes. A cada meio segundo drena uma fração da vida máxima do alvo. Exige 25% dos seus PV.',
  ({ key, k, hit, amount, duration, echo }) => {
    if (p.hp < p.max / 4) return;
    const foes = familyPriority(en.filter(inSight)).slice(0, amount);
    if (!foes.length) return;
    if (!echo) {
      const cost = Math.max(0, Math.min(p.hp - 1, Math.round(p.hp * 0.15)));
      p.hp -= cost;
      if (cost) popNumber(p, 'hurt', cost, '#db9cff', '−');
    }
    for (const foe of foes) {
      for (const z of p.moveFields || []) if (z.key === key && z.origin === foe) z.dead = true;
      earlyField(key, k, 'orb', foe, 12, duration, (e) => {
        const amount = Math.min(e.max, 40000) / 200;
        familySure(key, e, hit, amount);
      }, { startHit: clock + 0.5, interval: 0.5, touch: (e) => e === foe, motion(z) {
        if (foe.hp <= 0) z.dead = true;
        z.x = foe.x;
        z.y = foe.y - foe.r - 20;
      } });
    }
  }, { reach: () => Math.hypot(W, H) / 2, paths: 'arc drain burst hunter',
    stats: { amount: [1, [3, 1], [8, 1]], damage: [1.2, [2, 0.3], [5, 0.4], [7, 0.3, 0]], duration: 6 } });

function familyRecoil(share, limit = share) {
  let paid = 0;
  const cap = Math.round(p.max * limit);
  return () => {
    const cost = Math.min(Math.round(p.max * share), Math.floor(p.hp) - 1, cap - paid);
    if (cost <= 0) return;
    p.hp -= cost;
    paid += cost;
    popNumber(p, 'hurt', cost, '#ff8e96', '−');
  };
}
function familyArmorBonus() {
  return 0.12 * Math.max(0, (p.armor || 0) + (p.vest || 0) + passiveStat('armor') + legendBonus('armor'));
}
// Explosões arremessadas seguem o arco até um ponto fixo, mesmo se o parceiro se mover.
function familyLob(key, k, icon, to, radius, time, land, delay = 0, active = 0.08) {
  const from = movePoint(p);
  earlyField(key, k, icon, to, radius, time, null, {
    delay,
    startHit: Infinity,
    paint(g, z) {
      const t = clamp((clock - z.born) / time, 0, 1);
      const x = from.x + t * (to.x - from.x);
      const y = from.y + t * (to.y - from.y);
      oval(g, to.x, to.y, radius * 0.7, radius * 0.36, '#22133e44');
      stamp(g, icon, k, x, y - 64 * Math.sin(Math.PI * t), Math.min(radius, 30), t * TAU);
    },
  });
  later(time + delay, () => {
    effect('ring', to, k, radius, 0.27);
    burst(to.x, to.y, k, radius, 8);
    earlyField(key, k, null, to, radius, active, land, { pool: true });
  });
}

catalogMove('family', 'fieryDance', 'Fiery Dance', 'FIRE', 'orb', 9, 2.4,
  'As chamas se abrem em espiral e retornam ao centro. Há 50% de chance de fortalecer seus golpes em 15% por 4 s.',
  ({ key, k, size, amount, hit, stats }) => {
    if (runRandom() < 0.5) {
      p.danceMightUntil = clock + 4;
      burst(p.x, p.y, k, 25, 8);
    }
    const speed = stats.speed * shotScale;
    const origin = movePoint(p);
    const out = 104 * size / speed;
    for (let i = 0; i < amount; i++) {
      const dir = clock * 1.3 + TAU * i / amount;
      earlyField(key, k, 'flame', origin, 12 * size, 2, (e, z) => hit(e, 1, false, z), {
        delay: i * 0.03,
        motion(z, t) {
          if (t <= out) {
            Object.assign(z, offsetAt(origin, dir, speed * t));
            z.angle = dir + Math.PI / 2;
            return;
          }
          if (!z.returning) {
            z.returning = true;
            z.hits = new WeakMap();
            z.age = out;
          }
          const step = (t - z.age) * speed * 1.15;
          z.age = t;
          const home = angle(z, p);
          z.angle = home + Math.PI / 2;
          if (dist(z, p) <= step + 8) z.dead = true;
          else Object.assign(z, offsetAt(z, home, step));
        },
      });
    }
  }, { reach: familyRange(116) });

catalogMove('family', 'overdrive', 'Overdrive', 'ELECTRIC', 'wave', 7, 2.6,
  'Cada batida libera uma onda. A quarta e a última batidas são mais potentes e podem paralisar.',
  ({ key, k, size, amount, hit, stats }) => {
    multiple(amount, 0.22, (i) => {
      const accent = (i + 1) % 4 === 0 || i === amount - 1;
      const r = (accent ? 128 : 100) * size;
      familyPulse(key, k, p, 12, r, 0.4, (e, z) => hit(e, accent ? 1.8 : 1, false, z, false,
        { status: accent, knockback: stats.knockback * (accent ? 2 : 0.5) }), {
        paint(g, z) {
          disk(g, z.x, z.y, z.r, accent ? '#ed51fc20' : '#ffec5b19');
          const n = accent ? 60 : 42;
          for (let j = 0; j < n; j++) {
            const a = j * TAU / n;
            const tip = offsetAt(z, a, z.r + Math.sin(9 * a + clock * 18) * (accent ? 9 : 4));
            rect(g, tip.x - 4, tip.y - 3, 9, 6, j % 2 ? '#fff994' : accent ? '#dd75ff' : '#ffc346');
          }
        },
      });
    });
  }, { reach: familyRange(128) });

catalogMove('family', 'gigatonHammer', 'Gigaton Hammer', 'STEEL', 'strike', 22, 2.2,
  'Alterna uma martelada pesada após um breve preparo com uma pancada rápida de 22% da força.',
  ({ key, k, size, a, hit, echo, stats }) => {
    const tap = !!p.hammerRaised;
    if (!echo) p.hammerRaised = !tap;
    if (tap) return familyMelee(key, k, 'dex_strike', a, 30 * size, 24 * size, 0.1,
      (e, z) => hit(e, 0.22, false, z, false, { knockback: stats.knockback * 0.3 }));
    const at = offsetAt(p, a, 52 * size);
    effect('mark', at, k, 60 * size, 0.38);
    earlyField(key, k, null, at, 60 * size, 0.88, (e, z) => {
      if (!z.landed) {
        z.landed = true;
        shake = Math.max(7, shake || 0);
        burst(z.x, z.y, k, z.r, 14);
      }
      hit(e, 1, false, z);
    }, {
      startHit: clock + 0.38, endHit: clock + 0.46,
      paint(g, z) {
        const t = clock - z.born;
        const rise = 104 * (1 - Math.min(1, t / 0.38) ** 3);
        const side = Math.cos(a) > 0 ? 1 : -1;
        if (t >= 0.38) stamp(g, 'ring', k, z.x, z.y, z.r * (1.1 + t));
        g.translate(z.x, z.y - rise);
        g.scale(side * size, size);
        g.rotate(-rise * 0.008);
        rect(g, -48, -12, 50, 8, '#884f62');
        rect(g, -18, -30, 36, 42, '#3d3457');
        rect(g, -14, -26, 28, 33, '#dc6eaa');
        rect(g, -10, -26, 7, 33, '#f6d6e5');
        rect(g, -21, 0, 42, 8, '#c1cfe4');
      },
    });
  }, { reach: familyRange(112) });

catalogMove('family', 'bitterBlade', 'Bitter Blade', 'FIRE', 'slash', 15, 1.7,
  'Um arco de fogo atinge vários inimigos, pode queimá-los e restaura metade do dano causado.',
  ({ key, k, hit, size, amount, a }) => {
    familySweep(key, k, amount, size, a, 88, e => familySiphon(key, e, 0.5, () => hit(e)), 0.26);
  }, { reach: familyRange(102) });

catalogMove('family', 'leechLife', 'Leech Life', 'BUG', 'fang', 5, 0.5,
  'Mordidas rápidas em alvos próximos drenam metade do dano para recuperar PV.',
  ({ key, amount, size, k, hit }) => {
    nearby(amount, p, 92 * size + 16).forEach((e, i) => {
      const delay = i * 0.05;
      const from = movePoint(p);
      earlyField(key, k, 'dex_fang', movePoint(e), 14 * size, 0.3, (foe, z) => {
        effect('beam', z, k, dist(from, z), 0.22, angle(z, from), 3);
        familySiphon(key, foe, 0.5, () => hit(foe, 1, false, z));
      }, { delay, angle: 0, startHit: clock + delay + 0.06, endHit: clock + delay + 0.1 });
    });
  }, { reach: s => 92 * s.area + 16 });

catalogMove('family', 'furySwipes', 'Fury Swipes', 'NORMAL', 'slash', 6, 1,
  'Encadeia duas a cinco arranhadas. Permanecer em combate corpo a corpo aumenta a sequência.',
  ({ key, k, amount, size, hit, stats, echo }) => {
    const foe = nearby(1, p, 96 * size)[0];
    if (!foe) {
      p.swipeChain = 0;
      return;
    }
    const combo = p.swipeBy >= clock ? p.swipeChain || 0 : 0;
    if (!echo) {
      p.swipeBy = clock + stats.cooldown + 0.28;
      p.swipeChain = Math.min(3, combo + 1);
    }
    const aim = angle(p, foe);
    for (let i = 0; i < 1 + combo + amount; i++) {
      const dir = aim + runRandom() - 0.5;
      const claw = familyMelee(key, k, 'dex_slash', dir, 30 * size, 24 * size, 0.07, e => hit(e), i * 0.08);
      claw.angle = dir + (i % 2 ? -0.9 : 0.9);
    }
  }, { reach: familyRange(96) });

catalogMove('family', 'heavySlam', 'Heavy Slam', 'STEEL', 'wave', 18, 2.8,
  'Aterrissa com todo o peso. Armadura e PV máximos acima de 100 aumentam o impacto, até o triplo.',
  ({ key, k, hit, size }) => {
    const power = Math.min(3, 1 + familyArmorBonus() + Math.max(0, p.max - 100) / 200);
    p.inv = Math.max(p.inv || 0, 0.45);
    earlyField(key, k, null, p, 30 * size, 0.3, null, {
      startHit: Infinity, motion(z) { Object.assign(z, movePoint(p)); },
      paint(g, z) {
        const h = 24 * Math.sin(Math.PI * (clock - z.born) / 0.3);
        oval(g, z.x, z.y, z.r, z.r * 0.45, '#27244260');
        stamp(g, 'tmBoulder', k, z.x, z.y - h, z.r * 1.5, h / 17);
      },
    });
    later(0.3, () => {
      familyPulse(key, k, p, 20, 80 * size, 0.18, (e, z) => {
        shake = Math.max(5, shake || 0);
        hit(e, power, false, z);
      });
      effect('ring', p, k, 80 * size, 0.5);
    });
  }, { reach: familyRange(80) });

catalogMove('family', 'bulldoze', 'Bulldoze', 'GROUND', 'wave', 13, 2.4,
  'Uma fileira de rochas avança em linha reta e atrasa todos que atravessar.',
  ({ a, k, amount, key, size, hit, stats }) => {
    shake = Math.max(shake || 0, 2);
    for (let i = 0; i < amount; i++) {
      const dir = shotAngle(a, i, amount, 0.8);
      const origin = offsetAt(p, dir, 20);
      const hits = new WeakMap();
      for (let j = -2; j <= 2; j++) {
        const start = offsetAt(origin, dir + Math.PI / 2, 22 * j * size);
        earlyField(key, k, 'tmBoulder', start, 16 * size, 0.9, (e, z) => hit(e, 1, false, z), {
          hits, delay: Math.abs(j) * 0.03,
          motion(z, age) {
            Object.assign(z, offsetAt(start, dir, stats.speed * shotScale * age));
            z.angle = dir + age * 7;
          },
        });
      }
    }
  }, { reach: s => 20 + 0.9 * s.speed * shotScale + 16 * s.area });

catalogMove('family', 'perishSong', 'Perish Song', 'NORMAL', 'wave', 24, 16,
  'A nota inicial marca os inimigos visíveis. Após 3 s, o refrão atinge os marcados e causa dano proporcional nos chefes.',
  ({ key, k, hit, stats }) => {
    const targets = en.filter(inSight);
    const old = new Set(targets);
    for (const z of p.moveFields || []) if (z.key === key && old.has(z.origin)) z.dead = true;
    effect('ring', p, k, 484, 0.9);
    for (const e of targets) {
      const mark = earlyField(key, k, null, e, 14, 3.4, null, {
        startHit: Infinity,
        motion(z) {
          if (e.hp <= 0) z.dead = true;
          z.x = e.x;
          z.y = e.y - e.r - 20;
        },
        paint(g, z) {
          const t = clock - z.born;
          if (t >= 3) return;
          const r = 14 - (t % 1) * 4;
          disk(g, z.x, z.y, r, '#372440cd');
          label(g, String(3 - Math.floor(t)), z.x, z.y, e.big ? '#ffda77' : '#f6b7fe', 16, 2);
        },
      });
      later(3, () => {
        if (mark.dead || e.hp <= 0) return;
        mark.dead = true;
        familySure(key, e, hit, e.big || e.legend ? 0.06 * e.max / stats.damage : 1);
        burst(e.x, e.y, k, 25, 7);
      });
    }
  }, { reach: () => Math.hypot(W, H) / 2 });

catalogMove('family', 'chargeBeam', 'Charge Beam', 'ELECTRIC', 'beam', 14, 1.8,
  'Raios retos cortam a horda. Há 70% de chance de fortalecer seus golpes em 10% por 5 s.',
  ({ key, a, amount, size, k, duration, hit }) => {
    for (let i = 0; i < amount; i++)
      earlyBeam(key, k, 'star', p, shotAngle(a, i, amount, 0.35), 240 * size, 12 * size, duration,
        e => hit(e), { follow: true });
    if (runRandom() < 0.7) {
      p.chargeMightUntil = clock + 5;
      burst(p.x, p.y, k, 23, 10);
    }
  }, { reach: familyRange(252) });

catalogMove('family', 'moonblast', 'Moonblast', 'FAIRY', 'orb', 18, 1.9,
  'Um orbe lunar explode ao atingir até dois alvos. Os clarões também podem reduzir o ataque dos vizinhos.',
  ({ key, fire, a, amount, k, size, hit, stats }) => {
    for (let i = 0; i < amount; i++) {
      const burstMoon = foe => {
        const center = movePoint(foe);
        familyPulse(key, k, center, 12, 52 * size, 0.18, (e, z) => {
          if (e !== foe) hit(e, 0.6, false, z, false, { knockback: stats.knockback * 0.6 });
        });
        effect('ring', center, k, 52 * size, 0.42);
      };
      movingShot(fire, [shotAngle(a, i, amount, 0.3), 1, 220, 2, 14, burstMoon], b => { b.len = 2.2; });
    }
  }, { reach: s => 2.2 * s.speed * shotScale });

catalogMove('family', 'frostBreath', 'Frost Breath', 'ICE', 'shot', 7, 1.5,
  'Solta uma rajada gelada em leque. Em alvos já gelados ou congelados, o dano crítico vale 2,2×.',
  ({ fire, a, amount, hit, size }) => {
    const origin = movePoint(p);
    for (let i = 0; i < amount; i++) {
      const dir = shotAngle(a, i, amount, 0.16) + 0.12 * (runRandom() - 0.5);
      const speed = 0.6 + runRandom() * 0.5;
      const gap = 0.035 * Math.abs(i - (amount - 1) / 2);
      later(gap, () => movingShot(fire, [dir, 1, 300, Infinity, 6, null, origin], b => {
        b.len = 0.5;
        b.icon = 'tmIce';
        b.vx *= speed;
        b.vy *= speed;
        b.growth = 30 * size;
        b.impact = e => {
          const chilled = e.chill > clock || e.frozen > clock;
          hit(e, chilled ? 2.2 : 1, chilled, b, true);
        };
      }));
    }
  }, { reach: s => s.speed * shotScale * 0.5 + 20 * s.area });

catalogMove('family', 'avalanche', 'Avalanche', 'ICE', 'storm', 14, 3,
  'Derruba fileiras de gelo sobre a horda. Se sofreu dano desde o último disparo, revida em dobro.',
  ({ key, k, size, amount, hit, echo, a }) => {
    const wound = p.recentHits?.at(-1);
    const counter = !!wound && wound !== p.avalancheWound;
    if (!echo) p.avalancheWound = wound;
    const targets = nearby(amount, p, 400);
    for (let j = 0; j < amount; j++) {
      const at = movePoint(targets[j] || offsetAt(p, a, 120));
      if (!targets[j]) at.x += (runRandom() - 0.5) * 80;
      const hits = new WeakMap();
      for (let i = -2; i <= 2; i++) {
        const start = { x: at.x + i * 24 * size, y: at.y - 168 + (i % 2 ? 12 : 0) };
        const delay = j * 0.18 + 0.04 * Math.abs(i);
        earlyField(key, k, 'tmIce', start, 18 * size, 0.36, (e, z) => {
          hit(e, counter ? 2 : 1, counter, z);
          shake = Math.max(shake || 0, counter ? 5 : 3);
          burst(e.x, e.y, k, counter ? 38 : 23, 8);
        }, {
          hits, delay, angle: Math.PI, startHit: clock + delay + 0.198,
          motion(z, t) { z.y = start.y + 600 * t; },
        });
      }
    }
  }, { reach: 400 });

catalogMove('family', 'braveBird', 'Brave Bird', 'FLYING', 'dash', 24, 2.8,
  'Mergulha pela linha com mais inimigos. Cada acerto custa 2% dos PV máximos, até 6%, sem gastar o último PV.',
  ({ k, a, hit, size }) => {
    const foes = nearby(Infinity, p, 280);
    const recoil = familyRecoil(0.02, 0.06);
    const radius = 26 * size;
    let best = a, count = -1;
    for (const target of foes) {
      const dir = angle(p, target);
      let n = 0;
      for (const e of foes) {
        const along = (e.x - p.x) * Math.cos(dir) + (e.y - p.y) * Math.sin(dir);
        if (dist(e, offsetAt(p, dir, clamp(along, 0, 192))) <= 32) n++;
      }
      if (n > count) {
        best = dir;
        count = n;
      }
    }
    effect('beam', p, k, 192, 0.24, best, radius * 0.62);
    moveLunge(best, 192, { time: 0.2, radius, inv: 0.4, hit(e) {
      hit(e);
      recoil();
    } });
  }, { reach: 280, paths: 'trail arc burst hunter', stats: { knockback: 90 } });

catalogMove('family', 'weatherBall', 'Weather Ball', 'NORMAL', 'orb', 13, 1.7,
  'Muda com o clima. O sol queima, a chuva atrasa, a areia enfraquece e a neve pode congelar.',
  ({ key, size, amount, hit, stats, a }) => {
    const fronts = {
      sun: [1, 1.35, familyStatus('burn', 0.8, 2.5, 0.3)],
      rain: [2, 1.2, familyStatus('slow', 1, 1.5, 0.5)],
      sand: [17, 1.1, familyStatus('weaken', 0.6, 3, 0.3)],
      snow: [9, 1.2, familyStatus('freeze', 0.35, 1.2)],
    };
    const [tag, spread, status] = fronts[sky?.id] || [10, 1];
    const power = tag === 9 || tag === 17 ? 1.5 : 1;
    const k = paintType[tag];
    const foes = nearby(amount, p, 440);
    if (status) status.chance = Math.min(1, status.chance + (stats.statusChance || 0));
    for (let i = 0; i < amount; i++) {
      const to = movePoint(foes[i] || offsetAt(p, shotAngle(a, i, amount, 0.5), 140));
      familyLob(key, k, techniques[key].icon, to, 32 * size * spread, 0.36, (e, z) => {
        hit(e, power, false, z, false, { tag, k });
        if (status) attackStatus(e, status, stats.damage * power);
      }, i * 0.08);
    }
  }, { reach: 440, paths: 'trail echo burst hunter', stats: { amount: [1, [5, 1]], knockback: 50 } });

catalogMove('family', 'accelerock', 'Accelerock', 'ROCK', 'strike', 8, 0.7,
  'Estilhaços de pedra acertam imediatamente os alvos próximos e empurram os selvagens.',
  ({ amount, hit, k, size }) => {
    for (const foe of nearby(amount, p, 300)) {
      const reach = dist(p, foe);
      const dir = angle(p, foe);
      effect('beam', p, k, reach, 0.16, dir, 5 * size);
      burst(foe.x, foe.y, k, 20, 6);
      sliceProps(p.x, p.y, foe.x, foe.y, 20 * size);
      for (const e of en) {
        if (e.hp <= 0) continue;
        const along = dist(p, e) * Math.cos(angle(p, e) - dir);
        const at = offsetAt(p, dir, clamp(along, 0, reach));
        if (dist(at, e) <= 20 * size + e.r) hit(e);
      }
    }
  }, { reach: 300 });

catalogMove('family', 'zapCannon', 'Zap Cannon', 'ELECTRIC', 'orb', 12, 3.2,
  'Um orbe elétrico lento paralisa todos no caminho e pode atingir o mesmo alvo de novo a cada meio segundo.',
  ({ fire, amount, a }) => {
    for (let i = 0; i < amount; i++)
      movingShot(fire, [shotAngle(a, i, amount, 0.5), 1, 140, Infinity, 22], (b) => {
        b.len = 2.8;
        b.repeat = 0.5;
        b.nextHits = new Map();
      });
  }, { reach: 390, paths: 'guide rear arc cruel',
    stats: { knockback: 20, amount: [1, [6, 1]], ...familyStatus('paralysis', 1, 1.6) } });

catalogMove('family', 'aerialAce', 'Aerial Ace', 'FLYING', 'slash', 12, 1.3,
  'Cortes aéreos seguem os inimigos escolhidos mesmo quando eles mudam de direção.',
  ({ key, amount, hit, k, size }) => {
    nearby(amount, p, 340).forEach((e, i) => {
      familySure(key, e, hit);
      earlyField(key, k, 'dex_slash', e, Math.max(16, e.r) * size, 0.3, null, {
        startHit: Infinity, angle: i % 2 ? 1.5 : 0,
        motion(z, t) {
          Object.assign(z, movePoint(e));
          z.r = z.radius * (1 + Math.sin(t * 10));
        },
      });
    });
  }, { reach: 340 });

catalogMove('family', 'crossPoison', 'Cross Poison', 'POISON', 'slash', 16, 1.4,
  'Cruza as garras em X sobre o inimigo. Pode envenenar e tem 25% de chance de dano dobrado.',
  ({ key, amount, hit, k, size, a, stats }) => {
    for (let i = 0; i < amount; i++) {
      const crit = runRandom() < 0.25;
      const dir = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.7;
      const delay = i * 0.12;
      earlyField(key, k, null, p, 34 * size, 0.3, (e, z) => {
        if (crit) shake = Math.max(3, shake || 0);
        hit(e, crit ? 2 : 1, crit, z, false, { knockback: stats.knockback * (crit ? 1.6 : 1) });
      }, {
        delay, endHit: clock + delay + 0.1,
        motion(z) { Object.assign(z, offsetAt(p, dir, 36 * size)); },
        paint(g, z) {
          for (const side of [1, -1]) {
            g.save();
            g.translate(z.x, z.y);
            g.rotate(side * 0.785);
            rect(g, -z.r, -5, z.r * 2, 10, '#7c2990');
            rect(g, -z.r, -2, z.r * 2, 4, crit ? '#ffe654' : '#ff93f1');
            g.restore();
          }
        },
      });
    }
  }, { reach: familyRange(70) });

catalogMove('family', 'rockBlast', 'Rock Blast', 'ROCK', 'shot', 11, 1.6,
  'Dispara uma sequência de pedras na mesma direção. Cada pedra sai um pouco mais devagar que a anterior.',
  ({ fire, a, amount }) => {
    const count = familyComboCount(amount - 1);
    const from = movePoint(p);
    for (let i = 0; i < count; i++) {
      const dir = a + (runRandom() - 0.5) * 0.18;
      later(i * 0.09, () => {
        const b = fire(dir, 1, 480, 1, 10, null, from);
        b.icon = 'tmBoulder';
        b.len = 1.3;
        b.vx *= 1 - 0.05 * i;
        b.vy *= 1 - 0.05 * i;
      });
    }
  }, { reach: 520 });

catalogMove('family', 'cottonSpore', 'Cotton Spore', 'GRASS', 'field', 3, 4.5,
  'Uma nuvem de algodão paira sobre o maior grupo próximo. Os inimigos ficam 65% mais lentos enquanto atravessam.',
  ({ key, k, duration, amount, hit, size, a }) => {
    let choices = nearby(Infinity, p, 340);
    for (let i = 0; i < amount; i++) {
      const center = movePoint(denseTarget(choices, 80, true) || offsetAt(p, a + 2.1 * i, 120));
      choices = choices.filter(e => dist(e, center) > 120 * size);
      const delay = i * 0.1;
      const from = movePoint(p);
      earlyField(key, k, null, center, 60 * size, duration + 0.3, (e, z) => hit(e, 1, false, z), {
        delay, startHit: clock + delay + 0.3, interval: 0.5, paint(g, z) {
          const t = (clock - z.born) / 0.3;
          if (t < 1) {
            disk(g, from.x * (1 - t) + z.x * t, from.y * (1 - t) + z.y * t - 35 * Math.sin(t * Math.PI), 12, '#fffef9');
            return;
          }
          for (let j = 0; j < 8; j++) {
            const at = offsetAt(z, j * 2.4 + clock * 0.45, (0.2 + 0.07 * j) * z.r);
            disk(g, at.x, at.y, z.r * 0.32, '#faffef7a');
            disk(g, at.x, at.y - 3, z.r * 0.24, '#faffefa6');
          }
        },
      });
    }
  }, { reach: 340, paths: 'vortex drain burst cruel',
    stats: { amount: [1, [6, 1]], duration: [3, [5, 0.6]], knockback: 0, ...familyStatus('slow', 1, 0.7, 0.65) } });

function familyHaste() {
  if (p.wildChargeUntil > clock) return 1.3;
  return p.wingbeatUntil > clock ? 1.22 : 1;
}

catalogMove('family', 'wildCharge', 'Wild Charge', 'ELECTRIC', 'dash', 18, 4.2,
  'Ganha 30% de velocidade e eletrifica o corpo. Acertos podem paralisar e custam até 5% dos PV máximos por uso.',
  ({ key, k, size, hit, duration }) => {
    p.wildChargeUntil = clock + duration;
    burst(p.x, p.y, k, 29, 9);
    const live = p.moveFields?.find(z => z.key === key && !z.dead && z.until > clock);
    const field = live || earlyField(key, k, 'star', p, 32 * size, duration, null, {
      interval: 0.3, pool: true, recoil: familyRecoil(0.01, 0.05),
      motion(z, t) {
        z.angle = t * 12;
        Object.assign(z, movePoint(p));
      },
    });
    field.until = p.wildChargeUntil;
    field.strike = (e, z) => {
      hit(e, 1, false, z);
      z.recoil();
    };
  }, { reach: familyRange(120) });

catalogMove('family', 'playRough', 'Play Rough', 'FAIRY', 'star', 10, 2.4,
  'Nuvens de poeira e estrelas cercam os alvos em uma briga de curta duração. Cada impacto pode enfraquecê-los.',
  ({ key, k, size, amount, hit }) => {
    nearby(amount, p, 220).forEach((e, i) => {
      earlyField(key, k, 'star', e, 32 * size, 0.9, (foe, z) => {
        hit(foe, 1, false, z);
        burst(z.x, z.y, k, 24, 4);
      }, { interval: 0.22, delay: i * 0.1, paint(g, z) {
        oval(g, z.x, z.y, z.r, z.r * 0.75, '#ffbae581');
        for (let n = 0; n < 5; n++) {
          const a = n * TAU / 5 + (clock - z.born) * 11;
          const point = offsetAt(z, a, z.r * 0.8);
          stamp(g, 'star', n % 2 ? k : 6, point.x, point.y, 17, -a);
        }
      } });
    });
  }, { reach: 220, paths: 'vortex arc burst cruel', stats: { knockback: 30, amount: [1, [3, 1], [8, 1]],
    ...familyStatus('weaken', 0.6, 3, 0.3, 0.2) } });

catalogMove('family', 'spore', 'Spore', 'GRASS', 'field', 8, 6,
  'Pode adormecer os inimigos próximos. As especializações acrescentam veneno, lentidão ou uma marca aos que dormirem.',
  ({ key, k, size, stats, duration }) => {
    const radius = 100 * size;
    earlyField(key, k, null, p, radius, 0.9, null, {
      startHit: Infinity, motion(z) { Object.assign(z, movePoint(p)); },
      paint(g, z) {
        const age = (clock - z.born) / 0.9;
        for (let j = 0; j < 32; j++) {
          const distance = (j % 2 ? 0.7 : 1) * z.r * Math.sqrt(age);
          const at = offsetAt(z, j * TAU / 32 + 0.45 * age, distance);
          const lift = Math.sin(age * Math.PI) * (12 + j % 5 * 5);
          disk(g, at.x, at.y - lift, 5, j % 2 ? '#e6ff81be' : '#ffdf80cb');
          rect(g, at.x - 1, at.y - lift - 2, 3, 3, '#fffdef');
        }
      },
    });
    for (const e of earlyTargets(Infinity, radius + 12)) {
      if (runRandom() >= stats.chance) continue;
      const asleep = duration * (e.big ? 0.35 : 1);
      e.sleepUntil = Math.max(e.sleepUntil || 0, clock + asleep);
      if (hasPath(key, 'sporePoison')) addDot(e, 0, 4, stats.damage * 0.175);
      if (hasPath(key, 'sporeSlow')) slowFoe(e, 5, 0.4);
      if (hasPath(key, 'sporeMark')) setModifier(e, { status: 'mark', power: 0.15, time: 4 });
    }
  }, { reach: s => 100 * s.area + 12 });

catalogMove('family', 'waterfall', 'Waterfall', 'WATER', 'wave', 18, 2.1,
  'Uma sequência de jatos sobe do chão e interrompe quem passa. A força aumenta a cada evolução do parceiro.',
  ({ key, k, amount, a, hit, size }) => {
    const mult = !p.form ? 0.5 : p.form === 1 ? 1.25 : 1.35;
    for (let i = 0; i < amount; i++) {
      const at = offsetAt(p, a, 44 + i * 36 * Math.max(1, size * 0.9));
      const delay = 0.06 * i;
      earlyField(key, k, 'drop', at, 22 * size, 0.54, (e, z) => hit(e, mult, false, z), {
        delay, startHit: clock + delay + 0.072, endHit: clock + delay + 0.2,
        paint(g, z) {
          const t = clock - z.born;
          const h = 62 * Math.min(1, t / 0.12) * Math.min(1, (0.54 - t) / 0.36);
          oval(g, z.x, z.y, z.r, z.r * 0.52, '#55ceff90');
          for (let j = -1; j <= 1; j++) {
            const rise = h * (1 - Math.abs(j) * 0.33);
            const x = z.x + j * z.r * 0.45;
            rect(g, x - 5, z.y - rise, 10, rise, j ? '#37aef3ce' : '#c5f7ff');
            stamp(g, 'drop', k, x, z.y - rise, 16);
          }
        },
      });
    }
  }, { reach: (s) => 44 + (s.amount - 1) * 36 * Math.max(1, s.area * 0.9) + s.area * 22, paths: 'arc trail burst echo',
    stats: { amount: [4, [3, 1], [6, 2]], knockback: 70, ...familyStatus('sleep', 1, 0.5) } });

catalogMove('family', 'lastResort', 'Last Resort', 'NORMAL', 'star', 36, 3.8,
  'Uma estrela cai no alvo. Com quatro outros golpes, sai de 20% para 100% da força. Com cinco, alcança 115%.',
  ({ key, k, size, hit, target, stats }) => {
    const others = Object.keys(p.moves).filter(id => id !== key && p.moves[id]).length;
    const ready = others >= 4;
    const mult = ready ? 1 + 0.15 * (others - 4) : 0.2;
    const where = movePoint(target);
    const radius = size * (ready ? 60 : 24);
    familyLob(key, k, 'star', where, radius, 0.22, (e, z) => {
      hit(e, mult, ready, z, false, { knockback: stats.knockback * (ready ? 1 : 0.3) });
      if (ready) shake = Math.max(shake || 0, 6);
    }, 0, 0.07);
  }, { reach: 340 });

// O clarão pega os alvos que já estão dentro e ainda alcança quem entra na curta janela de contato.
function familyFlash(key, k, radius, span, active, strike, paint) {
  const zone = earlyField(key, k, null, movePoint(p), radius, span, strike,
    { ring: true, endHit: clock + active, checked: true, paint });
  hitProps(zone.x, zone.y, radius);
  for (const e of nearby(Infinity, zone, radius)) {
    zone.hits.set(e, Infinity);
    strike(e, zone);
  }
}

// O ataque inicial funciona parado. Só o rastro mede a distância percorrida.
// Uma travessia instantânea entre dois pontos não deve cobrir o mapa de poças.
function familyTrail(c, fire) {
  const { key, k, hit, size, duration } = c;
  const step = fire ? 28 : 32;
  const power = !fire ? 1 : !p.moving ? 0.5 : Math.min(1.8, 1 + Math.max(0, walkSpeed() / unitScale - 68) * 0.02);
  let prev = movePoint(p);
  familyFlash(key, k, size * (fire ? 68 : 56), fire ? 0.55 : 0.7, fire ? 0.07 : 0.12,
    (e, z) => hit(e, power, false, z), (g, z) => {
      const t = (clock - z.born) / (z.until - z.born);
      const radius = z.r * Math.min(1, 0.7 + 2 * t);
      disk(g, z.x, z.y, radius, fire ? '#ff923c44' : '#b2eafa4f');
      for (let i = 0; i < 14; i++) {
        const at = offsetAt(z, i * TAU / 14 + 0.2 * t, radius - (i % 2) * 8);
        stamp(g, fire ? 'flame' : 'tmIce', k, at.x, at.y - t * 14, (1 - t) * 27 + 3, fire ? 0 : t * 6);
      }
    });
  ongoingMove(key, duration, () => {
    if (p.hidden || dist(prev, p) > step * 5) {
      prev = movePoint(p);
      return;
    }
    while (dist(prev, p) >= step) {
      prev = offsetAt(prev, angle(prev, p), step);
      const mult = power * (fire ? 0.6 : 0.7);
      earlyField(key, k, fire ? 'flame' : 'tmIce', prev, (fire ? 24 : 26) * size, fire ? 1.4 : 1.8,
        (e, z) => hit(e, mult, false, z, false, { knockback: 0 }), { pool: true, interval: fire ? 0.4 : 0.5 });
    }
  });
}
catalogMove('family', 'powderSnow', 'Powder Snow', 'ICE', 'field', 5, 3.2,
  'Uma nuvem de neve atrasa os inimigos ao redor. Ande para deixar uma trilha de gelo.',
  (c) => familyTrail(c, false), { reach: familyRange(112), paths: 'vortex arc burst cruel',
    stats: { duration: [2.4, [3, 0.4]], knockback: 0, ...familyStatus('slow', 1, 1.6, 0.35) } });

catalogMove('family', 'flareBlitz', 'Flare Blitz', 'FIRE', 'field', 9, 2.8,
  'Explode em chamas e deixa um caminho de fogo. Quanto mais rápido correr, maior o dano. Parado, causa metade.',
  (c) => familyTrail(c, true), { reach: familyRange(126), paths: 'arc drain burst cruel',
    stats: { duration: [2.2, [5, 0.4]], knockback: 90, ...familyStatus('burn', 0.35, 2.5, 0.3, 0.15) } });

catalogMove('family', 'dazzlingGleam', 'Dazzling Gleam', 'FAIRY', 'wave', 11, 2.6,
  'Um clarão rosa pode confundir os inimigos ao redor. Recupera 12% do dano causado.',
  ({ key, k, hit, size }) => {
    const r = 100 * size;
    burst(p.x, p.y, k, r, 12);
    familyFlash(key, k, r, 0.5, 0.08, (e, z) => familySiphon(key, e, 0.12, () => hit(e, 1, false, z)),
      (g, z) => {
        const t = (clock - z.born) * 2;
        disk(g, z.x, z.y, r, '#ffabe934');
        for (let i = 0; i < 16; i++) {
          const at = offsetAt(z, i * TAU / 16 + t * 0.26, r * (0.7 * t + (i % 3) * 0.15));
          stamp(g, 'star', i % 2 ? k : 2, at.x, at.y, 35 * (1 - t) + 6, t * 4);
        }
      });
    effect('ring', p, k, r, 0.5);
  }, { reach: familyRange(100) });

catalogMove('family', 'electroweb', 'Electroweb', 'ELECTRIC', 'field', 9, 1.8,
  'Uma teia salta entre inimigos e reduz a velocidade deles. Os fios continuam eletrificados por um instante.',
  ({ key, k, amount, hit, size }) => {
    const visited = new Set();
    let last = movePoint(p);
    for (let i = 0; i < amount; i++) {
      const from = last;
      const e = earlyTargets(Infinity, i ? 168 * size : 360, from).find(foe => !visited.has(foe));
      if (!e) break;
      visited.add(e);
      const to = movePoint(e);
      hit(e, 0.85 ** i, false, from);
      const delay = i * 0.035;
      later(delay, () => effect('beam', from, k, dist(from, to), 0.28, angle(from, to), 4));
      earlyField(key, k, 'ring', to, 18 * size, 1.1, (foe, z) => hit(foe, 0.35, false, z),
        { interval: 0.5, pool: true, delay });
      last = to;
    }
  }, { reach: 360 });

// Guarde só as vítimas da nuvem que ainda podem espalhar o veneno.
function familyContagion(key, k, victims, duration) {
  ongoingMove(key, Infinity, (_, age) => {
    for (const [foe, poison] of victims) {
      if (foe.hp > 0 && poison.until > clock && foe.poison === poison) continue;
      victims.delete(foe);
      if (foe.hp > 0 || poison.until <= clock || poison.spread) continue;
      poison.spread = true;
      const power = poison.power * 0.75;
      // O motor guarda a força de meio segundo. Abaixo de 0,5 por segundo a cadeia acaba.
      if (power < 0.25) continue;
      const targets = earlyTargets(Infinity, 144, foe).filter(e => !(e.poison?.until > clock)).slice(0, 2);
      for (const next of targets) {
        effect('beam', foe, k, dist(foe, next), 0.2, angle(foe, next), 5);
        addDot(next, 0, Math.max(2, poison.until - clock), power);
        victims.set(next, next.poison);
      }
    }
    // Uma nova vítima ainda pode entrar enquanto a nuvem está ativa.
    if (!victims.size && age >= duration) return false;
  });
}
catalogMove('family', 'corrosiveGas', 'Corrosive Gas', 'POISON', 'field', 4, 2.6,
  'Envenena o centro da horda. Cada vítima abatida pode passar o veneno a dois vizinhos, com 25% menos força.',
  ({ key, k, hit, size, duration, target }) => {
    const where = denseTarget(nearby(Infinity, p, 340), 80, true) || target;
    const victims = new Map();
    familyContagion(key, k, victims, duration);
    earlyField(key, k, 'orb', where, 48 * size, duration, (e, z) => {
      hit(e, 1, false, z);
      if (!e.poison) return;
      victims.set(e, e.poison);
    }, { interval: 0.45, paint(g, z) {
      disk(g, z.x, z.y, z.r, '#ac4dd541');
      for (let i = 0; i < 12; i++) {
        const t = (clock * 0.75 + i * 0.35) % 1;
        const at = offsetAt(z, i * 2.4 + t, z.r * (i % 4 + 1) * 0.19);
        const y = at.y - 21 * t;
        disk(g, at.x, y, z.r * 0.28, '#a950d076');
        disk(g, at.x - 4, y - 4, 4, '#f6aaff9e');
      }
    } });
  }, { reach: 340, paths: 'vortex arc burst cruel',
    stats: { duration: [1.3, [6, 0.4]], knockback: 0, ...familyStatus('poison', 1, 3.5, 0.5) } });

catalogMove('family', 'magicCoat', 'Magic Coat', 'PSYCHIC', 'guard', 11, 5,
  'Abre um espelho psíquico que rebate até oito projéteis inimigos com velocidade maior.',
  ({ key, k, hit, size, duration, stats }) => {
    familyPulse(key, k, movePoint(p), 52 * size, 82.8 * size, 0.22, (e, z) => hit(e, 1, false, z));
    const span = Math.min(duration, stats.cooldown * 0.6);
    const mirror = earlyField(key, k, null, p, 60 * size, span, null, {
      startHit: Infinity, ring: true, motion: (z) => Object.assign(z, movePoint(p)),
    });
    let left = 8;
    ongoingMove(key, span, () => {
      for (const b of shots) {
        if (!b.bad || b.age >= b.len || b.arc || dist(b, p) > mirror.r + b.r) continue;
        if (b.puddle) {
          if (typeof tension !== 'undefined' && tension?.puddles)
            tension.puddles = tension.puddles.filter((pool) => pool !== b.puddle);
          delete b.puddle;
        }
        const speed = Math.max(340, 1.25 * Math.hypot(b.vx, b.vy));
        const dir = b.vx || b.vy ? Math.atan2(-b.vy, -b.vx) : 0;
        Object.assign(b, {
          bad: false, bossShot: false, spit: false, source: '', age: 0, len: 1.6,
          hit: new Set(), pierce: 1, k, moveKey: key, icon: 'orb', angle: dir,
          vx: speed * Math.cos(dir), vy: speed * Math.sin(dir),
          impact: (e) => hit(e, 1, false, b, true),
        });
        burst(b.x, b.y, k, 18, 5);
        if (--left === 0) { mirror.dead = true; return false; }
      }
    });
  }, { reach: familyRange(195), paths: 'arc drain burst hunter', stats: { duration: [2, [6, 0.4]], knockback: 60 } });

catalogMove('family', 'appleAcid', 'Apple Acid', 'GRASS', 'orb', 14, 2.2,
  'Arremessa maçãs que explodem em ácido e podem marcar os inimigos. A marca aumenta o dano dos próximos golpes.',
  ({ key, k, hit, size, amount, a }) => {
    const targets = nearby(amount, p, 420);
    const sharp = p.id === 841;
    const wide = p.id === 842;
    const radius = 32 * size * (wide ? 1.35 : sharp ? 0.85 : 1);
    const power = sharp ? 1.25 : wide ? 0.85 : 1;
    for (let i = 0; i < amount; i++) {
      const to = movePoint(targets[i] || offsetAt(p, shotAngle(a, i, amount, 0.5), 160));
      familyLob(key, k, 'seed', to, radius, 0.42, (e, z) => hit(e, power, false, z), i * 0.09);
    }
  }, { reach: 420 });

catalogMove('family', 'icicleSpear', 'Icicle Spear', 'ICE', 'shot', 12, 2,
  'Um leque de lanças de gelo perde velocidade no ar e atrasa os inimigos atingidos.',
  ({ fire, amount, a, duration }) => {
    for (let i = 0; i < amount; i++)
      movingShot(fire, [shotAngle(a, i, amount, 0.2), 1, 520, Infinity, 10], (b) => {
        b.drag = 2.6;
        b.icon = i % 2 ? 'dex_shot' : 'tmIce';
        b.repeat = 0.5;
        b.nextHits = new Map();
        b.len = duration;
      });
  }, { reach: 170, paths: 'rear guide burst cruel',
    stats: { amount: [5, [3, 1], [8, 2]], knockback: 30, duration: 0.75, ...familyStatus('slow', 0.6, 1.4, 0.3, 0.2) } });

catalogMove('family', 'headSmash', 'Head Smash', 'ROCK', 'dash', 30, 3.2,
  'Uma investida rochosa rompe a linha inimiga. Acertar custa 4% dos PV máximos, sem consumir o último PV.',
  ({ k, hit, size, a }) => {
    const recoil = familyRecoil(0.04);
    effect('beam', p, k, 240, 0.31, a, 16);
    moveLunge(a, 240, { time: 0.26, inv: 0.36, radius: 26 * size, hit(e) {
      shake = Math.max(shake || 0, 3);
      hit(e);
      recoil();
      burst(e.x, e.y, k, 20, 7);
    } });
  }, { reach: 340, paths: 'trail arc burst hunter', stats: { knockback: 150 } });

catalogMove('family', 'ironDefense', 'Iron Defense', 'STEEL', 'guard', 20, 5.5,
  'Uma barreira metálica fere ao contato. Bloqueia um golpe e revida com uma onda que cresce em força com a armadura.',
  ({ key, k, size, hit, duration, stats }) => {
    if (p.legendShield?.until > clock || p.flight || p.protectUntil > clock || p.thornsUntil > clock) {
      p.cooldowns[key] = clock + 0.5;
      return;
    }
    const span = Math.min(duration, stats.cooldown * 0.6);
    const field = earlyField(key, k, 'tmShield', p, 40 * size, span,
      (e, z) => hit(e, 0.3, false, z), {
        pool: true, interval: 0.5, motion: z => Object.assign(z, movePoint(p)),
      });
    const shield = {
      key, until: clock + span, block() {
        if (p.legendShield !== shield || shield.until <= clock) return false;
        field.dead = true;
        p.legendShield = null;
        p.inv = Math.max(p.inv || 0, 0.3);
        const strength = 1 + familyArmorBonus();
        shake = Math.max(shake || 0, 3);
        familyPulse(key, k, movePoint(p), 36 * size, 114 * size, 0.26,
          (e, z) => hit(e, strength, false, z));
        return true;
      },
    };
    p.legendShield = shield;
  }, { reach: familyRange(123) });

catalogMove('family', 'dualWingbeat', 'Dual Wingbeat', 'FLYING', 'slash', 10, 1.1,
  'Bate as asas em sequência no mesmo lugar e ganha 22% de velocidade por 1,1 s.',
  ({ key, k, amount, size, hit }) => {
    const target = nearby(1, p, 200)[0];
    if (!target) return;
    p.wingbeatUntil = clock + 1.1;
    for (let i = 0; i < amount; i++) {
      const side = i % 2 ? 1 : -1;
      const at = { x: target.x + side * 6, y: target.y };
      const delay = i * 0.1;
      earlyField(key, k, 'dex_wave', at, 24 * size, 0.2, (e, z) => hit(e, 1, false, z),
        { delay, angle: side * 1.1, endHit: clock + delay + 0.06 });
    }
  }, { reach: 200 });

catalogMove('family', 'bite', 'Bite', 'DARK', 'fang', 10, 0.95,
  'A mordida marca o alvo. Cada marca que já estava nele acrescenta 40% de dano, até três marcas.',
  ({ key, k, size, hit }) => {
    const target = nearby(1, p, 112 * size)[0];
    if (!target) return;
    const n = target.mark?.until > clock ? Math.min(3, target.mark.stacks) : 0;
    const where = movePoint(target);
    earlyField(key, k, null, where, 20 * size, 0.24, (e, z) => hit(e, 1 + 0.4 * n, n === 3, z), {
      startHit: clock + 0.04, endHit: clock + 0.1,
      paint(g, z) {
        const gap = Math.max(0, 1 - (clock - z.born) / 0.065) * 14 * size;
        for (const side of [-1, 1]) {
          g.save();
          g.translate(z.x, z.y + side * gap);
          g.scale(size, side * size);
          rect(g, -20, 9, 40, 8, '#322036');
          for (let j = -2; j <= 2; j++) {
            const h = Math.abs(j) * 3 + 5;
            rect(g, 8 * j - 3, 12 - h, 6, h, '#f3e9f8');
          }
          g.restore();
        }
      },
    });
  }, { reach: familyRange(112) });

catalogMove('family', 'auroraVeil', 'Aurora Veil', 'ICE', 'field', 7, 5,
  'O véu de aurora acompanha seus passos, atrasa e pode congelar. Na neve, fica 25% maior e causa 30% mais dano.',
  ({ key, k, hit, size, duration, stats }) => {
    const snow = sky?.id === 'snow';
    const r = Math.min(208, 124 * size) * (snow ? 1.25 : 1);
    stats.chance = Math.min(0.3, stats.chance);
    earlyField(key, k, null, p, r, duration, (e, z) => {
      hit(e, snow ? 1.3 : 1, false, z);
      slowFoe(e, 1.2, 0.3);
    }, { interval: 0.6, motion: (z) => Object.assign(z, movePoint(p)), paint(g, z) {
      disk(g, z.x, z.y, z.r, '#48daff12');
      for (let i = 0; i < 18; i++) {
        const at = offsetAt(z, clock * 1.5 + i * 2.4, z.r * (1 + i % 5) / 6);
        rect(g, at.x, at.y - 6 * Math.sin(i + clock * 6), 4, 4, '#efffffbb');
      }
      const colors = ['#4afecd', '#74c9fb', '#c38ffe'];
      for (let i = 0; i < 60; i++) {
        const a = i * TAU / 60;
        const at = offsetAt(z, a, z.r);
        const h = 6 + 10 * (1 + Math.sin(4 * a + clock * 5));
        rect(g, at.x, at.y - h, 5, h, colors[Math.floor((i + clock * 6) / 5) % 3] + '70');
      }
    } });
  }, { reach: s => Math.min(208, 124 * s.area) * (sky?.id === 'snow' ? 1.25 : 1), paths: 'vortex arc burst cruel', stats: { duration: [2.6, [5, 0.45]], knockback: 0,
    ...familyStatus('freeze', 0.14, 0.8, 0, 0.1) } });

for (const [id, fields] of Object.entries({
  rollout: ['rolloutUntil'], dualWingbeat: ['wingbeatUntil'], wildCharge: ['wildChargeUntil'],
  avalanche: ['avalancheWound'], furySwipes: ['swipeBy', 'swipeChain'], furyCutter: ['furyChain'],
  meteorMash: ['mashChain', 'mashWound'], gigatonHammer: ['hammerRaised'],
})) {
  extraMoves['dex_' + id].onForget = () => {
    for (const field of fields) delete p[field];
  };
}
