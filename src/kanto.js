// Os nomes curtos identificam ataques na lógica. Os nomes visíveis estão nas definições.
family('Bulbasaur', 'leech vine basic sludge solar drum', 'venom spikes', 'pins gyro', 12, 0, 3);
family('Charmander', 'basic orbit dragon ball trail wisp', 'tail solar', 'gust roost', -10, 0, 0);
family('Squirtle', 'spin basic shell ice orbit cannon', 'brine cold', 'gyro shuriken', 18, -3, 0);
sharedGear('barb', 'Poison Barb', 4, 'seed');
sharedGear('powder', 'Silver Powder', 0, 'star');
sharedGear('coat', 'Metal Coat', 5, 'ring');
sharedGear('fang', 'Dragon Fang', 3, 'beam');
sharedGear('feather', 'Sharp Beak', 5, 'wing');
sharedGear('left', 'Leftovers', 0, 'heart');
sharedGear('herb', 'Power Herb', 0, 'leaf');
sharedGear('toxin', 'Toxic Orb', 4, 'orb');
sharedGear('crown', 'King’s Rock', 6, 'star');
sharedGear('dice', 'Loaded Dice', 2, 'gem');
sharedGear('frost', 'Never-Melt Ice', 2, 'star');
defineMove(
  'leech',
  'Leech Seed',
  'GRASS',
  'seed',
  0.98,
  'Planta sementes em dois inimigos. Drena vida e espalha brotos.',
  '',
  ({ fire, rank }) => {
    for (let foe of nearby(2 + Math.floor(rank / 4)))
      fire(angle(p, foe), 0.86, 316, 1, 7, (e) => seedFoe(e, true)).target = foe;
  },
);
defineMove(
  'vine',
  'Vine Whip',
  'GRASS',
  'leaf',
  1.1,
  'Golpeia em leque e puxa as presas.',
  'item|Power Whip|Duas chicotadas longas atingem os dois lados.',
  ({ cut, a, up }) => {
    const pull = (e) => {
      if (!e.big) {
        let d = angle(e, p);
        e.x += Math.cos(d) * 16;
        e.y += Math.sin(d) * 16;
      }
    };
    cut(a, 141, 1, 1.35, pull);
    if (up) cut(a + Math.PI, 146, 1.6, 1.35, pull);
  },
);
defineMove(
  'sludge',
  'Sludge Bomb',
  'POISON',
  'orb',
  1.8,
  'Lança uma bomba tóxica na direção do grupo.',
  'barb|Gunk Shot|Espalha três explosões venenosas.',
  ({ mine, up }) => nearby(up ? 3 : 1).forEach((e) => mine(e, 61, 0.28, 1.4)),
);
defineMove(
  'solar',
  'Solar Beam',
  'GRASS',
  'beam',
  2.55,
  'Carrega um raio solar que perfura uma fileira inteira.',
  'herb|Seed Flare|O raio carregado se abre em três direções.',
  ({ a, line, up }) => {
    effect('mark', p, 0, 21, 0.3);
    later(0.3, () => {
      for (let d of up ? [0, 0.24, -0.24] : [0]) line(a + d, 415, 17, 2.6);
    });
  },
);
defineMove(
  'drum',
  'Drum Beating',
  'GRASS',
  'ring',
  1.44,
  'Duas ondas de raízes desaceleram quem se aproxima.',
  'left|Giga Drain|Uma terceira onda drena vida.',
  ({ circle, up, echo }) => {
    multiple(up ? 3 : 2, 0.19, (i) => {
      let caught = false;
      circle(p, 101 + i * 34, 0.89, 'root', (e) => {
        e.chill = clock + 1.35;
        caught = true;
      });
      if (caught && up && !echo) heal(1);
    });
  },
);
defineMove(
  'venom',
  'Venoshock',
  'POISON',
  'beam',
  1.53,
  'Dispara toxinas que causam mais dano em inimigos envenenados.',
  'toxin|Sludge Wave|Uma onda de veneno atinge todos os lados.',
  ({ up, fire, hit, rank }) => {
    let n = up ? 20 : 3 + Math.floor(rank / 3);
    for (let i = 0; i < n; i++)
      fire(up ? (TAU * i) / n : angle(p, nearest(p) || p) + (i - (n - 1) / 2) * 0.2, 1, 276, 3, 6, (e) => {
        if (e.ailment?.kind === 0) hit(e, 0.6);
      });
  },
);
defineMove(
  'spikes',
  'Toxic Spikes',
  'POISON',
  'star',
  1.42,
  'Espalha espinhos tóxicos à sua volta.',
  'barb|Barb Barrage|Cria espinhos também sob três alvos.',
  ({ circle, mine, up }) => {
    const o = { x: p.x, y: p.y };
    multiple(4, 0.45, () => circle(o, 78, 0.62, 'root'));
    if (up) nearby(3).forEach((t) => mine(t, 51, 0.19, 1.2, 'root'));
  },
);
defineMove(
  'pins',
  'Pin Missile',
  'BUG',
  'beam',
  1.3,
  'Atira uma série de agulhas perfurantes.',
  'powder|Megahorn|Uma investida de energia abre caminho pela horda.',
  ({ fire, line, rank, up, a }) => {
    multiple(4 + Math.floor(rank / 2), 0.07, (i) => fire(a + 0.08 * Math.sin(i * 2), 0.64, 382, 2, 4));
    if (up) line(a, 306, 23, 1.9);
  },
);
defineMove(
  'gyro',
  'Gyro Ball',
  'STEEL',
  'ring',
  1.9,
  'Uma esfera de aço atravessa inimigos e volta.',
  'coat|Gear Grind|Duas engrenagens cruzam o caminho de volta.',
  ({ a, fire, up }) => {
    for (let d of up ? [-0.24, 0.24] : [0]) {
      let b = fire(a + d, 1.47, 218, 30, 13);
      b.returnAt = 0.67;
    }
  },
);
defineMove(
  'tail',
  'Dragon Tail',
  'DRAGON',
  'wing',
  1.29,
  'Varre um arco amplo e afasta o grupo.',
  'fang|Breaking Swipe|Uma segunda varrida atordoa os inimigos.',
  ({ cut, a, up }) => {
    multiple(up ? 2 : 1, 0.23, (i) =>
      cut(a, 138, 1.93, 1.38, (e) => {
        if (!e.big) {
          let d = angle(p, e);
          e.x += Math.cos(d) * 28;
          e.y += Math.sin(d) * 28;
          if (i) e.frozen = clock + 0.47;
        }
      }),
    );
  },
);
defineMove(
  'gust',
  'Gust',
  'FLYING',
  'wing',
  1.5,
  'Cria um vendaval no alvo mais próximo.',
  'feather|Hurricane|Três ciclones seguem o grupo de inimigos.',
  ({ mine, up }) => {
    multiple(up ? 3 : 1, 0.22, () => {
      let e = nearest(p);
      if (e) mine(e, 72, 0.13, 1.3, 'ring', (t) => (t.chill = clock + 0.91));
    });
  },
);
defineMove(
  'roost',
  'Roost',
  'FLYING',
  'heart',
  7.4,
  'Recupera vida e protege você por um breve instante.',
  'left|Oblivion Wing|Drena também os inimigos atingidos por um raio.',
  ({ rank, line, up, a, echo }) => {
    heal(Math.ceil((5 + rank) * (echo ? 0.5 : 1)));
    p.inv = Math.max(p.inv, 0.41);
    effect('ring', p, 0, 43);
    if (up) line(a, 315, 15, 1.6, () => heal(1));
  },
);
defineMove(
  'spin',
  'Rapid Spin',
  'NORMAL',
  'ring',
  1.35,
  'Gira a carapaça, repele ataques e reduz o dano recebido.',
  '',
  ({ circle, rank }) => {
    p.guardUntil = clock + 0.69;
    multiple(3, 0.19, (i) => {
      circle(p, 84 + i * 21 + rank * 2, 0.8);
      shots = shots.filter((b) => !b.bad || dist(b, p) > 68);
    });
  },
);
defineMove(
  'shell',
  'Razor Shell',
  'WATER',
  'wing',
  0.85,
  'Corta os inimigos à frente com uma concha afiada.',
  'crown|Liquidation|O corte solta uma onda perfurante.',
  ({ cut, line, a, up }) => {
    cut(a, 134, 1.35, 1.65);
    if (up) line(a, 285, 23, 1.26);
  },
);
defineMove(
  'cannon',
  'Flash Cannon',
  'STEEL',
  'beam',
  1.68,
  'Dispara luz concentrada em linha reta.',
  'coat|Steel Beam|O feixe pulsa três vezes na mesma direção.',
  ({ line, up, a }) => multiple(up ? 3 : 1, 0.11, () => line(a, 369, 12, 1.88)),
);
defineMove(
  'brine',
  'Brine',
  'WATER',
  'drop',
  1.47,
  'Jatos de salmoura finalizam alvos com menos da metade da vida.',
  'dice|Water Spout|Lança colunas de água sob os alvos.',
  ({ fire, up, mine }) => {
    for (let t of nearby(up ? 5 : 3)) {
      let m = t.hp < t.max / 2 ? 2.1 : 1.07;
      if (up) mine(t, 39, 0.17, m);
      else fire(angle(p, t), m, 357, 2);
    }
  },
);
defineMove(
  'cold',
  'Sheer Cold',
  'ICE',
  'star',
  2.65,
  'Marca uma área e congela os inimigos comuns.',
  'frost|Glacial Lance|Estilhaços atravessam os alvos congelados.',
  ({ target, mine, up, a, line }) => {
    mine(target, 85, 0.37, 2, 'ring', (e) => {
      if (!e.big) e.frozen = clock + 1.1;
    });
    if (up) later(0.49, () => line(a, 380, 21, 2.3));
  },
);
defineMove(
  'shuriken',
  'Water Shuriken',
  'WATER',
  'star',
  0.81,
  'Arremessa estrelas de água em rajadas rápidas.',
  'speed|Aqua Cutter|As estrelas abrem um leque de cortes de água.',
  ({ fire, rank, up, a }) => {
    const n = 3 + Math.floor(rank / 3);
    multiple(n, 0.055, (i) =>
      fire(a + (up ? 0.16 : 0.069) * (i - (n - 1) / 2), 0.72, 390, up ? 6 : 2, up ? 9 : 6),
    );
  },
);
