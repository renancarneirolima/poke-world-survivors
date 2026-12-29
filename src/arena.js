// Arena local. Todos os objetos da disputa ficam nesta instância, sem iniciar
// uma partida de sobrevivência nem armar itens, missões ou gravações da conta.
const arena = (() => {
  const formats = {
    quick: {
      n: 3,
      time: 180,
      stretch: 60,
      first: 40,
      repeat: 50,
      turtle: 900,
      bird: 3800,
      evolve: 6,
      lane: 80,
      width: 1080,
      height: 640,
      maps: [3, 1],
    },
    standard: {
      n: 4,
      time: 420,
      stretch: 120,
      first: 100,
      repeat: 120,
      turtle: 2600,
      bird: 9000,
      evolve: 5,
      lane: 60,
      width: 1400,
      height: 760,
      maps: [2, 5],
    },
  };
  const kits = [
    ['Atacante', 185, 1.14, 100],
    ['Defensor', 260, 0.93, 88],
    ['Veloz', 172, 1, 118],
    ['Suporte', 210, 0.95, 96],
    ['Versátil', 215, 1.02, 101],
  ];
  const colour = ['#71d8ff', '#ff9669', '#ffdf66'];
  const symbol = [
    'leaf',
    'flame',
    'drop',
    'orb',
    'barb',
    'wing',
    'star',
    'orb',
    'star',
    'iceLance',
    'ring',
    'orb',
    'quake',
    'ring',
    'crescent',
    'gem',
    'wing',
    'coal',
    'star',
  ];
  const centre = { x: 0, y: 0 };
  const actionKeys = ['Q', 'E', 'R'];
  let match,
    events,
    selected = 'quick',
    mapIndex = 0;
  const me = () => match.players[0];
  const role = (i) => {
    const f = partners.family(i);
    return f.speed >= 7
      ? 2
      : f.power >= 10
        ? 0
        : f.health >= 18
          ? 1
          : [133, 151, 251, 351, 385].includes(partners.dex(i)) || partners.stats(i)[1][0].regen
            ? 3
            : 4;
  };
  const point = (o, a, d) => ({ x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d });
  const living = (o) => o && o.hp > 0;
  const within = (a, b, d) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= d * d;
  const near = (o, list, predicate, reach = Infinity) => {
    let found;
    for (const v of list) {
      if (v === o || !predicate(v)) continue;
      const d = dist(v, o);
      if (d <= reach) {
        reach = d;
        found = v;
      }
    }
    return found;
  };
  const limit = (o) => {
    const { width, height } = match.rules;
    o.x = clamp(o.x, -width / 2 + 12, width / 2 - 12);
    o.y = clamp(o.y, -height / 2 + 12, height / 2 - 12);
  };
  function announce(text, team = 2) {
    match.notice = { text, team, until: match.t + 2.3 };
  }
  function fx(o, type, radius, life = 0.36) {
    match.sparks.push({ x: o.x, y: o.y, type, radius, life, total: life });
  }
  function player(i, team, seat) {
    const r = role(i),
      [, hp, power, speed] = kits[r];
    const home = match.homes[team],
      where = { x: home.x + (seat % 2 ? 1 : -1) * 23, y: home.y + (seat < 2 ? -1 : 1) * 23 };
    for (let f = 0; f <= 2; f++) preload(partners.dex(i, f));
    return {
      i,
      seat,
      team,
      role: r,
      id: partners.dex(i),
      ...where,
      angle: team ? Math.PI : 0,
      hp,
      max: hp,
      power,
      speed,
      level: 1,
      xp: 0,
      form: 0,
      walk: 0,
      energy: 0,
      shield: 0,
      cd: [0, 0, 0, 0],
      ranks: [1, 1, 1, 1],
      held: [],
      points: 0,
      kills: 0,
      wild: 0,
      respawn: 0,
      immune: 1,
      hurt: 0,
      slow: 0,
      regen: 0,
      channel: 0,
      think: 0,
      flash: 0,
    };
  }
  function creature(id, x, y, hp, value, large = false) {
    preload(id);
    if (!large) hp = Math.round(hp * (match.rules.n === 3 ? 1.35 : 1.65));
    return {
      id,
      x,
      y,
      team: 2,
      hp,
      max: hp,
      value,
      large,
      angle: Math.PI / 2,
      walk: 0,
      flash: 0,
      attack: 0.6,
      respawn: 0,
      slow: 0,
      shield: 0,
    };
  }
  function setup(format, map, nonce) {
    const rules = formats[format],
      { width: w, height: h, n } = rules;
    const rand = rng(nonce);
    match = {
      format,
      rules,
      biome: biomes[rules.maps[map]],
      rand,
      t: 0,
      score: [0, 0],
      instant: [0, 0],
      players: [],
      camps: [],
      goals: [],
      homes: [],
      orbs: [],
      shots: [],
      sparks: [],
      cover: [],
      rival: null,
      next: rules.first,
      double: false,
      lock: null,
      keys: {},
      screen: 'run',
    };
    const m = match,
      pool = ids.map((_, i) => i).filter((i) => i !== starter);
    for (let team = 0; team < 2; team++) {
      const sign = team ? 1 : -1;
      m.homes.push({ x: sign * (w / 2 - 52), y: 0 });
      for (const vertical of [-1, 1]) {
        const y = vertical * h * 0.31;
        m.goals.push({ team, x: sign * w * 0.298, y, points: rules.lane, max: rules.lane, r: 42 });
        for (const [x, height, value] of [
          [0.384, 1.13, 4],
          [0.17, 1, 5],
          [0.23, 0.44, 5],
          [0.077, 0.55, 7],
        ]) {
          const candidates = [
            [10, 19, 16, 13],
            [41, 46, 50, 74],
            [58, 66, 84, 179],
            [77, 220, 300, 403],
          ][value === 4 ? 0 : value === 7 ? 3 : x < 0.2 ? 1 : 2];
          m.camps.push(
            creature(candidates[Math.floor(rand() * 4)], sign * x * w, height * y, value * 9, value),
          );
        }
        m.cover.push({ x: sign * w * 0.17, y: y * 0.72 });
      }
      if (n === 4)
        m.goals.push({ team, x: sign * w * 0.364, y: 0, r: 46, base: true, points: 100, max: 100 });
      for (let seat = 0; seat < n; seat++) {
        const i = !team && !seat ? starter : pool.splice(Math.floor(rand() * pool.length), 1)[0];
        m.players.push(player(i, team, seat));
      }
    }
    for (const v of [-1, 1]) m.camps.push(creature(v === 1 ? 363 : 613, 0, v * h * 0.32, 105, 9));
    m.floor = floor(m);
  }
  function kitMove(a, slot) {
    const sets = partners.family(a.i).sets;
    if (slot === 0) return (a.form ? sets[1]?.[0] : null) ?? sets[0][1];
    if (slot === 1) return (a.form === 2 ? sets[2]?.[0] : null) ?? sets[0][2];
    if (slot === 3) return opening(a.i);
    return '';
  }
  function element(a, slot) {
    const k = kitMove(a, slot);
    if (['basic', 'ball', 'trail', 'orbit'].includes(k)) return partners.element(k, a.i);
    return (
      techniques[k]?.tag ?? { bolt: 8, wisp: 1, ice: 9, dragon: 3 }[k] ?? partners.stats(a.i)[0][a.form][0]
    );
  }
  function moveName(a, slot) {
    const k = kitMove(a, slot),
      t = element(a, slot);
    if (slot === 2) return ['Vinhas', 'Investida', 'Torrente'][t] || 'Especial ' + tags[t];
    if (k === 'basic') return base[partners.element(k, a.i)];
    if (k === 'ball') return 'Pyro Ball';
    if (k === 'trail') return 'Flame Wheel';
    if (k === 'orbit') return partners.element(k, a.i) === 2 ? 'Whirlpool' : 'Fire Spin';
    return (
      techniques[k]?.name ||
      { dragon: 'Dragon Breath', bolt: 'Thunderbolt', ice: 'Icy Wind', wisp: 'Will-O-Wisp' }[k] ||
      info(k).name
    );
  }

  // Uma escolha por nível. Os atributos desta mochila existem apenas na arena.
  const items = [
    [
      'HP Up',
      '+45 PV',
      (a) => {
        a.max += 45;
        a.hp += 45;
      },
    ],
    [
      'X Speed',
      '+12% de velocidade',
      (a) => {
        a.speed *= 1.12;
      },
    ],
    [
      'Leftovers',
      'Recupere 3 PV/s',
      (a) => {
        a.regen += 3;
      },
    ],
    [
      'Muscle Band',
      '+15% de dano',
      (a) => {
        a.power *= 1.15;
      },
    ],
    [
      'Scope Lens',
      '+30% no ataque básico',
      (a) => {
        a.ranks[3] += 1.5;
      },
    ],
  ];
  function rank(a, choice) {
    if (choice < 3) a.ranks[choice]++;
    else {
      a.held.push(choice - 3);
      items[choice - 3][2](a);
    }
  }
  function gain(a, amount) {
    if (a.level >= 15) return;
    a.xp += amount * (match.rules.n === 3 ? 1.5 : 1);
    const needed = 16 + 5 * a.level;
    if (a.xp < needed || a.hp <= 0 || match.screen !== 'run') return;
    a.xp -= needed;
    a.level++;
    a.max += 15;
    a.hp += 15;
    a.power += 0.04;
    if (a.form < partners.maxForm(a.i) && (a.level === match.rules.evolve || a.level === 9)) {
      a.form++;
      a.id = partners.dex(a.i, a.form);
      fx(a, 6, 56, 0.65);
    }
    const choices = [0, a.level >= 3 ? 1 : 2];
    const available = items.map((_, i) => i).filter((i) => !a.held.includes(i));
    choices.push(a.held.length < 3 ? 3 + available[Math.floor(match.rand() * available.length)] : 2);
    if (a !== me()) return rank(a, choices[Math.floor(match.rand() * 3)]);
    match.choices = choices;
    stop('choice');
  }
  function supply(a, n) {
    const used = Math.min(n, 30 - a.energy);
    a.energy += used;
    return used;
  }
  function spill(o, n) {
    while (n > 0) {
      const units = Math.min(3, n);
      match.orbs.push({ ...point(o, match.rand() * TAU, match.rand() * 10), units, ttl: 40 });
      n -= units;
    }
  }
  function faint(a, target) {
    target.hp = 0;
    target.cast = null;
    target.moving = false;
    if (target.team === 2) {
      if (target.large) {
        const bird = target.id === 145;
        for (const ally of match.players) {
          if (ally.team !== a.team) continue;
          supply(ally, bird ? 20 : 10);
          if (!bird) ally.shield = Math.round(ally.max * 0.25);
          gain(ally, 14);
        }
        if (bird) match.instant[a.team] = match.t + 20;
        announce(bird ? 'Zapdos · gols instantâneos!' : 'Drednaw · escudos!', a.team);
        match.rival = null;
      } else {
        spill(target, Math.max(1, Math.round(target.value * (match.rules.n === 3 ? 0.38 : 0.24))));
        target.respawn = (match.rules.n === 3 ? 15 : 24) + target.value;
        a.wild++;
        gain(a, target.value * 1.8);
      }
      return;
    }
    const dropped = Math.ceil(target.energy / 2);
    spill(target, dropped);
    target.energy -= dropped;
    target.channel = target.shield = 0;
    target.respawn =
      (match.rules.n === 3 ? 3 + target.level * 0.3 : 4 + target.level * 0.5) + (match.double ? 2 : 0);
    if (a.team !== 2) {
      a.kills++;
      for (const ally of match.players) if (ally.team === a.team) gain(ally, ally === a ? 14 : 3);
    }
    if (target === me()) match.lock = null;
  }
  function hurt(a, target, n, type) {
    if (!living(target) || target.immune > 0 || a.team === target.team) return;
    const blocked = Math.min(target.shield, n);
    target.shield -= blocked;
    target.hp -= n - blocked;
    target.flash = 0.16;
    if (target.team !== 2) {
      if (a.team !== 2) {
        target.hurt = 0.22;
        target.channel = 0;
      }
      if (type === 9 || type === 8 || type === 2) target.slow = 0.65;
    }
    if (target.hp <= 0) faint(a, target);
  }
  function usable(g) {
    return (
      g.points > 0 && (!g.base || match.goals.some((v) => v.team === g.team && !v.base && v.points <= 0))
    );
  }
  function score(a, dt) {
    const m = match,
      goal = m.goals.find((g) => usable(g) && within(a, g, g.r));
    if (!goal || goal.team === a.team || !a.energy || a.hurt > 0) {
      a.channel = 0;
      return;
    }
    const help = m.players.filter(
      (v) => living(v) && v !== a && a.team === v.team && within(v, goal, goal.r),
    ).length;
    a.channel += (dt * (1 + help * 0.3)) / (0.45 + a.energy * 0.045);
    if (a.channel < 1 && m.instant[a.team] <= m.t) return;
    const points = a.energy * (m.double ? 2 : 1);
    goal.points = Math.max(0, goal.points - points);
    m.score[a.team] += points;
    a.points += points;
    a.energy = a.channel = 0;
    fx(goal, 6, 75, 0.65);
    announce(partners.title(a.i, a.form) + '  +' + points, a.team);
    if (a === me()) sfx('select');
    gain(a, 9);
  }
  // Os rivais ficam ocultos na grama enquanto não se revelarem com um ataque.
  function targetable(a, v) {
    return living(v) && a.team !== v.team && (!v.hidden || within(a, v, 65));
  }
  function target(a, reach = 190) {
    if (a === me() && match.lock && targetable(a, match.lock) && within(a, match.lock, reach))
      return match.lock;
    return near(a, match.units, (v) => targetable(a, v), reach);
  }
  function cast(a, slot, aim) {
    if (!living(a) || a.cd[slot] > 0 || (slot === 1 && a.level < 3)) return;
    const manual = slot !== 3,
      special = slot === 2;
    const victim = aim || target(a, special ? 225 : manual ? 210 : 148);
    if (!victim && !manual) return;
    const dir = victim ? angle(a, victim) : a.angle;
    const type = element(a, slot),
      rank = a.ranks[slot];
    let damage = Math.round([29, 34, 78, 11][slot] * a.power * (1 + 0.2 * (rank - 1)));
    a.cd[slot] = [4.2, 6.1, 19, 0.69][slot];
    a.reveal = match.t + 1.6;
    a.cast = { angle: dir, age: 0, len: manual ? 0.36 : 0.23 };
    if (a === me() && manual) sfx('move', 60);
    if (special && (type === 1 || type === 11 || type === 14)) {
      const start = { x: a.x, y: a.y };
      Object.assign(a, point(a, dir, Math.min(148, victim ? dist(a, victim) : 148)));
      limit(a);
      for (let j = 0; j <= 5; j++) fx(point(start, dir, (j * dist(a, start)) / 5), type, 18);
      fx(a, type, 88, 0.55);
      for (const v of match.units) if (v.team !== a.team && within(a, v, 88)) hurt(a, v, damage, type);
      a.immune = 0.34;
      return;
    }
    if (special && [0, 13, 18].includes(type)) {
      const at = victim ? point(a, dir, Math.min(150, dist(a, victim))) : a;
      fx(at, type, 108, 0.58);
      for (const v of match.units)
        if (living(v) && within(at, v, 108)) {
          if (a.team === v.team) v.hp = Math.min(v.max, v.hp + 55);
          else hurt(a, v, damage, type);
        }
      return;
    }
    const shots = special ? 5 : slot === 1 ? 3 : 1;
    const spread = shots === 1 ? 0 : 0.2;
    for (let j = 0; j < shots; j++) {
      const angle = dir + spread * (j - (shots - 1) / 2);
      match.shots.push({
        x: a.x,
        y: a.y,
        angle,
        type,
        a,
        damage: shots > 1 ? Math.ceil(damage * 0.59) : damage,
        speed: manual ? 365 : 320,
        reach: manual ? 236 : 175,
        radius: special ? 11 : manual ? 8 : 5,
        splash: slot === 0 ? 32 : special ? 30 : 0,
      });
    }
  }
  function missiles(dt) {
    for (const s of match.shots) {
      const d = s.speed * dt;
      s.x += Math.cos(s.angle) * d;
      s.y += Math.sin(s.angle) * d;
      s.reach -= d;
      const v = near(s, match.units, (b) => living(b) && s.a.team !== b.team, s.radius + 13);
      if (!v) continue;
      s.reach = 0;
      hurt(s.a, v, s.damage, s.type);
      fx(v, s.type, s.splash || 14, 0.22);
      if (!s.splash) continue;
      for (const b of match.units)
        if (b !== v && b.team !== s.a.team && within(v, b, s.splash))
          hurt(s.a, b, Math.ceil(s.damage * 0.5), s.type);
    }
    match.shots = match.shots.filter((s) => s.reach > 0);
  }
  function think(a) {
    const m = match;
    a.think = 0.18 + m.rand() * 0.13;
    const allyGoal = near(a, m.goals, (g) => g.team === a.team && usable(g));
    const goal = near(a, m.goals, (g) => g.team !== a.team && usable(g));
    const rivals = m.players.filter((v) => targetable(a, v));
    const foe = near(a, rivals, () => true, 134);
    const drop = a.energy < 30 && near(a, m.orbs, (v) => v.units > 0, 94);
    const danger = near(
      a,
      rivals,
      (v) => v.energy && m.goals.some((g) => g.team === a.team && usable(g) && within(v, g, 76)),
      290,
    );
    const lane = a.seat % 2 ? 1 : -1;
    let to,
      stop = 12;
    if (a.hp < a.max * 0.21 && !a.channel) {
      to = near(a, [m.homes[a.team], allyGoal].filter(Boolean), () => true);
    } else if (a.channel || (a.energy && goal && within(a, goal, goal.r))) to = goal;
    else if (drop) {
      to = drop;
      stop = 3;
    } else if (danger && a.seat <= 1) {
      to = danger;
      stop = 85;
    } else if (
      a.energy &&
      goal &&
      (a.energy >= (m.rules.n === 3 ? 10 : 7) || within(a, goal, 160) || m.instant[a.team] > m.t || m.double)
    )
      to = goal;
    else if (m.rival && (m.double || a.seat < 2 || within(a, centre, 210))) {
      to = m.rival;
      stop = 72;
    } else if (foe && (foe.hp < a.hp || !a.energy)) {
      to = foe;
      stop = 66;
    } else {
      const wild =
        near(a, m.camps, (v) => living(v) && Math.sign(v.y) === lane, 360) || near(a, m.camps, living);
      to = wild || (a.energy ? goal : near(a, rivals, () => true));
      stop = 55;
    }
    a.to = to || centre;
    a.stop = stop;
    const aim = danger || foe || (living(to) ? to : target(a, 156));
    if (aim && within(a, aim, 156)) {
      if (!a.cd[2] && (aim.team !== 2 || aim.large)) cast(a, 2, aim);
      else if (!a.cd[0]) cast(a, 0, aim);
      else cast(a, 1, aim);
    }
  }
  function move(a, dt) {
    const m = match;
    let dx = 0,
      dy = 0;
    if (a === me()) {
      const k = m.keys;
      dx = +!!(k.d || k.arrowright) - +!!(k.a || k.arrowleft);
      dy = +!!(k.s || k.arrowdown) - +!!(k.w || k.arrowup);
      if (m.stick) {
        dx = m.stick.dx;
        dy = m.stick.dy;
      }
    } else {
      a.think -= dt;
      if (a.think <= 0) think(a);
      if (a.to && !within(a, a.to, a.stop)) {
        dx = a.to.x - a.x;
        dy = a.to.y - a.y;
      }
    }
    a.moving = !!(dx || dy);
    const own = m.goals.some((g) => g.team === a.team && g.points && within(a, g, g.r));
    const home = within(a, m.homes[a.team], 47);
    if (a.moving) {
      a.angle = Math.atan2(dy, dx);
      const pace = a.speed * (own ? 1.2 : 1) * (a.slow > 0 ? 0.7 : 1);
      Object.assign(a, point(a, a.angle, pace * dt));
      a.walk += dt;
      limit(a);
    }
    a.hidden = !(a.reveal > m.t) && m.cover.some((c) => within(c, a, 41));
    if (within(a, m.homes[1 - a.team], 48)) hurt({ team: 2 }, a, a.max * dt * 0.2, 1);
    if (!living(a)) return;
    let regen = a.regen + (home ? 0.25 : own ? 0.04 : 0) * a.max;
    if (a.role === 3)
      for (const ally of m.players)
        if (a !== ally && living(ally) && ally.team === a.team && within(a, ally, 82))
          ally.hp = Math.min(ally.max, ally.hp + 3 * dt);
    a.hp = Math.min(a.max, a.hp + dt * regen);
    score(a, dt);
    cast(a, 3);
  }
  function wildlife(o, dt) {
    o.attack -= dt;
    if (o.attack > 0) return;
    const v = near(o, match.players, living, o.large ? 180 : 88);
    if (!v) return;
    o.attack = o.large ? 0.92 : 1.55;
    o.angle = angle(o, v);
    o.cast = { angle: o.angle, age: 0, len: 0.31 };
    match.shots.push({
      x: o.x,
      y: o.y,
      a: o,
      angle: o.angle,
      damage: o.large ? (o.id === 145 ? 28 : 19) : 6,
      type: o.id === 145 ? 8 : o.large ? 2 : 10,
      speed: 235,
      reach: o.large ? 220 : 112,
      radius: o.large ? 9 : 5,
    });
  }
  function tick(dt) {
    const m = match;
    m.t += dt;
    if (m.t >= m.rules.time) return stop('done');
    if (!m.double && m.t >= m.rules.time - m.rules.stretch) {
      m.double = true;
      m.rival = creature(145, 0, 0, m.rules.bird, 0, true);
      announce('Pontos em dobro · Zapdos!');
    } else if (!m.double && m.t >= m.next && !m.rival) {
      m.next = m.t + m.rules.repeat;
      m.rival = creature(834, 0, 0, m.rules.turtle, 0, true);
      announce('Drednaw no centro!');
    }
    m.units = m.players.concat(m.camps);
    if (m.rival) m.units.push(m.rival);
    for (const a of m.units) {
      if (a.hp <= 0) {
        if (a.large) continue;
        if ((a.respawn -= dt) > 0) continue;
        a.hp = a.max;
        if (a.team !== 2) {
          Object.assign(a, m.homes[a.team]);
          a.immune = 2;
          a.think = 0;
        }
      }
      if (a.cast && (a.cast.age += dt) >= a.cast.len) a.cast = null;
      a.flash = Math.max(0, a.flash - dt);
      if (a.team === 2) {
        wildlife(a, dt);
        continue;
      }
      a.immune -= dt;
      a.hurt -= dt;
      a.slow -= dt;
      for (let j = 0; j < 4; j++) a.cd[j] = Math.max(0, a.cd[j] - dt);
      gain(a, dt * 0.84);
      move(a, dt);
    }
    for (const o of m.orbs) {
      o.ttl -= dt;
      const v = near(o, m.players, (a) => living(a) && a.energy < 30, 37);
      if (!v) continue;
      if (within(o, v, 13)) o.units -= supply(v, o.units);
      else Object.assign(o, point(o, angle(o, v), 180 * dt));
    }
    m.orbs = m.orbs.filter((o) => o.ttl > 0 && o.units);
    missiles(dt);
    m.sparks = m.sparks.filter((v) => (v.life -= dt) > 0);
    if (m.goals.every((g) => !g.points)) stop('done');
    if (m.lock && !targetable(me(), m.lock)) m.lock = null;
  }
  // O gramado, os caminhos, as bandeiras e as arquibancadas são desenhados
  // uma vez só. As balizas e os participantes mudam a cada lance.
  function floor(m) {
    const { width: w, height: h } = m.rules,
      b = m.biome,
      c = cv(w + 240, h + 240),
      g = c.getContext('2d');
    const random = rng(47 + b.id);
    const tx = w / 2 + 120,
      ty = h / 2 + 120;
    rect(g, 0, 0, c.width, c.height, b.g[0]);
    g.translate(tx, ty);
    for (const sign of [-1, 1]) {
      for (let x = -tx; x < tx; x += 32) tree(g, x, sign * (h / 2 + 57), b, 1 + random() * 0.55, x);
      for (let y = -ty; y < ty; y += 35) tree(g, sign * (w / 2 + 38), y, b, 1 + random() * 0.4, y);
    }
    rect(g, -w / 2 - 5, -h / 2 - 5, w + 10, h + 10, '#384266');
    rect(g, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, '#eee5ca');
    rect(g, -w / 2, -h / 2, w, h, b.g[2]);
    for (let i = 0; i < 300; i++) {
      const x = (random() - 0.5) * (w - 52),
        y = (random() - 0.5) * (h - 32);
      pixoval(g, x, y, 8 + random() * 19, 5 + random() * 9, b.g[i % 3 ? 3 : 1] + '66');
    }
    const path = (a, v) => {
      const steps = Math.ceil(dist(a, v) / 5);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = a.x + t * (v.x - a.x),
          y = a.y + t * (v.y - a.y);
        pixoval(g, x, y, 32 + random() * 6, 32 + random() * 5, b.p[1]);
      }
    };
    for (const goal of m.goals.filter((v) => !v.base)) {
      path(goal, m.homes[goal.team]);
      path(goal, { x: 0, y: goal.y });
    }
    for (const home of m.homes) path(home, centre);
    for (let i = 0; i < 5800; i++) {
      const x = (random() - 0.5) * (w - 10),
        y = (random() - 0.5) * (h - 10);
      rect(g, x, y, 2 + random() * 5, 2, (i % 2 ? b.g[0] : b.g[4]) + '69');
      if (i % 9 === 0) rect(g, x + 3, y - 3, 2, 3, b.g[0] + '5c');
      if (i % 33 === 0) {
        rect(g, x - 1, y, 7, 2, b.a);
        rect(g, x + 1, y - 2, 3, 5, b.a);
        rect(g, x + 1, y, 2, 2, '#fff2bd');
      }
    }
    for (const patch of m.cover) {
      pixoval(g, patch.x, patch.y, 42, 42, b.g[0] + '99');
      for (let j = 0; j < 140; j++) {
        const pos = point(patch, random() * TAU, Math.sqrt(random()) * 40);
        rect(g, pos.x, pos.y - 5, 4, 8, b.b[2]);
        rect(g, pos.x + 2, pos.y - 8, 2, 8, b.b[4]);
      }
    }
    for (const sign of [-1, 1]) {
      for (let y = -h / 2 + 15; y < h / 2; y += 35) rock(g, sign * (w / 2 + 8), y, b, 0.9);
      for (let x = -w / 2 + 33; x < w / 2 - 8; x += 68) {
        const y = sign * (h / 2 - 3);
        rect(g, x, y - 20, 3, 21, '#322944');
        rect(g, x + 3, y - 20, 13, 9, colour[x > 0 ? 1 : 0]);
        rect(g, x + 3, y - 20, 13, 2, '#fff8');
      }
    }
    pixoval(g, 0, 0, 74, 74, '#4e4c67');
    pixoval(g, 0, 0, 69, 69, '#e6e2c8');
    pixoval(g, 0, 0, 65, 65, '#8c8e9e');
    pixoval(g, 0, 0, 61, 61, '#bab9bb');
    for (let j = 0; j < 12; j++) {
      const v = point(centre, (j * TAU) / 12, 49);
      pixoval(g, v.x, v.y, 4, 4, j % 2 ? '#ffffff' : b.a);
    }
    rect(g, -61, -4, 122, 8, '#7b7b87');
    pixoval(g, 0, 0, 24, 24, '#7b7b87');
    pixoval(g, 0, 0, 17, 17, '#eae6dc');
    return c;
  }
  function pad(g, o, home) {
    const col = colour[o.team],
      r = home ? 47 : o.r;
    if (!home && !o.points) {
      pixoval(g, o.x, o.y, r, r, '#28284538');
      return;
    }
    const open = home || usable(o);
    pixoval(g, o.x, o.y + 4, r + 3, r + 3, '#242748a0');
    pixoval(g, o.x, o.y, r + 3, r + 3, open ? col : '#8891ac');
    pixoval(g, o.x, o.y, r, r, '#303750');
    pixoval(g, o.x, o.y, r - 3, r - 3, (open ? col : '#8891ac') + 'aa');
    if (home) {
      rect(g, o.x - 18, o.y - 5, 36, 10, '#ffffff8c');
      rect(g, o.x - 5, o.y - 18, 10, 36, '#ffffff8c');
    } else {
      for (let i = 0; i < 12; i++) {
        const v = point(o, (i * TAU) / 12 + match.t * 0.35, r - 9);
        rect(g, v.x - 2, v.y - 2, 4, 4, '#ffffffbb');
      }
      label(g, open ? o.points + '/' + o.max : 'Fechado', o.x, o.y + r + 12, col, 16, 4);
    }
  }
  function bar(g, x, y, w, h, ratio, color) {
    rect(g, x - 1, y - 1, w + 2, h + 2, '#20253e');
    rect(g, x, y, Math.ceil(w * clamp(ratio, 0, 1)), h, color);
  }
  function actor(g, o) {
    if (o.team === 1 && !targetable(me(), o)) return;
    const size = o.large ? 47 : o.team === 2 ? 22 : 33 + o.form * 2;
    const { x, y } = o;
    pixoval(g, x, y + 10, size * 0.44, 5, '#26254666');
    if (o === match.lock || o === me()) {
      const c = o === me() ? '#fff96b' : '#ff5420';
      for (let j = 0; j < 8; j++) {
        const v = point(o, match.t * 1.8 + (j * TAU) / 8, 19);
        rect(g, v.x - 2, y + (v.y - y) * 0.48 + 7, 5, 3, c);
      }
    }
    g.save();
    if (o.hidden || o.immune > 0) g.globalAlpha = 0.72;
    draw(g, o.id, x, y, size, o);
    g.restore();
    const w = o.large ? 68 : o.team === 2 ? 24 : 36,
      top = y - size * 0.64 - 6;
    bar(g, x - w / 2, top, w, 4, o.hp / o.max, o === me() ? '#67fc69' : colour[o.team]);
    if (o.shield) bar(g, x - w / 2, top - 4, w, 2, o.shield / (o.max * 0.25), '#b6faff');
    if (o.channel) bar(g, x - w / 2, y + 18, w, 5, o.channel, '#ffdd41');
    if (o.team !== 2) {
      label(g, o.level, x - w / 2 - 6, top + 1, '#fff', 13, 3);
      if (o.energy) label(g, o.energy, x + w / 2 + 9, top + 1, '#ffe35d', 14, 3);
    }
  }
  function layout() {
    const scale = Math.max(0.6, Math.min(W / 560, H / 330, 2.6));
    const w = W / scale,
      h = H / scale,
      a = me(),
      m = match;
    const { width, height } = m.rules;
    const cx = Math.min(Math.max(0, width / 2 - w / 2 + 43), Math.abs(a.x)) * Math.sign(a.x);
    const cy = Math.min(Math.max(0, height / 2 - h / 2 + 43), Math.abs(a.y)) * Math.sign(a.y);
    const mirror = touchSkill?.stickRight;
    const edge = (d) => (mirror ? d : w - d);
    return {
      scale,
      w,
      h,
      x: Math.round(w / 2 - cx),
      y: Math.round(h / 2 - cy),
      buttons: [
        { x: edge(111), y: h - 38 },
        { x: edge(59), y: h - 85 },
        { x: edge(42), y: h - 31 },
      ],
      pause: { x: w - 28, y: 26 },
      lock: { x: edge(128), y: h - 91 },
      stickX: mirror ? w - 65 : 65,
    };
  }
  function radar(g) {
    const m = match,
      w = 113,
      h = 65,
      x = 11,
      y = 9;
    const sx = w / m.rules.width,
      sy = h / m.rules.height;
    rect(g, x - 2, y - 2, w + 4, h + 4, '#111831');
    rect(g, x, y, w, h, '#29394f');
    rect(g, x, y + h / 2, w, 2, '#80959955');
    for (const goal of m.goals)
      if (goal.points) pixoval(g, x + w / 2 + goal.x * sx, y + h / 2 + goal.y * sy, 4, 4, colour[goal.team]);
    for (const v of m.units) {
      if (!living(v) || (v.team === 1 && !targetable(me(), v))) continue;
      const size = v.large || v === me() ? 6 : v.team === 2 ? 2 : 4;
      rect(
        g,
        x + (w - size) / 2 + v.x * sx,
        y + (h - size) / 2 + v.y * sy,
        size,
        size,
        v === me() ? '#fff' : colour[v.team],
      );
    }
  }
  function control(g, pos, text, paint, size) {
    pixoval(g, pos.x, pos.y, size + 2, size + 2, '#151835b0');
    pixoval(g, pos.x, pos.y, size, size, paint);
    pixoval(g, pos.x, pos.y, size - 3, size - 3, '#282b46ef');
    if (text) label(g, text, pos.x, pos.y, '#fff', 16);
  }
  function overlay(g, L) {
    const { w, h, buttons, stickX } = L,
      m = match,
      a = me();
    radar(g);
    rect(g, w / 2 - 91, 6, 182, 32, '#1f2548f5');
    label(g, m.score[0], w / 2 - 62, 22, colour[0], 23);
    label(g, fmt(Math.ceil(Math.max(0, m.rules.time - m.t))), w / 2, 22, m.double ? '#ffed64' : '#fff', 21);
    label(g, m.score[1], w / 2 + 62, 22, colour[1], 23);
    if (m.notice?.until > m.t) label(g, m.notice.text, w / 2, 53, colour[m.notice.team], 18, 4);
    else if (m.double) label(g, 'Gols ×2', w / 2, 52, '#ffe651', 17, 4);
    control(g, L.pause, 'II', '#d4d9ec', 17);
    const stick = m.stick || { x: stickX, y: h - 61, dx: 0, dy: 0 };
    g.save();
    g.globalAlpha = m.stick ? 0.82 : 0.4;
    control(g, stick, '', '#fff', 35);
    pixoval(g, stick.x + stick.dx * 25, stick.y + stick.dy * 25, 13, 13, '#fff');
    g.restore();
    control(g, L.lock, m.lock ? '◎' : '⊕', m.lock ? '#ffbe50' : '#b2bbd4', 17);
    buttons.forEach((v, j) => {
      const offline = j === 1 && a.level < 3,
        t = element(a, j),
        k = paintType[t];
      control(g, v, '', offline || a.cd[j] ? '#939cb4' : tones[k][3], 23);
      if (offline || a.cd[j]) label(g, offline ? 'Nv3' : Math.ceil(a.cd[j]), v.x, v.y, '#fff', 18);
      else {
        const picture = j < 2 && moveIconCanvas(kitMove(a, j));
        if (picture) g.drawImage(picture, Math.round(v.x) - 13, Math.round(v.y) - 13, 26, 26);
        else stamp(g, j === 2 ? 'star' : symbol[t], k, v.x, v.y, 26);
      }
      label(g, actionKeys[j], v.x - 17, v.y - 17, '#fff', 15, 3);
    });
    const energy = a.energy + '/30';
    rect(g, w / 2 - 111, h - 41, 222, 37, '#181e3bdf');
    label(g, partners.title(a.i, a.form) + '  Nv.' + a.level, w / 2 - 102, h - 28, '#fff', 16, 2, 'left');
    label(g, energy, w / 2 + 99, h - 28, '#ffdc55', 17, 2, 'right');
    bar(g, w / 2 - 103, h - 14, 206, 5, a.xp / (16 + 5 * a.level), '#74eaff');
    if (!living(a)) label(g, 'Retorno em ' + Math.ceil(a.respawn) + ' s', w / 2, h / 2, '#fff', 27, 5);
    if (m.aim?.dragged) {
      const v = buttons[m.aim.slot];
      const angle = Math.atan2(m.aim.y - v.y, m.aim.x - v.x);
      for (let j = 1; j < 13; j++) {
        const z = point(a, angle, j * 14);
        rect(g, z.x + L.x - 2, z.y + L.y - 2, 4, 4, '#fff');
      }
    }
  }
  function paint() {
    const g = ctx,
      L = layout(),
      m = match,
      { x, y, w, h, scale } = L;
    g.save();
    g.scale(scale, scale);
    rect(g, 0, 0, w, h, '#242842');
    g.save();
    g.translate(x, y);
    g.drawImage(m.floor, -m.floor.width / 2, -m.floor.height / 2);
    for (const [team, home] of m.homes.entries()) pad(g, { ...home, team }, true);
    for (const goal of m.goals) pad(g, goal, false);
    for (const o of m.orbs) stamp(g, 'gem', 6, o.x, o.y + Math.sin(6 * m.t + o.x) * 2, 14);
    const seen = m.units.filter(
      (v) => living(v) && x + v.x > -60 && x + v.x < w + 60 && y + v.y > -60 && y + v.y < h + 60,
    );
    for (const a of seen.sort((a, b) => a.y - b.y)) actor(g, a);
    for (const s of m.shots) stamp(g, symbol[s.type], paintType[s.type], s.x, s.y, s.radius * 2.4, s.angle);
    for (const s of m.sparks) {
      const t = 1 - s.life / s.total;
      g.globalAlpha = 1 - t;
      for (let j = 0; j < 8; j++) {
        const q = point(s, (j * TAU) / 8 + t, s.radius * (0.25 + 0.75 * t));
        stamp(g, symbol[s.type], paintType[s.type], q.x, q.y, 10);
      }
    }
    g.globalAlpha = 1;
    g.restore();
    overlay(g, L);
    g.restore();
  }
  function clearControls() {
    match.keys = {};
    match.aim = match.stick = null;
  }
  function run() {
    clearControls();
    match.painted = null;
    match.screen = 'run';
    ui.innerHTML = '';
    ui.className = '';
  }
  function choose(j) {
    if (match?.screen !== 'choice' || !Number.isInteger(j) || j < 0 || j > 2) return;
    rank(me(), match.choices[j]);
    match.choices = null;
    run();
  }
  function stop(screen) {
    const m = match,
      a = me();
    clearControls();
    m.screen = screen;
    if (screen === 'choice') {
      const offers = m.choices.map((v, i) => {
        const item = v >= 3,
          title = item ? items[v - 3][0] : moveName(a, v);
        const help = item ? items[v - 3][1] : actionKeys[v] + ' · +20% de dano';
        return (
          '<button onclick="arena.choose(' +
          i +
          ')"><span><b>' +
          (i + 1) +
          ' · ' +
          title +
          '</b><br><small>' +
          help +
          '</small></span></button>'
        );
      });
      panel(
        partners.title(a.i, a.form) + ' · Nv. ' + a.level,
        '<div class="panel-scroll"><div class="camp-grid camp-tools">' + offers.join('') + '</div></div>',
        'arena-choice',
      );
      return;
    }
    const complete = screen === 'done',
      score = m.score[0] + ' × ' + m.score[1];
    const result = m.score[0] === m.score[1] ? 'Empate' : m.score[0] > m.score[1] ? 'Vitória!' : 'Derrota';
    const cards = m.players
      .map(
        (v) =>
          '<article><div><b style="color:' +
          colour[v.team] +
          '">' +
          partners.title(v.i, v.form) +
          (v === a ? ' · Você' : ' · Bot') +
          '</b><small>Nv. ' +
          v.level +
          ' · ' +
          v.kills +
          ' KO · ' +
          v.wild +
          ' selvagens</small></div><b>' +
          v.points +
          ' pts</b></article>',
      )
      .join('');
    const commands = complete
      ? '<button class="go" onclick="arena.start()">Jogar novamente</button>'
      : '<button class="go" onclick="arena.back()">Continuar</button>';
    const details = actionKeys.map((k, i) => '<b>' + k + '</b> · ' + moveName(a, i)).join('　');
    panel(
      '<div class="camp-top"><button onclick="arena.leave()">‹ Sair</button><span>' +
        (complete ? result : 'Pausa') +
        '　' +
        score +
        '</span>' +
        commands +
        '</div>',
      '<section class="camp-list"><p>' +
        details +
        '</p><p>' +
        (a.held.map((i) => items[i][0]).join(' · ') || 'Sem itens') +
        '</p><div class="camp-grid">' +
        cards +
        '</div></section>',
      'camp-panel',
    );
  }
  function back() {
    if (match?.screen === 'pause') run();
  }
  function lockNext() {
    const m = match,
      a = me();
    const all = m.units.filter((v) => targetable(a, v) && within(a, v, 222));
    all.sort((v, b) => dist(a, v) - dist(a, b));
    m.lock = all[all.indexOf(m.lock) + 1] || null;
  }
  function key(e) {
    if (!match || mode !== 'arena') return;
    const k = e.key.toLowerCase(),
      pressed = e.type === 'keydown',
      m = match;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (m.screen !== 'run' && !['escape', 'p', '1', '2', '3'].includes(k)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat || !pressed) {
      if (!pressed) m.keys[k] = false;
      return;
    }
    if (k === 'escape' || k === 'p') {
      if (m.screen === 'pause') back();
      else if (m.screen === 'run') stop('pause');
      else if (m.screen === 'done') leave();
      return;
    }
    if (m.screen === 'choice') return choose(Number(k) - 1);
    if (m.screen !== 'run') return;
    m.keys[k] = true;
    if (k === 'tab') lockNext();
    const slot = ['q', 'e', 'r'].indexOf(k);
    if (slot >= 0 || k === ' ') cast(me(), slot >= 0 ? slot : 2);
  }
  function pointer(e) {
    const m = match;
    if (!m || mode !== 'arena' || m.screen !== 'run') return;
    const bounds = world.getBoundingClientRect(),
      L = layout(),
      id = e.pointerId;
    const v = {
      x: ((e.clientX - bounds.left) * L.w) / bounds.width,
      y: ((e.clientY - bounds.top) * L.h) / bounds.height,
    };
    if (e.type === 'pointerdown') {
      e.preventDefault();
      if (within(v, L.pause, 22)) return stop('pause');
      if (within(v, L.lock, 20)) return lockNext();
      const slot = L.buttons.findIndex((z) => within(v, z, 28));
      if (slot >= 0) {
        world.setPointerCapture(id);
        m.aim = { id, slot, ...v, dragged: false };
      } else {
        const hit = near({ x: v.x - L.x, y: v.y - L.y }, m.units, (b) => targetable(me(), b), 24);
        if (hit || e.pointerType === 'mouse') m.lock = hit || null;
        if (!hit && !m.stick) {
          world.setPointerCapture(id);
          m.stick = { id, ...v, dx: 0, dy: 0 };
        }
      }
      return;
    }
    const move = e.type === 'pointermove';
    if (id === m.stick?.id) {
      if (!move) m.stick = null;
      else {
        const d = dist(m.stick, v),
          angle = Math.atan2(v.y - m.stick.y, v.x - m.stick.x);
        m.stick.dx = d < 5 ? 0 : Math.cos(angle);
        m.stick.dy = d < 5 ? 0 : Math.sin(angle);
      }
    }
    if (id !== m.aim?.id) return;
    const z = L.buttons[m.aim.slot],
      d = dist(v, z);
    if (move) {
      m.aim.dragged ||= d > 26;
      Object.assign(m.aim, v);
    } else {
      if (e.type === 'pointerup' && !(m.aim.dragged && d < 19)) {
        const aim = d > 26 ? point(me(), angle(z, v), 174) : null;
        cast(me(), m.aim.slot, aim);
      }
      m.aim = null;
    }
  }
  function attach() {
    events?.abort();
    events = new AbortController();
    const options = { signal: events.signal, capture: true };
    for (const type of ['keydown', 'keyup']) window.addEventListener(type, key, options);
    for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'])
      world.addEventListener(type, pointer, options);
    window.addEventListener(
      'blur',
      () => {
        if (match?.screen === 'run') stop('pause');
      },
      { signal: events.signal },
    );
  }
  function leave() {
    events?.abort();
    events = match = null;
    openCamp(4);
  }
  function start() {
    if (playback || (mode !== 'camp' && match?.screen !== 'done')) return;
    setup(selected, mapIndex, Math.floor(Math.random() * 1e8));
    match.units = match.players.concat(match.camps);
    mode = 'arena';
    pause.hidden = true;
    attach();
    run();
    announce('Marque nos gols laranja!');
    paint();
  }
  function open(large = selected === 'standard', map = mapIndex) {
    if (playback || mode !== 'camp') return;
    selected = large ? 'standard' : 'quick';
    mapIndex = map === 1 ? 1 : 0;
    const r = formats[selected],
      a = { i: starter, form: 0 };
    const next = r.maps
      .map(
        (v, i) =>
          '<button onclick="arena.open(' +
          large +
          ',' +
          i +
          ')" aria-pressed="' +
          (mapIndex === i) +
          '">' +
          biomes[v].name +
          '</button>',
      )
      .join('');
    panel(
      '<div class="camp-top"><button onclick="openCamp(4)">‹ Base</button><span>Arena offline</span>' +
        '<button class="go" onclick="arena.start()">Jogar ▶</button></div>',
      '<nav><button aria-pressed="' +
        !large +
        '" onclick="arena.open(false)">Rápida · 3×3 · 3 min</button>' +
        '<button aria-pressed="' +
        large +
        '" onclick="arena.open(true)">Padrão · 4×4 · 7 min</button></nav>' +
        '<nav>' +
        next +
        '</nav><section class="camp-list"><div class="capture-grid">' +
        '<button onclick="menu()"><canvas width="108" height="98" data-buddy="' +
        partners.dex() +
        '"></canvas>' +
        '<b>' +
        partners.title() +
        '</b><small>' +
        kits[role(starter)][0] +
        '</small></button>' +
        actionKeys
          .map(
            (k, j) =>
              '<button type="button" tabindex="-1" style="cursor:default">' +
              icon(
                j === 2
                  ? 'star'
                  : moveIcons.symbol(kitMove(a, j), false, paintType[element(a, j)], symbol[element(a, j)]),
                paintType[element(a, j)],
              ) +
              '<b>' +
              moveName(a, j) +
              '</b><small>' +
              k +
              (j === 1 ? ' · Nv. 3' : '') +
              '</small></button>',
          )
          .join('') +
        '</div><p>Você e os bots começam sem itens. Derrote selvagens, colete energia e fique no gol laranja para pontuar. ' +
        'Proteja os gols azuis. Na reta final, cada gol vale o dobro.</p>' +
        '<p>WASD ou arraste para andar. Ataque básico automático. Toque em um alvo para focar. ' +
        'Use Q, E e R ou arraste os botões dos golpes para mirar. Esc pausa.</p>' +
        '<p>Evoluções nos níveis ' +
        r.evolve +
        ' e 9. Drednaw aos ' +
        fmt(r.first) +
        ' dá escudos. ' +
        'Zapdos aos ' +
        fmt(r.time - r.stretch) +
        ' libera gols instantâneos por 20 s.</p></section>',
      'camp-panel',
    );
  }
  function frame(dt) {
    if (!match) return;
    if (match.screen !== 'run' && match.painted === match.screen && match.width === W && match.height === H)
      return;
    while (dt > 0 && match.screen === 'run') {
      const step = Math.min(dt, 1 / 60);
      tick(step);
      dt -= step;
    }
    paint();
    match.painted = match.screen;
    match.width = W;
    match.height = H;
  }
  return { open, start, frame, back, leave, choose };
})();
