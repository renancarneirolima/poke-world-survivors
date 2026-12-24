// A primeira subida custa 5. O incremento muda depois dos níveis 20 e 40.
function costFor(level) {
  if (level > 40) return 476 + 25 * (level - 40);
  if (level > 20) return 176 + 15 * (level - 20);
  return 5 + 9 * (level - 1);
}
function needXP() {
  return costFor(p.lv);
}
function pickupRadius() {
  return unitScale * (30 + (p.magnetBonus || 0) + 12 * (p.pull || 0));
}
function growthRate() {
  return 1 + (p.growth || 0) + 0.1 * (p.egg || 0);
}

function dropCrystal(o) {
  let value = o.xp ?? (o.shiny ? 10 : o.elite ? 7 : o.big ? 12 : 1);
  if (!value) return;
  value *= lootShare(o);
  // Agrupar sobras distantes sem descartar experiência.
  if (loot.length >= 260) {
    let i = loot.findIndex((l) => l.kind === 0 && !l.pull);
    if (i >= 0) value += loot.splice(i, 1)[0].value || 1;
  }
  loot.push(clearTerrainDrop({ x: o.x, y: o.y, kind: 0, value, pull: !!(o.elite || o.big) }));
}
function firstEvolution() {
  return 12;
}
function formBonus() {
  return partnerStats[ids[starter]][1][p.form];
}
function addFormStats() {
  const gain = formBonus();
  p.r = bodyRadius(aid(), true);
  p.types = partnerStats[ids[starter]][0][p.form];
  p.max += gain.maxHp || 0;
  p.power += gain.might || 0;
  p.pace += gain.speed || 0;
  for (const name of ['growth', 'armor', 'area', 'duration', 'cooldown', 'projectileSpeed']) {
    p[name] = (p[name] || 0) + (gain[name] || 0);
  }
  p.magnetBonus = (p.magnetBonus || 0) + (gain.magnet || 0);
  p.recovery = (p.recovery || 0) + (gain.regen || 0);
  p.extraShots = (p.extraShots || 0) + (gain.amount || 0);
}

function advanceLevel() {
  if (p.dash || p.xp < needXP()) return false;
  p.xp -= needXP();
  p.lv++;

  if ((p.form === 0 && p.lv === firstEvolution()) || (p.form === 1 && p.lv === 28)) {
    p.form++;
    addFormStats();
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
  const names = {
    maxHp: 'PV máximos',
    speed: 'de velocidade',
    armor: 'de defesa',
    regen: 'PV/s',
    amount: 'projétil',
    might: 'de dano',
    duration: 'de duração',
    area: 'de área',
    projectileSpeed: 'de velocidade de tiro',
    cooldown: 'de recarga',
    growth: 'de XP',
    magnet: 'de alcance',
  };
  return [
    'Vida restaurada',
    ...Object.entries(formBonus()).map(([key, value]) => {
      const pct = ['might', 'duration', 'area', 'projectileSpeed', 'cooldown', 'growth'].includes(key);
      return (
        (value > 0 ? '+' : '') +
        (pct ? Math.round(value * 100) + '%' : String(value).replace('.', ',')) +
        ' ' +
        names[key]
      );
    }),
  ].join(' · ');
}
