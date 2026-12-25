function newTension() {
  return {
    level: 0,
    reach: 0.5,
    harm: 0,
    bank: 0,
    waves: 0,
    rate: 1,
    cap: 1,
    near: 0,
    speed: 1,
    elite: 0,
    share: 1,
    finale: false,
    bossNear: false,
    puddles: [],
  };
}
let tension = newTension();
function resetTension() {
  tension = newTension();
}
function senseHit(amount) {
  if (amount > 0) tension.harm += amount / (6 * Math.max(1, p.max));
}
function senseKill(e) {
  if (e.big || e.flyby || !W || !H) return;
  // Para a câmera retangular centrada, a maior fração de um semieixo é a
  // distância ao alvo dividida pela distância à borda na mesma direção.
  const fraction = 2 * Math.max(Math.abs(e.x - p.x) / W, Math.abs(e.y - p.y) / H);
  tension.reach = (49 * tension.reach + Math.min(1.5, fraction)) / 50;
}
function lootShare(e) {
  return e.big ? 1 : tension.share * (e.weight || 1);
}
function tickTension(dt) {
  const t = tension,
    g = tensionGains[difficulty];
  tickPuddles();
  t.finale = !endless && boss?.index === 5;
  t.bossNear =
    !!boss && !endless && !t.finale && clock - boss.spawned < 60 && dist(boss, p) <= Math.hypot(W, H) * 0.6;
  if (!t.finale) {
    t.harm *= Math.exp(-dt / 6);
    if (clock >= 90) {
      const ceiling = clamp((clock - 90) / 510, 0, 1);
      // Variação em blocos de 180 segundos: recuo forte com dano recente,
      // recuo leve em cerco e avanço progressivo quando o campo fica livre.
      const trend = t.harm > 0.01 || p.hp < p.max / 2 ? -6 : t.reach < 0.3 ? -2 : clamp(4 * t.reach - 1, 1, 2);
      t.level = clamp(t.level + (trend * dt) / 180, 0, ceiling);
    }
  }
  const level = t.finale ? 0 : t.level;
  t.rate = 1 + g.rate * level;
  t.share = 1 / t.rate;
  t.cap = endless ? 1 : 1 + g.cap * level;
  t.near = g.near * level;
  t.speed = 1 + g.speed * level;
  t.elite = g.elite * level;
  if (!endless && !t.bossNear && !t.finale) {
    t.bank += level * dt;
    while (t.bank >= g.period) {
      t.bank -= g.period;
      tensionWave(t.waves++ % 2 ? 'swarm' : 'ring', 10 + Math.round(14 * level));
    }
  }
  return t;
}
function tensionDistance(a) {
  const far = Math.hypot(W, H) * 0.5 + 12 * unitScale;
  const edge = 0.5 / Math.max(Math.abs(Math.cos(a)) / W, Math.abs(Math.sin(a)) / H);
  return far - tension.near * Math.max(0, far - edge - 36 * unitScale);
}
function tensionSpawn(cap, regular, elites, traits, weight = 1) {
  if (regular === undefined || elites === undefined) {
    regular = 0;
    elites = 0;
    for (const enemy of en)
      if (!enemy.big && enemy.hp > 0) {
        if (!enemy.flyby || endless) regular++;
        if (enemy.elite && !enemy.shiny) elites++;
      }
  }
  const round = currentRound(),
    role = spitDifficulty[difficulty];
  const armed =
    round.spitter &&
    !tension.finale &&
    clock >= role.from &&
    countSpitters() < role.limit &&
    wildRandom() < role.chance;
  const id = armed ? round.spitter : habitat(p.x, p.y, traits);
  const a = wildRandom() * TAU;
  const e = spawnWild(false, a, tensionDistance(a), id, false, weight);
  e.born = clock;
  if (e.shiny) {
    const d = Math.min(W, H) / 2 - 16 * unitScale;
    e.x = p.x + Math.cos(a) * d;
    e.y = p.y + Math.sin(a) * d;
    return e;
  }
  e.s *= tension.speed;
  if (armed) {
    e.spitter = { cool: 1 + wildRandom() * 1.5, charging: 0, flavor: shotTraits(e.types[0]) };
    e.flank = 0;
    e.ranger = false;
    e.shot = false;
  }
  const room = !tension.finale && elites < cap * 0.3;
  if (room && (regular >= cap * 0.9 || (tension.elite > 0 && wildRandom() < tension.elite))) {
    e.elite = true;
    e.hp = e.max = Math.round(e.max * 1.6);
    e.contact *= 1.25;
    e.xp *= 1.6;
    e.r *= 1.15;
  }
  if (e.id === round.runner) runnerStats(e);
  return e;
}
// A mesma formação serve para um evento fixo e para uma onda adicional.
// No enxame a direção fica definida no nascimento, sem perseguir o parceiro.
function tensionWave(
  kind,
  count,
  species = weightedDraw(currentRound().plain.slice(), 1, wildRandom)[0],
  weight = 1,
) {
  const ring = kind === 'ring';
  const radius = Math.hypot(W, H) * 0.5 + 12 * unitScale;
  if (ring) {
    for (let i = 0; i < count; i++) {
      const e = spawnWild(false, (i * TAU) / count, radius - 20 * unitScale, species, true, weight);
      e.born = clock;
    }
    return;
  }
  const heading = wildRandom() * TAU,
    dx = Math.cos(heading),
    dy = Math.sin(heading);
  const speed = wildProfiles[species][3] * unitScale * 1.7;
  for (let i = 0; i < count; i++) {
    const across = (wildRandom() * 140 - 70) * unitScale,
      back = radius + wildRandom() * 60 * unitScale;
    const a = heading + Math.atan2(across, -back);
    const e = spawnWild(false, a, Math.hypot(back, across), species, true, weight);
    e.born = clock;
    e.angle = heading;
    e.flyby = { vx: dx * speed, vy: dy * speed, time: (2 * radius + 120 * unitScale) / speed };
  }
}
function flybyStep(e, dt) {
  const f = e.flyby;
  f.time -= dt;
  if (f.time <= 0) {
    e.hp = 0;
    return;
  }
  if (heldStill(e)) {
    e.moving = false;
    return;
  }
  e.moving = true;
  e.x += f.vx * dt;
  e.y += f.vy * dt;
  tickPose(e, dt);
  if (dist(e, p) < e.r + p.r)
    damage(p, bodyDamage(e), 4, false, false, hitSource(e, e.flyby ? 'Debandada' : 'Contato'), e);
}

// Antes de renovar remove só os selvagens fora da câmera, preservando shinies.
// Um candidato com 12 s abre espaço no teto. Um com 60 s já pode sair mesmo
// antes de a população lotar. Não atribuímos abate ou XP por essa saída.
function fillHorde(cap, weight = 1) {
  let regular = 0,
    traits = 0,
    elites = 0;
  const stale = [];
  for (const e of en) {
    if (e.big || e.hp <= 0) continue;
    if (!e.flyby || endless) regular++;
    if (e.elite && !e.shiny) elites++;
    if (!ordinary(e.id)) traits++;
    if (e.nest || e.shiny || e.flyby || e.dash || e.cast || e.spitter?.charging || e.beam || e.fuse > 0) continue;
    if (clock - (e.born ?? 0) < 12) continue;
    if (Math.abs(e.x - p.x) > W / 2 + 32 * unitScale || Math.abs(e.y - p.y) > H / 2 + 32 * unitScale)
      stale.push(e);
  }
  // A lista de inimigos mantém a ordem de nascimento.
  let retired = 0;
  function retire() {
    const e = stale[retired++];
    e.hp = 0;
    if (e.elite) elites--;
    if (!ordinary(e.id)) traits--;
    regular--;
  }
  while (spawn >= 1) {
    spawn--;
    if (regular >= cap) {
      if (retired === stale.length) continue;
      retire();
      if (weight > 1 && regular >= cap) continue;
    }
    const e = tensionSpawn(cap, regular, elites, traits, weight);
    if (!ordinary(e.id)) traits++;
    if (e.elite && !e.shiny) elites++;
    regular++;
  }
  if (stale[retired] && clock - (stale[retired].born ?? 0) >= 60) retire();
}
const spitDifficulty = [
  { from: 180, chance: 0.06, limit: 4, delay: 5, power: 0.8, min: 1, max: 1 },
  { from: 150, chance: 0.09, limit: 7, delay: 3.8, power: 1.15, min: 1, max: 2 },
  { from: 120, chance: 0.13, limit: 10, delay: 2.6, power: 1.15, min: 2, max: 3 },
];
function countSpitters() {
  let n = 0;
  for (const e of en) if (e.spitter && e.hp > 0) n++;
  return n;
}
// Velocidades e raios em pixels do mapa. A câmera usa unitScale unidades por pixel.
const venomRadius = 11 * unitScale;
// Cor, ícone, velocidade, tempo de carga, tiros mínimos, abertura, raio, potência.
const spitTypes = {
  0: [0, 'seed', 80, 0.45, 3, 0.32, 3, 0.7],
  1: [1, 'flame', 85, 0.45, 1, 0.2, 4, 1.15],
  2: [2, 'drop', 72, 0.45, 1, 0.2, 5, 1],
  4: [3, 'drop', 70, 0.5, 1, 0.2, 4, 0.8],
  8: [6, 'star', 120, 0.75, 1, 0.16, 3, 1],
};
function shotTraits(type) {
  return spitTypes[type === 16 ? 0 : type] || [5, 'orb', 80, 0.45, 1, 0.2, 4, 1];
}

function spitVolley(e) {
  const [k, icon, baseSpeed, , minimum, spread, radius, mul] = e.spitter.flavor;
  const role = spitDifficulty[difficulty];
  let active = 0;
  for (const b of shots) if (b.spit) active++;
  if (active >= 40) return;
  sfx('spit', 110);
  const n = Math.max(minimum, role.min + Math.floor(wildRandom() * (1 + role.max - role.min)));
  const power = e.contact * role.power * 1.1 * mul;
  const venom = e.types[0] === 4;
  const speed = baseSpeed * unitScale;
  const range = venom ? Math.min(e.spitter.range ?? dist(e, p), 260 * unitScale) : 260 * unitScale;
  const duration = range / speed;
  const aim = e.spitter.aim ?? angle(e, p);
  for (let i = 0; i < n; i++) {
    const a = aim + (i - (n - 1) * 0.5) * spread;
    shoot(e, a, k, power, speed, radius * unitScale, 1);
    const b = shots.at(-1);
    b.spit = true;
    b.hostileIcon = icon;
    b.len = duration;
    if (venom) {
      // O alcance travado na carga começa nos pés do atirador. O deslocamento
      // visual aplicado por shoot faria a poça cair além do ponto marcado.
      b.x = e.x;
      b.y = e.y;
      b.puddle = {
        x: b.x + b.vx * duration,
        y: b.y + b.vy * duration,
        at: clock + duration,
        d: b.d * 0.5,
        source: hitSource(e, 'Poça de veneno'),
      };
      b.puddle.inFlight = b;
      tension.puddles.push(b.puddle);
    }
  }
}
function spitterStep(e, dt) {
  const s = e.spitter;
  const d = dist(e, p),
    a = angle(e, p);
  const inset = Math.min(W * 0.5 - Math.abs(e.x - p.x), H * 0.5 - Math.abs(e.y - p.y));
  e.moving = false;
  tickPose(e, dt);
  if (s.charging) {
    s.charging = Math.max(0, s.charging - dt);
    if (!s.charging) {
      spitVolley(e);
      s.cool = spitDifficulty[difficulty].delay * (0.85 + 0.3 * wildRandom());
    }
  } else {
    s.cool -= dt;
    e.angle = a;
    if (s.cool <= 0 && inset >= 0 && d <= 230 * unitScale && !tension.finale) {
      s.aim = a;
      s.range = d;
      s.charging = s.flavor[3];
      attack(e, a, s.charging * 1.5, null);
    } else {
      const stride =
        inset < 14 * unitScale || d > 190 * unitScale
          ? 1
          : d < Math.min(110 * unitScale, 0.4 * Math.min(W, H))
            ? -0.6
            : 0;
      const pace = stride * foeSpeed(e) * dt;
      e.moving = pace !== 0;
      if (e.moving) {
        e.x += Math.cos(a) * pace;
        e.y += Math.sin(a) * pace;
        settleTerrain(e, dt);
      }
    }
  }
  if (d < e.r + p.r) damage(p, bodyDamage(e), 4, false, false, hitSource(e, e.flyby ? 'Debandada' : 'Contato'), e);
}
function activeVenom(pool) {
  return !pool.inFlight && clock >= pool.at && clock < pool.at + 2.3;
}
function tickPuddles() {
  const pools = tension.puddles;
  if (!pools.length) return;
  let n = 0;
  for (const pool of pools) {
    if (pool.inFlight && !shots.includes(pool.inFlight)) continue;
    if (clock >= pool.at + 2.6) continue;
    if (activeVenom(pool) && dist(p, pool) < venomRadius)
      damage(p, pool.d, 4, false, false, pool.source);
    pools[n++] = pool;
  }
  pools.length = n;
}
function paintSpitters(g) {
  for (const e of en) {
    if (!e.spitter?.charging) continue;
    const f = e.spitter.flavor;
    glow(g, e.x, e.y - 7, 27, f[0], 0.7);
    stamp(g, f[1], f[0], e.x, e.y - 26, 10 + 8 * (1 - e.spitter.charging / f[3]));
  }
  for (const o of tension.puddles) {
    const active = activeVenom(o);
    disk(g, o.x, o.y, venomRadius, active ? '#7b2991d9' : '#b75dd451');
    disk(g, o.x, o.y, 8 * unitScale, active ? '#c063e4' : '#9848a262');
    if (active) disk(g, o.x - 3 * unitScale, o.y + Math.sin(clock * 9) * 3 * unitScale, 2 * unitScale, '#fde8ff');
  }
}
