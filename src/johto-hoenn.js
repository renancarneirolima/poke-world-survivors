family('Chikorita', 'petals basic vine voice solar drum', 'rock roost', 'sludge blade');
family('Cyndaquil', 'eruption basic trail swift quick wisp', 'orbit solar', 'ball bolt');
family('Totodile', 'thrash basic crunch ice shell brine', 'tail orbit', 'cold shuriken');
family('Treecko', 'blade basic pins quick solar drum', 'tail dragon', 'vine venom');
family('Torchic', 'kick basic orbit quick ball focus', 'mach trail', 'gust solar');
family('Mudkip', 'mud basic orbit rock quake stones', 'brine shell', 'shuriken sludge');
sharedGear('silk', 'Silk Scarf', 6, 'wing');
sharedGear('stone', 'Hard Stone', 6, 'coal');
sharedGear('glasses', 'Black Glasses', 5, 'ring');
sharedGear('belt', 'Black Belt', 1, 'ring');
sharedGear('sand', 'Soft Sand', 6, 'seed');
sharedGear('wideLens', 'Wide Lens', 0, 'ring');
sharedGear('fairy', 'Fairy Feather', 4, 'wing');
defineMove(
  'petals',
  'Petal Dance',
  'GRASS',
  'leaf',
  2.4,
  'Espirais aceleram a cada uso. O terceiro ganha duas pétalas e reduz sua velocidade por instantes.',
  '',
  ({ key, k, hit, size, amount, duration, stats }) => {
    const beat = (p.petalBeat || 0) % 3;
    p.petalBeat = beat + 1;
    const spin = stats.speed * (1 + 0.45 * beat),
      n = amount + (beat === 2 ? 2 : 0);
    if (beat === 2) p.dizzyUntil = clock + duration * 0.7;
    for (let i = 0; i < n; i++) {
      const start = clock * 2 + (TAU * i) / n;
      const spread = (132 * size - 16) / duration;
      earlyOrb(key, k, 'leaf', start, 16, spin, 12 * size, duration, 0.35, (e, z) => hit(e, 1, false, z), {
        spread,
      });
      if (hasPath(key, 'twin'))
        earlyOrb(
          key,
          k,
          'leaf',
          start,
          26.4,
          -0.8 * spin,
          12 * size,
          duration,
          0.35,
          (e, z) => hit(e, 1, false, z),
          { spread: 1.65 * spread },
        );
    }
  },
);
defineMove(
  'eruption',
  'Eruption',
  'FIRE',
  'flame',
  3,
  'Bombardeia grupos. Quanto mais vida, mais forte a erupção.',
  '',
  ({ mine, amount }) => {
    const foes = earlyTargets(Infinity, 300).filter((e) => inFieldView(e, 0)),
      power = 0.3 + (0.7 * p.hp) / p.max;
    for (let i = 0; i < amount; i++) {
      const target = i % 2 ? null : earlyAim(foes);
      const pos = target
        ? { x: target.x + (runRandom() - 0.5) * 24, y: target.y + (runRandom() - 0.5) * 16 }
        : offsetAt(p, runRandom() * TAU, 60 + 180 * runRandom());
      if (!target) pos.y = p.y + (pos.y - p.y) * 0.8;
      mine(pos, 34, 0.62 + 0.09 * i, power);
    }
  },
);
defineMove(
  'thrash',
  'Thrash',
  'NORMAL',
  'star',
  5.5,
  'Golpeia alvos próximos em sequência e depois descansa.',
  '',
  ({ key, k, size, hit, amount, duration }) => {
    multiple(Math.ceil(amount * duration), 1 / amount, () => {
      const t = earlyAim(earlyTargets(Infinity, 92 * size)) || offsetAt(p, runRandom() * TAU, 36);
      earlyDrop(key, k, 'star', t, 22, 0.1, (e, z) => hit(e, 1, false, z));
    });
    later(duration, () => {
      p.thrashUntil = clock + 1;
    });
  },
);
defineMove(
  'voice',
  'Disarming Voice',
  'FAIRY',
  'wing',
  1.6,
  'Dispara corações em todas as direções.',
  'fairy|Alluring Voice|Ondas encantadas se expandem ao redor do parceiro.',
  ({ key, k, hit, size, fire, amount, a, up, duration }) => {
    for (let i = 0; i < amount; i++) {
      if (up) earlyRing(key, k, 16, 16 + 236 * size, duration, (e) => hit(e), { delay: i * 0.2 });
      else {
        const b = fire(a + (TAU * i) / amount, 1, 300, 1, 10);
        if (b.halo === undefined) b.len = 1.1;
      }
    }
  },
);
defineMove(
  'rock',
  'Rock Tomb',
  'ROCK',
  'coal',
  2.2,
  'Pedras caem no caminho dos inimigos.',
  'stone|Stone Edge|Fileiras de seis pilares avançam até os alvos.',
  ({ key, k, hit, a, size, amount, up }) => {
    const targets = earlyTargets(amount, up ? 440 : 340);
    for (let i = 0; i < amount && targets.length; i++) {
      const t = targets[i] || targets[0];
      if (up) {
        const dir = targets[i] ? angle(p, t) : a + (TAU * i) / amount;
        for (let j = 0; j < 6; j++)
          earlyDrop(
            key,
            k,
            'gem',
            offsetAt(p, dir, (28 + 30 * j) * size),
            20 * size,
            j * 0.045 + i * 0.06,
            (e, z) => hit(e, 1, false, z),
            { life: 0.12 },
          );
      } else {
        let pos = offsetAt(t, angle(t, p), Math.min((t.s || 0) * 0.32, dist(p, t) * 0.5));
        if (!targets[i]) pos = offsetAt(pos, i * 2.4, 40 * size);
        earlyDrop(key, k, 'gem', pos, 30 * size, 0.32, (e, z) => hit(e, 1, false, z));
      }
    }
  },
);
// O prisma é o ponto de partida dos três elementos, inclusive quando o parceiro se move.
function drawTriPrism(g, z) {
  const t = clock - z.born;
  const span = 17 * Math.min(1, t / 0.12, (z.until - clock) / 0.12);
  const vertices = [0, 1, 2].map((i) => offsetAt(z, t * 7 + i * TAU / 3, span));
  glow(g, z.x, z.y, 42, 3);
  for (let i = 0; i < 3; i++) {
    const a = vertices[i], b = vertices[(i + 1) % 3], color = [1, 2, 6][i];
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(z.x, z.y);
    g.lineTo(b.x, b.y);
    g.closePath();
    g.fillStyle = tones[color][2];
    g.fill();
    g.strokeStyle = tones[color][4];
    g.lineWidth = 1.6;
    g.stroke();
    stamp(g, 'star', color, a.x, a.y, 12, t * 6);
  }
}

defineMove(
  'swift',
  'Swift',
  'NORMAL',
  'star',
  1.25,
  'Estrelas perseguem alvos diferentes.',
  'silk|Tri Attack|Feixes atingem vários alvos e podem queimar, desacelerar ou paralisar.',
  ({ key, k, fire, hit, stats, a, size, amount, up }) => {
    const origin = up ? { x: p.x, y: p.y - 30 * unitScale } : p;
    const targets = earlyTargets(amount, up ? 420 : 640, origin);
    if (up) earlyField(key, k, 'star', origin, 0, 0.55, null, {
      startHit: Infinity, paint: drawTriPrism,
    });
    for (let i = 0; i < amount; i++) {
      const t = targets[i];
      if (!up) {
        const b = fire(runRandom() * TAU, 1, 340, 1, 10);
        if (b.halo !== undefined) continue;
        b.target = t;
        b.turnRate = 7;
        b.len = 2.5;
        continue;
      }
      const color = [1, 2, 6][i % 3];
      const dir = t ? angle(origin, { x: t.x, y: t.y - t.r }) : a + (i - (amount - 1) / 2) * 0.42;
      const status = [
        ['burn', 0.3, 2.5, stats.power],
        ['slow', 0.6, 1.6, 0.6],
        ['paralysis', 0.25, 1.6, 0],
      ][i % 3];
      earlyBeam(
        key,
        color,
        'star',
        origin,
        dir,
        320 * size,
        8 * size,
        (320 * size) / 2200 + 0.28,
        (e, z) => {
          hit(e, 1, false, z, false, { status: false, k: color });
          const [type, chance, time, power] = status;
          attackStatus(
            e,
            {
              status: type,
              chance: Math.min(1, chance + stats.chance - 0.3),
              time: time * (stats.time / 2.5),
              power,
            },
            stats.damage,
          );
        },
        { delay: 0.12 + i * 0.06, grow: 2200, paint: paintBeamFront },
      );
    }
  },
);
defineMove(
  'quick',
  'Quick Attack',
  'NORMAL',
  'beam',
  2.4,
  'Avança na direção do alvo e atinge os inimigos no caminho.',
  'silk|Extreme Speed|O avanço termina em uma onda de choque.',
  ({ key, k, a, up, size, hit, stats, target }) => {
    const length = Math.min(168, stats.speed * 0.14 * shotScale);
    const distance = Math.min(length, dist(p, target) + 28);
    effect('beam', p, k, distance, 0.2, a, 16 * size);
    moveLunge(a, distance, {
      key,
      radius: 22 * size,
      hit: (e) => hit(e),
      done: () => {
        if (up) earlyRing(key, k, 12, 12 + 64 * size, 0.3, (e) => hit(e, 0.6), { fixed: true });
      },
    });
  },
);
defineMove(
  'crunch',
  'Crunch',
  'DARK',
  'coal',
  1.6,
  'Morde a área ocupada pelos inimigos próximos.',
  'glasses|Jaw Lock|Morde cada área três vezes. Abaixo de metade dos PV, o dano aumenta.',
  ({ key, k, hit, amount, size, stats, up }) => {
    for (const [i, t] of earlyTargets(amount, up ? 300 : 220).entries()) {
      const n = up ? 3 : 1;
      for (let j = 0; j < n; j++) {
        const delay = i * 0.07 + (up ? 0.24 + j * 0.16 : 0.14);
        earlyDrop(key, k, 'coal', t, (up ? 28 : 24) * size, delay, (e, z) =>
          hit(e, up && e.hp < e.max / 2 ? 1.6 : 1, false, z, false, {
            knockback: j === n - 1 ? stats.knockback : 0,
          }),
        );
      }
    }
  },
);
defineMove(
  'blade',
  'Leaf Blade',
  'GRASS',
  'leaf',
  1.5,
  'A lâmina dá uma volta. A cada terceiro ataque, o alcance aumenta e o dano dobra.',
  'wideLens|Trailblaze|Varre um arco amplo de folhas cortantes.',
  ({ key, k, up, size, duration, amount, hit, stats, a }) => {
    if (!up) p.bladeBeat = ((p.bladeBeat || 0) + 1) % 3;
    const strong = !up && p.bladeBeat === 0,
      scale = size * (strong ? 1.25 : 1);
    const reach = 48 * scale;
    for (let i = 0; i < amount; i++) {
      const dir = (p.angle ?? a) + (TAU * i) / amount;
      if (up)
        earlyBeam(key, k, 'leaf', p, dir, 116 * size, 18 * size, duration, (e) => hit(e), {
          follow: true,
          spin: (TAU * 0.7) / duration,
        });
      else {
        const strike = (e, z) => hit(e, strong ? 2 : 1, strong, z);
        earlyOrb(key, k, 'leaf', dir, reach, stats.speed, 18 * scale, TAU / stats.speed, 0, strike);
        if (hasPath(key, 'twin'))
          earlyOrb(
            key,
            k,
            'leaf',
            dir,
            reach * 1.65,
            -0.8 * stats.speed,
            18 * scale,
            TAU / stats.speed,
            0,
            strike,
          );
      }
    }
  },
);
defineMove(
  'kick',
  'Double Kick',
  'FIGHTING',
  'star',
  1.3,
  'O primeiro chute marca o alvo por 0,5 s para receber 50% mais dano. O segundo empurra.',
  '',
  ({ key, k, hit, a, size, amount, stats }) => {
    for (let j = 0; j < amount; j++)
      for (let foot = 0; foot < 2; foot++) {
        const dir = a + (TAU * j) / amount;
        earlyField(
          key,
          k,
          'star',
          p,
          (24 + foot * 6) * size,
          0.17,
          (e) =>
            hit(e, 1, false, p, false, {
              status: foot === 0,
              knockback: stats.knockback * (foot ? 1.4 : 0.4),
            }),
          {
            delay: 0.05 * j + 0.15 * foot,
            motion: (z) => Object.assign(z, offsetAt(p, dir, 34 * size)),
          },
        );
      }
  },
);
defineMove(
  'mach',
  'Mach Punch',
  'FIGHTING',
  'beam',
  1.1,
  'Uma série de socos termina em onda de choque. Andar reduz a recarga em 30%.',
  'belt|Superpower|Arremessa os alvos sobre outros inimigos.',
  ({ key, k, up, hit, a, size, amount, fire }) => {
    if (up) {
      const center = offsetAt(p, a, 48 * size);
      earlyDrop(key, k, 'star', center, 36 * size, 0, (e, z) => {
        hit(e, 1, false, z);
        earlyToss(key, e, k, 460 * (e.mass || 1), hit);
      });
      return;
    }
    for (let i = 0; i < amount; i++) {
      const dir = a + (i % 2 ? -0.3 : 0.3);
      earlyField(key, k, 'star', p, 18 * size, 0.14, (e) => hit(e), {
        delay: 0.09 * i,
        motion: (z) => Object.assign(z, offsetAt(p, dir, 40 * size)),
      });
    }
    const from = offsetAt(p, a, 48 * size);
    later(0.09 * (amount - 1) + 0.05, () => {
      const b = fire(a, 0.6, 520, Infinity, 14, null, from);
      b.len = 0.3;
    });
  },
);
defineMove(
  'focus',
  'Focus Punch',
  'FIGHTING',
  'star',
  0.2,
  'Carrega um soco pesado enquanto você evita dano. Ataca quando o alvo chega perto.',
  'belt|Sky Uppercut|Soca vários alvos e libera ondas de choque.',
  ({ key, k, hit, amount, size, up }) => {
    const steps = up ? 6 : hasPath(key, 'windup') ? 5 : 8;
    if ((p.chargeFist || 0) < steps) {
      p.chargeFist = (p.chargeFist || 0) + 1;
      return;
    }
    const targets = earlyTargets(up ? amount : 1, up ? 320 : 92 * size);
    if (!targets.length) return;
    sfx(...castCues.focus);
    p.chargeFist = 0;
    if (!up) p.inv = Math.max(p.inv || 0, 0.4);
    for (const [i, t] of targets.entries()) {
      const delay = up ? 0.14 + i * 0.1 : 0;
      earlyDrop(key, k, 'star', t, (up ? 36 : 28) * size, delay, (e, z) => hit(e, 1, false, z));
      const at = { x: t.x, y: t.y },
        span = up ? 0.18 : 0.16;
      earlyField(key, k, 'ring', at, 12, span, (e, z) => hit(e, 0.5, false, z), {
        delay,
        ring: true,
        motion: (z, t) => {
          z.r = 12 + (((up ? 92 : 68) * size - 12) * t) / span;
        },
      });
    }
  },
);
defineMove(
  'mud',
  'Mud Shot',
  'GROUND',
  'mud',
  1.8,
  'A onda de lama se alarga, atrasa o grupo e reduz em 25% o dano de contato e dos disparos por 3 s.',
  '',
  ({ fire, a, amount, size }) => {
    for (let i = 0; i < amount; i++) {
      const b = fire(a + (i - (amount - 1) / 2) * 0.5, 1, 260, Infinity, 18, (e) => slowFoe(e, 1.67, 0.4));
      b.growth = 28 * size;
      b.len = 0.85;
    }
  },
);
defineMove(
  'quake',
  'Earthquake',
  'GROUND',
  'quake',
  3.2,
  'Racha o chão em ondas que se expandem a partir dos seus pés.',
  'sand|Fissure|Abre fendas em várias direções, puxa os inimigos e finaliza os selvagens comuns com até 20% dos PV.',
  ({ key, k, hit, up, a, amount, size, duration }) => {
    quakeTrack(movePoint(p), size, duration, amount, a, up);
    for (let i = 0; i < amount; i++) {
      if (!up)
        earlyRing(key, k, 16, 16 + 144 * size, duration, (e, z) => hit(e, 1, false, z), {
          fixed: true,
          ring: false,
          icon: null,
          delay: i * 0.35,
        });
      else {
        const dir = a + (i * TAU) / amount;
        for (let j = 0; j < 7; j++)
          earlyField(
            key,
            k,
            null,
            offsetAt(p, dir, (32 + 30 * j) * size),
            20 * size,
            0.3,
            (e, z) => {
              hit(e, 1, false, z);
              earlyFinish(e, 0.2, k);
            },
            { delay: j * 0.035, pull: 46 * size },
          );
      }
    }
  },
);
defineMove(
  'stones',
  'Stealth Rock',
  'ROCK',
  'gem',
  8,
  'Plantam-se pedras em anel que atingem novamente a cada 0,6 s.',
  'stone|Stone Axe|Um golpe de machado deixa pedras ao redor do alvo.',
  ({ key, k, up, hit, size, amount, duration }) => {
    const center = up ? earlyTargets(1, 220 * size)[0] : p;
    if (!center) return;
    if (up) earlyDrop(key, k, 'gem', center, 36 * size, 0.18, (e, z) => hit(e, 1, false, z));
    else {
      const old = (p.moveFields || []).filter((z) => z.key === key && !z.dead);
      for (let i = 0; i < old.length - amount * 2; i++) old[i].dead = true;
    }
    const start = runRandom() * TAU;
    for (let i = 0; i < amount; i++) {
      const at = offsetAt(center, start + (TAU * i) / amount, (up ? 40 : 84) * size);
      earlyField(
        key,
        k,
        'gem',
        at,
        (up ? 12 : 14) * size,
        duration,
        (e, z) => hit(e, up ? 0.4 : 1, false, z),
        { delay: up ? 0.18 + i * 0.03 : 0, interval: 0.6 },
      );
    }
  },
);
