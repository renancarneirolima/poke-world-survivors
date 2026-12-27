// Cartas e projéteis compartilham a mesma arte de 16 × 16.
extraIcons.thunder = [
  '       aaaaaaa',
  '      acdddca',
  '     acdedca',
  '     adedca',
  '    acddca',
  '   acdeecaaaaaa',
  '   addeeeeddda',
  '  acccccdddca',
  '  aaaaaadedba',
  '      acdca',
  '     acdca',
  '    acdba',
  '    acba',
  '   aba',
  '   aa',
];
extraIcons.bonemerang = [
  '          aaa',
  '         aeeea',
  '         addeaaa',
  '         aceeeeda',
  '        acdeeddda',
  '       acdeecaaa',
  '      acdeeca',
  '     acdeeca',
  '    acdeeca',
  ' aaaadeeca',
  'aeeedeeca',
  'adddeeca',
  ' adddeea',
  '  aaadda',
  '    aaa',
];
extraIcons.stoneArrow = [
  '             aaa',
  '          aaaada',
  '         addeeda',
  '         adeedca',
  '          aeeca',
  '         aadea',
  '        aca aa',
  '       aca',
  '      aca',
  '  a  aca',
  ' adaaca',
  ' adeca',
  ' aeadda',
  'ada aaa',
  'aa',
];

extraMove(
  {
    key: 'thunder',
    name: 'Thunder',
    type: 'ELECTRIC',
    icon: 'thunder',
    text: 'Raios caem em pontos da horda e podem paralisar todos os alvos atingidos.',
    paths: 'echo arc burst trail',
    reach: () => Math.hypot(W, H) / 2,
    stats: {
      damage: [22, [3, 8], [4, -6, 34], [7, 10, 0]],
      amount: [2, [2, 1], [4, 2, -2], [5, 1], [8, 2]],
      area: [1, [4, -0.25, 0.8]],
      cooldown: [2.6, [6, -0.3]],
      knockback: 10,
      status: 'paralysis',
      chance: 0.5,
      time: 2.5,
      power: 0,
      statusChance: [0, [7, 0, 0.15]],
    },
    recipe:
      'magnet|Wildbolt Storm|Uma nuvem acompanha você. Cada raio se divide e atinge até dois vizinhos com metade do dano.',
    upgrade: {
      damage: [40, [3, 10]],
      amount: [6, [2, 2], [5, 2]],
      area: [1.4, [4, 0.25]],
      cooldown: [1.8, [5, -0.3]],
      knockback: 30,
      status: 'paralysis',
      chance: 0.5,
      time: 2.5,
      power: 0,
      statusChance: [0, [4, 0.15]],
    },
  },
  ({ key, k, up, amount, size, hit }) => {
    const pool = en.filter(inSight);
    if (!pool.length) return;
    sfx('thunder', 170);
    const cloud =
      up &&
      earlyField(key, k, null, p, 32, 1.4, null, {
        startHit: Infinity,
        motion(z, t) {
          z.x = p.x;
          const height = p.training ? 68 : clamp(H / 2 - 112, 70, 62 * unitScale);
          z.y = p.y - height + 3 * Math.sin(10 * t);
        },
        paint: paintStormCloud,
      });
    // As posições ficam marcadas no lançamento. É possível sair da descarga.
    for (let i = 0; i < amount; i++) {
      const chosen = earlyAim(pool);
      const at = movePoint(chosen),
        delay = i * (up ? 0.08 : 0.12);
      const startHit = clock + delay + (up ? 0.2 : 0.22);
      const radius = 16 * size * unitScale;
      earlyField(key, k, null, at, radius, up ? 0.55 : 0.5, (e, z) => hit(e, 1, false, z), {
        delay,
        startHit,
        endHit: startHit + 0.08,
        from: cloud || { x: at.x + Math.sin(i * 7) * 19, y: at.y - 165 },
        paint: paintStormBolt,
      });
      if (!up) continue;
      const branches = earlyTargets(3, 60 * size * unitScale, chosen)
        .filter((e) => e !== chosen)
        .slice(0, 2);
      for (const side of branches) {
        const forkAt = startHit + 0.04;
        earlyField(
          key,
          k,
          null,
          movePoint(side),
          8 * unitScale,
          0.22,
          (e, z) => hit(e, 0.5, false, z, false, { knockback: 0 }),
          {
            delay: forkAt - clock,
            startHit: forkAt,
            endHit: forkAt + 0.06,
            from: at,
            fork: true,
            paint: paintStormBolt,
          },
        );
      }
    }
  },
);

function paintStormCloud(g, z) {
  const { x, y } = z;
  for (let i = -1; i <= 1; i++) {
    const dx = x + i * 18,
      dy = y + Math.abs(i) * 6;
    pixoval(g, dx, dy, 16, 11, '#273151');
    pixoval(g, dx, dy - 2, 14, 9, '#495486');
    pixoval(g, dx - 1, dy - 6, 10, 4, '#8e97c9');
  }
  stamp(g, 'thunder', 6, x, y + 12, 18 + 3 * Math.sin(clock * 23));
}

function paintStormBolt(g, z) {
  const age = clock - z.startHit;
  if (age < -0.11) {
    stamp(g, 'thunder', 6, z.x, z.y - 28, 14);
    return;
  }
  const from = z.from;
  const reach = clamp(1 + age / 0.11, 0, 1);
  const dx = z.x - from.x,
    dy = z.y - from.y;
  const steps = clamp(Math.ceil(Math.hypot(dx, dy) / 18), 4, 22);
  const jitter = Math.floor(age * 30) + z.x + z.y;
  g.globalAlpha *= Math.min(1, (z.until - clock) / 0.18);
  g.beginPath();
  g.moveTo(from.x, from.y);
  for (let i = 1; i < steps; i++) {
    const t = (i / steps) * reach;
    g.lineTo(from.x + dx * t + Math.sin(jitter + 11 * i) * 8, from.y + dy * t + Math.sin(jitter + 7 * i) * 6);
  }
  g.lineTo(from.x + dx * reach, from.y + dy * reach);
  g.lineJoin = 'round';
  g.lineWidth = z.fork ? 4 : 7;
  g.strokeStyle = '#ed9d24';
  g.stroke();
  g.lineWidth = z.fork ? 2 : 3;
  g.strokeStyle = '#ffffbd';
  g.stroke();
  if (age >= 0) {
    glow(g, z.x, z.y, z.r * 1.45, 6, 0.85);
    stamp(g, 'star', 6, z.x, z.y, 1.7 * z.r, age * 5);
  }
}

extraMove(
  {
    key: 'bonemerang',
    name: 'Bonemerang',
    type: 'GROUND',
    icon: 'bonemerang',
    text: 'Arremessa ossos nos inimigos mais distantes ao alcance. Atravessa a horda na ida e na volta.',
    paths: 'trail arc burst execute',
    reach: (stats, up) => (up ? 210 * unitScale * stats.area : Math.hypot(W, H) / 2),
    stats: {
      damage: [15, [2, 5], [6, 6], [8, 6]],
      cooldown: [1.6, [5, -0.2]],
      amount: [1, [3, 1], [7, 1]],
      area: [1, [4, 0.15, 0.25]],
      knockback: 50,
      speed: [230, [8, 60]],
    },
    recipe:
      'sand|Thousand Arrows|Flechas caem em sequência à frente dos inimigos mais distantes. Dano dobrado contra o tipo Voador ou alvos no ar.',
    upgrade: {
      damage: [36, [3, 9]],
      amount: [12, [2, 3], [5, 3]],
      cooldown: [1.4, [5, -0.2]],
      area: [1.1, [4, 0.25]],
      knockback: 30,
    },
  },
  (cast) => {
    const { up, amount, size } = cast;
    const range = (up ? 210 : 170) * unitScale * size;
    const far = en
      .filter((e) => inSight(e) && dist(e, p) <= range)
      .sort((a, b) => dist(b, p) - dist(a, p) || a.uid - b.uid)
      .slice(0, amount);
    if (up) {
      if (far.length) rainStoneArrows(cast, far);
      return;
    }
    sfx('whoosh', 130);
    if (!far.length) return returningBone(cast, p.angle, 110 * unitScale * size, 0);
    far.forEach((e, i) => returningBone(cast, angle(p, e), dist(p, e) + 12 * unitScale, i * 0.1));
  },
);

function returningBone({ key, k, size, hit, stats }, dir, length, delay) {
  const start = movePoint(p),
    speed = stats.speed * shotScale * (1 + (p.projectileSpeed || 0));
  const turn = length / speed;
  const dest = offsetAt(start, dir, length);
  let previous = turn;
  earlyField(key, k, 'bonemerang', start, 7 * size * unitScale, 6, (e, z) => hit(e, 1, false, z, true), {
    delay,
    angle: dir,
    paint(g, z) {
      const age = clock - z.born;
      for (let i = lightEffects() ? 1 : 3; i >= 0; i--) {
        const dt = i * 0.027;
        if (dt > age) continue;
        const d = Math.min(speed * dt, z.r * i);
        const x = z.x - d * Math.cos(z.angle), y = z.y - d * Math.sin(z.angle) - 7;
        g.globalAlpha = i ? 0.51 / i : 1;
        stamp(g, z.icon, z.k, x, y, 2.7 * z.r, (age - dt) * 16);
      }
      const spin = age * 16;
      pulseArc(g, z.x, z.y - 7, z.r * 1.14, spin, spin + 2.4, z.returning ? '#c4f6ff' : '#ffeaa7', 2);
    },
    motion(z, t) {
      if (t < turn) {
        Object.assign(z, offsetAt(start, dir, t * speed));
      } else {
        if (!z.returning) {
          z.x = dest.x;
          z.y = dest.y;
          z.returning = true;
          z.hits = new WeakMap();
        }
        const step = (t - previous) * speed;
        previous = t;
        if (dist(z, p) <= step + 6) {
          z.dead = true;
          return;
        }
        z.angle = angle(z, p);
        Object.assign(z, offsetAt(z, z.angle, step));
      }
      if (hasPath(key, 'trail') && (!z.lastPatch || dist(z, z.lastPatch) >= 15 * unitScale)) {
        z.lastPatch = movePoint(z);
        pathPatch(key, z, stats.damage, k, moveType(key), stats);
      }
    },
  });
}

function rainStoneArrows({ key, k, amount, size, hit }, far) {
  sfx('rumble', 250);
  for (let i = 0; i < amount; i++) {
    const delay = i * 0.03,
      flight = 0.45;
    const target = far[i % far.length];
    // Mira antecipada sem atravessar o jogador. A sobra se dispersa no grupo.
    const lead = Math.max(0, Math.min(dist(p, target) - 12 * unitScale, (target.s || 0) * (delay + flight)));
    const landing = offsetAt(target, angle(target, p), lead);
    landing.y -= 3 * unitScale;
    if (i >= far.length) {
      landing.x += (2 * runRandom() - 1) * 14 * unitScale;
      landing.y += (2 * runRandom() - 1) * 8.4 * unitScale;
    }
    const startHit = clock + delay + flight;
    earlyField(
      key,
      k,
      'stoneArrow',
      landing,
      11 * size * unitScale,
      flight + 0.5,
      (e, z) => hit(e, e.types?.includes(5) || e.lift > 0 || e.flyby ? 2 : 1, false, z),
      {
        delay,
        startHit,
        endHit: startHit + 0.1,
        from: { x: p.x + (2 * runRandom() - 1) * 10 * unitScale, y: p.y - 8 },
        paint: paintStoneArrow,
      },
    );
  }
}

function paintStoneArrow(g, z) {
  const { from } = z;
  const t = Math.min(1, (clock - z.born) / (z.startHit - z.born));
  const dx = z.x - from.x,
    dy = z.y - from.y;
  const arc = p.training ? 240 : 420;
  const x = from.x + dx * t,
    y = from.y + dy * t - arc * t * (1 - t);
  const a = Math.atan2(dy - arc * (1 - 2 * t), dx) + Math.PI / 4;
  if (t < 1) {
    oval(g, z.x, z.y + 2, 4 + 6 * t, 3, '#30254958');
    stamp(g, z.icon, 0, x, y, 28, a);
  } else {
    g.globalAlpha *= Math.min(1, (z.until - clock) * 3.5);
    pixoval(g, z.x, z.y, z.r, 4, '#8a643960');
    stamp(g, z.icon, z.k, x, y - 6, 26, a);
    if (clock < z.endHit) stamp(g, 'star', 6, x, y, z.r * 1.7);
  }
}
