// O jato acompanha o parceiro. O chão queima no ponto escolhido ao lançar,
// mesmo se o parceiro correr ou uma nova rajada começar antes da ignição.
function igniteJet(a, enemy, s = attackStats('basic', p.moves.basic, true)) {
  const range = s.speed * 0.62 * shotScale;
  const pending = p.jet?.pending ?? [];
  const start = clock + 0.3;
  pending.push({
    x: p.x + Math.cos(a) * range,
    y: p.y + Math.sin(a) * range,
    r: 14 * shotScale * s.area,
    d: s.damage * 0.25,
    until: start + s.duration,
    hit: start,
  });
  p.jet = { a, enemy, t: 0, next: 0, duration: 0.64, reach: 0, s, range, pending };
}
function updateFire(dt) {
  const jet = p.jet;
  if (jet) {
    jet.t += dt;
    const s = jet.s;
    if (hasPath('basic', 'guide')) {
      if (!jet.enemy || jet.enemy.hp <= 0) jet.enemy = nearest(p);
      if (jet.enemy) {
        let delta = angle(p, jet.enemy) - jet.a;
        jet.a += clamp(Math.atan2(Math.sin(delta), Math.cos(delta)), -dt * 4.8, dt * 4.8);
      }
    }
    let dx = Math.cos(jet.a),
      dy = Math.sin(jet.a);
    jet.reach = jet.range * Math.min(1, jet.t / 0.14);
    jet.width = 25 * s.area;
    if (jet.t >= jet.next && (jet.count || 0) < s.amount) {
      jet.count = (jet.count || 0) + 1;
      jet.next += 0.05;
      if (hasPath('basic', 'trail'))
        pathPatch('basic', { x: p.x + dx * jet.reach, y: p.y + dy * jet.reach }, s.damage, 1, 1, s);
      for (let e of en) {
        if (e.hp <= 0) continue;
        const x = e.x - p.x,
          y = e.y - p.y,
          along = x * dx + y * dy,
          side = Math.abs(x * dy - y * dx);
        if (
          along < -e.r ||
          along > jet.reach + e.r ||
          side > e.r + 7 + (jet.width * Math.max(0, along)) / jet.reach
        )
          continue;
        damage(e, s.damage, 1);
        inflict(e, 1, true);
        if (hasPath('basic', 'split') && !jet.split) {
          jet.split = true;
          splitOnHit({ x: e.x, y: e.y, r: 0, angle: jet.a, k: 1, d: s.damage }, e);
        }
      }
    }
    while (jet.pending.length && clock >= jet.pending[0].hit) {
      const field = jet.pending.shift();
      p.fires.push(field);
      burst(field.x, field.y, 1, field.r, 15);
    }
    if (jet.t >= jet.duration) p.jet = null;
  }
  p.fires = p.fires.filter((f) => clock < f.until);
  for (let f of p.fires)
    if (clock >= f.hit) {
      f.hit = clock + (f.blast ? 0.24 : 0.5);
      for (let e of en)
        if (e.hp > 0 && dist(e, f) < f.r + e.r) {
          damage(e, f.blast ? 18 + p.form * 3 : f.d, 1);
          inflict(e, 1, true);
        }
    }
}
function paintFire(g) {
  for (let f of p.fires) {
    g.globalAlpha = clamp((f.until - clock) * 2, 0, 1);
    disk(g, f.x, f.y, f.r, '#fa531d44');
    glow(g, f.x, f.y, f.r * 1.5, 1, 0.65);
    for (let i = 0; i < 11; i++) {
      let a = i * 2.4,
        r = f.r * Math.sqrt(i / 14);
      stamp(g, 'flame', 1, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, 16 + 6 * Math.sin(i + clock * 17));
    }
  }
  g.globalAlpha = 1;
  let jet = p.jet;
  if (!jet || jet.reach < 12) return;
  g.save();
  g.translate(Math.round(p.x), Math.round(p.y - 3));
  g.rotate(jet.a);
  const flow = clock * 11;
  for (let x = 12; x < jet.reach; x += 4) {
    let f = x / jet.reach,
      r = 6 + jet.width * f;
    let y = Math.sin(flow + x * 0.052) * r * 0.13;
    r *= 0.84 + 0.15 * Math.sin(x * 0.16 - flow * 1.8);
    if (x % 16 === 0) glow(g, x, y, r * 2, 1, 0.6);
    for (let [s, c] of [
      [1, '#ef3217'],
      [0.75, '#ff7a13'],
      [0.5, '#ffd53e'],
      [0.22, '#fff8bb'],
    ])
      rect(g, x, y - r * s, 5, 2 * r * s, c);
  }
  for (let i = 0; i < 18; i++) {
    let f = (clock * 2.2 + i / 18) % 1,
      x = f * jet.reach;
    if (x < 16) continue;
    let y = (i % 2 ? 1 : -1) * (4 + f * jet.width) * (0.7 + 0.25 * Math.sin(i * 7 + flow));
    stamp(g, 'flame', 1, x, y, 9 + 13 * f, Math.PI / 2);
    rect(g, x - 4, y * 1.62, 3, 3, '#ffab2e');
  }
  g.restore();
}
// O limite vale por projétil. A fogueira causa dano em área separadamente.
function fireWisp(w) {
  const { s, bonfire } = w;
  const reach = 160 * unitScale;
  const foe = nearest(w);
  if (!foe || dist(w, foe) > reach) return;
  w.cd = clock + (bonfire ? 0.45 : 0.6);
  const aim = angle(w, foe);
  for (let i = 0; i < s.amount; i++) {
    const heading = aim + (i - (s.amount - 1) / 2) * 0.22;
    const shot = attackShot(w, heading, bonfire ? 1 : 5, s, 4 * unitScale, 1, 'wisp');
    shot.len = 1.2;
  }
  if (!bonfire) return;
  for (const enemy of en)
    if (enemy.hp > 0 && dist(w, enemy) < enemy.r + 30 * shotScale * s.area) {
      pathHit('wisp', enemy, s.damage * 0.35, 1);
      inflict(enemy, 1, true);
    }
}
