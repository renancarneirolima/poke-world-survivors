family('Chespin', 'needles vine pins spikes mach drum', 'gyro basic', 'blade stones', 21, -3, 4);
family('Fennekin', 'psybeam basic orbit psyshock wisp future', 'trail song', 'voice shackle', -4, 8, 10);
family('Froakie', 'shuriken basic quick shell brine future', 'turn sludge', 'spikes shackle', -4, 16, 6);
family('Rowlet', 'shackle basic gust blade roost hex', 'pins drum', 'solar sucker', 8, 4, 8);
family('Litten', 'lariat basic orbit song wisp focus', 'turn sucker', 'trail ball', 6, 9, 7);
family('Popplio', 'aria basic voice echoed orbit psyshock', 'ice shell', 'cold song', 14, 1, 3);
sharedGear('spoon', 'Twisted Spoon', 3, 'wing');
sharedGear('spell', 'Spell Tag', 3, 'star');
defineMove(
  'needles',
  'Needle Arm',
  'GRASS',
  'seed',
  1.49,
  'Lança espinhos em círculo. A carapaça revida ao sofrer dano.',
  '',
  ({ rank, fire, a }) => {
    let n = 9 + rank;
    for (let i = 0; i < n; i++) fire(a + (TAU * i) / n, 1.16, 222, 3);
    p.thornsUntil = clock + 1.3;
    p.retaliate = () => {
      for (let i = 0; i < 8; i++) fire((Math.PI * i) / 4, 0.9, 295, 2);
    };
  },
);
defineMove(
  'psybeam',
  'Psybeam',
  'PSYCHIC',
  'beam',
  1.16,
  'Um feixe psíquico varre um arco na direção do alvo.',
  '',
  ({ a, line }) => {
    multiple(5, 0.078, (i) => line(a + (i - 2) * 0.156, 271, 13, 0.89, (e) => (e.chill = clock + 0.75)));
  },
);
defineMove(
  'psyshock',
  'Psyshock',
  'PSYCHIC',
  'orb',
  1.7,
  'Acerta vários pontos ao redor do alvo em sequência.',
  'spoon|Extrasensory|As ondas puxam o grupo e o paralisam.',
  ({ mine, up }) => {
    nearby(up ? 5 : 3).forEach((t, i) =>
      mine(t, 42, 0.12 + i * 0.08, 1.28, 'ring', (e) => {
        if (up && !e.big) {
          e.x += (t.x - e.x) * 0.36;
          e.y += (t.y - e.y) * 0.36;
          e.frozen = clock + 0.5;
        }
      }),
    );
  },
);
defineMove(
  'future',
  'Future Sight',
  'PSYCHIC',
  'star',
  2.15,
  'Prevê a posição do inimigo e marca a explosão no chão.',
  'spoon|Hyperspace Hole|Três portais detonam após a previsão.',
  ({ mine, up }) => {
    for (let t of nearby(up ? 3 : 1)) {
      let a = angle(t, p),
        d = Math.min(dist(p, t), t.s * 0.68);
      mine({ x: t.x + d * Math.cos(a), y: t.y + d * Math.sin(a) }, 81, 0.68, 2.42);
    }
  },
);
defineMove(
  'shackle',
  'Spirit Shackle',
  'GHOST',
  'beam',
  0.87,
  'Flechas prendem à sombra os alvos comuns.',
  'spell|Phantom Force|Uma sombra detona no final de cada flecha.',
  ({ fire, circle, a, up, rank }) => {
    for (let i = 0; i < 1 + Math.floor(rank / 3); i++)
      fire(a + Math.sin(i * 3.94) * 0.29, 1.48, 367, 2, 6, (e) => {
        if (!e.big) e.frozen = clock + 0.72;
        if (up) circle(e, 47, 0.67);
      });
  },
);
defineMove(
  'hex',
  'Hex',
  'GHOST',
  'flame',
  1.34,
  'Uma maldição causa dano extra contra alvos com efeitos negativos.',
  'spell|Infernal Parade|Incendeia uma sequência de alvos amaldiçoados.',
  ({ hit, up }) => {
    for (let t of nearby(up ? 6 : 3)) {
      effect('mark', t, 3, 19, 0.4);
      hit(t, t.ailment || t.chill > clock || t.frozen > clock ? 2.2 : 1.04);
      if (up) inflict(t, 1, true);
    }
  },
);
defineMove(
  'lariat',
  'Darkest Lariat',
  'DARK',
  'ring',
  1.41,
  'Braços de sombra giram e cortam os inimigos dos dois lados.',
  '',
  ({ cut, a }) => {
    multiple(6, 0.12, (i) => {
      for (let r of [0, Math.PI]) cut(a + i * 0.87 + r, 131, 1.05, 0.79);
    });
  },
);
defineMove(
  'aria',
  'Sparkling Aria',
  'WATER',
  'orb',
  1.62,
  'Bolhas estouram ao atingir a horda e restauram um pouco de vida.',
  '',
  ({ fire, a, circle, rank, echo }) => {
    let restored = false;
    for (let i = 0; i < 5 + Math.floor(rank / 2); i++)
      fire(a + (i - 2) * 0.56, 0.95, 166, 1, 10, (t) => {
        circle(t, 44, 0.72);
        if (!restored && !echo) {
          restored = true;
          heal(1);
        }
      });
  },
);
defineMove(
  'echoed',
  'Echoed Voice',
  'NORMAL',
  'ring',
  1.68,
  'A cada eco a onda alcança alvos mais distantes.',
  '',
  ({ circle, rank }) => multiple(3, 0.2, (i) => circle(p, 66 + i * 51 + rank * 2, 0.71)),
);
