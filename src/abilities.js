let embers = [],
  links = [],
  wisps = [],
  blast = null;
function movementStrength() {
  return (playback ?? stick)?.strength ?? 1;
}
function heading() {
  if (playback) return playback.angle;
  if (stick?.strength === 0) return null;
  let x = stick ? stick.dx : +!!(keys.d || keys.arrowright) - !!(keys.a || keys.arrowleft);
  let y = stick ? stick.dy : +!!(keys.s || keys.arrowdown) - !!(keys.w || keys.arrowup);
  return Math.hypot(x, y) > 0.08 ? Math.atan2(y, x) : null;
}
function launchDash() {
  sfx('specialCharge');
  let a = heading() ?? p.angle;
  p.angle = a;
  p.ult = p.ultDuration = rechargeTime();
  p.inv = Math.max(p.inv, DASH_TIME + 0.25);
  p.dash = {
    x: p.x,
    y: p.y,
    a,
    t: 0,
    touched: new Set(),
    power: (p.form === 2 ? 60 : 34) * (1 + 0.04 * (p.lv - 1)),
  };
  p.moving = true;
  say(specialName(p.form), 0.7);
}
function stepMotion(dt) {
  if (transit) return;
  if (p.dash) {
    let z = p.dash;
    z.t += dt;
    const f = Math.min(1, z.t / DASH_TIME),
      d = DASH_LENGTH * (1 - (1 - f) ** 1.45);
    p.angle = z.a;
    const stopped = rushTo({ x: z.x + d * Math.cos(z.a), y: z.y + d * Math.sin(z.a) });
    embers.push({ x: p.x, y: p.y, angle: z.a, t: clock });
    for (const e of en)
      if (e.hp > 0 && !z.touched.has(e.uid) && dist(e, p) <= e.r + 18) {
        z.touched.add(e.uid);
        damage(e, z.power, 1, false, true);
      }
    if (stopped || f >= 1) {
      sfx('specialBlast');
      p.dash = null;
      settleTerrain(p);
      shake = 4;
      const radius = DASH_RADIUS * (p.form === 2 ? 1.4 : 1);
      blast = { x: p.x, y: p.y, t: clock, radius };
      hitProps(p.x, p.y, radius);
      if (p.form === 2)
        p.fires.push({ x: p.x, y: p.y, r: 73, until: clock + 2.1, hit: clock + 0.21, blast: true });
      burst(p.x, p.y, 1, radius, 43);
      burst(p.x, p.y, 6, 48, 17);
      for (let e of en)
        if (dist(p, e) < radius + e.r && !mazeBlocks(e)) {
          damage(e, z.power * 1.2, 1, false, true);
          if (p.form === 2) inflict(e, 1, true);
          if (e.hp > 0 && !e.big) {
            let a = angle(p, e);
            e.x += Math.cos(a) * 31;
            e.y += Math.sin(a) * 31;
          }
        }
      shots = shots.filter((b) => !b.bad || dist(p, b) > radius);
    }
  } else if (p.beamRootUntil > clock) {
    p.moving = false;
    p.glideX = p.glideY = 0;
  } else {
    const x = p.x,
      y = p.y;
    walkTerrain(heading(), dt, movementStrength() * specialSpeed());
    if (p.moves?.discharge && p.moving)
      p.dischargeWalk = Math.min(220 * unitScale, (p.dischargeWalk || 0) + Math.hypot(p.x - x, p.y - y));
    if (p.expedition && p.moving)
      p.expedition.distance += Math.min(Math.hypot(p.x - x, p.y - y), dt * 240 * unitScale);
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
    r = blast.radius * (1 - (1 - u) ** 4);
  glow(g, x, y, 128, 1, 1 - u);
  g.globalAlpha = 1 - u;
  disk(g, x, y, r, '#ff780035');
  for (let i = 0; i < 26; i++) {
    let a = (TAU * i) / 26,
      b = r * (0.86 + 0.12 * Math.sin(i * 7)),
      s = (25 + 18 * seed(i, 25)) * (1 - u * 0.65);
    stamp(
      g,
      'flame',
      1,
      x + b * Math.cos(a),
      y + b * Math.sin(a) - 18 * u,
      s,
      0.24 * Math.sin(i + clock * 19),
    );
  }
  g.globalAlpha = 1;
}
function extraAttacks(dt, target) {
  const m = p.moves;
  links = links.filter((v) => clock - v.t < 0.2);
  if (m.bolt && target && clock >= p.bolt) {
    const s = attackStats('bolt'),
      fork = p.evolved.bolt;
    sfx('discharge', 250);
    p.bolt = clock + s.cooldown;
    function discharge(power) {
      // A descarga evoluída pode se dividir em dois ramos por alvo.
      // Irmãos perdem a mesma fração de força e nunca dividem o destino.
      const queue = [{ start: p, depth: 0 }],
        used = new Set();
      for (const { start, depth } of queue) {
        if (used.size >= s.amount) break;
        const range = !depth ? 400 : (fork ? 160 : 180) * s.area;
        const cap = fork && depth ? 2 : 1;
        const candidates = earlyTargets(Infinity, range, start)
          .filter((e) => !used.has(e))
          .slice(0, cap);
        for (const end of candidates) {
          if (used.size >= s.amount) break;
          used.add(end);
          queue.push({ start: end, depth: depth + 1 });
          links.push({ x: start.x, y: start.y, bx: end.x, by: end.y, t: clock });
          sliceProps(start.x, start.y, end.x, end.y, 6);
          const d = power * 0.85 ** depth;
          if (hasPath('bolt', 'trail')) pathPatch('bolt', end, d, 6, 8, s);
          pathHit('bolt', end, d, 6, 8, false, start, s);
          attackStatus(end, s, d);
          burst(end.x, end.y, 6, 13, 5);
        }
      }
    }
    discharge(s.damage);
    echoCast('bolt', () => discharge(s.damage * 0.5));
  }
  if (m.wisp && clock >= p.wisp) {
    const s = attackStats('wisp');
    p.wisp = clock + s.cooldown;
    const place = (s) =>
      wisps.push({
        x: p.x,
        y: p.y,
        bonfire: !!p.evolved.wisp,
        until: clock + s.duration,
        cd: clock + 0.25,
        s,
      });
    place(s);
    echoCast('wisp', () => place({ ...s, damage: s.damage * 0.5 }));
  }
  wisps = wisps.filter((w) => w.until > clock);
  for (const w of wisps) {
    if (clock >= w.cd) fireWisp(w);
    else if (w.bonfire) bonfireHits(w);
  }
  if (m.ice && target && clock >= p.ice) {
    sfx('iceBeam', 250);
    p.ice = clock + attackStats('ice').cooldown;
    coldWave(m.ice, angle(p, target));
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
