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
  return e.frozen > clock || e.heldUntil > clock;
}
function immobilize(e, duration) {
  if (!e.big) e.heldUntil = Math.max(e.heldUntil || 0, clock + duration);
}
function freezeFoe(e, duration) {
  if (!e.big && e.hp > 0) e.frozen = Math.max(e.frozen || 0, clock + duration);
}
function afflicted(e) {
  return e.burning?.until > clock || e.poison?.until > clock || heldStill(e) || e.chill > clock;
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
  if (e.hp <= 0 || kind > 2) return;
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
    damage(e, effect.power * effect.stacks * (1 + 0.2 * (p.toxin || 0)), kind, false, false, null);
  }
}
function updateAilment(e) {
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
  if (!e.burning && !e.poison && !heldStill(e)) return;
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
  if (heldStill(e)) stamp(g, 'star', e.frozen > clock ? 2 : 6, x, y, 15);
}
