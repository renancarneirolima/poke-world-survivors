family('Turtwig', 'hammer basic vine blade solar quake', 'gyro drum', 'stones pins');
family('Chimchar', 'mach basic trail song orbit focus', 'turn ball', 'stones bolt');
family('Piplup', 'drill basic brine ice orbit cannon', 'shell cold', 'gyro shuriken');
family('Snivy', 'tornado vine basic swift blade solar', 'drum venom', 'dragon tail');
family('Tepig', 'charge basic sludge song mach quake', 'orbit ball', 'focus self');
family('Oshawott', 'shell basic shuriken swift orbit cold', 'brine pins', 'sucker blade');
sharedGear('metro', 'Metronome', 1, 'gem');
sharedGear('vest', 'Assault Vest', 5, 'coal');
// As áreas duradouras guardam o relógio do próprio lançamento. Assim, duas
// bolhas, armas ou zonas sobrepostas não compartilham o intervalo por alvo.
function updateMiddleMoves(dt) {
  const fields = p?.ongoingMoves;
  if (!fields?.length) return;
  for (let i = fields.length - 1; i >= 0; i--) {
    const piece = fields[i];
    const age = clock - piece.start;
    if (age < 0) continue;
    if (!p.moves[piece.key] || piece.step(dt, age) === false || age >= piece.span) fields.splice(i, 1);
  }
}
function ongoingMove(key, span, step) {
  (p.ongoingMoves ??= []).push({ key, start: clock, span, step });
}
function movePoint(o) {
  return { x: o.x, y: o.y };
}
function inSight(o) {
  return o.hp > 0 && Math.abs(o.x - p.x) <= W / 2 + o.r && Math.abs(o.y - p.y) <= H / 2 + o.r;
}

// A ponta de uma investida procura o inimigo mais cercado. A previsão
// psíquica usa o centro do grupo inteiro e remove os já marcados da busca.
function denseTarget(foes, radius, nearestTie = false) {
  let best,
    count = -1;
  for (const o of foes) {
    let n = 0;
    for (const f of foes) {
      const x = o.x - f.x,
        y = o.y - f.y;
      if (x * x + y * y <= radius * radius) n++;
    }
    if (n > count || (n === count && (nearestTie ? dist(o, p) < dist(best, p) : o.uid < best.uid))) {
      count = n;
      best = o;
    }
  }
  return best;
}
function pullToCenter(e, o, speed, dt) {
  const d = dist(o, e);
  if (d < 1 || e.hp <= 0 || p.training) return;
  const t = Math.min(1, (speed * unitScale * dt * (e.big ? 0.25 : 1)) / ((e.mass || 1) * d));
  e.x += (o.x - e.x) * t;
  e.y += (o.y - e.y) * t;
}
// Cada projétil original e sua cópia traseira recebem o mesmo tempo de voo.
function movingShot(fire, args, init) {
  const n = shots.length;
  fire(...args);
  for (let i = n; i < shots.length; i++) init(shots[i]);
}
function repeatTargets(b, interval) {
  const lock = new Map();
  const impact = b.impact;
  b.impact = (e) => {
    impact(e);
    lock.set(e.uid, clock + interval);
  };
  return () => {
    for (const [uid, at] of lock)
      if (at <= clock + 1e-7) {
        b.hit.delete(uid);
        lock.delete(uid);
      }
    return lock.size > 0;
  };
}
function throughWard(e, fn) {
  const previous = e.ignoreWard;
  e.ignoreWard = true;
  try {
    fn();
  } finally {
    e.ignoreWard = previous;
  }
}
defineMove(
  'hammer',
  'Wood Hammer',
  'GRASS',
  'seed',
  2.6,
  'O golpe acompanha seus passos e cai à frente. Acertar custa 4% dos PV máximos, sem derrubar você.',
  '',
  ({ a, hit, size, k }) => {
    const reach = 26 * unitScale * size,
      radius = 22 * unitScale * size;
    const point = () => ({ x: p.x + reach * Math.cos(a), y: p.y + reach * Math.sin(a) });
    effect('mark', point(), k, radius, 0.26);
    later(0.26, () => {
      const center = point();
      effect('root', center, k, radius, 0.36);
      hitProps(center.x, center.y, radius);
      let landed = false;
      for (const e of en)
        if (e.hp > 0 && dist(center, e) <= radius + e.r) {
          hit(e, 1, false, center);
          landed = true;
        }
      const cost = Math.min(Math.round(0.04 * p.max), p.hp - 1);
      if (landed && cost > 0 && !p.training) {
        p.hp -= cost;
        popNumber(p, 'recoil', cost, '#ffb578', '−');
      }
    });
  },
);
defineMove(
  'song',
  'Torch Song',
  'FIRE',
  'flame',
  2,
  'Lança notas de fogo em todas as direções. Cada uso dá +8% de dano até +40%. Sofrer dano encerra a sequência.',
  'metro|Burning Jealousy|Chamas sobre quem tem mais PV máximos. Chefes e elites sofrem 50% a mais.',
  ({ up, circle, fire, amount, echo, k, size }) => {
    if (up) {
      const threats = en.filter(inSight).sort((a, b) => b.max - a.max || a.uid - b.uid);
      effect('ring', p, k, 112, 0.5);
      for (const [i, e] of threats.slice(0, amount).entries()) {
        const center = movePoint(e),
          delay = 0.3 + i * 0.08;
        effect('mark', center, k, 16 * unitScale * size, delay);
        later(delay, () =>
          circle(center, 16 * unitScale, (f) => (f.big || f.elite || f.alpha || f.shiny ? 1.5 : 1)),
        );
      }
      return;
    }
    const scale = 1 + 0.08 * (p.songStreak || 0);
    for (let i = 0; i < amount; i++) {
      const shot = fire((i * TAU) / amount - clock * 1.1, scale, 0, 2, 5 * unitScale);
      if (shot.halo === undefined) shot.len = 1.4;
    }
    if (!echo) p.songStreak = Math.min(5, (p.songStreak || 0) + 1);
  },
);
defineMove(
  'turn',
  'U-turn',
  'BUG',
  'wing',
  2.6,
  'Atravessa o alvo e retorna ao ponto inicial. Acerta nos dois sentidos e evita dano durante o trajeto.',
  'speed|First Impression|Avança em zigue-zague entre alvos diferentes e explode no último salto.',
  ({ up, hit, amount, stats, size, circle }) => {
    const origin = movePoint(p);
    const reach = unitScale * Math.min(84, stats.speed * 0.14);
    const sought = new Set();
    function dash() {
      const foe = nearby(Infinity, p, reach + 24 * unitScale).find(
        (e) => !sought.has(e.uid) && dist(e, p) <= reach + 24 * unitScale,
      );
      if (!foe) {
        if (up && sought.size) circle(p, 40 * unitScale, 0.6);
        return;
      }
      sought.add(foe.uid);
      const direction = angle(p, foe),
        length = Math.min(reach + (up ? 0 : 14 * unitScale), dist(p, foe) + 14 * unitScale);
      const common = { key: 'turn', hit: (e) => hit(e), radius: (up ? 12 : 11) * unitScale * size };
      moveLunge(direction, length, {
        ...common,
        time: up ? 0.1 : 0.13,
        inv: up ? 0.335 : 0.48,
        done: () => {
          if (up) {
            if (sought.size < amount) later(0.035, dash);
            else circle(p, 40 * unitScale, 0.6);
          } else
            later(0.07, () =>
              moveLunge(angle(p, origin), dist(p, origin), { ...common, time: 0.13, inv: 0.28 }),
            );
        },
      });
    }
    dash();
  },
);
defineMove(
  'drill',
  'Drill Peck',
  'FLYING',
  'beam',
  1.6,
  'A broca desacelera enquanto perfura um alvo e pode acertá-lo a cada 0,1 s.',
  '',
  ({ fire, amount, a }) => {
    const origin = movePoint(p);
    multiple(amount, 0.08, (i) =>
      movingShot(
        fire,
        [a + (i - (amount - 1) / 2) * 0.25, 1, 0, Infinity, 6 * unitScale, null, origin],
        (b) => {
          b.len = 1.2;
          const speed = Math.hypot(b.vx, b.vy),
            grinding = repeatTargets(b, 0.1);
          b.drillSpeed = speed;
          ongoingMove('drill', b.len, (dt) => {
            const target = speed * (grinding() ? 0.22 : 1);
            const v = Math.hypot(b.vx, b.vy);
            const adjusted = v + (target - v) * Math.min(1, dt * 18);
            b.vx = adjusted * Math.cos(b.angle);
            b.vy = adjusted * Math.sin(b.angle);
          });
        },
      ),
    );
  },
);
defineMove(
  'tornado',
  'Leaf Tornado',
  'GRASS',
  'leaf',
  3.2,
  'Um redemoinho puxa e deixa os inimigos lentos. Ao sumir, dispara seis folhas em volta.',
  '',
  ({ a, amount, duration, fire, hit, key, size }) => {
    for (let i = 0; i < amount; i++) {
      const dir = a + (i - (amount - 1) / 2) * 0.7;
      const b = fire(dir, 1, 0, Infinity, 16 * unitScale);
      if (b.halo === undefined) {
        b.x = p.x + b.vx * 0.25;
        b.y = p.y + b.vy * 0.25;
        b.len = duration;
        b.repeat = 0.3;
        b.nextHits = new Map();
      }
      ongoingMove(key, b.len, (dt) => {
        for (const e of en) if (dist(e, b) < b.r + e.r) pullToCenter(e, b, 150, dt);
      });
      later(b.len, () => {
        for (let j = 0; j < 6; j++) {
          const theta = dir + (j * TAU) / 6;
          // A rajada já nasce no redemoinho. As folhas seguem em linha
          // reta, sem herdar a órbita, o arrasto ou o efeito de lentidão.
          shoot({ x: b.x, y: b.y }, theta, b.k, b.d * 1.5, 170 * unitScale, 5 * size * unitScale, 2);
          const leaf = shots.at(-1);
          leaf.icon = 'leaf';
          leaf.len = 0.4;
          leaf.impact = (e) => hit(e, 1.5, false, leaf, true, { knockback: 60, status: false });
        }
      });
    }
  },
);
defineMove(
  'charge',
  'Flame Charge',
  'FIRE',
  'flame',
  3.4,
  'Salta sobre um grupo na direção do movimento e incendeia o pouso. Mais PV máximos aumentam o dano.',
  '',
  ({ hit, size, circle, key }) => {
    const eligible = en.filter(
      (e) =>
        e.hp > 0 && dist(p, e) <= 150 * unitScale && (!p.moving || Math.cos(angle(p, e) - p.angle) >= 0.5),
    );
    const t = denseTarget(eligible, 40 * unitScale, true);
    if (!t) {
      p.cooldowns[key] = clock + 0.4;
      return;
    }
    const power = clamp(p.max / 100, 1, 2.5);
    moveLunge(angle(p, t), dist(p, t), {
      key,
      time: 0.34,
      inv: 0.64,
      radius: 10 * unitScale * size,
      hit: (e) => hit(e, 0.4 * power, false, p, false, { status: false, knockback: 40 }),
      done: () => circle(p, 32 * unitScale, power),
    });
  },
);
defineMove(
  'self',
  'Self-Destruct',
  'NORMAL',
  'orb',
  10,
  'Cria uma onda de choque ao redor do parceiro e protege por 0,8 s.',
  'vest|Explosion|Os inimigos derrotados pela explosão detonam em cadeia.',
  ({ hit, up, size, k }) => {
    p.inv = Math.max(p.inv || 0, up ? 1 : 0.8);
    if (!up) {
      const origin = movePoint(p),
        struck = new Set();
      const reach = 64 * unitScale * size;
      hitProps(p.x, p.y, reach);
      effect('ring', p, k, reach, 0.4);
      ongoingMove('self', 0.2, (_, age) => {
        const radius = 16 + (reach - 16) * Math.min(1, age / 0.2);
        for (const e of en)
          if (e.hp > 0 && !struck.has(e.uid) && dist(e, origin) <= radius + e.r) {
            struck.add(e.uid);
            hit(e, 1, false, origin);
          }
      });
      return;
    }
    function blastAt(center, depth) {
      let remaining = [10, 2, 1][depth] || 0;
      const radius = (depth ? 30 : 82) * unitScale * size;
      effect('ring', center, k, radius, depth ? 0.4 : 0.75);
      hitProps(center.x, center.y, radius);
      for (const e of en)
        if (e.hp > 0 && dist(center, e) <= radius + e.r) {
          hit(e, depth ? 0.5 : 1, false, center, false, { knockback: 320 * 0.6 ** depth });
          if (e.hp > 0 || !remaining) continue;
          const pos = movePoint(e);
          remaining--;
          later(0.08 + 0.024 * (e.uid % 3), () => blastAt(pos, depth + 1));
        }
    }
    blastAt(movePoint(p), 0);
  },
);
defineMove(
  'sucker',
  'Sucker Punch',
  'DARK',
  'star',
  0.6,
  'Golpeia os inimigos mais próximos assim que entram no alcance.',
  'glasses|Kowtow Cleave|Varre um arco à frente do alvo, ignorando barreiras.',
  ({ hit, amount, k, size, up }) => {
    const reach = ((up ? 36 : 22) * unitScale + p.r) * size;
    const close = nearby(Infinity, p, reach).filter((e) => dist(p, e) <= reach);
    const taken = new Set();
    let left = amount;
    for (const target of close) {
      if (!left) break;
      if (taken.has(target.uid)) continue;
      const dir = angle(p, target);
      taken.add(target.uid);
      if (up) {
        effect('cut', p, k, reach, 0.32, dir, 13);
        for (const e of nearby(Infinity, p, reach + 6 * unitScale)) {
          if (Math.cos(angle(p, e) - dir) < Math.cos(1.05)) continue;
          taken.add(e.uid);
          throughWard(e, () => hit(e));
        }
      } else {
        effect('cut', target, k, 20 * size, 0.24, dir, 9);
        for (const e of nearby(Infinity, target, 8 * unitScale * size)) hit(e);
      }
      left--;
    }
    if (left === amount) p.cooldowns.sucker = clock + 0.05;
  },
);
