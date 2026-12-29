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
    power: (partners.finalForm() ? 60 : 34) * (1 + 0.04 * (p.lv - 1)),
  };
  p.moving = true;
  say(specialName(p.form), 0.7);
}
function stepMotion(dt) {
  if (transit) return;
  if (p.dash?.mega) megaSpecials.dashStep(p.dash, dt);
  else if (p.dash) {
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
      const radius = DASH_RADIUS * (partners.finalForm() ? 1.4 : 1);
      blast = { x: p.x, y: p.y, t: clock, radius };
      hitProps(p.x, p.y, radius);
      if (partners.finalForm())
        p.fires.push({ x: p.x, y: p.y, r: 73, until: clock + 2.1, hit: clock + 0.21, blast: true });
      burst(p.x, p.y, 1, radius, 43, 'evolved');
      burst(p.x, p.y, 6, 48, 17, 'evolved');
      for (let e of en)
        if (dist(p, e) < radius + e.r && !mazeBlocks(e)) {
          damage(e, z.power * 1.2, 1, false, true);
          if (partners.finalForm()) inflict(e, 1, true);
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
  evolvedFx.dash(g);
}
function extraAttacks(dt, target) {
  const m = p.moves;
  links = links.filter((v) => clock - v.t < 0.2);
  if (m.bolt && target && clock >= p.bolt) {
    const s = attackStats('bolt'),
      fork = p.evolved.bolt;
    sfx('discharge', 250);
    p.bolt = clock + s.cooldown;
    curses.cast();
    if (p.talent) familyKits.event('cast','bolt',s,target);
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
          links.push({ key: 'bolt', x: start.x, y: start.y, bx: end.x, by: end.y, t: clock });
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
    curses.cast();
    if (p.talent) familyKits.event('cast','wisp',s,target);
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
    const s = attackStats('ice'), aim = angle(p, target);
    p.ice = clock + s.cooldown;
    curses.cast();
    if (p.talent) familyKits.event('cast','ice',s,target);
    coldWave(m.ice, aim, 'ice', s);
    echoCast('ice', () => coldWave(m.ice, aim, 'ice', { ...s, damage: s.damage * .5 }));
  }
}
function paintExtras(g) {
  for (const w of wisps) evolvedFx.lantern(g, w);
  for (let link of links) {
    if (upgradeFx.link(g, link)) continue;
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
