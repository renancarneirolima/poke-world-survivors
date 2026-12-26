// Golpes ensináveis aos parceiros da campanha, sem exigir passivos de uma família específica.
;(() => {
  extraIcons.dex_boulder = [
    '     aaaaa', '   aadddcbaa', '  adeedcccbaa', ' aeedddcacbba',
    ' adddccaaccbba', 'acddaabbcccbba', 'acccabbdccbaaa',
    'abcccbcccabbaa', ' abcccbcaabbba', ' abbbcaabbbba', '  abbaabbbba', '   aaaaaaaa',
  ];
  extraIcons.dex_hailstone = [
    '    aaa', '   aedda', '  aeecdda', ' aedcccdda',
    ' addcccbba', 'aeeccbbbcba', 'acdddbcdbba', ' abccccbba', '  abbbbba', '   aaaaa',
  ];
  function winter(id, name, type, shape, reach, text, cast) {
    const s = catalogBalance[id].stats;
    catalogMove('winter', id, name, type, shape, s.damage[0], s.cooldown[0], text, cast, { reach });
  }

  // A área marcada e a área de dano coincidem mesmo se o parceiro se deslocar durante o voo.
  function land(c, at, radius, delay, scale = 1, push = 1, force = 0) {
    const r = radius * c.size;
    effect('mark', at, c.k, r, delay);
    later(delay, () => {
      burst(at.x, at.y, c.k, r, 10);
      effect('ring', at, c.k, r, 0.34);
      let first = true;
      earlyField(c.key, c.k, null, at, r, 0.08, (e, z) => {
        c.hit(e, scale, false, z, false, { knockback: c.stats.knockback * push });
        if (first) shake = Math.max(shake, force);
        first = false;
      });
    });
  }

  winter('uproar', 'Uproar', 'NORMAL', 'wave', s => 92 * s.area,
    'Ondas sonoras se expandem em volta de você. Os pulsos acompanham o seu movimento.',
    (c) => {
      multiple(c.amount, 0.22, (i) => {
        earlyRing(c.key, c.k, 12, 92 * c.size, 0.3, (e, z) => c.hit(e, 1, false, z), {
          paint(g, z) {
            for (let j = 0; j < 3; j++) {
              const r = z.r - j * 9;
              if (r > 0) pulseArc(g, z.x, z.y, r, 0, TAU, ['#fff7ad', '#ffc545ae', '#fff8c075'][j], 3 - j);
            }
            for (let j = 0; j < 6; j++) {
              const at = offsetAt(z, (j + i / 2) * TAU / 6, z.r);
              stamp(g, 'star', 6, at.x, at.y, 11, clock * 3);
            }
          },
        });
      });
    });

  winter('hail', 'Hail', 'ICE', 'storm', 420,
    'Pedras de granizo caem em pontos marcados e se estilhaçam. Cada pedra procura um alvo diferente.',
    (c) => {
      const foes = nearby(c.amount, p, 420);
      for (let i = 0; i < c.amount; i++) {
        const at = foes[i] ? movePoint(foes[i]) : offsetAt(p, c.a + (i - (c.amount - 1) / 2) * 0.5, 128);
        const delay = 0.07 * i;
        land(c, at, 34, 0.36 + delay);
        earlyField(c.key, c.k, null, at, 34 * c.size, 0.36, null, {
          delay, startHit: Infinity,
          paint(g, z) {
            const left = z.until - clock;
            for (let j = 2; j >= 0; j--) {
              const h = left * 490 + j * 10;
              stamp(g, j ? 'gem' : 'dex_hailstone', 2, z.x - h * 0.18, z.y - h, (29 - j * 9) * c.size, left * 12);
            }
          },
        });
      }
    });

  function winterDash(c, seconds, radius, hit, paint) {
    moveLunge(c.a, c.stats.speed * unitScale * seconds, { time: seconds, inv: 0.3, radius, hit });
    earlyField(c.key, c.k, null, p, radius, 0.26, null, {
      startHit: Infinity, motion(z) { Object.assign(z, movePoint(p)); }, paint,
    });
  }

  winter('iceSpinner', 'Ice Spinner', 'ICE', 'dash', s => (s.speed * 0.2 + 12 * s.area) * unitScale,
    'Gira em uma investida curta, atingindo cada inimigo no caminho uma vez.',
    (c) => winterDash(c, 0.2, 24 * c.size, (e) => c.hit(e), (g, z) => {
      for (let j = 0; j < 5; j++) {
        const dir = (clock - z.born) * 19 + TAU * j / 5;
        const at = offsetAt(z, dir, z.r);
        pulseArc(g, z.x, z.y, z.r, dir - 0.89, dir, '#99f6ff', 4);
        stamp(g, 'gem', 2, at.x, at.y, 16 * c.size, dir);
      }
    }));

  winter('bodyPress', 'Body Press', 'FIGHTING', 'wave', s => 76 * s.area,
    'Prepara o salto e cai com força. O choque se espalha a partir do ponto de aterrissagem.',
    (c) => {
      // A sombra continua nos pés. Se Bounce já controla a altura, preserve o salto em curso.
      if (!p.moves.bounce) {
        const start = p.pressStart = clock;
        ongoingMove(c.key, 0.2, (_, age) => {
          if (p.pressStart !== start || p.moves.bounce) return false;
          p.lift = age >= 0.2 ? 0 : 32 * Math.sin(Math.PI * age / 0.2);
        });
      }
      earlyField(c.key, c.k, null, p, 76 * c.size, 0.2, null, {
        startHit: Infinity, motion(z) { Object.assign(z, movePoint(p)); },
        paint(g, z) {
          const t = (clock - z.born) / 0.2;
          oval(g, z.x, z.y + 5, z.r * 0.55, z.r * 0.19, '#43355d55');
          for (const side of [-1, 1])
            stamp(g, 'dex_strike', c.k, z.x + side * 19, z.y - 42 * Math.sin(Math.PI * t), 21, t);
        },
      });
      later(0.2, () => {
        burst(p.x, p.y, 6, 52, 14);
        earlyRing(c.key, c.k, 16, 76 * c.size, 0.16, (e, z) => c.hit(e, 1, false, z));
        shake = Math.max(shake, 2.8);
      });
    });
  extraMoves.dex_bodyPress.onForget = () => {
    if (!p.moves.bounce) p.lift = 0;
    delete p.pressStart;
  };

  extraIcons.winterGift = [
    '   aa aa', '  adcacda', '  aabcbaa', 'aaaaaaaaaaa', 'adcdcecddca', 'adddcecddda',
    'aaaaaaaaaaa', ' accceccca', ' accceccba', ' abbcecbba', ' aaaaaaaaa',
  ];

  function dropGift(c, flight) {
    const at = offsetAt(p, runRandom() * TAU, 36 + 32 * runRandom());
    catalogLob(c, at, flight, 'winterGift', 66, () => {}, 0, 27);
    earlyField(c.key, 0, 'winterGift', at, 24, 14, null, {
      gift: true, delay: flight, startHit: Infinity,
      motion(z) {
        if (p.hp >= p.max || p.hp <= 0 || dist(p, z) > z.r + p.r) return;
        z.dead = true;
        heal(p.max * 0.08);
        effect('ring', z, 0, 42, 0.37);
        burst(z.x, z.y, 0, 31, 8);
      },
      paint(g, z) {
        stamp(g, 'winterGift', 0, z.x, z.y, 27);
        stamp(g, 'heart', 4, z.x, z.y - 18 + 3 * Math.cos(clock * 6), 12);
      },
    });
  }
  winter('present', 'Present', 'NORMAL', 'star', 420,
    'Arremessa caixas explosivas de três tamanhos. Cada caixa tem 13% de chance de virar um presente que recupera 8% dos PV máximos ao ser recolhido.',
    (c) => {
      const foes = nearby(c.amount, p, 420);
      let gifts = p.moveFields?.filter(z => z.gift && !z.dead && z.until > clock).length || 0;
      for (let i = 0; i < c.amount; i++) {
        const roll = runRandom(), flight = 0.5 + i * 0.08;
        if (roll >= 0.87 && gifts < 3) {
          dropGift(c, flight);
          gifts++;
          continue;
        }
        const at = movePoint(foes.shift() || offsetAt(p, c.a, 140));
        const big = roll >= 0.75 && roll < 0.87;
        const [r, mult, push] = big ? [66, 2.2, 2] : roll < 0.45 ? [34, 0.8, 0.6] : [46, 1.3, 1];
        catalogLob(c, at, flight, 'winterGift', 66, () => {}, big ? 6 : 1, r * 0.55);
        land(c, at, r, flight, mult, push, big ? 3 : 0);
      }
    });
  techniques.dex_present.icon = 'winterGift';

  winter('psyshieldBash', 'Psyshield Bash', 'PSYCHIC', 'dash', s => (s.speed * 0.18 + 13 * s.area) * unitScale,
    'Investe com uma barreira psíquica. Pode confundir e causa 60% a mais em inimigos dormindo.',
    (c) => winterDash(c, 0.18, 26 * c.size, (e) => {
      c.hit(e, e.sleepUntil > clock ? 1.6 : 1);
      effect('ring', e, c.k, 28 * c.size, 0.22);
    }, (g, z) => {
      disk(g, z.x, z.y - 6, z.r, '#ec9dff36');
      for (let i = 0; i < 3; i++)
        pulseArc(g, z.x, z.y - 6, z.r + i * 5, c.a - 1.15, c.a + 1.15, i ? '#ff9cf98c' : '#fff5ff', 3);
    }));

  winter('mirrorShot', 'Mirror Shot', 'STEEL', 'shot', 500,
    'Dispara reflexos de luz que atravessam inimigos. Alvos resfriados ou congelados sofrem 30% de dano extra.',
    (c) => {
      const from = movePoint(p);
      multiple(c.amount, 0.05, (i) => {
        const b = c.fire(c.a + (i - (c.amount - 1) / 2) * 0.26, 1, 500, 3, 10, null, from);
        b.len = 1;
        b.drawMachine = (g, s) => {
          for (let j = 3; j >= 0; j--) {
            const q = offsetAt(s, s.angle, -j * 8);
            stamp(g, j ? 'gem' : 'dex_star', j % 2 ? 2 : s.k, q.x, q.y, s.r * (2.6 - j * 0.6), s.age * 10);
          }
        };
        b.impact = (e) => c.hit(e, e.frozen > clock || e.chill > clock ? 1.3 : 1, false, b, true);
      });
    });

  winter('headbutt', 'Headbutt', 'NORMAL', 'strike', s => 44 + 36 * s.area,
    'Uma cabeçada com um bloco de gelo atinge a área à frente, empurra os inimigos e pode congelá-los.',
    (c) => {
      const at = offsetAt(p, c.a, 44);
      earlyField(c.key, 2, 'gem', at, 36 * c.size, 0.26, (e) => {
        c.hit(e, 1.5, false, p, false, { knockback: c.stats.knockback * 1.7, k: 2, tag: 9 });
        burst(e.x, e.y, 2, 26, 7);
      }, {
        endHit: clock + 0.1,
        motion(z) { Object.assign(z, offsetAt(p, c.a, 44)); },
        paint(g, z) {
          g.translate(z.x, z.y - 6);
          g.rotate(c.a);
          const d = z.r * 0.72;
          rect(g, -d, -d, d * 2, d * 2, '#5398cf88');
          g.lineWidth = 3;
          g.strokeStyle = '#dfffff';
          g.strokeRect(-d, -d, d * 2, d * 2);
          stamp(g, 'dex_star', 2, d / 2, -d / 2, d);
        },
      });
    });

  winter('chillingWater', 'Chilling Water', 'WATER', 'wave', 270,
    'Um jato de água fria faz você recuar. Os pulsos ficam mais rápidos, se alargam e podem desacelerar os alvos.',
    (c) => {
      const from = offsetAt(p, c.a, 18);
      multiple(c.amount, 0.035, (i) => {
        const f = c.amount === 1 ? 1 : i / (c.amount - 1);
        const a = c.a + (i % 2 ? -1 : 1) * (1 - f) * 0.07;
        const b = c.fire(a, 1, 560, Infinity, 10, null, from);
        b.vx *= 0.6 + f * 0.5;
        b.vy *= 0.6 + f * 0.5;
        b.growth = 52 * c.size;
        b.len = 0.42;
        b.drawMachine = (g, z) => {
          disk(g, z.x, z.y, z.r, '#82d6ff40');
          pulseArc(g, z.x, z.y, z.r, z.angle - 1.4, z.angle + 1.4, '#caffff', 3);
          stamp(g, 'drop', 2, z.x, z.y, z.r * 1.5, z.angle + Math.PI / 2);
        };
      });
      moveLunge(c.a + Math.PI, 60, { time: 0.16, inv: 0 });
      burst(from.x, from.y, 2, 22, 6);
    });

  winter('rockThrow', 'Rock Throw', 'ROCK', 'storm', 400,
    'Lança rochas em arco sobre inimigos diferentes. Uma marca indica onde cada rocha vai cair.',
    (c) => {
      const foes = nearby(c.amount, p, 400);
      const center = offsetAt(p, c.a, 120);
      for (let i = 0; i < c.amount; i++) {
        const side = (i - (c.amount - 1) / 2) * 36;
        const at = movePoint(foes[i] || offsetAt(center, c.a + Math.PI / 2, side));
        const t = 0.5 + i * 0.14;
        catalogLob(c, at, t, 'dex_boulder', 81, () => {}, 6, 34 + i % 3 * 3);
        land(c, at, 34, t, 1, 1, 1.5);
      }
    });
  techniques.dex_hail.icon = 'dex_hailstone';
  techniques.dex_rockThrow.icon = 'dex_boulder';
})();
