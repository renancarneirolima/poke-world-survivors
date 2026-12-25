family('Chespin', 'needles vine pins spikes mach drum', 'gyro basic', 'blade stones');
family('Fennekin', 'psybeam basic orbit psyshock wisp future', 'trail song', 'voice shackle');
family('Froakie', 'shuriken basic quick shell brine future', 'turn sludge', 'spikes shackle');
family('Rowlet', 'shackle basic gust blade roost hex', 'pins drum', 'solar sucker');
family('Litten', 'lariat basic orbit song wisp focus', 'turn sucker', 'trail ball');
family('Popplio', 'aria basic voice echoed orbit psyshock', 'ice shell', 'cold song');
sharedGear('spoon', 'Twisted Spoon', 3, 'wing');
sharedGear('spell', 'Spell Tag', 3, 'star');
defineMove(
  'needles',
  'Needle Arm',
  'GRASS',
  'seed',
  4.5,
  'Cada espinho atinge até dois inimigos. A carapaça protege contra ataques e revida o contato.',
  '',
  ({ amount, fire, hit, stats }) => {
    for (let i = 0; i < amount; i++) {
      const dir = clock * 1.3 + (TAU * i) / amount;
      const needle = fire(dir, 0.8, 220 * shotScale, 2, 3 * shotScale, (e) => knockBack(e, dir, 40));
      needle.len = 0.4;
    }
    p.thornsUntil = clock + Math.min(stats.duration, stats.cooldown * 0.6);
    p.retaliate = (attacker) => {
      if (!attacker || attacker.hp <= 0) return;
      hit(attacker, 1.6);
      knockBack(attacker, angle(p, attacker), stats.knockback);
    };
  },
);
defineMove(
  'psybeam',
  'Psybeam',
  'PSYCHIC',
  'beam',
  1.7,
  'Um feixe psíquico varre um arco na direção do alvo.',
  '',
  ({ a, line, amount }) => multiple(amount, 0.078, (i) => line(shotAngle(a, i, amount, 0.156), 271, 13)),
);
defineMove(
  'psyshock',
  'Psyshock',
  'PSYCHIC',
  'orb',
  2.2,
  'Acerta vários pontos ao redor do alvo em sequência.',
  'spoon|Extrasensory|As ondas puxam o grupo e o paralisam.',
  ({ mine, up, amount }) =>
    nearby(amount).forEach((t, i) =>
      mine(t, 42, 0.12 + i * 0.08, 1, 'ring', (e) => {
        if (up && !e.big) {
          e.x += (t.x - e.x) * 0.36;
          e.y += (t.y - e.y) * 0.36;
          e.frozen = clock + 0.5;
        }
      }),
    ),
);
defineMove(
  'future',
  'Future Sight',
  'PSYCHIC',
  'star',
  5,
  'Prevê a posição do inimigo e marca a explosão no chão.',
  'spoon|Hyperspace Hole|Três portais detonam após a previsão.',
  ({ mine, amount }) => {
    for (let t of nearby(amount)) {
      const a = angle(t, p),
        d = Math.min(dist(p, t), (t.s || 0) * 0.68);
      mine({ x: t.x + d * Math.cos(a), y: t.y + d * Math.sin(a) }, 81, 0.68);
    }
  },
);
defineMove(
  'shackle',
  'Spirit Shackle',
  'GHOST',
  'beam',
  1.4,
  'Flechas prendem à sombra os alvos comuns.',
  'spell|Phantom Force|Uma sombra detona no final de cada flecha.',
  ({ fire, circle, a, up, amount }) => {
    for (let i = 0; i < amount; i++)
      fire(shotAngle(a, i, amount, 0.23), 1, 367, 2, 6, (e) => {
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
  1.5,
  'Uma maldição causa dano extra contra alvos com efeitos negativos.',
  'spell|Infernal Parade|Incendeia uma sequência de alvos amaldiçoados.',
  ({ hit, up, amount }) => {
    for (let t of nearby(amount)) {
      effect('mark', t, 3, 19, 0.4);
      hit(t, t.ailment || t.chill > clock || t.frozen > clock ? 2 : 1);
      if (up) inflict(t, 1, true);
    }
  },
);
defineMove(
  'lariat',
  'Darkest Lariat',
  'DARK',
  'ring',
  3.4,
  'Braços de sombra giram e cortam os inimigos dos dois lados.',
  '',
  ({ cut, a, duration, amount }) => {
    multiple(Math.ceil(duration / 0.2), 0.2, (i) => {
      for (let j = 0; j < amount; j++) cut(a + i * 0.87 + (j * TAU) / amount, meleeReach.lariat, 1.05);
    });
  },
);
defineMove(
  'aria',
  'Sparkling Aria',
  'WATER',
  'orb',
  2.2,
  'Bolhas estouram ao atingir a horda e restauram um pouco de vida.',
  '',
  ({ fire, a, circle, amount, duration, echo }) => {
    multiple(amount, 0.07, (i) => {
      const b = fire(a + (i * TAU) / amount, 1, 166, 1, 10);
      b.len = duration;
      let popped = false;
      const pop = () => {
        if (popped) return;
        popped = true;
        circle(b, 44);
        if (dist(b, p) <= 50 * shotScale && !echo) heal(p.max * 0.02);
      };
      b.impact = pop;
      later(duration, pop);
    });
  },
);
defineMove(
  'echoed',
  'Echoed Voice',
  'NORMAL',
  'ring',
  1.5,
  'A cada eco a onda alcança alvos mais distantes.',
  '',
  ({ circle, rank, amount }) => multiple(amount, 0.2, (i) => circle(p, 66 + i * 51 + rank * 2)),
);
