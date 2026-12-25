family('Chespin', 'needles vine pins spikes mach drum', 'gyro basic', 'blade stones');
family('Fennekin', 'psybeam basic orbit psyshock wisp future', 'trail song', 'voice shackle');
family('Froakie', 'shuriken basic quick shell brine future', 'turn sludge', 'spikes shackle');
family('Rowlet', 'shackle basic gust blade roost hex', 'pins drum', 'solar sucker');
family('Litten', 'lariat basic orbit song wisp focus', 'turn sucker', 'trail ball');
family('Popplio', 'aria basic voice echoed orbit psyshock', 'ice shell', 'cold song');
sharedGear('spoon', 'Twisted Spoon', 3, 'wing');
sharedGear('spell', 'Spell Tag', 3, 'star');
defineMove(
  'needles',
  'Needle Arm',
  'GRASS',
  'seed',
  4.5,
  'Cada espinho atinge até dois inimigos. A carapaça protege contra ataques e revida o contato.',
  '',
  ({ amount, fire, hit, stats }) => {
    for (let i = 0; i < amount; i++) {
      const dir = clock * 1.3 + (i * TAU) / amount;
      const b = fire(dir, 0.8, 220 * unitScale, 2, 3 * unitScale);
      b.impact = (e) => hit(e, 0.8, false, b, true, { knockback: 40 });
      b.len = 0.4;
    }
    if (p.protectUntil && p.protectUntil + 0.75 > clock) return;
    if (p.flight || p.flyLanded + 0.75 > clock) return;
    p.thornsUntil = clock + Math.min(stats.duration, stats.cooldown * 0.6);
    p.retaliate = (attacker) => {
      if (attacker?.hp > 0) hit(attacker, 1.6);
    };
  },
);
defineMove(
  'psybeam',
  'Psybeam',
  'PSYCHIC',
  'beam',
  1.7,
  'Dispara uma sequência de anéis que crescem em voo e podem confundir os inimigos.',
  '',
  ({ a, fire, amount, size }) => {
    const origin = movePoint(p);
    multiple(amount, 0.055, () =>
      movingShot(fire, [a, 1, 0, Infinity, 5 * unitScale, null, origin], (b) => {
        b.icon = 'ring';
        if (b.halo === undefined) b.len = 0.95;
        ongoingMove('psybeam', b.len, (dt) => {
          b.r += 4 * unitScale * size * dt;
        });
      }),
    );
  },
);
// Extrasensory e Hyperspace Hole mantêm um campo até o colapso. O dano
// periódico atrai o grupo e os efeitos de estado se aplicam na explosão.
function psychicField(key, spot, wait, spell) {
  const { size, hit, circle, k, duration } = spell;
  const hole = key === 'future';
  const r = (hole ? 26 : 36) * unitScale * size;
  const last = new Map();
  later(wait, () => {
    effect('roar', spot, k, r, duration);
    ongoingMove(key, duration, (dt, age) => {
      if (age >= duration) {
        circle(spot, (hole ? 26 * 1.4 : 32) * unitScale);
        return;
      }
      for (const f of en) {
        if (f.hp <= 0 || dist(f, spot) > r + f.r) continue;
        pullToCenter(f, spot, hole ? 160 : 150, dt);
        if (last.get(f.uid) > clock) continue;
        hit(f, hole ? 0.12 : 0.2, false, spot, false, { knockback: 0, status: false });
        last.set(f.uid, clock + (hole ? 0.35 : 0.3));
      }
    });
  });
}
defineMove(
  'psyshock',
  'Psyshock',
  'PSYCHIC',
  'orb',
  2.2,
  'Orbes psíquicos saem em todas as direções e voltam, podendo atingir o mesmo alvo a cada 0,5 s.',
  'spoon|Extrasensory|Cria vórtices sobre grupos separados, puxa os inimigos e pode confundi-los ao explodir.',
  (spell) => {
    const { fire, up, amount, duration, size } = spell;
    if (up) {
      const fields = [];
      for (const e of nearby(Infinity, p, 220 * unitScale)) {
        if (!inSight(e) || fields.some((c) => dist(c, e) <= 56 * unitScale * size)) continue;
        const spot = movePoint(e);
        psychicField('psyshock', spot, fields.length * 0.1, spell);
        fields.push(spot);
        if (fields.length >= amount) break;
      }
      return;
    }
    for (let i = 0; i < amount; i++) {
      const b = fire(clock * 1.7 + (i * TAU) / amount, 1, 0, Infinity, 6 * unitScale);
      if (b.halo !== undefined) continue;
      b.len = duration * 1.8;
      const ax = -1.6 * b.vx,
        ay = -1.6 * b.vy;
      const unlock = repeatTargets(b, 0.5);
      ongoingMove('psyshock', b.len, (dt) => {
        unlock();
        b.vx += ax * dt;
        b.vy += ay * dt;
        b.angle = Math.atan2(b.vy, b.vx);
      });
    }
  },
);
defineMove(
  'future',
  'Future Sight',
  'PSYCHIC',
  'star',
  5,
  'Prevê o avanço das maiores concentrações de inimigos. Após dois segundos, colunas atingem as marcas.',
  'spoon|Hyperspace Hole|Abre portais sobre grupos de inimigos. Eles puxam os alvos, causam dano contínuo e explodem.',
  (spell) => {
    const { mine, up, amount } = spell;
    const radius = (up ? 50 : 44) * unitScale;
    let candidates = en.filter(inSight);
    for (let i = 0; i < amount && candidates.length; i++) {
      const anchor = denseTarget(candidates, radius);
      let x = 0,
        y = 0,
        n = 0;
      candidates = candidates.filter((e) => {
        if (dist(e, anchor) > radius) return true;
        x += e.x;
        y += e.y;
        n++;
        return false;
      });
      const center = { x: x / n, y: y / n };
      if (up) psychicField('future', center, i * 0.12, spell);
      else {
        const lead = Math.min(0.45, (45 * unitScale) / Math.max(1, dist(center, p)));
        center.x += (p.x - center.x) * lead;
        center.y += (p.y - center.y) * lead;
        mine(center, 24 * unitScale, 2 + i * 0.12);
      }
    }
  },
);
defineMove(
  'shackle',
  'Spirit Shackle',
  'GHOST',
  'beam',
  1.4,
  'As flechas reduzem em 90% a velocidade dos alvos por 0,8 s.',
  'spell|Phantom Force|As flechas sobem e caem sobre os inimigos mais próximos. A lentidão dura mais.',
  ({ fire, a, up, amount, mine, k }) => {
    if (!up) {
      for (let i = 0; i < amount; i++) {
        movingShot(fire, [a + (i - (amount - 1) / 2) * 0.14, 1, 0, 2, 4 * unitScale], (b) => {
          b.len = 1.2;
        });
      }
      return;
    }
    const victims = nearby(Infinity, p, 240 * unitScale)
      .filter(inSight)
      .slice(0, amount);
    const count = Math.min(5, victims.length);
    for (let i = 0; i < count; i++)
      later(i * 0.03, () => effect('beam', p, k, 96, 0.22, -Math.PI / 2 + (i - (count - 1) / 2) * 0.18, 3));
    victims.forEach((enemy, i) => {
      const delay = 0.5 + i * 0.07;
      const lead = Math.min(0.4, ((enemy.s || 0) * delay * 0.6) / Math.max(1, dist(enemy, p)));
      const point = { x: enemy.x + (p.x - enemy.x) * lead, y: enemy.y + (p.y - enemy.y) * lead };
      mine(point, 13 * unitScale, delay);
      later(delay - 0.12, () => effect('beam', { x: point.x, y: point.y - 96 }, k, 96, 0.2, Math.PI / 2, 4));
    });
  },
);
defineMove(
  'hex',
  'Hex',
  'GHOST',
  'flame',
  1.5,
  'A maldição salta entre alvos próximos. Perde 15% do dano por salto e causa 1,7× contra alvos sob efeito negativo.',
  'spell|Infernal Parade|Chamas errantes rondam o parceiro, podem queimar e causam 1,7× contra alvos afetados.',
  ({ hit, up, amount, size, duration, fire, k }) => {
    if (up) {
      multiple(amount, 0.09, () => {
        const b = fire(TAU * runRandom(), 1, 0, Infinity, 8 * unitScale);
        b.len = duration;
        b.impact = (e) => hit(e, afflicted(e) ? 1.7 : 1, false, b, true);
        const unlock = repeatTargets(b, 0.45);
        const speed = Math.hypot(b.vx, b.vy);
        ongoingMove('hex', duration, (dt) => {
          unlock();
          b.angle += (runRandom() * 2 - 1) * 4 * dt;
          if (dist(b, p) > 80 * unitScale) {
            const difference = angle(b, p) - b.angle;
            b.angle += Math.atan2(Math.sin(difference), Math.cos(difference)) * Math.min(1, 4 * dt);
          }
          b.vx = speed * Math.cos(b.angle);
          b.vy = speed * Math.sin(b.angle);
        });
      });
      return;
    }
    const visited = new Set();
    let origin = p;
    for (let i = 0; i < amount; i++) {
      const radius = (i ? 90 * size : 200) * unitScale;
      const target = nearby(Infinity, origin, radius).find(
        (e) => !visited.has(e.uid) && dist(e, origin) <= radius,
      );
      if (!target) break;
      const from = movePoint(origin),
        to = movePoint(target);
      effect('mark', to, k, 14 * size, 0.32);
      later(i * 0.035, () => links.push({ x: from.x, y: from.y, bx: to.x, by: to.y, t: clock }));
      hit(target, 0.85 ** i * (afflicted(target) ? 1.7 : 1));
      visited.add(target.uid);
      origin = to;
    }
  },
);
defineMove(
  'lariat',
  'Darkest Lariat',
  'DARK',
  'ring',
  3.4,
  'Braços de sombra giram ao redor do parceiro. Atravessam barreiras e voltam a acertar após 0,3 s.',
  '',
  ({ hit, duration, amount, size, k }) => {
    const start = p.angle || 0,
      twin = hasPath('lariat', 'twin');
    const rings = twin ? [1, 1.65] : [1];
    for (let arm = 0; arm < amount; arm++) {
      const lastHit = new Map();
      let nextEffect = 0;
      ongoingMove('lariat', duration, (_, age) => {
        for (const scale of rings) {
          const direction = start + (arm * TAU) / amount + (scale === 1 ? 1 : -1) * age * 10;
          const ux = Math.cos(direction),
            uy = Math.sin(direction);
          const reach = 36 * unitScale * size * scale;
          if (age >= nextEffect) effect('cut', p, k, reach, 0.13, direction, 8 * size);
          for (const e of en) {
            if (e.hp <= 0 || lastHit.get(e.uid) > clock || dist(e, p) > reach + e.r + 14 * size) continue;
            const x = e.x - p.x,
              y = e.y - p.y;
            const d = clamp(x * ux + y * uy, 11 * unitScale * scale, reach);
            if (Math.hypot(x - d * ux, y - d * uy) > e.r + 7 * unitScale * size) continue;
            lastHit.set(e.uid, clock + 0.3);
            throughWard(e, () => hit(e));
          }
        }
        if (age >= nextEffect) nextEffect = age + 0.08;
      });
    }
  },
);
defineMove(
  'aria',
  'Sparkling Aria',
  'WATER',
  'orb',
  2.2,
  'Bolhas flutuam e estouram ao tocar um inimigo ou expirar. Perto do parceiro, cada estouro recupera 2% dos PV máximos.',
  '',
  ({ fire, circle, amount, duration }) => {
    const start = clock * 1.3,
      origin = movePoint(p);
    multiple(amount, 0.07, (i) => {
      const dir = start + (i * TAU) / amount + (runRandom() - 0.5) * 0.5;
      const b = fire(dir, 1, 0, 1, 7 * unitScale, null, origin);
      const factor = 0.75 + runRandom() * 0.35;
      b.vx *= factor;
      b.vy *= factor;
      b.len = duration + runRandom() * 0.3;
      let popped = false;
      function pop() {
        if (popped) return;
        popped = true;
        b.len = 0;
        circle(b, 7 * 2.6 * unitScale);
        if (dist(b, p) < 50 * unitScale) healFromHit('aria', p.max, 0.02);
      }
      b.impact = pop;
      ongoingMove('aria', b.len, (dt) => {
        if (popped) return false;
        const drag = Math.max(0, 1 - 1.2 * dt);
        b.vx *= drag;
        b.vy *= drag;
      });
      later(b.len, pop);
    });
  },
);
defineMove(
  'echoed',
  'Echoed Voice',
  'NORMAL',
  'ring',
  1.5,
  'Cada uso consecutivo aumenta o alcance, o dano e a quantidade de ondas. Sofrer dano zera a sequência.',
  '',
  ({ hit, echo, size, k }) => {
    const n = p.echoStreak || 0;
    if (!echo) p.echoStreak = Math.min(5, n + 1);
    const reach = (46 + n * 8) * unitScale * size;
    multiple(1 + Math.floor(n / 2), 0.14, () => {
      const touched = new Set();
      effect('ring', p, k, reach, 0.42);
      hitProps(p.x, p.y, reach);
      ongoingMove('echoed', 0.42, (_, age) => {
        const radius = 12 + (reach - 12) * Math.min(1, age / 0.42);
        for (const e of en)
          if (e.hp > 0 && !touched.has(e.uid) && dist(e, p) < radius + e.r) {
            hit(e, 1 + n * 0.25);
            touched.add(e.uid);
          }
      });
    });
  },
);
