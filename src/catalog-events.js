// Golpes de família usados por qualquer parceiro. Os estados temporários ficam
// no jogador da partida e todas as ações usam o relógio da simulação.
const eventKit = (() => {
  // A troca no tutor também precisa zerar a sequência se o golpe for reaprendido.
  const state = {
    sketch: 'sketchInk',
    rotomDischarge: 'appliance',
    spark: 'sparkLink',
    powerTrip: 'tripChain',
    moonlight: 'moonPhase',
    clangingScales: 'scaleSoul',
    dualChop: 'chopDance',
    dive: 'lastDive',
    beatUp: 'packHunt',
    falseSurrender: 'mischief',
    poisonJab: 'poisonSacs',
    teatime: 'teaSip',
    transform: 'eventCopy',
    highJumpKick: 'highKickChain',
    crushClaw: 'crushChain',
    spikeCannon: 'spikeShell',
    powerGem: 'openGem',
    orderUp: 'commandWave',
  };
  function move(id, name, type, shape, damage, cd, text, cast, config = {}) {
    const { range, tag, push, paths, ...stats } = config;
    const options = { stats };
    if (range) options.reach = (s) => range * s.area;
    if (tag != null) options.tags = tag ? [tag] : [];
    if (push != null) stats.knockback = push;
    if (paths) options.paths = paths;
    catalogMove('event', id, name, type, shape, damage, cd, text, cast, options);
    const key = 'dex_' + id;
    extraMoves[key].onForget = () => {
      if (state[id]) delete p[state[id]];
      if (p.eventLanding?.key === key) delete p.eventLanding;
      if (id === 'steelWing' && p.steelGuard) {
        if (p.guardUntil === p.steelGuard.until) p.guardUntil = p.steelGuard.prior;
        delete p.steelGuard;
      }
    };
  }
  const status = (status, chance, time, power = 0) => ({ status, chance, time, power });
  // As peças são desenhadas com a paleta de cada golpe.
  extraIcons.eventFist = [
    '    aaa aa',
    '   aeedaeda aa',
    '  adcceacedadea',
    '  adbbbadcaccda',
    '  acddbaabaabca',
    ' aadccccaabbcca',
    'acaddeeecccbbaa',
    'acadeaeedccbba',
    'acacadcccbbbba',
    'acacbaaaaaaba',
    'acabbbbbbbba',
    ' abaacccbaa',
    '   aaaaaa',
  ];
  extraIcons.eventBoot = [
    '    aaaaa',
    '   adedda',
    '   accbda',
    '   acccda',
    '  accccea',
    '  accccca',
    ' aabbbbba',
    'adccdeedca',
    'adbbaccceaa',
    'accccacccdea',
    'acbbbbacceeda',
    'abbbbbbcccbba',
    ' aaaaaaaaaaa',
  ];
  extraIcons.eventEgg = [
    '    aaa',
    '   aeeea',
    '  aeddeea',
    ' aecceeeea',
    ' aecceeeda',
    'aeeeeeeddda',
    'aeeeedcccda',
    'addeedcccda',
    'acddedccdda',
    ' acdddddca',
    '  accccca',
    '   aaaaa',
  ];
  extraIcons.eventShard = [
    '      a',
    '     ada',
    '     aeca',
    '    adeca',
    '    adecb',
    '   acdecb',
    '   acdccb',
    '  accdccca',
    '  acddccba',
    ' acedcccba',
    ' acedccba',
    ' aedccba',
    ' acbbaa',
    '  aa',
  ];
  function paintBlade(g, b) {
    const w = b.r;
    const tail = offsetAt(b, b.angle, -w * 1.2);
    for (let i = 0; i < 3; i++) {
      pulseArc(g, tail.x, tail.y, w * (2 - 0.33 * i),
        b.angle - 1, b.angle + 1, tones[b.k][4 - i], Math.max(1, w * (0.4 - i * 0.12)));
    }
    const tip = offsetAt(b, b.angle, w * 0.8);
    stamp(g, 'star', b.k, tip.x, tip.y, w * 1.3, b.age * 10);
  }
  // O mesmo ponto acompanha a mão, a presa ou o pé e registra cada contato uma só vez.
  // A animação continua depois da janela em que o golpe pode acertar.
  function jab(c, reach, radius, opts = {}) {
    const { dir = c.a, delay = 0, active = 0.1, life = 0.22, icon = techniques[c.key].icon } = opts;
    const piece = icon === 'dex_strike' ? 'eventFist' : icon;
    const center = () => offsetAt(p, dir, reach);
    return earlyField(c.key, c.k, icon, center(), radius * c.size, life,
      (e, z) => {
        if (opts.contact) opts.contact(e, z);
        else c.hit(e, opts.power ?? 1, false, p, false, opts);
        opts.after?.(e, z);
      }, {
        delay, endHit: clock + delay + active,
        motion(z) {
          Object.assign(z, center());
          z.angle = dir;
        },
        paint(g, z) {
          const t = (clock - z.born) / life;
          const scale = 1 + Math.sin(t * Math.PI) * 0.35;
          g.globalAlpha *= Math.min(1, (1 - t) * 2);
          for (const side of [-1, 1]) {
            const streak = offsetAt(z, dir + Math.PI + side * 0.42, z.r * (1 + t));
            stamp(g, 'beam', c.k, streak.x, streak.y, z.r * 1.4, dir + Math.PI / 4);
          }
          if (piece === 'dex_fang') {
            const gap = z.r * (0.08 + 0.48 * Math.abs(2 * t - 1));
            g.translate(z.x, z.y);
            g.rotate(dir);
            for (const side of [-1, 1]) {
              g.save();
              g.scale(1, side);
              g.beginPath();
              g.moveTo(-z.r, 0);
              for (let j = -2; j <= 2; j++) {
                const x = j * z.r * 0.36;
                g.lineTo(x - z.r * 0.17, gap + z.r * 0.48);
                g.lineTo(x, gap);
              }
              g.lineTo(z.r, gap + z.r * 0.56);
              g.lineTo(0, gap + z.r * 0.96);
              g.closePath();
              g.fillStyle = tones[c.k][3];
              g.fill();
              g.strokeStyle = tones[c.k][1];
              g.lineWidth = 2;
              g.stroke();
              g.restore();
            }
          } else {
            if (piece === 'eventFist') {
              const spark = c.key === 'dex_firePunch' ? 'flame' : c.key === 'dex_icePunch' ? 'eventShard' : 'star';
              for (let j = 0; j < 3; j++) {
                const edge = offsetAt(z, dir + (j - 1) * 1.1, z.r * (0.6 + t));
                stamp(g, spark, c.k, edge.x, edge.y, z.r * (0.55 + t), dir + j * 0.7);
              }
            }
            stamp(g, piece, c.k, z.x, z.y, 2 * z.r * scale, dir + (piece === 'eventFist' ? Math.PI / 2 : 0));
          }
        },
      });
  }

  // A lâmina gira ao redor do parceiro. O rastro só desenha onde a borda já passou.
  function sweep(c, start, end, reach, width, life, strike) {
    const radius = width * c.size, length = reach * c.size;
    earlyField(c.key, c.k, null, p, length + radius, life,
      strike || ((e) => c.hit(e)), {
        sweep: true,
        motion(z, t) {
          Object.assign(z, movePoint(p));
          z.angle = c.a + start + (end - start) * t / life;
          const tip = offsetAt(z, z.angle, length);
          sliceProps(z.x, z.y, tip.x, tip.y, radius);
        },
        touch(e, z) {
          const dx = e.x - z.x, dy = e.y - z.y;
          const x = Math.cos(z.angle), y = Math.sin(z.angle);
          const d = clamp(x * dx + y * dy, 24, length);
          return (dx - x * d) ** 2 + (dy - y * d) ** 2 <= (radius + e.r) ** 2;
        },
        paint(g, z) {
          g.translate(z.x, z.y);
          g.rotate(z.angle ?? c.a + start);
          const wing = c.key === 'dex_wingAttack' || c.key === 'dex_steelWing';
          const piece = wing ? 'wing' : c.key === 'dex_tropKick' ? 'eventBoot' : 'dex_slash';
          const portion = Math.min(0.05, clock - z.born);
          for (let i = 4; i >= 0; i--) {
            const delta = i * (start - end) * portion / (life * 4);
            const distance = length - 0.9 * radius;
            g.save();
            g.rotate(delta);
            g.globalAlpha *= 1 - 0.19 * i;
            rect(g, 20, -2, length - 20, 4, tones[c.k][i ? 2 : 4]);
            if (c.key === 'dex_ironTail') {
              for (let j = 1; j <= 4; j++) {
                const x = 12 + j * (length - 12) / 4;
                stamp(g, 'gem', c.k, x, 4 * Math.sin(j * 1.5), radius * (2 - j * 0.12), j);
              }
            } else {
              stamp(g, piece, c.k, distance, 0, (wing ? 3.5 : 2.6) * radius, Math.PI / 4);
              if (wing) stamp(g, 'wing', c.k, distance * 0.6, 0, 2 * radius, Math.PI / 4);
            }
            g.restore();
          }
        },
      });
  }
  function cross(c, reach) {
    for (const s of [-0.75, 0.75]) sweep(c, s, -s, reach, 16, 0.16);
  }

  // Investidas não encurtam a marcha ao cruzar o primeiro oponente.
  function rush(c, radius, time = 0.18, power = 1, after) {
    const distance = c.stats.speed * unitScale * time;
    moveLunge(c.a, distance, {
      time, inv: 0.3, radius: radius * c.size,
      hit(e) {
        c.hit(e, typeof power === 'function' ? power(e) : power);
        after?.(e);
      },
      done() {
        p.eventLanding = { at: clock, key: c.key };
        burst(p.x, p.y, c.k, radius * c.size, 9);
      },
    });
    const piece = {
      dex_jetPunch: 'eventFist', dex_acrobatics: 'wing', dex_lunge: 'wing',
      dex_fishiousRend: 'dex_fang', dex_boltBeak: 'drillTip', dex_nuzzle: 'heart', dex_spark: 'star',
    }[c.key];
    earlyField(c.key, c.k, piece, p, radius * c.size, time + 0.06, null, {
      startHit: Infinity,
      motion(z) { Object.assign(z, movePoint(p)); z.angle = c.a; },
      paint(g, z) {
        g.translate(z.x, z.y);
        g.rotate(c.a);
        const tail = z.r * Math.min(1, (clock - z.born) / time);
        for (const side of [-1, 1]) {
          rect(g, -tail * 2, side * z.r * 0.65, 2.6 * tail, 3, tones[c.k][2]);
          stamp(g, piece === 'wing' ? 'wing' : 'star', c.k, -tail, side * z.r * 0.78, z.r * 0.8, side * 0.42);
        }
        stamp(g, piece, c.k, z.r * 0.65, 0, 2.2 * z.r, piece === 'eventFist' ? Math.PI / 2 : 0);
      },
    });
  }
  // O leque usa o ponto de lançamento original, inclusive nos tiros atrasados.
  function fan(c, spread, radius, length, adjust, gap = 0.05, power = 1) {
    const origin = movePoint(p);
    multiple(c.amount, gap, (i) => {
      const dir = c.a + (i - (c.amount - 1) / 2) * spread;
      const b = c.fire(dir, power, 0, Infinity, radius, null, origin);
      b.len = length;
      adjust?.(b, i);
      if (b.icon === 'dex_slash') b.drawMachine = paintBlade;
    });
  }
  // O disparo já recebeu a velocidade da ficha. A forma aplica só seu fator.
  function tint(c, b, tag, icon, status, speed = 1, knockback) {
    const k = paintType[tag];
    b.k = k;
    b.icon = icon;
    b.element = tag;
    b.vx *= speed;
    b.vy *= speed;
    if (b.spec) b.spec = { ...b.spec, status: null, ...status };
    b.impact = (e) => {
      c.hit(e, b.d / (c.stats.damage * (c.echo ? 0.5 : 1)), false, b, true, { k, tag, status: false, knockback });
      if (status) attackStatus(e, status, b.d);
    };
  }

  function aimSpots(count, reach, fallback, launch) {
    const list = earlyTargets(count, reach);
    for (let i = 0; i < count; i++) launch(list[i] ? movePoint(list[i]) : fallback(i), i);
  }
  function impact(c, point, radius, delay, opts = {}) {
    const r = radius * c.size;
    const k = opts.k ?? c.k;
    if (delay && !opts.silent) effect('mark', point, k, r, delay);
    const z = earlyField(c.key, k, opts.icon, point, r, opts.active ?? 0.08,
      (e, z) => {
        if (opts.contact) opts.contact(e, z);
        else c.hit(e, typeof opts.power === 'function' ? opts.power(e) : opts.power, false, z, false, opts);
        opts.after?.(e, z);
      }, { delay, pool: true });
    if (opts.exclude) z.hits.set(opts.exclude, Infinity);
    const land = () => {
      effect(opts.style || 'ring', point, k, r, 0.29);
      burst(point.x, point.y, k, r, 9);
    };
    if (delay) later(delay, land, c.key);
    else land();
    return z;
  }
  function lob(c, to, delay, icon, radius = 14) {
    const start = movePoint(p);
    earlyField(c.key, c.k, icon, start, radius, delay, null, {
      startHit: Infinity,
      motion(z, t) {
        const f = t / delay;
        z.x = start.x + f * (to.x - start.x);
        z.y = start.y + f * (to.y - start.y) - 55 * Math.sin(Math.PI * f);
        z.angle = 6 * f;
      },
    });
  }
  function arc(c, first, count, scale) {
    let from = first;
    const used = new Set([first]);
    while (used.size <= count) {
      const e = earlyTargets(count + 1, 120, from).find((x) => !used.has(x));
      if (!e) break;
      used.add(e);
      const start = movePoint(from), end = movePoint(e);
      earlyField(c.key, c.k, null, start, 2, 0.18, null, {
        startHit: Infinity,
        paint: (g) => fusionArc(g, start, end, tones[c.k][3]),
      });
      scale *= 0.85;
      c.hit(e, scale, false, start, false, { status: false, knockback: 0 });
      from = e;
    }
  }
  return { move, status, cross, rush, fan, aimSpots, lob, arc, tint, jab, sweep, impact };
})();

;(() => {
  const { move, status, cross, rush, fan, aimSpots, lob, arc, tint, jab, sweep, impact } = eventKit;
  const colored = 'guide bounce burst hunter';

  // O desenho escolhe a técnica, mas suas colisões e ações futuras pertencem a Sketch.
  const sketchByType = [
    'leaf', 'ember', 'gun', 'dragon', 'sludge', 'gust', null, 'shackle', 'thunder', 'ice',
    'swift', 'dex_dynamicPunch', 'quake', 'psyshock', 'crunch', 'cannon', 'pins', 'rock', 'voice',
  ];
  const sketchTypes = sketchByType.map((id, type) => id && type).filter((type) => type != null);
  const sketchBoss = new Set([0, 1, 2, 3, 5, 8, 9, 10, 16, 17]);
  move(
    'sketch',
    'Sketch',
    'NORMAL',
    'star',
    8.5,
    2.2,
    'Pinta uma técnica do tipo do inimigo e a usa três vezes. Dá prioridade a chefes, que podem revelar técnicas evoluídas.',
    (c) => {
      if (!p.sketchInk?.left && !c.echo) {
        const nearby = earlyTargets(Infinity, 300 * c.size);
        const model = nearby.find((e) => e.big) || nearby[0];
        const type = model?.types?.[0];
        const tag = sketchByType[type] ? type : earlyAim(sketchTypes);
        p.sketchInk = { left: 3, tag, boss: !!model?.big && sketchBoss.has(tag) };
      }
      const ink = p.sketchInk || { tag: 10, left: 0, boss: false };
      if (!c.echo) ink.left--;
      const bubble = familyInvoke(c, sketchByType[ink.tag], ink.boss);
      if (bubble) bubble.paint = (g, z) => {
        const t = clock - z.born;
        const pen = Math.sin(10 * t) * 0.38;
        disk(g, z.x, z.y, 19, ink.boss ? '#ffdb68' : '#d5b498');
        disk(g, z.x, z.y, 16, '#fff8e9');
        stamp(g, z.icon, z.k, z.x, z.y, 26, pen * 0.3);
        g.translate(z.x + 12, z.y + 26);
        g.rotate(-0.85 + pen);
        rect(g, -3, -15, 6, 27, '#622f22');
        rect(g, -1, -14, 3, 25, '#e5aa62');
        rect(g, -4, -15, 8, 5, '#d1e2e8');
        disk(g, 0, -18, 5, tones[z.k][2]);
      };
    },
    { push: 26, paths: colored },
  );
  move(
    'crossChop',
    'Cross Chop',
    'FIGHTING',
    'slash',
    8,
    1.3,
    'Dois golpes de mão se cruzam bem na frente do parceiro.',
    (c) => cross(c, 68),
    { range: 84, tag: 'punch', push: 40 },
  );
  move(
    'nightSlash',
    'Night Slash',
    'DARK',
    'slash',
    10,
    1.5,
    'Um corte amplo de garras. Contra chefes, causa 30% mais dano.',
    (c) => sweep(c, -1.2, 1.2, 84, 16, 0.18, (e) => c.hit(e, e.big ? 1.3 : 1)),
    { range: 100, tag: 'slice', push: 30 },
  );
  move(
    'populationBomb',
    'Population Bomb',
    'NORMAL',
    'orb',
    6,
    2.6,
    'Invoca ratinhos que atraem selvagens e mordem a cada 0,55 s. Até cinco podem lutar ao mesmo tempo.',
    (c) => {
      const { key, k, duration } = c;
      const alive = p.moveFields?.filter((z) => z.key === key && z.mouse && z.until > clock).length || 0;
      for (let i = 0; i < Math.min(5 - alive, c.amount); i++) {
        let last = 0, next = 0;
        earlyField(key, k, null, offsetAt(p, c.a + i * 2.4, 12), 16, duration, null, {
          mouse: true, startHit: Infinity,
          motion(z, t) {
            const dt = t - last;
            last = t;
            const prey = earlyTargets(1, 300, z)[0];
            const goal = prey || p;
            const gap = dist(z, goal) - (prey ? prey.r + z.r : 28);
            z.angle = angle(z, goal);
            if (gap > 0) Object.assign(z, offsetAt(z, z.angle, Math.min(gap, dt * 264)));
            let touching = 0;
            for (const e of en) {
              if (!e.big && e.hp > 0 && dist(e, z) < 144) {
                if (dist(e, z) <= e.r + z.r) touching++;
                else knockBack(e, angle(e, z), 35);
              }
            }
            z.until -= touching * dt * 0.25;
            if (!prey || gap > 0 || t < next) return;
            next = t + 0.55;
            impact(c, movePoint(z), 16 / c.size, 0, { icon: 'dex_fang', knockback: 12, active: 0.05 });
          },
          paint(g, z) {
            const y = z.y - 4 * Math.abs(Math.sin(clock * 14 + i));
            oval(g, z.x, z.y + 6, 9, 3, '#231a3544');
            for (const side of [-5, 5]) {
              disk(g, z.x + side, y - 6, 4, '#fffcfa');
              disk(g, z.x + side, y - 6, 2, '#f7bcd6');
              rect(g, z.x + side - 1, y + 4, 3, 4, '#b7cee1');
            }
            disk(g, z.x, y, 7, '#fff8f2');
            rect(g, z.x - 4, y - 2, 2, 3, '#352242');
            rect(g, z.x + 2, y - 2, 2, 3, '#352242');
          },
        });
      }
    },
    { duration: 4, amount: [2, [5, 1]], push: 8, paths: 'drain arc burst hunter' },
  );
  move(
    'jetPunch',
    'Jet Punch',
    'WATER',
    'dash',
    11,
    1.9,
    'Dispara o parceiro com um jato, acertando de punho todo o caminho.',
    (c) => rush(c, 24),
    { range: 118, push: 60, tag: 'punch' },
  );
  move(
    'auraWheel',
    'Aura Wheel',
    'ELECTRIC',
    'orb',
    9,
    1.4,
    'Troca de forma a cada seis segundos. A roda elétrica pode paralisar e a sombria viaja mais devagar, com 35% de dano extra.',
    (c) => {
      const dark = Math.floor(clock / 6) % 2;
      fan(c, 0.32, dark ? 16 : 12, 1.3, (b) => {
        tint(c, b, dark ? 14 : 8, 'ring', dark ? null : c.stats, dark ? 0.7 : 1);
        b.drawMachine = (g, shot) => {
          stamp(g, 'ring', shot.k, shot.x, shot.y, 2.5 * shot.r, shot.age * 11);
          for (let i = 0; i < 5; i++) {
            const tip = offsetAt(shot, shot.age * 11 + TAU * i / 5, shot.r);
            stamp(g, dark ? 'dex_fang' : 'star', shot.k, tip.x, tip.y, shot.r * 0.85, i);
          }
        };
      }, 0.05, dark ? 1.35 : 1);
    },
    { paths: colored, push: 24 },
  );
  move(
    'rotomDischarge',
    'Discharge · Rotom',
    'ELECTRIC',
    'shot',
    8,
    1.7,
    'Alterna entre chamas curtas, um círculo de água, cristais de gelo, rajadas em órbita e folhas que voltam.',
    (c) => {
      if (!c.echo) p.appliance = ((p.appliance ?? -1) + 1) % 5;
      const form = p.appliance ?? 0;
      if (form === 3) {
        const count = c.amount + 2;
        for (let i = 0; i < count; i++) {
          earlyOrb(c.key, paintType[5], 'wing', i * TAU / count, 72 * c.size, 5, 18 * c.size, 1.3, 0.4,
            (e, z) => c.hit(e, 0.8, false, z, false, { tag: 5, k: z.k, knockback: 90 }));
        }
        return;
      }
      if (form === 1) {
        const count = c.amount + 5;
        for (let i = 0; i < count; i++) {
          const b = c.fire(clock + TAU * i / count, 0.75, 0, 1, 10);
          b.len = 0.9;
          tint(c, b, 2, 'drop', status('slow', 0.5, 1, 0.4), 0.85, 18);
        }
        return;
      }
      if (form === 4) {
        fan(c, 0.5, 16, 2.5, (b) => {
          tint(c, b, 0, 'leaf', status('poison', 0.3, 3, 0.25));
          Object.assign(b, { pathKey: c.key, returnAt: 0.55, recall: true });
        }, 0);
        return;
      }
      const ice = form === 2;
      fan(c, ice ? 0.34 : 0.22, ice ? 12 : 14, ice ? 1.1 : 0.6, (b) => {
        b.pierce = ice ? 1 : 2;
        if (ice) tint(c, b, 9, 'gem', status('slow', 0.8, 1.4, 0.55), 0.65);
        else tint(c, b, 1, 'flame', status('burn', 0.35, 2.5, 0.3), 0.8);
      });
    },
    { paths: colored, amount: [2, [5, 1]], push: 28 },
  );
  move(
    'forecast',
    'Forecast',
    'NORMAL',
    'orb',
    10,
    1.5,
    'A esfera muda de tipo com o clima. Pode queimar ao sol, atrasar na chuva ou neve e marcar sob neblina.',
    (c) => {
      const [tag, icon, power, ailment] = ({
        sun: [1, 'flame', 1.15, status('burn', 0.4, 2.5, 0.3)],
        rain: [2, 'drop', 1.15, status('slow', 0.5, 1, 0.45)],
        snow: [9, 'gem', 1.15, status('slow', 0.7, 1.3, 0.55)],
        sand: [17, 'coal', 1.15],
        fog: [7, 'orb', 1.05, status('mark', 0.3, 3, 0.15)],
      })[sky?.id] || [10, 'star', 1];
      fan(c, 0.3, 14, 1.3, (b) => tint(c, b, tag, icon, ailment), 0.05, power);
    },
    { paths: colored, push: 26 },
  );
  move(
    'firePunch',
    'Fire Punch',
    'FIRE',
    'strike',
    13,
    1.7,
    'Um soco incandescente à frente, com 30% de chance de causar queimadura.',
    (c) => jab(c, 44, 26),
    { range: 70, tag: 'punch', push: 55, ...status('burn', 0.3, 2.5, 0.3) },
  );
  move(
    'xScissor',
    'X-Scissor',
    'BUG',
    'slash',
    7,
    1.15,
    'As pinças fecham em X com dois cortes bem rápidos.',
    (c) => cross(c, 64),
    { range: 80, tag: 'slice', push: 26 },
  );
  move(
    'orderUp',
    'Order Up',
    'DRAGON',
    'wave',
    10,
    1.7,
    'Uma onda atravessa a horda. Após 36 abates, lança ondas maiores com 50% mais dano por nove segundos.',
    (c) => {
      const wave = p.commandWave ??= { from: kills || 0, until: 0, ready: 0 };
      if (clock >= wave.ready && (kills || 0) - wave.from >= 36) {
        wave.until = clock + 9;
        wave.ready = clock + 29;
      }
      if (clock < wave.ready) wave.from = kills || 0;
      const active = clock < wave.until;
      const b = c.fire(c.a, active ? 1.5 : 1, 0, Infinity, active ? 44 : 28);
      b.len = 1.2;
      b.drawMachine = (g, shot) => {
        for (let i = 0; i < 3; i++) {
          const t = (shot.age * 2 + i / 3) % 1;
          const o = offsetAt(shot, shot.angle, -i * shot.r * 0.48);
          stamp(g, 'ring', i === 1 ? 1 : c.k, o.x, o.y, shot.r * (1 + t), t);
        }
      };
    },
    { push: 40, speed: 150, paths: 'guide trail burst hunter' },
  );
  move(
    'ironTail',
    'Iron Tail',
    'STEEL',
    'slash',
    11,
    1.9,
    'Varre um arco de 264° com a cauda de aço e empurra os inimigos para fora.',
    (c) => sweep(c, 2.3, -2.3, 84, 18, 0.26),
    { range: 102, push: 70 },
  );
  move(
    'eggBomb',
    'Egg Bomb',
    'NORMAL',
    'field',
    12,
    2,
    'Lança ovos por cima da multidão. Eles explodem na posição marcada quando tocam o chão.',
    (c) => aimSpots(c.amount, 420, () => offsetAt(p, c.a, 140), (spot, i) => {
      const delay = 0.5 + 0.08 * i;
      lob(c, spot, delay, 'eventEgg', 19);
      impact(c, spot, 40, delay);
    }),
    { push: 50, amount: [1, [5, 1]] },
  );
  move(
    'acrobatics',
    'Acrobatics',
    'FLYING',
    'dash',
    10,
    1.7,
    'Avança num rasante. Com pelo menos 99% dos PV, causa 40% mais dano.',
    (c) => rush(c, 24, 0.18, p.hp >= 0.99 * p.max ? 1.4 : 1),
    { range: 125, push: 50 },
  );
  move(
    'shadowPunch',
    'Shadow Punch',
    'GHOST',
    'shot',
    10,
    1.35,
    'O punho espectral persegue o alvo. Se ele cair, sai em busca de outro.',
    (c) => fan(c, 0.5, 14, 2.2, (b) => {
      Object.assign(b, { icon: 'eventFist', seeking: true, turnRate: 7, pathKey: c.key });
    }, 0.06),
    { push: 40, speed: 200, pierce: 1, tag: 'punch', paths: 'split burst bounce hunter' },
  );
  move(
    'saltCure',
    'Salt Cure',
    'ROCK',
    'shot',
    6,
    1.5,
    'Atira cristais de sal que podem deixar uma marca. Cada camada aumenta em 12% o dano recebido pelo inimigo.',
    (c) => fan(c, 0.32, 10, 1.2, (b) => { b.icon = 'gem'; }),
    { push: 20, speed: 165, pierce: 1, amount: [2, [5, 1]], ...status('mark', 0.5, 3.5, 0.12) },
  );
  move(
    'psychoCut',
    'Psycho Cut',
    'PSYCHIC',
    'shot',
    8,
    1.3,
    'Arremessa lâminas mentais. Alvos sob um efeito negativo recebem 25% mais dano.',
    (c) => fan(c, 0.28, 12, 1, (b) => {
      b.icon = 'dex_slash';
      b.impact = (e) => c.hit(e, afflicted(e) ? 1.25 : 1, false, b, true);
    }),
    { speed: 220, amount: 2, pierce: 2, push: 24, tag: 'slice', paths: 'guide split cruel bounce' },
  );
  move(
    'poisonFang',
    'Poison Fang',
    'POISON',
    'fang',
    9,
    1.2,
    'Mordida rápida de presas tóxicas, com 60% de chance de aplicar veneno por três segundos.',
    (c) => jab(c, 40, 24),
    { range: 64, push: 26, ...status('poison', 0.6, 3, 0.3) },
  );
  move(
    'icePunch',
    'Ice Punch',
    'ICE',
    'strike',
    12,
    1.6,
    'Desfere um soco gelado. Pode congelar o alvo, que recebe 50% mais dano no próximo golpe.',
    (c) => jab(c, 44, 26),
    { range: 70, tag: 'punch', push: 55, ...status('freeze', 0.15, 1.4) },
  );
  move(
    'spark',
    'Spark',
    'ELECTRIC',
    'dash',
    9,
    1.6,
    'Avança com faíscas. Depois da primeira evolução, deixa uma carga que salta para vizinhos do alvo.',
    (c) => rush(c, 24, 0.18, 1, (e) => {
      if (!p.form || e.hp <= 0) return;
      let next = 0.35;
      const link = earlyField(c.key, c.k, 'star', e, 12, p.form === 1 ? 2.5 : 3.2, null, {
        startHit: Infinity,
        motion(z, t) {
          if (e.hp <= 0 || p.sparkLink !== z) { z.dead = true; return; }
          Object.assign(z, movePoint(e));
          z.angle = 6 * t;
          if (t < next) return;
          next += 0.35;
          effect('ring', e, c.k, 23, 0.2);
          c.hit(e, 0.35, false, z, false, { status: false, knockback: 0 });
          arc(c, e, p.form, 0.35);
        },
      });
      p.sparkLink = link;
    }),
    { range: 114, push: 34, ...status('paralysis', 0.2, 0.8) },
  );
  move(
    'lunge',
    'Lunge',
    'BUG',
    'dash',
    11,
    1.6,
    'Salta contra o inimigo e reduz em 25% o dano de contato dele por três segundos.',
    (c) => rush(c, 24),
    { range: 118, push: 60, ...status('weaken', 1, 3, 0.25) },
  );
  move(
    'electroShot',
    'Electro Shot',
    'ELECTRIC',
    'beam',
    28,
    2.2,
    'Carrega um feixe perfurante por 0,8 s. Na chuva, dispara de imediato e causa 50% mais dano.',
    (c) => {
      const rain = sky?.id === 'rain';
      const wait = rain ? 0 : 0.8;
      if (wait) earlyField(c.key, c.k, null, p, 22, wait, null, {
        startHit: Infinity,
        motion(z) { Object.assign(z, movePoint(p)); },
        paint(g, z) {
          const t = (clock - z.born) / wait;
          stamp(g, 'star', c.k, z.x, z.y, 10 + t * 44, t * 4);
          for (let i = 0; i < 6; i++) {
            const spark = offsetAt(z, i * TAU / 6 + t * 3, 58 * (1 - t));
            stamp(g, 'star', c.k, spark.x, spark.y, 10);
          }
        },
      });
      earlyBeam(c.key, c.k, 'star', p, c.a, 380 * c.size, 20 * c.size, 0.3,
        (e) => c.hit(e, rain ? 1.5 : 1), {
          delay: wait, follow: true,
          paint(g, z) {
            const end = offsetAt(z, c.a, z.span);
            fusionArc(g, z, end, '#fff694');
            g.translate(z.x, z.y);
            g.rotate(c.a);
            rect(g, 0, -z.r, z.span, z.r * 2, '#ffd43a60');
            rect(g, 0, -4, z.span, 8, '#fffbe3');
            for (let x = 0; x < z.span; x += 24) stamp(g, 'star', c.k, x, 0, 22, x + clock * 30);
          },
        });
    },
    { range: 380, push: 40 },
  );
  move(
    'tropKick',
    'Trop Kick',
    'GRASS',
    'slash',
    9,
    1.25,
    'Um chute largo que pode enfraquecer os inimigos à frente por 2,5 s.',
    (c) => sweep(c, -1, 1, 68, 16, 0.16),
    { range: 84, push: 34, tag: false, ...status('weaken', 0.5, 2.5, 0.25) },
  );
  move(
    'powerTrip',
    'Power Trip',
    'DARK',
    'fang',
    10,
    1.3,
    'Cada abate fortalece a mordida em 8%. A sequência perde força após quatro segundos sem abates.',
    (c) => {
      if (!p.tripChain) {
        const chain = p.tripChain = { kills: kills || 0, count: 0, next: Infinity };
        // Os abates contam para a sequência mesmo quando outra técnica deu o último golpe.
        ongoingMove(c.key, Infinity, () => {
          if ((kills || 0) > chain.kills) {
            const cap = [5, 8, 12][p.form] || 5;
            chain.count = Math.min(cap, chain.count + kills - chain.kills);
            chain.kills = kills;
            chain.next = clock + 4.8;
          }
          while (clock >= chain.next && chain.count > 0) {
            chain.count--;
            chain.next += 0.8;
          }
        });
      }
      jab(c, 40, 26, { power: 1 + p.tripChain.count * 0.08 });
    },
    { range: 66, push: 34 },
  );
  move(
    'hammerArm',
    'Hammer Arm',
    'FIGHTING',
    'strike',
    20,
    2.2,
    'Ergue os dois braços e golpeia o chão. O impacto lança os inimigos para longe.',
    (c) => {
      const spot = offsetAt(p, c.a, 52);
      lob(c, spot, 0.18, 'eventFist', 22);
      impact(c, spot, 44, 0.18);
      later(0.18, () => { shake = Math.max(shake || 0, 2); });
    },
    { range: 96, push: 90, tag: 'punch' },
  );
})();

// Quedas, pulsos concêntricos e ações que acompanham um alvo.
const eventArea = (() => {
  function rain(c, point, radius, wait, icon, options = {}) {
    const color = c.k;
    earlyField(c.key, color, null, point, radius * c.size, wait, null, {
      startHit: Infinity,
      paint(g, z) {
        const t = (clock - z.born) / wait;
        const x = z.x + 24 * (1 - t), y = z.y - 110 * (1 - t * t);
        oval(g, z.x, z.y, z.r * t, z.r * 0.38 * t, tones[color][2] + '61');
        for (let i = 1; i <= 3; i++) rect(g, x + i * 1.4, y - 7 * i, 6 - i, 5, tones[color][i]);
        if (icon === 'coin') {
          const width = 4 + 6 * Math.abs(Math.cos(t * 10));
          oval(g, x, y, width, 11, '#a0651f');
          oval(g, x, y - 2, width, 10, '#ffe460');
          rect(g, x - 1, y - 7, 3, 9, '#fffead');
        } else stamp(g, icon, color, x, y, 42, Math.PI);
      },
    });
    eventKit.impact(c, point, radius, wait, { ...options, silent: true });
  }
  function pulse(c, radius, time, power = 1, icon, knockback) {
    const reach = radius * c.size;
    earlyRing(c.key, c.k, 12, reach, time, (e, z) => {
      c.hit(e, power, false, z, false, { knockback });
    }, {
      paint(g, z) {
        const color = tones[c.k][3];
        disk(g, z.x, z.y, z.r, color + '24');
        for (let i = 0; i < 10; i++) {
          const a = i * TAU / 10 + (clock - z.born) * 1.8;
          pulseArc(g, z.x, z.y, z.r, a, a + 0.52, color, 3);
          const point = offsetAt(z, a, z.r);
          if (icon === 'note') {
            disk(g, point.x, point.y, 4, '#ffb2ed');
            rect(g, point.x + 2, point.y - 12, 2, 12, '#fff2fa');
            rect(g, point.x + 3, point.y - 12, 5, 3, '#fff2fa');
          } else if (icon) stamp(g, icon, c.k, point.x, point.y, 17, a);
        }
      },
    });
  }
  return { rain, pulse };
})();

;(() => {
  const { move, status, jab, sweep, rush, lob, fan, aimSpots, impact } = eventKit;
  const { rain, pulse } = eventArea;
  move(
    'sludge',
    'Sludge',
    'POISON',
    'field',
    9,
    1.5,
    'Arremessa lodo sobre vários inimigos. A explosão causa o dobro do dano em quem já estiver envenenado.',
    (c) => aimSpots(c.amount, 400, (i) => offsetAt(p, c.a, 108 + i * 32), (spot, i) => {
      const flight = 0.42 + i * 0.07;
      lob(c, spot, flight, 'drop');
      impact(c, spot, 32, flight, { power: (e) => e.poison?.until > clock ? 2 : 1 });
    }),
    { push: 30, amount: [2, [6, 1]], ...status('poison', 0.4, 3, 0.3) },
  );
  move(
    'furyAttack',
    'Fury Attack',
    'NORMAL',
    'strike',
    6,
    1.15,
    'Ataca com o chifre em rápida sequência. Após a primeira estocada, alterna golpes à esquerda e à direita.',
    (c) => {
      for (let i = 0; i < c.amount; i++) {
        const dir = c.a + (i ? (i % 2 ? -0.28 : 0.28) : 0);
        jab(c, 44, 22, { dir, delay: i * 0.09, life: 0.16, active: 0.08, icon: 'drillTip' });
      }
    },
    { range: 66, push: 22, amount: [3, [5, 1]] },
  );
  move(
    'moonlight',
    'Moonlight',
    'FAIRY',
    'star',
    9,
    1.7,
    'A luz aumenta com o tempo e os abates. Durante a lua cheia, um raio extra cai e cada acerto cura 1% dos PV máximos.',
    (c) => {
      const moon = p.moonPhase ??= { at: clock, kills: kills || 0, until: 0 };
      if (clock >= moon.until && (clock - moon.at) * 2 + ((kills || 0) - moon.kills) * 1.5 >= 100 - 10 * p.form) {
        moon.until = clock + 5 + p.form;
        moon.at = moon.until;
        moon.kills = kills || 0;
      }
      const full = clock < moon.until;
      aimSpots(c.amount + Number(full), 400, (i) => offsetAt(p, c.a, 80 + i * 36), (spot, i) => {
        const delay = 0.38 + 0.06 * i;
        impact(c, spot, 30, delay, { after: () => { if (full && !c.echo) heal(p.max * 0.01); } });
        earlyField(c.key, c.k, null, spot, 30 * c.size, 0.34, null, {
          delay, startHit: Infinity,
          paint(g, z) {
            const age = (clock - z.born) / 0.34;
            const width = z.r * (1 - age * age);
            rect(g, z.x - width, z.y - 126, 2 * width, 126, full ? '#fff8a660' : '#ffbfe869');
            rect(g, z.x - width / 3, z.y - 126, 2 * width / 3, 126, '#fffdddab');
            stamp(g, 'star', c.k, z.x, z.y - 126 + 120 * age, 24, age * 4);
          },
        });
      });
    },
    { amount: 2, push: 30 },
  );
  move(
    'dive',
    'Dive',
    'WATER',
    'field',
    11,
    2,
    'Mergulha por 0,3 s e faz jorrar água sob os inimigos. Caminhar carrega a corrente e amplia os gêiseres.',
    (c) => {
      p.inv = Math.max(p.inv || 0, 0.3);
      const walked = p.expedition?.distance ?? p.trainingWalked ?? 0;
      const full = walked - (p.lastDive || 0) >= 1620;
      if (!p.moving && clock - (p.standingSince ?? clock) >= 0.5 && !c.echo) p.lastDive = walked;
      effect('ring', p, c.k, 28, 0.3);
      aimSpots(c.amount, 380, (i) => offsetAt(p, c.a, 92 + i * 40), (point, i) => {
        const delay = 0.3 + i * 0.07;
        impact(c, point, full ? 45 : 36, delay, { power: full ? 1.5 : 1 });
        for (let side = -1; side <= 1; side++) {
          earlyField(c.key, c.k, 'drop', point, 12, 0.42, null, {
            delay, startHit: Infinity,
            motion(z, t) {
              z.x = point.x + side * t * 72;
              z.y = point.y - Math.sin(t * Math.PI / 0.42) * (side ? 45 : 69) * (full ? 1.25 : 1);
            },
          });
        }
      });
    },
    { push: 60, amount: [2, [6, 1]], ...status('slow', 0.5, 1, 0.3) },
  );
  move(
    'clangingScales',
    'Clanging Scales',
    'DRAGON',
    'wave',
    9,
    1.8,
    'Emite uma onda de escamas. Com 70% dos PV ou mais, aumenta o alcance por dez segundos a cada 26 s.',
    (c) => {
      if (p.hp >= 0.7 * p.max && !(p.scaleSoul > clock - 26)) p.scaleSoul = clock;
      pulse(c, p.scaleSoul > clock - 10 ? 119.6 : 92, 0.3, 1, 'gem');
    },
    { range: 92, tag: 'sound', push: 60 },
  );
  move(
    'dualChop',
    'Dual Chop',
    'DRAGON',
    'slash',
    7,
    1.2,
    'Ataca dos dois lados. Na forma final, evitar danos carrega um golpe que finaliza selvagens com até 20% dos PV.',
    (c) => {
      const dance = p.chopDance ??= { since: clock, lastHit: -1 };
      const last = p.recentHits?.at(-1)?.at;
      if (last > dance.since && last > dance.lastHit) {
        dance.since = last - Math.floor((last - dance.since) / 7) * 3.5;
        dance.lastHit = last;
      }
      if (p.form >= 2 && clock - dance.since >= 17.5) {
        dance.since = clock;
        jab(c, 52, 48, {
          life: 0.32, icon: 'dex_fang',
          contact(e) {
            const finish = !e.big && e.hp <= e.max * 0.2;
            c.hit(e, e.big ? 3.52 : 2.2, false, p, false, { knockback: c.stats.knockback * 3 });
            if (finish && e.hp > 0) damage(e, e.hp + 1, c.k, false, false, null);
          },
        });
        return;
      }
      jab(c, 36, 24, { dir: c.a - 0.35, life: 0.2 });
      jab(c, 36, 24, { dir: c.a + 0.35, life: 0.2, delay: 0.12 });
    },
    { range: 60, push: 30 },
  );
  move(
    'sing',
    'Sing',
    'NORMAL',
    'wave',
    4,
    2.6,
    'Espalha uma canção de ninar em círculo. Pode adormecer os alvos por 1,8 s. O dano seguinte os acorda.',
    (c) => {
      const water = !p.training && terrainSurface(p.x, p.y) !== 'land';
      pulse(c, water ? 172.8 : 128, 0.3, 1, 'note');
    },
    { range: 128, push: 10, tag: 'sound', ...status('sleep', 0.55, 1.8) },
  );
  move(
    'beatUp',
    'Beat Up',
    'DARK',
    'slash',
    5,
    1.5,
    'Duas garras golpeiam em sequência. Cada três abates rápidos acrescentam um golpe, até cinco no total.',
    (c) => {
      if (!p.packHunt) {
        const pack = p.packHunt = { kills: kills || 0, streak: 0, at: clock };
        ongoingMove(c.key, Infinity, () => {
          if (clock - pack.at > 2.2) pack.streak = 0;
          if ((kills || 0) > pack.kills) {
            pack.streak = Math.min(p.form ? 10 : 6, pack.streak + kills - pack.kills);
            pack.kills = kills;
            pack.at = clock;
          }
        });
      }
      const hunt = p.packHunt;
      const count = Math.min(5, 2 + Math.floor(hunt.streak / 3));
      const foes = earlyTargets(count, 260);
      for (let i = 0; i < count; i++) {
        const spot = movePoint(foes[i] || foes[0] || c.target);
        impact(c, spot, 20, i * 0.07, {
          silent: true, active: 0.06, icon: 'dex_slash', style: 'cut',
          after(e) { if (p.form && runRandom() < 0.3) slowFoe(e, 1.2, 0.4); },
        });
      }
    },
    { range: 260, amount: 3, tag: false, push: 16, paths: 'cruel echo execute burst' },
  );
  move(
    'hornAttack',
    'Horn Attack',
    'NORMAL',
    'strike',
    14,
    1.9,
    'O chifre arremessa um selvagem para a frente. O corpo lançado também atinge quem estiver no caminho.',
    (c) => jab(c, 40, 24, {
      icon: 'drillTip',
      after(e) { earlyToss(c.key, e, c.k, 240, c.hit); },
    }),
    { range: 64, push: 40 },
  );
  move(
    'shadowSneak',
    'Shadow Sneak',
    'GHOST',
    'shot',
    9,
    1.4,
    'Uma sombra corre rente ao chão, atravessando os inimigos no trajeto.',
    (c) => fan(c, 0.35, 18, 1.1, (b) => {
      b.drawMachine = (g, shot) => {
        oval(g, shot.x, shot.y, shot.r * 1.5, shot.r * 0.7, '#1f1238b8');
        stamp(g, 'orb', 3, shot.x, shot.y - 4, shot.r * 1.7, clock * 5);
      };
    }, 0.06),
    { push: 30, pierce: 2, speed: 230 },
  );
  move(
    'ominousWind',
    'Ominous Wind',
    'GHOST',
    'orb',
    6,
    2.4,
    'Chamas espectrais vagam ao redor do parceiro. Cada chama pode atingir o mesmo alvo a cada meio segundo.',
    (c) => {
      for (let i = 0; i < c.amount; i++) {
        let dir = i === 0 ? c.a : runRandom() * TAU, last = 0;
        earlyField(c.key, c.k, 'flame', p, 16 * c.size, c.duration,
          (e, z) => c.hit(e, 1, false, z), {
            interval: 0.5,
            motion(z, t) {
              const dt = t - last;
              last = t;
              dir += (runRandom() - 0.5) * 10 * dt;
              if (dist(p, z) > 160) {
                const turn = angle(z, p) - dir;
                dir += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, 4 * dt);
              }
              Object.assign(z, offsetAt(z, dir, 140 * dt));
              z.angle = Math.sin(t * 11) * 0.2;
            },
            paint(g, z) {
              for (let j = 2; j >= 0; j--) {
                const tail = offsetAt(z, dir, -j * 11);
                stamp(g, 'flame', c.k, tail.x, tail.y, z.r * (2 - 0.6 * j), z.angle);
              }
            },
          });
      }
    },
    { range: 160, push: 20, amount: [2, [6, 1]], duration: 2.6 },
  );
  move(
    'poisonJab',
    'Poison Jab',
    'POISON',
    'strike',
    10,
    1.4,
    'Envenena ou consome o veneno para causar 90% do dano restante de até quatro segundos. Cinco consumos liberam uma onda.',
    (c) => jab(c, 40, 22, {
      life: 0.2,
      contact(e) {
        const poison = e.poison;
        if (!(poison?.until > clock)) return c.hit(e);
        c.hit(e, 1, false, p, false, { status: false });
        if (e.hp <= 0) return;
        const seconds = Math.min(4, poison.until - clock);
        const dps = 2 * poison.stacks * poison.power * (1 + 0.2 * (p.toxin || 0));
        e.poison = null;
        damage(e, seconds * 0.9 * dps, 0, false, false, null);
        p.poisonSacs = (p.poisonSacs || 0) + 1;
        if (p.poisonSacs === 5) {
          p.poisonSacs = 0;
          pulse(c, p.form ? 128 : 96, 0.3, 22 / c.stats.damage, 'drop');
        }
      },
    }),
    { range: 62, push: 40, tag: 'punch', ...status('poison', 0.5, 3, 0.3) },
  );
  move(
    'teatime',
    'Teatime',
    'NORMAL',
    'field',
    7,
    3,
    'Derrama chá quente por 3,2 s. As poças podem queimar os inimigos e curam 1,2% dos seus PV por segundo enquanto você pisa nelas.',
    (c) => {
      const count = p.form ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const point = offsetAt(p, clock * 0.7 + i * TAU / count, 52 * c.size);
        point.y = p.y + (point.y - p.y) * 0.7;
        let last = clock;
        earlyField(c.key, paintType[7], null, point, 26 * c.size, 3.2, (e, z) => {
          c.hit(e, 0.65, false, z, false, { tag: 7, k: z.k });
          attackStatus(e, status('burn', 0.15, 2, 0.2), 0.65 * c.stats.damage * (c.echo ? 0.5 : 1));
        }, {
          pool: true, interval: 0.5,
          motion(z) {
            if (!c.echo && dist(p, z) <= z.r && p.teaSip !== clock) {
              p.teaSip = clock;
              heal((clock - last) * 0.012 * p.max);
            }
            last = clock;
          },
          paint(g, z) {
            oval(g, z.x, z.y, z.r, z.r * 0.8, '#371541ab');
            oval(g, z.x, z.y, z.r * 0.9, z.r * 0.7, '#b38056a0');
            for (let j = -1; j <= 1; j++) {
              const t = (clock * 1.2 + j * 0.25) % 1;
              disk(g, z.x + j * 9 + 3 * Math.sin(t * 7), z.y - 5 - 24 * t, 3 - 2 * t, '#fff2d5aa');
            }
          },
        });
      }
    },
    { range: 78, amount: 3, duration: 2.5, push: 0 },
  );
  move(
    'falseSurrender',
    'False Surrender',
    'DARK',
    'strike',
    12,
    1.7,
    'Finge se render e golpeia o local marcado após 0,22 s. Pode confundir os inimigos que estiverem na área.',
    (c) => {
      if (!p.mischief) {
        const stage = p.mischief = { meter: 0, next: clock, until: 0 };
        ongoingMove(c.key, Infinity, () => {
          if (clock < stage.next) return;
          stage.next += 0.5;
          const vexed = en.filter((e) => e.hp > 0 && dist(e, p) <= 260 &&
            (e.confusedUntil > clock || e.weaken?.until > clock));
          stage.meter += Math.min(4, vexed.length);
          if (stage.meter < 30) return;
          stage.until = clock + 8;
          stage.next = stage.until + 10;
          stage.meter = 0;
        });
      }
      earlyTargets(p.mischief.until > clock ? 2 : 1, 240).forEach((e, i) => {
        impact(c, movePoint(e), 20, 0.22 + i * 0.1, { icon: 'dex_slash', active: 0.06, style: 'cut' });
      });
    },
    { range: 240, push: 40, ...status('confuse', 0.35, 2.5) },
  );
  move(
    'nuzzle',
    'Nuzzle',
    'ELECTRIC',
    'dash',
    8,
    1.5,
    'Dá um pulinho e encosta as bochechas carregadas no alvo. Pode paralisá-lo por um segundo.',
    (c) => rush(c, 22, 0.16),
    { range: 99, push: 30, ...status('paralysis', 0.35, 1) },
  );
  move(
    'steelWing',
    'Steel Wing',
    'STEEL',
    'slash',
    9,
    1.5,
    'Varre a frente com asas de aço. Atingir três inimigos de uma só vez endurece a defesa por um instante.',
    (c) => {
      let count = 0;
      sweep(c, -1.1, 1.1, 80, 16, 0.2, (e) => {
        c.hit(e);
        if (++count === 3 && (p.guardUntil || 0) < clock + 0.7) {
          const prior = p.steelGuard?.until === p.guardUntil && p.steelGuard ? p.steelGuard.prior : p.guardUntil || 0;
          p.steelGuard = { prior, until: clock + 0.7 };
          p.guardUntil = p.steelGuard.until;
        }
      });
    },
    { tag: false, range: 96, push: 40 },
  );
  move(
    'thunderPunch',
    'Thunder Punch',
    'ELECTRIC',
    'strike',
    12,
    1.6,
    'Além do soco, descarrega eletricidade no inimigo próximo. A forma final atinge até dois com a descarga.',
    (c) => {
      jab(c, 40, 24);
      for (const e of earlyTargets(p.form >= 2 ? 2 : 1, 152)) {
        const point = movePoint(e);
        earlyField(c.key, c.k, null, point, 4, 0.16, null, {
          startHit: Infinity, paint: (g) => fusionArc(g, p, point, '#fff78a'),
        });
        impact(c, point, (e.r + 6) / c.size, 0, { active: 0.05, power: 0.5, knockback: 20 });
      }
    },
    { range: 64, push: 50, tag: 'punch', ...status('paralysis', 0.3, 1) },
  );
  move(
    'flameBurst',
    'Flame Burst',
    'FIRE',
    'shot',
    10,
    1.5,
    'Dispara uma bola de fogo que se rompe no primeiro impacto e espalha chamas ao redor.',
    (c) => fan(c, 0.3, 14, 1.3, (b) => {
      b.icon = 'flame';
      const direct = b.impact;
      b.impact = (e) => {
        direct(e);
        impact(c, movePoint(e), 44 / c.size, 0, { power: 0.5, active: 0.06, exclude: e, icon: 'flame' });
      };
    }),
    { push: 30, pierce: 1, speed: 190, ...status('burn', 0.25, 2.5, 0.3) },
  );
  move(
    'bugBite',
    'Bug Bite',
    'BUG',
    'fang',
    7,
    1.1,
    'Uma mordida veloz. O parceiro evoluído dá uma segunda mordida logo em seguida.',
    (c) => {
      jab(c, 32, 20, { life: 0.18 });
      if (p.form && p.id !== 292) jab(c, 36, 20, { life: 0.18, delay: 0.1, dir: c.a + 0.3 });
    },
    { range: 52, push: 20 },
  );
  move(
    'transform',
    'Transform',
    'NORMAL',
    'star',
    10,
    4.5,
    'Copia o tipo do inimigo mais forte nas proximidades e ataca em pequenas áreas. A cópia visual acompanha você por 14 s.',
    (c) => {
      const list = earlyTargets(Infinity, 360);
      const weight = (e) => e.big || e.legend ? 3 : e.elite || e.alpha ? 2 : 1;
      const model = list.reduce((best, e) => !best || weight(e) > weight(best) ? e : best, null);
      if (!model) return;
      const tag = model.types?.[0] ?? 10;
      const color = paintType[tag];
      const source = { id: model.id, angle: angle(p, model), moving: true, walk: 0 };
      if (p.eventCopy) p.eventCopy.dead = true;
      p.eventCopy = earlyField(c.key, color, null, p, 22, 14, null, {
        startHit: Infinity,
        motion(z, t) {
          source.walk = t;
          Object.assign(z, offsetAt(p, source.angle + Math.PI * 0.66, 34));
        },
        paint(g, z) {
          g.globalAlpha *= 0.75;
          oval(g, z.x, z.y + 6, 17, 7, tones[color][2] + '99');
          if (source.id) draw(g, source.id, z.x, z.y - 9, 37, source);
          else stamp(g, 'orb', color, z.x, z.y, 28);
        },
      });
      const targets = [model, ...list.filter((e) => e !== model && dist(p, e) <= 320)];
      targets.slice(0, c.amount).forEach((foe, i) => {
        impact(c, movePoint(foe), 28, i * 0.08, { k: color, tag, icon: 'orb' });
      });
    },
    { range: 360, push: 40, amount: [1, [5, 1], [8, 1]], duration: 1.45 },
  );
  move(
    'razorWind',
    'Razor Wind',
    'NORMAL',
    'shot',
    9,
    1.7,
    'Mira as lâminas em um alvo marcado e causa 30% mais dano contra marcas ativas.',
    (c) => {
      const marked = earlyTargets(Infinity, 480).find((e) => e.mark?.until > clock);
      if (marked) c.a = angle(p, marked);
      fan(c, 0.22, 16, 1.1, (b) => {
        b.icon = 'dex_slash';
        b.impact = (e) => c.hit(e, e.mark?.until > clock ? 1.3 : 1, false, b, true);
      });
    },
    { amount: [2, [5, 1]], speed: 210, pierce: 2, push: 24, tag: 'slice' },
  );
  move(
    'makeItRain',
    'Make It Rain',
    'STEEL',
    'storm',
    7,
    2,
    'Derruba moedas sobre os inimigos. Cada moeda coletada aumenta o dano em 0,12%, até 160% de bônus.',
    (c) => {
      const power = 1 + Math.min(1.6, (p.expedition?.coins ?? p.coins ?? 0) * 0.0012);
      const foes = earlyTargets(Infinity, 400).filter(inSight);
      for (let i = 0; i < c.amount + (p.form ? 2 : 0); i++) {
        const foe = earlyAim(foes) || { x: p.x + runRandom() * 240 - 120, y: p.y + runRandom() * 176 - 88 };
        const spot = { x: foe.x + runRandom() * 32 - 16, y: foe.y + runRandom() * 24 - 12 };
        rain(c, spot, 18, 0.3 + 0.06 * i, 'coin', { power });
      }
    },
    { amount: 4, push: 16 },
  );
  move(
    'viseGrip',
    'Vise Grip',
    'NORMAL',
    'fang',
    14,
    1.5,
    'Fecha as mandíbulas na direção do alvo e pode atrasá-lo. Na forma final, também morde do lado oposto.',
    (c) => {
      const h = Math.cos(c.a) * 40, v = Math.sin(c.a) * 28;
      const distance = Math.hypot(h, v);
      const dir = Math.atan2(v, h);
      for (let i = 0; i <= (p.form === 2 ? 1 : 0); i++) {
        jab(c, distance, 36, { dir: dir + i * Math.PI, life: 0.24, active: 0.08, delay: 0.1 });
      }
    },
    { range: 76, push: 60, ...status('slow', 0.6, 1.2, 0.5) },
  );
})();

;(() => {
  const { move, status, jab, sweep, fan, rush, impact, aimSpots } = eventKit;
  const { pulse, rain } = eventArea;
  // Abrir uma luta com os fósseis: o fator é avaliado no instante do toque.
  // Se outro golpe atingir antes, o alvo já não conta como ileso.
  function firstStrike(c, water) {
    const fresh = earlyTargets(Infinity, 300).find((e) => e.hp >= e.max);
    if (fresh) c.a = angle(p, fresh);
    rush(c, water ? 26 : 24, 0.2, (e) => e.hp >= e.max ? 2 : 1, (e) => {
      if (water) effect('ring', e, c.k, 31, 0.17);
      else effect('beam', p, c.k, dist(e, p), 0.18, angle(p, e), 5);
    });
  }
  move(
    'wingAttack',
    'Wing Attack',
    'FLYING',
    'slash',
    10,
    1.3,
    'Bate as duas asas de uma vez, acertando duas vezes os inimigos no centro do ataque.',
    (c) => {
      for (const side of [-1.2, 1.2]) sweep(c, side, 0, 80, 16, 0.16);
    },
    { range: 96, push: 50 },
  );
  move(
    'spikeCannon',
    'Spike Cannon',
    'NORMAL',
    'shot',
    5,
    1.2,
    'Lança espinhos em leque. Quando quatro inimigos cercam o parceiro, a carapaça solta dois espinhos extras por rajada.',
    (c) => {
      if (!(p.spikeShell?.ready > clock) && earlyTargets(4, 128).length === 4) {
        p.spikeShell = { ready: clock + (p.form ? 14 : 18), until: clock + (p.form ? 8 : 6) };
      }
      if (p.spikeShell?.until > clock) c.amount += 2;
      fan(c, 0.2, 8, 1.1, (b) => { b.icon = 'drillTip'; }, 0.04);
    },
    { amount: [3, [5, 1]], speed: 230, pierce: 1, push: 18 },
  );
  move(
    'ingrain',
    'Ingrain',
    'GRASS',
    'field',
    9,
    1.6,
    'Raízes brotam sob os alvos e os deixam lentos. Fique parado para aumentar o dano e o alcance das raízes.',
    (c) => {
      const rooted = !p.moving && clock - (p.standingSince ?? clock) >= 0.7;
      aimSpots(c.amount, 400, (i) => {
        const a = i * TAU / c.amount;
        return { x: p.x + 100 * Math.cos(a), y: p.y + 70 * Math.sin(a) };
      }, (point, i) => {
        impact(c, point, rooted ? 36 : 28, 0.35 + i * 0.07, { power: rooted ? 1.3 : 1, style: 'root' });
      });
    },
    { amount: [2, [5, 1]], push: 10, ...status('slow', 1, 1.2, 0.5) },
  );
  move(
    'crushClaw',
    'Crush Claw',
    'NORMAL',
    'slash',
    11,
    1.35,
    'Cada corte conectado em até 2,6 s fortalece o próximo em 15%. Após evoluir, cinco acertos carregam um corte em cruz.',
    (c) => {
      const links = p.crushChain?.until > clock ? p.crushChain.links : 0;
      if (p.form && links >= 5) {
        p.crushChain = null;
        pulse(c, 116, 0.14, 2.2, 'dex_slash', 1.6 * c.stats.knockback);
        effect('cut', p, c.k, 86 * c.size, 0.3, c.a, 24);
        effect('cut', p, c.k, 86 * c.size, 0.3, c.a + Math.PI, 24);
      } else {
        sweep(c, -0.9, 0.9, 64, 18, 0.14, (e) => {
          c.hit(e, 1 + 0.15 * links);
          if (!c.echo) p.crushChain = { links: Math.min(p.form ? 5 : 4, links + 1), until: clock + 2.6 };
        });
      }
    },
    { range: 82, push: 40, ...status('mark', 0.5, 3, 0.1) },
  );
  move(
    'boltBeak',
    'Bolt Beak',
    'ELECTRIC',
    'dash',
    10,
    1.6,
    'Avança de bico em riste em direção ao alvo ileso mais próximo. Causa o dobro do dano no primeiro acerto.',
    (c) => firstStrike(c, false),
    { range: 136, push: 46, tag: 'bite' },
  );
  move(
    'icicleCrash',
    'Icicle Crash',
    'ICE',
    'storm',
    10,
    1.7,
    'Derruba pingentes de gelo sobre os inimigos. Congela os que estiverem com a vida cheia no impacto.',
    (c) => aimSpots(c.amount, 420, (i) => {
      const point = offsetAt(p, c.a, 120);
      return offsetAt(point, c.a + Math.PI / 2, (i - (c.amount - 1) / 2) * 48);
    }, (spot, i) => {
      rain(c, spot, 26, 0.4 + i * 0.06, 'eventShard', {
        contact(e, z) {
          const fresh = e.hp >= e.max;
          c.hit(e, 1, false, z);
          if (fresh) freezeFoe(e, 1.4);
        },
      });
    }),
    { amount: [2, [5, 1]], push: 30 },
  );
  move(
    'fishiousRend',
    'Fishious Rend',
    'WATER',
    'dash',
    11,
    1.5,
    'Salta sobre a presa ilesa mais próxima. A mordida tem uma área larga e causa dano dobrado em alvos com PV cheios.',
    (c) => firstStrike(c, true),
    { range: 146, push: 40, tag: 'bite' },
  );

  move(
    'cometPunch',
    'Comet Punch',
    'NORMAL',
    'strike',
    5,
    1.1,
    'Uma sucessão de socos rápidos intercala o punho esquerdo e o direito.',
    (c) => {
      for (let i = 0; i < c.amount; i++) {
        const dir = c.a + (i ? (i % 2 ? -0.35 : 0.35) : 0);
        jab(c, 36 + i % 3 * 4, 20, { dir, delay: i * 0.07, active: 0.07, life: 0.16 });
      }
    },
    { range: 56, push: 12, amount: [3, [5, 1]], tag: 'punch' },
  );
  move(
    'stormThrow',
    'Storm Throw',
    'FIGHTING',
    'strike',
    13,
    1.6,
    'Lança selvagens para trás e causa 60% mais dano em alvos marcados. O corpo arremessado também acerta outros inimigos.',
    (c) => jab(c, 40, 26, {
      active: 0.07, life: 0.26,
      contact(target) {
        c.hit(target, target.mark?.until > clock ? 1.6 : 1);
        if (target.big || target.hp <= 0 || p.training) return;
        startPush(target, angle(target, p), 340 * 0.22 / (target.mass || 1));
        earlyField(c.key, c.k, null, target, target.r, 0.18,
          (e, z) => c.hit(e, 0.7, false, z, false, { knockback: 0 }), {
            motion(z) {
              Object.assign(z, movePoint(target));
              if (!target.push || target.hp <= 0) z.dead = true;
            },
            touch: (e, z) => e !== target && dist(e, z) <= z.r + e.r,
          });
      },
    }),
    { range: 66, push: 0 },
  );
  move(
    'airCutter',
    'Air Cutter',
    'FLYING',
    'shot',
    8,
    1.35,
    'Dispara lâminas de ar em leque. Cada uma pode cortar dois alvos.',
    (c) => fan(c, 0.3, 12, 1, (b) => { b.icon = 'dex_slash'; }, 0.04),
    { amount: [2, [5, 1]], speed: 230, pierce: 2, push: 20, tag: 'slice' },
  );
  move(
    'drillRun',
    'Drill Run',
    'GROUND',
    'dash',
    5,
    1.9,
    'Perfura a multidão em linha reta. A broca causa acertos repetidos durante o percurso.',
    (c) => {
      const time = p.form ? 0.34 : 0.28;
      const drill = earlyField(c.key, c.k, 'drillTip', p, 24 * c.size, time + 0.06,
        (e, z) => c.hit(e, 1, false, z), {
          interval: 0.08,
          motion(z, t) {
            Object.assign(z, movePoint(p));
            z.angle = t * 41;
          },
          paint(g, z) {
            for (let i = 2; i >= 0; i--) {
              const spot = offsetAt(z, c.a, 14 - 14 * i);
              stamp(g, 'drillTip', c.k, spot.x, spot.y, z.r * (2 - 0.35 * i), z.angle + i);
            }
          },
        });
      moveLunge(c.a, c.stats.speed * unitScale * time, {
        time, inv: Math.max(time, 0.3), radius: 24 * c.size,
        hit(e) {
          if (drill.hits.get(e) > clock) return;
          drill.hits.set(e, clock + 0.08);
          c.hit(e);
        },
        done() {
          p.eventLanding = { at: clock, key: c.key };
          burst(p.x, p.y, c.k, 38 * c.size, 12);
        },
      });
    },
    { range: 186, push: 26 },
  );
  move(
    'hyperVoice',
    'Hyper Voice',
    'NORMAL',
    'wave',
    7,
    1.9,
    'Entoa um grito contínuo. Ondas sonoras se expandem ao redor do parceiro a cada 0,13 s.',
    (c) => multiple(c.amount, 0.13, () => pulse(c, 116, 0.3, 1, 'note')),
    { range: 116, amount: [2, [5, 1]], push: 46, tag: 'sound' },
  );

  function jump(c, high) {
    const foe = earlyTargets(1, high ? 250 : 340 * c.size)[0];
    if (!foe) {
      if (high) jab(c, 36, 22, { power: 0.5, icon: 'dex_strike' });
      return;
    }
    const target = movePoint(foe);
    const distance = dist(p, target);
    const time = high ? 0.3 : clamp(distance / (c.stats.speed * unitScale), 0.05, 0.28);
    const dir = angle(p, target);
    effect('mark', target, c.k, (high ? 32 : 52) * c.size, time);
    earlyField(c.key, c.k, 'dex_dash', p, 20, time, null, {
      startHit: Infinity,
      motion(z, t) {
        z.x = p.x;
        z.y = p.y - Math.sin(t * Math.PI / time) * (high ? 40 : 22);
        z.angle = dir;
      },
    });
    moveLunge(dir, distance, {
      time, inv: time + (high ? 0.1 : 0.3), radius: 16,
      hit: high ? null : (e) => c.hit(e, 0.4, false, p, false, { knockback: c.stats.knockback * 0.5 }),
      done() {
        p.eventLanding = { at: clock, key: c.key };
        const strength = high ? 1 + 0.05 * (p.highKickChain || 0) : 1;
        let landed = false;
        impact(c, target, high ? 32 : 52, 0, {
          active: high ? 0.1 : 0.08, power: strength, icon: 'eventBoot',
          after() { landed = true; },
        });
        if (high && !c.echo) later(0.12, () => {
          p.highKickChain = landed ? Math.min(p.form ? 5 : 3, (p.highKickChain || 0) + 1) : 0;
          if (!landed && p.hp > 1) p.hp = Math.max(1, p.hp - Math.round(0.06 * p.max));
        }, c.key);
      },
    });
  }
  move(
    'highJumpKick',
    'High Jump Kick',
    'FIGHTING',
    'dash',
    22,
    2.1,
    'Salta para acertar uma joelhada. Cada acerto seguido concede 5% de dano. Errar quebra a sequência e custa 6% dos PV máximos.',
    (c) => jump(c, true),
    { range: 250, push: 80 },
  );
  move(
    'magnitude',
    'Magnitude',
    'GROUND',
    'wave',
    13,
    2,
    'Provoca um tremor de magnitude 4 a 10. Quanto maior o número, maior a fissura, o dano e o empurrão.',
    ({ key, k, size, hit, a, stats }) => {
      const level = 4 + Math.floor(runRandom() * 7),
        force = (level - 4) / 6;
      const reach = (48 + 56 * force) * size;
      const point = movePoint(p);
      const riftSize = (reach - 16) / 144;
      earlyField(key, k, null, point, reach, 0.5, null, {
        startHit: Infinity,
        paint(g, z) {
          g.save();
          paintRift(g, z);
          g.restore();
          const front = 16 + (reach - 16) * Math.min(1, (clock - z.born) / 0.2);
          const color = level >= 8 ? '#ff8249' : level >= 6 ? '#ffcb62' : '#d3b78c';
          for (let i = 0; i <= Math.floor((level - 4) / 2); i++) {
            const radius = front - i * 8;
            if (radius < 3) continue;
            for (let j = 0; j < 8; j++) {
              const angle = j * TAU / 8 + i * 0.4;
              pulseArc(g, point.x, point.y, radius, angle, angle + 0.6, color, 2);
            }
          }
        },
        size: riftSize,
        duration: 0.2,
        count: 1,
        direction: a,
        up: false,
        visualSeed: Math.round(clock * 90) ^ level,
      });
      earlyRing(
        key,
        k,
        16,
        reach,
        0.2,
        (e, z) =>
          hit(e, 0.55 + 0.95 * force, false, z, false, { knockback: stats.knockback * (0.6 + 0.8 * force) }),
        { fixed: true },
      );
      if (level >= 8) shake = Math.max(shake || 0, level - 5);
    },
    { range: 48, push: 60 },
  );
  move(
    'dizzyPunch',
    'Dizzy Punch',
    'NORMAL',
    'strike',
    8,
    1.2,
    'Dois socos que podem confundir. Logo depois de um salto ou investida, o contragolpe é mais forte e garante confusão nos selvagens.',
    (c) => {
      const boosted = p.eventLanding?.at > clock - 4 && !p.eventLanding.used;
      if (boosted && !c.echo) p.eventLanding.used = true;
      const scale = boosted ? 1.3 : 1;
      for (let i = 0; i < 2; i++) {
        jab(c, 36 * scale, 22 * scale, {
          dir: c.a + (i ? 0.35 : -0.35), delay: i * 0.09, life: 0.2, active: 0.08,
          power: boosted ? 1.8 : 1, status: !boosted,
          after(e) { if (boosted) confuseFoe(e, 2.4); },
        });
      }
    },
    { range: 58, tag: 'punch', push: 30, ...status('confuse', 0.2, 1.6) },
  );
  move(
    'fairyWind',
    'Fairy Wind',
    'FAIRY',
    'shot',
    6,
    1.15,
    'Dispara uma brisa de três rajadas cintilantes que atravessam até dois alvos cada.',
    (c) => fan(c, 0.28, 12, 0.55, (b) => {
      b.icon = 'star';
      b.drawMachine = (g, shot) => {
        pulseArc(g, shot.x, shot.y, shot.r, shot.angle - 1.4, shot.angle + 1.4, '#ffbee9', 4);
        for (let i = 0; i < 3; i++) {
          const light = offsetAt(shot, shot.angle + Math.PI + 0.4 * Math.sin(i + clock * 5), i * 12);
          stamp(g, 'star', c.k, light.x, light.y, (1.8 - i * 0.5) * shot.r, shot.age * 5);
        }
      };
    }, 0.04),
    { amount: 3, speed: 190, pierce: 2, push: 26 },
  );
  move(
    'venomDrench',
    'Venom Drench',
    'POISON',
    'shot',
    10,
    1.5,
    'Cospe veneno no alvo. Quanto maior a distância percorrida, mais fortes são o impacto e a explosão venenosa.',
    (c) => fan(c, 0.18, 10, 2.2, (b) => {
      const origin = movePoint(b);
      const progress = () => clamp((dist(b, origin) - 80) / 360, 0, 1);
      b.icon = 'drop';
      ongoingMove(c.key, b.len, () => {
        if (!b.len || b.age >= b.len) return false;
        b.r = (10 + 6 * progress()) * c.size;
      });
      b.impact = (e) => {
        const f = progress();
        const power = 1 + (p.form ? 1 : 0.6) * f;
        c.hit(e, power, false, b, true);
        const point = movePoint(e);
        effect('ring', point, c.k, (28 + 40 * f) * c.size, 0.4);
        burst(point.x, point.y, c.k, (28 + 40 * f) * c.size, 8);
        earlyField(c.key, c.k, 'ring', point, 12, 0.16, (foe, z) => {
          c.hit(foe, 0.5 * power, false, z, false, { status: false, knockback: 20 });
          attackStatus(foe, status('poison', 1, 3, 0.3), c.stats.damage * 0.5 * power * (c.echo ? 0.5 : 1));
        }, {
          ring: true,
          motion(z, t) { z.r = 12 + ((28 + 40 * f) * c.size - 12) * t / 0.16; },
        });
      };
    }, 0.07),
    { speed: 150, pierce: 1, push: 30, paths: 'guide split bounce burst', ...status('poison', 0.5, 3, 0.3) },
  );
  move(
    'bugBuzz',
    'Bug Buzz',
    'BUG',
    'wave',
    7,
    1.6,
    'Projeta uma sequência de ondas de zumbido. Elas se alargam, atravessam a horda e podem reduzir seu dano de contato.',
    (c) => fan({ ...c, amount: c.amount + 1 }, 0, 18, 0.9, (b) => {
      b.growth = 36 * c.size;
      b.icon = 'ring';
      b.drawMachine = (g, shot) => {
        for (let i = 0; i < 3; i++) {
          const o = offsetAt(shot, shot.angle, -i * 9);
          pulseArc(g, o.x, o.y, shot.r, shot.angle - 1.35, shot.angle + 1.35, tones[c.k][4 - i], 3);
        }
      };
    }, 0.14),
    { speed: 150, push: 25, tag: 'sound', ...status('weaken', 0.2, 2, 0.2) },
  );
  move(
    'powerGem',
    'Power Gem',
    'ROCK',
    'shot',
    9,
    1.3,
    'Abaixo de 50% dos PV, as gemas ganham força, velocidade e dois acertos extras. O núcleo se fecha aos 62% dos PV.',
    (c) => {
      const core = p.openGem = p.hp / p.max < (p.openGem ? 0.62 : 0.5);
      fan(c, core ? 0.22 : 0.34, core ? 10 : 12, 1.2, (b) => {
        b.icon = core ? 'gem' : 'rockRise';
        if (core) {
          b.vx *= 1.25;
          b.vy *= 1.25;
          b.pierce += 2;
        }
      }, 0.04, core ? 1.2 : 1);
    },
    { amount: [2, [6, 1]], speed: 190, push: 30 },
  );
  move(
    'fakeOut',
    'Fake Out',
    'NORMAL',
    'strike',
    9,
    1.2,
    'Uma pancada repentina interrompe o avanço do alvo. O efeito é mais curto em chefes.',
    (c) => {
      const foes = earlyTargets(c.amount, 140);
      for (let i = 0; i < c.amount; i++) {
        const dir = foes[i] ? angle(p, foes[i]) : c.a;
        jab(c, 32, 24, { dir, delay: i * 0.12, life: 0.2, active: 0.08 });
      }
    },
    { range: 56, push: 60, tag: 'punch', ...status('paralysis', 1, 0.45) },
  );
  move(
    'jumpKick',
    'Jump Kick',
    'FIGHTING',
    'dash',
    22,
    2.6,
    'Salta de longe, acerta quem estiver no caminho e provoca uma onda de choque ao aterrissar.',
    (c) => jump(c, false),
    { range: 340, push: 110 },
  );
  move(
    'tripleKick',
    'Triple Kick',
    'FIGHTING',
    'wave',
    5,
    2,
    'Três chutes giratórios em sequência. O segundo dobra o dano e o terceiro triplica, em um raio cada vez maior.',
    (c) => {
      for (let i = 0; i < 3; i++) {
        const r = (48 + i * 12) * c.size;
        earlyField(c.key, c.k, null, p, r, 0.2,
          (e) => c.hit(e, i + 1, false, p, false, { knockback: c.stats.knockback * (0.6 + i * 0.3) }), {
            delay: i * 0.16, endHit: clock + i * 0.16 + 0.1,
            motion(z) { Object.assign(z, movePoint(p)); },
            paint(g, z) {
              const a = c.a + i * TAU / 3 + (clock - z.born) * TAU * 5;
              for (let j = 0; j < 3; j++) {
                const d = a + j * TAU / 3;
                pulseArc(g, z.x, z.y, r, d - 1.9, d, tones[c.k][j + 2], 6);
                const foot = offsetAt(z, d, r);
                stamp(g, 'eventBoot', c.k, foot.x, foot.y, 30, d);
              }
            },
          });
      }
    },
    { range: 72, push: 50 },
  );
  move(
    'voltSwitch',
    'Volt Switch',
    'ELECTRIC',
    'shot',
    7,
    1.25,
    'Atira um raio que volta ao parceiro. Na volta ele pode atingir novamente os alvos da ida.',
    (c) => fan(c, 0.45, 12, 6, (b) => {
      // O percurso de volta libera os alvos, mas não repõe perfurações gastas na ida.
      const outbound = b.impact;
      Object.assign(b, { pathKey: c.key, returnAt: 130 / c.stats.speed, recall: true });
      b.impact = (e) => {
        outbound(e);
        if (b.returning || b.bounces) return;
        if (b.pierce > 1) b.pierce--;
        else b.recall = false;
      };
      b.drawMachine = (g, shot) => {
        const tail = offsetAt(shot, shot.angle, -32);
        fusionArc(g, tail, shot, '#ffe850');
        stamp(g, 'star', shot.k, shot.x, shot.y, 2 * shot.r, shot.age * 12);
      };
    }, 0),
    { amount: [1, [5, 1]], speed: 240, pierce: 2, push: 20, paths: 'guide split arc burst' },
  );
  move(
    'eerieImpulse',
    'Eerie Impulse',
    'ELECTRIC',
    'wave',
    5,
    1.9,
    'Um anel elétrico enfraquece todos os atingidos. O dano de contato deles cai em 25% por 2,5 s.',
    (c) => pulse(c, 116, 0.32, 1, 'star'),
    { range: 116, push: 30, ...status('weaken', 1, 2.5, 0.25) },
  );
})();
