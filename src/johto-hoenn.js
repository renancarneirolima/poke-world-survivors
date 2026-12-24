family('Chikorita', 'petals basic vine voice solar drum', 'rock roost', 'sludge blade', 13, 3, 1);
family('Cyndaquil', 'eruption basic trail swift quick wisp', 'orbit solar', 'ball bolt', -4, 6, 9);
family('Totodile', 'thrash basic crunch ice shell brine', 'tail orbit', 'cold shuriken', 15, 2, 4);
family('Treecko', 'blade basic pins quick solar drum', 'tail dragon', 'vine venom', -5, 15, 6);
family('Torchic', 'kick basic orbit quick ball focus', 'mach trail', 'gust solar', 2, 10, 7);
family('Mudkip', 'mud basic orbit rock quake stones', 'brine shell', 'shuriken sludge', 19, -4, 6);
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
  1.7,
  'Espalha pétalas em uma espiral que se abre.',
  '',
  ({ fire, a, rank }) => {
    const n = 10 + rank;
    multiple(n, 0.062, (i) => {
      let b = fire(a + i * 2.4, 0.92, 156, 3, 7);
      b.ultimate = true;
      b.turn = 1;
      b.len = 0.95;
    });
  },
);
defineMove(
  'eruption',
  'Eruption',
  'FIRE',
  'flame',
  1.87,
  'Bombardeia grupos. Quanto mais vida, mais forte a erupção.',
  '',
  ({ rank, mine, circle }) => {
    let power = 1 + p.hp / p.max;
    for (let foe of nearby(3 + Math.floor(rank / 3))) mine(foe, 52, 0.32, power);
    circle(p, 73, power * 0.69);
  },
);
defineMove(
  'thrash',
  'Thrash',
  'NORMAL',
  'star',
  1.92,
  'Golpeia alvos próximos em sequência e depois descansa.',
  '',
  ({ cut, rank }) => {
    multiple(5 + Math.floor(rank / 3), 0.155, () => {
      let t = nearest(p);
      if (t) cut(angle(p, t), 152, 1.16, 0.91);
    });
  },
);
defineMove(
  'voice',
  'Disarming Voice',
  'FAIRY',
  'wing',
  1.76,
  'Ondas encantam e desaceleram os perseguidores.',
  'fairy|Alluring Voice|O encanto paralisa os alvos comuns.',
  ({ circle, up }) =>
    multiple(up ? 3 : 2, 0.18, (i) =>
      circle(p, 90 + 53 * i, 0.85, 'ring', (e) => {
        e.chill = clock + 1.5;
        if (up && !e.big) e.frozen = clock + 0.45;
      }),
    ),
);
defineMove(
  'rock',
  'Rock Tomb',
  'ROCK',
  'coal',
  1.96,
  'Pedras caem no caminho de três inimigos.',
  'stone|Stone Edge|Agulhas de pedra cobrem os flancos.',
  ({ mine, up, fire }) => {
    nearby(3).forEach((t) => mine(t, 43, 0.28, 1.4, 'root', (e) => (e.chill = clock + 1.2)));
    if (up) for (let i = 0; i < 12; i++) fire((i * TAU) / 12, 1.04, 262, 3);
  },
);
defineMove(
  'swift',
  'Swift',
  'NORMAL',
  'star',
  1.24,
  'Estrelas perseguem alvos diferentes.',
  'silk|Tri Attack|As estrelas aplicam efeitos de fogo, gelo e choque.',
  ({ fire, up, rank }) => {
    nearby(3 + Math.floor(rank / 2)).forEach((e, i) => {
      let b = fire(
        angle(p, e),
        1,
        285,
        1,
        7,
        up
          ? (t) => {
              if (i % 3 === 0) inflict(t, 1, true);
              else if (i % 3 === 1) t.chill = clock + 2;
              else if (!t.big) t.frozen = clock + 0.47;
            }
          : null,
      );
      b.target = e;
      if (up) b.k = [1, 2, 6][i % 3];
    });
  },
);
defineMove(
  'quick',
  'Quick Attack',
  'NORMAL',
  'beam',
  1.14,
  'Um vulto dispara em linha reta e corta vários alvos.',
  'silk|Extreme Speed|O vulto volta pelo lado oposto.',
  ({ line, a, up }) => {
    line(a, 218, 9, 1.44);
    if (up) line(a + Math.PI, 280, 12, 1.55);
  },
);
defineMove(
  'crunch',
  'Crunch',
  'DARK',
  'coal',
  1.11,
  'Morde o inimigo mais próximo e o retém.',
  'glasses|Jaw Lock|Morde três alvos e prende por mais tempo.',
  ({ up, hit }) => {
    for (let e of nearby(up ? 3 : 1, p, 186)) {
      hit(e, 2);
      if (!e.big) e.frozen = clock + (up ? 0.79 : 0.33);
      for (let s of [-1, 1]) effect('cut', e, 5, 22, 0.27, s * 1.57, 9);
    }
  },
);
defineMove(
  'blade',
  'Leaf Blade',
  'GRASS',
  'leaf',
  0.79,
  'Lâmina de folhas corta um arco à frente.',
  'wideLens|Trailblaze|Deixa um rastro de folhas cortantes.',
  ({ cut, up, circle, a }) => {
    cut(a, 146, 1.59, 1.55);
    if (up) multiple(4, 0.14, () => circle(p, 58, 0.51, 'root'));
  },
);
defineMove(
  'kick',
  'Double Kick',
  'FIGHTING',
  'star',
  0.95,
  'Dois chutes rápidos. O segundo empurra o alvo.',
  '',
  ({ cut }) =>
    multiple(2, 0.16, (i) => {
      let t = nearest(p);
      if (t)
        cut(angle(p, t), 127, 1.03, i ? 1.13 : 0.87, (e) => {
          if (i && !e.big) {
            const a = angle(p, e);
            e.x += 24 * Math.cos(a);
            e.y += 24 * Math.sin(a);
          }
        });
    }),
);
defineMove(
  'mach',
  'Mach Punch',
  'FIGHTING',
  'beam',
  0.62,
  'Soco veloz rompe a primeira fileira.',
  'belt|Superpower|O impacto cria uma onda de choque.',
  ({ line, circle, a, up }) => {
    line(a, 166, 19, 1.37);
    if (up) circle(p, 115, 0.77);
  },
);
defineMove(
  'focus',
  'Focus Punch',
  'FIGHTING',
  'star',
  2.08,
  'Acumula força e desfere um soco pesado.',
  'belt|Sky Uppercut|O impacto atordoa e acerta duas vezes.',
  ({ cut, a, up }) => {
    effect('mark', p, 1, 20, 0.39);
    later(0.39, () =>
      multiple(up ? 2 : 1, 0.15, () =>
        cut(a, 154, 1.35, 2.92, (e) => {
          if (up && !e.big) e.frozen = clock + 0.7;
        }),
      ),
    );
  },
);
defineMove(
  'mud',
  'Mud Shot',
  'GROUND',
  'coal',
  0.91,
  'Lança lama que explode e atrasa o grupo.',
  '',
  ({ fire, circle, a }) => {
    fire(a, 1.04, 260, 1, 8, (e) => circle(e, 54, 0.68, 'ring', (t) => (t.chill = clock + 1.67)));
  },
);
defineMove(
  'quake',
  'Earthquake',
  'GROUND',
  'ring',
  2.26,
  'Abala o solo e atinge todos ao redor.',
  'sand|Fissure|Uma fissura rasga o chão em linha reta.',
  ({ a, circle, up, mine }) => {
    circle(p, 148, 1.62);
    if (up)
      for (let i = 1; i <= 7; i++)
        mine({ x: p.x + i * 41 * Math.cos(a), y: p.y + i * 41 * Math.sin(a) }, 36, 0.08 * i, 1.25, 'root');
  },
);
defineMove(
  'stones',
  'Stealth Rock',
  'ROCK',
  'gem',
  2.4,
  'Espalha pedras que explodem com atraso.',
  'stone|Stone Axe|Acrescenta duas armadilhas e um golpe de machado.',
  ({ a, mine, up, cut }) => {
    if (up) cut(a, 138, 1.25, 1.5);
    nearby(up ? 5 : 3).forEach((t, i) =>
      mine({ x: t.x + (p.x - t.x) * 0.22, y: t.y + (p.y - t.y) * 0.22 }, 53, 0.45 + i * 0.04, 1.71),
    );
  },
);
