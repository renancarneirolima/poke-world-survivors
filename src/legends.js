// Cada lendário atravessa duas mudanças de fase. Um impacto grande pode
// adiantar a transição, mas o restante do combo não atravessa a pausa.
const legends = {
  144: { gates: [66, 33], hue: 2, moves: ['Ice Beam', 'Sheer Cold', 'Snowscape'] },
  145: { gates: [66, 33], hue: 6, moves: ['Thunder', 'Zap Cannon', 'Electric Terrain'] },
  146: { gates: [66, 33], hue: 1, moves: ['Fire Blast', 'Heat Wave', 'Overheat'] },
  150: { gates: [70, 40], hue: 3, moves: ['Psywave', 'Telekinesis', 'Psystrike'] },
  493: { gates: [60, 30], hue: 6, moves: ['Judgment', 'Hyper Beam', 'Judgment'] },
};

function clearBossAttacks() {
  traps = traps.filter((z) => !z.fromBoss);
  // Um tiro do jogador pode iniciar a transição dentro do laço de projéteis.
  for (const b of shots) if (b.bossShot) b.len = 0;
}

function openLegendPhase(e, stage) {
  const spec = legends[e.id];
  const pause = !stage ? 0 : e.id === 150 && stage === 2 ? 1.5 : 1.2;
  const opens = clock + pause;
  e.legend = {
    ...spec,
    stage,
    opens,
    nextSpecial: stage ? opens + 1.5 : Infinity,
    nextJump: opens + 3.3,
    nextTrail: opens,
    zones: [],
    queue: [],
  };
  if (stage === 0) return;
  clearBossAttacks();
  e.cd = 0.85;
  e.moving = false;
  e.cast = e.push = e.dash = e.leap = e.brace = null;
  e.lift = 0;
  burst(e.x, e.y - e.r, spec.hue, 78, 36);
  warn(e.name + ' · Fase ' + (stage + 1), pause);
}

function legendDamage(e, amount) {
  const f = e.legend;
  if (f.opens > clock) return 0;
  if (f.stage === 2 || (e.hp - amount) * 100 > e.max * f.gates[f.stage]) return amount;
  const floor = f.stage === 0 ? Math.ceil((e.max * f.gates[1]) / 100) + 1 : 1;
  openLegendPhase(e, f.stage + 1);
  return Math.min(amount, e.hp - floor);
}

function legendBar(g, e, w, y) {
  const f = e.legend;
  const left = W / 2 - w / 2;
  for (const t of f.gates) {
    const x = Math.round(left + (w * t) / 100);
    rect(g, x - 2, y - 1, 4, 7, '#161837');
    rect(g, x - 1, y - 1, 2, 7, '#ffe9ae');
  }
  if (clock < f.opens) {
    const time = e.id === 150 && f.stage === 2 ? 1.5 : 1.2;
    rect(g, left, y + 7, (w * (f.opens - clock)) / time, 2, '#8feffd');
  }
}

// A cadência de cada golpe é independente. O tempo do voo não consome
// a recarga de outro padrão e os ataques não se acumulam fora da tela.
const legendKits = {
  144: { ring: [12, 18, 144], marks: [3, 18, 26, 0], slam: [84, 20], jump: [56, 20, 7] },
  145: { marks: [4, 24, 30, 128], slam: [88, 24], jump: [52, 22, 6.5] },
  146: { ring: [8, 20, 120], marks: [3, 20, 26, 0], slam: [88, 22], jump: [60, 24, 6.5] },
  150: { ring: [16, 26, 160], marks: [5, 30, 36, 160], slam: [104, 30], jump: [60, 28, 6] },
  493: { ring: [24, 40, 160], marks: [7, 45, 32, 200], jump: [68, 40, 12] },
};

function legendStride(e, distance) {
  if (e.legend.lockUntil > clock) return 0;
  return e.id === 493 ? 1 : bossFootwork(e, distance);
}

function legendShot(e, a, power, speed, move, origin) {
  shoot(e, a, e.legend.hue, power, speed, 10, 1);
  const b = shots.at(-1);
  if (origin) { b.x = origin.x; b.y = origin.y; }
  b.source = hitSource(e, move);
  b.hostileIcon = e.id === 144 ? 'gem' : e.id === 146 ? 'flame' : e.id === 150 ? 'orb' : 'star';
}

function legendRing(e, a, count, power, speed, move = e.move) {
  for (let i = 0; i < count; i++) legendShot(e, a + i * TAU / count, power, speed, move);
}

function legendMark(e, point, radius, delay, power, move = e.move) {
  const z = bossStrike(point.x, point.y, radius, delay, e.legend.hue, hitSource(e, move), power * outgoingFactor(e));
  z.frost = e.id === 144;
  return z;
}

function legendMarks(e, count, power, radius, spread) {
  const lead = p.moving && e.id !== 493 ? 96 : 0;
  for (let i = 0; i < count; i++) {
    const a = e.cycle * 1.7 + (i * TAU) / count;
    const r = i ? spread * (i % 2 ? 0.6 : 1) : 0;
    const ahead = spread ? (i ? lead : 0) : i * (lead || 52) / 2;
    const heading = p.moving ? p.angle : e.angle;
    const point = {
      x: p.x + ahead * Math.cos(heading) + r * Math.cos(a),
      y: p.y + ahead * Math.sin(heading) + r * Math.sin(a),
    };
    legendMark(e, point, radius, e.id === 145 || e.id === 493 ? 1 : 1.1, power);
  }
}

function legendJump(e, radius, power, interval) {
  const teleport = e.legend.stage > 0 && (e.id === 150 || e.id === 493);
  const delay = teleport ? (e.id === 150 ? 0.9 : 1) : e.id === 145 || e.id === 150 ? 1.2 : 1.3;
  const lead = p.moving && !teleport ? 88 : 0;
  const dest = clearTerrainDrop({ x: p.x + lead * Math.cos(p.angle), y: p.y + lead * Math.sin(p.angle) });
  collideLandmark(dest);
  e.brace = legendMark(e, dest, teleport && e.id === 150 ? 64 : radius, delay, power,
    teleport ? 'Teletransporte' : 'Mergulho');
  e.leap = { x: e.x, y: e.y, teleport };
  e.legend.nextJump = clock + (teleport && e.id === 150 ? 8 : interval);
  e.cd = delay + 0.45;
}

function legendTurn(e, a) {
  const f = e.legend, kit = legendKits[e.id], d = dist(e, p);
  if (d > Math.hypot(W, H) * 0.6) {
    e.cd = 0.15;
    return;
  }
  const far = e.duel?.far || d > 200 || !kit.slam;
  const jump = e.id === 493 ? f.stage > 0 : (e.id === 150 && f.stage > 0) || d > 240;
  if (jump && clock >= f.nextJump) return legendJump(e, ...kit.jump);
  const ring = e.id === 145 ? f.stage && e.hp <= e.max / 2 && [12, 20, 180] : kit.ring;
  const ranged = e.id === 150 || e.id === 493;
  if (ring && (ranged || far) && !(f.nextRing > clock)) {
    attack(e, a, 1, () => legendRing(e, a, ...ring));
    f.nextRing = clock + (e.id === 146 || e.id === 493 ? 4.5 : e.id === 145 ? 4 : 3.2);
  } else if (!far && !(f.nextSlam > clock)) {
    const [radius, power] = kit.slam;
    e.brace = legendMark(e, e, radius, e.id === 145 ? 1.1 : 1.2, power);
    f.nextSlam = clock + 4;
  } else if (far && !(f.nextMarks > clock)) {
    const marks = e.id === 145 && f.stage ? [f.stage === 1 ? 3 : 4, 22, 30, 128] : kit.marks;
    attack(e, a, 1, () => legendMarks(e, ...marks));
    f.nextMarks = clock + (e.id === 145 ? 2.6 : e.id === 493 ? 3 : e.id === 150 ? 4.5 : 4);
  } else {
    e.cd = 0.12;
    return;
  }
  e.cd = 1.4;
}
