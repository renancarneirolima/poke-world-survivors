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
    catalogMove('winter', id, name, type, shape, text, cast, reach);
  }

  function crackIce(g, z, t, count) {
    g.save();
    g.translate(z.x, z.y + 5);
    g.scale(1, 0.61);
    const d = z.r * (0.65 + t * 0.33);
    oval(g, 0, 0, d, d, '#c6faff61');
    g.beginPath();
    for (let i = 0; i < count; i++) {
      const a = TAU * i / count;
      const k = i % 2 ? 1 : -1;
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      g.moveTo(x * 0.16, y * 0.16);
      g.lineTo(x * 0.54, y * 0.54);
      g.lineTo(x * 0.6 - k * y * 0.14, y * 0.6 + k * x * 0.14);
      g.lineTo(x, y);
    }
    g.lineWidth = 5;
    g.strokeStyle = '#3378b0';
    g.stroke();
    g.lineWidth = 2;
    g.strokeStyle = '#eafaff';
    g.stroke();
    pulseArc(g, 0, 0, d, 0, TAU, '#d0f9ff', 5);
    pulseArc(g, 0, 0, d + 3, 0, TAU, '#4cb5ed', 2);
    g.restore();
    for (let i = 0; i < count; i++) {
      const a = TAU * i / count;
      const up = Math.sin(t * Math.PI) * (i % 2 ? 15 : 24);
      stamp(g, 'iceLance', 2, z.x + Math.cos(a) * d, z.y + 5 + Math.sin(a) * d * 0.61 - up, 15 - t * 7, a + t * 3);
    }
  }

  // A área marcada e a área de dano coincidem mesmo se o parceiro se deslocar durante o voo.
  function land(c, at, radius, delay, scale = 1, push = 1, force = 0) {
    const r = radius * c.size;
    effect('mark', at, c.k, r, delay);
    later(delay, () => {
      burst(at.x, at.y, c.k, r, 10);
      effect('ring', at, c.k, r, 0.34);
      let first = true;
      const impact = earlyField(c.key, c.k, null, at, r, 0.08, (e, z) => {
        c.hit(e, scale, false, z, false, { knockback: c.stats.knockback * push });
        if (first) shake = Math.max(shake, force);
        first = false;
      });
      if (c.key === 'dex_hail') impact.paint = (g, z) => crackIce(g, z, (clock - z.born) / 0.08, 5);
    });
  }

  winter('uproar', 'Uproar', 'NORMAL', 'wave', s => 92 * s.area,
    'Ondas sonoras se expandem em volta de você. Os pulsos acompanham o seu movimento.',
    (c) => {
      multiple(c.amount, 0.22, (i) => {
        earlyRing(c.key, c.k, 12, 92 * c.size, 0.3, (e, z) => c.hit(e, 1, false, z), {
          paint(g, z) {
            g.save();
            g.translate(z.x, z.y);
            g.scale(1, 0.63);
            for (let j = 0; j < 3; j++) {
              const r = z.r - j * 9;
              if (r > 0) pulseArc(g, 0, 0, r, 0, TAU, ['#fff7ad', '#ffc545ae', '#fff8c075'][j], 4 - j);
            }
            g.restore();
            for (let j = 0; j < 3; j++) {
              const a = j * TAU / 3 + i * 1.3 + clock * 2;
              const x = z.x + Math.cos(a) * z.r, y = z.y + Math.sin(a) * z.r * 0.63 - 4;
              oval(g, x, y, 6, 4, '#9f5219');
              oval(g, x, y - 1, 5, 3, '#ffe575');
              rect(g, x + 3, y - 13, 3, 13, '#ffe575');
              rect(g, x + 5, y - 12, 5, 4, '#fff5be');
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
      const t = (clock - z.born) / 0.26;
      const snow = offsetAt(z, c.a, z.r * 0.78);
      const r = 7 + t * 10;
      disk(g, snow.x, snow.y, r, '#83b6e2');
      disk(g, snow.x, snow.y - 3, r - 1, '#e7fbff');
      pulseArc(g, snow.x, snow.y - 3, r * 0.62, t * 9, t * 9 + 2, '#94d6f3', 3);
      for (let i = 0; i < (lightEffects() ? 4 : 9); i++) {
        const at = offsetAt(z, c.a + Math.PI + Math.cos(i * 8) * 0.5, ((t + i * 0.17) % 1) * 57);
        rect(g, at.x, at.y, 6, 3, i % 2 ? '#ffffff' : '#ade3ff');
      }
      for (let j = 0; j < 5; j++) {
        const dir = (clock - z.born) * 19 + TAU * j / 5;
        const at = offsetAt(z, dir, z.r);
        pulseArc(g, z.x, z.y, z.r, dir - 0.89, dir, '#99f6ff', 4);
        stamp(g, 'gem', 2, at.x, at.y, 16 * c.size, dir);
      }
    }));

  function crater(g, z) {
    const t = clamp((clock - z.born) / 0.16, 0, 1), r = z.r;
    g.translate(z.x, z.y + 5);
    g.globalAlpha *= Math.min(1, (1 - t) * 4);
    oval(g, 0, 0, r, r * 0.52, '#96533658');
    const n = lightEffects() ? 6 : 10;
    for (let j = 0; j < n; j++) {
      const a = TAU * j / n, x = r * Math.cos(a), y = r * Math.sin(a) * 0.54;
      // Torrões expulsos do centro e uma frente de poeira na borda.
      for (let i = 2; i <= 5; i++) {
        const dx = x * i / 6 + (i % 2) * 3, dy = y * i / 6;
        rect(g, dx - 5, dy, 10, 5, '#754439');
        rect(g, dx - 5, dy + 4, 9, 2, '#f7ca77');
      }
      const h = (j % 2 ? 14 : 23) * Math.sin(t * Math.PI);
      oval(g, x, y, 14, 7, '#e79c5eaf');
      oval(g, x, y - 3, 10, 5, '#ffdd9cc7');
      rect(g, x - 3, y - h, 8, 7, '#804131');
      rect(g, x - 3, y - h, 6, 3, '#ffc061');
    }
  }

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
          const height = 42 * Math.sin(Math.PI * t);
          for (const side of [-1, 1]) for (let j = 0; j < 3; j++) {
            const x = z.x + side * (20 + 6 * j), y = z.y - height + 7 * j;
            const len = (t < 0.5 ? 1 : -1) * (16 - j * 3);
            rect(g, x, y, 4, len, '#e88541');
            rect(g, x + 1, y, 2, len, '#fff9c6');
          }
        },
      });
      later(0.2, () => {
        burst(p.x, p.y, 6, 52, 14);
        earlyRing(c.key, c.k, 16, 76 * c.size, 0.16, (e, z) => c.hit(e, 1, false, z), {
          paint: crater,
        });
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
      const t = (clock - z.born) / 0.26;
      g.translate(z.x, z.y - 7);
      g.rotate(c.a);
      for (let i = lightEffects() ? 1 : 3; i >= 0; i--) {
        const x = Math.min(t * 4, 1) * (z.r - i * 15);
        oval(g, x, 0, 9, z.r, i ? '#eb82fe4d' : '#c739c89c');
        pulseArc(g, x - z.r * 0.6, 0, z.r, -1.18, 1.18, i ? '#ff98fa80' : '#fff9ff', 4);
      }
      for (let j = -2; j <= 2; j++) {
        const at = offsetAt({ x: z.r * 1.1, y: 0 }, j * 0.7, 3 + t * z.r);
        rect(g, at.x, at.y, 8 - t * 5, 3, '#fff4fe');
      }
    }));

  winter('mirrorShot', 'Mirror Shot', 'STEEL', 'shot', 500,
    'Dispara reflexos de luz que atravessam inimigos. Alvos resfriados ou congelados sofrem 30% de dano extra.',
    (c) => {
      const from = movePoint(p);
      multiple(c.amount, 0.05, (i) => {
        const b = c.fire(c.a + (i - (c.amount - 1) / 2) * 0.26, 1, 500, 3, 10, null, from);
        b.len = 1;
        b.drawMachine = (g, s) => {
          g.save();
          if (s.age < 0.1) stamp(g, 'star', s.k, from.x, from.y, 21, s.age * 16);
          g.translate(s.x, s.y);
          g.rotate(Math.atan2(s.vy, s.vx));
          for (let j = 3; j >= 0; j--) {
            const d = s.r * (1 - j * 0.16);
            g.save();
            g.translate(-j * 10, 0);
            g.scale(1.3, 0.8);
            g.rotate(Math.PI / 4);
            g.globalAlpha *= 1 - j * 0.25;
            rect(g, -d, -d, 2 * d, 2 * d, '#7182bb');
            rect(g, 2 - d, 2 - d, 2 * d - 4, 2 * d - 4, '#b5edfc');
            rect(g, -d + 2, -d + 2, 2 * d - 4, 4, '#ffffff');
            rect(g, Math.sin(s.age * 22) * (d - 3), -d + 2, 2, d, '#ffffff');
            g.restore();
          }
          g.restore();
        };
        b.impact = (e) => c.hit(e, e.frozen > clock || e.chill > clock ? 1.3 : 1, false, b, true);
      });
    });

  winter('headbutt', 'Headbutt', 'NORMAL', 'strike', s => 44 + 36 * s.area,
    'Uma cabeçada com um bloco de gelo empurra e pode congelar os inimigos à frente. Sem gelo, Eiscue dá duas bicadas rápidas.',
    (c) => {
      if (speciesTraits.active('eiscue')) return speciesTraits.peck(c);
      const at = offsetAt(p, c.a, 44);
      earlyField(c.key, 2, 'gem', at, 36 * c.size, 0.26, (e) => {
        c.hit(e, 1.5, false, p, false, { knockback: c.stats.knockback * 1.7, k: 2, tag: 9 });
        burst(e.x, e.y, 2, 26, 7);
      }, {
        endHit: clock + 0.1,
        motion(z) { Object.assign(z, offsetAt(p, c.a, 44)); },
        paint(g, z) {
          const t = (clock - z.born) / 0.26;
          const d = z.r * 0.62;
          if (t >= 0.22) crackIce(g, z, (t - 0.22) / 0.78, 6);
          g.translate(z.x, z.y - 10 - Math.max(0, 1 - t * 4.5) * 23);
          rect(g, -d, -d, 2 * d, 2 * d, '#3a76bc');
          rect(g, 3 - d, 3 - d, 2 * d - 6, 2 * d - 8, '#93d9ef');
          rect(g, 4 - d, 4 - d, 2 * d - 8, d * 0.62, '#dbfbff');
          rect(g, 4 - d, 4 - d, d * 0.3, d, '#cff5ff');
          for (let j = 0; j < 4; j++) rect(g, 3 - d + 6 * j, d - j * 6 - 10, 6, 5, '#c0f2fa');
          stamp(g, 'star', 2, d / 2, -d / 2, d * (0.8 + t * 0.5), t * 3);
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
          // O jato acompanha o recuo até se desprender e encurtar em voo.
          const t = z.age / z.len;
          const len = dist(z, p) * Math.min(1, (1 - t) * 1.8);
          g.save();
          g.translate(z.x, z.y);
          g.rotate(angle(p, z));
          g.globalAlpha *= Math.min(1, (1 - t) * 5);
          for (let j = 0; j < 3; j++) {
            const r = z.r * (1 - j * 0.31);
            g.fillStyle = ['#236bc4', '#52cafe', '#cefaff'][j];
            g.beginPath();
            g.moveTo(-len, j - 3);
            g.lineTo(0, -r);
            g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
            g.lineTo(-len, 3 - j);
            g.fill();
          }
          for (let j = 0; j < (lightEffects() ? 4 : 8); j++) {
            const a = Math.sin(j * 9 + t * 6) * 1.45;
            const d = z.r * (0.92 + 0.24 * Math.cos(j + t * 9));
            disk(g, d * Math.cos(a), d * Math.sin(a), j % 2 ? 2 : 3, '#f1ffff');
            if (j % 2) rect(g, -len * ((2 * t + j * 0.17) % 1), Math.cos(j) * 3, 8, 2, '#ffffff');
          }
          g.restore();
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
