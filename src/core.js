const TAU = Math.PI * 2,
  $ = (s) => document.querySelector(s),
  ctx = world.getContext('2d'),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x),
  clamp = (x, l, h) => Math.max(l, Math.min(x, h)),
  pickRandom = (a) => a[Math.floor(Math.random() * a.length)],
  two = (n) => String(n).padStart(2, '0'),
  fmt = (s) => two(Math.floor(s / 60)) + ':' + two(Math.floor(s % 60));
const names =
    'Bulbasaur Charmander Squirtle Chikorita Cyndaquil Totodile Treecko Torchic Mudkip Turtwig Chimchar Piplup Snivy Tepig Oshawott Chespin Fennekin Froakie Rowlet Litten Popplio Grookey Scorbunny Sobble Sprigatito Fuecoco Quaxly'.split(
      ' ',
    ),
  ids = [
    1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501, 650, 653, 656, 722, 725, 728, 810, 813,
    816, 906, 909, 912,
  ];
const regions = 'Kanto Johto Hoenn Sinnoh Unova Kalos Alola Galar Paldea'.split(' ');
const second =
  'Ivysaur Charmeleon Wartortle Bayleef Quilava Croconaw Grovyle Combusken Marshtomp Grotle Monferno Prinplup Servine Pignite Dewott Quilladin Braixen Frogadier Dartrix Torracat Brionne Thwackey Raboot Drizzile Floragato Crocalor Quaxwell'.split(
    ' ',
  );
const third =
  'Venusaur Charizard Blastoise Meganium Typhlosion Feraligatr Sceptile Blaziken Swampert Torterra Infernape Empoleon Serperior Emboar Samurott Chesnaught Delphox Greninja Decidueye Incineroar Primarina Rillaboom Cinderace Inteleon Meowscarada Skeledirge Quaquaval'.split(
    ' ',
  );

const wilds = [
  [220, 420, 363, 361, 459, 613, 215, 712],
  [98, 90, 54, 72, 86, 278, 170, 116],
  [100, 81, 25, 239, 403, 309, 179, 595],
  [43, 69, 10, 16, 46, 187, 102, 114],
  [41, 92, 88, 109, 23, 167, 355, 200],
  [63, 35, 74, 177, 436, 120, 360, 337],
  [58, 37, 77, 218, 322, 240, 228, 126],
  [27, 111, 104, 50, 95, 246, 66, 231],
];
const items = ['Miracle Seed', 'Charcoal', 'Mystic Water'],
  base = ['Razor Leaf', 'Ember', 'Water Gun'],
  finals = ['Leaf Storm', 'Flamethrower', 'Hydro Pump'];
let W,
  H,
  starter = 1,
  mode = 'menu',
  wall = 0,
  clock = 0,
  p,
  en = [],
  shots = [],
  loot = [],
  traps = [],
  sparks = [],
  rings = [],
  numbers = [],
  zones = [],
  boss,
  kills,
  spawn,
  nextWave,
  magnet,
  msg,
  msgUntil,
  shake,
  keys = {},
  stick = null,
  seq = 0,
  chosen = 0,
  opts = [],
  pausedFrom,
  ready = false;

function resize() {
  let ratio = clamp(
    Math.min(innerWidth / 500, innerHeight / (innerWidth > innerHeight && innerHeight >= 600 ? 506 : 434)),
    0.55,
    2.8,
  );
  W = world.width = Math.ceil(innerWidth / ratio);
  H = world.height = Math.ceil(innerHeight / ratio);
  ctx.imageSmoothingEnabled = false;
  skyCache = null;
}
function monName() {
  return [names, second, third][p.form][starter];
}
function aid() {
  return ids[starter] + p.form;
}
function skill() {
  return p.evolved.basic ? finals[starter % 3] : base[starter % 3];
}

function say(s, d = 2) {
  msg = s;
  msgUntil = clock + d;
}
function begin() {
  p = {
    lv: 1,
    xp: 0,
    hp: 100,
    max: 100,
    form: 0,
    power: 1,
    pace: 0,
    item: 0,
    clay: 0,
    lens: 0,
    rerolls: 2,
    prizes: 0,
    speed: 0,
    band: 0,
    pull: 0,
    moves: { [opening()]: 1 },
    evolved: {},
    mods: {},
    jet: null,
    fires: [],
    x: 0,
    y: 0,
    r: 12,
    id: ids[starter],
    cd: 0,
    inv: 1.3,
    angle: Math.PI / 2,
    flash: 0,
    cast: null,
    moving: false,
    dragon: 0,
    ball: 0,
    burn: 0,
    trail: 0,
    ult: 0,
    walk: 0,
    bolt: 0,
    ice: 0,
    wisp: 0,
    dash: null,
  };
  familyBonus();
  clock = spawn = seq = shake = kills = 0;
  nextWave = 20;
  magnet = 15;
  boss = blast = null;
  effects = [];
  delayed = [];
  en = [];
  loot = [];
  shots = [];
  zones = [];
  traps = [];
  rings = [];
  numbers = [];
  sparks = [];
  embers = [];
  links = [];
  wisps = [];
  startSurvival();
  p.shiny = seed(1762, mapSeed) < 1 / 64;
  resetField();
  for (let i = 0; i < 8; i++) spawnWild(false, (TAU * i) / 8 + 0.3, 125 + i * 22);
  resume();
  say(biome.name + '  ·  ' + modes[difficulty], 1.75);
  draft(true);
}
function spawnWild(big = false, a = Math.random() * TAU, range, override) {
  let r = range || entranceDistance(a);
  let id = override || habitat(p.x + r * Math.cos(a), p.y + r * Math.sin(a));
  if (!available.has(id)) preload(id);
  let e = {
    x: p.x + r * Math.cos(a),
    y: p.y + r * Math.sin(a),
    id,
    big,
    uid: seq++,
    angle: a + Math.PI,
    cd: big ? 1.45 : Math.random() * 2 + 1.25,
    r: big ? 27 : 11,
    walk: Math.random(),
    flash: 0,
    shot: Math.random() < [0.14, 0.21, 0.28][difficulty] + 0.008 * Math.min(5, tier),
    s:
      (big
        ? 61 + Math.min(tier, 8) * 3
        : 47 + Math.random() * 31 + Math.min(42, clock * 0.23) + Math.min(24, pressure * 3)) *
      [0.88, 1, 1.08][difficulty],
    cycle: 0,
  };
  e.hp = e.max = Math.round(
    (big ? 2200 + 805 * tier + 455 * tier * tier : wildLife(clock, pressure)) * [0.8, 1, 1.2][difficulty],
  );
  e.home = biomeAt(e.x, e.y).id;
  roleFor(e);
  if (!big && !eliteIds.includes(id)) rarityOfWild(e, seed(mapSeed + 913, e.uid));
  en.push(e);
  return e;
}
function damage(o, d, k, crit = false, special = false, element = k) {
  if (o.hp <= 0) return;
  if (o === p) {
    if (p.inv > 0) return;
    if (p.thornsUntil > clock) p.retaliate?.();
    if (p.guardUntil > clock) d *= 0.54;
    p.inv = [0.85, 0.68, 0.55][difficulty];
    d = afterDefense(Math.ceil(d * [0.8, 1, 1.15][difficulty]));
    shake = 2.4;
    k = 4;
  } else if (element === null) {
    d = Math.max(1, Math.round(d));
  } else {
    d = Math.round(
      d *
        climateFactor(element) *
        (element === starter % 3 ? 1 + 0.09 * p.item : 1) *
        p.power *
        (p.buffs?.[1] > clock ? 1.35 : 1) *
        (1 + 0.14 * p.band) *
        (crit ? 1.65 : 1),
    );
    if (o.big) d = Math.min(special ? 350 : 58, d);
  }
  o.hp -= d;
  if (o.elite) eliteWarning(o);
  o.flash = 0.14;
  numbers.push({
    x: o.x,
    y: o.y - o.r - 5,
    age: 0,
    len: 0.59,
    c: o === p ? '#ff8e96' : crit ? '#ffdc47' : 'white',
    text: (o === p ? '−' : '') + d + (crit ? '!' : ''),
    dx: Math.random() * 24 - 12,
    big: crit || o === p,
  });
  if (o !== p && o.hp <= 0) {
    kills++;
    burst(o.x, o.y, k, 15, 6);
    dropCrystal(o);
    if (o.shiny) grantPrize('Shiny derrotado · Escolha uma carta');
    else if (o.elite) eliteDrop(o);
    if (kills % (difficulty === 0 ? 43 : 58 + Math.min(5, tier) * (difficulty === 2 ? 15 : 10)) === 0)
      loot.push({ x: o.x + 12, y: o.y - 5, kind: 1 });
    if (kills % 103 === 0) loot.push({ x: o.x - 12, y: o.y - 5, kind: 2 });
  }
}
function shoot(o, a, k, d, speed, r, pierce, arc = 0) {
  let l = Math.min(o === p ? 12 : (o.r || 0) * 0.75, 17),
    x = o.x + l * Math.cos(a),
    y = o.y + l * Math.sin(a) - 2;
  shots.push({
    x,
    y,
    angle: a,
    k,
    d,
    vx: Math.cos(a) * speed,
    vy: Math.sin(a) * speed,
    r,
    pierce,
    hit: new Set(),
    age: 0,
    len: arc || (o.uid === undefined ? 1.55 : 4.2),
    bad: o.uid !== undefined,
    bossShot: o.big,
    arc,
    ric: 0,
  });
}
function attack(o, a, delay, fire) {
  let sheet = motion(o.id),
    clip = dist(o, o === p ? nearest(p) || p : p) < 35 && sheet?.melee ? sheet.melee : sheet?.attack,
    len = Math.min(delay * 0.67, clip ? clamp(clip.total / 60, 0.19, 0.46) : 0.26);
  o.cast = { clip, age: 0, len, angle: a, at: len * (clip?.release ?? 0.4), fire };
}
function tickPose(o, dt) {
  o.flash = Math.max(0, o.flash - dt);
  if (o.moving) o.walk += dt * (o === p ? 1.05 : o.big ? 0.82 : 0.9);
  let c = o.cast;
  if (!c) return;
  c.age += dt;
  if (c.fire && c.age >= c.at) {
    c.fire();
    c.fire = null;
  }
  if (c.age >= c.len) o.cast = null;
}
function nearest(o, skip = null) {
  let d = 1e9,
    b = null;
  for (let e of en)
    if (e.hp > 0 && e !== skip) {
      let u = dist(o, e);
      if (u < d) {
        d = u;
        b = e;
      }
    }
  return b;
}
function targetInRange(e) {
  if (!e) return null;
  const range = (e.big ? 390 : 291) + p.form * 24;
  return dist(e, p) <= range + e.r ? e : null;
}
function auto(target, dt) {
  let k = starter % 3,
    l = p.moves.basic,
    evo = !!p.evolved.basic;
  if (l && target && p.cd <= 0 && !p.cast?.fire) {
    p.cd = (paceOf('basic') * [0.74, 0.58, 0.49][k]) / (1 + 0.014 * p.lv + 0.05 * (l - 1));
    if (evo && k === 1) p.cd = 0.98 * paceOf('basic');
    let a = angle(p, target);
    attack(p, a, p.cd, () => {
      a = angle(p, target.hp > 0 ? target : nearest(p) || target);
      let n = (k === 0 ? 2 : 1) + (l >= 2 ? 1 : 0) + (l >= 5 ? 1 : 0) + (l >= 8 ? 1 : 0) + (evo ? 2 : 0);
      if (hasPath('basic', 'rear')) shoot(p, a + Math.PI, k, 24 + 4 * l + p.lv, 304, 6, 2);
      if (evo && k === 1) {
        igniteJet(a, target.hp > 0 ? target : nearest(p));
        return;
      }
      for (let j = 0; j < n; j++) {
        let off = (j % 2 ? 1 : -1) * Math.ceil(j * 0.5);
        shoot(
          p,
          a + off * (evo && k === 2 ? 0.069 : 0.19),
          k,
          (24 + l * 4 + p.lv * 0.78) * [0.85, 1, 0.8][k] * (evo ? 1.52 : 1),
          evo && k === 2 ? 420 : 318,
          evo ? 10 : 6,
          (k === 2 ? 3 : 2) + (evo ? 3 : 0),
        );
        if (hasPath('basic', 'guide')) shots.at(-1).target = target.hp > 0 ? target : nearest(p);
        if (hasPath('basic', 'split')) shots.at(-1).split = true;
        if (evo) {
          let b = shots.at(-1);
          b.ultimate = true;
          b.turn = off >= 0 ? 1 : -1;
        }
      }
      burst(p.x + 17 * Math.cos(a), p.y + 17 * Math.sin(a), k, 6, 3);
    });
  }
  runTechniques(target);
  updateFire(dt);
  extraAttacks(dt, target);
  let m = p.moves;
  if (m.dragon && target && p.dragon <= 0) {
    p.dragon = 1.07 * paceOf('dragon');
    let spread = p.evolved.dragon ? [0, -0.36, 0.36] : [0];
    if (hasPath('dragon', 'rear')) spread.push(Math.PI);
    for (let delta of spread)
      shoot(
        p,
        angle(p, target) + delta,
        3,
        (23 + 13 * m.dragon) * (1 + 0.12 * p.fang) * boostHit('dragon'),
        273,
        hasPath('dragon', 'wide') ? 18 : 12,
        12,
      );
  }
  if (m.ball && target && p.ball <= 0) {
    if (opening() === 'ball' && !p.cast) attack(p, angle(p, target), 1, () => {});
    p.ball = 1.77 * paceOf('ball');
    for (let j = 0; j < Math.min(m.ball, 3); j++) {
      let hit = j === 0 ? target : targetInRange(en[(j * 5) % en.length]) || target;
      let d = dist(p, hit),
        sec = clamp(d / 305, 0.3, 0.83);
      shoot(p, angle(p, hit), k, (28 + 9 * m.ball) * boostHit('ball'), d / sec, 10, 1, sec);
      shots.at(-1).scatter = p.evolved.ball;
    }
  }
  if (m.trail && p.moving && p.trail <= 0) {
    p.trail = 0.18 * paceOf('trail');
    zones.push({ x: p.x, y: p.y, life: 1.55 + 0.34 * m.trail + (hasPath('trail', 'stay') ? 2 : 0), k, cd: 0 });
  }
  for (let z of zones) {
    z.life -= dt;
    if (z.life <= 0 && p.evolved.trail) explode(z.x, z.y, 37 * areaScale(), 15 + 3 * m.trail, z.k);
    z.cd -= dt;
    if (z.cd <= 0) {
      z.cd = 0.22 * paceOf('trail');
      for (let e of en)
        if (
          e.hp > 0 &&
          dist(e, z) < e.r + (hasPath('trail', 'wide') ? 23 : 15) * areaScale() &&
          !(e.hot > clock)
        ) {
          damage(e, (10 + 6 * m.trail) * boostHit('trail'), k);
          inflict(e, k);
          e.hot = clock + 0.21 * paceOf('trail');
        }
    }
  }
  zones = zones.filter((z) => z.life > 0);
  if (m.orbit)
    for (let j = 0; j < orbCount(); j++) {
      let a = orbAngle(j),
        pos = { x: p.x + orbitRadius() * Math.cos(a), y: p.y + orbitRadius() * Math.sin(a) };
      for (let e of en)
        if (e.hp > 0 && dist(e, pos) < e.r + 11 * areaScale() && !(e.lastOrb > clock)) {
          e.lastOrb = clock + (p.evolved.orbit ? 0.19 : 0.31) * paceOf('orbit');
          damage(e, boostHit('orbit') * (19 + p.lv + 2 * m.orbit) * (p.evolved.orbit ? 1.48 : 1), k);
        }
    }
}
function orbCount() {
  return Math.min(6, 1 + p.moves.orbit);
}
function orbAngle(j) {
  return clock * (hasPath('orbit', 'spin') ? 5.55 : 3.96) + (j * TAU) / orbCount();
}
function orbitRadius() {
  return (
    57 + (hasPath('orbit', 'reach') ? 21 : 0) + 2 * p.form + (p.evolved.orbit ? 26 + 25 * Math.sin(clock * 3) : 0)
  );
}

function project(dt) {
  for (let b of shots) {
    b.age += dt;
    if (b.returnAt && b.age >= b.returnAt) {
      b.returnAt = 0;
      b.hit.clear();
      b.angle = angle(b, p);
      b.vx = Math.cos(b.angle) * 252;
      b.vy = Math.sin(b.angle) * 252;
    }
    if (b.ultimate && b.k === 0) {
      b.angle += b.turn * dt * 2.8;
      b.vx = Math.cos(b.angle) * 318;
      b.vy = Math.sin(b.angle) * 318;
    }
    if (b.target) steer(b, dt);
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.arc) {
      if (b.age >= b.arc) {
        let radius = 50 * areaScale() * (hasPath('ball', 'splash') ? 1.35 : 1);
        burst(b.x, b.y, b.k, radius, 18);
        let last = null;
        for (let e of en)
          if (dist(e, b) < radius + e.r) {
            damage(e, b.d, b.k, true);
            inflict(e, b.k);
            last = e;
          }
        let next = nearest(b, last);
        if (b.scatter) fireShards(b);
        if (b.ric < (b.scatter ? 2 : 1) + (hasPath('ball', 'bounce') ? 1 : 0) && next && dist(next, b) < 270) {
          b.ric++;
          b.age = 0;
          b.arc = 0.45;
          b.len = 0.45;
          b.vx = (next.x - b.x) / b.arc;
          b.vy = (next.y - b.y) / b.arc;
          b.angle = angle(b, next);
        }
      }
      continue;
    }
    if (b.bad) {
      if (terrainBlocked(b.x, b.y, b.r * 0.4)) {
        b.len = 0;
        burst(b.x, b.y, 4, 12, 4);
        continue;
      }
      if (dist(p, b) < b.r + 10) {
        damage(p, b.d, 4);
        b.len = 0;
        burst(b.x, b.y, 4, 12, 4);
      }
      continue;
    }
    for (let e of en)
      if (e.hp > 0 && !b.hit.has(e.uid) && dist(e, b) < b.r + e.r) {
        b.hit.add(e.uid);
        if (b.split) splitOnHit(b, e);
        if (b.freeze) {
          e.chill = clock + 1.45 + (hasPath('ice', 'stay') ? 1.5 : 0);
          if (b.freeze === 2 && !e.big) e.frozen = clock + 0.73;
        }
        if (b.impact) b.impact(e);
        else damage(e, b.d, b.k, Math.random() < 0.12 + 0.05 * p.lens, false, b.freeze ? 9 : b.k === 5 ? 1 : b.k);
        if (!b.freeze && !b.impact) inflict(e, b.k === 5 ? 1 : b.k, b.ignite === true);
        burst(b.x, b.y, b.k, 9, 3);

        if (--b.pierce === 0) {
          b.len = 0;
          break;
        }
      }
  }
  shots = shots.filter((b) => b.age < b.len);
}
function danger(x, y, r, delay, k = 4) {
  traps.push({ x, y, r, life: delay, len: delay, k });
}
function opponents(dt) {
  for (let e of en) {
    if (e.hp <= 0) continue;
    tickFoe(e);
    updateAilment(e);
    if (e.hp <= 0) continue;
    if (e.frozen > clock) {
      e.moving = false;
      continue;
    }
    let d = dist(e, p),
      a = angle(e, p);
    if (d > Math.hypot(W / 2 + 80, H / 2 + 80) + 130) {
      relocate(e);
      d = dist(e, p);
      a = angle(e, p);
    }
    let move = pursuit(e, d, a);
    e.angle = move;
    e.moving = d > 10;
    if (!e.big && e.dash && p.buffs[4] > clock && d < 135) e.dash = null;
    if (e.dash) {
      let z = e.dash;
      z.delay -= dt;
      e.angle = z.a;
      e.moving = z.delay <= 0;
      tickPose(e, dt);
      if (z.delay <= 0) {
        e.x += Math.cos(z.a) * 610 * dt;
        e.y += Math.sin(z.a) * 610 * dt;
        z.life -= dt;
        if (d < e.r + 9) damage(p, e.big ? 19 : 12, 4);
        if (z.life <= 0) e.dash = null;
      }
      continue;
    }
    const repelled = !e.big && p.buffs[4] > clock && d < 135;
    if (e.moving || repelled) {
      let speed = e.s * wildTerrainPace(e) * (e.chill > clock ? (e.big ? 0.8 : 0.48) : 1);
      if (repelled) {
        e.angle = move = a + Math.PI;
        speed = Math.max(speed, 185);
      }
      e.x += Math.cos(move) * speed * dt;
      e.y += Math.sin(move) * speed * dt;
    }
    if (!repelled && !e.cast && d > 94 && d < 228) windUpRush(e, d);
    if (d < e.r + 13 && !e.cast && !repelled) basicHit(e);
    tickPose(e, dt);
    e.cd -= dt;
    if (!e.dash && e.cd <= 0 && !e.cast && (e.big || (e.shot && clock > 12 && d < 394))) {
      e.cd = e.big ? Math.max(1.32, 2.03 - tier * 0.09) : e.elite ? 1.9 : 3.45;
      e.cycle++;
      if (e.big) bossTurn(e, a);
      else {
        const heading = wildAim(e);
        attack(e, heading, e.cd, () => wildVolley(e, heading));
      }
    }
  }
  for (let i = 0; i < en.length; i++)
    for (let j = 0; j < i; j++) {
      let a = en[i],
        b = en[j],
        dx = a.x - b.x,
        dy = a.y - b.y;
      if (Math.abs(dx) > 35 || Math.abs(dy) > 35) continue;
      let d = Math.hypot(dx, dy) || 0.1,
        z = ((a.r + b.r - 3 - d) / d) * 0.28;
      if (z > 0) {
        a.x += dx * z;
        a.y += dy * z;
        b.x -= dx * z;
        b.y -= dy * z;
      }
    }
  for (const e of en) if (e.hp > 0) settleTerrain(e, dt);
  for (let z of traps) {
    z.life -= dt;
    if (z.life <= 0) {
      burst(z.x, z.y, z.k, z.r, 15);
      if (dist(z, p) < z.r) damage(p, 16 + Math.min(6, tier), 4);
    }
  }
  traps = traps.filter((z) => z.life > 0);
}
function collect(dt) {
  let all = clock > magnet;
  if (all) magnet = clock + 15;
  loot = loot.filter((l) => {
    let d = dist(l, p);
    if (d < 13) {
      if (!l.kind) p.xp += (l.value || 1) * (p.buffs[2] > clock ? 2 : 1);
      else if (l.kind === 1) {
        heal([14, 10, 8][difficulty]);
      } else {
        magnet = 0;
        say('Todos os cristais vêm até você!', 1.1);
      }
      return false;
    }
    if (d < 84 + p.pull * 32 || all || l.pull) {
      l.pull = true;
      let v = Math.min(1, (dt * (380 + d * 1.4)) / d);
      l.x += (p.x - l.x) * v;
      l.y += (p.y - l.y) * v;
    }
    return true;
  });
  if (!p.dash && p.prizes) {
    p.prizes--;
    draft(false, true);
  } else advanceLevel();
}
function step(dt) {
  clock += dt;
  tickFX(dt);
  shake = Math.max(0, shake - dt * 11);
  for (let key of ['inv', 'cd', 'ult', 'dragon', 'ball', 'trail']) p[key] -= dt;
  tickEquipment(dt);
  stepMotion(dt);
  tickActions();
  tickPose(p, dt);
  schedule(dt);
  opponents(dt);
  let tar = nearest(p);
  if (boss && dist(boss, p) < 266 && tar && dist(tar, p) > 69) tar = boss;
  auto(targetInRange(tar), dt);
  project(dt);
  en = en.filter((e) => e.hp > 0);
  if (p.hp <= 0) return end(false);
  if (boss && boss.hp <= 0) finishBoss();
  if (mode !== 'play') return;
  updateField(dt);
  collect(dt);
}
