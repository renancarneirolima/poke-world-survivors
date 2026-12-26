// O jato parte da posição de lançamento. O chão queima no ponto escolhido ao lançar,
// mesmo se o parceiro correr ou uma nova rajada começar antes da ignição.
function igniteJet(a, enemy, s = attackStats('basic', p.moves.basic, true)) {
  const range = s.speed * 0.62 * shotScale;
  const pending = p.jet?.pending ?? [];
  const start = clock + 0.3;
  const origin = { x: p.x, y: p.y - 6 };
  pending.push({
    ...offsetAt(p, a, range),
    r: 14 * shotScale * s.area,
    s,
    until: start + s.duration,
    hit: start,
  });
  p.jet = { a, origin, t: 0, duration: 0.64, reach: 0, width: 25 * s.area, s, range, pending };
  for (let i = 0; i < s.amount; i++) {
    const dir = a + (runRandom() - 0.5) * 0.28;
    const speed = shotScale * s.speed * (0.9 + runRandom() * 0.2) * (1 + (p.projectileSpeed || 0));
    earlyField('basic', 1, 'flame', origin, 8 * s.area, 0.75, (e, z) => moveImpact('basic', s, 1, e, z), {
      delay: 0.05 * i,
      motion: (z, t) => {
        Object.assign(z, offsetAt(origin, dir, t * speed));
        z.r = (8 + 20 * t) * s.area;
        z.angle = dir + Math.PI / 2;
      },
    });
  }
}
function updateFire(dt) {
  const jet = p.jet;
  if (jet) {
    jet.t += dt;
    jet.reach = jet.range * Math.min(1, jet.t / 0.62);
    while (jet.pending.length && clock >= jet.pending[0].hit) {
      const field = jet.pending.shift();
      p.fires.push(field);
      burst(field.x, field.y, 1, field.r, 15);
    }
    if (jet.t >= jet.duration) p.jet = null;
  }
  p.fires = p.fires.filter((f) => clock < f.until);
  for (const f of p.fires)
    if (clock >= f.hit) {
      f.hit = clock + (f.blast ? 0.24 : 0.5);
      for (const e of en)
        if (e.hp > 0 && dist(e, f) < f.r + e.r) {
          if (f.blast) {
            damage(e, 18 + p.form * 3, 1);
            inflict(e, 1, true);
          } else moveImpact('basic', f.s, 1, e, f, 0.25, 1, 0);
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
  g.translate(Math.round(jet.origin.x), Math.round(jet.origin.y));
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
  if (bonfire) bonfireHits(w);
  const foe = nearest(w);
  if (!foe || dist(w, foe) > 160 * unitScale) return;
  w.cd = clock + (bonfire ? 0.45 : 0.6);
  const aim = angle(w, foe);
  for (let i = 0; i < s.amount; i++) {
    const heading = aim + (i - (s.amount - 1) / 2) * 0.22;
    const shot = attackShot(w, heading, bonfire ? 1 : 5, s, 4 * unitScale, 1, 'wisp');
    shot.pierce = 1;
    shot.len = 1.2;
  }
}
function bonfireHits(w) {
  const hits = (w.hits ??= new WeakMap());
  for (const e of en)
    if (e.hp > 0 && !(hits.get(e) > clock) && dist(w, e) < e.r + 30 * shotScale * w.s.area) {
      hits.set(e, clock + 0.5);
      moveImpact('wisp', w.s, 1, e, w, 0.35, 1, 0);
    }
}
