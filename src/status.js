// Marcas acumulam até três vezes. A fraqueza só mantém a maior redução.
function setModifier(foe, s) {
  const old = foe[s.status];
  const active = old?.until > clock;
  if (s.status === 'weaken' && active && old.power > s.power) return;
  foe[s.status] = {
    until: Math.max(active ? old.until : 0, clock + s.time),
    power: Math.max(active ? old.power : 0, s.power),
    stacks: s.status === 'mark' && active ? Math.min(3, old.stacks + 1) : 1,
  };
}
function incomingFactor(e) {
  return e?.mark?.until > clock ? 1 + e.mark.power * e.mark.stacks : 1;
}
function outgoingFactor(e) {
  return e.weaken?.until > clock ? 1 - e.weaken.power : 1;
}
function heldStill(e) {
  return e.frozen > clock || e.heldUntil > clock || e.stunUntil > clock || e.sleepUntil > clock;
}
function immobilize(e, duration) {
  if (!e.big) e.heldUntil = Math.max(e.heldUntil || 0, clock + duration);
}
function freezeFoe(e, duration) {
  if (!e.big && e.hp > 0) e.frozen = Math.max(e.frozen || 0, clock + duration);
}
function slowFoe(e, length, power) {
  const until = clock + length * (e.big ? 0.5 : 1);
  const previous = e.slowUntil > clock ? e.slowPower : 0;
  e.slowPower = Math.max(previous, clamp(power, 0, 1));
  e.slowUntil = Math.max(e.slowUntil || 0, until);
  e.chill = Math.max(e.chill || 0, e.slowUntil);
}
function afflictionSpeed(e) {
  if (heldStill(e)) return 0;
  const pace = e.slowUntil > clock ? 1 - e.slowPower : e.chill > clock ? (e.big ? 0.8 : 0.48) : 1;
  return e.paralyzedUntil > clock ? pace * 0.75 : pace;
}
function paralyzeFoe(e, length) {
  const resistance = e.big ? 0.35 : 1;
  e.paralyzedUntil = Math.max(e.paralyzedUntil || 0, clock + length * resistance);
  e.stunUntil = Math.max(e.stunUntil || 0, clock + 0.45 * resistance);
}
function confuseFoe(e, length) {
  if (e.big) return;
  if (!(e.confusedUntil > clock)) e.wanderAngle = runRandom() * TAU;
  e.confusedUntil = Math.max(e.confusedUntil || 0, clock + length);
}
function wanderConfused(e, dt) {
  if (!(e.confusedUntil > clock)) return false;
  if (runRandom() < dt * 1.4) e.wanderAngle = runRandom() * TAU;
  e.angle = e.wanderAngle;
  e.moving = true;
  const step = foeSpeed(e) * dt;
  e.x += step * Math.cos(e.angle);
  e.y += step * Math.sin(e.angle);
  tickPose(e, dt);
  if (!(e.bumpAt > clock)) {
    for (const other of en) {
      if (other === e || other.hp <= 0 || dist(e, other) > e.r + other.r) continue;
      damage(other, 2 * bodyDamage(e), 3, false, false, null);
      e.bumpAt = clock + 0.5;
      break;
    }
  }
  return true;
}
function afflicted(e) {
  return (
    e.burning?.until > clock ||
    e.poison?.until > clock ||
    heldStill(e) ||
    e.chill > clock ||
    e.slowUntil > clock ||
    e.paralyzedUntil > clock ||
    e.confusedUntil > clock ||
    e.mark?.until > clock ||
    e.weaken?.until > clock ||
    e.bud?.until > clock
  );
}

// A reaplicação de um estado não adia o próximo pulso nem apaga o outro.
function addDot(e, kind, duration, power) {
  const key = kind === 1 ? 'burning' : 'poison';
  const old = e[key];
  if (old?.until > clock) {
    old.until = Math.max(old.until, clock + duration);
    old.power = Math.max(old.power, power);
    if (kind === 0) old.stacks = Math.min(5, old.stacks + 1);
  } else e[key] = { until: clock + duration, pulse: clock + 0.5, power, stacks: 1 };
}
function inflict(e, kind, guaranteed = false) {
  if (e.hp <= 0 || kind > 2 || mazeBlocks(e)) return;
  if (!guaranteed && runRandom() > [0.26, 0.33, 0.32][kind]) return;
  if (kind === 2) {
    e.chill = Math.max(e.chill || 0, clock + 0.82);
    if (!e.big) {
      const a = angle(p, e);
      e.x += Math.cos(a) * 8;
      e.y += Math.sin(a) * 8;
    }
    return;
  }
  if (kind === 1) addDot(e, 1, 2.5, 6 + Math.floor(p.lv * 0.36));
  else addDot(e, 0, 3.1, Math.max(4, Math.min(24, Math.round(e.max * 0.055))));
}
function tickDot(e, key, kind) {
  const effect = e[key];
  if (clock >= effect.until) {
    e[key] = null;
  } else if (clock >= effect.pulse) {
    effect.pulse += 0.5;
    // Um estado sem dano ainda pode enfraquecer, contar para combos ou receber outra aplicação.
    if (effect.power > 0)
      damage(e, effect.power * effect.stacks * (1 + 0.2 * (p.toxin || 0)), kind, false, false, null);
  }
}
function updateAilment(e, dt = 1 / 90) {
  if (e.paralyzedUntil > clock && !(e.stunUntil > clock) && runRandom() < 1.6 * dt) {
    e.stunUntil = clock + 0.2 * (e.big ? 0.35 : 1);
  }
  if (e.burning) tickDot(e, 'burning', 1);
  if (e.poison && e.hp > 0) tickDot(e, 'poison', 0);
}
function ailmentIcon(g, e, size) {
  if (e.mark?.until > clock) {
    const x = e.x - size * 0.33,
      y = e.y - size * 0.42;
    stamp(g, 'ring', 1, x, y, 13);
    for (let i = 0; i < e.mark.stacks; i++) disk(g, x + (i - (e.mark.stacks - 1) / 2) * 4, y, 1.7, '#ffe284');
  }
  if (e.weaken?.until > clock) {
    const x = e.x,
      y = e.y - size * 0.57;
    for (let i = 0; i < 4; i++) {
      rect(g, x - 5 + i, y + i, 3, 2, '#292453');
      rect(g, x + 3 - i, y + i, 3, 2, '#292453');
      rect(g, x - 5 + i, y + i - 1, 3, 1, '#b0f4ff');
      rect(g, x + 3 - i, y + i - 1, 3, 1, '#b0f4ff');
    }
  }
  if (!afflicted(e)) return;
  const x = e.x + size * 0.32;
  let y = e.y - size * 0.4 + Math.sin(clock * 6 + e.uid) * 1.7;
  if (e.burning?.until > clock) {
    stamp(g, 'flame', 1, x, y, 15);
    y -= 12;
  }
  if (e.poison?.until > clock) {
    stamp(g, 'orb', 3, x, y, 14);
    y -= 12;
  }
  if (e.confusedUntil > clock) {
    stamp(g, 'ring', 3, x, y, 14);
    y -= 12;
  }
  if (e.paralyzedUntil > clock) stamp(g, 'star', 6, x, y, 15);
  else if (heldStill(e)) stamp(g, 'star', e.frozen > clock ? 2 : 6, x, y, 15);
}
