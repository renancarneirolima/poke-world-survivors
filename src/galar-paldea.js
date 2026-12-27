family('Grookey', 'drum basic vine swift hammer quake', 'turn blade', 'mach solar');
family('Scorbunny', 'ball basic quick kick turn electro', 'trail song', 'venom sludge');
family('Sobble', 'sniper basic turn shuriken shackle electro', 'ice shell', 'gust cold');
family('Sprigatito', 'flower basic blade swift sucker vine', 'turn drum', 'shackle gust');
family('Fuecoco', 'song basic crunch orbit hex shackle', 'wisp ball', 'trail solar');
family('Quaxly', 'step basic gust quick shuriken shell', 'mach roost', 'focus turn');
sharedGear('scarf', 'Choice Scarf', 6, 'wing');
// A ligação elétrica de uma espiral tem um intervalo de acerto compartilhado.
// Cada orbe também possui sua própria janela de colisão, independente dos elos.
function updateDrift(b) {
  const spiral = b.drift;
  if (b !== spiral.orbs[0]) return;
  const { orbs, area, start, spin, edges, until, hit } = spiral;
  const ratio = clamp(b.age / b.len, 0, 1);
  const radius = shotScale * area * (96 - 82 * (1 - ratio) ** 2);
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i],
      theta = start + spin * b.age + (TAU * i) / orbs.length;
    o.x = p.x + radius * Math.cos(theta);
    o.y = p.y + radius * Math.sin(theta);
    o.angle = theta + Math.PI / 2;
    for (const [id, time] of o.driftHits)
      if (clock >= time) {
        o.hit.delete(id);
        o.driftHits.delete(id);
      }
  }
  for (let i = 0; i < edges.length; i++) {
    const a = orbs[i],
      z = orbs[(i + 1) % orbs.length];
    const link = edges[i];
    if (link.t === undefined) links.push(link);
    Object.assign(link, { x: a.x, y: a.y, bx: z.x, by: z.y, t: clock });
    const dx = z.x - a.x,
      dy = z.y - a.y,
      denom = dx * dx + dy * dy || 1;
    const width = 5 * area * shotScale;
    sliceProps(a.x, a.y, z.x, z.y, width);
    for (const e of en) {
      if (e.hp <= 0 || until.get(e.uid) > clock) continue;
      const x = e.x - a.x,
        y = e.y - a.y;
      const part = clamp((x * dx + y * dy) / denom, 0, 1);
      if ((x - dx * part) ** 2 + (y - dy * part) ** 2 > (e.r + width) ** 2) continue;
      until.set(e.uid, clock + 0.3);
      hit(e);
    }
  }
}
defineMove(
  'electro',
  'Electro Ball',
  'ELECTRIC',
  'orb',
  1.6,
  'A esfera elétrica atravessa até três alvos em linha reta. Sua velocidade aumenta o dano e o tamanho.',
  'scarf|Electro Drift|Orbes em espiral se afastam de você. Os raios entre eles também causam dano e podem paralisar.',
  ({ up, fire, a, hit, amount, stats, size }) => {
    const power = clamp(1 + 2.5 * (walkSpeed() / (baseWalk * unitScale) - 1), 0.7, 2.2);
    if (!up) {
      multiple(amount, 0.07, (i) => {
        const dir = a + (i - (amount - 1) / 2) * 0.28;
        const orb = fire(dir, power, 360, 1, (3 + 3 * power) * shotScale);
        orb.len = 1.6;
      });
      return;
    }
    const n = Math.max(2, amount);
    const spiral = {
      orbs: [],
      area: size,
      start: a,
      spin: stats.speed,
      until: new Map(),
      edges: Array.from({ length: n === 2 ? 1 : n }, () => ({ key: 'electro' })),
      hit: (e) => hit(e, power * 0.5, false, p, true, { knockback: 0 }),
    };
    for (let i = 0; i < n; i++) {
      const orb = fire(a, power, 0, Infinity, (5 + 2 * power) * shotScale);
      Object.assign(orb, {
        drift: spiral,
        driftHits: new Map(),
        len: stats.duration,
        pathKey: null,
        returnAt: 0,
        recall: false,
        seeking: false,
        split: false,
      });
      orb.impact = (e) => {
        orb.driftHits.set(e.uid, clock + 0.5);
        hit(e, power, false, orb, true);
      };
      spiral.orbs.push(orb);
    }
  },
);
defineMove(
  'sniper',
  'Snipe Shot',
  'WATER',
  'beam',
  1.9,
  'Marca um ponto por 0,3 s e atira de onde você estiver. Ignora escudos e chega a 2,5× de dano à distância.',
  '',
  ({ fire, amount, target, hit }) => {
    const candidates = nearby(Infinity, p, 280 * shotScale).filter((e) => dist(e, p) <= 280 * shotScale);
    const chosen =
      candidates.find((e) => dist(e, p) >= 70 * shotScale && inFieldView(e)) || candidates[0] || target;
    const aim = { x: chosen.x, y: chosen.y };
    effect('mark', aim, 2, 18, 0.3 + amount * 0.12);
    for (let i = 0; i < amount; i++)
      later(0.3 + i * 0.12, () => {
        const dir = angle(p, aim);
        const shot = fire(dir, 1, 430 * shotScale, 1, 4 * shotScale);
        shot.x = p.x;
        shot.y = p.y;
        shot.len = 1.1;
        shot.impact = (e) => {
          const distance = shot.age * Math.hypot(shot.vx, shot.vy);
          const bonus = 1 + Math.min(1.5, distance / (160 * shotScale));
          const prior = e.ignoreWard;
          e.ignoreWard = true;
          try {
            hit(e, bonus, false, shot, true);
          } finally {
            e.ignoreWard = prior;
          }
        };
      });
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
  ({ amount, fire, a, hit, stats }) => {
    const foes = nearby(amount, p, 300 * shotScale);
    multiple(amount, 0.1, (i) => {
      const dir = a + (amount > 1 ? 0.7 * (i / (amount - 1) - 0.5) : 0);
      const b = fire(dir, 1, stats.speed * shotScale, 1, 6 * shotScale);
      Object.assign(b, {
        target: foes[i],
        turnRate: 14,
        seeking: true,
        pathKey: 'flower',
        spec: stats,
        len: 3,
      });
      b.impact = (e) => hit(e, e.big || e.elite || e.alpha ? 1.5 : 1, false, b, true);
    });
  },
);
defineMove(
  'step',
  'Aqua Step',
  'WATER',
  'drop',
  1.8,
  'Avança na direção da caminhada ou dança para os lados em repouso. Atinge na saída e na chegada. +3% de velocidade por passo, até 15% por 6 s.',
  '',
  ({ size, hit, circle }) => {
    const previous = p.stepBoost || 0;
    const baseSpeed = walkSpeed() / unitScale - previous;
    p.danceSteps = (p.stepUntil > clock ? p.danceSteps : 0) + 1;
    p.stepBoost = baseSpeed * 0.03 * Math.min(5, p.danceSteps);
    p.pace += p.stepBoost - previous;
    p.stepUntil = clock + 6;
    later(6, () => {
      if (p.stepUntil <= clock) {
        p.pace -= p.stepBoost;
        p.danceSteps = p.stepBoost = 0;
      }
    });
    const dir = p.angle + (p.moving ? 0 : p.danceSteps % 2 ? -Math.PI / 2 : Math.PI / 2);
    const splash = () => circle({ x: p.x, y: p.y }, (6 / size + 190 * 0.12) * shotScale);
    splash();
    moveLunge(dir, 44 * size * shotScale, {
      time: 0.2,
      inv: 0.32,
      radius: 14 * size * shotScale,
      hit: (e) => hit(e),
      done: splash,
    });
  },
);
