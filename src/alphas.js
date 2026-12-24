// Os Alfas têm relógio próprio. Não ocupam uma vaga do encontro principal.
const alphaRules = [
  { interval: 85, quiet: 45, max: 1, hp: 1, damage: 1.2, charge: 1 },
  { interval: 75, quiet: 30, max: 1, hp: 1, damage: 2, charge: 1.4 },
  { interval: 60, quiet: 0, max: 2, hp: 0.7, damage: 2, charge: 1.6 },
];
let nextAlpha = 240;
function alphaSpecies() {
  const available = currentRound().plain;
  const grade = Math.max(...available.map(([id]) => wildTier(id)));
  return weightedDraw(
    available.filter(([id]) => wildTier(id) === grade),
    1,
    wildRandom,
  )[0];
}
function scheduleAlpha() {
  if (clock < nextAlpha || (!endless && clock >= 870)) return;
  const rule = alphaRules[difficulty];
  if (boss && clock - boss.spawned < rule.quiet) return;
  let count = 0;
  for (const e of en) if (e.alpha && e.hp > 0 && ++count >= rule.max) return;
  const id = alphaSpecies();
  nextAlpha = clock + (rule.interval + 15 * wildRandom()) * (endless ? 0.6 : 1);
  if (id == null) return;
  const e = spawnWild(false, wildRandom() * TAU, Math.hypot(W, H) / 2 + 24 * unitScale, id, true);
  e.big = true;
  e.alpha = { wait: 2 + wildRandom() * 0.5, rest: 0 };
  e.r *= 2;
  const multiplier = 12 + 20 * clamp((clock - 240) / 360, 0, 1);
  e.max = e.hp = Math.round(e.max * multiplier * rule.hp);
  e.s *= 1.1;
  e.contact *= rule.damage;
  e.xp = 0;
  e.name = journalName(e.id) + ' Alfa';
  if (!boss) warn(e.name + ' · desvie da investida!', 2);
}
function alphaStep(e, dt) {
  const state = e.alpha;
  if (difficulty === 2 && !state.rage && e.hp < e.max * 0.5) {
    state.rage = true;
    e.s *= 1.2;
    burst(e.x, e.y, 1, 50, 15);
  }
  let distance = dist(e, p);
  const diagonal = Math.hypot(W, H);
  if (e.dash) {
    const z = e.dash;
    e.angle = z.a;
    e.moving = z.delay <= 0;
    if (!e.moving) z.delay -= dt;
    else {
      const sprint = clamp(e.s * 3, 110 * unitScale, 190 * unitScale) * (state.rage ? 1.2 : 1);
      const step = Math.min(z.remaining, sprint * dt);
      e.x += step * Math.cos(z.a);
      e.y += step * Math.sin(z.a);
      z.remaining -= step;
      if (!z.hit && dist(e, p) < e.r + p.r) {
        z.hit = true;
        damage(p, bodyDamage(e) * alphaRules[difficulty].charge, 4, false, false, hitSource(e, 'Investida'));
      }
      if (z.remaining <= 0.001) {
        e.dash = null;
        state.rest = 0.6;
        state.wait = (4 + wildRandom()) * (state.rage ? 0.6 : 1);
        if (difficulty === 2)
          danger(e.x, e.y, 44 * unitScale, 0.3, 4, hitSource(e, 'Impacto'), bodyDamage(e) * 1.2);
      }
    }
  } else if (state.rest > 0) {
    e.moving = false;
    state.rest -= dt;
  } else {
    if (distance > 1.2 * diagonal) {
      const factor = (diagonal / 2 + 24 * unitScale) / distance;
      e.x = p.x + (e.x - p.x) * factor;
      e.y = p.y + (e.y - p.y) * factor;
      distance = dist(e, p);
    }
    state.wait -= dt;
    e.angle = angle(e, p);
    if (state.wait <= 0 && distance < 200 * unitScale && inFieldView(e, -8 * unitScale)) {
      const length = distance + 70 * unitScale;
      e.dash = { a: e.angle, delay: 0.6, length, remaining: length };
      e.moving = false;
    } else {
      const move = Math.min(Math.max(0, distance - e.r - p.r), foeSpeed(e) * dt);
      e.moving = move > 0;
      e.x += move * Math.cos(e.angle);
      e.y += move * Math.sin(e.angle);
      if (distance <= e.r + p.r + 0.01) {
        damage(p, bodyDamage(e), 4, false, false, hitSource(e, 'Contato'));
      }
    }
  }
  tickPose(e, dt);
}
function alphaPrize(e) {
  nextAlpha = Math.max(nextAlpha, clock + 25);
  const value = Math.ceil(needXP() / 6);
  for (let i = 0; i < 6; i++)
    dropCrystal({
      x: e.x + (lootRandom() - 0.5) * 28 * unitScale,
      y: e.y + (lootRandom() - 0.5) * 16 * unitScale,
      big: true,
      xp: value,
    });
  dropSupply(e.x, e.y, 18);
  scatterCoins(e, [50, 50, 50, 50, 50]);
}
function alphaBar(g, e, y) {
  rect(g, e.x - 24, y, 48, 7, '#20182e');
  rect(g, e.x - 23, y + 1, 46 * clamp(e.hp / e.max, 0, 1), 5, e.alpha.rage ? '#ff9829' : '#ff3347');
  label(g, 'ALFA', e.x, y - 8, '#ffb18a', 14, 2);
}
