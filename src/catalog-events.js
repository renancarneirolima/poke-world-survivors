// Golpes de família usados por qualquer parceiro. Os estados temporários ficam
// no jogador da partida e todas as ações usam o relógio da simulação.
const eventKit = (() => {
  function move(id, name, type, shape, damage, cd, text, cast, config = {}) {
    const { range, tag, push, paths, ...stats } = config;
    const options = { stats };
    if (range) options.reach = (s) => range * s.area;
    if (tag != null) options.tags = tag ? [tag] : [];
    if (push != null) stats.knockback = push;
    if (paths) options.paths = paths;
    catalogMove('event', id, name, type, shape, damage, cd, text, cast, options);
  }
  const status = (status, chance, time, power = 0) => ({ status, chance, time, power });
  const tracking = (b, key, target) => Object.assign(b, { target, seeking: true, pathKey: key, turnRate: 9 });
  function cross({ cut, a }, reach, spread, delay = 0.09) {
    cut(a + spread, reach, 0.87);
    later(delay, () => cut(a - spread, reach, 0.87));
  }
  function rush(c, reach, radius, time, mod = () => 1, after) {
    const travel = Math.min(dist(p, c.target) + 12, reach * c.size);
    effect('cut', p, c.k, radius * c.size, time, c.a, 12);
    moveLunge(c.a, travel, {
      time,
      inv: time + 0.07,
      radius: radius * c.size,
      hit(e) {
        c.hit(e, mod(e));
        after?.(e);
      },
      done: () => burst(p.x, p.y, c.k, radius * c.size, 9),
    });
  }
  // A trajetória, o tipo e a cor da colisão devem mudar juntos.
  function paintShot(c, tag, a, mult, speed, radius, pierce, extra) {
    const k = paintType[tag];
    const b = c.fire(a, mult, speed * unitScale, pierce, radius);
    b.k = k;
    b.element = tag;
    b.impact = (e) => {
      c.hit(e, mult, false, b, true, { k, tag });
      if (e.hp > 0) extra?.(e);
    };
    return b;
  }
  function fan(c, spread, radius, adjust) {
    multiple(c.amount, 0.045, (i) => {
      const dir = c.a + (i - (c.amount - 1) / 2) * spread;
      const shot = c.fire(dir, 1, 0, 1, radius);
      adjust?.(shot, i);
    });
  }
  function targets(c, count, each, gap = 0.08) {
    const list = nearby(count, p, 460);
    if (!list.length) list.push(c.target);
    multiple(count, gap, (i) => each(list[i % list.length], i));
  }
  function lob(c, to, delay, icon, radius = 14) {
    const start = movePoint(p);
    earlyField(c.key, c.k, icon, start, radius, delay, null, {
      startHit: Infinity,
      motion(z, t) {
        const f = t / delay;
        z.x = start.x + f * (to.x - start.x);
        z.y = start.y + f * (to.y - start.y) - 55 * Math.sin(Math.PI * f);
        z.angle = 6 * f;
      },
    });
  }
  function arc(c, first, count, scale) {
    let from = first;
    for (const e of nearby(count + 1, first, 110)
      .filter((e) => e !== first)
      .slice(0, count)) {
      const start = movePoint(from),
        end = movePoint(e);
      earlyField(c.key, c.k, null, start, 2, 0.18, null, {
        startHit: Infinity,
        paint: (g) => fusionArc(g, start, end, tones[c.k][3]),
      });
      c.hit(e, scale, false, start);
      from = e;
      scale *= 0.75;
    }
  }
  return { move, status, tracking, cross, rush, paintShot, fan, targets, lob, arc };
})();

{
  const { move, status, tracking, cross, rush, paintShot, fan, targets, lob, arc } = eventKit;
  const colored = 'guide bounce burst hunter';
  const flares = {
    0: (e) => slowFoe(e, 1.3, 0.45),
    1: (e) => inflict(e, 1, true),
    2: (e) => slowFoe(e, 1, 0.45),
    4: (e) => inflict(e, 0, true),
    5: (e) => knockBack(e, angle(p, e), 90),
    7: (e) => setModifier(e, status('mark', 1, 3, 0.15)),
    8: (e) => paralyzeFoe(e, 1),
    9: (e) => slowFoe(e, 1.4, 0.55),
    13: (e) => confuseFoe(e, 1.6),
    17: (e) => knockBack(e, angle(p, e), 65),
  };
  // Guarda uma pincelada por três usos, sem chamar o golpe de outro Pokémon
  // ou substituir os golpes que o parceiro conhece.
  move(
    'sketch',
    'Sketch',
    'NORMAL',
    'star',
    8.5,
    2.2,
    'Pinta o tipo do alvo por três usos. A tinta muda o leque de tiros e fica mais forte ao copiar um chefe.',
    (c) => {
      if (!c.echo && !p.sketchInk?.left) {
        p.sketchInk = { left: 3, tag: c.target.types?.[0] ?? 10, boss: !!c.target.big };
      }
      const ink = p.sketchInk || { tag: 10 };
      if (!c.echo) ink.left--;
      const tag = ink.tag;
      const count = [0, 9, 10, 16, 18].includes(tag) ? 3 : 1;
      const power = (ink.boss ? 1.45 : 1) * (count === 3 ? 0.72 : 1.25);
      for (let i = 0; i < count; i++) {
        const dir = c.a + (i - (count - 1) / 2) * 0.36;
        const b = paintShot(c, tag, dir, power, 205, 9, [2, 3, 12, 15].includes(tag) ? 3 : 1, flares[tag]);
        if (tag === 10 || tag === 7 || tag === 13) tracking(b, c.key, c.target);
      }
    },
    { push: 26, paths: colored },
  );
  move(
    'crossChop',
    'Cross Chop',
    'FIGHTING',
    'slash',
    8,
    1.3,
    'Dois golpes de mão se cruzam bem na frente do parceiro.',
    (c) => cross(c, 91, 0.43),
    { range: 91, tag: 'punch', push: 40 },
  );
  move(
    'nightSlash',
    'Night Slash',
    'DARK',
    'slash',
    10,
    1.5,
    'Um corte amplo de garras. Contra chefes, causa 30% mais dano.',
    ({ cut, hit, a }) =>
      cut(a, 108, 1.2, 1, (e) => {
        if (e.big) hit(e, 0.3, false, p, false, { knockback: 0 });
      }),
    { range: 108, tag: 'slice', push: 30 },
  );
  move(
    'populationBomb',
    'Population Bomb',
    'NORMAL',
    'orb',
    6,
    2.6,
    'Uma dupla de ratinhos persegue os selvagens e atrai outros para perto durante quatro segundos.',
    ({ key, k, size, duration, amount, hit, target, a }) => {
      const group = nearby(amount);
      for (let i = 0; i < amount; i++) {
        let prey = group[i] || target,
          last = 0;
        earlyField(
          key,
          k,
          null,
          offsetAt(p, a + (i * TAU) / amount, 14),
          11 * size,
          duration,
          (e, z) => hit(e, 1, false, z),
          {
            pull: 49 * size,
            interval: 0.72,
            motion(z, t) {
              if (prey === p || prey.hp <= 0 || dist(prey, p) > 400) prey = nearest(p) || p;
              const step = Math.min(210 * (t - last), dist(z, prey));
              last = t;
              z.angle = angle(z, prey);
              Object.assign(z, offsetAt(z, z.angle, step));
            },
            paint(g, z) {
              const y = z.y - 4 * Math.abs(Math.sin(clock * 14 + i));
              oval(g, z.x, z.y + 6, 9, 3, '#231a3544');
              for (const side of [-5, 5]) {
                disk(g, z.x + side, y - 6, 4, '#fffcfa');
                disk(g, z.x + side, y - 6, 2, '#f7bcd6');
                rect(g, z.x + side - 1, y + 4, 3, 4, '#b7cee1');
              }
              disk(g, z.x, y, 7, '#fff8f2');
              rect(g, z.x - 4, y - 2, 2, 3, '#352242');
              rect(g, z.x + 2, y - 2, 2, 3, '#352242');
            },
          },
        );
      }
    },
    { duration: 4, amount: [2, [5, 1]], push: 8, paths: 'drain arc burst hunter' },
  );
  move(
    'jetPunch',
    'Jet Punch',
    'WATER',
    'dash',
    11,
    1.9,
    'Dispara o parceiro com um jato, acertando de punho todo o caminho.',
    (c) => rush(c, 148, 23, 0.2),
    { range: 148, push: 60, tag: 'punch' },
  );
  move(
    'auraWheel',
    'Aura Wheel',
    'ELECTRIC',
    'orb',
    9,
    1.4,
    'Alterna uma roda elétrica veloz com uma roda sombria mais pesada e lenta.',
    (c) => {
      if (!c.echo) p.hungryWheel = !p.hungryWheel;
      const shock = p.hungryWheel;
      const wheel = paintShot(
        c,
        shock ? 8 : 14,
        c.a,
        shock ? 1 : 1.45,
        shock ? 210 : 148,
        shock ? 12 : 17,
        3,
        (e) => {
          if (shock && runRandom() < 0.25) paralyzeFoe(e, 1);
        },
      );
      wheel.icon = 'ring';
    },
    { paths: colored, push: 24 },
  );
  move(
    'rotomDischarge',
    'Discharge · Rotom',
    'ELECTRIC',
    'shot',
    8,
    1.7,
    'Alterna entre calor, lavagem, gelo, ventilação e corte. Cada forma muda o elemento e o efeito dos projéteis.',
    (c) => {
      if (!c.echo) p.appliance = ((p.appliance ?? -1) + 1) % 5;
      const tag = [1, 2, 9, 5, 0][p.appliance ?? 0];
      const spread = tag === 5 ? 0.48 : 0.25;
      const count = c.amount + (tag === 5 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const b = paintShot(
          c,
          tag,
          c.a + spread * (i - (count - 1) / 2),
          1,
          180,
          tag === 2 ? 14 : 9,
          tag === 0 ? 3 : 1,
          (e) => {
            if (runRandom() < { 1: 0.35, 2: 0.5, 9: 0.8, 5: 1, 0: 0.3 }[tag]) {
              if (tag === 0) inflict(e, 0, true);
              else flares[tag](e);
            }
          },
        );
        b.icon = { 1: 'flame', 2: 'drop', 9: 'star', 5: 'ring', 0: 'leaf' }[tag];
      }
    },
    { paths: colored, amount: [2, [5, 1]], push: 28 },
  );
  move(
    'forecast',
    'Forecast',
    'NORMAL',
    'orb',
    10,
    1.5,
    'A esfera muda de tipo com o clima. Pode queimar ao sol, atrasar na chuva ou neve e marcar sob neblina.',
    (c) => {
      const tag = { sun: 1, rain: 2, snow: 9, sand: 17, fog: 7 }[sky?.id] ?? 10;
      const chance = { 1: 0.4, 2: 0.5, 9: 0.7, 7: 0.3, 17: 1 }[tag] || 0;
      const b = paintShot(
        c,
        tag,
        c.a,
        tag === 10 ? 1 : tag === 7 ? 1.05 : 1.15,
        170,
        tag === 10 ? 10 : 14,
        2,
        (e) => {
          if (chance && runRandom() < chance) flares[tag]?.(e);
        },
      );
      b.icon = { 1: 'flame', 2: 'drop', 9: 'star', 7: 'orb', 17: 'coal' }[tag] || 'star';
    },
    { paths: colored, push: 26 },
  );
  move(
    'firePunch',
    'Fire Punch',
    'FIRE',
    'strike',
    13,
    1.7,
    'Um soco incandescente à frente, com 30% de chance de causar queimadura.',
    ({ a, size, circle }) => circle(offsetAt(p, a, 32 * size), 41),
    { range: 73, tag: 'punch', push: 55, ...status('burn', 0.3, 2.5, 0.3) },
  );
  move(
    'xScissor',
    'X-Scissor',
    'BUG',
    'slash',
    7,
    1.15,
    'As pinças fecham em X com dois cortes bem rápidos.',
    (c) => cross(c, 84, 0.58, 0.045),
    { range: 84, tag: 'slice', push: 26 },
  );
  move(
    'orderUp',
    'Order Up',
    'DRAGON',
    'wave',
    10,
    1.7,
    'Envia uma onda de ordens que cresce no percurso. Cada evolução do parceiro torna a onda mais forte.',
    ({ fire, a }) => {
      const wave = fire(a, 1 + p.form * 0.25, 300, Infinity, 15);
      wave.growth = 22;
      wave.len = 0.95;
    },
    { push: 40, speed: 150, paths: 'guide trail burst hunter' },
  );
  move(
    'ironTail',
    'Iron Tail',
    'STEEL',
    'slash',
    11,
    1.9,
    'Varre um arco de 264° com a cauda de aço e empurra os inimigos para fora.',
    ({ a, cut, k, size }) => {
      for (const side of [-1, 1]) effect('cut', p, k, 80 * size, 0.29, a + side * 1.42, 16);
      cut(a, 94, 2.3);
    },
    { range: 94, push: 70 },
  );
  move(
    'eggBomb',
    'Egg Bomb',
    'NORMAL',
    'field',
    12,
    2,
    'Lança ovos por cima da multidão. Eles explodem na posição marcada quando tocam o chão.',
    (c) =>
      targets(c, c.amount, (e) => {
        const to = movePoint(e);
        lob(c, to, 0.39, 'orb');
        c.mine(to, 60, 0.39);
      }),
    { push: 50, amount: [1, [5, 1]] },
  );
  move(
    'acrobatics',
    'Acrobatics',
    'FLYING',
    'dash',
    10,
    1.7,
    'Dá um salto rasante. Se seus PV estiverem cheios, o golpe causa 50% mais dano.',
    (c) => rush(c, 156, 21, 0.2, () => (p.hp >= p.max ? 1.5 : 1)),
    { range: 156, push: 50 },
  );
  move(
    'shadowPunch',
    'Shadow Punch',
    'GHOST',
    'shot',
    10,
    1.35,
    'O punho espectral persegue o alvo. Se ele cair, sai em busca de outro.',
    (c) => fan(c, 0.28, 12, (b) => tracking(b, c.key, c.target)),
    { push: 40, speed: 200, pierce: 1, tag: 'punch', paths: 'split burst bounce hunter' },
  );
  move(
    'saltCure',
    'Salt Cure',
    'ROCK',
    'shot',
    6,
    1.5,
    'Atira cristais de sal que podem deixar uma marca. Cada camada aumenta em 12% o dano recebido pelo inimigo.',
    (c) => fan(c, 0.3, 10),
    { push: 20, speed: 165, pierce: 1, amount: [2, [5, 1]], ...status('mark', 0.5, 3.5, 0.12) },
  );
  move(
    'psychoCut',
    'Psycho Cut',
    'PSYCHIC',
    'shot',
    8,
    1.3,
    'Arremessa duas lâminas mentais. Inimigos sob efeito de um estado negativo recebem 50% mais dano.',
    (c) =>
      fan(c, 0.25, 11, (b) => {
        b.icon = 'dex_slash';
        b.impact = (e) => c.hit(e, afflicted(e) ? 1.5 : 1, false, b, true);
      }),
    { speed: 220, amount: 2, pierce: 2, push: 24, tag: 'slice', paths: 'guide split cruel bounce' },
  );
  move(
    'poisonFang',
    'Poison Fang',
    'POISON',
    'fang',
    9,
    1.2,
    'Mordida rápida de presas tóxicas, com 60% de chance de aplicar veneno por três segundos.',
    ({ a, cut }) => cut(a, 69, 0.7),
    { range: 69, push: 26, ...status('poison', 0.6, 3, 0.3) },
  );
  move(
    'icePunch',
    'Ice Punch',
    'ICE',
    'strike',
    12,
    1.6,
    'Desfere um soco gelado. Pode congelar o alvo, que recebe 50% mais dano no próximo golpe.',
    ({ a, circle, size }) => circle(offsetAt(p, a, 33 * size), 40),
    { range: 73, tag: 'punch', push: 55, ...status('freeze', 0.15, 1.4) },
  );
  move(
    'spark',
    'Spark',
    'ELECTRIC',
    'dash',
    9,
    1.6,
    'Avança com faíscas. Depois da primeira evolução, deixa uma carga que salta para vizinhos do alvo.',
    (c) => {
      let latched = false;
      rush(c, 144, 23, 0.2, undefined, (e) => {
        if (!p.form || latched || e.hp <= 0) return;
        latched = true;
        const link = (p.sparkLink = {});
        for (let i = 1; i <= p.form + 1; i++)
          later(i * 0.44, () => {
            if (link !== p.sparkLink || e.hp <= 0 || !p.moves[c.key]) return;
            effect('ring', e, c.k, 21, 0.22);
            c.hit(e, 0.35);
            arc(c, e, p.form, 0.22);
          });
      });
    },
    { range: 144, push: 34, ...status('paralysis', 0.2, 0.8) },
  );
  move(
    'lunge',
    'Lunge',
    'BUG',
    'dash',
    11,
    1.6,
    'Salta contra o inimigo e reduz em 25% o dano de contato dele por três segundos.',
    (c) => rush(c, 152, 25, 0.21),
    { range: 152, push: 60, ...status('weaken', 1, 3, 0.25) },
  );
  move(
    'electroShot',
    'Electro Shot',
    'ELECTRIC',
    'beam',
    28,
    2.2,
    'Carrega um feixe perfurante por 0,8 s. Na chuva, dispara de imediato e causa 50% mais dano.',
    ({ key, a, line, k, size }) => {
      if (sky?.id === 'rain') return line(a, 380 * size, 20, 1.5);
      effect('mark', p, k, 35 * size, 0.8);
      later(0.8, () => {
        if (!p.moves[key]) return;
        const e = nearest(p);
        line(e ? angle(p, e) : a, 380 * size, 20);
      });
    },
    { range: 380, push: 40 },
  );
  move(
    'tropKick',
    'Trop Kick',
    'GRASS',
    'slash',
    9,
    1.25,
    'Um chute largo que pode enfraquecer os inimigos à frente por 2,5 s.',
    ({ a, cut }) => cut(a, 97, 1.45),
    { range: 97, push: 34, tag: false, ...status('weaken', 0.5, 2.5, 0.25) },
  );
  move(
    'powerTrip',
    'Power Trip',
    'DARK',
    'fang',
    10,
    1.3,
    'Morde com mais força a cada abate dessa mordida. O bônus cresce de 10% em 10% até 60%.',
    ({ a, cut }) =>
      cut(a, 74, 0.76, 1 + (p.tripChain || 0) * 0.1, (e) => {
        if (e.hp <= 0) p.tripChain = Math.min((p.tripChain || 0) + 1, 6);
      }),
    { range: 74, push: 34 },
  );
  move(
    'hammerArm',
    'Hammer Arm',
    'FIGHTING',
    'strike',
    20,
    2.2,
    'Ergue os dois braços e golpeia o chão. O impacto lança os inimigos para longe.',
    ({ mine, k, a, size }) => {
      const spot = offsetAt(p, a, 44 * size);
      mine(spot, 61, 0.32);
      later(0.32, () => {
        shake = Math.max(shake, 2);
        burst(spot.x, spot.y, k, 60 * size, 15);
      });
    },
    { range: 105, push: 90, tag: 'punch' },
  );
}

// Quedas, pulsos concêntricos e ações que acompanham um alvo.
const eventArea = (() => {
  function rain(c, pos, radius, wait, icon, mul = 1, after, color = c.k) {
    const point = movePoint(pos);
    earlyField(c.key, color, icon, point, radius * c.size, wait, null, {
      startHit: Infinity,
      paint(g, z) {
        const t = (clock - z.born) / wait;
        const x = z.x + 24 * (1 - t),
          y = z.y - 110 * (1 - t * t);
        oval(g, z.x, z.y, z.r * t, z.r * 0.38 * t, tones[color][2] + '61');
        for (let i = 1; i <= 3; i++) rect(g, x + i * 1.4, y - 7 * i, 6 - i, 5, tones[color][i]);
        stamp(g, icon, color, x, y, 26, t * 2.7);
      },
    });
    later(wait, () => {
      if (!p.moves[c.key]) return;
      burst(point.x, point.y, color, radius * c.size, 8);
      c.circle(point, radius, mul, 'ring', after);
    });
  }
  function pulse(c, radius, time, power = 1, after) {
    earlyRing(
      c.key,
      c.k,
      5,
      radius * c.size,
      time,
      (e, z) => {
        c.hit(e, power, false, z);
        after?.(e);
      },
      { fixed: true },
    );
  }
  return { rain, pulse };
})();

{
  const { move, status, cross, rush, targets, lob, arc, fan } = eventKit;
  const { rain, pulse } = eventArea;
  move(
    'sludge',
    'Sludge',
    'POISON',
    'field',
    9,
    1.5,
    'Arremessa lodo sobre vários inimigos. A explosão causa o dobro do dano em quem já estiver envenenado.',
    (c) =>
      targets(c, c.amount, (e) => {
        const spot = movePoint(e);
        lob(c, spot, 0.38, 'drop');
        c.mine(spot, 42, 0.38, (foe) => (foe.poison?.until > clock ? 2 : 1));
      }),
    { push: 30, amount: [2, [6, 1]], ...status('poison', 0.4, 3, 0.3) },
  );
  move(
    'furyAttack',
    'Fury Attack',
    'NORMAL',
    'strike',
    6,
    1.15,
    'Estoca com o chifre em sequência. Cada estocada procura o alvo mais próximo.',
    ({ line, amount, a, size }) =>
      multiple(amount, 0.1, () => {
        const foe = nearest(p);
        line(foe ? angle(p, foe) : a, 88 * size, 12);
      }),
    { range: 88, push: 22, amount: [3, [5, 1]] },
  );
  move(
    'moonlight',
    'Moonlight',
    'FAIRY',
    'star',
    9,
    1.7,
    'Faz cair raios lunares. A cada quarto uso, a lua cheia lança um raio extra e cura 1 PV por raio que acertar.',
    (c) => {
      if (!c.echo) p.moonPhase = ((p.moonPhase || 0) + 1) % 4;
      const full = p.moonPhase === 0;
      targets(c, c.amount + Number(full), (e) => {
        let healed = false;
        rain(c, e, 42, 0.38, 'star', 1, () => {
          if (full && !healed && !c.echo) {
            heal(1);
            healed = true;
          }
        });
      });
    },
    { amount: 2, push: 30 },
  );
  move(
    'dive',
    'Dive',
    'WATER',
    'field',
    11,
    2,
    'Mergulha por um instante e faz jorrar água sob os inimigos. A chuva aumenta o tamanho dos gêiseres.',
    (c) => {
      p.inv = Math.max(p.inv || 0, 0.32);
      effect('mark', p, c.k, 28, 0.32);
      const radius = sky?.id === 'rain' ? 57 : 43;
      targets(c, c.amount, (e) => {
        const point = movePoint(e);
        c.mine(point, radius, 0.33);
        later(0.33, () => {
          for (let i = -1; i <= 1; i++) {
            earlyField(c.key, c.k, 'drop', point, 12, 0.39, null, {
              startHit: Infinity,
              motion(z, t) {
                z.x = point.x + i * t * 72;
                z.y = point.y - Math.sin((t / 0.39) * Math.PI) * (i ? 45 : 69);
              },
            });
          }
        });
      });
    },
    { push: 60, amount: [2, [6, 1]], ...status('slow', 0.5, 1, 0.3) },
  );
  move(
    'clangingScales',
    'Clanging Scales',
    'DRAGON',
    'wave',
    9,
    1.8,
    'Dispara uma onda sonora de escamas. O alcance aumenta a cada evolução do parceiro.',
    (c) => {
      const reach = 120 + p.form * 16;
      pulse(c, reach, 0.37);
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10;
        const start = movePoint(p);
        earlyField(c.key, c.k, 'dex_slash', start, 11, 0.37, null, {
          startHit: Infinity,
          motion(z, t) {
            Object.assign(z, offsetAt(start, a, (t / 0.37) * reach * c.size));
            z.angle = a + 7 * t;
          },
        });
      }
    },
    { range: 120, tag: 'sound', push: 60 },
  );
  move(
    'dualChop',
    'Dual Chop',
    'DRAGON',
    'slash',
    7,
    1.2,
    'Corta duas vezes em rápida sucessão. O segundo corte alcança mais longe.',
    ({ cut, a }) => {
      cut(a - 0.18, 86, 1.1);
      later(0.14, () => cut(a + 0.18, 116, 1.1));
    },
    { range: 86, push: 30 },
  );
  move(
    'sing',
    'Sing',
    'NORMAL',
    'wave',
    4,
    2.6,
    'Espalha uma canção de ninar em círculo. Pode adormecer os alvos por 1,8 s. O dano seguinte os acorda.',
    (c) => pulse(c, sky?.id === 'rain' ? 194 : 155, 0.56),
    { range: 155, push: 10, tag: 'sound', ...status('sleep', 0.55, 1.8) },
  );
  move(
    'beatUp',
    'Beat Up',
    'DARK',
    'slash',
    5,
    1.5,
    'Chama o bando para atacar em sequência. A cada dois minutos, ganha uma garra extra, até seis no total.',
    (c) =>
      targets(
        c,
        Math.min(6, c.amount + Math.floor(clock / 120)),
        (e, i) => {
          const foe = e.hp > 0 ? e : nearest(p);
          if (!foe) return;
          effect('cut', offsetAt(foe, i * 2.4 + Math.PI, 20), c.k, 28, 0.18, i * 2.4, 11);
          c.hit(foe);
          if (p.form === 2) slowFoe(foe, 0.65, 0.25);
        },
        0.105,
      ),
    { amount: 3, tag: false, push: 16, paths: 'cruel echo execute burst' },
  );
  move(
    'hornAttack',
    'Horn Attack',
    'NORMAL',
    'strike',
    14,
    1.9,
    'O chifre arremessa um selvagem para a frente. O corpo lançado também atinge quem estiver no caminho.',
    ({ key, k, target, a, hit, size }) => {
      effect('cut', p, k, 60 * size, 0.24, a, 13);
      hit(target);
      earlyToss(key, target, k, 240, hit);
    },
    { range: 77, push: 40 },
  );
  move(
    'shadowSneak',
    'Shadow Sneak',
    'GHOST',
    'shot',
    9,
    1.4,
    'Uma sombra corre rente ao chão e explode sob os dois primeiros alvos que toca.',
    ({ fire, a, circle }) => {
      const b = fire(a, 0.55, 460, 2, 11, (e) => circle(e, 37, 0.45));
      b.drawMachine = (g, shot) => {
        oval(g, shot.x, shot.y, shot.r * 1.5, shot.r * 0.7, '#1f1238b8');
        stamp(g, 'orb', 3, shot.x, shot.y - 4, shot.r * 1.7, clock * 5);
      };
    },
    { push: 30, pierce: 2, speed: 230 },
  );
  move(
    'ominousWind',
    'Ominous Wind',
    'GHOST',
    'orb',
    6,
    2.4,
    'Invoca chamas espectrais que giram ao seu redor, afastando-se e voltando a cada volta.',
    ({ key, k, a, amount, size, duration, hit }) => {
      for (let i = 0; i < amount; i++) {
        const dir = a + (TAU * i) / amount;
        earlyField(key, k, 'flame', p, 17 * size, duration, (e, z) => hit(e, 1, false, z), {
          interval: 0.55,
          motion(z, t) {
            const reach = (22 + 73 * Math.sin(t * 2.2) ** 2) * size;
            Object.assign(z, offsetAt(p, dir + t * 4.7, reach));
            z.angle = Math.sin(t * 11) * 0.2;
          },
        });
      }
    },
    { range: 100, push: 20, amount: [2, [6, 1]], duration: 2.6 },
  );
  move(
    'poisonJab',
    'Poison Jab',
    'POISON',
    'strike',
    10,
    1.4,
    'Um soco tóxico. Se houver veneno ativo, consome as cargas para adiantar o dano restante e pode envenenar de novo.',
    ({ target, hit, a, k, size }) => {
      effect('cut', p, k, 54 * size, 0.18, a, 14);
      const poison = target.poison;
      if (poison?.until > clock) {
        const ticks = Math.max(0, Math.ceil((poison.until - Math.max(clock, poison.pulse)) / 0.5));
        target.poison = null;
        if (ticks > 0)
          damage(
            target,
            ticks * poison.stacks * poison.power * (1 + 0.2 * (p.toxin || 0)),
            0,
            false,
            false,
            null,
          );
      }
      hit(target);
    },
    { range: 73, push: 40, tag: 'punch', ...status('poison', 0.5, 3, 0.3) },
  );
  move(
    'teatime',
    'Teatime',
    'NORMAL',
    'field',
    7,
    3,
    'Derrama chá quente no chão. Cada poça causa dano aos inimigos e você recupera PV enquanto estiver dentro dela.',
    ({ key, size, duration, k, a, amount, hit, echo }) => {
      const cups = [];
      for (let i = 0; i < amount; i++) {
        const where = offsetAt(p, a + (i * TAU) / amount, 39 * size);
        cups.push(
          earlyField(key, k, 'drop', where, 44 * size, duration, (e, z) => hit(e, 0.5, false, z), {
            pool: true,
            interval: 0.72,
          }),
        );
      }
      if (!echo)
        for (let t = 0.6; t < duration; t += 0.6)
          later(t, () => {
            if (p.moves[key] && cups.some((c) => dist(c, p) <= c.r)) heal(1);
          });
    },
    { range: 83, amount: 3, duration: 2.5, push: 0 },
  );
  move(
    'falseSurrender',
    'False Surrender',
    'DARK',
    'strike',
    12,
    1.7,
    'Finge se render e ataca a posição atual do inimigo. Pode causar confusão mesmo se o alvo estiver em movimento.',
    ({ key, target, k, hit }) => {
      effect('mark', target, k, 22, 0.24);
      later(0.24, () => {
        const foe = target.hp > 0 ? target : nearest(p);
        if (!p.moves[key] || !foe) return;
        effect('cut', foe, k, 28, 0.21, angle(p, foe), 15);
        hit(foe);
      });
    },
    { push: 40, ...status('confuse', 0.35, 2.5) },
  );
  move(
    'nuzzle',
    'Nuzzle',
    'ELECTRIC',
    'dash',
    8,
    1.5,
    'Dá um pulinho e encosta as bochechas carregadas no alvo. Pode paralisá-lo por um segundo.',
    (c) => rush(c, 101, 24, 0.17),
    { range: 101, push: 30, ...status('paralysis', 0.35, 1) },
  );
  move(
    'steelWing',
    'Steel Wing',
    'STEEL',
    'slash',
    9,
    1.5,
    'Varre a frente com asas de aço. Atingir três inimigos de uma só vez endurece a defesa por um instante.',
    ({ cut, a }) => {
      let count = 0;
      cut(a, 111, 1.54, 1, () => {
        if (++count === 3) p.guardUntil = Math.max(p.guardUntil || 0, clock + 0.7);
      });
    },
    { tag: false, range: 111, push: 40 },
  );
  move(
    'thunderPunch',
    'Thunder Punch',
    'ELECTRIC',
    'strike',
    12,
    1.6,
    'Soco elétrico que pode paralisar. Uma descarga salta para um vizinho e alcança dois na forma final.',
    (c) => {
      effect('cut', p, c.k, 56 * c.size, 0.22, c.a, 17);
      c.hit(c.target);
      arc(c, c.target, p.form === 2 ? 2 : 1, 0.5);
    },
    { range: 78, push: 50, tag: 'punch', ...status('paralysis', 0.3, 1) },
  );
  move(
    'flameBurst',
    'Flame Burst',
    'FIRE',
    'shot',
    10,
    1.5,
    'Dispara uma bola de fogo que se rompe no primeiro impacto e espalha chamas ao redor.',
    ({ fire, circle, a }) =>
      fire(a, 0.55, 380, 1, 11, (e, b) => {
        burst(b.x, b.y, 1, 54, 16);
        circle(b, 55, 0.65);
      }),
    { push: 30, pierce: 1, speed: 190, ...status('burn', 0.25, 2.5, 0.3) },
  );
  move(
    'bugBite',
    'Bug Bite',
    'BUG',
    'fang',
    7,
    1.1,
    'Uma mordida veloz. O parceiro evoluído dá uma segunda mordida logo em seguida.',
    ({ a, cut }) => multiple(p.form > 0 ? 2 : 1, 0.12, (i) => cut(a + (i ? -0.23 : 0.23), 63, 0.95)),
    { range: 63, push: 20 },
  );
  move(
    'transform',
    'Transform',
    'NORMAL',
    'star',
    10,
    4.5,
    'Cria uma cópia temporária do inimigo mais forte por perto. Ela ataca com o tipo dele e fica mais potente se copiar uma elite ou um chefe.',
    ({ key, target, hit, size, amount, duration }) => {
      const list = nearby(Infinity, p, 360);
      const weight = (e) => (e.big || e.legend ? 3 : e.elite || e.alpha ? 2 : 1);
      const model = list.reduce((best, e) => (weight(e) > weight(best) ? e : best), list[0] || target);
      const tag = model.types?.[0] ?? 10;
      const color = paintType[tag];
      const source = { id: model.id, angle: angle(p, model), moving: true, walk: 0 };
      const copy = earlyField(key, color, null, p, 22, duration, null, {
        startHit: Infinity,
        motion(z, t) {
          source.walk = t;
          Object.assign(z, offsetAt(p, source.angle + Math.PI * 0.66, 34));
        },
        paint(g, z) {
          g.globalAlpha *= 0.75;
          oval(g, z.x, z.y + 6, 17, 7, tones[color][2] + '99');
          if (source.id) draw(g, source.id, z.x, z.y - 9, 37, source);
          else stamp(g, 'orb', color, z.x, z.y, 28);
        },
      });
      const force = 1 + (weight(model) - 1) * 0.45;
      multiple(amount, 0.15, (i) => {
        const foe = i ? list.filter((e) => e !== model && e.hp > 0)[i - 1] || nearest(p) : model;
        if (!foe || !p.moves[key]) return;
        source.angle = angle(copy, foe);
        effect('beam', copy, color, dist(copy, foe), 0.2, source.angle, 5);
        effect('ring', foe, color, 32 * size, 0.36);
        for (const e of nearby(Infinity, foe, 32 * size)) hit(e, force, false, foe, false, { tag, k: color });
      });
    },
    { push: 40, amount: [1, [5, 1], [8, 1]], duration: 1.45 },
  );
  move(
    'razorWind',
    'Razor Wind',
    'NORMAL',
    'shot',
    9,
    1.7,
    'Mira as lâminas de vento em um inimigo marcado. Sem marcas, escolhe o mais próximo.',
    (c) => {
      const marked = nearby(Infinity).find((e) => e.mark?.until > clock);
      if (marked) c.a = angle(p, marked);
      fan(c, 0.23, 13, (b) => {
        b.icon = 'dex_slash';
      });
    },
    { amount: [2, [5, 1]], speed: 210, pierce: 2, push: 24, tag: 'slice' },
  );
  move(
    'makeItRain',
    'Make It Rain',
    'STEEL',
    'storm',
    7,
    2,
    'Chove dinheiro sobre os inimigos. A cada 50 moedas coletadas nesta partida, os golpes ganham 5% de dano, até 50%.',
    (c) => {
      const coins = p.expedition?.coins ?? p.coins ?? 0;
      const force = 1 + Math.min(10, Math.floor(coins / 50)) * 0.05;
      targets(c, c.amount + (p.form ? 2 : 0), (e) => rain(c, e, 24, 0.3, 'star', force, null, 6), 0.06);
    },
    { amount: 4, push: 16 },
  );
  move(
    'viseGrip',
    'Vise Grip',
    'NORMAL',
    'fang',
    14,
    1.5,
    'Fecha as mandíbulas na retaguarda e pode desacelerar a presa. Na forma final, também morde à frente.',
    ({ cut }) => {
      cut(p.angle + Math.PI, 93, 1.16);
      if (p.form === 2) cut(p.angle, 93, 1.16);
    },
    { range: 93, push: 60, ...status('slow', 0.6, 1.2, 0.5) },
  );
}
