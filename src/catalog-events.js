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
