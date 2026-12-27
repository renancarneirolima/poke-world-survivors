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
      paint: paintJetFlame,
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
      burst(field.x, field.y, 1, field.r, 15, 'evolved');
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
function paintJetFlame(g, z) {
  evolvedFx.plume(g, z);
}
function paintFire(g) {
  for (const f of p.fires) evolvedFx.ground(g, f);
  if (p.jet) evolvedFx.stream(g, p.jet);
}
function paintWispShot(g, b) {
  evolvedFx.wispShot(g, b);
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
    shot.drawMachine = paintWispShot;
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
