function costFor(level) {
  const { start, early, middle, late } = xpCurve;
  return (
    start +
    early * Math.min(19, level - 1) +
    middle * clamp(level - 20, 0, 20) +
    late * Math.max(0, level - 40)
  );
}
function needXP() {
  return costFor(p.lv);
}
function pickupRadius() {
  return unitScale * (basePickup + (p.magnetBonus || 0) + 12 * (p.pull || 0));
}
function growthRate() {
  return 1 + (p.growth || 0) + 0.1 * (p.egg || 0);
}

// Lucky Egg converte o bônus de XP em força ao esgotar os aprimoramentos.
function extraMight() {
  if (!p.egg || !p.moves) return 0;
  const moves = Object.keys(p.moves),
    items = held();
  if (moves.length < 6 || items.length < 6) return 0;
  if (moves.some((k) => levelOf(k) < capFor(k) || readyFor(k))) return 0;
  if (items.some((k) => levelOf(k) < capFor(k)) || availableFusions().length) return 0;
  return p.egg * 0.05;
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
  // Um impulso curto separa os doces de XP, sem avançar o sorteio dos itens.
  // Mesmo a recompensa de uma elite ou de um chefe espera a aproximação do jogador.
  const drift = seed(o.uid ?? o.x, o.y) * 2 - 1;
  const vx = drift * 20 * unitScale;
  const vy = -(28 - Math.abs(drift) * 15) * unitScale;
  loot.push(clearTerrainDrop({ x: o.x, y: o.y, vx, vy, kind: 0, value, pull: false }));
}
function firstEvolution() {
  return partners.refKey() === 'gimmighoul' ? 12 : partners.level(starter, 1) ?? 12;
}
function formBonus() {
  return legendPaths.bonus(partners.stats(starter)[1][p.form], partners.refKey(), p.form);
}
function addFormStats() {
  const gain = formBonus();
  p.r = bodyRadius(aid(), true);
  p.types = partners.stats(starter)[0][p.form];
  p.max += gain.maxHp || 0;
  p.power += gain.might || 0;
  p.pace += gain.speed || 0;
  for (const name of ['growth', 'armor', 'area', 'duration', 'cooldown', 'projectileSpeed',
    'greed', 'statusDamage', 'statusChance', 'specialRecharge']) {
    p[name] = (p[name] || 0) + (gain[name] || 0);
  }
  p.magnetBonus = (p.magnetBonus || 0) + (gain.magnet || 0);
  p.recovery = (p.recovery || 0) + (gain.regen || 0);
  p.extraShots = (p.extraShots || 0) + (gain.amount || 0);
  legendPaths.stage();
  legendTraits.stage();
}

function advanceLevel() {
  if (p.dash) return false;
  const coins = partners.refKey() === 'gimmighoul' && !p.form;
  const antlers = p.talent?.key === 'stantler' && p.talent.kos >= 45 && !p.form;
  const earlyEvolution = !p.everstone && (antlers || (coins && p.expedition?.coins >= 999));
  if (!earlyEvolution && p.xp < needXP()) return false;
  if (!earlyEvolution) {
    p.xp -= needXP();
    p.lv++;
    sfx('select');
  }

  if (earlyEvolution || (!coins && !p.everstone && p.lv === partners.level(starter, p.form + 1))) {
    const previousMax = p.max;
    p.form++;
    addFormStats();
    // Ganhar PV máximos mantém os PV perdidos. Só a cura recebe o ajuste de dificuldade.
    p.hp += p.max - previousMax;
    heal(p.max / 2);
    p.banishes = (p.banishes || 0) + 1;
    p.id = aid();
    p.cast = null;
    burst(p.x, p.y, 6, 107, 42);
    evolution();
  } else if (!p.passive && !p.form && p.lv === firstEvolution() && ((p.everstone && partners.refKey()) || coins || !partners.maxForm())) {
    offerAbility();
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
    greed: 'de moedas',
    statusDamage: 'de dano de efeitos',
    statusChance: 'de chance de efeitos',
    specialRecharge: 's de recarga recuperada por nocaute',
  };
  return [
    'Cura de ' + Math.round(50 * rules().heal) + '% dos PV máximos',
    '+1 Esquecer',
    ...Object.entries(formBonus()).map(([key, value]) => {
      const pct = ['might', 'duration', 'area', 'projectileSpeed', 'cooldown', 'growth', 'greed', 'statusDamage', 'statusChance'].includes(key);
      return (
        (value > 0 ? '+' : '') +
        (pct ? Math.round(value * 100) + '%' : String(value).replace('.', ',')) +
        ' ' +
        names[key]
      );
    }),
  ].join(' · ');
}
