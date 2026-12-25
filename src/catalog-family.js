// Habilidades de famílias. Alvos, deslocamentos e pulsos seguem o relógio da partida.
const familyRange = (reach) => (s) => reach * s.area;
function familyStatus(status, chance, time, power = 0, increment = 0) {
  return { status, chance, time, power, statusChance: [0, [5, increment]] };
}
function familyTough(e) {
  return e.big || e.legend || e.alpha || e.elite;
}
function familyPriority(foes) {
  return foes.sort((x, y) => Number(!!familyTough(y)) - Number(!!familyTough(x)) || y.max - x.max);
}
function familySiphon(key, e, fraction, impact) {
  const before = e.hp;
  impact();
  // O caminho de drenagem já recebe sua parcela através de pathHit.
  healFromHit(key, before - Math.max(0, e.hp), fraction - moveDrain(key));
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
      later(0.32 + 0.04 * i, () => {
        if (e.hp <= 0) return;
        const asleep = e.sleepUntil > clock;
        effect('cut', e, k, 22 * size, 0.16, angle(e, p), 12);
        familySiphon(key, e, 0.3, () => hit(e, asleep ? 3 : 1, asleep, p, false, { status: false }));
      });
    });
  }, { reach: familyRange(124), paths: 'arc drain burst hunter', tags: ['bite'],
    stats: { amount: [2, [2, 1], [8, 2]], knockback: 20, ...familyStatus('sleep', 0.5, 2.5, 0, 0.15) } });

catalogMove('family', 'forcePalm', 'Force Palm', 'FIGHTING', 'shot', 17, 1.4,
  'A palma de aura pode paralisar. Se o alvo já estiver paralisado, a aura o atravessa.',
  ({ a, amount, fire }) => {
    for (let i = 0; i < amount; i++)
      movingShot(fire, [shotAngle(a, i, amount, 0.31), 1, 460, 1, 16], (b) => {
        b.len = 0.34;
        const impact = b.impact;
        b.impact = (e) => {
          if (e.paralyzedUntil > clock) b.pierce++;
          impact(e);
        };
      });
  }, { reach: 164, paths: 'arc echo execute burst', tags: ['punch'],
    stats: { knockback: 60, amount: [1, [6, 1]], ...familyStatus('paralysis', 0.3, 1.6, 0, 0.15) } });

catalogMove('family', 'dig', 'Dig', 'GROUND', 'dash', 30, 4.5,
  'Entra na terra e escapa da perseguição. Emerge sob o maior alvo próximo, com prioridade para chefes.',
  ({ key, k, duration, stats, circle }) => {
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
      circle(p, 104);
      shake = Math.max(3, shake || 0);
    });
  }, { reach: 320, paths: 'trail burst arc hunter', stats: { duration: 0.9, knockback: 120 } });

catalogMove('family', 'twister', 'Twister', 'DRAGON', 'storm', 8, 3.8,
  'Redemoinhos vagam em espiral e arrastam os selvagens para o centro de cada funil.',
  ({ key, k, hit, amount, duration, size, a }) => {
    for (let i = 0; i < amount; i++) {
      const phase = a + (i * TAU) / amount;
      earlyField(key, k, null, p, 40 * size, duration, (e, z) => hit(e, 1, false, z), {
        interval: 0.48, paint: familySwirl,
        motion(z, t) {
          const radius = 90 + 65 * Math.sin(2.3 * t - 1);
          Object.assign(z, offsetAt(p, phase + t * 1.36, radius));
          if (clock >= (z.windAt || 0)) {
            z.windAt = clock + 0.08;
            for (const e of en)
              if (e.hp > 0 && dist(z, e) <= 1.85 * z.r + e.r) pullToCenter(e, z, 150, 0.08);
          }
        },
      });
    }
  }, { reach: familyRange(192), paths: 'vortex arc drain burst',
    stats: { duration: [3.5, [6, 0.45]], amount: [1, [3, 1], [8, 1]], knockback: 10 } });

catalogMove('family', 'sandTomb', 'Sand Tomb', 'GROUND', 'field', 6, 6,
  'A areia gira junto de você, arranha a cada 0,45 s, atrasa os inimigos e reduz pela metade o dano de contato.',
  ({ key, k, hit, size, duration }) => {
    for (const z of p.moveFields || []) if (z.key === key) z.dead = true;
    earlyField(key, k, null, p, 76 * size, duration, (e, z) => {
      hit(e, 1, false, z);
      setModifier(e, { status: 'weaken', time: 0.55, power: 0.5 });
    }, { interval: 0.45, flat: true, paint: familySwirl, motion: (z) => Object.assign(z, movePoint(p)) });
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
      const e = foes[i % foes.length];
      const point = offsetAt(e, angle(e, p), Math.min((e.s || 0) * 0.42, dist(p, e) * 0.5));
      earlyDrop(key, k, 'star', point, 43 * size, 0.42 + i * 0.09, (foe, z) => {
        hit(foe, mult, false, z);
        p.mashChain = Math.min(10, (p.mashChain || 0) + 1);
      }, { fall: 0.42, life: 0.16 });
    }
  }, { reach: 400, paths: 'vortex burst arc hunter', tags: ['punch'],
    stats: { knockback: 70, amount: [1, [3, 1], [8, 1]] } });

catalogMove('family', 'zenHeadbutt', 'Zen Headbutt', 'PSYCHIC', 'dash', 20, 1.3,
  'Dá um salto de cabeça. A pressão psíquica interrompe os inimigos no trajeto por meio segundo.',
  ({ hit, a, target, k, size }) => {
    effect('cut', p, k, 54 * size, 0.16, a, 18);
    moveLunge(a, Math.min(92, dist(p, target)), {
      time: 0.12, inv: 0.16, radius: 52 * size, hit: (e) => hit(e),
    });
  }, { reach: (s) => 92 + 52 * s.area, paths: 'arc burst execute hunter',
    stats: { knockback: 110, ...familyStatus('sleep', 1, 0.5) } });

catalogMove('family', 'foulPlay', 'Foul Play', 'DARK', 'slash', 13, 1.8,
  'Garras ilusórias escolhem os golpes de contato mais fortes e usam essa força contra os donos, até 5×.',
  ({ k, amount, hit, size }) => {
    const foes = nearby(Infinity, p, 300).sort((x, y) => y.contact - x.contact);
    foes.slice(0, amount).forEach((e, i) => {
      effect('mark', e, k, 26 * size, 0.18);
      later(0.18 + 0.05 * i, () => {
        if (e.hp <= 0) return;
        effect('cut', e, k, 29 * size, 0.2, angle(e, p), 18);
        hit(e, clamp((e.contact || 9) / 9, 0.75, 5));
      });
    });
  }, { reach: 300, tags: ['slice'], paths: 'arc echo burst hunter',
    stats: { amount: [1, [2, 1], [6, 1]], knockback: 30 } });

catalogMove('family', 'bodySlam', 'Body Slam', 'NORMAL', 'dash', 22, 3.5,
  'Avança até a maior concentração de inimigos próximos e aterrissa numa onda que pode paralisar.',
  ({ target, circle, k, size }) => {
    const to = denseTarget(nearby(48, p, 240), 68, true) || target;
    effect('mark', to, k, 100 * size, 0.42);
    moveLunge(angle(p, to), Math.min(240, dist(p, to)), {
      time: 0.42, inv: 0.52, done() {
        circle(p, 100);
        burst(p.x, p.y, k, 69, 15);
        shake = Math.max(4, shake || 0);
      },
    });
  }, { reach: 240, paths: 'trail arc burst hunter', stats: { knockback: 140, ...familyStatus('paralysis', 0.4, 1.6, 0, 0.2) } });

catalogMove('family', 'dynamicPunch', 'Dynamic Punch', 'FIGHTING', 'strike', 34, 3.2,
  'Carrega o punho por um instante. A pancada explode e confunde os selvagens, que podem trombar entre si.',
  ({ a, size, k, circle, target }) => {
    const r = Math.min(56 * size, dist(target, p));
    effect('mark', offsetAt(p, a, r), k, 52 * size, 0.2);
    later(0.2, () => {
      const o = offsetAt(p, a, r);
      circle(o, 52);
      burst(o.x, o.y, k, 52, 14);
    });
  }, { reach: familyRange(108), tags: ['punch'], paths: 'trail arc cruel burst',
    stats: { knockback: 180, ...familyStatus('confuse', 1, 2) } });

catalogMove('family', 'rollout', 'Rollout', 'ROCK', 'orb', 5, 5,
  'Rola sob seu comando com um bônus de velocidade. Cada impacto dobra a força do próximo até o limite de 5×.',
  ({ key, hit, k, size, duration }) => {
    let power = 1;
    p.gallopUntil = Math.max(p.gallopUntil || 0, clock + duration);
    earlyField(key, k, 'tmBoulder', p, 40 * size, duration, (e, z) => {
      hit(e, power, false, z);
      power = Math.min(5, power * 2);
    }, { interval: 0.32, motion(z, t) {
      Object.assign(z, movePoint(p));
      z.angle = t * 9;
    } });
  }, { reach: familyRange(128), paths: 'trail drain burst hunter', stats: { knockback: 40, duration: [2, [5, 0.6]] } });

catalogMove('family', 'iceBall', 'Ice Ball', 'ICE', 'orb', 7, 1.6,
  'A bola de neve cresce e dobra o dano a cada acerto até 5×. A partir daí congela quem atravessar.',
  ({ a, amount, fire, hit, size }) => {
    for (let i = 0; i < amount; i++)
      movingShot(fire, [shotAngle(a, i, amount, 0.24), 1, 300, Infinity, 11], (b) => {
        let power = 1;
        b.impact = (e) => {
          hit(e, power, false, b, true);
          if (power >= 5) freezeFoe(e, 0.9);
          power = Math.min(5, power * 2);
          b.r = Math.min(26 * size, b.r + 3 * size);
        };
      });
  }, { paths: 'guide rear burst cruel', stats: { amount: [1, [6, 1]], knockback: 30, ...familyStatus('slow', 1, 1, 0.35) } });

catalogMove('family', 'furyCutter', 'Fury Cutter', 'BUG', 'slash', 7, 0.8,
  'Cada corte certeiro fortalece o próximo até 4×. Errar interrompe a sequência.',
  ({ cut, a, size, k }) => {
    const steps = p.furyChain || 0;
    let connected = false;
    cut(a, 115, 1.04, 1 + steps, () => { connected = true; });
    for (let i = 1; i <= steps; i++) effect('cut', p, k, (79 - 13 * i) * size, 0.2, a, 11);
    p.furyChain = connected ? Math.min(3, steps + 1) : 0;
  }, { reach: familyRange(115), paths: 'twin trail burst execute', tags: ['slice'], stats: { knockback: 25 } });

catalogMove('family', 'sacredSword', 'Sacred Sword', 'FIGHTING', 'slash', 16, 1.9,
  'A lâmina espectral varre um arco, atravessa escudos e ignora a resistência de tipo.',
  ({ key, a, hit, k, size, amount }) => {
    multiple(amount, 0.18, (i) => {
      const dir = a + (i % 2 ? 0.26 : -0.26);
      effect('cut', p, k, 98 * size, 0.22, dir, 20);
      hitProps(p.x, p.y, 84 * size);
      for (const e of nearby(Infinity, p, 126 * size)) {
        if (Math.cos(dir - angle(p, e)) < Math.cos(1.2) && dist(p, e) > 28) continue;
        const antiResist = 1 / Math.min(1, typeFactor(techniques[key].tag, e.types));
        throughWard(e, () => hit(e, antiResist));
      }
    });
  }, { reach: familyRange(126), paths: 'trail echo burst hunter', tags: ['slice'],
    stats: { knockback: 70, amount: [1, [6, 1]] } });

catalogMove('family', 'snarl', 'Snarl', 'DARK', 'wave', 10, 2,
  'O rugido salta de alvo em alvo. Cada onda seguinte ganha alcance e mais 15% de impacto.',
  ({ k, amount, size, hit, a }) => {
    const used = new Set();
    let from = movePoint(p);
    multiple(amount, 0.16, (i) => {
      const foe = nearby(Infinity, from, i ? 220 * size : 340).find((e) => !used.has(e));
      if (foe) used.add(foe);
      const dir = foe ? angle(from, foe) : a;
      const to = foe ? movePoint(foe) : offsetAt(from, dir, 112);
      const source = from;
      lineAttack(source, dir, dist(to, source) + 24, (22 + 4 * i) * size, k,
        (e) => hit(e, 1.15 ** i, false, source));
      from = to;
    });
  }, { reach: 340, paths: 'arc trail burst cruel', tags: ['sound'], stats: { amount: [3, [3, 1], [8, 1]], knockback: 40 } });

catalogMove('family', 'gigaImpact', 'Giga Impact', 'NORMAL', 'dash', 42, 8,
  'Dispara contra a horda e provoca um impacto enorme. A recuperação obriga você a parar por um segundo.',
  ({ a, k, target, circle }) => {
    moveLunge(a, Math.min(144, dist(target, p)), {
      time: 0.18, inv: 0.34, done() {
        circle(p, 128);
        burst(p.x, p.y, k, 115, 22);
        shake = Math.max(6, shake || 0);
        p.beamRootUntil = Math.max(p.beamRootUntil || 0, clock + 1);
      },
    });
  }, { reach: 220, paths: 'trail arc burst hunter', stats: { knockback: 260 } });

catalogMove('family', 'flail', 'Flail', 'NORMAL', 'wave', 9, 1.2,
  'Gira a cauda em todas as direções. Com poucos PV, o giro ganha pancadas e chega a triplicar o dano.',
  ({ k, amount, size, a, hit }) => {
    const lost = 1 - p.hp / p.max;
    const n = amount + Math.min(2, Math.floor(lost * 3));
    multiple(n, 0.07, (i) => {
      const dir = a + (TAU * i) / n;
      const o = offsetAt(p, dir, 45 * size);
      effect('cut', p, k, 65 * size, 0.19, dir, 15);
      hitProps(o.x, o.y, 46 * size);
      for (const e of nearby(Infinity, o, 46 * size)) hit(e, 1 + Math.min(2, lost * 2.5));
    });
  }, { reach: familyRange(91), paths: 'trail drain arc burst', stats: { amount: [3, [6, 1]], knockback: 50 } });

function familyComboCount(amount) {
  const roll = runRandom();
  return (roll < 0.35 ? 2 : roll < 0.7 ? 3 : roll < 0.85 ? 4 : 5) + amount - 1;
}
catalogMove('family', 'boneRush', 'Bone Rush', 'GROUND', 'strike', 10, 1.6,
  'Desfere uma sequência de duas a cinco pancadas de osso. A última empurra com força.',
  ({ a, k, size, amount, hit }) => {
    const count = familyComboCount(amount);
    multiple(count, 0.09, (i) => {
      const foe = nearby(1, p, 104 * size)[0];
      const dir = foe ? angle(p, foe) : a;
      effect('cut', p, k, 70 * size, 0.15, dir + (i % 2 ? 0.28 : -0.28), 16);
      for (const e of nearby(Infinity, offsetAt(p, dir, 48 * size), 56 * size))
        hit(e, 1, false, p, false, { knockback: i === count - 1 ? 150 : 15 });
    });
  }, { reach: familyRange(104), paths: 'trail echo burst execute', stats: { knockback: 35, amount: [1, [6, 1]] } });

// A roleta invoca o comportamento do golpe sem trocar o inventário ou a chave do dano.
// Somente técnicas sem estado persistente entram no sorteio.
catalogMove('family', 'metronome', 'Metronome', 'NORMAL', 'star', 8, 2.4,
  'Sorteia uma técnica a cada uso. Há 15% de chance de soltar uma rajada rara de quatro raios.',
  (c) => {
    const { key, line, a, size, k } = c;
    if (runRandom() < 0.15) {
      for (let i = 0; i < 4; i++) line(a + i * Math.PI / 2, 336, 15, 2.8);
      return;
    }
    const choices = ['snarl', 'iceBall', 'twister', 'forcePalm', 'flail', 'boneRush', 'sacredSword'];
    const skill = techniques['dex_' + choices[Math.floor(runRandom() * choices.length)]];
    earlyField(key, skill.k, skill.icon, { x: p.x, y: p.y - 48 }, 18 * size, 0.65, null, { startHit: Infinity });
    // Se o alvo estiver distante, a nota do metrônomo também viaja até ele.
    if (dist(p, c.target) > 106 * size) c.fire(a, 1, 380, 1, 9);
    effect('ring', p, k, 22, 0.22);
    skill.cast({ ...c, k: skill.k, amount: c.amount + 1, duration: 1.8 });
  }, { reach: 340, paths: 'trail arc burst echo', stats: { amount: [1, [6, 1]] } });

catalogMove('family', 'curse', 'Curse', 'GHOST', 'orb', 1.2, 9,
  'Gasta 15% dos PV atuais e amaldiçoa os mais fortes. A cada meio segundo drena uma fração da vida máxima do alvo. Exige 25% dos seus PV.',
  ({ key, k, hit, amount, duration, echo }) => {
    if (p.hp < p.max / 4) return;
    const foes = familyPriority(nearby(Infinity, p, 450)).slice(0, amount);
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
        throughWard(e, () => hit(e, amount / Math.min(1, typeFactor(techniques[key].tag, e.types))));
      }, { interval: 0.5, touch: (e) => e === foe, motion(z) {
        if (foe.hp <= 0) z.dead = true;
        z.x = foe.x;
        z.y = foe.y - foe.r - 20;
      } });
    }
  }, { reach: 450, paths: 'arc drain burst hunter',
    stats: { amount: [1, [3, 1], [8, 1]], damage: [1.2, [2, 0.3], [5, 0.4], [7, 0.3, 0]], duration: 6 } });
