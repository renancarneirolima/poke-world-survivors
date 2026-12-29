// Uma caçada por semente. A fração de vida entre visitas independe do
// multiplicador da próxima dificuldade, e a fita guarda o sorteio inicial.
const roamers = (() => {
  const species = {
    480: ['Uxie', [13], 2600, 66, 22, 0],
    481: ['Mesprit', [13], 2600, 70, 22, 0],
    482: ['Azelf', [13], 2600, 64, 26, 2.4],
    641: ['Tornadus', [5], 2800, 76, 24, 3.4, 'snow'],
    642: ['Thundurus', [8, 5], 2800, 68, 26, 2.8, 'rain'],
    645: ['Landorus', [12, 5], 3200, 58, 30, 2.6, 'sand'],
    905: ['Enamorus', [18, 5], 3000, 70, 26, 3.2, 'sun'],
  };
  const has = (id) => Object.hasOwn(species, id);
  const keys = Object.keys(species).map(Number);
  const tone = (id) => ({ 641: 2, 642: 6, 645: 1, 905: 4 })[id] ?? 5;
  const roll = (n) => seed(mapSeed, 61370 + n);
  function clean(raw) {
    const result = {};
    for (const id of keys) {
      const s = raw?.[id];
      if (s && s.left > 0 && s.left <= 1 && Number.isFinite(s.left))
        result[id] = { left: s.left, shiny: s.shiny === true };
    }
    return result;
  }
  function plan(a) {
    const pool = keys.filter((id) => id !== p.id && !a.shiny[id] && legendTraits.canRoam(id, a));
    const lakes = pool.filter((id) => id < 500), forces = pool.filter((id) => id > 500);
    const options = lakes.length && roll(0) < 0.22 ? lakes : roll(1) < 0.25 ? forces : [];
    if (!options.length) return;
    const id = options[Math.floor(roll(2) * options.length)];
    const state = a.roamers?.[id];
    return { id, left: state?.left ?? 1,
      shiny: !!state?.shiny || ((id > 500 || !!a.seen[id]) && roll(3) < legendShinyChance) };
  }
  function init(start) {
    if (!start || !has(start.id) || !Number.isInteger(start.id) || !clean({ [start.id]: start })[start.id]) return;
    const force = start.id > 500;
    p.roam = { id: start.id, left: start.left, shiny: start.shiny === true, force,
      at: (force ? 80 : 70) + roll(4) * (force ? 70 : 60), count: 0, body: null };
    preload(start.id);
  }
  function bank(a) {
    const h = p.roam;
    if (!h?.count) return;
    if (!h.left) delete a.roamers[h.id];
    else a.roamers[h.id] = { left: h.left, shiny: h.shiny };
  }
  function show(h) {
    const [name, types, hp, speed, power, interval, weather] = species[h.id];
    const duration = h.force ? 32 : 28;
    const angle = roll(10 + h.count) * TAU;
    const radius = (180 + 60 * roll(20 + h.count)) * unitScale;
    const spot = clearTerrainDrop({ x: p.x + radius * Math.cos(angle), y: p.y + radius * Math.sin(angle) });
    const max = Math.round(hp * [0.65, 0.8, 1, 1.25][difficulty] * Math.max(1, clock / 210));
    h.count++;
    h.body = {
      ...spot, id: h.id, uid: seq++, name, types, angle, r: bodyRadius(h.id), hunt: true,
      s: speed * unitScale, hp: max * h.left, max, mass: h.force ? 32 : 30,
      contact: power, shiny: h.shiny, flash: 0, xp: 0, born: clock, walk: 0, cd: interval, cycle: 0,
      moving: false, cast: null, hits: 0, home: biomeAt(spot.x, spot.y).id,
      entry: h.left, floor: Math.max(0, h.left - (h.force ? 0.2 : 0.16)), until: clock + duration,
    };
    if (h.body.floor < 0.000001) h.body.floor = 0;
    en.push(h.body);
    if (weather) setClimate(weather, duration);
    say(name + (h.shiny ? ' Shiny' : '') + ' · ' + Math.ceil(100 * h.left) + '% de PV');
    burst(spot.x, spot.y, tone(h.id), 28, 10);
  }
  function leave(h) {
    const e = h.body;
    e.hp = 0;
    h.body = null;
    h.at = clock + (h.force ? 55 : 50) + 30 * roll(30 + h.count);
    burst(e.x, e.y, tone(e.id), 16, 6);
    if (h.force && sky?.id === species[e.id][6] && calledFront) nextWeather = clock;
    say(e.name + ' fugiu · ' + Math.ceil(100 * h.left) + '% de PV');
  }
  function tick() {
    const h = p.roam;
    if (!h?.left || rifts.active) return;
    if (h.body) {
      const e = h.body;
      if (clock >= e.until || boss || dist(e, p) > (h.force ? 440 : 420) * unitScale ||
          e.hp <= 0 || !en.includes(e)) leave(h);
    } else if (!boss && !p.hidden && !transit && clock >= h.at && h.count < (h.force ? 3 : 4)) show(h);
  }
  function hit(e) {
    const h = p.roam;
    if (e !== h?.body) return;
    h.left = Math.max(e.floor, e.hp / e.max);
    e.hits++;
    if (!h.left) {
      h.body = null;
      say(e.name + ' · parceiro desbloqueado');
      if (p.expedition) p.expedition.coins += 500;
      burst(e.x, e.y, tone(e.id), 50, 18);
    } else if (h.left <= e.floor + 1e-8) {
      leave(h);
      return true;
    } else if (e.id === 480 && !(e.blink > clock)) {
      const a = angle(p, e), reach = unitScale * (90 + 50 * roll(100 + e.hits));
      burst(e.x, e.y, 5, 12, 4);
      e.x += Math.cos(a) * reach;
      e.y += Math.sin(a) * reach;
      clearTerrainDrop(e);
      e.blink = clock + 2.5;
      e.forget = clock + 4;
    }
  }
  function move(e, dt) {
    const h = p.roam;
    const force = h.force, away = angle(p, e), d = dist(p, e) / unitScale;
    const close = d < (force ? 130 : 125);
    let heading = away, speed = close ? (force ? 1.15 : 1) : (force ? 0.4 : 0.35);
    if (!close) heading += Math.PI * 0.74 + Math.sin(clock) * 0.38;
    const circle = (radius) => {
      heading = away + Math.PI / 2 + clamp((d - radius) / 32, -1.15, 1.15);
      speed = 0.8;
    };
    if (e.id === 481) {
      if (Math.floor((clock - e.born) / 6) % 2 === 0) circle(70);
      else {
        h.left = Math.min(e.entry, h.left + 0.012 * dt);
        e.hp = h.left * e.max;
      }
    }
    if (e.id === 905) { circle(84); speed *= 1 + Math.min(0.5, e.hits * 0.03); }
    if (e.id === 642) circle(120);
    const stands = (e.id === 482 && e.entry - h.left < 0.08) || (e.id === 645 && e.entry - h.left < 0.1);
    if (stands) { heading = away + Math.PI; speed = d > 72 ? 0.86 : 0; }
    if ((stands || force) && (e.cd -= dt) <= 0) {
      const phase = force ? (h.left < 1 / 3 ? 2 : h.left < 2 / 3 ? 1 : 0) : 0;
      const count = (e.id === 641 ? 2 : 1) + phase;
      for (let i = -count; i <= count; i++)
        shoot(e, away + Math.PI + i * 0.23, tone(e.id), e.contact, 181 + 26 * phase, 6, 1);
      e.cd = species[e.id][5] * (1 - 0.15 * phase);
      e.angle = away + Math.PI;
      tickPose(e, dt);
      return;
    }
    e.moving = speed > 0;
    e.angle = speed ? heading : away + Math.PI;
    const step = speed * foeSpeed(e) * dt;
    const target = { x: e.x + 90 * Math.cos(heading), y: e.y + 90 * Math.sin(heading) };
    advanceWild(e, step, heading, target);
    tickPose(e, dt);
  }
  return { has, clean, plan, init, bank, tick, move, hit, species };
})();
