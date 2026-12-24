family('Turtwig', 'hammer basic vine blade solar quake', 'gyro drum', 'stones pins', 22, -7, 7);
family('Chimchar', 'mach basic trail song orbit focus', 'turn ball', 'stones bolt', 0, 11, 6);
family('Piplup', 'drill basic brine ice orbit cannon', 'shell cold', 'gyro shuriken', 12, 1, 4);
family('Snivy', 'tornado vine basic swift blade solar', 'drum venom', 'dragon tail', -1, 13, 4);
family('Tepig', 'charge basic sludge song mach quake', 'orbit ball', 'focus self', 17, -3, 8);
family('Oshawott', 'shell basic shuriken swift orbit cold', 'brine pins', 'sucker blade', 7, 6, 6);
sharedGear('metro', 'Metronome', 1, 'gem');
sharedGear('vest', 'Assault Vest', 5, 'coal');
defineMove(
  'hammer',
  'Wood Hammer',
  'GRASS',
  'seed',
  1.64,
  'Um tronco cai sobre a horda e empurra os inimigos.',
  '',
  ({ mine, circle, target }) => {
    mine(target, 89, 0.26, 2.21, 'root', (e) => {
      if (!e.big) {
        let d = angle(p, e);
        e.x += Math.cos(d) * 20;
        e.y += Math.sin(d) * 20;
      }
    });
    circle(p, 61, 0.88);
  },
);
defineMove(
  'song',
  'Torch Song',
  'FIRE',
  'flame',
  1.25,
  'Ondas de fogo aumentam de potência em sequência.',
  'metro|Burning Jealousy|Cada onda incendeia alvos e lança uma chama.',
  ({ up, circle, fire, a }) => {
    multiple(3, 0.16, (i) => {
      circle(p, 76 + i * 44, 0.55 + 0.23 * i, 'ring', (e) => {
        if (up) inflict(e, 1, true);
      });
      if (up) fire(a + 0.21 * (i - 1), 1.05, 275, 3);
    });
  },
);
defineMove(
  'turn',
  'U-turn',
  'BUG',
  'wing',
  1.13,
  'Uma lâmina curva retorna para acertar de novo.',
  'speed|First Impression|Duas lâminas causam dano extra contra inimigos ilesos.',
  ({ fire, up, a, hit }) => {
    for (let d of up ? [-0.15, 0.15] : [0]) {
      const b = fire(a + d, 1.15, 326, 7, 8, (e) => {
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
  0.95,
  'Perfura uma fileira com bicadas sucessivas.',
  '',
  ({ fire, rank, a }) => {
    multiple(3 + Math.floor(rank / 4), 0.075, (i) => fire(a + Math.sin(i * 4) * 0.046, 0.76, 325, 3, 5));
  },
);
defineMove(
  'tornado',
  'Leaf Tornado',
  'GRASS',
  'leaf',
  1.68,
  'Um redemoinho avança e puxa os adversários para o centro.',
  '',
  ({ circle, a }) => {
    let o = { x: p.x, y: p.y };
    multiple(8, 0.14, (i) => {
      o.x += 24 * Math.cos(a);
      o.y += 24 * Math.sin(a);
      circle(o, 64, 0.58, 'root', (e) => {
        if (!e.big) {
          e.x += (o.x - e.x) * 0.22;
          e.y += (o.y - e.y) * 0.22;
        }
      });
    });
  },
);
defineMove(
  'charge',
  'Flame Charge',
  'FIRE',
  'flame',
  1.45,
  'Uma labareda avança, queima inimigos e acelera seus passos.',
  '',
  ({ line, a, circle }) => {
    line(a, 209, 24, 1.74, (e) => inflict(e, 1, true));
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
  4.25,
  'Libera uma explosão e apaga disparos hostis ao redor.',
  'vest|Explosion|O choque se expande em uma segunda explosão.',
  ({ circle, up }) => {
    multiple(up ? 2 : 1, 0.31, (i) => {
      circle(p, 151 + i * 49, 3.42);
      shots = shots.filter((b) => !b.bad || dist(b, p) > 164);
    });
  },
);
defineMove(
  'sucker',
  'Sucker Punch',
  'DARK',
  'star',
  1.08,
  'Intercepta o inimigo mais próximo, com bônus se ele estiver atacando.',
  'glasses|Kowtow Cleave|Atinge uma fileira além do primeiro alvo.',
  ({ line, up, hit, target, a }) => {
    effect('cut', target, 5, 25, 0.22, a, 12);
    hit(target, target.cast ? 2.72 : 1.48);
    if (up) line(a, 270, 19, 1.48);
  },
);
