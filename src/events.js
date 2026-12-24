// Fontes e arcas são temporárias. Os marcos em field.js permanecem na mesma posição.
let fieldEvents = [],
  nextEncounter = 22,
  encounterSeq = 0;
function resetEvents() {
  fieldEvents = [];
  nextEncounter = 22;
  encounterSeq = 0;
  resetMissions();
}
function eventSites() {
  return [...fieldEvents, ...missionMarks()];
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
function newEncounter(kind) {
  const spot = pickEventSpot(p, 155, Math.max(230, Math.min(390, W * 0.43)));
  if (!spot) return false;
  const fountain = kind === 'fountain';
  const e = eventMarker(kind, spot.x, spot.y, fountain ? 'Fonte de cura' : 'Arca · defenda por 3 s');
  Object.assign(e, { charges: 6, time: 0, born: clock });
  fieldEvents.push(e);
  if (!boss && !defense && !activeMission)
    say(fountain ? 'Fonte de cura no mapa' : 'Arca no mapa · risco de emboscada', 1.75);
  return true;
}
function eventAmbush(origin, count, distance) {
  const start = runRandom() * TAU;
  for (let i = 0; i < count; i++) {
    const where = pointAlong(origin, start + (TAU * i) / count, distance);
    const foe = spawnWild(false, angle(p, where), dist(p, where), undefined, true);
    settleTerrain(foe);
  }
}
function tickEncounter(e, dt) {
  if (dist(e, p) > 1100) return false;
  const d = dist(e, p),
    available = !transit && !p.dash;
  if (e.kind === 'fountain') {
    if (p.hp >= p.max || !available || d > 18) {
      e.time = 0;
      return true;
    }
    e.time += dt;
    if (e.time + 1e-8 < 0.45) return true;
    e.time -= 0.45;
    heal(p.max * 0.07);
    burst(e.x, e.y - 8, 2, 22, 7);
    if (--e.charges) return true;
    say('Fonte esgotada', 1.05);
  } else {
    e.time = clamp(e.time + dt * (available && d <= 36 ? 1 : -0.5), 0, 3);
    if (e.time < 3 - 1e-8) return true;
    eventAmbush(e, 8, 140);
    scatterCoins(e, Array(2 + Math.floor(clock / 240)).fill(50));
    dropSupply(e.x, e.y, chooseSupply(0, clock, runRandom()));
    burst(e.x, e.y - 8, 6, 54, 21);
    say('Arca aberta · Emboscada!', 1.65);
  }
  journalMission('event');
  return false;
}
function tickEvents(dt) {
  if (clock >= nextEncounter) {
    // Alternar as oportunidades em uma mesma região evita três arcas ou três fontes.
    if (fieldEvents.length < 3) {
      const last = fieldEvents.at(-1)?.kind;
      const fountain = last ? last !== 'fountain' : runRandom() < 0.5;
      if (newEncounter(fountain ? 'fountain' : 'chest')) nextEncounter = clock + 24 + 14 * runRandom();
      else nextEncounter = clock + 6;
    } else nextEncounter = clock + 3;
  }
  for (let i = fieldEvents.length - 1; i >= 0; i--) {
    const o = fieldEvents[i];
    if (!tickEncounter(o, dt)) {
      clearEventPin(o);
      fieldEvents.splice(i, 1);
    }
  }
  tickMissions(dt);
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
function paintEvents(g) {
  for (const o of fieldEvents) {
    if (!inFieldView(o, 75)) continue;
    const d = dist(o, p),
      fountain = o.kind === 'fountain';
    eventRing(g, o, fountain ? 18 : 36, fountain ? 2 : 6, fountain ? o.time / 0.45 : o.time / 3);
    if (fountain) fountainArt(g, o);
    else {
      chestArt(g, o.x, o.y);
      stamp(g, 'star', 6, o.x + 10, o.y - 23, 10 + 3 * Math.sin(clock * 5));
    }
    if (d < 122) {
      const hint = fountain
        ? p.hp >= p.max
          ? 'PV cheios'
          : 'Cura · ' + o.charges + '/6'
        : o.time
          ? 'Fique · ' + (3 - o.time).toFixed(1) + ' s'
          : 'Arca · emboscada';
      label(g, hint, o.x, o.y - (fountain ? 49 : 37), fountain ? '#c5faff' : '#ffea83', 15, 2);
    }
  }
  paintMission(g);
}
function drawEventPins(g, b, large) {
  for (const o of eventSites()) {
    const task = o.kind !== 'fountain' && o.kind !== 'chest';
    const dest = mapCoord(b, o, !large && task),
      x = Math.round(dest.x),
      y = Math.round(dest.y);
    const radius = large ? 10 : 5;
    if (x < b.x - radius || x > b.x + b.w + radius || y < b.y - radius || y > b.y + b.h + radius) continue;
    disk(g, x, y, radius + 1, '#171831');
    if (task) {
      disk(g, x, y, radius - 1, '#ffce39');
      label(g, o.kind === 'finish' ? '★' : '!', x, y + 1, '#342548', large ? 20 : 12, 0);
    } else if (o.kind === 'fountain') stamp(g, 'drop', 2, x, y, large ? 20 : 12);
    else if (large) chestArt(g, x, y + 6, true);
    else {
      rect(g, x - 4, y - 3, 8, 7, '#d96522');
      rect(g, x - 4, y, 8, 1, '#ffdc49');
      rect(g, x - 1, y - 1, 2, 3, '#fff37f');
    }
  }
}
