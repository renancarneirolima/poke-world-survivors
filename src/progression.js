// Custos calibrados para a densidade de cada dificuldade. A curva continua após o nível 40.
function costFor(level, modeIndex) {
  const early = [0, 23, 55, 56, 67, 69, 101, 128];
  const units = early[level] ?? 129 + 3 * (level - 8) + 2 * Math.max(0, level - 20) + 5 * Math.max(0, level - 40);
  return Math.round(units * [0.86, 1, 1.14][modeIndex]);
}
function needXP() {
  return costFor(p.lv, difficulty);
}
function dropCrystal(o) {
  let value = o.elite ? 7 : o.big ? 12 : 1;
  // Agrupar sobras distantes sem descartar experiência.
  if (loot.length >= 240) {
    let i = loot.findIndex((l) => l.kind === 0 && !l.pull);
    if (i >= 0) value += loot.splice(i, 1)[0].value || 1;
  }
  loot.push({ x: o.x, y: o.y, kind: 0, value, pull: !!(o.elite || o.big) });
}
function firstEvolution() {
  return ids[starter] === 4 ? 12 : 14;
}
function formBonus() {
  let type = starter % 3,
    step = p.form;
  return {
    hp: [22, 12, 24][type] + (step === 2 ? 6 : 0),
    power: [0.04, 0.09, 0.04][type],
    pace: [3, 6, 2][type],
  };
}
function advanceLevel() {
  if (p.dash || p.xp < needXP()) return false;
  p.xp -= needXP();
  p.lv++;
  p.hp = Math.min(p.max, p.hp + (difficulty === 0 ? 10 : 8));
  if ((p.form === 0 && p.lv === firstEvolution()) || (p.form === 1 && p.lv === 28)) {
    p.form++;
    const gain = formBonus();
    p.max += gain.hp;
    p.power += gain.power;
    p.pace += gain.pace;
    p.hp = p.max;
    p.id = aid();
    p.cast = null;
    p.inv = 2;
    burst(p.x, p.y, 6, 107, 42);
    evolution();
  } else draft(false);
  return true;
}
function formSummary() {
  const bonus = formBonus();
  return (
    'Vida restaurada · +' +
    bonus.hp +
    ' PV máximos · +' +
    Math.round(bonus.power * 100) +
    '% de dano · +' +
    bonus.pace +
    ' de velocidade.'
  );
}
