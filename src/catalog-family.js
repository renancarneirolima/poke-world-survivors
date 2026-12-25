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
    p.rolloutUntil = clock + duration;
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

function familyRecoil(share, limit = share) {
  let paid = 0;
  const cap = Math.ceil(p.max * limit);
  return () => {
    const cost = Math.min(Math.ceil(p.max * share), p.hp - 1, cap - paid);
    if (cost <= 0) return;
    p.hp -= cost;
    paid += cost;
    popNumber(p, 'hurt', cost, '#ff8e96', '−');
  };
}
function familyArmorBonus() {
  return 0.12 * Math.max(0, (p.armor || 0) + (p.vest || 0) + passiveStat('armor'));
}
// Explosões arremessadas seguem o arco até um ponto fixo, mesmo se o parceiro se mover.
function familyLob(key, k, icon, to, radius, time, land) {
  const from = movePoint(p);
  earlyField(key, k, icon, to, radius, time, null, {
    startHit: Infinity,
    paint(g, z) {
      const t = clamp((clock - z.born) / time, 0, 1);
      const x = from.x + t * (to.x - from.x);
      const y = from.y + t * (to.y - from.y);
      oval(g, to.x, to.y, radius * 0.7, radius * 0.36, '#22133e44');
      stamp(g, icon, k, x, y - 64 * Math.sin(Math.PI * t), Math.min(radius, 30), t * TAU);
    },
  });
  later(time, () => {
    effect('ring', to, k, radius, 0.27);
    burst(to.x, to.y, k, radius, 8);
    hitProps(to.x, to.y, radius);
    for (const e of nearby(Infinity, to, radius)) land(e, to);
  });
}

catalogMove('family', 'fieryDance', 'Fiery Dance', 'FIRE', 'orb', 9, 2.4,
  'As chamas se abrem em espiral e retornam ao centro. Há 50% de chance de fortalecer seus golpes em 15% por 4 s.',
  ({ key, k, size, a, amount, hit }) => {
    if (runRandom() < 0.5) {
      p.danceMightUntil = clock + 4;
      burst(p.x, p.y, k, 25, 8);
    }
    for (let i = 0; i < amount; i++)
      earlyField(key, k, 'flame', p, 14 * size, 1.35, (e, z) => hit(e, 1, false, z), {
        interval: 0.66,
        motion(z, t) {
          const dir = a + TAU * (t * 0.44 + i / amount);
          Object.assign(z, offsetAt(p, dir, (13 + 91 * Math.sin(Math.PI * t / 1.35)) * size));
          z.angle = dir + 1.57;
        },
      });
  }, { reach: familyRange(120), paths: 'trail arc burst cruel',
    stats: { amount: [6, [3, 2], [8, 2]], knockback: 30, ...familyStatus('burn', 0.2, 2.5, 0.3, 0.15) } });

catalogMove('family', 'overdrive', 'Overdrive', 'ELECTRIC', 'wave', 7, 2.6,
  'Cada batida libera uma onda. A quarta e a última batidas são mais potentes e podem paralisar.',
  ({ key, k, size, amount, hit }) => {
    multiple(amount, 0.22, (i) => {
      const accent = (i + 1) % 4 === 0 || i === amount - 1;
      const r = (accent ? 144 : 94) * size;
      earlyRing(key, k, 10, r, 0.4, (e, z) =>
        hit(e, accent ? 1.8 : 1, false, z, false, { status: accent, knockback: accent ? 70 : 17 }));
      if (accent) burst(p.x, p.y, k, r * 0.45, 10);
    });
  }, { reach: familyRange(132), paths: 'arc cruel burst echo', tags: ['sound'],
    stats: { amount: [4, [3, 1], [8, 2]], knockback: 35, ...familyStatus('paralysis', 0.35, 1.2, 0, 0.2) } });

catalogMove('family', 'gigatonHammer', 'Gigaton Hammer', 'STEEL', 'strike', 22, 2.2,
  'Alterna uma martelada pesada após um breve preparo com uma pancada rápida de 22% da força.',
  ({ key, k, size, target, a, hit, cut, echo }) => {
    const tap = !!p.hammerRaised;
    if (!echo) p.hammerRaised = !tap;
    if (tap) return cut(a, 112, 0.89, 0.22);
    const at = offsetAt(p, a, Math.min(dist(p, target), 55 * size));
    earlyDrop(key, k, techniques[key].icon, at, 60 * size, 0.38, (e, z) => hit(e, 1, false, z),
      { fall: 0.38, life: 0.13 });
    later(0.38, () => {
      shake = Math.max(5, shake || 0);
      burst(at.x, at.y, k, 75, 13);
    });
  }, { reach: familyRange(110), paths: 'trail arc burst hunter', stats: { knockback: 170 } });

catalogMove('family', 'bitterBlade', 'Bitter Blade', 'FIRE', 'slash', 15, 1.7,
  'Um arco de fogo atinge vários inimigos, pode queimá-los e restaura metade do dano causado.',
  ({ key, k, hit, size, amount, a }) => {
    multiple(amount, 0.19, (i) => {
      const dir = a + (i % 2 ? -0.15 : 0.15);
      effect('cut', p, k, 81 * size, 0.22, dir, 25);
      hitProps(p.x, p.y, 85 * size);
      for (const foe of nearby(Infinity, p, 102 * size))
        if (dist(p, foe) < 30 || Math.cos(angle(p, foe) - dir) > Math.cos(1.2))
          familySiphon(key, foe, 0.5, () => hit(foe));
    });
  }, { reach: familyRange(102), paths: 'trail arc burst cruel',
    stats: { amount: [1, [6, 1]], knockback: 60, ...familyStatus('burn', 0.15, 2.5, 0.3, 0.2) } });

catalogMove('family', 'leechLife', 'Leech Life', 'BUG', 'fang', 5, 0.5,
  'Mordidas rápidas em alvos próximos drenam metade do dano para recuperar PV.',
  ({ key, amount, size, k, hit }) => {
    for (const e of nearby(amount, p, 92 * size)) {
      effect('beam', e, k, dist(p, e), 0.22, angle(e, p), 3);
      familySiphon(key, e, 0.5, () => hit(e));
    }
  }, { reach: familyRange(92), paths: 'cruel arc burst hunter',
    stats: { knockback: 8, amount: [1, [3, 1], [8, 1]] } });

catalogMove('family', 'furySwipes', 'Fury Swipes', 'NORMAL', 'slash', 6, 1,
  'Encadeia duas a cinco arranhadas. Permanecer em combate corpo a corpo aumenta a sequência.',
  ({ a, amount, size, cut, stats, echo }) => {
    const combo = p.swipeBy >= clock ? Math.min(3, (p.swipeChain || 0) + 1) : 0;
    if (!echo) {
      p.swipeBy = clock + stats.cooldown + 0.28;
      p.swipeChain = combo;
    }
    multiple(1 + combo + amount, 0.085, (i) => {
      const aim = nearby(1, p, 96 * size)[0];
      cut((aim ? angle(p, aim) : a) + (i % 2 ? -0.28 : 0.28), 96, 0.79);
    });
  }, { reach: familyRange(96), paths: 'twin trail burst execute',
    stats: { knockback: 15, amount: [1, [6, 1]] } });

catalogMove('family', 'heavySlam', 'Heavy Slam', 'STEEL', 'wave', 18, 2.8,
  'Aterrissa com todo o peso. Armadura e PV máximos acima de 100 aumentam o impacto, até o triplo.',
  ({ k, circle, size }) => {
    const power = Math.min(3, 1 + familyArmorBonus() + Math.max(0, p.max - 100) / 200);
    effect('mark', p, k, 80 * size, 0.3);
    later(0.3, () => {
      circle(p, 80, power);
      effect('ring', p, k, 94 * size);
      shake = Math.max(3.5, shake || 0);
    });
  }, { reach: familyRange(80), paths: 'trail arc burst hunter', stats: { knockback: 150 } });

catalogMove('family', 'bulldoze', 'Bulldoze', 'GROUND', 'wave', 13, 2.4,
  'Uma fileira de rochas avança em linha reta e atrasa todos que atravessar.',
  ({ a, k, amount, key, size, hit }) => {
    const origin = movePoint(p);
    for (let i = 0; i < amount; i++) {
      const dir = shotAngle(a, i, amount, 0.4);
      const start = offsetAt(origin, dir + Math.PI / 2, -44 * size);
      earlyField(key, k, 'tmBoulder', start, 20 * size, 0.9, (e, z) => hit(e, 1, false, z), {
        span: 88 * size, angle: dir + Math.PI / 2,
        motion(z, age) {
          Object.assign(z, offsetAt(start, dir, 260 * age));
          const end = offsetAt(z, z.angle, z.span);
          sliceProps(z.x, z.y, end.x, end.y, z.r);
        },
        touch(e, z) {
          const length = (e.x - z.x) * Math.cos(z.angle) + (e.y - z.y) * Math.sin(z.angle);
          return dist(e, offsetAt(z, z.angle, clamp(length, 0, z.span))) <= e.r + z.r;
        },
      });
    }
  }, { reach: 235, paths: 'trail arc burst cruel',
    stats: { amount: [1, [5, 1]], knockback: 40, ...familyStatus('slow', 1, 1.6, 0.4) } });

catalogMove('family', 'perishSong', 'Perish Song', 'NORMAL', 'wave', 24, 16,
  'A nota inicial marca os inimigos visíveis. Após 3 s, o refrão atinge os marcados e causa dano proporcional nos chefes.',
  ({ key, k, hit, stats }) => {
    effect('ring', p, k, 350, 0.6);
    for (const e of en.filter(inSight)) {
      hit(e, 0.12, false, p, false, { knockback: 0 });
      if (e.hp <= 0) continue;
      earlyField(key, k, 'star', e, 12, 3, null, {
        startHit: Infinity,
        motion(z, t) {
          if (e.hp <= 0) z.dead = true;
          z.x = e.x;
          z.y = e.y - e.r - 20;
          z.r = 8 + 6 * (1 - t % 1);
        },
      });
      later(3, () => {
        if (e.hp <= 0) return;
        if (e.big || e.legend) hit(e, (0.06 * e.max) / Math.max(1, stats.damage));
        else hit(e, 1);
        burst(e.x, e.y, k, 20, 6);
      });
    }
  }, { paths: 'arc drain burst hunter', tags: ['sound'], stats: { knockback: 0 } });

catalogMove('family', 'chargeBeam', 'Charge Beam', 'ELECTRIC', 'beam', 14, 1.8,
  'Raios retos cortam a horda. Há 70% de chance de fortalecer seus golpes em 10% por 5 s.',
  ({ line, a, amount, size, k }) => {
    for (let i = 0; i < amount; i++) line(shotAngle(a, i, amount, 0.42), 240 * size, 12);
    if (runRandom() < 0.7) {
      p.chargeMightUntil = clock + 5;
      burst(p.x, p.y, k, 23, 10);
    }
  }, { reach: familyRange(240), stats: { knockback: 30, amount: [1, [5, 1]] } });

catalogMove('family', 'moonblast', 'Moonblast', 'FAIRY', 'orb', 18, 1.9,
  'Um orbe lunar explode ao atingir até dois alvos. Os clarões também podem reduzir o ataque dos vizinhos.',
  ({ fire, a, amount, k, size, hit }) => {
    for (let i = 0; i < amount; i++)
      fire(shotAngle(a, i, amount, 0.32), 1, 220, 2, 18, (foe, b) => {
        effect('ring', b, k, 52 * size, 0.29);
        for (const e of nearby(Infinity, b, 52 * size)) if (e !== foe) hit(e, 0.6, false, b);
      });
  }, { paths: 'guide rear burst cruel',
    stats: { knockback: 50, amount: [1, [6, 1]], pierce: 2, ...familyStatus('weaken', 0.5, 3, 0.3, 0.15) } });

catalogMove('family', 'frostBreath', 'Frost Breath', 'ICE', 'shot', 7, 1.5,
  'Solta uma rajada gelada em leque. Em alvos já gelados ou congelados, o dano crítico vale 2,2×.',
  ({ fire, a, amount, hit }) => {
    for (let i = 0; i < amount; i++)
      movingShot(fire, [shotAngle(a, i, amount, 0.16), 1, 300, 1, 12], (b) => {
        b.len = 0.8;
        b.impact = (e) => {
          const chilled = e.chill > clock || e.frozen > clock;
          hit(e, chilled ? 2.2 : 1, chilled, b, true);
        };
      });
  }, { reach: 240, paths: 'rear guide cruel burst',
    stats: { knockback: 15, amount: [5, [3, 1], [6, 2]], ...familyStatus('slow', 0.5, 1.5, 0.35, 0.2) } });

catalogMove('family', 'avalanche', 'Avalanche', 'ICE', 'storm', 14, 3,
  'Derruba fileiras de gelo sobre a horda. Se sofreu dano desde o último disparo, revida em dobro.',
  ({ key, hit, amount, k, size, echo }) => {
    const wound = p.recentHits?.at(-1);
    const counter = wound && wound !== p.avalancheWound;
    if (!echo) p.avalancheWound = wound;
    const targets = nearby(amount, p, 400);
    for (const foe of targets) {
      const at = movePoint(foe);
      for (let i = -2; i <= 2; i++) {
        const start = { x: at.x + i * 24 * size, y: at.y - 168 };
        earlyField(key, k, 'tmIce', start, 18 * size, 0.38, (e, z) => hit(e, counter ? 2 : 1, !!counter, z), {
          delay: 0.04 * Math.abs(i), angle: Math.PI, motion(z, t) { z.y = start.y + 600 * t; },
        });
      }
    }
  }, { reach: 400, paths: 'vortex trail burst cruel',
    stats: { knockback: 90, amount: [1, [5, 1]], ...familyStatus('slow', 0.4, 1.2, 0.35, 0.2) } });

catalogMove('family', 'braveBird', 'Brave Bird', 'FLYING', 'dash', 24, 2.8,
  'Mergulha pela linha com mais inimigos. Cada acerto custa 2% dos PV máximos, até 6%, sem gastar o último PV.',
  ({ k, a, hit, size }) => {
    const foes = nearby(48, p, 280);
    const recoil = familyRecoil(0.02, 0.06);
    const radius = 32 * size;
    let best = a, count = -1;
    for (const target of foes) {
      const dir = angle(p, target);
      let n = 0;
      for (const e of foes) {
        const along = (e.x - p.x) * Math.cos(dir) + (e.y - p.y) * Math.sin(dir);
        if (dist(e, offsetAt(p, dir, clamp(along, 0, 192))) < radius + e.r) n++;
      }
      if (n > count) {
        best = dir;
        count = n;
      }
    }
    effect('beam', p, k, 192, 0.24, best, radius * 0.62);
    moveLunge(best, 192, { time: 0.2, radius, inv: 0.26, hit(e) {
      hit(e);
      recoil();
    } });
  }, { reach: 204, paths: 'trail arc burst hunter', stats: { knockback: 90 } });

catalogMove('family', 'weatherBall', 'Weather Ball', 'NORMAL', 'orb', 13, 1.7,
  'Muda com o clima. O sol queima, a chuva atrasa, a areia enfraquece e a neve pode congelar.',
  ({ key, size, amount, hit, stats }) => {
    const fronts = {
      sun: [1, 1.35, familyStatus('burn', 0.8, 2.5, 0.3)],
      rain: [2, 1.2, familyStatus('slow', 1, 1.5, 0.5)],
      sand: [17, 1.1, familyStatus('weaken', 0.6, 3, 0.3)],
      snow: [9, 1.2, familyStatus('freeze', 0.35, 1.2)],
    };
    const [tag, spread, status] = fronts[sky?.id] || [10, 1];
    const power = tag === 9 || tag === 17 ? 1.5 : 1;
    const k = paintType[tag];
    for (const foe of nearby(amount, p, 392)) {
      familyLob(key, k, techniques[key].icon, movePoint(foe), 54 * size * spread, 0.36, (e, z) => {
        hit(e, power, false, z, false, { tag, k });
        if (status) attackStatus(e, status, stats.damage * power);
      });
    }
  }, { reach: 392, paths: 'trail echo burst hunter', stats: { amount: [1, [5, 1]], knockback: 50 } });

catalogMove('family', 'accelerock', 'Accelerock', 'ROCK', 'strike', 8, 0.7,
  'Estilhaços de pedra acertam imediatamente os alvos próximos e empurram os selvagens.',
  ({ amount, hit, k, size }) => {
    for (const e of nearby(amount, p, 300)) {
      effect('beam', p, k, dist(p, e), 0.16, angle(p, e), 5 * size);
      burst(e.x, e.y, k, 20, 6);
      hit(e);
    }
  }, { reach: 300, paths: 'arc echo burst execute', stats: { knockback: 70, amount: [1, [3, 1], [8, 1]] } });

catalogMove('family', 'zapCannon', 'Zap Cannon', 'ELECTRIC', 'orb', 12, 3.2,
  'Um orbe elétrico lento paralisa todos no caminho e pode atingir o mesmo alvo de novo a cada meio segundo.',
  ({ fire, amount, a }) => {
    for (let i = 0; i < amount; i++)
      movingShot(fire, [shotAngle(a, i, amount, 0.3), 1, 140, Infinity, 22], (b) => {
        b.len = 2.8;
        b.repeat = 0.5;
        b.nextHits = new Map();
      });
  }, { reach: 390, paths: 'guide rear arc cruel',
    stats: { knockback: 20, amount: [1, [6, 1]], ...familyStatus('paralysis', 1, 1.6) } });

catalogMove('family', 'aerialAce', 'Aerial Ace', 'FLYING', 'slash', 12, 1.3,
  'Cortes aéreos seguem os inimigos escolhidos mesmo quando eles mudam de direção.',
  ({ amount, hit, k, size }) => {
    const targets = nearby(amount, p, 340);
    multiple(amount, 0.1, (i) => {
      const e = targets[i % targets.length];
      if (!e || e.hp <= 0) return;
      effect('cut', e, k, 30 * size, 0.19, angle(e, p) + (i % 2 ? 0.6 : -0.6), 19);
      hit(e);
    });
  }, { reach: 340, paths: 'trail arc burst execute', stats: { knockback: 40, amount: [2, [3, 1], [8, 1]] } });

catalogMove('family', 'crossPoison', 'Cross Poison', 'POISON', 'slash', 16, 1.4,
  'Cruza as garras em X sobre o inimigo. Pode envenenar e tem 25% de chance de dano dobrado.',
  ({ amount, hit, k, size }) => {
    for (const foe of nearby(amount, p, 138 * size)) {
      const crit = runRandom() < 0.25;
      for (const a of [-0.78, 0.78]) {
        effect('beam', offsetAt(foe, a, -26 * size), k, 52 * size, 0.22, a, crit ? 11 : 8);
      }
      hit(foe, crit ? 2 : 1, crit);
    }
  }, { reach: familyRange(138), paths: 'trail echo burst cruel',
    stats: { amount: [1, [5, 1]], knockback: 50, ...familyStatus('poison', 0.4, 3, 0.3, 0.2) } });

catalogMove('family', 'rockBlast', 'Rock Blast', 'ROCK', 'shot', 11, 1.6,
  'Lança de duas a cinco pedras em sequência, reajustando a mira se o alvo cair. Cada pedra para no primeiro impacto.',
  ({ fire, a, amount }) => {
    multiple(familyComboCount(amount), 0.09, () => {
      const e = nearby(1, p, 410)[0];
      const b = fire(e ? angle(p, e) : a, 1, 480, 1, 11);
      b.icon = 'tmBoulder';
    });
  }, { reach: 410, paths: 'guide split rear burst',
    stats: { amount: [1, [6, 1]], pierce: 1, knockback: 60 } });

catalogMove('family', 'cottonSpore', 'Cotton Spore', 'GRASS', 'field', 3, 4.5,
  'Uma nuvem de algodão paira sobre o maior grupo próximo. Os inimigos ficam 65% mais lentos enquanto atravessam.',
  ({ key, k, duration, amount, hit, size }) => {
    let choices = nearby(52, p, 340);
    for (let i = 0; i < amount && choices.length; i++) {
      const center = denseTarget(choices, 80, true);
      choices = choices.filter((e) => dist(e, center) > 60 * size);
      earlyField(key, k, null, center, 60 * size, duration, (e, z) => hit(e, 1, false, z), {
        interval: 0.5, paint(g, z) {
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
  if (p.rolloutUntil > clock) return 1.25;
  return p.wingbeatUntil > clock ? 1.22 : 1;
}

catalogMove('family', 'wildCharge', 'Wild Charge', 'ELECTRIC', 'dash', 18, 4.2,
  'Ganha 30% de velocidade e eletrifica o corpo. Acertos podem paralisar e custam até 5% dos PV máximos por uso.',
  ({ key, k, size, hit, duration }) => {
    const recoil = familyRecoil(0.01, 0.05);
    p.wildChargeUntil = clock + duration;
    earlyField(key, k, 'star', p, 32 * size, duration, (e, z) => {
      hit(e, 1, false, z);
      recoil();
    }, { interval: 0.3, pool: true, motion(z, t) {
      z.angle = t * 12;
      Object.assign(z, movePoint(p));
    } });
  }, { reach: familyRange(120), paths: 'trail arc burst cruel',
    stats: { duration: [1.8, [3, 0.5]], knockback: 80, ...familyStatus('paralysis', 0.25, 1, 0, 0.2) } });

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
  'Espalha esporos em volta e adormece os inimigos próximos. Quando acordam ainda estão lentos.',
  ({ circle, k, size, stats }) => {
    burst(p.x, p.y, k, 100 * size, 17);
    circle(p, 100, 1, 'root', (e) => {
      if (e.sleepUntil > clock) slowFoe(e, stats.time + 1, 0.35);
    });
  }, { reach: familyRange(100), paths: 'arc echo burst cruel',
    stats: { knockback: 0, ...familyStatus('sleep', 0.85, 2.5, 0, 0.15) } });

catalogMove('family', 'waterfall', 'Waterfall', 'WATER', 'wave', 18, 2.1,
  'Uma sequência de jatos sobe do chão e interrompe quem passa. A força aumenta a cada evolução do parceiro.',
  ({ key, k, amount, a, hit, size }) => {
    const mult = [0.5, 1.25, 1.35][p.form || 0];
    for (let i = 0; i < amount; i++) {
      const at = offsetAt(p, a, 24 + i * 36);
      const delay = 0.06 * i;
      earlyField(key, k, 'drop', at, 22 * size, 0.54, (e, z) => hit(e, mult, false, z), {
        delay, startHit: clock + delay + 0.07, endHit: clock + delay + 0.2,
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
  }, { reach: (s) => 24 + (s.amount - 1) * 36 + s.area * 22, paths: 'arc trail burst echo',
    stats: { amount: [4, [3, 1], [6, 2]], knockback: 70, ...familyStatus('sleep', 1, 0.5) } });

catalogMove('family', 'lastResort', 'Last Resort', 'NORMAL', 'star', 36, 3.8,
  'Uma estrela cai no alvo. Com quatro outros golpes, sai de 20% para 100% da força. Com cinco, alcança 115%.',
  ({ key, k, size, hit, target }) => {
    const others = Object.keys(p.moves).filter((id) => id !== key && p.moves[id]).length;
    const ready = others >= 4;
    const mult = ready ? 1 + 0.15 * (others - 4) : 0.2;
    const where = movePoint(target);
    const radius = size * (ready ? 60 : 24);
    earlyDrop(key, k, 'star', where, radius, 0.22, (e, z) =>
      hit(e, mult, ready, z, false, { knockback: ready ? 200 : 60 }), { life: 0.12 });
    later(0.22, () => burst(where.x, where.y, k, radius, ready ? 14 : 5));
  }, { reach: 410, paths: 'arc trail execute echo', stats: { knockback: 200 } });

// O ataque inicial funciona parado. Só o rastro mede a distância percorrida.
// Uma travessia instantânea entre dois pontos não deve cobrir o mapa de poças.
function familyTrail(c, fire) {
  const { key, k, hit, size, duration, circle } = c;
  const step = fire ? 28 : 32;
  const power = () => !fire ? 1 : !p.moving ? 0.5 : Math.min(1.8, 1 + Math.max(0, walkSpeed() / unitScale - 68) * 0.02);
  let prev = movePoint(p);
  circle(p, fire ? 68 : 56, power());
  ongoingMove(key, duration, () => {
    if (p.hidden || dist(prev, p) > step * 5) {
      prev = movePoint(p);
      return;
    }
    while (dist(prev, p) >= step) {
      prev = offsetAt(prev, angle(prev, p), step);
      const mult = power() * (fire ? 0.6 : 0.7);
      earlyField(key, k, fire ? 'flame' : 'tmIce', prev, (fire ? 24 : 26) * size, fire ? 1.4 : 1.8,
        (e, z) => hit(e, mult, false, z), { pool: true, interval: fire ? 0.4 : 0.5 });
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
    effect('ring', p, k, 100 * size);
    burst(p.x, p.y, k, 95 * size, 19);
    hitProps(p.x, p.y, 100 * size);
    for (const e of nearby(Infinity, p, 100 * size)) familySiphon(key, e, 0.12, () => hit(e));
  }, { reach: familyRange(100), paths: 'arc echo burst cruel', stats: { knockback: 60, ...familyStatus('confuse', 0.2, 2, 0, 0.15) } });

catalogMove('family', 'electroweb', 'Electroweb', 'ELECTRIC', 'field', 9, 1.8,
  'Uma teia salta entre inimigos e reduz a velocidade deles. Os fios continuam eletrificados por um instante.',
  ({ key, k, amount, hit, size }) => {
    const visited = new Set();
    let from = movePoint(p);
    for (let i = 0; i < amount; i++) {
      const e = nearby(Infinity, from, i ? 168 * size : 360).find((foe) => !visited.has(foe));
      if (!e) break;
      visited.add(e);
      effect('beam', from, k, dist(from, e), 0.32, angle(from, e), 4);
      hit(e, 1, false, from);
      earlyField(key, k, 'ring', e, 18 * size, 1.1, (foe, z) => hit(foe, 0.35, false, z),
        { interval: 0.5, pool: true, startHit: clock + 0.2 });
      from = movePoint(e);
    }
  }, { reach: 360, paths: 'vortex echo burst cruel', stats: { amount: [3, [3, 1], [6, 2]], knockback: 0,
    ...familyStatus('slow', 1, 1.4, 0.3) } });

// Guarde só as vítimas da nuvem que ainda podem espalhar o veneno.
function familyContagion(key, k, victims, duration) {
  ongoingMove(key, duration + 12, (_, age) => {
    for (const [foe, hops] of victims) {
      if (foe.hp > 0 && foe.poison?.until > clock) continue;
      victims.delete(foe);
      if (foe.hp > 0 || !hops || !(foe.poison?.until > clock)) continue;
      const next = nearby(Infinity, foe, 144).find((e) => !victims.has(e));
      if (!next) continue;
      effect('beam', foe, k, dist(foe, next), 0.2, angle(foe, next), 5);
      addDot(next, 0, Math.max(2, foe.poison.until - clock), Math.max(0.5, foe.poison.power * 0.75));
      victims.set(next, hops - 1);
    }
    // Uma nova vítima ainda pode entrar enquanto a nuvem está ativa.
    if (!victims.size && age >= duration) return false;
  });
}
catalogMove('family', 'corrosiveGas', 'Corrosive Gas', 'POISON', 'field', 4, 2.6,
  'Envenena o centro da horda. Ao cair, uma vítima pode passar o veneno adiante, até dois saltos.',
  ({ key, k, hit, size, duration, target }) => {
    const where = denseTarget(nearby(48, p, 340), 80, true) || target;
    const victims = new Map();
    familyContagion(key, k, victims, duration);
    earlyField(key, k, 'orb', where, 48 * size, duration, (e, z) => {
      hit(e, 1, false, z);
      if (!e.poison) return;
      victims.set(e, 2);
    }, { interval: 0.45, pool: true });
  }, { reach: 340, paths: 'vortex arc burst cruel',
    stats: { duration: [1.3, [6, 0.4]], knockback: 0, ...familyStatus('poison', 1, 3.5, 0.5) } });

catalogMove('family', 'magicCoat', 'Magic Coat', 'PSYCHIC', 'guard', 11, 5,
  'Abre um espelho psíquico que rebate até oito projéteis inimigos com velocidade maior.',
  ({ key, k, circle, hit, size, duration, stats }) => {
    circle(p, 78);
    const span = Math.min(duration, stats.cooldown * 0.5);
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
        const dir = Math.atan2(-b.vy, -b.vx);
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
  'Maçãs estouram em ácido que marca os atingidos. Evoluir aumenta a área ou a força da explosão.',
  ({ key, k, hit, size, amount }) => {
    const targets = nearby(amount, p, 420);
    const radius = 32 * size * (p.form === 1 ? 1.35 : 1);
    const power = p.form === 2 ? 1.25 : 1;
    for (let i = 0; i < amount && targets.length; i++) {
      const to = movePoint(targets[i % targets.length]);
      familyLob(key, k, 'seed', to, radius, 0.42 + i * 0.075, (e, z) => hit(e, power, false, z));
    }
  }, { reach: 420, paths: 'trail arc burst hunter', stats: { knockback: 40, amount: [2, [6, 1]],
    ...familyStatus('mark', 0.7, 3, 0.1, 0.2) } });

catalogMove('family', 'icicleSpear', 'Icicle Spear', 'ICE', 'shot', 12, 2,
  'Um leque de lanças de gelo perde velocidade no ar e atrasa os inimigos atingidos.',
  ({ fire, amount, a, duration }) => {
    for (let i = 0; i < amount; i++)
      movingShot(fire, [shotAngle(a, i, amount, 0.2), 1, 520, Infinity, 11], (b) => {
        b.drag = 2.6;
        b.icon = 'tmIce';
        b.len = duration;
      });
  }, { reach: 170, paths: 'rear guide burst cruel',
    stats: { amount: [5, [3, 1], [8, 2]], knockback: 30, duration: 0.75, ...familyStatus('slow', 0.6, 1.4, 0.3, 0.2) } });

catalogMove('family', 'headSmash', 'Head Smash', 'ROCK', 'dash', 30, 3.2,
  'Uma investida rochosa rompe a linha inimiga. Acertar custa 4% dos PV máximos, sem consumir o último PV.',
  ({ k, hit, size, a }) => {
    const recoil = familyRecoil(0.04);
    effect('beam', p, k, 240, 0.31, a, 16);
    moveLunge(a, 240, { time: 0.26, inv: 0.35, radius: 32 * size, hit(e) {
      hit(e);
      recoil();
      burst(e.x, e.y, k, 20, 7);
    } });
  }, { reach: 252, paths: 'trail arc burst hunter', stats: { knockback: 150 } });

catalogMove('family', 'ironDefense', 'Iron Defense', 'STEEL', 'guard', 20, 5.5,
  'Uma barreira metálica fere ao contato. Bloqueia um golpe e revida com uma onda que cresce em força com a armadura.',
  ({ key, k, size, hit, circle, duration, stats }) => {
    const span = Math.min(duration, stats.cooldown * 0.5);
    const field = earlyField(key, k, 'tmShield', p, 40 * size, span,
      (e, z) => hit(e, 0.3, false, z), {
        pool: true, interval: 0.5, motion: (z) => Object.assign(z, movePoint(p)),
      });
    if (p.legendShield?.until > clock) return;
    const shield = {
      key, until: clock + span, block() {
        field.dead = true;
        p.legendShield = null;
        p.inv = Math.max(p.inv || 0, 0.3);
        castAs(key, () => circle(p, 150, 1 + familyArmorBonus()));
        return true;
      },
    };
    p.legendShield = shield;
  }, { reach: familyRange(123), paths: 'arc drain burst hunter', stats: { duration: 2.2, knockback: 150 } });

catalogMove('family', 'dualWingbeat', 'Dual Wingbeat', 'FLYING', 'slash', 10, 1.1,
  'Bate as asas em sequência sobre os alvos próximos. Depois do último golpe, ganha 22% de velocidade por 1,1 s.',
  ({ amount, a, cut, size }) => {
    multiple(amount, 0.1, (i) => {
      const e = nearby(1, p, 106 * size)[0];
      const dir = e ? angle(p, e) : a;
      cut(dir + (i % 2 ? 0.3 : -0.3), 106, 1.12);
      if (i === amount - 1) p.wingbeatUntil = clock + 1.1;
    });
  }, { reach: familyRange(106), paths: 'twin trail burst execute',
    stats: { amount: [2, [6, 1]], knockback: 60 } });

catalogMove('family', 'bite', 'Bite', 'DARK', 'fang', 10, 0.95,
  'A mordida marca o alvo. Cada marca que já estava nele acrescenta 40% de dano, até três marcas.',
  ({ k, target, size, hit }) => {
    const n = target.mark?.until > clock ? Math.min(3, target.mark.stacks) : 0;
    const dir = angle(target, p);
    for (const side of [-1, 1]) effect('cut', target, k, 25 * size, 0.2, dir + side * 1.57, 14);
    hit(target, 1 + 0.4 * n, n === 3);
  }, { reach: familyRange(112), paths: 'cruel drain burst execute', stats: { knockback: 25, ...familyStatus('mark', 1, 3, 0.04) } });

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
      const colors = ['#4afecd', '#74c9fb', '#c38ffe'];
      for (let i = 0; i < 60; i++) {
        const a = i * TAU / 60;
        const at = offsetAt(z, a, z.r);
        const h = 6 + 10 * (1 + Math.sin(4 * a + clock * 5));
        rect(g, at.x, at.y - h, 5, h, colors[Math.floor((i + clock * 6) / 5) % 3] + '70');
      }
    } });
  }, { reach: familyRange(124), paths: 'vortex arc burst cruel', stats: { duration: [2.6, [5, 0.45]], knockback: 0,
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
