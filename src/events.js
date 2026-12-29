// Altares, fontes e arcas são temporários. Os marcos em field.js permanecem na mesma posição.
let fieldEvents = [],
  nextEncounter = 22,
  encounterSeq = 0;
function resetEvents() {
  fieldEvents = [];
  nextEncounter = 22;
  encounterSeq = 0;
  resetMissions();
  secretArea.reset();
  oddities.reset();
  expeditions.reset();
}
function eventSites() {
  const sites = [...duels.marks(), ...rifts.marks(), ...expeditions.marks(), ...fieldEvents, ...missionMarks(), ...secretArea.marks()];
  const piece = expeditions.cube();
  if (piece) sites.push(piece);
  return sites;
}
function eventMarker(kind, x, y, eventLabel) {
  return { kind, x, y, eventLabel, key: 'event/' + ++encounterSeq };
}
function clearEventPin(o) {
  if (waypoint === o) waypoint = null;
}
function pointAlong(center, a, d) {
  return { x: Math.round(center.x + Math.cos(a) * d), y: Math.round(center.y + Math.sin(a) * d) };
}
function walkableEventSpot(x, y, padding = 16) {
  return terrainSurface(x, y) === 'land' && !terrainBlocked(x, y, padding) && !landmarkSpace(x, y);
}
// Um espaço livre para andar ainda pode ficar atrás de uma árvore ou de uma coluna.
function underCanopy(x, y) {
  for (let i = Math.floor((x - 55) / TILE); i <= (x + 55) / TILE; i++) {
    for (let j = Math.floor((y - 27) / TILE); j <= (y + 90) / TILE; j++) {
      for (const piece of landCell(i, j).stuff) {
        if (piece.type === 'stone' || piece.type === 'bush' || piece.type === 'log') continue;
        const height = piece.type === 'cliff' ? 59 : 90;
        const width = piece.type === 'cliff' ? 55 : 44;
        if (piece.y >= y - 27 && piece.y <= y + height && Math.abs(piece.x - x) < width) return true;
      }
    }
  }
  return false;
}
// Testar inclusive os objetos que ainda não entraram na tela.
function fitsEncounter(o, extra = [], room = 17) {
  if (!walkableEventSpot(o.x, o.y, room) || underCanopy(o.x, o.y)) return false;
  for (const other of [...eventSites(), ...extra]) if (dist(o, other) < 96) return false;
  const ix = Math.floor(o.x / propSize),
    iy = Math.floor(o.y / propSize),
    profile = mapStyle();
  for (let j = iy - 1; j <= iy + 1; j++)
    for (let i = ix - 1; i <= ix + 1; i++) {
      const prop = propSpot(i, j, profile);
      if (prop && !spent.has(prop.key) && dist(o, prop) < 96) return false;
    }
  return true;
}
function pickEventSpot(center, near, far, extra = [], room = 17) {
  const start = runRandom() * TAU;
  for (let n = 0; n < 40; n++) {
    const o = pointAlong(center, start + n * 2.39996, near + (far - near) * runRandom());
    if (fitsEncounter(o, extra, room)) return o;
  }
  return null;
}
function nextSiteKind(random = runRandom) {
  const pool = [];
  if (clock >= 20) pool.push(['altar', 3]);
  if (clock >= 45) pool.push(['chest', 2.5]);
  if (clock >= 60) pool.push(['fountain', 1 + 3 * (1 - clamp(p.hp / p.max, 0, 1))]);
  if (clock >= 15) pool.push(['spikes', 2]);
  oddities.choices(pool);
  const free = pool.filter(
    ([kind]) => fieldEvents.filter((e) => e.kind === kind).length < (kind === 'spikes' || kind === 'bomb' ? 2 : 1),
  );
  return weightedDraw(free, 1, random)[0];
}
function altarBoost() {
  // Favoreça um bônus diferente do que o parceiro já tem.
  const pool = [1, 9, 4].map((kind) => [kind, (kind === 4 ? 1 : 2) * (p.buffs[kind] > clock ? 0.2 : 1)]);
  return weightedDraw(pool, 1, runRandom)[0];
}
function newEncounter(kind) {
  if (['meowth', 'castform', 'bomb', 'tutor'].includes(kind)) return oddities.spawn(kind);
  if (!kind) return false;
  if (kind === 'spikes') {
    const spot = pickEventSpot(p, 90 * unitScale, 200 * unitScale);
    if (!spot) return false;
    const o = eventMarker(kind, spot.x, spot.y, 'Espinhos');
    fieldEvents.push({ ...o, born: clock, phase: 0, until: clock + 45 });
    return true;
  }
  const spot = pickEventSpot(p, 155, Math.max(230, Math.min(390, W * 0.43)));
  if (!spot) return false;
  const buff = kind === 'altar' ? altarBoost() : null;
  const name = buff
    ? 'Altar · ' + supplies[buff][0]
    : kind === 'fountain'
      ? 'Fonte de cura'
      : 'Arca';
  const e = eventMarker(kind, spot.x, spot.y, name);
  Object.assign(e, { charges: 6, time: 0, until: clock + (buff ? 50 : 60), buff });
  fieldEvents.push(e);
  return true;
}
function eventAmbush(origin, count, distance) {
  count = wildCount(count);
  const start = runRandom() * TAU;
  for (let i = 0; i < count; i++) {
    const where = pointAlong(origin, start + (TAU * i) / count, distance);
    const foe = spawnWild(false, angle(p, where), dist(p, where), undefined, true);
    settleTerrain(foe);
  }
}
// Os espinhos só acertam no instante da subida, uma vez por ciclo.
const spikeReach = 20 * unitScale;
function spikePhase(o) {
  const age = (clock - o.born) % 2.7;
  return age < 1.5 ? 0 : age < 2.2 ? 1 : 2;
}
function tickSpikes(o) {
  const phase = spikePhase(o);
  const rise = phase === 2 && o.phase !== 2;
  o.phase = phase;
  if (!rise) return;
  if (dist(o, p) < 360) sfx('spikes', 100);
  if (dist(o, p) <= spikeReach + p.r) damage(p, p.max * 0.08, 4, false, false, 'Espinhos');
  const minutes = clock / 60;
  const life =
    rules().life *
    (1 +
      rules().ramp *
        (minutes * wildGrowth.life + Math.max(0, minutes - wildGrowth.afterMinute) * wildGrowth.extraLife));
  for (const e of en) {
    if (e.hp <= 0 || dist(o, e) > spikeReach + e.r) continue;
    damage(e, e.big ? e.max * 0.01 : 22 * life, 4, false, false, null, o);
    knockBack(e, angle(o, e), 160);
  }
  burst(o.x, o.y, 4, spikeReach, 8);
}
function paintSpikes(g, o) {
  const phase = spikePhase(o);
  const ink = ['#d0bfb4', '#ffd752', '#ff6256'][phase];
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      const x = o.x + 21 * col,
        y = o.y + 18 * row + 2,
        h = [3, 8, 21][phase];
      oval(g, x, y, 8, 4, '#301b35');
      for (let i = 0; i < 4; i++) {
        const w = 7 - i * 1.5;
        rect(g, x - w, y - ((i + 1) * h) / 4, 2 * w, h / 4 + 1, '#351a36');
        rect(g, x - w + 2, y - ((i + 1) * h) / 4 + 1, 2 * w - 3, h / 4, ink);
      }
    }
  }
}
function tickEncounter(e, dt) {
  if (dist(e, p) > 1100 || clock >= e.until) return false;
  const result = oddities.update(e, dt);
  if (result !== undefined) return result;
  if (e.kind === 'spikes') {
    tickSpikes(e);
    return true;
  }
  const d = dist(e, p),
    available = !transit && !p.dash;
  if (e.kind === 'altar') {
    if (!available || d > 12 + (p.r || 0)) return true;
    const duration = boostSeconds[e.buff] * 1.5;
    sfx('select');
    addBoost(e.buff, duration);
    burst(e.x, e.y - 14, supplies[e.buff][2], 43, 22);
    say('Altar · ' + supplies[e.buff][0] + ' por ' + duration + ' s', 1.65);
  } else if (e.kind === 'fountain') {
    e.time = Math.max(0, e.time - dt);
    if (p.hp >= p.max || !available || d > 18 + (p.r || 0) || e.time > 1e-8) return true;
    e.time = 0.45;
    e.until = Math.max(e.until ?? 0, clock + 5);
    heal(p.max * 0.07);
    burst(e.x, e.y - 8, 2, 22, 7);
    if (--e.charges) return true;
    say('Fonte esgotada', 1.05);
  } else {
    const inside = available && d <= 36;
    if (inside && !e.ambushed) {
      e.ambushed = true;
      eventAmbush(e, 8 + Math.floor(clock / 60), 140);
      say('Emboscada!', 1.25);
    }
    e.time = clamp(e.time + dt * (inside ? 1 : -0.5), 0, 3);
    if (e.time > 0) e.until = Math.max(e.until ?? 0, clock + 4);
    if (e.time < 3 - 1e-8) return true;
    scatterCoins(e, Array(2 + Math.floor(clock / 240)).fill(50));
    dropSupply(e.x + 12, e.y, 6);
    dropSupply(e.x - 12, e.y, chooseSupply(0, clock, lootRandom()));
    burst(e.x, e.y - 8, 6, 54, 21);
    camp.rollEgg('chest');
    say('Arca aberta · Poké Ball, item e moedas', 1.65);
    curses.find(e);
  }
  journalMission('event');
  return false;
}
function tickEvents(dt) {
  if (clock >= nextEncounter) {
    nextEncounter = clock + 24 + 14 * runRandom();
    if (fieldEvents.length < 3) newEncounter(nextSiteKind());
  }
  for (let i = fieldEvents.length - 1; i >= 0; i--) {
    const o = fieldEvents[i];
    if (!tickEncounter(o, dt)) {
      clearEventPin(o);
      oddities.remove(o);
      fieldEvents.splice(i, 1);
    }
  }
  secretArea.tick(dt);
  tickMissions(dt);
  oddities.tick(dt);
}
function eventRing(g, o, radius, k, progress = 0) {
  g.save();
  const { x, y } = o;
  disk(g, x, y, radius, tones[k][2] + '20');
  g.beginPath();
  g.arc(x, y, radius, 0, TAU);
  g.strokeStyle = '#121c3cb0';
  g.lineWidth = 3;
  g.stroke();
  g.strokeStyle = tones[k][3];
  g.lineWidth = 1.5;
  g.setLineDash([5, 4]);
  g.lineDashOffset = -clock * 8;
  g.stroke();
  if (progress > 0) {
    g.setLineDash([]);
    g.beginPath();
    g.arc(x, y, radius, -Math.PI / 2, clamp(progress, 0, 1) * TAU - Math.PI / 2);
    g.strokeStyle = tones[k][4];
    g.lineWidth = 4;
    g.stroke();
  }
  g.restore();
}
function fountainArt(g, o) {
  const { x, y } = o;
  pixoval(g, x + 2, y + 2, 21, 6, '#14264d66');
  for (const [a, r, c] of [
    [0, 19, '#202940'],
    [-2, 18, '#7582a9'],
    [-5, 18, '#313e70'],
    [-7, 18, '#c3daf2'],
    [-7, 15, '#365686'],
    [-7, 13, '#2198e0'],
    [-8, 10, '#85f6ff'],
  ]) {
    pixoval(g, x, y + a, r, 5, c);
  }
  rect(g, x - 4, y - 22, 8, 15, '#233157');
  rect(g, x - 2, y - 22, 4, 14, '#788cbd');
  rect(g, x - 1, y - 21, 2, 13, '#d5e2fb');
  pixoval(g, x, y - 20, 10, 4, '#283557');
  pixoval(g, x, y - 22, 10, 4, '#c3e4ff');
  pixoval(g, x, y - 22, 8, 2, '#48bff6');
  for (let i = 0; i < 8; i++) {
    const t = (clock * 1.7 + i * 0.25) % 1;
    rect(g, x + (i < 4 ? -1 : 1) * (5 + t * 6) - 1, y - 22 + 14 * t * t, 2, 4, '#aafaff');
  }
  glow(g, x, y - 28, 19, 2, 0.72);
  stamp(g, 'drop', 2, x, y - 31 + Math.sin(clock * 4) * 1.5, 17);
}
function chestArt(g, x, y, mini = false) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  if (mini) g.scale(0.56, 0.56);
  pixoval(g, 1, 0, 16, 4, '#10234d66');
  for (const [left, top, width, height, c] of [
    [-14, -19, 28, 20, '#24172e'],
    [-11, -22, 22, 4, '#24172e'],
    [-12, -17, 24, 15, '#9b4339'],
    [-10, -20, 20, 9, '#cb6337'],
    [-8, -19, 16, 3, '#ec8853'],
    [-13, -13, 26, 4, '#5c3030'],
    [-12, -12, 24, 2, '#ffcf55'],
    [-10, -8, 20, 4, '#77372b'],
    [-10, -19, 3, 16, '#edaa39'],
    [7, -19, 3, 16, '#edaa39'],
    [-10, -19, 3, 4, '#fff499'],
    [7, -19, 3, 4, '#fff499'],
    [-4, -13, 8, 8, '#40223a'],
    [-3, -12, 6, 6, '#ffda58'],
    [-1, -11, 2, 3, '#703224'],
  ]) {
    rect(g, left, top, width, height, c);
  }
  g.restore();
}
function altarArt(g, o) {
  const { x, y, buff } = o;
  const [, symbol, k] = supplies[buff];
  const h = y - 30 + Math.round(2 * Math.sin(clock * 3));
  pixoval(g, x + 1, y + 1, 18, 6, '#14264d73');
  rect(g, x - 15, y - 6, 30, 8, '#201734');
  rect(g, x - 13, y - 5, 26, 4, '#735194');
  rect(g, x - 10, y - 16, 20, 13, '#201734');
  rect(g, x - 8, y - 13, 16, 9, '#a780c6');
  rect(g, x - 6, y - 11, 12, 8, '#483572');
  rect(g, x - 2, y - 10, 4, 6, '#ffe575');
  rect(g, x - 15, y - 19, 30, 7, '#201734');
  rect(g, x - 13, y - 17, 26, 3, '#ffdb63');
  glow(g, x, h, 22, k, 0.8);
  disk(g, x, h, 11, '#251942');
  stamp(g, symbol, k, x, h, 19);
}
function paintEvents(g) {
  secretArea.paint(g);
  oddities.paintHazards(g);
  for (const o of fieldEvents) {
    if (!inFieldView(o, 75)) continue;
    if (oddities.paint(g, o)) continue;
    if (o.kind === 'spikes') {
      paintSpikes(g, o);
      continue;
    }
    if (o.kind === 'altar') {
      eventRing(g, o, 12 + p.r, 3);
      altarArt(g, o);
      if (dist(p, o) < 122) label(g, o.eventLabel, o.x, o.y - 54, '#ffec93', 15, 2);
      continue;
    }
    const d = dist(o, p),
      fountain = o.kind === 'fountain';
    eventRing(g, o, fountain ? 18 + p.r : 36, fountain ? 2 : 6);
    if (fountain) fountainArt(g, o);
    else {
      chestArt(g, o.x, o.y);
      stamp(g, 'star', 6, o.x + 10, o.y - 23, 10 + 3 * Math.sin(clock * 5));
    }
    if (d < 122) {
      const progress = fountain ? o.charges / 6 : o.time / 3;
      siteCaption(g, o, o.eventLabel, 64, fountain ? '#c5faff' : '#ffea83', progress);
    }
  }
  paintMission(g);
}
function drawEventPins(g, b, large) {
  for (const o of eventSites()) {
    if (o.kind === 'spikes' || o.kind === 'bomb') continue;
    const task = o.kind !== 'fountain' && o.kind !== 'chest' && o.kind !== 'altar';
    const dest = mapCoord(b, o, !large && task),
      x = Math.round(dest.x),
      y = Math.round(dest.y);
    const radius = large ? 10 : 5;
    if (x < b.x - radius || x > b.x + b.w + radius || y < b.y - radius || y > b.y + b.h + radius) continue;
    disk(g, x, y, radius + 1, '#171831');
    if (o.kind === 'sword') {
      disk(g, x, y, radius, o.color);
      stamp(g, 'star', o.k, x, y, large ? 17 : 10);
    } else if (o.kind === 'cube') {
      disk(g, x, y, radius - 1, o.shiny ? '#ffe26a' : '#a8ec4f');
      disk(g, x, y, large ? 4 : 2, o.core ? '#db3147' : '#219b5d');
    } else if (o.kind === 'rift' || o.kind === 'raid') {
      rifts.pin(g, o, x, y, large);
    } else if (o.kind === 'secret' || o.kind === 'secretFind') {
      disk(g, x, y, radius - 1, o.kind === 'secret' ? '#7046bd' : '#9f6524');
      stamp(g, o.kind === 'secret' ? 'star' : 'gem', 6, x, y, large ? 19 : 11);
    } else if (task) {
      disk(g, x, y, radius - 1, '#ffce39');
      label(g, o.kind === 'finish' ? '★' : '!', x, y + 1, '#342548', large ? 20 : 12, 0);
    } else if (o.kind === 'altar') {
      const [, symbol, k] = supplies[o.buff];
      if (large) stamp(g, symbol, k, x, y - 2, 15);
      else rect(g, x - 2, y - 4, 4, 4, '#ffed80');
      rect(g, x - radius + 1, y + radius - 4, radius * 2 - 2, 2, '#d691ff');
      rect(g, x - 2, y + radius - 2, 4, 2, '#d691ff');
    } else if (o.kind === 'fountain') stamp(g, 'drop', 2, x, y, large ? 20 : 12);
    else if (large) chestArt(g, x, y + 6, true);
    else {
      rect(g, x - 4, y - 3, 8, 7, '#d96522');
      rect(g, x - 4, y, 8, 1, '#ffdc49');
      rect(g, x - 1, y - 1, 2, 3, '#fff37f');
    }
  }
}
