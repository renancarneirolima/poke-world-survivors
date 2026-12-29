// Cada par corresponde às alternativas da curva numérica nos níveis 4 e 7.
// A evolução substitui as duas escolhas. Só a maior drenagem acompanha o novo golpe.
const pathEffects = {
  statA: ['Atributos', 'Aprimora os atributos indicados abaixo.'],
  statB: ['Atributos', 'Aprimora os atributos indicados abaixo.'],
  sporePoison: ['Esporo tóxico', 'Envenena os alvos que adormecem.'],
  sporeSlow: ['Esporo pesado', 'A lentidão continua quando o alvo acorda.'],
  sporeMark: ['Pó dos sonhos', 'Marca os inimigos adormecidos para aumentar o dano recebido.'],
  guide: ['Mira guiada', 'O disparo faz curvas para perseguir os alvos próximos.'],
  trail: ['Rastro', 'Deixa no chão o elemento do golpe por 1,4 s. Cada pulso causa 30% do dano.'],
  split: ['Fragmentação', 'No primeiro impacto, lança dois fragmentos com 55% do dano.'],
  rear: ['Retaguarda', 'Dispara também na direção oposta.'],
  echo: ['Eco', 'Repete o golpe após 0,3 s com metade do dano.'],
  burst: ['Estouro', 'Os inimigos abatidos explodem e causam 60% do dano aos vizinhos.'],
  twin: ['Anel duplo', 'Um segundo anel gira em sentido contrário, 65% mais longe.'],
  cruel: ['Ponto fraco', 'Causa 35% mais dano contra alvos com efeitos negativos.'],
  drain: ['Drenagem', 'Recupera 20% do dano causado, até 10% dos PV máximos por segundo.'],
  arc: ['Faísca', 'O impacto salta até dois alvos próximos com metade do dano.'],
  execute: ['Finalização', 'Derrota selvagens comuns que ficarem com 12% dos PV ou menos.'],
  bounce: ['Ricochete', 'Pode desviar para até dois inimigos que ainda não acertou.'],
  boomerang: ['Bumerangue', 'O golpe volta e pode acertar o mesmo alvo no retorno.'],
  halo: ['Satélites', 'Os projéteis passam a orbitar você e podem acertar de novo após 0,45 s.'],
  vortex: ['Vórtice', 'Puxa os inimigos atingidos para o centro do golpe.'],
  hunter: ['Caça pesada', 'Causa 50% mais dano a elites e chefes.'],
  quickRest: ['Pouso rápido', 'O repouso começa na metade do tempo e cura 30% menos.'],
  deepRest: ['Repouso profundo', 'Cura 60% mais PV após uma espera 40% maior.'],
  windup: ['Punho veloz', 'Carrega o soco em cinco etapas em vez de oito.'],
};
const specializations = {
  ember: 'guide trail split rear',
  leaf: 'rear echo trail burst',
  gun: 'rear guide bounce boomerang',
  orbit: 'twin trail burst echo',
  whirl: 'cruel drain arc execute',
  trail: 'drain arc burst cruel',
  ball: 'trail arc burst echo',
  wisp: 'trail burst echo hunter',
  dragon: 'rear trail burst cruel',
  ice: 'halo rear split execute',
  bolt: 'burst echo trail arc',
  vine: 'trail arc burst drain',
  swift: 'bounce halo burst echo',
  sludge: 'vortex echo cruel burst',
  echoed: 'echo arc burst execute',
  gust: 'drain echo burst arc',
  mach: 'arc drain execute burst',
  cannon: 'split boomerang rear hunter',
  shackle: 'guide rear bounce cruel',
  shuriken: 'bounce trail split execute',
  crunch: 'arc echo burst trail',
  psyshock: 'halo split arc hunter',
  quake: 'echo arc burst execute',
  drum: 'cruel drain arc burst',
  voice: 'bounce halo split drain',
  song: 'guide halo burst trail',
  blade: 'twin execute burst drain',
  shell: 'arc drain burst cruel',
  quick: 'trail arc burst execute',
  hex: 'burst drain trail echo',
  spikes: 'arc trail burst cruel',
  rock: 'trail arc burst hunter',
  pins: 'bounce rear split execute',
  solar: 'arc trail burst hunter',
  brine: 'arc trail execute burst',
  electro: 'guide arc split boomerang',
  venom: 'split trail bounce burst',
  self: 'drain trail burst hunter',
  roost: 'quickRest trail burst deepRest',
  focus: 'arc hunter burst windup',
  gyro: 'drain vortex burst execute',
  sucker: 'drain arc execute burst',
  future: 'vortex arc burst hunter',
  stones: 'vortex arc burst hunter',
  turn: 'trail drain burst arc',
  tail: 'drain hunter burst execute',
  cold: 'cruel burst echo hunter',
  leech: 'trail arc burst echo',
  spin: 'arc drain burst execute',
  petals: 'twin trail burst vortex',
  eruption: 'trail echo burst hunter',
  thrash: 'arc drain burst hunter',
  kick: 'arc echo execute burst',
  mud: 'rear trail split boomerang',
  hammer: 'arc trail burst hunter',
  drill: 'guide rear split trail',
  tornado: 'guide halo burst trail',
  charge: 'trail arc burst drain',
  needles: 'arc drain burst echo',
  psybeam: 'rear cruel split halo',
  lariat: 'vortex drain twin execute',
  aria: 'trail arc burst echo',
  sniper: 'hunter split execute arc',
  flower: 'split trail burst execute',
  step: 'trail drain arc burst',
};
function movePaths(spec) {
  const choices = spec.split(' ').map((id) => [id, ...pathEffects[id]]);
  return [choices.slice(0, 2), choices.slice(2)];
}
const pathsByMove = Object.fromEntries(
  Object.entries(specializations).map(([key, spec]) => [key, movePaths(spec)]),
);
function moveVariant(key) {
  if (key === 'copyGun') return 'gun';
  return key === 'basic'
    ? ['leaf', 'ember', 'gun'][partners.element(key)]
    : key === 'orbit' && partners.element(key) === 2
      ? 'whirl'
      : key;
}
function forkChoices(key, rank) {
  return pathsByMove[moveVariant(key)]?.[rank === 4 ? 0 : 1];
}
function unlockAt(card) {
  if (card.evolve || !forkChoices(card.key, 4)) return 0;
  let rank = levelOf(card.key);
  return [4, 7].find((n) => rank < n && rank + card.gain >= n && forkChoices(card.key, n)?.length) || 0;
}
function hasPath(key, id, preview) {
  return (preview !== undefined && preview === id) || !!p.mods?.[key]?.includes(id);
}
function paceOf() {
  const gear = 0.08 * (p.speed || 0) + (p.buffs?.[9] > clock ? 0.15 : 0);
  const cd = 1 + (p.cooldown || 0) + passiveStat('cooldown') + legendBonus('cooldown') - gear;
  return cd >= 0.7 ? cd : 0.7 + 0.5 * (cd - 0.7);
}

function prettyStat(value) {
  return String(+value.toFixed(2)).replace('.', ',');
}
// Mantém o estado do parceiro intacto mesmo quando a escolha é cancelada.
function projectedStats(card, path) {
  const key = card.key;
  const rank = Math.min(capFor(key), levelOf(key) + card.gain);
  return attackStats(key, rank, card.evolve || !!p.evolved[key], path);
}
function statPreview(key, s, up) {
  const multiplier = hitMultiplier(moveType(key));
  const row = {
    'Dano/acerto': key === 'dex_spore' ? 0 : s.damage * multiplier,
    'Recarga (s)': s.cooldown,
    Quantidade: s.amount,
    'Área ×': s.area,
    'Duração (s)': s.duration,
    Perfuração: key === 'wisp' ? 1 : s.pierce,
    Velocidade: s.speed,
  };
  if (s.status) {
    row['Chance (%)'] = Math.min(1, s.chance) * 100;
    row['Estado (s)'] = key === 'dex_spore' ? s.duration : s.time;
    if (s.status === 'burn' || s.status === 'poison')
      row[s.status === 'burn' ? 'Queimadura/s' : 'Veneno/s'] =
        s.power > 0 ? 2 * Math.max(1, Math.round(s.damage * s.power * 0.5 * (1 + 0.2 * (p.toxin || 0)))) : 0;
  }
  return row;
}
function cardChange(card, path) {
  if (card.key === 'fusion') return fusionUpgradeText(card);
  const key = card.key;
  const before = statPreview(key, attackStats(key), p.evolved[key]);
  const after = statPreview(key, projectedStats(card, path), card.evolve || p.evolved[key]);
  return Object.keys(after)
    .filter(
      (k) =>
        Number.isFinite(after[k]) &&
        Number.isFinite(before[k]) &&
        prettyStat(before[k]) !== prettyStat(after[k]),
    )
    .map((k) => k + ' ' + prettyStat(before[k]) + ' → ' + prettyStat(after[k]))
    .join(' · ');
}
function activeStats() {
  const percent = (v) => prettyStat(v * 100) + '%';
  const lasting = [
    'Dano ' + percent(attackPower()),
    'Área ' + percent(areaScale()),
    'Duração ' + percent(durationScale()),
    'Velocidade ' + prettyStat(walkSpeed() / unitScale),
  ];
  const temp = Object.entries(p.buffs)
    .filter(([, until]) => until > clock)
    .map(([key, until]) => supplies[key][0] + ' ' + Math.ceil(until - clock) + ' s');
  for (const [key, buff] of Object.entries(p.legendBuffs || {})) {
    if (!p.moves[key] || buff.until <= clock) continue;
    temp.push(techniques[key].name + ' ' + Math.ceil(buff.until - clock) + ' s');
  }
  if (sky) temp.push(sky.name + ' ' + Math.ceil(sky.until - clock) + ' s');
  if (p.guardUntil > clock) temp.push('Guarda ' + Math.ceil(p.guardUntil - clock) + ' s');
  return (
    '<div class="stat-summary"><b>Atributos atuais</b> ' +
    lasting.join(' · ') +
    '<br><b>Temporários</b> ' +
    (temp.join(' · ') || 'Nenhum') +
    '</div>'
  );
}
function selectPath(i) {
  let card = offer.cards[i],
    rank = unlockAt(card);
  offer.branch = { i, rank, options: forkChoices(card.key, rank) };
  opts = offer.branch.options.map((o) => o[0]);
  let title = info(card.key).name + ' · Nv. ' + (levelOf(card.key) + card.gain);
  panel(
    title,
    '<p>Especialização do nível ' +
      rank +
      ' · Escolha seu caminho.</p><div class="picks">' +
      offer.branch.options
        .map(
          ([id, name, desc], index) =>
            '<button class="pick" onpointerenter="highlight(' +
            index +
            ')" onclick="take(' +
            index +
            ')"><span class="index">' +
            (index + 1) +
            '</span>' +
            slot(card.key) +
            '<span class="desc"><strong>' +
            plans.branch(card.key, rank, id) + name +
            '</strong>' +
            desc +
            '<small class="delta">' +
            cardChange(card, id) +
            '</small></span></button>',
        )
        .join('') +
      '</div><p><button onclick="backToCards()">Voltar às cartas</button></p><div class="help">1 ou 2 para escolher · Esc para voltar</div>',
    'offer',
  );
  highlight(0);
}
function backToCards() {
  recordAction('backToCards');
  delete offer.branch;
  renderOffer();
}
function steer(b, dt) {
  let t = b.target;
  if (!t || t.hp <= 0 || b.hit.has(t.uid)) return;
  const delta = angle(b, t) - b.angle;
  const maxTurn = dt * (b.turnRate || 5);
  b.angle += clamp(Math.atan2(Math.sin(delta), Math.cos(delta)), -maxTurn, maxTurn);
  let v = Math.hypot(b.vx, b.vy);
  b.vx = v * Math.cos(b.angle);
  b.vy = v * Math.sin(b.angle);
}
function splitOnHit(b, e) {
  b.split = false;
  for (let sign of [-1, 1]) {
    shoot(b, b.angle + sign * 0.6, b.k, b.d * 0.55, 248, 4, 1);
    const shard = shots.at(-1);
    shard.moveKey = b.moveKey;
    shard.hit.add(e.uid);
    shard.len = 0.55;
    shard.icon = b.icon;
    shard.impact = (target) => {
      damage(target, shard.d, shard.k, false, false, b.element ?? b.k);
      if (b.spec) attackStatus(target, b.spec, shard.d);
    };
  }
}

function moveDrain(key) {
  if (key === 'drainPunch') return 0.35 + (attackStats(key).statusChance || 0);
  if (key === 'fusion') return p.fusion?.drain || 0;
  const intrinsic = { dex_wish: 0.25, dex_aquaRing: 0.12 }[key] || (p.evolved?.[key] ? { drum: 0.35, roost: 0.5 }[key] || 0 : 0);
  return Math.max(intrinsic, p.inherited?.[key] || 0, hasPath(key, 'drain') ? 0.2 : 0);
}
// Cada golpe repõe separadamente até 10% dos PV máximos por segundo.
function healFromHit(key, amount, share) {
  if (!(share > 0 && amount > 0)) return;
  const cap = p.max * 0.1;
  const all = (p.siphons ??= {});
  const budget = (all[key] ??= { at: clock, left: cap });
  const available = Math.min(cap, budget.left + (clock - budget.at) * cap);
  const value = Math.min(available, amount * share);
  budget.at = clock;
  budget.left = available - value;
  if (value > 0) heal(value);
}

// Cada área ou projétil tem seu próprio limite de descargas, mesmo quando o golpe
// compartilha os atributos entre todas as partes da animação.
let activePathField = null;

// O dano secundário conserva o estado do golpe sem acionar outra especialização.
// A lista registra também os alvos atingidos no primeiro quadro.
function pathSplash(key, source, point, radius, span, power, k, tag, stats, push = 0) {
  const at = { x: point.x, y: point.y };
  const strike = foe => {
    damage(foe, power, k, false, false, tag);
    if (stats?.status) attackStatus(foe, stats, power);
    if (push) knockBack(foe, angle(at, foe), push);
  };
  const field = earlyField(key, k, null, at, radius, span, strike, { checked: true });
  field.hits.set(source, Infinity);
  hitProps(at.x, at.y, radius);
  for (const foe of en) {
    if (foe === source || foe.hp <= 0 || dist(at, foe) > radius + foe.r) continue;
    field.hits.set(foe, Infinity);
    strike(foe);
  }
}

function pathHit(key, e, d, k, tag = k, crit = false, center = p, cast = null) {
  if (!e || e.hp <= 0) return;
  if (p.talent) {
    if (mazeBlocks(e)) return;
    d = familyKits.event('hit',key,e,d) ?? d;
    if (d <= 0) return;
  }
  const mods = p.mods?.[key] || [];
  const share = moveDrain(key);
  if (!mods.length && !share) return damage(e, d, k, crit, false, tag);
  const base = d;
  const stats = cast?.spec || cast?.ballStats || cast;
  const tough = e.big || e.elite || e.alpha || e.legend;
  if (tough && mods.includes('hunter')) d *= 1.5;
  if (mods.includes('cruel') && afflicted(e)) d *= 1.35;
  const before = e.hp;
  damage(e, d, k, crit, false, tag);
  if (e.hp >= before) return;
  healFromHit(key, before - Math.max(0, e.hp), share);
  if (!tough && e.hp > 0 && e.hp <= e.max * 0.12 && mods.includes('execute'))
    damage(e, Math.ceil(e.hp), k, true, false, null);
  if (e.hp <= 0 && mods.includes('burst')) {
    const r = 26 * unitScale;
    effect('ring', e, k, r, 0.34);
    burst(e.x, e.y, k, r, 9);
    pathSplash(key, e, e, r, 0.05, base * 0.6, k, tag, stats, 60);
  }
  if (mods.includes('vortex') && e.hp > 0 && dist(e, center) > 2)
    knockBack(e, angle(e, center), Math.min(90, dist(e, center) / 0.22));
  if (!mods.includes('arc') || e.hp <= 0) return;
  const owner = activePathField?.key === key ? activePathField : center?.moveKey === key ? center : cast;
  if (owner?.arcs >= 3) return;
  if (owner) owner.arcs = (owner.arcs || 0) + 1;
  let origin = e;
  const chain = [];
  for (let i = 0; i < 2; i++) {
    let foe = null,
      reach = 72 * unitScale;
    for (const target of en) {
      if (target === origin || target === e || target.hp <= 0) continue;
      const range = dist(origin, target);
      if (range < reach || (range === reach && (!foe || target.uid < foe.uid))) {
        foe = target;
        reach = range;
      }
    }
    if (!foe) break;
    links.push({ x: origin.x, y: origin.y, bx: foe.x, by: foe.y, t: clock });
    chain.push(foe);
    origin = foe;
  }
  for (const foe of chain) pathSplash(key, e, foe, 3 * unitScale, 0.02, base * 0.5, k, tag, stats);
}
function pathPatch(key, o, d, k, tag, s) {
  const patches = (p.patches ??= []);
  for (let i = patches.length - 1; i >= 0; i--) {
    const prev = patches[i];
    if (prev.until - clock < 1.05) break;
    if (prev.key === key && dist(o, prev) < 14 * unitScale) return;
  }
  patches.push({ key, x: o.x, y: o.y, d: d * 0.3, k, tag, s, until: clock + 1.4, next: clock });
}
function tickPatches() {
  if (!p.patches?.length) return;
  const r = 9 * unitScale;
  p.patches = p.patches.filter((z) => {
    if (clock >= z.until || !p.moves[z.key]) return false;
    if (clock < z.next) return true;
    z.next += 0.5;
    for (const e of en) {
      if (e.hp <= 0 || dist(e, z) > e.r + r || e.patchUntil?.[z.key] > clock) continue;
      (e.patchUntil ??= {})[z.key] = clock + 0.49;
      damage(e, z.d, z.k, false, false, z.tag);
      if (z.s) attackStatus(e, z.s, z.d);
    }
    return true;
  });
}
function echoCast(key, fn) {
  // A segunda cabeça ocupa o mesmo eco da especialização.
  const twin = p.talent?.key === 'vanillite' && p.form === 2;
  if (twin || hasPath(key, 'echo'))
    later(
      twin ? 0.24 : 0.3,
      () => {
        if (p.moves[key]) fn();
      },
      key,
    );
}

// A aceleração fica presa ao lançamento. Desviar o parceiro não muda a trajetória de volta.
function boomerangShot(b, pull, gap, minLife = 0) {
  b.pull = { x: -pull * b.vx, y: -pull * b.vy, minLife };
  b.pierce = Infinity;
  b.repeat = gap;
  b.nextHits = new Map();
  return b;
}
// O tiro carrega a própria lista de alvos. Fragmentos não geram outras cópias.
function prepareShot(b, key, tag, s, index = 0, echo = false) {
  b.moveKey = key;
  if (!p.mods?.[key]?.length) return b;
  b.pathKey = key;
  b.element = tag;
  b.spec = s;
  if (hasPath(key, 'split')) b.split = true;
  if (hasPath(key, 'bounce')) b.bounces = 2;
  if (hasPath(key, 'guide')) b.seeking = true;
  if (hasPath(key, 'halo')) {
    b.halo = ((index + (echo ? 0.5 : 0)) * TAU) / (s.amount || 1);
    if (s.cooldown != null) b.len = s.cooldown + 0.02;
    b.pierce = Infinity;
    b.nextHits = new Map();
    b.seeking = false;
    positionHalo(b);
  } else if (!b.seeking && hasPath(key, 'boomerang')) {
    boomerangShot(b, 1.8, 0.5, 1.35);
  }
  return b;
}
function positionHalo(b) {
  const theta = b.halo + 3.6 * clock;
  const r = 38 * unitScale * b.spec.area;
  b.x = p.x + Math.cos(theta) * r;
  b.y = p.y + Math.sin(theta) * r;
  b.angle = theta + Math.PI / 2;
}
function advancePathShot(b, dt) {
  if (b.seeking && !b.returning) {
    if (!b.target || b.target.hp <= 0 || b.hit.has(b.target.uid)) {
      b.target = null;
      let range = 260 * unitScale;
      for (const e of en) {
        if (e.hp <= 0 || b.hit.has(e.uid)) continue;
        const d = dist(b, e);
        if (d < range) {
          range = d;
          b.target = e;
        }
      }
    }
  }
  if (b.halo !== undefined) {
    positionHalo(b);
    for (const [id, t] of b.nextHits)
      if (t <= b.age) {
        b.nextHits.delete(id);
        b.hit.delete(id);
      }
  }
  if (b.recall) {
    b.len = Math.max(1.35, b.len);
    if (b.returning) {
      if (dist(b, p) < Math.max(10, dt * 400)) b.len = 0;
      b.angle = angle(b, p);
      b.vx = Math.cos(b.angle) * 400;
      b.vy = Math.sin(b.angle) * 400;
    }
  }
  if (hasPath(b.pathKey, 'trail') && (!b.lastPatch || dist(b, b.lastPatch) >= 15 * unitScale)) {
    b.lastPatch = { x: b.x, y: b.y };
    pathPatch(b.pathKey, b, b.d, b.k, b.element, b.spec);
  }
}
function bounceShot(b) {
  if (!b.bounces || b.pierce > 1) return false;
  let target = null,
    radius = 130 * unitScale;
  for (const foe of en) {
    if (foe.hp <= 0 || b.hit.has(foe.uid)) continue;
    const d = dist(foe, b);
    if (d <= radius) {
      target = foe;
      radius = d;
    }
  }
  if (!target) return false;
  b.bounces--;
  b.angle = angle(b, target);
  const speed = Math.max(140 * unitScale, Math.hypot(b.vx, b.vy));
  b.vx = Math.cos(b.angle) * speed;
  b.vy = Math.sin(b.angle) * speed;
  b.len = Math.max(b.len, b.age + 1.2);
  b.target = target;
  return true;
}
