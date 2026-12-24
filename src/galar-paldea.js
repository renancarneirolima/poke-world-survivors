family('Grookey', 'drum basic vine swift hammer quake', 'turn blade', 'mach solar', 11, 4, 6);
family('Scorbunny', 'ball basic quick kick turn electro', 'trail song', 'venom sludge', -3, 14, 7);
family('Sobble', 'sniper basic turn shuriken shackle electro', 'ice shell', 'gust cold', -6, 9, 11);
family('Sprigatito', 'flower basic blade swift sucker vine', 'turn drum', 'shackle gust', -1, 14, 7);
family('Fuecoco', 'song basic crunch orbit hex shackle', 'wisp ball', 'trail solar', 20, -5, 7);
family('Quaxly', 'step basic gust quick shuriken shell', 'mach roost', 'focus turn', 6, 10, 5);
sharedGear('scarf', 'Choice Scarf', 6, 'wing');
defineMove(
  'electro',
  'Electro Ball',
  'ELECTRIC',
  'orb',
  1.52,
  'Uma esfera elétrica salta para mais um inimigo.',
  'scarf|Electro Drift|A descarga encadeia até cinco alvos.',
  ({ up, fire, a, hit }) => {
    fire(a, 1.42, 278, 1, 10, (t) => {
      let from = t,
        visited = new Set([t]);
      for (let i = 0; i < (up ? 4 : 1); i++) {
        let next = nearby(8, from, 161).find((x) => !visited.has(x));
        if (!next) break;
        visited.add(next);
        links.push({ x: from.x, y: from.y, bx: next.x, by: next.y, t: clock });
        hit(next, 1.07);
        from = next;
      }
    });
  },
);
defineMove(
  'sniper',
  'Snipe Shot',
  'WATER',
  'beam',
  1.08,
  'Mira no inimigo mais resistente e atravessa os que estiverem na frente.',
  '',
  ({ line, rank, target }) => {
    let t = nearby(12).sort((a, b) => b.hp - a.hp)[0] || target;
    const a = angle(p, t);
    effect('mark', t, 2, 18, 0.18);
    later(0.18, () => line(a, 442, 7 + rank, 2.19));
  },
);
defineMove(
  'flower',
  'Flower Trick',
  'GRASS',
  'leaf',
  1.28,
  'Marca inimigos com flores que sempre causam dano crítico.',
  '',
  ({ rank, hit, circle }) => {
    for (let e of nearby(2 + Math.floor(rank / 3))) {
      effect('mark', e, 4, 18, 0.34);
      later(0.34, () => {
        if (e.hp > 0) {
          hit(e, 1.12, true);
          circle(e, 32, 0.34, 'root');
        }
      });
    }
  },
);
defineMove(
  'step',
  'Aqua Step',
  'WATER',
  'drop',
  1.06,
  'Um passo de dança espalha água e aumenta a velocidade.',
  '',
  ({ a, cut, fire }) => {
    cut(a, 130, 1.41, 1.65);
    for (let i = 0; i < 5; i++) fire(a + (i - 2) * 0.44, 0.71, 247, 2);
    if (!(p.stepUntil > clock)) {
      p.stepUntil = clock + 0.52;
      p.pace += 29;
      later(0.52, () => (p.pace -= 29));
    }
  },
);
