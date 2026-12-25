// Os nomes curtos identificam ataques na lógica. Os nomes visíveis estão nas definições.
family('Bulbasaur', 'leech vine basic sludge solar drum', 'venom spikes', 'pins gyro');
family('Charmander', 'basic orbit dragon ball trail wisp', 'tail solar', 'gust roost');
family('Squirtle', 'spin basic shell ice orbit cannon', 'brine cold', 'gyro shuriken');
sharedGear('magnet', 'Magnet', 6, 'star');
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
  2.2,
  'Espalha sementes que drenam vida por 4 segundos e germinam em outros alvos.',
  '',
  ({ mine, amount }) => {
    const targets = nearby(amount, p, 200 * shotScale);
    for (const t of targets) {
      const lead = Math.min((t.s || 0) * 0.38, dist(p, t) * 0.4),
        dir = angle(t, p);
      mine({ x: t.x + lead * Math.cos(dir), y: t.y + lead * Math.sin(dir) }, 32, 0.38, 1, 'root', (e) =>
        seedFoe(e, true),
      );
    }
  },
);
defineMove(
  'vine',
  'Vine Whip',
  'GRASS',
  'leaf',
  1.3,
  'Golpeia em leque e puxa as presas.',
  'item|Power Whip|Duas chicotadas longas atingem os dois lados.',
  ({ cut, a, amount }) => {
    multiple(amount, 0.1, (i) =>
      cut(a + Math.PI * (i % 2), meleeReach.vine, 0.72, 1, (e) => {
        if (!e.big) {
          const dir = angle(e, p);
          e.x += Math.cos(dir) * 16;
          e.y += Math.sin(dir) * 16;
        }
      }),
    );
  },
);
defineMove(
  'sludge',
  'Sludge Bomb',
  'POISON',
  'orb',
  3.6,
  'Lança uma bomba tóxica na direção do grupo.',
  'barb|Gunk Shot|Espalha três explosões venenosas.',
  ({ mine, amount, duration }) => {
    for (const t of nearby(amount)) {
      const o = { x: t.x, y: t.y };
      multiple(Math.ceil(duration / 0.5), 0.5, () => mine(o, 49, 0.28, 1));
    }
  },
);
defineMove(
  'solar',
  'Solar Beam',
  'GRASS',
  'beam',
  4.2,
  'Carrega um raio solar que perfura uma fileira inteira.',
  'herb|Seed Flare|O raio carregado se abre em três direções.',
  ({ a, line, amount }) => {
    const wait = sky?.k === 1 ? 0 : 1;
    if (wait) effect('mark', p, 0, 21, wait);
    later(wait, () => multiple(amount, 0, (i) => line(shotAngle(a, i, amount, 0.24), 415, 17)));
  },
);
defineMove(
  'drum',
  'Drum Beating',
  'GRASS',
  'ring',
  1.9,
  'Ondas de raízes desaceleram o grupo. A terceira batida é maior e 60% mais forte.',
  'left|Giga Drain|Uma terceira onda drena vida.',
  ({ circle, amount, up, echo }) => {
    if (!echo) p.drumBeat = ((p.drumBeat || 0) + 1) % 3;
    const strong = !up && p.drumBeat === 0;
    multiple(amount, 0.25, () => {
      let caught = false;
      circle(p, meleeReach.drum * (strong ? 1.35 : 1), strong ? 1.6 : 1, 'root', () => {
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
  1.2,
  'Dispara toxinas que causam mais dano em inimigos envenenados.',
  'toxin|Sludge Wave|Uma onda de veneno atinge todos os lados.',
  ({ up, fire, hit, amount, a }) => {
    for (let i = 0; i < amount; i++)
      fire(up ? (TAU * i) / amount : shotAngle(a, i, amount, 0.2), 1, 276, 3, 6, (e) => {
        if (e.poison?.until > clock) hit(e, 0.6);
      });
  },
);
defineMove(
  'spikes',
  'Toxic Spikes',
  'POISON',
  'star',
  1.4,
  'Espalha espinhos tóxicos à sua volta.',
  'barb|Barb Barrage|Cria espinhos também sob três alvos.',
  ({ mine, amount }) => {
    for (let i = 0; i < amount; i++) {
      const a = clock + (i * TAU) / amount;
      mine({ x: p.x + 38 * Math.cos(a), y: p.y + 38 * Math.sin(a) }, 64, 0.35, 1, 'root');
    }
  },
);
defineMove(
  'pins',
  'Pin Missile',
  'BUG',
  'beam',
  1.2,
  'Atira uma série de agulhas perfurantes.',
  'powder|Megahorn|Uma investida de energia abre caminho pela horda.',
  ({ fire, line, amount, up, a }) => {
    multiple(amount, 0.07, (i) => fire(a + 0.08 * Math.sin(i * 2), 1, 382, 2, 4));
    if (up) line(a, 306, 23);
  },
);
defineMove(
  'gyro',
  'Gyro Ball',
  'STEEL',
  'ring',
  0.25,
  'Engrenagens giram à sua volta e causam mais dano se você ficar parado.',
  'coat|Gear Grind|Duas engrenagens cruzam o caminho de volta.',
  ({ a, fire, up, amount, stats, hit }) => {
    if (up) {
      multiple(amount, 0, (i) => {
        fire(shotAngle(a, i, amount, 0.48), 1, 320, 30, 13).returnAt = 0.67;
      });
      return;
    }
    const power = clamp(1 + 2.5 * (1 - (p.moving ? walkSpeed() : 0) / (baseWalk * unitScale)), 0.7, 2.2);
    for (let i = 0; i < amount; i++) {
      const dir = clock * stats.speed + (i * TAU) / amount;
      const o = { x: p.x + 71 * stats.area * Math.cos(dir), y: p.y + 71 * stats.area * Math.sin(dir) };
      effect('ring', o, 5, 19 * stats.area, 0.27);
      hitProps(o.x, o.y, 19 * stats.area);
      for (const t of nearby(Infinity, o, 19 * stats.area))
        if (!(t.gearHit > clock)) {
          hit(t, power);
          t.gearHit = clock + 0.45;
        }
    }
  },
);
defineMove(
  'tail',
  'Dragon Tail',
  'DRAGON',
  'wing',
  1.8,
  'Varre um arco amplo e afasta o grupo.',
  'fang|Breaking Swipe|Enfraquece os inimigos por 3 s (−30% no contato e nos tiros). A segunda varrida atordoa.',
  ({ cut, a, up, amount }) =>
    multiple(up ? Math.max(2, amount) : amount, 0.23, (i) =>
      cut(a, meleeReach.tail, 1.93, 1, (e) => {
        if (!e.big) {
          const d = angle(p, e);
          e.x += Math.cos(d) * 28;
          e.y += Math.sin(d) * 28;
          if (i) immobilize(e, 0.47);
        }
      }),
    ),
);
defineMove(
  'gust',
  'Gust',
  'FLYING',
  'wing',
  3,
  'Cria um vendaval no alvo mais próximo.',
  'feather|Hurricane|Três ciclones seguem o grupo de inimigos.',
  ({ mine, amount }) =>
    multiple(amount, 0.22, () => {
      let e = nearest(p);
      if (e) mine(e, 72, 0.13, 1, 'ring', (t) => (t.chill = clock + 0.91));
    }),
);
defineMove(
  'roost',
  'Roost',
  'FLYING',
  'heart',
  0.25,
  'Fique parado para recuperar vida. Uma rajada de vento protege o pouso.',
  'left|Oblivion Wing|Drena também os inimigos atingidos por um raio.',
  ({ rank, line, up, a, echo, stats, circle }) => {
    if (up) {
      line(a, 315, 15, 1, () => heal(1));
      return;
    }
    const time = clock - (p.standingSince ?? clock),
      quick = hasPath('roost', 'quickRest'),
      deep = hasPath('roost', 'deepRest');
    const wait = (rank < 4 ? 1 : rank < 7 ? 0.8 : 0.6) * (quick ? 0.5 : 1) * (deep ? 1.4 : 1);
    if (time < wait) return;
    if (time - wait < stats.cooldown) circle(p, 84);
    const rate = [0.02, 0.02, 0.025, 0.025, 0.025, 0.03, 0.03, 0.035][rank - 1];
    heal(p.max * rate * stats.cooldown * (quick ? 0.7 : 1) * (deep ? 1.6 : 1) * (echo ? 0.5 : 1));
  },
);
defineMove(
  'spin',
  'Rapid Spin',
  'NORMAL',
  'ring',
  4,
  'Gira a carapaça, repele ataques e reduz o dano recebido.',
  '',
  ({ circle, duration }) => {
    p.guardUntil = clock + duration;
    multiple(Math.ceil(duration / 0.25), 0.25, () => {
      circle(p, meleeReach.spin, 1, 'ring', (e) => {
        if (!e.big) {
          let dir = angle(p, e);
          e.x += Math.cos(dir) * 21;
          e.y += Math.sin(dir) * 21;
        }
      });
      shots = shots.filter((b) => !b.bad || dist(b, p) > 45);
    });
  },
);
defineMove(
  'shell',
  'Razor Shell',
  'WATER',
  'wing',
  1.2,
  'Corta à frente. Pode marcar o alvo por 4 s para receber +15% de dano por marca (até 3).',
  'crown|Liquidation|O corte solta uma onda perfurante que pode marcar o alvo (+15% por marca por 4 s, até 3).',
  ({ cut, line, a, up, amount }) => {
    multiple(amount, 0.14, (i) => cut(a + (i % 2) * Math.PI, meleeReach.shell, 1.35));
    if (up) line(a, fixedReach.liquidation, 23);
  },
);
defineMove(
  'cannon',
  'Flash Cannon',
  'STEEL',
  'beam',
  2.2,
  'Dispara luz concentrada em linha reta.',
  'coat|Steel Beam|O feixe pulsa três vezes na mesma direção.',
  ({ line, up, a, amount }) => multiple(up ? Math.max(3, amount) : amount, 0.11, (i) => line(a, 369, 12)),
);
defineMove(
  'brine',
  'Brine',
  'WATER',
  'drop',
  1.5,
  'A salmoura cai sobre os mais feridos. Causa dano dobrado em quem tiver menos da metade da vida.',
  'dice|Water Spout|Lança colunas de água sob os alvos.',
  ({ up, mine, amount }) => {
    const bonus = (e) => (e.hp < e.max / 2 ? 2 : 1);
    if (up) {
      for (const t of nearby(amount)) mine(t, 39, 0.17, bonus(t));
      return;
    }
    en.filter((e) => e.hp > 0 && inFieldView(e, 0) && dist(p, e) <= 220 * shotScale)
      .sort((l, r) => l.hp / l.max - r.hp / r.max || dist(p, l) - dist(p, r) || l.uid - r.uid)
      .slice(0, amount)
      .forEach((t, i) => mine(t, 15 * shotScale, 0.28 + i * 0.08, bonus));
  },
);
defineMove(
  'cold',
  'Sheer Cold',
  'ICE',
  'star',
  3.5,
  'Congela os alvos na área. O primeiro golpe quebra o gelo e causa 1,5× o dano.',
  'frost|Glacial Lance|Estilhaços atravessam os alvos congelados.',
  ({ target, mine, up, a, line }) => {
    mine(target, 85, 0.37, 1, 'ring', (e) => {
      freezeFoe(e, 1.1);
    });
    if (up) later(0.49, () => line(a, 380, 21));
  },
);
defineMove(
  'shuriken',
  'Water Shuriken',
  'WATER',
  'star',
  0.9,
  'Arremessa estrelas de água em rajadas rápidas.',
  'speed|Aqua Cutter|As estrelas abrem um leque de cortes de água.',
  ({ fire, amount, up, a }) => {
    const targets = nearby(amount);
    multiple(amount, 0.05, (i) => {
      const b = fire(shotAngle(a, i, amount, 0.5), 1, 390, up ? 6 : 2, up ? 9 : 6);
      b.target = targets[i];
      b.len = 1.6;
    });
  },
);
