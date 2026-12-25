family('Grookey', 'drum basic vine swift hammer quake', 'turn blade', 'mach solar');
family('Scorbunny', 'ball basic quick kick turn electro', 'trail song', 'venom sludge');
family('Sobble', 'sniper basic turn shuriken shackle electro', 'ice shell', 'gust cold');
family('Sprigatito', 'flower basic blade swift sucker vine', 'turn drum', 'shackle gust');
family('Fuecoco', 'song basic crunch orbit hex shackle', 'wisp ball', 'trail solar');
family('Quaxly', 'step basic gust quick shuriken shell', 'mach roost', 'focus turn');
sharedGear('scarf', 'Choice Scarf', 6, 'wing');
defineMove(
  'electro',
  'Electro Ball',
  'ELECTRIC',
  'orb',
  1.6,
  'A esfera elétrica atravessa até três alvos em linha reta. Sua velocidade aumenta o dano e o tamanho.',
  'scarf|Electro Drift|A descarga encadeia até cinco alvos.',
  ({ up, fire, a, hit, amount }) => {
    const power = clamp(1 + 2.5 * (walkSpeed() / (baseWalk * unitScale) - 1), 0.7, 2.2);
    if (!up) {
      multiple(amount, 0.07, (i) => {
        const dir = a + (i - (amount - 1) / 2) * 0.28;
        const orb = fire(dir, power, 360, 1, (3 + 3 * power) * shotScale);
        orb.len = 1.6;
      });
      return;
    }
    for (let j = 0; j < amount; j++)
      fire(shotAngle(a, j, amount, 0.3), power, 278, 1, 10, (t) => {
        let from = t,
          visited = new Set([t]);
        for (let i = 0; i < 4; i++) {
          const next = nearby(8, from, 161).find((x) => !visited.has(x));
          if (!next) break;
          visited.add(next);
          links.push({ x: from.x, y: from.y, bx: next.x, by: next.y, t: clock });
          sliceProps(from.x, from.y, next.x, next.y, 6);
          hit(next, power * 0.85 ** (i + 1));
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
  1.9,
  'Mira no inimigo mais resistente e dispara após 0,3 segundo.',
  '',
  ({ fire, amount, target }) => {
    const t = nearby(12).sort((a, b) => b.hp - a.hp)[0] || target;
    const dir = angle(p, t);
    effect('mark', t, 2, 18, 0.3);
    later(0.3, () =>
      multiple(amount, 0.12, () => {
        fire(dir, 1, 440, 1, 8).len = 1.1;
      }),
    );
  },
);
defineMove(
  'flower',
  'Flower Trick',
  'GRASS',
  'leaf',
  1.4,
  'Flores perseguem alvos distintos. Contra elites e chefes o dano aumenta 50%.',
  '',
  ({ amount, fire, a }) => {
    const foes = nearby(amount, p, 300 * shotScale);
    multiple(amount, 0.1, (i) => {
      const e = foes[i % foes.length],
        b = fire(e ? angle(p, e) : a, e?.big || e?.elite ? 1.5 : 1);
      b.target = e;
      b.len = 3;
    });
  },
);
defineMove(
  'step',
  'Aqua Step',
  'WATER',
  'drop',
  1.8,
  'Dança e espalha água à frente. Acelera o movimento em 3% por uso, até 15%, por 6 segundos.',
  '',
  ({ a, cut }) => {
    cut(a, meleeReach.step, 1.41);
    const before = p.danceSteps || 0;
    p.danceSteps = Math.min(5, before + 1);
    p.pace += (p.danceSteps - before) * 0.03 * baseWalk;
    p.stepUntil = clock + 6;
    later(6, () => {
      if (p.stepUntil <= clock) {
        p.pace -= p.danceSteps * 0.03 * baseWalk;
        p.danceSteps = 0;
      }
    });
  },
);
