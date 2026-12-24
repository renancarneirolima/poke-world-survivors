// Marca e fraqueza afetam impactos futuros e podem coexistir com veneno.
// Reaplicar renova o prazo. Um efeito fraco não substitui outro mais forte.
function setModifier(foe, s) {
  const current = foe[s.status];
  if (current?.until > clock && current.power > s.power) return;
  foe[s.status] = { until: clock + s.time, power: s.power };
}
function incomingFactor(e) {
  return e?.mark?.until > clock ? 1 + e.mark.power : 1;
}
function outgoingFactor(e) {
  return e.weaken?.until > clock ? 1 - e.weaken.power : 1;
}
// Um efeito de dano por alvo. Reaplicá-lo prolonga o efeito sem adiar o próximo pulso.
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
  const old = e.ailment;
  e.ailment = {
    kind,
    until: clock + (kind === 1 ? 2.5 : 3.1),
    pulse: old?.pulse ?? clock + 0.48,
    power: kind === 1 ? 6 + Math.floor(p.lv * 0.36) : Math.max(4, Math.min(24, Math.round(e.max * 0.055))),
  };
}
function updateAilment(e) {
  let effect = e.ailment;
  if (!effect) return;
  if (clock >= effect.until) {
    e.ailment = null;
    return;
  }
  if (clock >= effect.pulse) {
    damage(e, effect.power * (1 + 0.2 * (p.toxin || 0)), effect.kind, false, false, null);
    effect.pulse += 0.5;
  }
}
function ailmentIcon(g, e, size) {
  if (e.mark?.until > clock) {
    const x = e.x - size * 0.33,
      y = e.y - size * 0.42;
    stamp(g, 'ring', 1, x, y, 13);
    disk(g, x, y, 2, '#ffe284');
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
  let a = e.ailment;
  const frozen = e.frozen > clock;
  if (!a && !frozen) return;
  let k = frozen ? 2 : a.kind === 1 ? 1 : 4;
  let x = e.x + size * 0.32,
    y = e.y - size * 0.4 + Math.sin(clock * 6 + e.uid) * 1.7;
  glow(g, x, y, 13, k, 0.69);
  stamp(g, frozen ? 'star' : k === 1 ? 'flame' : 'orb', k, x, y, 14);
}
