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
      return [eventMarker(kind, x, y, 'Ninho · defenda por ' + nestRules[difficulty].hold + ' s')];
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
    hp: 100,
    until: kind === 'defense' ? clock + nestRules[difficulty].reach : Math.min(clock + 72, end - 6),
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
  if (m.kind === 'defense') for (const e of en) if (e.nest === m.points[0]) e.nest = null;
  activeMission = null;
  if (!done) {
    if (m.joined && !boss) say(m.hp === 0 ? 'O ninho foi destruído' : 'Missão encerrada', 1.1);
    return;
  }
  journalMission(m.kind);
  if (m.kind === 'defense') camp.rollEgg('defense');
  const title = { collect: 'Três fragmentos', defense: 'Ninho protegido', escort: 'Cubchoo em segurança' }[
    m.kind
  ];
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
const nestRadius = 44 * unitScale;
const nestRules = [
  { reach: 50, hold: 25, bite: 5, interval: 3.5, count: 4, growth: 0.5, elites: 0, limit: 36 },
  { reach: 42, hold: 28, bite: 7.5, interval: 2.7, count: 5, growth: 0.7, elites: 2, limit: 50 },
  { reach: 40, hold: 30, bite: 9, interval: 2.4, count: 6, growth: 1, elites: 3, limit: 56 },
  { reach: 38, hold: 30, bite: 10, interval: 2.1, count: 7, growth: 1, elites: 4, limit: 60 },
];
function nestWave(m, cfg, alive) {
  const count = Math.min(wildCount(cfg.limit) - alive, wildCount(cfg.count + Math.floor((clock / 60) * cfg.growth)));
  const nest = m.points[0],
    start = wildRandom() * TAU;
  for (let i = 0; i < count; i++) {
    const pos = pointAlong(nest, start + (TAU * i) / count, 190 * unitScale);
    const foe = spawnWild(false, angle(p, pos), dist(p, pos), undefined, true);
    foe.nest = nest;
    foe.shot = foe.runner = foe.ranger = false;
    foe.flank = 0;
    if (i < cfg.elites) {
      foe.elite = true;
      foe.hp = foe.max = Math.round(foe.max * 1.6);
      foe.contact *= 1.25;
    }
    settleTerrain(foe);
  }
  m.waves++;
  m.nextRaid = clock + cfg.interval;
}
function tickNest(m, dt) {
  const nest = m.points[0],
    cfg = nestRules[difficulty];
  const inside = !p.dash && !transit && dist(nest, p) <= nestRadius;
  if (!m.joined) {
    if (!inside) return;
    m.joined = true;
    m.until = Infinity;
    m.nextRaid = clock;
    say('Proteja o ovo · ' + cfg.hold + ' s');
  }
  let biting = 0,
    alive = 0;
  for (const e of en) {
    if (e.hp <= 0 || e.big) continue;
    if (e.nest === nest) alive++;
    if (!heldStill(e) && dist(e, nest) <= e.r + 9 * unitScale) biting++;
  }
  if (clock >= m.nextRaid && alive < wildCount(cfg.limit)) nestWave(m, cfg, alive);
  m.hp = Math.max(0, m.hp - biting * cfg.bite * dt);
  if (!m.hp) return closeMission(m, false);
  if (inside) m.value += dt / cfg.hold;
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
  if (
    !activeMission &&
    !secretArea.reserved &&
    clock >= missionDue &&
    missionWindow(clock) &&
    !defense &&
    !transit
  ) {
    if (missionIndex < 0) missionIndex = Math.floor(runRandom() * missionKinds.length);
    if (startMission(missionKinds[missionIndex])) missionIndex = (missionIndex + 1) % missionKinds.length;
    else missionDue = clock + 6;
  }
  const m = activeMission;
  if (!m) return;
  if (clock >= m.until || (Number.isFinite(m.until) && dist(missionGoal(m), p) > 1100)) {
    closeMission(m, false);
    return;
  }
  if (m.kind === 'defense') return tickNest(m, dt);
  if (transit || p.dash) return;
  if (m.kind === 'collect') tickCollect(m);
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
      eventRing(g, o, nestRadius, 6, m.value);
      if (m.joined) {
        rect(g, x - 26, y - 34, 52, 6, '#201838');
        rect(g, x - 25, y - 33, m.hp / 2, 4, m.hp > 35 ? '#8eff91' : '#ff6858');
        height = 48;
      }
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
  if (!activeMission) return secretArea.hud(g);
  const m = activeMission;
  if (defense) return;
  const { x, y } = touchSkill?.objective || { x: W / 2 + (W < 680 ? 29 : 0), y: H - (W < 545 ? 109 : 33) };
  let target = missionGoal(m),
    d = dist(p, target);
  let link = m.joined && m.kind === 'escort' && d <= 110;
  if (link) target = m.points[1];
  let caption;
  if (m.kind === 'collect') caption = 'Fragmentos ' + (3 - m.points.length) + '/3';
  else if (m.kind === 'defense')
    caption =
      d > nestRadius
        ? 'Proteja o ninho'
        : 'Defenda · ' + Math.ceil((1 - m.value) * nestRules[difficulty].hold) + ' s';
  else caption = link ? 'Ao abrigo' : m.joined ? 'Volte a Cubchoo' : 'Escolte Cubchoo';
  const defending = m.kind === 'defense' && m.joined;
  const danger = defending ? m.hp < 35 : m.until - clock < 10;
  const color = danger ? '#ff9c82' : '#ffde74';
  hudBox(g, x - 111, y - 17, 222, 34, 5);
  arrowOnMap(g, x - 98, y - 3, angle(p, target), 1.2, color);
  label(g, caption, x - 85, y - 4, '#fffaf1', 15, 1, 'left');
  label(g, Math.round(dist(p, target) / 10) + ' m', x + 49, y - 4, '#95ecff', 14, 1, 'right');
  label(
    g,
    defending ? Math.ceil(m.hp) + ' PV' : Math.ceil(m.until - clock) + ' s',
    x + 102,
    y - 4,
    color,
    15,
    1,
    'right',
  );
  rect(g, x - 102, y + 8, 204, 4, '#10152e');
  if (m.value > 0) rect(g, x - 102, y + 8, 204 * clamp(m.value, 0, 1), 4, color);
}
