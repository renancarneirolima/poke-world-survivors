const TAU = Math.PI * 2,
  $ = (s) => document.querySelector(s),
  ctx = world.getContext('2d'),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x),
  clamp = (x, l, h) => Math.max(l, Math.min(x, h)),
  pickRandom = (a) => a[Math.floor(wildRandom() * a.length)],
  two = (n) => String(n).padStart(2, '0'),
  fmt = (s) => two(Math.floor(s / 60)) + ':' + two(Math.floor(s % 60));
const names =
    'Bulbasaur Charmander Squirtle Chikorita Cyndaquil Totodile Treecko Torchic Mudkip Turtwig Chimchar Piplup Snivy Tepig Oshawott Chespin Fennekin Froakie Rowlet Litten Popplio Grookey Scorbunny Sobble Sprigatito Fuecoco Quaxly'.split(
      ' ',
    ),
  ids = [
    1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501, 650, 653, 656, 722, 725, 728, 810,
    813, 816, 906, 909, 912,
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
  villagePending = true,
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

// A câmera encaixa um número par de pixels do mapa. Cada pixel da arte
// corresponde a duas unidades internas, mesmo em telas de alta densidade.
let touchSkill = null;
function fieldView(width, height, density = 1) {
  const side = Math.min(width, height);
  const zoom = Math.max(
    2,
    Math.round(density * (side < 600 ? side / 220 : Math.max(2, Math.round(side / 300)))),
  );
  const span = (length) => unitScale * 2 * Math.ceil((length * density) / (2 * zoom));
  return { w: span(width), h: span(height), css: zoom / density / unitScale };
}
function resize() {
  if (playback) return;
  const view = window.visualViewport;
  const area =
    view && view.width >= 100 && view.height >= 100 ? view : { width: innerWidth, height: innerHeight };
  const fit = fieldView(area.width, area.height, window.devicePixelRatio || 1);
  if ((W !== fit.w || H !== fit.h) && stick?.id != null) stick = null;
  W = fit.w;
  H = fit.h;
  if (world.width !== W) world.width = W;
  if (world.height !== H) world.height = H;
  fitTouchControl(fit.css);
  fitRadar(fit.css);
  world.style.width = W * fit.css + 'px';
  world.style.height = H * fit.css + 'px';
  ctx.imageSmoothingEnabled = false;
  skyCache = null;
}
function monName() {
  return partners.title(starter, p.form);
}
function aid() {
  return partners.dex(starter, p.form);
}
function skill() {
  return (p.evolved.basic ? finals : base)[partners.element('basic')];
}

function begin(runSeed = Math.floor(Math.random() * 1000000000), practice = false, challenge = null) {
  daily.prepare(challenge);
  resetStreams(runSeed);
  startTape(practice);
  p = {
    watching: !!playback,
    training: practice,
    lv: 1,
    xp: 0,
    hp: baseHp,
    max: baseHp,
    form: 0,
    power: 1,
    pace: 0,
    item: 0,
    clay: 0,

    rerolls: 2,
    prizes: 0,
    balls: 0,
    banishes: 0,
    banished: new Set(),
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
    r: bodyRadius(partners.dex(starter), true),
    id: partners.dex(starter),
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
  partners.start();
  speciesTraits.start();
  lineTraits.start();
  familyKits.start();
  clock = spawn = seq = shake = kills = 0;

  resetFeedback();
  magnet = Infinity;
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
  camp.start();
  rifts.reset();
  journalStart();
  if (practice) {
    mode = 'training';
    stick = null;
    keys = {};
    return;
  }
  if (!playback) villagePending = true;
  resume();
  say(biome.name + '  ·  ' + modes[difficulty], 1.75);
  draft(true);
}
function spawnWild(big = false, a = wildRandom() * TAU, range, override, event = false, weight = 1) {
  let r = range || entranceDistance(a);
  let id = override || habitat(p.x, p.y);
  if (!available.has(id)) preload(id);
  let e = {
    x: p.x + r * Math.cos(a),
    y: p.y + r * Math.sin(a),
    id,
    big,
    uid: seq++,
    angle: a + Math.PI,
    cd: big ? 1.45 : wildRandom() * 2 + 1.25,
    r: bodyRadius(id),
    walk: fxRandom() * 2,
    flash: 0,
    shot: false,
    born: clock,
    cycle: 0,
    moving: false,
    cast: null,
    detour: null,
    routeBlock: null,
    probeAt: 0,
    ...statsAt(id, clock, big),
  };

  e.home = biomeAt(e.x, e.y).id;
  roleFor(e);
  weighWild(e, weight);
  if (!big && !event) rarityOfWild(e, seed(mapSeed + 913, e.uid));
  en.push(e);
  return e;
}
function hitMultiplier(element, o) {
  const strength = attackPower() * (p.rotom ? [1.05, 1, 1, 0.95, 1][p.appliance] : 1);
  return (
    battleForms.power(element) *
    incomingFactor(o) *
    passiveDamage(element, o) *
    typeFactor(element, o?.types) *
    climateFactor(element) *
    (1 + damageBonus(element)) *
    strength
  );
}
function damage(o, d, k, crit = false, special = false, element = k, attacker = null) {
  if (o.hp <= 0) return;
  // Inclui golpes em área, efeitos atrasados e ataques que não usam projéteis.
  if (o !== p && !attacker && mazeBlocks(o)) return;
  const shatter = o !== p && o.frozen > clock && element !== null && !o.draining;
  if (o === p) {
    if (transit) return;
    if (p.protectUntil > clock) {
      // Só controla o clarão. Contato contínuo não deve manter a bolha branca.
      if (clock - (p.protectBlockAt ?? -1) > 0.24) p.protectBlockAt = clock;
      return;
    }
    const weather = element === 'Neve' || element === 'Areia';
    if ((!weather && p.inv > 0) || p.buffs?.[4] > clock) return;
    if (element === 'Lava' && p.apex?.active?.immune?.includes('lava')) return;
    if (familyAbilities.blocks(element, attacker, d, weather)) return;
    if (!weather && passiveImmune(element, attacker)) return;
    if (!weather) {
      if (p.ironGuard?.until > clock && p.moves?.ironHead && p.ironGuard.block()) return;
      if (p.legendShield?.until > clock && p.moves?.[p.legendShield.key] && p.legendShield.block(attacker)) return;
      if (p.thornsUntil > clock) {
        p.inv = 0.4;
        burst(p.x, p.y - p.r, 0, 20, 5);
        if (attacker) p.retaliate?.(attacker);
        return;
      }
      if (d > 0 && p.species && speciesTraits.block()) return;
      if (p.talent && d > 0) {
        d = familyKits.guard(d, attacker, element);
        if (d <= 0) return;
      }
      p.echoStreak = p.songStreak = p.chargeFist = 0;
      if (p.guardUntil > clock || p.obstructUntil > clock) d *= 0.6;
      p.inv = rules().inv;
      const types = element?.types || [];
      for (const type of types) d *= climateFactor(type);
      if (p.shadow) d *= 1.2;
      if (p.rotom) d *= [1.05, 0.95, 1, 1, 1][p.appliance];
      d *= battleForms.guard(types);
      d = afterDefense(d * rules().hit * passiveDefense(types, element, attacker) * (p.species?.stats.guard ?? 1) * (p.lineTrait?.stats.guard ?? 1));
    }
    if (d > 0) {
      if (!weather && p.moves?.dex_metalBurst) p.receivedHits = (p.receivedHits || 0) + 1;
      if (p.pumpHits) p.pumpHits = 0;
      if (p.metalClawHits) p.metalClawHits = 0;
    }
    const recent = (p.recentHits ??= []);
    recent.push({
      at: clock,
      d: Math.min(o.hp, d),
      left: Math.max(0, o.hp - d),
      source: typeof element === 'string' ? element : element?.label || 'Contato',
    });
    if (recent.length > 3) recent.shift();
    shake = 2.4;
    k = 4;
  } else if (element === null) {
    d = Math.max(1, Math.round(d));
  } else {
    const multiplier = hitMultiplier(element, o) * (shatter ? 1.5 : 1);
    d = Math.max(1, Math.round(d * multiplier * (0.9 + 0.2 * runRandom())));
  }
  if (o.raid) {
    d = rifts.guard(o, d, element);
    if (!d) return;
  } else if (o.legend && !o.sword) {
    d = legendDamage(o, d);
    if (!d) return;
  }
  if (o.ward > 0 && o.wardUntil > clock && !o.ignoreWard && !(o !== p &&
      (abilityBook[p.passive]?.skipWard || p.apex?.active?.immune?.includes('wards')))) {
    d = wardHit(o, d);
    if (!d) {
      o.flash = 0.16;
      return;
    }
  }
  if (p.stellar && o !== p && d > 0) legendPaths.strike(o, element);
  if (element !== null && o.sleepUntil > clock) o.sleepUntil = 0;
  if (shatter) {
    o.frozen = 0;
    burst(o.x, o.y - (o.r || 0), 2, 22, 7);
  }
  if (p.training && o !== p) trainingHit(o, d, element === null || o.draining);
  if (o !== p && o.hunt === true) d = Math.min(d, Math.max(0, o.hp - o.floor * o.max));
  if (tape) tape[o === p ? 'hpLost' : 'damage'] += Math.min(o.hp, d);
  o.hp -= d;
  if (o !== p && o.hunt === true && roamers.hit(o)) return;
  if (o !== p && element !== null) sfx(crit || shatter ? 'superHit' : 'hit', 55);
  if (o === p) {
    sfx('hurt', 120);
    if (d > 0 && p.expedition && element !== 'Neve' && element !== 'Areia')
      p.expedition.strikes = (p.expedition.strikes || 0) + 1;
    senseHit(d);
    if (p.lineTrait && element !== 'Neve' && element !== 'Areia') lineTraits.hurt(d, attacker);
    if (element !== 'Neve' && element !== 'Areia') {
      passiveHurt();
      if (d > 0 && p.apex?.active?.onHurt) megaAbilities.hurt(p.apex.active);
      if (p.talent) familyKits.event('hurt', d, attacker);
    }
    if (o.hp <= 0 && !(p.species && speciesTraits.rescue()) && !familyAbilities.sturdy()) tryRevive();
  }
  if (o.shiny) eliteWarning(o);
  o.flash = o === p ? 0.14 : 0.16;
  popNumber(
    o,
    o === p ? 'hurt' : element === null ? 'status' : crit ? 'burst' : 'hit',
    d,
    o === p ? '#ff8e96' : crit ? '#ffdc47' : element === null ? '#eeb0ff' : 'white',
    o === p ? '−' : '',
    crit ? '!' : '',
    o === p || crit,
  );
  if (o !== p && o.hp <= 0) {
    if (o.poison?.toxic) spreadToxic(o);
    kills++;
    sfx(o.big ? 'explosion' : 'kill', 65);
    senseKill(o);
    passiveKill(o);
    if (p.talent) familyKits.event('kill', o, element);
    battleForms.ko(o);
    if (p.species) speciesTraits.ko();
    if (p.lineTrait) lineTraits.ko(o);
    if (p.rush) return;
    journalKO(o);
    if (o.sword) return;
    if (!o.domainCapture) camp.knockout(o);
    // A sala paga seu próprio tesouro. Ter fases ou uma barra grande
    // não transforma um Alfa em chefe nem um integrante de trio em fenda.
    if (!o.chamber && !o.alpha && (o.big || o.mythical)) {
      const source = o.id === 493 ? 'endless' : o.domain ? 'legend' :
        [150,151,251,385].includes(o.id) ? 'final' : 'boss';
      camp.rollEgg(source);
    }
    if ((special || p.bladeChain) && (p.herb || p.specialRecharge || p.passive === 'innerFocus')) reduceSpecialTime();
    burst(o.x, o.y, k, 15, 6);
    if (o.alpha) {
      alphaPrize(o);
      return;
    }
    dropCrystal(o);
    if (o.shiny || o.big) dropSupply(o.x, o.y, 6);
    if (o.big && o.shiny) dropSupply(o.x + 15, o.y, 6);

    wildDrop(o);
  }
}
// Cada ação atrasada e cada tiro pertencem ao golpe que os criou.
let activeMove;
function castAs(key, fn) {
  const parent = activeMove;
  activeMove = key;
  try {
    return fn();
  } finally {
    activeMove = parent;
  }
}
function shoot(o, a, k, d, speed, r, pierce, arc = 0) {
  let l = Math.min(o === p ? 12 : (o.r || 0) * 0.75, 17),
    x = o.x + l * Math.cos(a),
    y = o.y + l * Math.sin(a) - 2;
  if (o.uid !== undefined) d *= outgoingFactor(o);
  if (o.uid === undefined && !arc) speed *= 1 + (p.projectileSpeed || 0);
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
    moveKey: activeMove,
    hit: new Set(),
    age: 0,
    len: arc || (o.uid === undefined ? 1.55 : 4.2),
    bad: o.uid !== undefined,
    bossShot: o.big,
    source: o.uid === undefined ? '' : hitSource(o, 'Disparo'),
    ownerUid: o.uid,
    arc,
    ric: 0,
  });
}
function attack(o, a, delay, fire, key = o === p ? 'basic' : undefined) {
  let sheet = motion(o.id),
    clip = dist(o, o === p ? nearest(p) || p : p) < 35 && sheet?.melee ? sheet.melee : sheet?.attack,
    len = Math.min(delay * 0.67, clip ? clamp(clip.total / 60, 0.19, 0.46) : 0.26);
  o.cast = { key, clip, age: 0, len, angle: a, at: len * (clip?.release ?? 0.4), fire };
}
function tickPose(o, dt) {
  o.flash = Math.max(0, o.flash - dt);
  o.walk = (o.walk || 0) + dt;
  let c = o.cast;
  if (!c) return;
  c.age += dt;
  if (c.fire && c.age >= c.at) {
    castAs(c.key, c.fire);
    c.fire = null;
  }
  if (c.age >= c.len) o.cast = null;
}
function nearest(o, skip = null) {
  let d = 1e9,
    b = null;
  for (let e of en)
    if (e.hp > 0 && e !== skip && !mazeBlocks(e)) {
      let u = dist(o, e);
      if (u < d) {
        d = u;
        b = e;
      }
    }
  return b;
}
function targetInRange(e) {
  if (!e || mazeBlocks(e)) return null;
  const range = (e.big ? 390 : 291) + p.form * 24;
  return dist(e, p) <= range + e.r ? e : null;
}

// A simulação sem tela (testes e análises de partidas) dispensa a camada de arte.
function shotEvent(b, phase, radius = b.r, x = b.x, y = b.y) {
  if (typeof shotFx !== 'undefined') shotFx.emit(b, phase, radius, x, y);
}

function project(dt) {
  const trickRoom = boss?.ultra && boss.legend.freezeShots > clock;
  for (let b of shots) {
    if (b.len <= 0 || (trickRoom && !b.bad)) continue;
    const fromX = b.x, fromY = b.y;
    if (!b.bad && !b.arc && !b.age) shotEvent(b, 'launch');
    b.age += dt;
    if (b.growth) b.r += b.growth * dt;
    if (b.drag) {
      const f = Math.exp(-dt * b.drag);
      b.vx *= f;
      b.vy *= f;
    }
    if (b.repeat && b.halo === undefined && b.nextHits) {
      for (const [id, time] of b.nextHits)
        if (time <= b.age) {
          b.nextHits.delete(id);
          b.hit.delete(id);
        }
    }
    if (b.pull) {
      b.vx += b.pull.x * dt;
      b.vy += b.pull.y * dt;
      b.returning = b.vx * b.pull.x + b.vy * b.pull.y > 0;
      b.angle = Math.atan2(b.vy, b.vx);
      if (b.pull.minLife) b.len = Math.max(b.len, b.pull.minLife);
    }
    if (b.returnAt && b.age >= b.returnAt) {
      b.returnAt = 0;
      b.returning = true;
      b.target = null;
      b.hit.clear();
      b.angle = angle(b, p);
      b.vx = Math.cos(b.angle) * 252;
      b.vy = Math.sin(b.angle) * 252;
    }
    if (b.pathKey) advancePathShot(b, dt);
    if (b.ultimate && b.k === 0) {
      b.angle += b.turn * dt * 2.8;
      b.vx = Math.cos(b.angle) * 318 * (b.spread || 1);
      b.vy = Math.sin(b.angle) * 318 * (b.spread || 1);
    }
    if (b.halo === undefined) {
      if (b.target) steer(b, dt);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    if (b.drift) updateDrift(b);
    if (p.sectorMaze && !b.displayOnly && shotHitsMaze(fromX, fromY, b)) {
      if (b.puddle) tension.puddles = tension.puddles.filter(o => o !== b.puddle);
      b.len = 0;
      continue;
    }
    if (b.arc) {
      if (b.displayOnly) continue;
      if (b.age >= b.arc) {
        let radius = (b.radius ?? 50) * areaScale();
        hitProps(b.x, b.y, radius);
        burst(b.x, b.y, b.k, radius, 18);
        let last = null;
        if (b.ballStats && hasPath('ball', 'trail')) pathPatch('ball', b, b.d, b.k, b.k, b.ballStats);
        for (let e of en)
          if (dist(e, b) < radius + e.r && !mazeBlocks(e)) {
            if (b.ballStats) pathHit('ball', e, b.d, b.k, b.k, false, b, b);
            else damage(e, b.d, b.k);
            knockBack(e, angle(b, e), b.knockback);
            inflict(e, b.k);
            last = e;
          }
        let next = nearest(b, last);
        if (b.scatter) fireShards(b);
        if (b.ric < (b.maxBounces ?? (b.scatter ? 2 : 1)) && next && dist(next, b) < 270) {
          b.ric++;
          b.age = 0;
          b.arc = b.len = 0.3;
          b.d *= 0.6;
          b.radius = (b.radius ?? 50) * 0.75;
          b.vx = (next.x - b.x) / b.arc;
          b.vy = (next.y - b.y) / b.arc;
          b.angle = angle(b, next);
        }
      }
      continue;
    }
    if (b.bad) {
      // Limite o último passo ao destino da poça antes de testar a colisão.
      if (b.puddle && b.age + 1e-9 >= b.len) {
        b.age = b.len;
        b.x = b.puddle.x;
        b.y = b.puddle.y;
      }
      if (terrainBlocked(b.x, b.y, b.r * 0.4)) {
        if (b.puddle) tension.puddles = tension.puddles.filter((o) => o !== b.puddle);
        b.len = 0;
        burst(b.x, b.y, 4, 12, 4);
        continue;
      }
      const hit = dist(p, b) < b.r + (p.r ?? 10);
      if (b.puddle && (hit || b.age >= b.len))
        Object.assign(b.puddle, { x: b.x, y: b.y, at: clock, inFlight: null });
      if (hit) {
        damage(p, b.d, 4, false, false, projectileSource(b.source),
          p.passive === 'magicBounce' && b.ownerUid != null ? en.find(e => e.uid === b.ownerUid) : undefined);
        b.len = 0;
        burst(b.x, b.y, 4, 12, 4);
      }
      continue;
    }
    sliceProps(b.x - b.vx * dt, b.y - b.vy * dt, b.x, b.y, b.r);
    const hitsBefore = b.hit.size;
    for (let e of en)
      if (e.hp > 0 && !b.hit.has(e.uid) && dist(e, b) < b.r + e.r && !mazeBlocks(e)) {
        b.hit.add(e.uid);
        b.nextHits?.set(e.uid, b.age + (b.repeat || 0.45));
        if (b.split) splitOnHit(b, e);
        if (b.impact) b.impact(e);
        else damage(e, b.d, b.k, false, false, b.freeze ? 9 : b.k === 5 ? 1 : b.k);
        if (b.freeze) {
          e.chill = Math.max(e.chill || 0, clock + 1.45);
          if (b.freeze === 2) freezeFoe(e, 0.73);
        }
        if (!b.freeze && !b.impact) inflict(e, b.k === 5 ? 1 : b.k, b.ignite === true);
        shotEvent(b, 'hit');

        if (bounceShot(b)) break;
        if (b.recall && !b.returning) continue;
        if (--b.pierce === 0) {
          b.len = 0;
          break;
        }
      }
    if (b.len > 0 && b.age >= b.len && b.hit.size === hitsBefore) shotEvent(b, 'fade');
  }
  shots = shots.filter((b) => b.age < b.len);
}
function danger(x, y, r, delay, k = 4, source = 'Área de perigo', power) {
  traps.push({ x, y, r, life: delay, len: delay, k, source, power });
}
function opponents(dt) {
  const diagonal = Math.hypot(W, H),
    bossLimit = Math.hypot(W / 2 + 80, H / 2 + 80) + 130;
  for (let e of en) {
    if (e.hp <= 0) continue;
    if (e.legend && e.legend.opens > clock) {
      tickPose(e, dt);
      continue;
    }
    if (e.legend) stepLegend(e);
    if (e.push) tickPush(e, dt);
    tickFoe(e);
    updateAilment(e, dt);
    if (e.hp <= 0 || e.legend?.opens > clock) continue;
    if (e.brace) {
      holdStrike(e, dt);
      continue;
    }
    if (e.flyby) {
      flybyStep(e, dt);
      continue;
    }
    if (heldStill(e)) {
      if (e.alpha && e.dash) {
        e.dash = null;
        e.alpha.rest = 0.6;
        e.alpha.wait = 4;
      }
      e.moving = false;
      continue;
    }
    if (wanderConfused(e, dt)) continue;
    if ((p.hidden || p.talent?.posing) && flyWander(e, dt)) continue;
    if (e.alpha) {
      alphaStep(e, dt);
      continue;
    }
    if (e.nest && dist(e, p) > 46 * unitScale) {
      const d = dist(e, e.nest);
      const step = Math.min(Math.max(0, d - e.r - 6 * unitScale), foeSpeed(e) * dt);
      e.angle = angle(e, e.nest);
      e.moving = step > 0;
      advanceWild(e, step, e.angle, e.nest);
      tickPose(e, dt);
      continue;
    }
    if (e.sword) { duels.move(e, dt); continue; }
    if (e.hunt) { roamers.move(e, dt); continue; }
    if (wildTraitStep(e, dt)) continue;
    if (!e.big && !rifts.active && Math.abs(e.x - p.x) + Math.abs(e.y - p.y) > diagonal * 0.85 * 1.3) relocate(e);
    if (e.spitter) {
      spitterStep(e, dt);
      continue;
    }
    let d = dist(e, p),
      a = angle(e, p);
    if (e.big && !rifts.active && d > bossLimit) {
      relocate(e);
      d = dist(e, p);
      a = angle(e, p);
    }
    const stride = e.legend ? legendStride(e, d) : e.big ? bossFootwork(e, d) : 1;
    const lure = p.lineTrait?.key === 'tandemaus' && lineTraits.lure(e, dt);
    const move = lure ? angle(e, lure) : pursuit(e, d, a);
    e.angle = move;
    e.moving = d > 10 && stride > 0;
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
        if (wildContact(e, d))
          damage(p, bodyDamage(e), 4, false, false, hitSource(e, 'Investida'), e);
        if (z.life <= 0) e.dash = null;
      }
      continue;
    }
    const repelled = !e.big && p.buffs[4] > clock && d < 135;
    if (repelled) {
      e.angle = a + Math.PI;
      const step = Math.max(foeSpeed(e), 185) * dt;
      e.x += Math.cos(e.angle) * step;
      e.y += Math.sin(e.angle) * step;
    } else if (e.moving) {
      const speed = foeSpeed(e) * stride;
      if (lure) advanceWild(e, Math.min(speed * dt, dist(e, lure)), move, lure);
      else advanceWild(e, speed * dt, e.runner ? intercept(e, d, speed) : move);
    }
    if (!repelled && !e.detour && !e.cast && d > 94 && d < 228) windUpRush(e, d);
    if (!repelled && wildContact(e, d)) basicHit(e);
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
  spreadHorde();
  for (const e of en) if (e.hp > 0 && !e.flyby && !e.spitter && !e.brace && !e.jumpWild) settleTerrain(e, dt);
  for (let z of traps) {
    z.life -= dt;
    if (z.life > 0) continue;
    if (!z.landed) {
      z.landed = true;
      burst(z.x, z.y, z.k, z.r, 15);
    }
    // Um golpe de chefe ainda atinge quem entra na área logo após o impacto.
    if (z.window && z.life < -z.window) continue;
    if (!z.hit && dist(z, p) < z.r + (z.window ? 0.7 * (p.r || 0) : 0)) {
      const hp = p.hp;
      damage(p, z.power ?? 16 + Math.min(6, tier), 4, false, false, z.source);
      if (p.hp < hp) z.hit = true;
    }
  }
  traps = traps.filter((z) => z.life > -(z.window ?? 0));
}
function collect(dt) {
  const all = clock >= magnet;
  if (all) magnet = Infinity;
  // A posição do parceiro é a dos pés. A atração mira o centro do corpo.
  const centerY = p.y - 6 * unitScale;
  const radius2 = pickupRadius() ** 2;
  const reach = p.r + 5 * unitScale;
  const drag = Math.exp(-6 * dt);
  const turn = 1 - Math.exp(-7 * dt);
  loot = loot.filter((l) => {
    const dx = p.x - l.x,
      dy = centerY - l.y,
      d2 = dx * dx + dy * dy;
    if (!l.pull && !all && d2 >= radius2) {
      if (l.vx || l.vy) {
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        clearTerrainDrop(l);
        l.vx *= drag;
        l.vy *= drag;
        if (Math.abs(l.vx) + Math.abs(l.vy) < 1) l.vx = l.vy = 0;
      }
      return true;
    }
    if (d2 > reach * reach) {
      const d = Math.sqrt(d2);
      // Um breve recuo marca o início da atração. Ímãs de mapa já puxam diretamente.
      if (!l.pull) {
        const hop = all ? 0 : (-70 * unitScale) / d;
        l.vx = dx * hop;
        l.vy = dy * hop;
      }
      l.pull = true;
      const rate = Math.max((420 * unitScale) / d, 1.4);
      l.vx = (l.vx || 0) * (1 - turn) + dx * rate * turn;
      l.vy = (l.vy || 0) * (1 - turn) + dy * rate * turn;
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      if (Math.hypot(p.x - l.x, centerY - l.y) > reach + dt * Math.hypot(l.vx, l.vy)) return true;
    }
    if (!l.kind) {
      const gained = (l.value || 1) * growthRate() * (p.buffs[2] > clock ? 2 : 1);
      sfx('pickup', 55);
      p.xp += gained;
      if (p.talent) familyKits.event('collect', 'xp');
      if (tape) tape.xp += gained;
    } else if (l.kind === 1) {
      sfx('chat');
      if (p.talent) familyKits.event('collect', 'berry');
      heal([14, 10, 8, 7][difficulty]);
    } else {
      sfx('whoosh');
      magnet = 0;
      say('Os doces de XP vêm até você!', 1.1);
    }
    return false;
  });
  if (p.curseOffer && curses.prompt()) return;
  if (p.tutorOffer && oddities.teach()) return;
  if (!p.dash && p.discs?.length) {
    openMachine(p.discs.shift());
    return;
  }
  if (!p.dash && p.balls) {
    p.balls--;
    openBall();
    return;
  }
  if (!p.dash && p.prizes) {
    p.prizes--;
    draft(false, true);
  } else advanceLevel();
}
function step(dt) {
  captureStep(dt);
  clock += dt;
  tickMessages();
  tickFX(dt);
  shake = Math.max(0, shake - dt * 11);
  for (let key of ['inv', 'cd', 'ult', 'dragon', 'ball', 'trail']) p[key] -= dt;
  battleForms.tick(dt);
  tickEquipment(dt);
  if (p.talent) familyKits.tick(dt);
  curses.tick(dt);
  if (p.species) speciesTraits.tick(dt);
  if (p.lineTrait) lineTraits.tick(dt);
  tickPassive(dt);
  if (!p.lunge || p.dash) stepMotion(dt);
  if (p.buddy) followPartner(dt);
  tickActions(dt);
  tickPose(p, dt);
  if (!rifts.active) {
    schedule(dt);
    if (p.roam) roamers.tick();
    journalTick();
  }
  opponents(dt);
  if (!transit) {
    let tar = nearest(p);
    if (boss && dist(boss, p) < 266 && tar && dist(tar, p) > 69 && !mazeBlocks(boss)) tar = boss;
    auto(targetInRange(tar), dt);
    tickFusion(targetInRange(tar), dt);
  }
  project(dt);
  en = en.filter((e) => e.hp > 0);
  if (rifts.active) return rifts.fight(dt);
  if (p.hp <= 0) return end(false);
  if (boss && boss.hp <= 0) finishBoss();
  if (mode !== 'play') return;
  updateField(dt);
  collect(dt);
  if (mode === 'play') rifts.tick(dt);
  if (mode === 'play' && !rifts.active) expeditions.tick(dt);
  if (p.justice && mode === 'play' && !rifts.active) duels.tick(dt);
}
