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
    const targets = earlyTargets(amount, 400);
    for (let i = 0; i < amount; i++) {
      const t = targets[i];
      const where = t
        ? offsetAt(t, angle(t, p), Math.min((t.s || 0) * 0.38, dist(p, t) * 0.4))
        : offsetAt(p, clock * 3 + i * 2.4, 100);
      mine(where, 20, 0.38 + i * 0.08, 1, 'root', (e) => seedFoe(e, true));
    }
  },
);
defineMove(
  'vine',
  'Vine Whip',
  'GRASS',
  'leaf',
  1.3,
  'Estala o chicote na horizontal. Chicotes extras alternam os lados.',
  'item|Power Whip|Varre meios círculos ao redor do parceiro.',
  ({ key, hit, size, a, amount, up, k }) => {
    const side = Math.cos(p.angle || 0) < 0 ? -1 : 1;
    for (let i = 0; i < amount; i++) {
      if (up) {
        const dir = a + (i * TAU) / amount - (side * Math.PI) / 2;
        earlyBeam(key, k, 'leaf', p, dir, 144 * size, 18 * size, 0.24, (e, z) => hit(e, 1, false, z), {
          follow: true,
          spin: (side * Math.PI) / 0.24,
          delay: i * 0.06,
        });
      } else {
        const dir = side * (i % 2 ? -1 : 1);
        earlyField(key, k, 'leaf', p, 14 * size, 0.24, (e) => hit(e), {
          span: 144 * size,
          angle: dir > 0 ? 0 : Math.PI,
          delay: i * 0.1,
          motion: (z) => {
            z.x = p.x + dir * 8;
            z.y = p.y - 24 * Math.floor(i / 2);
            sliceProps(z.x, z.y, z.x + dir * z.span, z.y, z.r);
          },
          touch: (e, z) =>
            dir * (e.x - z.x) >= -e.r &&
            dir * (e.x - z.x) <= z.span + e.r &&
            Math.abs(e.y - z.y) <= z.r + e.r,
        });
      }
    }
  },
);
defineMove(
  'sludge',
  'Sludge Bomb',
  'POISON',
  'orb',
  3.6,
  'Lança uma bomba que deixa uma poça de veneno.',
  'barb|Gunk Shot|O impacto espalha três poças venenosas.',
  ({ key, k, hit, amount, size, duration, up }) => {
    const choices = earlyTargets(Infinity, up ? 340 : 260).filter((e) => inFieldView(e, 0));
    for (let i = 0; i < amount; i++) {
      const at = earlyAim(choices) || {
        x: p.x + (runRandom() - 0.5) * (up ? 400 : 320),
        y: p.y + (runRandom() - 0.5) * (up ? 280 : 240),
      };
      const delay = (up ? 0.5 : 0.4) + 0.15 * i;
      const splash = (o, r, t) =>
        earlyDrop(key, k, 'orb', o, r * size, t, (e, z) => hit(e, 1, false, z), {
          life: duration,
          interval: 0.45,
        });
      if (!up) {
        splash(at, 44, delay);
        continue;
      }
      earlyDrop(key, k, 'orb', at, 40 * size, delay, (e, z) =>
        hit(e, 2.5, false, z, false, { knockback: 90 }),
      );
      const spin = runRandom() * TAU;
      for (let j = 0; j < 3; j++) {
        const o = offsetAt(
          at,
          spin + (j * TAU) / 3 + (runRandom() - 0.5) * 0.8,
          (52 + 48 * runRandom()) * size,
        );
        o.y = at.y + (o.y - at.y) * 0.7;
        splash(o, 24, delay + 0.26);
      }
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
  'herb|Seed Flare|Feixes radiais criam explosões de sementes.',
  ({ key, k, a, hit, amount, size, up, duration }) => {
    const wait = sky?.k === 1 ? 0 : up ? 0.4 : 1;
    if (wait) effect('mark', p, 0, 21, wait);
    const len = (up ? 208 : 240) * size;
    for (let i = 0; i < amount; i++) {
      const dir = a + (i * TAU) / amount;
      earlyBeam(key, k, 'leaf', p, dir - (up ? 0 : Math.PI / 4), len, 14 * size, duration, (e) => hit(e), {
        follow: true,
        delay: wait,
        spin: up ? 0 : Math.PI / 2 / duration,
      });
      if (up)
        for (let j = 1; j <= 2; j++) {
          const at = offsetAt(p, dir, (len * j) / 2);
          earlyDrop(key, k, 'leaf', at, 32 * size, wait + 0.08 * j, (e, z) => hit(e, 0.6, false, z));
        }
    }
  },
);
defineMove(
  'drum',
  'Drum Beating',
  'GRASS',
  'ring',
  1.9,
  'Ondas de raízes desaceleram o grupo. A terceira batida é maior e 60% mais forte.',
  'left|Giga Drain|Drena 35% do dano dos brotos presos aos alvos.',
  ({ key, k, hit, amount, size, duration, up, echo }) => {
    if (up) {
      for (const [i, foe] of earlyTargets(amount, 320).entries()) {
        earlyField(key, k, 'seed', foe, 18 * size, duration, (e, z) => hit(e, 1, false, z), {
          delay: 0.05 * i,
          interval: 0.3,
          motion: (z) => {
            z.x = foe.x;
            z.y = foe.y;
            z.dead = foe.hp <= 0;
          },
        });
      }
      return;
    }
    if (!echo) p.drumBeat = ((p.drumBeat || 0) + 1) % 3;
    const strong = p.drumBeat === 0;
    for (let i = 0; i < amount; i++)
      earlyRing(
        key,
        k,
        12,
        12 + 124 * size * (strong ? 1.35 : 1),
        duration,
        (e) => hit(e, strong ? 1.6 : 1),
        { delay: i * 0.25 },
      );
  },
);
defineMove(
  'venom',
  'Venoshock',
  'POISON',
  'beam',
  1.2,
  'Persegue alvos envenenados e causa o dobro do dano neles.',
  'toxin|Sludge Wave|Uma onda de veneno atinge todos os lados.',
  ({ key, k, hit, fire, a, amount, size, up }) => {
    if (up) {
      for (let i = 0; i < amount; i++) {
        let n = 0;
        earlyRing(
          key,
          k,
          12,
          184 * size,
          0.7,
          (e) => {
            const poisoned = e.poison?.until > clock;
            hit(e, poisoned ? 2 : 1);
            if (poisoned && n++ < 12)
              earlyDrop(key, k, 'orb', e, 40 * size, 0.04, (t, z) => hit(t, 0.5, false, z));
          },
          { delay: i * 0.32 },
        );
      }
      return;
    }
    const targets = earlyTargets(Infinity, 520).sort(
      (x, y) => Number(y.poison?.until > clock) - Number(x.poison?.until > clock),
    );
    multiple(amount, 0.08, (i) => {
      const shot = fire(a + (i % 2 ? -1 : 1) * (0.5 + 0.2 * Math.floor(i / 2)), 1, 276, 1, 10);
      shot.target = targets[i];
      shot.turnRate = 7;
      shot.len = 2;
      shot.impact = (e) => hit(e, e.poison?.until > clock ? 2 : 1, false, shot, true);
    });
  },
);
defineMove(
  'spikes',
  'Toxic Spikes',
  'POISON',
  'star',
  1.4,
  'Solta espinhos que explodem quando alguém pisa neles.',
  'barb|Barb Barrage|Lança espinhos que deslizam e explodem ao toque.',
  ({ key, k, hit, amount, size, duration, up }) => {
    const old = (p.moveFields || []).filter((z) => z.key === key && !z.dead);
    for (let i = 0; i < old.length - amount - 2; i++) old[i].dead = true;
    for (let i = 0; i < amount; i++) {
      const start = !up && i ? offsetAt(p, runRandom() * TAU, 20 + runRandom() * 20) : { x: p.x, y: p.y };
      const dir = clock * 1.3 + (TAU * i) / amount;
      const v = up ? 260 + runRandom() * 90 : 0;
      earlyField(
        key,
        k,
        'star',
        start,
        18 * size,
        duration,
        (foe, z) => {
          z.dead = true;
          const r = 60 * size;
          effect('ring', z, k, r, 0.25, 0, 6, key);
          for (const e of nearby(Infinity, z, r)) hit(e, 1, false, z);
        },
        up
          ? {
              motion: (z, t) => {
                const d = (v * (1 - Math.exp(-3.2 * t))) / 3.2;
                z.x = start.x + d * Math.cos(dir);
                z.y = start.y + 0.75 * d * Math.sin(dir);
              },
            }
          : {},
      );
    }
  },
);
defineMove(
  'pins',
  'Pin Missile',
  'BUG',
  'beam',
  1.2,
  'Agulhas disparam pelos lados e perseguem o alvo mais próximo.',
  'powder|Megahorn|Projéteis largos voltam e podem acertar outra vez.',
  ({ fire, amount, up, a, target }) => {
    multiple(amount, up ? 0.08 : 0.06, (i) => {
      const dir = up
        ? a + (i - (amount - 1) / 2) * 0.38
        : a + (i % 2 ? -1 : 1) * (0.9 + 0.15 * Math.floor(i / 2));
      const b = fire(dir, 1, 382, up ? Infinity : 1, up ? 16 : 6);
      b.len = up ? 1.5 : 1;
      if (up) boomerangShot(b, 1.5, 0.5);
      else {
        b.target = target;
        b.turnRate = 9;
      }
    });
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
  ({ key, k, a, amount, size, up, stats, hit }) => {
    const power = () =>
      clamp(1 + 2.5 * (1 - Math.hypot(p.glideX || 0, p.glideY || 0) / (baseWalk * unitScale)), 0.7, 2.2);
    if (up) {
      for (let i = 0; i < amount; i++) {
        const v = stats.speed * shotScale,
          reach = 240 * size,
          half = reach / v;
        const dir = a + (i * TAU) / amount;
        earlyField(key, k, 'ring', p, 24 * size, half * 2, (e, z) => hit(e, power(), false, z), {
          interval: 0.18,
          motion: (z, t) => Object.assign(z, offsetAt(p, dir, (half - Math.abs(t - half)) * v)),
        });
      }
      return;
    }
    const current = (p.moveFields || []).filter((z) => z.key === key && !z.dead);
    for (let i = 0; i < amount; i++) {
      const at = clock * stats.speed + (TAU * i) / amount;
      earlyOrb(key, k, 'ring', at, 68 * size, stats.speed, 18 * size, stats.cooldown + 0.05, 0.45, (e, z) =>
        hit(e, power(), false, z),
      );
      if (current[i]) {
        p.moveFields.at(-1).hits = current[i].hits;
        current[i].dead = true;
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
  'Varre as costas do parceiro e arremessa os perseguidores.',
  'fang|Breaking Swipe|Arremessa e enfraquece inimigos em todas as direções por 3 s.',
  ({ key, k, hit, up, size, a }) => {
    const back = (p.angle ?? a) + Math.PI;
    const r = (up ? 108 : 96) * size;
    effect('cut', p, k, r, 0.26, back, 18);
    for (const e of nearby(Infinity, p, r)) {
      if (!up && dist(p, e) > 25 && Math.cos(angle(p, e) - back) < Math.cos(1.3)) continue;
      hit(e);
      earlyToss(key, e, k, up ? 560 : 620, hit);
    }
  },
);
function hurricaneRadius(area) {
  return 128 * area;
}
defineMove(
  'gust',
  'Gust',
  'FLYING',
  'wing',
  3,
  'Uma rajada se expande ao seu redor e empurra os inimigos.',
  'feather|Hurricane|Ciclones em órbita puxam os inimigos próximos.',
  ({ key, k, stats, size, duration, hit, up, amount }) => {
    for (let i = 0; i < amount; i++) {
      if (up)
        earlyOrb(
          key,
          k,
          'wing',
          (i * TAU) / amount,
          hurricaneRadius(size),
          stats.speed,
          32 * size,
          duration,
          0.25,
          (e, z) => hit(e, 1, false, z),
          { pull: 92 * size },
        );
      else earlyRing(key, k, 12, 12 + 148 * size, duration, (e) => hit(e), { delay: i * 0.22 });
    }
  },
);
defineMove(
  'roost',
  'Roost',
  'FLYING',
  'heart',
  0.25,
  'Fique parado para recuperar vida. Uma rajada de vento protege o pouso.',
  'left|Oblivion Wing|Drena vida dos inimigos. Parar por 0,6 s dobra os alvos.',
  ({ key, k, rank, up, echo, stats, hit, circle, amount, size }) => {
    const time = p.moving ? 0 : clock - (p.standingSince ?? clock);
    if (up) {
      const targets = earlyTargets(Infinity, 420)
        .filter((e) => inFieldView(e, 0))
        .slice(0, amount * (time >= 0.6 ? 2 : 1));
      for (const [i, t] of targets.entries()) {
        earlyDrop(key, k, 'wing', t, 30 * size, 0.1 + i * 0.04, (e, z) => hit(e, 1, false, z));
        links.push({ key: 'roost', x: p.x, y: p.y, bx: t.x, by: t.y, t: clock });
      }
      return;
    }
    const quick = hasPath('roost', 'quickRest'),
      deep = hasPath('roost', 'deepRest');
    const wait = (rank < 4 ? 1 : rank < 7 ? 0.8 : 0.6) * (quick ? 0.5 : 1) * (deep ? 1.4 : 1);
    if (time < wait) return;
    if (time - wait < stats.cooldown) circle(p, 80);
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
  'Acelera, repele ataques e reduz em 40% o dano recebido.',
  '',
  ({ key, k, duration, hit, size }) => {
    p.guardUntil = clock + duration;
    earlyField(key, k, 'ring', p, 30 * size, duration, (e) => hit(e), {
      interval: 0.25,
      motion: (z) => {
        z.x = p.x;
        z.y = p.y;
        if (shots.length) shots = shots.filter((b) => !b.bad || dist(b, p) > z.r + b.r);
      },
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
  ({ key, k, hit, fire, a, up, amount, size }) => {
    const dir = up ? a : (p.angle ?? a);
    for (let i = 0; i < amount; i++) {
      const angle = dir + (TAU * i) / amount;
      if (up)
        later(i * 0.04, () => {
          const b = fire(angle, 1, 420, Infinity, 28);
          b.len = 0.55;
          b.growth = 44 * size;
        });
      else
        earlyField(key, k, 'wing', p, 40 * size, 0.22, (e) => hit(e), {
          delay: i * 0.08,
          motion: (z) => {
            Object.assign(z, offsetAt(p, angle, 36 * size));
            z.angle = angle;
          },
        });
    }
  },
);
defineMove(
  'cannon',
  'Flash Cannon',
  'STEEL',
  'beam',
  2.2,
  'Dispara luz concentrada que atravessa os inimigos.',
  'coat|Steel Beam|Os feixes varrem um arco e acertam a cada 0,2 s.',
  ({ key, k, hit, fire, a, up, amount, size, duration }) => {
    for (let i = 0; i < amount; i++) {
      const j = i - (amount - 1) * 0.5;
      if (!up) fire(a + 0.3 * j, 1, 300, Infinity, 16).len = 2.2;
      else {
        const spin = i % 2 ? -1 : 1;
        earlyBeam(
          key,
          k,
          'beam',
          p,
          a + 0.7 * j - 0.275 * spin,
          380 * size,
          16 * size,
          duration,
          (e) => hit(e),
          { follow: true, spin: (0.55 * spin) / duration, interval: 0.2 },
        );
      }
    }
  },
);
defineMove(
  'brine',
  'Brine',
  'WATER',
  'drop',
  1.5,
  'A salmoura cai sobre os mais feridos. Causa dano dobrado em quem tiver menos da metade da vida.',
  'dice|Water Spout|Antecipa o movimento dos feridos e causa mais dano com PV altos.',
  ({ up, mine, amount }) => {
    const bonus = (e) => (e.hp < e.max / 2 ? 2 : 1);
    const targets = en
      .filter((e) => e.hp > 0 && inFieldView(e, 0) && dist(p, e) <= (up ? 230 : 220) * shotScale)
      .sort((l, r) => l.hp / l.max - r.hp / r.max || dist(p, l) - dist(p, r) || l.uid - r.uid)
      .slice(0, amount);
    if (!up) {
      targets.forEach((t, i) => mine(t, 15 * shotScale, 0.28 + i * 0.08, bonus));
      return;
    }
    const power = 0.6 + 0.65 * clamp(p.hp / p.max, 0, 1);
    for (let i = 0; i < amount && targets.length; i++) {
      const t = targets[i % targets.length],
        wait = 0.72 + i * 0.05;
      const spot = offsetAt(t, angle(t, p), Math.min(dist(t, p), (t.s || 0) * wait));
      if (i >= targets.length) {
        spot.x += (runRandom() - 0.5) * 88;
        spot.y += (runRandom() - 0.5) * 52.8;
      }
      mine(spot, 32, wait, (e) => bonus(e) * power);
    }
  },
);
defineMove(
  'cold',
  'Sheer Cold',
  'ICE',
  'star',
  3.5,
  'Uma onda de gelo desacelera e finaliza selvagens com poucos PV.',
  'frost|Glacial Lance|Lanças explodem na ponta e finalizam selvagens com até 25% dos PV.',
  ({ key, k, a, hit, fire, amount, size, duration, stats, up, rank }) => {
    const threshold = up ? 0.25 : [0.2, 0.2, 0.2, 0.24, 0.24, 0.27, 0.27, 0.3][rank - 1];
    const finish = (e) => earlyFinish(e, threshold, k);
    if (!up)
      return earlyRing(key, k, 16, 160 * size, duration, (e) => {
        hit(e);
        finish(e);
      });
    multiple(amount, 0.08, (i) => {
      const dir = a + (i - (amount - 1) / 2) * 0.32;
      const b = fire(dir, 1, 580, Infinity, 16, finish);
      b.len = 0.8;
      const point = { x: b.x + b.vx * b.len, y: b.y + b.vy * b.len };
      earlyDrop(key, k, 'star', point, 68 * size, 0.8, (e, z) => {
        hit(e, 0.6, false, z);
        finish(e);
      });
    });
  },
);
defineMove(
  'shuriken',
  'Water Shuriken',
  'WATER',
  'star',
  0.9,
  'Arremessa estrelas de água em rajadas rápidas.',
  'speed|Aqua Cutter|As estrelas se prendem ao alvo e cortam a cada 0,1 s.',
  ({ key, k, fire, hit, amount, up, a, stats, size }) => {
    const targets = earlyTargets(amount, up ? 400 : 600);
    multiple(amount, up ? 0.06 : 0.05, (i) => {
      const dir = a + (i - (amount - 1) * 0.5) * (up ? 0.3 : 0.5);
      const b = fire(dir, 1, 390, up ? Infinity : 2, up ? 18 : 8);
      b.target = targets[i];
      b.turnRate = up ? 40 : 10;
      b.len = up ? 6 : 1.6;
      if (up) {
        const impact = b.impact;
        b.impact = (e) => {
          impact(e);
          b.len = 0;
          earlyField(key, k, 'star', e, 18 * size, 1.3, (t, z) => hit(t, 1, false, z, true), {
            delay: 0.1,
            interval: 0.1,
            motion: (z) => {
              z.x = e.x;
              z.y = e.y;
              z.dead = e.hp <= 0;
            },
          });
        };
      }
    });
  },
);

// Áreas que acompanham a animação. A janela de acerto é individual por instância,
// inclusive quando dois golpes do mesmo tipo se encontram no mesmo ponto.
function earlyField(key, k, icon, origin, radius, life, strike, options = {}) {
  const born = clock + (options.delay || 0);
  const z = {
    key,
    k,
    icon,
    x: origin.x,
    y: origin.y,
    origin,
    born,
    until: born + life,
    r: radius,
    radius,
    hits: new WeakMap(),
    strike,
    ...options,
  };
  (p.moveFields ??= []).push(z);
  return z;
}
function offsetAt(origin, dir, d) {
  return { x: origin.x + d * Math.cos(dir), y: origin.y + d * Math.sin(dir) };
}
function earlyTargets(n, r = Infinity, anchor = p) {
  return en
    .filter((e) => e.hp > 0 && dist(e, anchor) <= r)
    .sort((a, b) => dist(a, anchor) - dist(b, anchor) || a.uid - b.uid)
    .slice(0, n);
}
function earlyAim(list) {
  return list[Math.floor(list.length * runRandom())];
}
function earlyOrb(key, k, icon, dir, reach, speed, r, life, interval, hit, options = {}) {
  const { spread = 0 } = options;
  earlyField(key, k, icon, p, r, life, hit, {
    interval,
    motion: (z, t) => {
      const a = dir + t * speed;
      Object.assign(z, offsetAt(p, a, reach + t * spread));
      z.angle = a + Math.PI * 0.5;
    },
    ...options,
  });
}
function earlyRing(key, k, r, end, time, hit, opt = {}) {
  const center = opt.fixed ? { x: p.x, y: p.y } : p;
  earlyField(key, k, 'ring', center, r, time, hit, {
    ring: true,
    motion: (z, t) => {
      z.x = center.x;
      z.y = center.y;
      z.r = r + (end - r) * Math.min(1, t / time);
    },
    ...opt,
  });
}
function tickEarlyMoves() {
  if (!p?.moveFields?.length) return;
  const live = p.moveFields;
  let n = 0;
  for (const z of live) {
    const t = clock - z.born;
    if ((!z.lineTrait && !p.moves[z.key]) || clock >= z.until || z.dead) continue;
    live[n++] = z;
    if (t < 0) continue;
    z.motion?.(z, t);
    if (z.dead || z.startHit > clock || z.endHit <= clock) continue;
    if (z.pull) {
      for (const e of en)
        if (e.hp > 0 && !e.big && dist(e, z) < z.pull && dist(e, z) > z.r) knockBack(e, angle(e, z), 35);
    }
    if (!z.sweep && (!z.checked || z.motion)) {
      hitProps(z.x, z.y, z.r);
      z.checked = true;
    }
    if (z.next > clock) continue;
    for (const e of en) {
      if (e.hp <= 0 || z.hits.get(e) > clock) continue;
      if (z.touch ? !z.touch(e, z, t) : dist(e, z) > z.r + e.r) continue;
      z.hits.set(e, z.interval ? clock + z.interval : Infinity);
      const prior = activePathField;
      activePathField = z;
      try {
        z.strike(e, z, t);
      } finally {
        activePathField = prior;
      }
      if (z.dead) break;
    }
  }
  live.length = n;
}
// Alguns contatos breves e marcas sobre os alvos ficavam escondidos por
// inteiro sob os selvagens. A onda de choque continua desenhada no chão.
function paintEarlyMoves(g, fields = p?.moveFields, above = null) {
  if (!fields?.length) return;
  g.save();
  for (const z of fields) {
    if (z.dead || clock >= z.until) continue;
    if (above && !z.ring && (z.key === 'dex_curse' || z.key === 'dex_forcePalm' ||
        z.key === 'dex_dynamicPunch' || (z.pool && p.evolved[z.key] &&
        (z.key === 'focus' || z.key === 'mach' || z.key === 'stones')))) {
      above.push(z);
      continue;
    }
    if (clock < z.born && z.fireOrigin) {
      evolvedFx.fireFlight(g, z);
      continue;
    }
    if (!inFieldView(z, z.surfPart === 0 ? z.r * 5 : z.r + 10)) continue;
    if (clock < z.born) {
      if (z.key === 'sludge') fieldFx.flight(g, z);
      else upgradeFx.fall(g, z);
      continue;
    }
    g.globalAlpha = Math.min(1, (z.until - clock) / 0.08);
    if (fieldFx.paint(g, z) || strikeFx.paint(g, z) || upgradeFx.paint(g, z)) continue;
    if (tutorFx.field(g, z) || partnerFx.paint(g, z) || catalogField.paint(g, z) || legendLook.field(g, z)) continue;
    if (z.paint) {
      g.save();
      z.paint(g, z);
      g.restore();
      continue;
    }
    if (z.key === 'orbit' && z.pool && z.icon === 'flame') {
      evolvedFx.starFire(g, z);
      continue;
    }
    if (z.key === 'orbit' && z.pool && z.icon === 'drop') {
      evolvedFx.surf(g, z);
      continue;
    }
    if (z.key === 'basic' && z.icon === 'leaf') {
      evolvedFx.storm(g, z);
      continue;
    }
    const tint = tones[z.k][3];
    if (z.ring || z.pool) {
      disk(g, z.x, z.y, z.r, tint + '25');
      g.lineWidth = 2;
      g.strokeStyle = tint + 'ab';
      g.beginPath();
      g.arc(z.x, z.y, z.r, 0, TAU);
      g.stroke();
      if (z.ring) continue;
    }
    if (z.span) {
      const a = z.angle || 0;
      const w = Math.max(4, 2 * z.r);
      g.save();
      g.translate(z.x, z.y);
      g.rotate(a);
      g.fillStyle = tint + '70';
      g.fillRect(0, -w / 2, z.span, w);
      g.fillStyle = tint;
      g.fillRect(0, -3, z.span, 6);
      for (let x = 12; x < z.span; x += 26) stamp(g, z.icon, z.k, x, 0, 16);
      g.restore();
      continue;
    }
    if (z.icon) stamp(g, z.icon, z.k, z.x, z.y, Math.min(50, Math.max(10, 2 * z.r)), z.angle ?? clock * 4);
  }
  g.restore();
}
// Faixa orientada pelo golpe. Vários pontos podem ser tocados, mas cada
// inimigo só recebe um impacto enquanto a faixa estiver ativa.
function earlyBeam(key, k, icon, base, heading, length, thickness, life, hit, opt = {}) {
  const start = { x: base.x, y: base.y };
  earlyField(key, k, icon, start, thickness, life, hit, {
    span: length,
    sweep: opt.grow || 0,
    angle: heading,
    motion: (z, t) => {
      if (opt.follow) {
        z.x = base.x;
        z.y = base.y;
      }
      z.angle = heading + (opt.spin || 0) * t;
      z.span = opt.grow ? Math.min(length, t * opt.grow) : length;
      // O brilho permanece após o impacto. Cada ponto só causa dano por 50 ms.
      z.tail = z.sweep ? Math.max(0, (t - 0.05) * z.sweep) : 0;
      if (z.tail > z.span) {
        z.next = Infinity;
        return;
      }
      const first = z.tail ? offsetAt(z, z.angle, z.tail) : z;
      const end = offsetAt(z, z.angle, z.span);
      sliceProps(first.x, first.y, end.x, end.y, z.r);
    },
    touch: (e, z) => {
      const dx = e.x - z.x,
        dy = e.y - z.y,
        co = Math.cos(z.angle),
        si = Math.sin(z.angle);
      const along = clamp(dx * co + dy * si, z.tail, z.span);
      return Math.hypot(dx - along * co, dy - along * si) <= z.r + e.r;
    },
    delay: opt.delay || 0,
    interval: opt.interval,
    paint: opt.paint,
  });
}
function paintBeamFront(g, z) {
  const age = clock - z.born, colors = tones[z.k], thick = z.r;
  const start = Math.max(0, z.span - (z.until - clock) * z.sweep);
  g.translate(z.x, z.y);
  g.rotate(z.angle);
  // O disparo pode surgir entre a atualização dos campos e o desenho deste quadro.
  if (z.icon === 'drop') return evolvedFx.jet(g, start, Math.min(z.span, age * z.sweep), thick, age);
  const length = z.span - start;
  rect(g, start, -thick, length, thick * 2, colors[1] + '98');
  rect(g, start, -thick * 0.66, length, thick * 1.32, colors[2]);
  rect(g, start, -thick * 0.24, length, thick * 0.48, colors[4]);
  for (let d = start + (age * 480) % 36; d < z.span; d += 36) {
    const side = Math.sin(d * 0.11) > 0 ? 1 : -1;
    rect(g, d, side * thick * 0.8, Math.min(14, z.span - d), 2, colors[3]);
  }
  stamp(g, z.icon, z.k, z.span, 0, thick * 3, age * 12);
}
function paintPumpSplash(g, z) {
  evolvedFx.splash(g, z);
}
function earlyDrop(key, k, icon, where, r, delay, hit, opts = {}) {
  const pos = { x: where.x, y: where.y };
  if (delay && key === 'sludge' && typeof fieldFx !== 'undefined') fieldFx.lob(pos, !!p.evolved.sludge, opts);
  else if (delay) effect('mark', pos, k, r, delay);
  return earlyField(key, k, icon, pos, r, opts.life || 0.09, hit, { delay, pool: true, ...opts });
}

function earlyFinish(e, fraction, k) {
  if (e.hp > 0 && e.hp <= fraction * e.max && !e.big && !e.shiny && !e.elite && !e.alpha && !e.legend)
    damage(e, Math.ceil(e.hp), k, true, false, null);
}
function earlyToss(key, e, k, force, hit) {
  if (e.big || e.hp <= 0) return;
  const d = angle(p, e);
  knockBack(e, d, force);
  if (p.training) return;
  earlyField(
    key,
    k,
    null,
    e,
    e.r,
    0.18,
    (other, z) => hit(other, 0.6, false, z, false, { status: false, knockback: 0 }),
    {
      motion: (z) => {
        z.x = e.x;
        z.y = e.y;
        if (!e.push) z.dead = true;
      },
      touch: (other, z) => other !== e && dist(other, z) <= other.r + z.r,
    },
  );
}

// Ditto pode equipar Ember e Water Gun juntos. A segunda técnica precisa de
// recarga, especializações e dano próprios, mesmo antes de aprender Ember.
pathsByMove.copyGun = pathsByMove.gun;
defineMove(
  'copyGun', 'Water Gun', 'WATER', 'drop', 0.7,
  'Um jato de água atravessa a horda e empurra os alvos.',
  'band|Hydro Pump|Abre vários jatos em leque que explodem no fim do alcance.',
  ({ key, target, stats, up, echo }) =>
    basicVolley(2, target, echo ? { ...stats, damage: stats.damage * 0.5 } : stats, up, true, key),
);
