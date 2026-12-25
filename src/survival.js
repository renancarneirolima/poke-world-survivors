const threats = [
  { id: 614, name: 'Beartic', move: 'Blizzard' },
  { id: 143, name: 'Snorlax', move: 'Body Slam' },
  { id: 144, name: 'Articuno', move: 'Ice Beam' },
  { id: 145, name: 'Zapdos', move: 'Thunder' },
  { id: 146, name: 'Moltres', move: 'Fire Blast' },
  { id: 150, name: 'Mewtwo', move: 'Psystrike' },
  { id: 493, name: 'Arceus', move: 'Judgment' },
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
  if (endless) {
    boss.hp = boss.max = Math.round(bossProfiles[493][1] * rules().life * 1.5 ** endless.defeats);
  }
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
function bearticTurn(e, a) {
  const distance = dist(e, p);
  const mark = (name, spot, radius, delay, power) => {
    const zone = bossStrike(spot.x, spot.y, radius, delay, 2, hitSource(e, name), power);
    zone.frost = true;
    return zone;
  };
  const enraged = e.hp <= e.max / 2;
  if (enraged && clock >= (e.nextShards ?? 0)) {
    e.nextShards = clock + 5;
    e.cd = 1.65;
    warn('Beartic · Estilhaços', 0.9);
    attack(e, a, e.cd, () => {
      for (let i = 0; i < 8; i++) {
        shoot(e, a + (i * TAU) / 8, 2, 12, 64 * unitScale, 5 * unitScale, 1);
        shots.at(-1).hostileIcon = 'gem';
      }
    });
    return;
  }
  e.cd = enraged ? 2.4 : 3.3;
  if (distance < 105) {
    warn('Beartic · Impacto', 1.1);
    e.brace = mark('Impacto', e, 74, 1.16, 16);
    return;
  }
  // A direção do último passo tem componente de deslizamento sobre o gelo.
  const vx = p.glideX || 0,
    vy = p.glideY || 0;
  const lead = Math.min(0.72, 102 / Math.max(1, Math.hypot(vx, vy)));
  const aim = { x: p.x + lead * vx, y: p.y + lead * vy };
  if (distance > 230 && clock >= (e.nextLeap ?? 0)) {
    const destination = clearTerrainDrop(aim);
    collideLandmark(destination);
    const landing = mark('Salto de gelo', destination, 52, 1.28, 16);
    e.brace = landing;
    e.leap = { x: e.x, y: e.y };
    e.nextLeap = clock + 7;
    e.angle = angle(e, landing);
    warn('Beartic · Salto de gelo', 1.1);
    return;
  }
  warn('Beartic · Nevasca', 1.05);
  const axis = p.moving ? p.angle : a + Math.PI / 2;
  for (let i = -1; i <= 1; i++) {
    const spot = { x: aim.x + i * 64 * Math.cos(axis), y: aim.y + i * 64 * Math.sin(axis) };
    mark('Nevasca', spot, 26, 1.1 + i * 0.1, 14);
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
  if (e.index === 0) return bearticTurn(e, a);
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

    if (n === 1) {
      e.dash = { a, delay: 0.89, life: clamp(dist(e, p) / 545, 0.12, 0.65) };
      mark(x, y, 84, 1.45);
    }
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
      if (n > 0 || phase) for (let j = -1; j <= 1; j++) shoot(e, a + j * 0.18, hue, 13, 165, 5, 1);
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
