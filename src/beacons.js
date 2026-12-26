// Defesa opcional de um farol. Sair do círculo desfaz a carga aos poucos.
const beaconRadius = 103,
  beaconTime = 7;
let defense = null;
function chargeBeacon(dt) {
  if (boss) {
    defense = null;
    return;
  }
  const nearby = fieldPoints.find((o) => o.kind === -2 && !spent.has(o.key) && dist(o, p) <= beaconRadius);
  if (!nearby) {
    if (defense) {
      defense.t -= dt * 1.5;
      if (defense.t <= 0) defense = null;
    }
    return;
  }
  if (nearby.key !== defense?.site.key) defense = { site: nearby, t: 0, round: 0 };
  defense.t += dt;
  const challenge = defense;
  if (challenge.round < 2 && challenge.t >= [1, 3.7][challenge.round]) {
    const side = challenge.round++ === 0 ? 1 : -1;
    const count = wildCount(5), limit = wildCount(130);
    for (let j = 0; j < count && en.length < limit; j++) {
      const a = p.angle + side * 1.7 + (j - (count - 1) / 2) * 0.26;
      const e = spawnWild(false, a, entranceDistance(a) + 3);
      e.s = Math.max(e.s, 155 + 12 * difficulty);
      e.flank = 0;
      e.shot = false;
    }
  }
  if (challenge.t < beaconTime) return;
  spent.add(nearby.key);
  defense = null;
  magnet = 0;
  journalMission('beacon');
  p.rerolls++;
  p.inv = Math.max(p.inv, 1.2);
  grantPrize('Farol aceso · +1 troca de cartas');
  burst(nearby.x, nearby.y - 85, 6, 78, 20);
}
function beaconBase(g, actors) {
  for (const o of fieldPoints) {
    if (o.kind !== -2 || Math.abs(o.x - p.x) > W / 2 + 135 || Math.abs(o.y - p.y) > H / 2 + 156) continue;
    actors.push({ type: 'beacon', x: o.x, y: o.y, site: o });
    if (spent.has(o.key) || boss || dist(p, o) > 257) continue;
    const fraction = defense?.site.key === o.key ? defense.t / beaconTime : 0;
    disk(g, o.x, o.y, beaconRadius, '#ffd84f19');
    g.save();
    g.strokeStyle = '#37304ba6';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(o.x, o.y, beaconRadius, 0, TAU);
    g.stroke();
    g.strokeStyle = '#fff4a8';
    g.lineWidth = 2;
    g.setLineDash([6, 5]);
    g.lineDashOffset = -clock * 9;
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(o.x, o.y, beaconRadius, -Math.PI / 2, TAU * fraction - Math.PI / 2);
    g.strokeStyle = '#ffc338';
    g.lineWidth = 4;
    g.stroke();
    g.restore();
  }
}
const lightTowers = new Map();
function towerImage(lit) {
  if (lightTowers.has(lit)) return lightTowers.get(lit);
  const can = cv(96, 140),
    g = can.getContext('2d');
  g.translate(48, 126);
  const b = (x, y, w, h, c) => rect(g, x, y, w, h, c);
  const dark = '#22233d';
  for (let n = 0; n < 8; n++) {
    const r = 14 + n,
      y = -80 + n * 10,
      red = (n >> 1) % 2;
    b(-r, y, 2 * r, 11, dark);
    b(-r + 2, y, 2 * r - 4, 10, red ? '#b82d45' : '#8599b9');
    b(-r + 3, y, 2 * r - 11, 10, red ? '#e84c43' : '#c6d7e6');
    b(-r + 6, y, 7, 10, red ? '#fe865e' : '#fff7de');
  }
  for (let y of [-68, -44]) {
    b(-3, y, 8, 11, dark);
    b(-1, y + 2, 4, 6, lit ? '#fff198' : '#50889e');
  }
  b(-7, -19, 14, 19, dark);
  b(-5, -16, 10, 15, '#8c4a3b');
  b(-3, -14, 6, 6, '#e7aa56');
  b(-24, -2, 48, 8, dark);
  b(-21, 0, 42, 4, '#7a8198');
  b(-21, -83, 42, 7, dark);
  b(-18, -81, 36, 3, '#495476');
  b(-14, -104, 28, 21, dark);
  b(-12, -101, 24, 16, lit ? '#ffbd4a' : '#467e9a');
  b(-9, -99, 15, 11, lit ? '#fff8ba' : '#85e2ef');
  for (let x of [-6, 6]) b(x, -102, 2, 19, dark);
  for (let i = 0; i < 9; i++) {
    b(-2 - i * 2, -119 + i * 2, 4 + i * 4, 3, dark);
    b(-i * 2, -117 + i * 2, i * 4, 2, i % 3 ? '#ec4c36' : '#bd3341');
  }
  b(-2, -125, 4, 8, dark);
  b(-3, -124, 6, 4, '#ffda63');
  lightTowers.set(lit, can);
  return can;
}
function paintBeacon(g, o) {
  const { x, y } = o,
    lit = spent.has(o.key);
  const behind = (a) => Math.abs(a.x - x) < 35 && a.y < y && a.y > y - 132;
  g.save();
  oval(g, x, y + 3, 35, 9, '#121d4c5a');
  g.globalAlpha = behind(p) ? 0.29 : en.some(behind) || traps.some((z) => z.fromBoss && behind(z)) ? 0.49 : 1;
  g.drawImage(towerImage(lit), x - 48, y - 126);
  g.restore();
  glow(g, x, y - 92, lit ? 52 : 22, lit ? 6 : 2, 0.72);
  if (lit) {
    g.save();
    g.translate(x, y - 92);
    g.rotate(clock * 0.9);
    g.fillStyle = '#fff2a633';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(110, -17);
    g.lineTo(110, 17);
    g.fill();
    g.restore();
  } else if (!boss) {
    stamp(g, 'star', 6, x, y - 137 + Math.sin(clock * 4) * 2, 18);
    if (dist(o, p) < 222 && !defense) label(g, 'Fique no círculo · 7 s', x, y + 31, '#fff1b9', 16, 2);
  }
}
function defenseHud(g) {
  if (!defense) return;
  const fraction = defense.t / beaconTime,
    inside = dist(defense.site, p) <= beaconRadius;
  const { x, y } = touchSkill?.objective || { x: W / 2, y: H - (W < 545 ? 86 : 42) };
  hudBox(g, x - 98, y - 15, 196, 33);
  label(
    g,
    (inside ? 'Defenda o farol' : 'Volte ao círculo') + ' · ' + Math.ceil(beaconTime - defense.t) + ' s',
    x,
    y - 3,
    '#ffeb95',
    16,
    1,
  );
  rect(g, x - 88, y + 7, 176, 5, '#111632');
  rect(g, x - 88, y + 7, 176 * fraction, 5, inside ? '#ffc131' : '#ff664a');
}
