const DASH_TIME = 0.23,
  DASH_LENGTH = 148,
  DASH_RADIUS = 93,
  DASH_CD = 8;
let embers = [],
  links = [],
  wisps = [],
  blast = null;
function heading() {
  let x = stick ? stick.dx : +!!(keys.d || keys.arrowright) - !!(keys.a || keys.arrowleft);
  let y = stick ? stick.dy : +!!(keys.s || keys.arrowdown) - !!(keys.w || keys.arrowup);
  return Math.hypot(x, y) > 0.08 ? Math.atan2(y, x) : null;
}
function launchDash() {
  let a = heading() ?? p.angle;
  p.angle = a;
  p.ult = DASH_CD;
  p.inv = Math.max(p.inv, DASH_TIME + 0.39);
  p.dash = { x: p.x, y: p.y, a, t: 0 };
  p.moving = true;
  say(specialName(p.form), 0.7);
}
function stepMotion(dt) {
  if (p.dash) {
    let z = p.dash;
    z.t += dt;
    const f = Math.min(1, z.t / DASH_TIME),
      d = DASH_LENGTH * (1 - (1 - f) ** 1.45);
    p.angle = z.a;
    p.x = z.x + d * Math.cos(z.a);
    p.y = z.y + d * Math.sin(z.a);
    embers.push({ x: p.x, y: p.y, angle: z.a, t: clock });
    if (f >= 1) {
      p.dash = null;
      shake = 4;
      blast = { x: p.x, y: p.y, t: clock };
      if (p.form === 2)
        p.fires.push({ x: p.x, y: p.y, r: 73, until: clock + 2.1, hit: clock + 0.21, blast: true });
      burst(p.x, p.y, 1, DASH_RADIUS, 43);
      burst(p.x, p.y, 6, 48, 17);
      for (let e of en)
        if (dist(p, e) < DASH_RADIUS + e.r) {
          damage(e, (108 + p.lv * 6) * (p.form === 2 ? 1.25 : 1), 1, true, true);
          if (p.form === 2) inflict(e, 1, true);
          if (e.hp > 0 && !e.big) {
            let a = angle(p, e);
            e.x += Math.cos(a) * 31;
            e.y += Math.sin(a) * 31;
          }
        }
      shots = shots.filter((b) => !b.bad || dist(p, b) > DASH_RADIUS);
    }
  } else {
    const a = heading();
    p.moving = a !== null;
    if (p.moving) {
      p.angle = a;
      let d = dt * (142 + p.pace + Math.min(56, p.speed * 13));
      p.x += Math.cos(a) * d;
      p.y += Math.sin(a) * d;
    }
  }
  embers = embers.filter((o) => clock - o.t < 0.32);
  if (blast && clock - blast.t > 0.54) blast = null;
}
function paintDash(g) {
  for (let i = 0; i < embers.length; i++) {
    let e = embers[i],
      f = 1 - (clock - e.t) / 0.32;
    g.globalAlpha = f;
    glow(g, e.x, e.y, 24, 1, 0.76);
    if (i % 2 === 0) stamp(g, 'flame', 1, e.x, e.y - 9 * (1 - f), 20 * f + 6, e.angle - Math.PI / 2);
    if (i % 5 === 0) {
      g.globalAlpha = f * 0.35;
      draw(g, p.id, e.x, e.y, 32 + p.form * 6, { moving: true, walk: e.t * 2, angle: e.angle });
    }
  }
  g.globalAlpha = 1;
  if (p.dash) glow(g, p.x, p.y, 38, 1, 0.79);
  if (!blast) return;
  const { x, y, t } = blast,
    u = (clock - t) / 0.54,
    r = DASH_RADIUS * (1 - (1 - u) ** 4);
  glow(g, x, y, 128, 1, 1 - u);
  g.globalAlpha = 1 - u;
  disk(g, x, y, r, '#ff780035');
  for (let i = 0; i < 26; i++) {
    let a = (TAU * i) / 26,
      b = r * (0.86 + 0.12 * Math.sin(i * 7)),
      s = (25 + 18 * seed(i, 25)) * (1 - u * 0.65);
    stamp(g, 'flame', 1, x + b * Math.cos(a), y + b * Math.sin(a) - 18 * u, s, 0.24 * Math.sin(i + clock * 19));
  }
  g.globalAlpha = 1;
}
function extraAttacks(dt, target) {
  const m = p.moves;
  links = links.filter((v) => clock - v.t < 0.2);
  if (m.bolt && target && clock >= p.bolt) {
    p.bolt = clock + (2.4 - m.bolt * 0.13) * paceOf('bolt');
    let start = p,
      end = target,
      hit = new Set();
    for (let i = 0; i < 2 + m.bolt + (hasPath('bolt', 'jump') ? 3 : 0) && end; i++) {
      links.push({ x: start.x, y: start.y, bx: end.x, by: end.y, t: clock });
      hit.add(end);
      damage(end, (17 + m.bolt * 7) * boostHit('bolt') * Math.pow(0.91, i), 6);
      burst(end.x, end.y, 6, 13, 5);
      start = end;
      end = null;
      if (p.evolved.bolt) explode(start.x, start.y, 39, 9 + 3 * m.bolt, 6);
      let best = (p.evolved.bolt ? 254 : 170) * (hasPath('bolt', 'reach') ? 1.45 : 1);
      for (let e of en) {
        let d = dist(start, e);
        if (!hit.has(e) && e.hp > 0 && d < best) {
          best = d;
          end = e;
        }
      }
    }
  }
  if (m.wisp && clock >= p.wisp) {
    p.wisp = clock + 2.55;
    wisps.push({
      x: p.x,
      y: p.y,
      bonfire: !!p.evolved.wisp,
      until: clock + 3.7 + 0.34 * m.wisp + (hasPath('wisp', 'stay') ? 2 : 0),
      cd: 0,
    });
  }
  wisps = wisps.filter((w) => w.until > clock);
  for (let w of wisps)
    if (clock >= w.cd) {
      if (w.bonfire) {
        bonfire(w, m.wisp);
        continue;
      }
      let e = nearest(w);
      if (e && dist(e, w) < (hasPath('wisp', 'reach') ? 413 : 285)) {
        w.cd = clock + 0.72 * paceOf('wisp');
        shoot(w, angle(w, e), 5, (12 + 7 * m.wisp) * boostHit('wisp'), 290, 6, 1);
      }
    }
  if (m.ice && target && clock >= p.ice) {
    p.ice = clock + (3.2 - 0.16 * m.ice) * paceOf('ice');
    coldWave(m.ice, clock, false);
    if (p.evolved.ice) p.blizzard = clock + 0.26;
  }
  if (p.blizzard && p.blizzard <= clock) {
    p.blizzard = 0;
    coldWave(m.ice, clock, true);
  }
}
function paintExtras(g) {
  for (let w of wisps) {
    if (w.bonfire) {
      glow(g, w.x, w.y, 59, 1, 0.77);
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10 + clock;
        stamp(g, 'flame', 1, w.x + 39 * Math.cos(a), w.y + 39 * Math.sin(a), 13);
      }
      stamp(g, 'flame', 1, w.x, w.y - 9, 36 + Math.sin(clock * 15) * 4);
      continue;
    }
    glow(g, w.x, w.y, 24, 5);
    stamp(g, 'flame', 5, w.x, w.y + 3 * Math.sin(clock * 8), 23);
  }
  for (let link of links) {
    let { x, y, bx, by, t } = link;
    g.globalAlpha = 1 - (clock - t) / 0.2;
    g.beginPath();
    g.moveTo(x, y);
    for (let i = 1; i < 13; i++)
      g.lineTo(
        x + ((bx - x) * i) / 13 + Math.sin(i * 11 + clock * 65) * 7,
        y + ((by - y) * i) / 13 + Math.sin(i * 4 + clock * 33) * 7,
      );
    g.lineTo(bx, by);
    for (let [w, c] of [
      [6, '#f98334'],
      [4, '#ffd822'],
      [2, 'white'],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}
