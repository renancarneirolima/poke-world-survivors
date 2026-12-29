const threats = [
  { id: 95, mass: 20, name: 'Onix', move: 'Rock Slide' },
  { id: 143, mass: 30, name: 'Snorlax', move: 'Body Slam' },
  { id: 144, mass: 30, name: 'Articuno', move: 'Ice Beam' },
  { id: 145, mass: 30, name: 'Zapdos', move: 'Thunder' },
  { id: 146, mass: 30, name: 'Moltres', move: 'Fire Blast' },
  { id: 150, mass: 50, name: 'Mewtwo', move: 'Psystrike' },
  { id: 493, mass: 999, name: 'Arceus', move: 'Judgment' },
];
const trios = [
  threats.slice(2, 5),
  [
    { id: 243, mass: 30, name: 'Raikou', move: 'Thunder' },
    { id: 244, mass: 30, name: 'Entei', move: 'Sacred Fire' },
    { id: 245, mass: 30, name: 'Suicune', move: 'Surf' },
  ],
  [
    { id: 377, mass: 30, name: 'Regirock', move: 'Rock Slide' },
    { id: 378, mass: 30, name: 'Regice', move: 'Ice Beam' },
    { id: 379, mass: 30, name: 'Registeel', move: 'Iron Head' },
  ],
];
const mythicals = [
  { id: 151, mass: 40, name: 'Mew', move: 'Psychic' },
  { id: 251, mass: 40, name: 'Celebi', move: 'Leaf Storm' },
  { id: 385, mass: 40, name: 'Jirachi', move: 'Doom Desire' },
];
const bossRoster = [...threats, ...trios[1], ...trios[2], ...mythicals];
// O trio inteiro usa o mesmo sorteio. Consultar o diário ou pré-carregar
// as animações não consome números aleatórios das hordas.
function threatFor(index) {
  if (index < 2 || index > 4) {
    const boss = threats[index];
    return boss && p?.pressure && p.id === boss.id ? { ...boss, name: 'Clone de ' + boss.name } : boss;
  }
  const pool = p?.pressure ? trios.filter((group) => !group.some((t) => t.id === p.id)) : trios;
  return pool[Math.floor(seed(mapSeed, 701) * pool.length)][index - 2];
}
function mythicalGuest() {
  const available = mythicals.filter((m) => !p?.pressure || m.id !== p.id);
  const missing = available.filter((m) => p?.mythicalHunt?.missing?.includes(m.id));
  const dry = missing.length ? p.mythicalHunt.dry : 0;
  const odds = dry >= 20 ? 1 : 0.1 + Math.max(0, dry - 5) * 0.06;
  if (seed(mapSeed, 702) >= odds) return null;
  const pool = missing.length ? missing : available;
  return pool[Math.floor(seed(mapSeed, 703) * pool.length)];
}
// A posição também identifica as preferências, os recordes e os replays das versões anteriores.
const modes = ['Fácil', 'Normal', 'Difícil', 'Pesadelo'];
const bossTimes = [150, 300, 420, 570, 720, 900];
let difficulty = modes.indexOf('Normal'),
  nextBoss,
  defeated,
  endless,
  tier,
  biome,
  mapSeed,
  record = 0;
try {
  const saved = Number(localStorage.getItem('worldDifficulty')?.trim() || NaN);
  if (Number.isInteger(saved) && saved >= 0 && saved < modes.length) difficulty = saved;
} catch {}
function bestTime() {
  try {
    return Number(localStorage['bestSurvival' + difficulty]) || 0;
  } catch {
    return 0;
  }
}
function setDifficulty(n) {
  difficulty = n;
  record = bestTime();
  try {
    localStorage.worldDifficulty = n;
  } catch {}
  ui.querySelectorAll('.difficulty button').forEach((el, i) => el.setAttribute('aria-pressed', i === n));
  $('.tally').innerHTML = icon('star', 6) + (record ? 'Recorde ' + fmt(record) : 'Sobreviva 15 min');
}
function startSurvival() {
  mapSeed = streams.key;
  chunks.clear();
  biome = biomeAt(0, 0);
  resetTension();
  nextAlpha = firstAlphaTime;
  nextBoss = bossTimes[0];
  waveIndex = 0;
  resetClimate();
  resetEvents();

  defeated = 0;
  endless = false;
  tier = 0;
  for (let id of [
    ...currentRound().ids,
    ...threats.map((_, index) => threatFor(index).id),
    ...(mythicalGuest() ? [mythicalGuest().id] : []),
    partners.dex(starter),
    partners.dex(starter, 1),
    partners.dex(starter, 2),
  ])
    preload(id);
}
function continueEndless() {
  recordAction('continueEndless');
  endless = { nextWave: clock + 40, waves: 0, defeats: 0 };
  nextBoss = Math.max(1200, clock + 60);

  p.hp = p.max;
  p.inv = 2;
  p.ult = 0;
  resume();
  say('Modo sem fim · Arceus aos ' + fmt(nextBoss), 3);
}
function arrivalHP(index, base, victories = 0) {
  if (index < 2) return base;
  // Primeiro o multiplicador de dificuldade e as voltas do modo sem fim.
  // As pausas entre fases compensam a redução de PV na entrada.
  const hp = index === 6 ? Math.round(bossProfiles[493][1] * rules().life * 1.5 ** victories) : base;
  return Math.round(hp * 0.85);
}
// Uma rolagem independente para cada encontro, inclusive as voltas de Arceus.
function legendShiny(id, lap = 0) {
  return !!legends[id] && seed(mapSeed ^ 9731, id + lap * 1024) < legendShinyChance;
}
function spawnChief(spec, index, heading, entry) {
  const e = spawnWild(true, heading, entry, spec.id);
  e.hp = e.max = arrivalHP(index, e.max, endless ? endless.defeats : 0);
  Object.assign(e, spec, { index, spawned: clock });
  if (legendShiny(e.id, endless?.defeats)) {
    e.shiny = true;
    e.name += ' Shiny';
  }
  if (legends[e.id]) openLegendPhase(e, 0);
  burst(e.x, e.y, 4, 62, 19);
  return e;
}
function guestBar(g, e, y) {
  rect(g, e.x - 32, y, 64, 7, '#20182e');
  rect(g, e.x - 31, y + 1, 62 * clamp(e.hp / e.max, 0, 1), 5, '#b979ff');
  label(g, e.name, e.x, y - 8, '#fff1fa', 14, 2);
}
function beginBoss() {
  sfx('thunder');
  if (tape && tape.firstBoss == null) tape.firstBoss = clock;
  let index = endless ? 6 : bossTimes.indexOf(nextBoss);
  if (boss) {
    clearBossAttacks();
    en = en.filter((e) => e !== boss && !e.mythical);
  }
  if (index === 5 && p.expedition) p.expedition.finale = true;
  if (index === 5 || index === 6) repelFinale();
  const entry = endless ? H / 2 + 24 * unitScale : Math.hypot(W, H) / 2 + 12 * unitScale;
  const heading = endless ? -Math.PI / 2 : wildRandom() * TAU;
  boss = spawnChief(threatFor(index), index, heading, entry);
  const guest = index === 5 && mythicalGuest();
  if (guest) {
    const visitor = spawnChief(guest, 7, heading + Math.PI, entry);
    visitor.mythical = true;
    warn('Chefes · ' + boss.name + ' e ' + visitor.name, 2.5);
  } else {
    warn('Chefe · ' + boss.name, 2);
  }
  nextBoss = endless ? Infinity : (bossTimes[index + 1] ?? Infinity);
}
function finishBoss() {
  let { x, y, name, index } = boss;
  battleForms.shards(boss);
  if (endless) {
    endless.defeats++;
    nextBoss = clock + 120;
  }
  if (!boss.storm) defeated++;
  boss = null;
  p.banishes++;
  traps = [];
  // As pedras já lançadas por Onix ainda podem atingir o parceiro.
  if (index !== 0) {
    shots = shots.filter((b) => !b.bad);
    p.inv = Math.max(p.inv, 1.4);
  }
  burst(x, y, 6, 78, 36);
  say(name + ' derrotado! +1 Esquecer', 2.1);
  if (index === 5) {
    en = en.filter((e) => !e.mythical);
    end(true);
  } else grantPrize('Recompensa de ' + name);
}
function schedule(dt) {
  tier = Math.floor(clock / 150);
  let region = biomeAt(p.x, p.y, biome);
  if (region !== biome) {
    biome = region;
    if (clock > msgUntil && !boss) say(region.name, 1);
  }
  updateClimate();
  const flow = hordeBudget(clock, tickTension(dt));
  spawn += flow.rate * dt;
  fillHorde(flow.cap, flow.weight);
  if (endless) overtimeWave(flow.weight);
  else scheduledWaves();
  if (clock >= nextBoss) beginBoss();
  legendQuests.storm(dt);
  scheduleAlpha();
  if (endless && boss) boss.s = bossProfiles[493][3] * unitScale * Math.min(2, 1 + (clock - boss.spawned) / 150);
}
function bodyDamage(e) {
  return e.contact * outgoingFactor(e) * (e.burning?.until > clock ? 0.5 : 1);
}

// O golpe fica preso ao solo depois do aviso. Virar ou usar o dash a tempo
// permite sair da área. A investida também usa esse ponto como destino.
function bossStrike(x, y, radius, delay, hue, source, power) {
  danger(x, y, radius, delay, hue, source, power);
  const zone = traps.at(-1);
  zone.window = 0.15;
  zone.fromBoss = true;
  return zone;
}
// Os dois primeiros chefes alternam perseguição e ataques à distância.
// O sorteio local deixa a sequência das cartas e das hordas intacta.
function bossFootwork(e, distance) {
  const state = (e.duel ??= { turn: 0, change: 0, leap: 0, close: 0, line: 0, volley: 0, ring: 0 });
  if (clock >= state.change) {
    state.far = (state.turn & 1) === 1;
    state.change = clock + 4 + 5 * seed(mapSeed ^ e.id, ++state.turn);
    e.cd = Math.max(e.cd, 0.8);
  }
  if (!state.rage && e.hp <= e.max / 2) {
    state.rage = true;
    burst(e.x, e.y - e.r, 4, 46, 12);
    if (!urgent) warn(e.name + ' · Fúria!', 0.85);
  }
  if (state.far && distance < 80 * unitScale) return 0;
  return (state.far ? 0.7 : 1.3) * (state.rage ? 1.15 : 1);
}
function heavyTurn(e, a) {
  const d = dist(e, p);
  e.cd = 0.09;
  if (d >= Math.hypot(W, H) * 0.6) return;
  const state = e.duel;
  const rock = e.index === 0;
  const pressure = (1 - 0.08 * difficulty) * (state.rage ? 0.8 : 1);
  const delay = (s) => Math.max(0.8, s * (1 - 0.05 * difficulty));
  const call = (name, time) => {
    e.cd = time + (state.rage ? 0.22 : 0.5);
    warn(e.name + ' · ' + name, Math.min(time, 1.2));
  };
  const mark = (name, pos, radius, time, damage) => {
    const zone = bossStrike(pos.x, pos.y, radius, time, rock ? 6 : 4, hitSource(e, name), damage);
    return zone;
  };
  const vx = p.glideX || 0, vy = p.glideY || 0;
  const lead = Math.min(0.75 + difficulty * 0.12, 144 / Math.max(1, Math.hypot(vx, vy)));
  const aim = { x: p.x + lead * vx, y: p.y + lead * vy };
  const count = (n) => Math.round(n * [1, 1.15, 1.25, 1.4][difficulty]);

  if (d > 110 * unitScale && clock >= state.leap) {
    const name = rock ? 'Dig' : 'Heavy Slam';
    const time = delay(rock ? 1.28 : 1.4);
    const destination = clearTerrainDrop(aim);
    collideLandmark(destination);
    e.brace = mark(name, destination, rock ? 52 : 64, time, rock ? 16 : 22);
    e.leap = { x: e.x, y: e.y };
    e.angle = angle(e, e.brace);
    state.leap = clock + (rock ? 7 : 7.5) * pressure;
    call(name, time);
    return;
  }
  if (clock >= state.ring && (rock ? state.rage : !state.far && difficulty >= 2)) {
    state.ring = clock + 4.5 * pressure;
    call(rock ? 'Rock Blast' : 'Rock Slide', 0.9);
    const n = count(rock ? 8 : 10);
    attack(e, a, e.cd, () => {
      for (let j = 0; j < n; j++) {
        shoot(e, a + (j * TAU) / n, rock ? 6 : 4, rock ? 12 : 16, rock ? 128 : 140, 10, 1);
        if (rock) shots.at(-1).hostileIcon = 'gem';
      }
    });
    return;
  }
  if (!state.far && d < (rock ? 112 : 138) && clock >= state.close) {
    const time = delay(rock ? 1.16 : 1.3);
    const name = rock ? 'Impacto' : 'Body Slam';
    state.close = clock + (rock ? 4.5 : 5) * pressure;
    e.brace = mark(name, e, rock ? 74 : 92, time, rock ? 16 : 22);
    call(name, time);
    return;
  }
  if (!state.far) return;
  if (clock >= state.line) {
    state.line = clock + (rock ? 4 : 4.5) * pressure;
    if (!rock && !state.rage) {
      const time = delay(1.3);
      mark('Body Slam', p, 52, time, 20);
      call('Body Slam', time);
      return;
    }
    const name = rock ? 'Rock Slide' : 'Rollout';
    const n = count(rock ? 3 : 4);
    const time = delay(rock ? 1.05 : 1.2);
    const axis = p.moving ? p.angle : a + Math.PI / 2;
    // Sem deslocamento, forme uma faixa em vez de empilhar os avisos.
    const span = Math.max(Math.hypot(vx, vy) * lead, 48 * (n - 1));
    const start = p.moving ? 0 : -span / 2;
    for (let i = 0; i < n; i++) {
      const offset = start + i * span / (n - 1);
      const spot = { x: p.x + Math.cos(axis) * offset, y: p.y + Math.sin(axis) * offset };
      mark(name, spot, rock ? 26 : 30, time + i * (rock ? 0.06 : 0.12), rock ? 14 : 18);
    }
    call(name, time);
  } else if (rock && difficulty >= 2 && clock >= state.volley) {
    state.volley = clock + 5 * pressure;
    const time = delay(0.95);
    call('Stone Edge', time);
    attack(e, a, e.cd, () => {
      for (let j = 0; j < 4; j++) {
        shoot(e, a + (j - 1.5) * 0.18, 6, 14, 220, 10, 1);
        shots.at(-1).hostileIcon = 'gem';
      }
    });
    e.cast.at = time;
    e.cast.len = time + 0.12;
  }
}
// O aviso e o movimento dividem o mesmo relógio. A altura só afeta a arte.
function holdStrike(e, dt) {
  const area = e.brace;
  e.moving = false;
  e.cd -= dt;
  tickPose(e, dt);
  if (e.leap?.teleport) {
    if (area.life <= dt) {
      burst(e.x, e.y, area.k, 42, 12);
      e.x = area.x;
      e.y = area.y;
    }
  } else if (e.leap) {
    const t = clamp(1 - (area.life - dt) / 0.48, 0, 1);
    e.x = e.leap.x + (area.x - e.leap.x) * t;
    e.y = e.leap.y + (area.y - e.leap.y) * t;
    e.lift = 4 * t * (1 - t) * 72;
  }
  if (area.life <= dt) {
    e.brace = null;
    e.leap = null;
    e.lift = 0;
  }
}
function bossTurn(e, a) {
  if (e.id === 720) return rush.cast(e, a);
  if (e.index < 2) return heavyTurn(e, a);
  legendTurn(e, a);
}

const biteAnimationInterval = 0.72;
function basicHit(e) {
  // O contato é resolvido no quadro de colisão. O clipe é apenas visual.
  const reach = e.r + p.r;
  const d = dist(e, p);
  if (d >= reach) return;
  const away = d ? angle(p, e) : e.angle + Math.PI;
  e.x = p.x + Math.cos(away) * reach;
  e.y = p.y + Math.sin(away) * reach;
  // A proteção do parceiro vale para a horda inteira. Um contato que
  // tirou PV afasta o agressor, sem aplicar a massa de um ataque comum.
  const before = p.hp;
  damage(p, bodyDamage(e), 4, false, false, hitSource(e, e.elite ? 'Elite' : 'Contato'), e);
  if (p.hp < before) startPush(e, away, (60 * unitScale) / 9);
  if (e.cast || e.bite > clock) return;
  const sheet = motion(e.id);
  let clip = sheet?.melee || sheet?.attack;
  if (!clip) return;
  e.bite = clock + biteAnimationInterval;
  let len = clamp(clip.total / 60, 0.21, 0.47);
  e.cast = {
    clip,
    angle: e.angle,
    len,
    age: 0,
    at: len * clip.release,
    fire: null,
  };
}
function bossDirection(g) {
  let x = boss.x - p.x,
    y = boss.y - p.y;
  if (Math.abs(x) < W / 2 - 26 && Math.abs(y) < H / 2 - 26) return;
  // A seta não pode encobrir os PV da missão ou a barra do chefe.
  const inset = touchSkill
    ? (y > 0 ? touchSkill.bottom + 80 * touchSkill.hudScale : 94 * touchSkill.hudScale)
    : 64;
  let d = Math.min((W / 2 - 35) / Math.abs(x), (H / 2 - inset) / Math.abs(y));
  let a = Math.atan2(y, x);
  g.save();
  g.translate(W / 2 + x * d, H / 2 + y * d);
  g.rotate(a);
  g.beginPath();
  g.moveTo(13, 0);
  g.lineTo(-4, -10);
  g.lineTo(-1, 0);
  g.lineTo(-4, 10);
  g.closePath();
  g.strokeStyle = '#241833';
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = '#ffcd42';
  g.fill();
  g.restore();
}
