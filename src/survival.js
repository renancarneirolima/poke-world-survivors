const threats = [
  { id: 614, name: 'Beartic', move: 'Blizzard' },
  { id: 143, name: 'Snorlax', move: 'Body Slam' },
  { id: 144, name: 'Articuno', move: 'Ice Beam' },
  { id: 145, name: 'Zapdos', move: 'Thunder' },
  { id: 146, name: 'Moltres', move: 'Fire Blast' },
  { id: 150, name: 'Mewtwo', move: 'Psystrike' },
  { id: 493, name: 'Arceus', move: 'Judgment' },
];
const eliteIds = [95, 121, 26, 45, 94, 65, 59, 34];
const modes = ['Normal', 'Difícil', 'Pesadelo'];
let difficulty = 1,
  nextBoss,
  defeated,
  endless,
  nextElite,
  tier,
  pressure,
  biome,
  mapSeed,
  record = 0;
try {
  difficulty = clamp(parseInt(localStorage.worldDifficulty ?? '1') || 0, 0, 2);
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
  mapSeed = Math.floor(Math.random() * 1e5);
  chunks.clear();
  biome = biomeAt(0, 0);
  nextBoss = 150;
  nextElite = 42;
  defeated = 0;
  endless = false;
  tier = 0;
  pressure = 0;
  for (let id of [
    ...wilds[biome.id],
    ...threats.map((e) => e.id),
    ids[starter],
    ids[starter] + 1,
    ids[starter] + 2,
  ])
    preload(id);
}
function continueEndless() {
  endless = true;
  nextBoss = 1200;
  nextWave = clock + 10;
  nextElite = clock + 15;
  p.hp = p.max;
  p.inv = 2;
  p.ult = 0;
  resume();
  say('Modo sem fim · Arceus aos 20:00', 3);
}
function beginBoss() {
  let index = endless ? 6 : Math.round(nextBoss / 150) - 1;
  if (boss) en = en.filter((e) => e !== boss);
  if (index === 5) {
    en = [];
    traps = [];
    shots = shots.filter((b) => !b.bad);
  }
  let spec = threats[index];
  boss = spawnWild(true, Math.random() * TAU, 188, spec.id);
  Object.assign(boss, { ...spec, index, spawned: clock });
  nextBoss = index === 5 ? Infinity : nextBoss + (endless ? 100 : 150);
  say('Chefe · ' + boss.name, 2);
  burst(boss.x, boss.y, 4, 62, 19);
}
function finishBoss() {
  let { x, y, name, index } = boss;
  boss = null;
  defeated++;
  traps = [];
  shots = shots.filter((b) => !b.bad);
  burst(x, y, 6, 78, 36);
  p.hp = Math.min(p.max, p.hp + 24);
  p.inv = 1.4;
  say(name + ' derrotado!  +24 PV', 2.1);
  for (let i = 0; i < 12; i++)
    loot.push({ x: x + Math.cos((TAU * i) / 12) * 33, y: y + Math.sin((TAU * i) / 12) * 33, kind: 0, pull: true });
  if (index === 5) end(true);
  else p.prizes++;
}
function schedule(dt) {
  // The map and the encounter clock are independent. No scene transition or stat reset.
  tier = Math.floor(clock / 150);
  pressure = Math.min(clock / 150, 6) + Math.max(0, clock - 900) / 220;
  let region = biomeAt(p.x, p.y);
  if (region !== biome) {
    biome = region;
    if (clock > msgUntil && !boss) say(region.name, 1);
  }
  if (boss && boss.index < 5 && clock - boss.spawned >= 114) {
    en = en.filter((e) => e !== boss);
    say(boss.name + ' escapou!', 1.5);
    boss = null;
  }
  if (clock >= nextBoss) beginBoss();
  if (boss?.index === 5) return;
  let cap = boss ? Math.min(78, 18 + 2 * tier) : Math.min(145, 90 + tier * 9);
  spawn -= dt;
  if (spawn <= 0 && en.length < cap) {
    spawnWild();
    let rate = 1.75 + Math.min(2.25, clock * 0.015) + pressure * 0.48;
    spawn = (boss ? 1.65 : 1) / ([0.83, 1, 1.23][difficulty] * rate);
  }
  if (clock >= nextWave) {
    let a = Math.random() * TAU,
      n = Math.min(23, 10 + 2 * difficulty + tier);
    for (let j = 0; j < n && en.length < cap; j++) spawnWild(false, a + (TAU * j) / n, 245 + Math.random() * 36);
    if (!boss) {
      danger(p.x, p.y, 47, 1.24);
      if (tier > 0) {
        let side = p.angle + Math.PI / 2;
        for (let s of [-1, 1]) danger(p.x + Math.cos(side) * s * 90, p.y + Math.sin(side) * s * 90, 38, 1.6);
      }
    }
    nextWave += Math.max(13, 22 - difficulty * 2 - tier * 0.67);
  }
  if (clock >= nextElite) {
    let a = Math.random() * TAU,
      e = spawnWild(false, a, 265, eliteIds[biome.id]);
    e.elite = true;
    e.shot = true;
    e.hp = e.max = Math.round(e.max * 5);
    e.s *= 1.19;
    e.r = 16;
    e.cd = 1.35;
    nextElite += Math.max(21, 40 - 2 * tier);
  }
}
function bossTurn(e, a) {
  const hue = [2, 4, 2, 6, 1, 3, 6][e.index];
  const mark = (x, y, r, delay) => danger(x, y, r, delay, hue);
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
    say(e.name + ' · ' + e.move, 1.05);
    if (n === 0) {
      circle(102, 7, e.cycle);
      mark(x, y, 48, 1.2);
    }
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

function basicHit(e) {
  if (e.bite && e.bite > clock) return;
  let clip = motion(e.id).melee;
  if (!clip) return;
  e.bite = clock + 0.72;
  let len = clamp(clip.total / 60, 0.21, 0.47);
  e.cast = {
    clip,
    angle: e.angle,
    len,
    age: 0,
    at: len * clip.release,
    fire: () => {
      if (dist(e, p) < e.r + 21) damage(p, e.big ? 22 : e.elite ? 16 : 9 + Math.min(tier, 8), 4);
    },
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
