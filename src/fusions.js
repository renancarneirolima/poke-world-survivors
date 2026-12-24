// A chave fusion ocupa um dos seis espaços e não entra no sorteio de melhorias.
// Os dois ataques de origem precisam estar no nível 8 ou ter evoluído.
const fusionList = [
  {
    id: 'firePledge',
    name: 'Fire Pledge',
    types: [1, 0],
    tag: 1,
    symbol: 'flame',
    seconds: 1.8,
    description: 'Raízes seguram a horda e incendeiam o chão por 2,5 s. O fogo continua atingindo quem entrar.',
  },
  {
    id: 'waterPledge',
    name: 'Water Pledge',
    types: [2, 1],
    tag: 2,
    symbol: 'drop',
    seconds: 1.6,
    description: 'Três jatos de vapor perfuram a horda e apagam projéteis hostis no caminho.',
  },
  {
    id: 'grassPledge',
    name: 'Grass Pledge',
    types: [0, 2],
    tag: 0,
    symbol: 'leaf',
    seconds: 2.1,
    description: 'Cria um pântano por 3 s. A cada pulso que atingir inimigos, recupere 1 PV.',
  },
  {
    id: 'fusionFlare',
    name: 'Fusion Flare',
    types: [1, 8],
    tag: 1,
    symbol: 'orb',
    seconds: 1.7,
    description: 'Prende os alvos em uma explosão elétrica e queima toda a área com um segundo impacto.',
  },
  {
    id: 'fusionBolt',
    name: 'Fusion Bolt',
    types: [1, 8],
    tag: 8,
    symbol: 'beam',
    seconds: 1.35,
    description:
      'Foca o adversário com mais PV e salta para até 5 vizinhos. O primeiro impacto dobra contra chefes.',
  },
  {
    id: 'ionDeluge',
    name: 'Ion Deluge',
    types: [8, 2],
    tag: 8,
    symbol: 'star',
    seconds: 1.7,
    description: 'Cria um campo ao seu redor por 1,5 s. Ondas elétricas paralisam a horda e afastam ameaças.',
  },
  {
    id: 'freezeDry',
    name: 'Freeze-Dry',
    types: [9, 2],
    tag: 9,
    symbol: 'star',
    seconds: 1.9,
    description: 'Uma onda deixa gelo por 2,8 s. Quem atravessa congela brevemente e sofre dano contínuo.',
  },
  {
    id: 'nightmare',
    name: 'Nightmare',
    types: [7, 4],
    tag: 7,
    symbol: 'orb',
    seconds: 2.2,
    description: 'Uma névoa tóxica adormece os selvagens por 1 s. Cada pulso causa o dobro em alvos envenenados.',
  },
];
function fusionCatalog() {
  return fusionList;
}
function canFuseMove(key) {
  return key !== 'fusion' && !!p.moves[key] && (p.evolved[key] || p.moves[key] >= moveLimit);
}
function availableFusions() {
  if (p.fusion) return [];
  const candidates = Object.keys(p.moves).filter(canFuseMove);
  if (candidates.length < 2) return [];
  const options = [];
  for (const recipe of fusionList) {
    const [first, second] = recipe.types;
    for (const a of candidates)
      if (moveType(a) === first)
        for (const b of candidates) if (moveType(b) === second) options.push({ recipe, a, b });
  }
  return options;
}
function fusionInfo() {
  const f = p.fusion;
  return {
    name: f.name,
    symbol: f.symbol,
    type: paintType[f.tag],
    description: f.description,
    passive: false,
    lv: '✦',
  };
}
function fusionRow() {
  return (
    '<div class="build-row fusion-build">' +
    slot('fusion') +
    '<div><b>' +
    p.fusion.name +
    '</b><small>' +
    p.fusion.description +
    '</small>' +
    fusionStats(p.fusion) +
    '</div></div>'
  );
}
function fusionButton() {
  const count = availableFusions().length;
  if (mode !== 'pause' && (!count || offer?.initial || offer?.branch || offer?.ball)) return '';
  const title = p.fusion
    ? 'Fusão · ' + p.fusion.name
    : count
      ? 'Fundir golpes · ' + count + ' ' + (count === 1 ? 'opção' : 'opções')
      : 'Combinações de golpes';
  return (
    '<button class="fusion-open' +
    (count ? ' ready' : '') +
    '" onclick="openFusions()"><b>U</b> ' +
    title +
    '</button>'
  );
}
function fusionGuide() {
  const moves = families[starter].sets.flat();
  const types = new Set(moves.map(moveType));
  return (
    '<div class="fusion-guide">' +
    fusionList
      .map((r) => {
        const native = r.types.every((t) => types.has(t));
        const known = typeof journalHasFusion === 'function' && journalHasFusion(r.id);
        return (
          '<div class="' +
          (native ? 'possible' : '') +
          '"><span>' +
          r.types.map(tag).join(' + ') +
          '</span><b>' +
          (known ? '✓ ' : '') +
          r.name +
          '</b><small>' +
          (native ? 'Na família' : '') +
          '</small></div>'
        );
      })
      .join('') +
    '</div>'
  );
}
let fusionMenu = null;
function openFusions() {
  if (!['play', 'pause', 'pick'].includes(mode)) return;
  if (mode === 'pick' && (offer.initial || offer.branch || offer.ball)) return;
  recordPerk('openFusions');
  fusionMenu = { from: mode, player: p, options: availableFusions(), index: 0, previous: chosen };
  renderFusions();
}
function renderFusions() {
  mode = 'fusions';
  const { options, index } = fusionMenu;
  const rows = options
    .map(({ recipe: r, a, b }, i) => {
      return (
        '<button class="pick" data-perk onpointerenter="perkHighlight(' +
        i +
        ')" onfocus="perkHighlight(' +
        i +
        ')" onclick="previewFusion(' +
        i +
        ')">' +
        '<span class="index">' +
        (i + 1) +
        '</span><span class="slot">' +
        icon(r.symbol, paintType[r.tag]) +
        '</span>' +
        '<span class="desc"><strong>' +
        r.name +
        '</strong><span class="ingredients">' +
        info(a).name +
        ' + ' +
        info(b).name +
        '</span>' +
        r.description +
        '</span></button>'
      );
    })
    .join('');
  const details = p.fusion
    ? fusionRow()
    : options.length
      ? '<div class="picks">' + rows + '</div>'
      : '<p class="perk-intro">Combine dois golpes de nível 8 ou evoluídos. A união libera um espaço e mantém os itens e o especial.</p>';
  const summary = options.length
    ? '<p class="perk-intro">Uma fusão por partida. Veja o que muda antes de confirmar.</p>'
    : '';
  const guide =
    options.length || p.fusion
      ? '<details><summary>Todas as combinações</summary>' + fusionGuide() + '</details>'
      : fusionGuide();
  panel(
    'Fusões · ' + (p.fusion ? '1' : '0') + ' / 1',
    summary + details + guide + '<button onclick="closeFusions()">Esc · Voltar</button>',
    'offer perk-panel',
  );
  perkHighlight(index);
}
function fusionCost(key) {
  const parts = (p.mods[key] || []).map(
    (id) => [...forkChoices(key, 4), ...forkChoices(key, 7)].find((x) => x[0] === id)?.[1] || id,
  );
  return (
    '<div class="build-row">' +
    slot(key) +
    '<div><b>' +
    info(key).name +
    '</b><small>' +
    (parts.join(' · ') || 'Sem caminhos') +
    '</small></div></div>'
  );
}
function fusionStats(f) {
  const stats = {
    firePledge: '53 de impacto + 21 por pulso',
    waterPledge: '65 por jato',
    grassPledge: '28 por pulso',
    fusionFlare: '45 elétrico + 102 de fogo',
    fusionBolt: '100 no alvo + 63 por salto',
    ionDeluge: '34 por onda',
    freezeDry: '78 de impacto + 18 por pulso',
    nightmare: '19 por pulso ou 38 com veneno',
  };
  const seconds = String(+(f.seconds * paceOf('fusion')).toFixed(2)).replace('.', ',');
  return '<small class="fusion-stats">' + stats[f.id] + ' · Recarga de ' + seconds + ' s</small>';
}
function previewFusion(index) {
  if (mode !== 'fusions' || !Number.isInteger(index) || !fusionMenu?.options[index]) return;
  recordPerk('previewFusion', index);
  fusionMenu.index = index;
  mode = 'fuseConfirm';
  const { recipe: r, a, b } = fusionMenu.options[index],
    n = Object.keys(p.moves).length;
  panel(
    'Confirmar ' + r.name + '?',
    '<div class="fusion-result"><span class="slot">' +
      icon(r.symbol, paintType[r.tag]) +
      '</span><span>' +
      r.description +
      fusionStats(r) +
      '</span></div>' +
      '<p class="perk-intro">Você perde estes golpes e caminhos pelo resto da partida.</p>' +
      '<div class="build-grid">' +
      fusionCost(a) +
      fusionCost(b) +
      '</div>' +
      '<p class="fusion-count">' +
      n +
      ' golpes → ' +
      (n - 1) +
      ' golpes · +1 espaço livre</p>' +
      '<p class="perk-intro">Os itens, a habilidade e o especial continuam com você. Esta é a única fusão da partida.</p>' +
      '<div class="fusion-choices"><button data-perk onfocus="perkHighlight(0)" onclick="confirmFusion()">1 · Confirmar fusão</button>' +
      '<button data-perk onfocus="perkHighlight(1)" onclick="cancelFusion()">2 · Manter golpes</button></div>' +
      '<div class="help">← → escolher · Enter confirmar · Esc voltar</div>',
    'offer perk-panel',
  );
  // Enter repetido a partir da lista nunca consome os golpes.
  perkHighlight(1);
}
function cancelFusion() {
  if (mode !== 'fuseConfirm' || !fusionMenu) return;
  recordPerk('cancelFusion');
  renderFusions();
}
function closeFusions() {
  if (mode !== 'fusions' || !fusionMenu) return;
  recordPerk('closeFusions');
  returnFromFusions();
}
function returnFromFusions() {
  const { from, previous } = fusionMenu;
  fusionMenu = null;
  if (from === 'pick') {
    renderOffer();
    highlight(Math.min(previous, offer.cards.length - 1));
  } else if (from === 'pause') {
    mode = 'play';
    hold();
  } else resume();
}
function confirmFusion() {
  if (mode !== 'fuseConfirm' || fusionMenu?.player !== p || p.fusion) return;
  const { a, b, recipe: r } = fusionMenu.options[fusionMenu.index];
  if (!canFuseMove(a) || !canFuseMove(b) || moveType(a) !== r.types[0] || moveType(b) !== r.types[1]) return;
  recordPerk('confirmFusion');
  p.banished ??= new Set();
  p.cooldowns ??= {};
  for (const key of [a, b]) {
    forget(key);
    p.banished.add(key);
  }
  p.fusion = { ...r, consumed: [a, b], fields: [], next: clock };
  p.moves.fusion = 1;
  p.fusionAvailable = false;
  if (typeof journalFusion === 'function') journalFusion(r.id);
  // Manter as cartas em aberto. Só substituir as que ficaram inválidas.
  if (fusionMenu.from === 'pick') {
    const kept = offer.cards.filter((c) => c.key !== a && c.key !== b);
    if (kept.length !== offer.cards.length) {
      const missing = offer.cards.length - kept.length;
      const replacements = rollOffer(
        false,
        offer.prize,
        kept.map((c) => c.key),
      ).cards;
      offer.cards = kept.concat(replacements.slice(0, missing));
      if (!offer.cards.length) offer.cards.push({ key: 'hp', gain: 1 });
    }
  }
  returnFromFusions();
  say(r.name + ' · +1 espaço livre', 2);
  burst(p.x, p.y, paintType[r.tag], 85, 25);
}

// Campos em coordenadas do mundo. O mesmo comprimento e raio servem à
// colisão, à quebra de objetos do mapa e ao desenho da faixa de gelo.
function fusionField(center, r, ttl, period, element, amount, options = {}) {
  p.fusion.fields.push({
    x: center.x,
    y: center.y,
    r: r * areaScale(),
    element,
    amount,
    period,
    at: clock,
    next: clock,
    until: clock + ttl * durationScale(),
    entered: new Set(),
    ...options,
  });
}
function fusionHit(enemy, amount, element) {
  if (enemy.hp > 0) damage(enemy, amount, paintType[element], false, false, element);
}
function stopWild(enemy, time) {
  if (!enemy.big) enemy.frozen = Math.max(enemy.frozen || 0, clock + time);
  enemy.chill = Math.max(enemy.chill || 0, clock + time + 0.35);
}
function boltChain() {
  const targets = nearby(Infinity, p, 355).sort((a, b) => b.hp - a.hp);
  let from = p,
    to = targets[0];
  const seen = new Set();
  for (let i = 0; to && i < 6; i++) {
    const d = i === 0 ? 100 * (to.big ? 2 : 1) : 63;
    seen.add(to);
    links.push({ x: from.x, y: from.y, bx: to.x, by: to.y, t: clock });
    sliceProps(from.x, from.y, to.x, to.y, 8);
    fusionHit(to, d, 8);
    effect('ring', to, 1, i === 0 ? 43 : 27, 0.28);
    if (to.hp > 0) inflict(to, 1, true);
    from = to;
    to = nearby(7, from, 194).find((foe) => !seen.has(foe));
  }
}
function castFusion(target) {
  const f = p.fusion,
    a = angle(p, target),
    center = { x: target.x, y: target.y };
  f.next = clock + f.seconds * paceOf('fusion');
  const area = areaScale();
  switch (f.id) {
    case 'firePledge':
      effect('root', center, 0, 106 * area, 0.7);
      for (const e of nearby(Infinity, center, 106 * area)) {
        fusionHit(e, 53, 0);
        stopWild(e, 0.82);
      }
      fusionField(center, 106, 2.5, 0.48, 1, 21);
      break;
    case 'waterPledge': {
      const origin = { x: p.x, y: p.y };
      multiple(3, 0.105, (i) => {
        const dir = a + [0, -0.21, 0.21][i];
        const dx = Math.cos(dir),
          dy = Math.sin(dir);
        const width = 25 * area;
        for (const b of shots) {
          if (!b.bad) continue;
          const x = b.x - origin.x,
            y = b.y - origin.y;
          const along = x * dx + y * dy;
          if (along >= 0 && along <= 417 && Math.abs(x * dy - y * dx) <= width + b.r) b.extinguished = true;
        }
        shots = shots.filter((b) => !b.extinguished);
        lineAttack(origin, dir, 417, width, i === 0 ? 1 : 2, (e) => fusionHit(e, 65, i === 0 ? 1 : 2));
      });
      break;
    }
    case 'grassPledge':
      effect('ring', center, 2, 120 * area, 0.54);
      fusionField(center, 120, 3, 0.46, 0, 28);
      break;
    case 'fusionFlare':
      effect('beam', p, 6, dist(p, target), 0.3, a, 8);
      effect('mark', center, 6, 125 * area, 0.35);
      hitProps(center.x, center.y, 125 * area);
      for (const e of nearby(Infinity, center, 125 * area)) {
        fusionHit(e, 45, 8);
        stopWild(e, 0.9);
      }
      later(0.32, () => {
        effect('ring', center, 1, 125 * area, 0.45);
        hitProps(center.x, center.y, 125 * area);
        burst(center.x, center.y, 1, 105, 20);
        for (const e of nearby(Infinity, center, 125 * area)) {
          fusionHit(e, 102, 1);
          if (e.hp > 0) inflict(e, 1, true);
        }
      });
      break;
    case 'fusionBolt':
      boltChain();
      break;
    case 'ionDeluge':
      effect('ring', p, 2, 134 * area, 0.55);
      fusionField(p, 134, 1.5, 0.39, 8, 34, { follow: true });
      break;
    case 'freezeDry':
      lineAttack(p, a, 377, 37 * area, 2, (e) => fusionHit(e, 78, 2));
      fusionField(p, 37, 2.8, 0.46, 9, 18, { angle: a, length: 377, dx: Math.cos(a), dy: Math.sin(a) });
      break;
    case 'nightmare':
      effect('ring', center, 3, 115 * area, 0.78);
      fusionField(center, 115, 2.5, 0.54, 7, 19);
      break;
  }
}
function pulseFusion(field) {
  const { x, y, r, length, dx, dy, element, amount } = field;
  const due = clock >= field.next;
  if (due) {
    field.next += field.period;
    if (length) sliceProps(x, y, x + dx * length, y + dy * length, r);
    else hitProps(x, y, r);
    if (field.follow) effect('ring', field, 6, r, 0.33);
  }
  if (!due && !length) return;
  let drained = false;
  for (const e of en) {
    if (e.hp <= 0) continue;
    const along = length ? clamp((e.x - x) * dx + (e.y - y) * dy, 0, length) : 0;
    const u = e.x - x - (length ? along * dx : 0),
      v = e.y - y - (length ? along * dy : 0);
    if (u * u + v * v > (r + e.r) ** 2) continue;
    const first = !field.entered.has(e.uid);
    if (first) field.entered.add(e.uid);
    if (length) {
      if (first) stopWild(e, 0.85);
      e.chill = Math.max(e.chill || 0, clock + 0.55);
    }
    if (!due) continue;
    if (element === 0) {
      e.chill = Math.max(e.chill || 0, clock + 0.72);
      drained = true;
    } else if (element === 8) {
      stopWild(e, 0.22);
      if (!e.big) {
        const dir = angle(p, e);
        e.x += 12 * Math.cos(dir);
        e.y += 12 * Math.sin(dir);
      }
    } else if (element === 7 && first) stopWild(e, 1);
    const poisoned = element === 7 && e.ailment?.kind === 0 && e.ailment.until > clock;
    fusionHit(e, poisoned ? amount * 2 : amount, element);
    if (element === 7 && e.hp > 0) inflict(e, 0, true);
  }
  if (drained) heal(1);
}
function tickFusion(target, dt) {
  const f = p.fusion;
  if (!f) {
    if (!(p.fusionCheck > clock)) {
      const ready = availableFusions().length > 0;
      if (ready && !p.fusionAvailable) say('Fusão pronta · U ou Pausa', 2);
      p.fusionAvailable = ready;
      p.fusionCheck = clock + 0.5;
    }
    return;
  }
  if (target && target.hp > 0 && clock >= f.next) castFusion(target);
  for (let i = f.fields.length - 1; i >= 0; i--) {
    const v = f.fields[i];
    if (v.until <= clock) {
      f.fields.splice(i, 1);
      continue;
    }
    if (v.follow) {
      v.x = p.x;
      v.y = p.y;
    }
    pulseFusion(v);
  }
}
function paintFusion(g) {
  if (!p.fusion) return;
  for (const f of p.fusion.fields) {
    const age = clock - f.at;
    const k = paintType[f.element],
      palette = tones[k];
    g.save();
    g.translate(Math.round(f.x), Math.round(f.y));
    g.globalAlpha = Math.min(1, (f.until - clock) * 3);
    const r = f.r * Math.min(1, 0.6 + age * 3);
    if (f.length) {
      g.rotate(f.angle);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(f.length, 0);
      g.lineWidth = 2 * r;
      g.strokeStyle = '#9cffff60';
      g.stroke();
      g.lineWidth = 2 * r - 5;
      g.strokeStyle = '#4e91df66';
      g.stroke();
      for (let j = 0; j < 24; j++) {
        const x = j * 16,
          y = r * 0.7 * Math.sin(j * 19);
        if (j % 4 === 2) stamp(g, 'star', 2, x, y, 15 + Math.sin(j + age * 8) * 4, j);
        else {
          rect(g, x - 3, y, 7, 2, '#b3feff');
          rect(g, x, y - 3, 2, 7, '#ffffff');
        }
      }
    } else {
      disk(g, 0, 0, r, palette[1] + '37');
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.strokeStyle = palette[3] + '99';
      g.lineWidth = 2;
      g.stroke();
      const symbol = { 0: 'leaf', 1: 'flame', 7: 'orb', 8: 'star' }[f.element];
      for (let j = 0; j < 19; j++) {
        const ang = j * 2.4 + age * (f.follow ? 1.1 : 0.38);
        const d = r * Math.sqrt((j + 1) / 21);
        const x = d * Math.cos(ang),
          y = d * Math.sin(ang);
        if (j % 3 === 0) stamp(g, symbol, k, x, y, 13 + Math.sin(j + age * 7) * 4, f.element === 1 ? 0 : ang);
        else rect(g, x, y - 8 * ((age + j * 0.31) % 1), 3, 4, palette[(j % 3) + 2]);
      }
    }
    g.restore();
  }
}
