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
