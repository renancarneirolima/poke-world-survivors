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
  'Pétalas formam uma espiral que acelera a cada um de três ataques.',
  '',
  ({ fire, a, amount, duration, stats }) => {
    p.petalBeat = ((p.petalBeat || 0) % 3) + 1;
    for (let i = 0; i < amount; i++) {
      const b = fire(a + (TAU * i) / amount, 1, 156, 12, 7);
      b.ultimate = true;
      b.turn = (stats.speed * (1 + 0.45 * (p.petalBeat - 1))) / 2.8;
      b.len = duration;
      if (hasPath('petals', 'twin')) {
        const outer = fire(b.angle, 1, 156, 12, 7);
        outer.ultimate = true;
        outer.turn = -0.8 * b.turn;
        outer.spread = 1.65 * 0.8;
        outer.len = duration;
      }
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
    const foes = nearby(amount),
      power = 0.3 + (0.7 * p.hp) / p.max;
    for (let i = 0; i < amount; i++) {
      const a = runRandom() * TAU,
        d = 62 + runRandom() * 188;
      const o =
        i % 2 === 0 && foes.length
          ? foes[Math.floor(runRandom() * foes.length)]
          : { x: p.x + d * Math.cos(a), y: p.y + 0.8 * d * Math.sin(a) };
      mine(o, 36, 0.32 + i * 0.09, power);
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
  ({ cut, amount, duration }) => {
    multiple(Math.ceil(amount * duration), 1 / amount, () => {
      const t = nearest(p);
      if (t) cut(angle(p, t), meleeReach.thrash, 1.16);
    });
    later(duration, () => {
      p.pace -= 57;
      later(1, () => (p.pace += 57));
    });
  },
);
defineMove(
  'voice',
  'Disarming Voice',
  'FAIRY',
  'wing',
  1.6,
  'Ondas encantam e desaceleram os perseguidores.',
  'fairy|Alluring Voice|O encanto paralisa os alvos comuns.',
  ({ fire, amount, a, up }) => {
    for (let i = 0; i < amount; i++)
      fire(a + (i * TAU) / amount, 1, 260, 1, 9, (e) => {
        e.chill = clock + 1.5;
        if (up) immobilize(e, 0.45);
      });
  },
);
defineMove(
  'rock',
  'Rock Tomb',
  'ROCK',
  'coal',
  2.2,
  'Pedras caem no caminho dos inimigos.',
  'stone|Stone Edge|Agulhas de pedra cobrem os flancos.',
  ({ mine, up, fire, amount }) => {
    nearby(amount).forEach((t) => mine(t, 43, 0.28, 1, 'root'));
    if (up) for (let i = 0; i < 12; i++) fire((i * TAU) / 12, 1, 262, 3);
  },
);
defineMove(
  'swift',
  'Swift',
  'NORMAL',
  'star',
  1.25,
  'Estrelas perseguem alvos diferentes.',
  'silk|Tri Attack|As estrelas aplicam efeitos de fogo, gelo e choque.',
  ({ fire, up, amount }) => {
    const targets = nearby(amount);
    for (let i = 0; i < amount && targets.length; i++) {
      const e = targets[i % targets.length];
      const b = fire(
        angle(p, e),
        1,
        285,
        1,
        7,
        up
          ? (t) => {
              if (i % 3 === 0) inflict(t, 1, true);
              else if (i % 3 === 1) t.chill = clock + 2;
              else immobilize(t, 0.47);
            }
          : null,
      );
      b.target = e;
      if (up) b.k = [1, 2, 6][i % 3];
    }
  },
);
defineMove(
  'quick',
  'Quick Attack',
  'NORMAL',
  'beam',
  2.4,
  'Um vulto dispara em linha reta e corta vários alvos.',
  'silk|Extreme Speed|O vulto volta pelo lado oposto.',
  ({ line, a, up, amount }) => {
    multiple(amount, 0.14, () => line(a, fixedReach.quick, 9));
    if (up) line(a + Math.PI, 280, 12);
  },
);
defineMove(
  'crunch',
  'Crunch',
  'DARK',
  'coal',
  1.6,
  'Morde o inimigo mais próximo e o retém.',
  'glasses|Jaw Lock|Morde três alvos e prende por mais tempo.',
  ({ up, hit, amount }) => {
    for (let e of nearby(amount, p, fixedReach.crunch)) {
      hit(e);
      immobilize(e, up ? 0.79 : 0.33);
      for (let s of [-1, 1]) effect('cut', e, 5, 22, 0.27, s * 1.57, 9);
    }
  },
);
defineMove(
  'blade',
  'Leaf Blade',
  'GRASS',
  'leaf',
  1.5,
  'Lâmina de folhas corta um arco à frente.',
  'wideLens|Trailblaze|Deixa um rastro de folhas cortantes.',
  ({ cut, up, circle, a, amount }) => {
    multiple(amount, 0.12, (i) => cut(a + Math.PI * (i % 2), meleeReach.blade, 1.59));
    if (up) multiple(4, 0.14, () => circle(p, 58, 0.51, 'root'));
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
  ({ cut, a, amount }) => {
    multiple(amount, 0.05, (j) =>
      multiple(2, 0.15, (i) =>
        cut(a + (TAU * j) / amount, meleeReach.kick, 1.03, i ? 1.5 : 1, (e) => {
          if (i && !e.big) {
            const d = angle(p, e);
            e.x += 24 * Math.cos(d);
            e.y += 24 * Math.sin(d);
          }
        }),
      ),
    );
  },
);
defineMove(
  'mach',
  'Mach Punch',
  'FIGHTING',
  'beam',
  1.1,
  'Uma série de socos termina em onda de choque. Andar reduz a recarga em 30%.',
  'belt|Superpower|O impacto cria uma onda de choque.',
  ({ line, circle, a, up, amount, cut }) => {
    multiple(amount, 0.09, (i) => cut(a + (i % 2 ? 0.3 : -0.3), 61, 0.92));
    later(0.09 * (amount - 1) + 0.05, () => line(a, fixedReach.mach, 15, 0.6));
    if (up) circle(p, 115, 0.77);
  },
);
defineMove(
  'focus',
  'Focus Punch',
  'FIGHTING',
  'star',
  0.2,
  'Carrega um soco pesado enquanto você evita dano. Ataca quando o alvo chega perto.',
  'belt|Sky Uppercut|O impacto atordoa e acerta duas vezes.',
  ({ cut, circle, a, up, amount, target }) => {
    const steps = hasPath('focus', 'windup') ? 5 : 8;
    p.chargeFist = Math.min((p.chargeFist || 0) + 1, steps);
    if (p.chargeFist < steps || dist(p, target) > 96 + target.r) return;
    sfx(...castCues.focus);
    p.chargeFist = 0;
    p.inv = Math.max(p.inv, 0.4);
    multiple(amount, 0.15, () =>
      cut(a, 111, 1.35, 1, (e) => {
        if (up) immobilize(e, 0.7);
      }),
    );
    circle(target, 71, 0.5);
  },
);
defineMove(
  'mud',
  'Mud Shot',
  'GROUND',
  'coal',
  1.8,
  'A lama explode, atrasa o grupo e reduz em 25% o dano de contato e dos disparos por 3 s.',
  '',
  ({ fire, circle, a, amount }) => {
    for (let i = 0; i < amount; i++)
      fire(shotAngle(a, i, amount, 0.25), 1, 260, 1, 8, (e) =>
        circle(e, 54, 0.68, 'ring', (t) => (t.chill = clock + 1.67)),
      );
  },
);
defineMove(
  'quake',
  'Earthquake',
  'GROUND',
  'ring',
  3.2,
  'Abala o solo e atinge todos ao redor.',
  'sand|Fissure|Uma fissura rasga o chão em linha reta.',
  ({ a, circle, up, mine, amount }) => {
    circle(p, 148);
    if (up)
      for (let i = 1; i <= amount; i++)
        mine({ x: p.x + i * 41 * Math.cos(a), y: p.y + i * 41 * Math.sin(a) }, 36, 0.08 * i, 1, 'root');
  },
);
defineMove(
  'stones',
  'Stealth Rock',
  'ROCK',
  'gem',
  8,
  'Espalha pedras que explodem com atraso.',
  'stone|Stone Axe|Acrescenta duas armadilhas e um golpe de machado.',
  ({ a, mine, up, cut, amount }) => {
    if (up) cut(a, 138, 1.25);
    nearby(amount).forEach((t, i) =>
      mine({ x: t.x + (p.x - t.x) * 0.22, y: t.y + (p.y - t.y) * 0.22 }, 53, 0.45 + i * 0.04),
    );
  },
);
