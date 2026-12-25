const threats = [
  { id: 614, mass: 20, name: 'Beartic', move: 'Blizzard' },
  { id: 143, mass: 30, name: 'Snorlax', move: 'Body Slam' },
  { id: 144, mass: 30, name: 'Articuno', move: 'Ice Beam' },
  { id: 145, mass: 30, name: 'Zapdos', move: 'Thunder' },
  { id: 146, mass: 30, name: 'Moltres', move: 'Fire Blast' },
  { id: 150, mass: 50, name: 'Mewtwo', move: 'Psystrike' },
  { id: 493, mass: 999, name: 'Arceus', move: 'Judgment' },
];
const modes = ['Normal', 'Difícil', 'Pesadelo'];
const bossTimes = [150, 300, 420, 570, 720, 900];
let difficulty = 0,
  nextBoss,
  defeated,
  endless,
  tier,
  biome,
  mapSeed,
  record = 0;
try {
  difficulty = clamp(parseInt(localStorage.worldDifficulty ?? '0') || 0, 0, 2);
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
    ...threats.map((e) => e.id),
    ids[starter],
    ids[starter] + 1,
    ids[starter] + 2,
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
function beginBoss() {
  if (tape && tape.firstBoss == null) tape.firstBoss = clock;
  let index = endless ? 6 : bossTimes.indexOf(nextBoss);
  if (boss) en = en.filter((e) => e !== boss);
  if (index === 5) {
    en = [];
    traps = [];
    shots = shots.filter((b) => !b.bad);
  }
  let spec = threats[index];
  const entry = endless ? H / 2 + 24 * unitScale : Math.hypot(W, H) / 2 + 12 * unitScale;
  boss = spawnWild(true, endless ? -Math.PI / 2 : wildRandom() * TAU, entry, spec.id);
  boss.hp = boss.max = arrivalHP(index, boss.max, endless ? endless.defeats : 0);
  Object.assign(boss, { ...spec, index, spawned: clock });
  nextBoss = endless ? Infinity : (bossTimes[index + 1] ?? Infinity);
  warn('Chefe · ' + boss.name, 2);
  burst(boss.x, boss.y, 4, 62, 19);
}
function finishBoss() {
  let { x, y, name, index } = boss;
  if (endless) {
    endless.defeats++;
    nextBoss = clock + 120;
  }
  boss = null;
  defeated++;
  p.banishes++;
  traps = [];
  // Os estilhaços já lançados por Beartic ainda podem atingir o parceiro.
  if (index !== 0) {
    shots = shots.filter((b) => !b.bad);
    p.inv = Math.max(p.inv, 1.4);
  }
  burst(x, y, 6, 78, 36);
  say(name + ' derrotado! +1 Esquecer', 2.1);
  if (index === 5) end(true);
  else grantPrize('Recompensa de ' + name);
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
  scheduleAlpha();
  if (endless && boss) boss.s = bossProfiles[493][3] * unitScale * Math.min(2, 1 + (clock - boss.spawned) / 150);
}
function bodyDamage(e) {
  return e.contact * outgoingFactor(e) * (e.ailment?.kind === 1 ? 0.5 : 1);
}

// O golpe fica preso ao solo depois do aviso. Virar ou usar o dash a tempo
// permite sair da área. A investida também usa esse ponto como destino.
function bossStrike(x, y, radius, delay, hue, source, power) {
  danger(x, y, radius, delay, hue, source, power);
  const zone = traps.at(-1);
  zone.window = 0.15;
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
  const ice = e.index === 0;
  const pressure = (1 - 0.08 * difficulty) * (state.rage ? 0.8 : 1);
  const delay = (s) => Math.max(0.8, s * (1 - 0.05 * difficulty));
  const call = (name, time) => {
    e.cd = time + (state.rage ? 0.22 : 0.5);
    warn(e.name + ' · ' + name, Math.min(time, 1.2));
  };
  const mark = (name, pos, radius, time, damage) => {
    const zone = bossStrike(pos.x, pos.y, radius, time, ice ? 2 : 4, hitSource(e, name), damage);
    zone.frost = ice;
    return zone;
  };
  const vx = p.glideX || 0, vy = p.glideY || 0;
  const lead = Math.min(0.75 + difficulty * 0.12, 144 / Math.max(1, Math.hypot(vx, vy)));
  const aim = { x: p.x + lead * vx, y: p.y + lead * vy };
  const count = (n) => Math.round(n * [1, 1.15, 1.25][difficulty]);

  if (d > 110 * unitScale && clock >= state.leap) {
    const name = ice ? 'Salto de gelo' : 'Heavy Slam';
    const time = delay(ice ? 1.28 : 1.4);
    const destination = clearTerrainDrop(aim);
    collideLandmark(destination);
    e.brace = mark(name, destination, ice ? 52 : 64, time, ice ? 16 : 22);
    e.leap = { x: e.x, y: e.y };
    e.angle = angle(e, e.brace);
    state.leap = clock + (ice ? 7 : 7.5) * pressure;
    call(name, time);
    return;
  }
  if (clock >= state.ring && (ice ? state.rage : !state.far && difficulty === 2)) {
    state.ring = clock + 4.5 * pressure;
    call(ice ? 'Estilhaços' : 'Rock Slide', 0.9);
    const n = count(ice ? 8 : 10);
    attack(e, a, e.cd, () => {
      for (let j = 0; j < n; j++) {
        shoot(e, a + (j * TAU) / n, ice ? 2 : 4, ice ? 12 : 16, ice ? 128 : 140, 10, 1);
        if (ice) shots.at(-1).hostileIcon = 'gem';
      }
    });
    return;
  }
  if (!state.far && d < (ice ? 112 : 138) && clock >= state.close) {
    const time = delay(ice ? 1.16 : 1.3);
    const name = ice ? 'Impacto' : 'Body Slam';
    state.close = clock + (ice ? 4.5 : 5) * pressure;
    e.brace = mark(name, e, ice ? 74 : 92, time, ice ? 16 : 22);
    call(name, time);
    return;
  }
  if (!state.far) return;
  if (clock >= state.line) {
    state.line = clock + (ice ? 4 : 4.5) * pressure;
    if (!ice && !state.rage) {
      const time = delay(1.3);
      mark('Body Slam', p, 52, time, 20);
      call('Body Slam', time);
      return;
    }
    const name = ice ? 'Nevasca' : 'Rollout';
    const n = count(ice ? 3 : 4);
    const time = delay(ice ? 1.05 : 1.2);
    const axis = p.moving ? p.angle : a + Math.PI / 2;
    // Sem deslocamento, forme uma faixa em vez de empilhar os avisos.
    const span = Math.max(Math.hypot(vx, vy) * lead, 48 * (n - 1));
    const start = p.moving ? 0 : -span / 2;
    for (let i = 0; i < n; i++) {
      const offset = start + i * span / (n - 1);
      const spot = { x: p.x + Math.cos(axis) * offset, y: p.y + Math.sin(axis) * offset };
      mark(name, spot, ice ? 26 : 30, time + i * (ice ? 0.06 : 0.12), ice ? 14 : 18);
    }
    call(name, time);
  } else if (ice && difficulty === 2 && clock >= state.volley) {
    state.volley = clock + 5 * pressure;
    const time = delay(0.95);
    call('Lanças de gelo', time);
    attack(e, a, e.cd, () => {
      for (let j = 0; j < 4; j++) {
        shoot(e, a + (j - 1.5) * 0.18, 2, 14, 220, 10, 1);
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
  if (e.leap) {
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
  if (e.index < 2) return heavyTurn(e, a);
  const hue = [2, 4, 2, 6, 1, 3, 6][e.index];
  const mark = (x, y, r, delay) => bossStrike(x, y, r, delay, hue, hitSource(e, e.move));
  const x = p.x,
    y = p.y,
    n = e.index,
    phase = e.hp < e.max * 0.48;
  const circle = (r, count, offset = 0, delay = 1.2) => {
    for (let j = 0; j < count; j++) {
      let d = (j * TAU) / count + offset;
      mark(x + Math.cos(d) * r, y + Math.sin(d) * r, 29, delay + 0.045 * j);
    }
  };
  if (e.cycle % 2 === 0) {
    warn(e.name + ' · ' + e.move, 1.05);


    if (n === 2 || n === 3) {
      let dir = n === 2 ? 0 : Math.PI / 2;
      for (let i = -4; i <= 4; i++)
        for (let r = -1; r <= 1; r++)
          mark(
            x + Math.cos(dir) * i * 47 - Math.sin(dir) * r * 117,
            y + Math.sin(dir) * i * 47 + Math.cos(dir) * r * 117,
            30,
            0.98 + Math.abs(i) * 0.08 + 0.27 * Math.abs(r),
          );
    }
    if (n === 4) {
      for (let j = 0; j < 5; j++)
        for (let h = 0; h < 4; h++) {
          let d = (j * TAU) / 5 + e.cycle;
          mark(x + Math.cos(d) * h * 49, y + Math.sin(d) * h * 49, 30, 0.95 + h * 0.13);
        }
    }
    if (n >= 5) {
      circle(133, 13, e.cycle * 0.57, 1.27);
      mark(x, y, 59, 0.96);
      if (phase || n === 6) circle(74, 6, a, 1.89);
      // Aim ahead of runners, leave a gap if they turn back.
      if (p.moving)
        for (let j = 0; j < 3; j++) {
          let d = 100 + j * 60;
          mark(x + Math.cos(p.angle) * d, y + Math.sin(p.angle) * d, 34, 0.87 + j * 0.27);
        }
      e.x = x + Math.cos(a) * 174;
      e.y = y + Math.sin(a) * 174;
      burst(e.x, e.y, 3, 34, 15);
    }
  } else {
    attack(e, a, e.cd, () => {
      let count = 10 + n + (phase ? 4 : 0);
      for (let j = 0; j < count; j++) shoot(e, a + (j * TAU) / count, hue, 12, 109 + (j % 2) * 26, 6, 1);
      for (let j = -1; j <= 1; j++) shoot(e, a + j * 0.18, hue, 13, 165, 5, 1);
    });
  }
}

const contactInterval = 0.72;
function basicHit(e) {
  // O contato é resolvido no quadro de colisão. O clipe é apenas visual.
  const reach = e.r + p.r;
  const d = dist(e, p);
  if (d >= reach) return;
  const away = d ? angle(p, e) : e.angle + Math.PI;
  e.x = p.x + Math.cos(away) * reach;
  e.y = p.y + Math.sin(away) * reach;
  // A separação continua em todos os quadros. Só um acerto efetivo inicia a espera desse selvagem.
  const common = !e.big && !e.elite;
  if (common && e.nextContact > clock) return;
  const protectedBefore = p.inv > 0;
  damage(p, bodyDamage(e), 4, false, false, hitSource(e, e.elite ? 'Elite' : 'Contato'));
  if (common && !protectedBefore && p.inv > 0) e.nextContact = clock + contactInterval;
  if (e.cast || e.bite > clock) return;
  const sheet = motion(e.id);
  let clip = sheet?.melee || sheet?.attack;
  if (!clip) return;
  e.bite = clock + contactInterval;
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
  let d = Math.min((W / 2 - 35) / Math.abs(x), (H / 2 - 64) / Math.abs(y));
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
