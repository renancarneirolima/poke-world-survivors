// Missões de campo. Chegar ao local inicia a tarefa, sem botão extra no celular.
const missionKinds = ['collect', 'defense', 'escort'];
let activeMission = null,
  missionDue = 150,
  missionIndex = -1;
function resetMissions() {
  activeMission = null;
  missionDue = 150;
  missionIndex = -1;
}
function missionMarks() {
  return activeMission?.points || [];
}
function missionWindow(time) {
  return time >= 150 && time < 810 && !bossTimes.some((at) => time >= at - 25 && time < at + 45);
}
function missionGoal(m) {
  if (m.kind !== 'collect') return m.points[0];
  return m.points.reduce((nearest, o) => (dist(o, p) < dist(nearest, p) ? o : nearest));
}
// Garantir um corredor transitável para o pequeno parceiro, inclusive entre duas células.
function escortRoute(from) {
  const a = runRandom() * TAU;
  for (let i = 0; i < 18; i++) {
    const to = pointAlong(from, a + (i * TAU) / 18, 180 + runRandom() * 90);
    if (!fitsEncounter(to, [from])) continue;
    const steps = Math.ceil(dist(from, to) / 9);
    let open = true;
    for (let j = 1; j < steps; j++) {
      const u = j / steps;
      const x = from.x + (to.x - from.x) * u,
        y = from.y + (to.y - from.y) * u;
      if (!walkableEventSpot(x, y, 13) || underCanopy(x, y)) {
        open = false;
        break;
      }
    }
    if (open) return to;
  }
  return null;
}
function planMission(kind) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const point = pickEventSpot(p, 350, 600);
    if (!point) return null;
    const { x, y } = point;
    if (kind === 'defense') {
      const ring = Array.from({ length: 8 }, (_, i) => pointAlong(point, (TAU * i) / 8, 40));
      if (ring.some((o) => !walkableEventSpot(o.x, o.y, 12))) continue;
      return [eventMarker(kind, x, y, 'Ninho · defenda por 9 s')];
    }
    if (kind === 'collect') {
      const sites = [point];
      for (let i = 1; i < 3; i++) {
        const next = pickEventSpot(point, 128, 240, sites);
        if (next) sites.push(next);
      }
      if (sites.length === 3)
        return sites.map((o, i) => eventMarker(kind, o.x, o.y, 'Fragmento ' + (i + 1) + ' de 3'));
    } else {
      const end = escortRoute(point);
      if (!end) continue;
      const cub = eventMarker(kind, x, y, 'Cubchoo · acompanhe até o abrigo');
      Object.assign(cub, { angle: angle(cub, end), moving: false, walk: 0, uid: -1 });
      return [cub, eventMarker('finish', end.x, end.y, 'Abrigo de Cubchoo')];
    }
  }
  return null;
}
function startMission(kind) {
  const points = planMission(kind);
  if (!points) return false;
  const end = bossTimes.find((t) => t > clock) ?? 900;
  activeMission = {
    kind,
    points,
    joined: false,
    value: 0,
    waves: 0,
    length: kind === 'escort' ? dist(points[0], points[1]) : 0,
    until: Math.min(clock + 72, end - 6),
  };
  if (kind === 'escort') preload(613);
  missionDue = clock + 120 + 50 * runRandom();
  say(
    { collect: 'Recolha os 3 fragmentos', defense: 'Proteja o ninho', escort: 'Acompanhe Cubchoo' }[kind] +
      ' · opcional',
    2,
  );
  return true;
}
function closeMission(m, done) {
  for (const mark of m.points) clearEventPin(mark);
  activeMission = null;
  if (!done) {
    if (m.joined && !boss) say('Missão encerrada', 1.1);
    return;
  }
  journalMission(m.kind);
  const title = { collect: 'Três fragmentos', defense: 'Ninho protegido', escort: 'Cubchoo em segurança' }[m.kind];
  say(title + ' · Missão concluída!', 1.6);
  p.inv = Math.max(p.inv || 0, 1.2);
  burst(p.x, p.y, 6, 63, 24);
  grantPrize(title + ' · Escolha uma recompensa');
}
function tickCollect(m) {
  const index = m.points.findIndex((o) => dist(p, o) <= 21);
  if (index < 0) return;
  m.joined = true;
  const [found] = m.points.splice(index, 1);
  clearEventPin(found);
  burst(found.x, found.y, 3, 31, 14);
  m.value = (3 - m.points.length) / 3;
  if (!m.points.length) closeMission(m, true);
}
function tickNest(m, dt) {
  const nest = m.points[0];
  if (dist(nest, p) > 44) {
    m.value = Math.max(0, m.value - dt / 18);
    return;
  }
  m.joined = true;
  if (m.waves < 2 && m.value >= m.waves * 0.5) {
    m.waves++;
    eventAmbush(nest, 5, 190);
  }
  m.value += dt / 9;
  if (m.value >= 1 - 1e-8) closeMission(m, true);
}
function tickEscort(m, dt) {
  const [cub, end] = m.points;
  const distance = dist(cub, p);
  if (distance <= 42) m.joined = true;
  cub.moving = m.joined && distance <= 110;
  if (!cub.moving) return;
  const remaining = dist(cub, end);
  const step = Math.min(remaining, 58 * dt);
  cub.x += Math.cos(cub.angle) * step;
  cub.y += Math.sin(cub.angle) * step;
  cub.walk += dt;
  m.value = 1 - dist(cub, end) / m.length;
  if (dist(cub, end) <= 20) closeMission(m, true);
}
function tickMissions(dt) {
  if (!activeMission && clock >= missionDue && missionWindow(clock) && !defense && !transit) {
    if (missionIndex < 0) missionIndex = Math.floor(runRandom() * missionKinds.length);
    if (startMission(missionKinds[missionIndex])) missionIndex = (missionIndex + 1) % missionKinds.length;
    else missionDue = clock + 6;
  }
  const m = activeMission;
  if (!m) return;
  if (clock >= m.until || dist(missionGoal(m), p) > 1100) {
    closeMission(m, false);
    return;
  }
  if (transit || p.dash) return;
  if (m.kind === 'collect') tickCollect(m);
  else if (m.kind === 'defense') tickNest(m, dt);
  else tickEscort(m, dt);
}
function nestArt(g, x, y) {
  pixoval(g, x, y, 19, 7, '#512e2e');
  pixoval(g, x, y - 2, 19, 7, '#a26a3e');
  pixoval(g, x, y - 3, 14, 5, '#462f3c');
  pixoval(g, x, y - 13, 10, 12, '#333051');
  pixoval(g, x, y - 13, 8, 10, '#fff5d8');
  pixoval(g, x - 3, y - 11, 4, 4, '#58ba64');
  pixoval(g, x + 3, y - 19, 3, 3, '#63c88d');
  rect(g, x + 4, y - 10, 3, 4, '#42a66c');
  for (let i = -2; i <= 2; i++) {
    rect(g, x + i * 6 - 4, y - 4 + Math.abs(i), 9, 3, '#683936');
    rect(g, x + i * 6 - 3, y - 4 + Math.abs(i), 6, 2, '#e7ae5f');
  }
}
function shelterArt(g, x, y) {
  oval(g, x, y + 3, 26, 6, '#17183248');
  rect(g, x - 17, y - 17, 34, 20, '#332d48');
  rect(g, x - 15, y - 14, 30, 15, '#b6683c');
  rect(g, x - 7, y - 12, 14, 14, '#392c43');
  rect(g, x - 5, y - 10, 10, 11, '#ffcf63');
  for (let i = 0; i < 9; i++) {
    const w = 5 + i * 2;
    rect(g, x - w - 1, y - 31 + i * 2, 2 * w + 2, 5, '#223655');
    rect(g, x - w, y - 31 + i * 2, 2 * w, 3, i < 4 ? '#88e4ef' : '#3791c4');
  }
  stamp(g, 'heart', 4, x, y - 22, 13);
}
function paintMission(g) {
  const m = activeMission;
  if (!m) return;
  if (m.kind === 'escort') {
    const [cub, end] = m.points;
    const remaining = dist(cub, end);
    for (let i = 18 + ((clock * 14) % 17); i < remaining - 22; i += 17) {
      const o = pointAlong(cub, cub.angle, i);
      disk(g, o.x, o.y, 3, '#30223a99');
      disk(g, o.x, o.y, 2, '#ffeda9');
    }
    shelterArt(g, end.x, end.y);
  }
  for (const o of m.points) {
    if (o.kind === 'finish' || !inFieldView(o, 70)) continue;
    const { x, y } = o;
    let hint = '',
      height = 42;
    if (o.kind === 'defense') {
      eventRing(g, o, 44, 6, m.value);
      nestArt(g, x, y);
      hint = 'Defenda o ninho';
    } else if (o.kind === 'collect') {
      eventRing(g, o, 19, 3);
      glow(g, x, y - 6, 25, 3, 0.82);
      stamp(g, 'gem', 3, x, y - 9 + 2 * Math.sin(clock * 4), 26);
      hint = 'Fragmento';
    } else {
      eventRing(g, o, m.joined ? 20 : 42, 2);
      oval(g, x, y + 5, 15, 4, '#19234645');
      draw(g, 613, x, y - 9, 29, o);
      hint = m.joined ? (o.moving ? 'Cubchoo' : 'Volte para perto') : 'Aproxime-se';
    }
    if (dist(o, p) < 137) label(g, hint, x, y - height, '#fff5af', 16, 2);
    else {
      const y1 = y - height + Math.sin(clock * 4) * 2;
      disk(g, x, y1, 9, '#212342');
      disk(g, x, y1, 7, '#ffd157');
      label(g, '!', x, y1, '#40273f', 17, 0);
    }
  }
}
function eventHud(g) {
  const m = activeMission;
  if (!m || defense) return;
  const small = W < 545;
  const x = W / 2 + (W < 680 ? 29 : 0),
    y = H - (small ? 109 : 33);
  let target = missionGoal(m),
    d = dist(p, target);
  let link = m.joined && m.kind === 'escort' && d <= 110;
  if (link) target = m.points[1];
  let caption;
  if (m.kind === 'collect') caption = 'Fragmentos ' + (3 - m.points.length) + '/3';
  else if (m.kind === 'defense')
    caption = d > 44 ? 'Proteja o ninho' : 'Defenda · ' + Math.ceil((1 - m.value) * 9) + ' s';
  else caption = link ? 'Ao abrigo' : m.joined ? 'Volte a Cubchoo' : 'Escolte Cubchoo';
  const color = m.until - clock < 10 ? '#ff9c82' : '#ffde74';
  hudBox(g, x - 111, y - 17, 222, 34, 5);
  arrowOnMap(g, x - 98, y - 3, angle(p, target), 1.2, color);
  label(g, caption, x - 85, y - 4, '#fffaf1', 15, 1, 'left');
  label(g, Math.round(dist(p, target) / 10) + ' m', x + 49, y - 4, '#95ecff', 14, 1, 'right');
  label(g, Math.ceil(m.until - clock) + ' s', x + 102, y - 4, color, 15, 1, 'right');
  rect(g, x - 102, y + 8, 204, 4, '#10152e');
  if (m.value > 0) rect(g, x - 102, y + 8, 204 * clamp(m.value, 0, 1), 4, color);
}
