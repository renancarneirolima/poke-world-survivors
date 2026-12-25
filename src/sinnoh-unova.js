family('Turtwig', 'hammer basic vine blade solar quake', 'gyro drum', 'stones pins');
family('Chimchar', 'mach basic trail song orbit focus', 'turn ball', 'stones bolt');
family('Piplup', 'drill basic brine ice orbit cannon', 'shell cold', 'gyro shuriken');
family('Snivy', 'tornado vine basic swift blade solar', 'drum venom', 'dragon tail');
family('Tepig', 'charge basic sludge song mach quake', 'orbit ball', 'focus self');
family('Oshawott', 'shell basic shuriken swift orbit cold', 'brine pins', 'sucker blade');
sharedGear('metro', 'Metronome', 1, 'gem');
sharedGear('vest', 'Assault Vest', 5, 'coal');
defineMove(
  'hammer',
  'Wood Hammer',
  'GRASS',
  'seed',
  2.6,
  'Um tronco cai sobre a horda e empurra os inimigos.',
  '',
  ({ mine, circle, target }) => {
    mine(target, 89, 0.26, 1, 'root', (e) => {
      if (!e.big) {
        let d = angle(p, e);
        e.x += Math.cos(d) * 20;
        e.y += Math.sin(d) * 20;
      }
    });
  },
);
defineMove(
  'song',
  'Torch Song',
  'FIRE',
  'flame',
  2,
  'Lança notas de fogo em todas as direções. Cada uso dá +8% de dano até +40%. Sofrer dano encerra a sequência.',
  'metro|Burning Jealousy|Cada onda incendeia alvos e lança uma chama.',
  ({ up, circle, fire, a, amount, echo }) => {
    const power = 1 + 0.08 * (p.songStreak || 0);
    for (let i = 0; i < amount; i++) fire(a + (TAU * i) / amount, power, 275, 3).len = 1.4;
    if (!echo) p.songStreak = Math.min((p.songStreak || 0) + 1, 5);
    if (up) circle(p, 105);
  },
);
defineMove(
  'turn',
  'U-turn',
  'BUG',
  'wing',
  2.6,
  'Uma lâmina curva retorna para acertar de novo.',
  'speed|First Impression|Duas lâminas causam dano extra contra inimigos ilesos.',
  ({ fire, up, a, hit, amount }) => {
    for (let j = 0; j < amount; j++) {
      const b = fire(shotAngle(a, j, amount, 0.3), 1, 326, 7, 8, (e) => {
        if (up && e.hp > e.max * 0.65) hit(e, 0.75);
      });
      b.returnAt = 0.55;
    }
  },
);
defineMove(
  'drill',
  'Drill Peck',
  'FLYING',
  'beam',
  1.6,
  'Perfura uma fileira com bicadas sucessivas.',
  '',
  ({ fire, amount, a }) => {
    multiple(amount, 0.08, (i) => {
      const b = fire(shotAngle(a, i, amount, 0.25), 1, 325, 30, 8, (e, b) => {
        b.vx *= 0.33;
        b.vy *= 0.33;
        later(0.1, () => {
          b.hit.delete(e.uid);
          b.vx /= 0.33;
          b.vy /= 0.33;
        });
      });
      b.len = 1.2;
    });
  },
);
defineMove(
  'tornado',
  'Leaf Tornado',
  'GRASS',
  'leaf',
  3.2,
  'Um redemoinho avança e puxa os adversários para o centro.',
  '',
  ({ circle, a, duration, amount, stats, fire }) => {
    for (let i = 0; i < amount; i++) {
      const o = { x: p.x, y: p.y };
      let dir = shotAngle(a, i, amount, 0.3);
      multiple(Math.ceil(duration / 0.2), 0.2, (j) => {
        if (hasPath('tornado', 'halo')) {
          const theta = dir + 3.6 * j * 0.2;
          o.x = p.x + 38 * unitScale * Math.cos(theta);
          o.y = p.y + 38 * unitScale * Math.sin(theta);
        } else {
          const foe = hasPath('tornado', 'guide') && nearest(o);
          if (foe) dir = angle(o, foe);
          o.x += stats.speed * shotScale * 0.2 * Math.cos(dir);
          o.y += stats.speed * shotScale * 0.2 * Math.sin(dir);
        }
        circle(o, 49, 1, 'root', (e) => {
          if (!e.big) {
            e.x += (o.x - e.x) * 0.22;
            e.y += (o.y - e.y) * 0.22;
          }
        });
      });
      later(duration, () => {
        for (let j = 0; j < 6; j++) fire(dir + (j * TAU) / 6, 1, 210, 2, 5, null, o);
      });
    }
  },
);
defineMove(
  'charge',
  'Flame Charge',
  'FIRE',
  'flame',
  3.4,
  'Uma labareda avança, queima inimigos e acelera seus passos.',
  '',
  ({ line, a, circle }) => {
    line(a, fixedReach.charge, 24, 1, (e) => inflict(e, 1, true));
    circle(p, 69, 0.84);
    if (!(p.hasteUntil > clock)) {
      p.pace += 24;
      p.hasteUntil = clock + 0.76;
      later(0.76, () => (p.pace -= 24));
    }
  },
);
defineMove(
  'self',
  'Self-Destruct',
  'NORMAL',
  'orb',
  10,
  'Libera uma explosão e apaga disparos hostis ao redor.',
  'vest|Explosion|O choque se expande em uma segunda explosão.',
  ({ circle, up }) => {
    multiple(up ? 2 : 1, 0.31, (i) => {
      circle(p, meleeReach.self + i * 49);
      shots = shots.filter((b) => !b.bad || dist(b, p) > 164);
    });
  },
);
defineMove(
  'sucker',
  'Sucker Punch',
  'DARK',
  'star',
  0.6,
  'Intercepta o inimigo mais próximo, com bônus se ele estiver atacando.',
  'glasses|Kowtow Cleave|Atinge uma fileira além do primeiro alvo.',
  ({ line, up, hit, target, a }) => {
    effect('cut', target, 5, 25, 0.22, a, 12);
    hit(target, target.cast ? 2 : 1);
    if (up) line(a, 270, 19);
  },
);
