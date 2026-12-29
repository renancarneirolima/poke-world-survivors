// Os Anéis de Hoopa são lutas independentes da campanha. Cada anel usa
// as colisões das fendas e as mesmas ações e defesas do parceiro em campo.
const rush = (() => {
  const tiers = [
    { title: 'Ensaio', count: 2, level: 25, hp: 3300, harm: 0.64 },
    { title: 'Normal', count: 4, level: 25, hp: 10800, harm: 0.9 },
    { title: 'Difícil', count: 7, level: 35, hp: 14400, harm: 1 },
    { title: 'Pesadelo', count: 10, level: 45, hp: 19200, harm: 1.05 },
  ];
  const hoopa = { gates: [70, 38], hue: 3, moves: ['Hyperspace Hole', 'Shadow Gate', 'Hyperspace Fury'] };
  const memory = [];
  let match = null, island;
  const bestKey = i => 'pws.hoopa.v1.' + i;
  function best(i) {
    let value;
    try { value = Number(localStorage.getItem(bestKey(i))); } catch {}
    const saved = Number.isFinite(value) && value > 0 ? value : Infinity;
    return Math.min(saved, memory[i] || Infinity);
  }
  function eligible() {
    return [...trios.flat(), ...mythicals, ...duels.roster, ...domains.roster, threats[5], threats[6]].filter(s => camp.caught(s.id));
  }
  function lineup(i, key) {
    const available = i === 0 ? threats.slice(0, 2) : eligible();
    if (available.length < tiers[i].count) return [];
    const order = available.slice();
    while (order.length > tiers[i].count) {
      order.splice(Math.floor(seed(key, 87324 + order.length) * order.length), 1);
    }
    return order.concat({ id: 720, name: 'Hoopa', move: hoopa.moves[0], mass: 35 });
  }
  function open() {
    if (playback || match) return;
    mode = 'camp';
    campTab = -1;
    camp.load();
    const have = eligible().length;
    const rows = tiers.map((t, i) => {
      const ready = !i || have >= t.count;
      const record = best(i);
      const desc = i ? t.count + ' lendários e Hoopa' : 'Onix, Snorlax e Hoopa · Sem captura';
      return '<article><div><b>' + t.title + ' · Nv. ' + t.level + '</b><small>' + desc +
        (Number.isFinite(record) ? ' · Recorde ' + fmt(record) : '') + '</small></div>' +
        '<button class="cash" onclick="rush.start(' + i + ')"' + (ready ? '>Jogar ▶' : ' disabled>' +
        have + '/' + t.count + ' capturas') + '</button></article>';
    }).join('');
    panel('<div class="camp-top"><button onclick="openCamp(4)">‹ Voltar</button><span>Anéis de Hoopa</span>' +
      '<strong>' + have + ' lendários</strong></div>',
      '<section class="camp-list"><article class="camp-gift daily-event">' +
      '<canvas data-buddy="' + partners.dex() + '" width="108" height="98"></canvas><div><b>' +
      partners.title() + ' · ' + (plans.chosen() ? 'Build ativa' : 'Golpes da família no máximo') + '</b>' +
      '<small>Vença os lendários capturados e derrote Hoopa para capturá-lo.</small></div>' +
      '<button onclick="menu()">Trocar</button></article>' + rows +
      '<p>Recupere 30% dos PV entre anéis. A tentativa não gasta itens nem substitui o replay.</p></section>',
      'camp-panel');
  }
  function equip() {
    const build = plans.chosen();
    for (let stage = 1; stage <= Math.min(partners.maxForm(), build?.form ?? 2); stage++) {
      p.form = stage;
      addFormStats();
    }
    p.id = aid();
    preload(p.id);
    p.lv = match.tier.level;
    p.moves = {};
    if (build) {
      plans.equip(build);
      battleForms.lab(build.form);
    } else {
      for (const key of partners.family().sets[0].slice(0, 6)) p.moves[key] = extraMoves[key]?.maxLevel || moveLimit;
      if (!p.passive) grantPassive(passiveOptions()[0]);
    }
    p.hp = p.max;
    p.training = false;
    p.rush = true;
    p.greed = p.shinyOdds = 1;
    p.shiny = camp.data.looks[partners.dex()] === 1;
  }
  function start(i) {
    if (match || playback || !['camp', 'rushEnd'].includes(mode) || !Number.isInteger(i) || !tiers[i]) return;
    camp.load();
    const key = Math.floor(Math.random() * 1e9);
    const order = lineup(i, key);
    if (!order.length) return;
    match = { index: 0, tier: tiers[i], i, saved: difficulty, order, colors: -1 };
    difficulty = i;
    begin(key, true);
    equip();
    rifts.visit({ rush: true });
    nextBoss = Infinity;
    resume();
    land();
  }
  function leave() {
    if (!match) return;
    if (rifts.active) rifts.leave(false);
    difficulty = match.saved;
    island = match = null;
  }
  function finish(won) {
    const { i, tier, index, order, shiny } = match;
    const time = clock;
    const record = won && time < best(i);
    if (record) {
      memory[i] = time;
      try { localStorage.setItem(bestKey(i), String(time)); } catch {}
    }
    if (i && won) camp.hoopa(shiny);
    const title = won ? 'Anéis concluídos!' : monName() + ' desmaiou';
    const detail = won ? (i ? (shiny ? '★ Hoopa shiny capturado!' : 'Hoopa capturado!') : 'Ensaio concluído')
      : 'Último anel · ' + order[index].name;
    leave();
    mode = 'rushEnd';
    panel(title, '<p>' + detail + '</p><h3>' + tier.title + ' · ' + fmt(time) +
      (record ? ' · Recorde' : '') + '</h3><p>' + (index + Number(won)) + ' / ' + order.length +
      ' anéis</p><button class="go" onclick="rush.start(' + i + ')">Jogar de novo ▶</button> ' +
      '<button onclick="rush.open()">Anéis</button> <button onclick="menu()">Menu</button>');
  }
  function land() {
    const spec = match.order[match.index];
    const picks = bossProfiles[spec.id][6].map(t => paintType[t]);
    match.colors = spec.id === 720 ? 7 : picks.find(c => c !== match.colors) ?? (match.colors + 1) % 7;
    island = null;
    p.x = 0;
    p.y = 112;
    p.angle = -Math.PI / 2;
    p.inv = Math.max(p.inv, 2.1);
    match.phase = 'gate';
    match.until = clock + 1.8;
    preload(spec.id);
    sfx('whoosh');
    say('Anel ' + (match.index + 1) + ' · ' + spec.name, 1.55);
  }
  function summon() {
    const { order, index, tier } = match;
    const spec = order[index];
    const final = spec.id === 720;
    const e = boss = spawnWild(true, -Math.PI / 2, 250, spec.id);
    Object.assign(e, spec, { x: 0, y: -140, xp: 0, index: spec.id === 95 ? 0 : spec.id === 143 ? 1 : 7,
      spawned: clock, mass: spec.mass * 3, rushDamage: tier.harm * (1 + index * 0.03) / rules().hit });
    e.hp = e.max = Math.round(tier.hp * (1 + index * 0.15) * (final ? 2.4 : 1));
    e.contact = final ? 29 : 22;
    if (duels.owns(e.id)) duels.arm(e);
    else if (final || legends[e.id]) openLegendPhase(e, 0);
    if (final) {
      e.r *= 1.28;
      e.shiny = match.shiny = match.i > 0 && runRandom() < legendShinyChance;
      if (e.shiny) e.name += ' ★';
    }
    match.phase = 'fight';
    sfx('thunder');
    burst(e.x, e.y, 6, 70, 25);
  }
  function clear() {
    en = []; shots = []; traps = []; loot = []; zones = []; delayed = []; effects = [];
    wisps = []; links = []; embers = [];
    boss = blast = null;
    Object.assign(p, {
      cast: null, dash: null, jet: null, bladeChain: null, bladeSlash: null, lunge: null, nextLunges: [],
      specialField: null, specialPulses: [], specialCharge: null, toxicSteps: 0, skillPose: null,
      fires: [], patches: [], moveFields: [], ongoingMoves: [], orbitState: null, lastTrail: null,
    });
    if (p.fusion) p.fusion.fields = [];
  }
  function tick() {
    if (p.hp <= 0) return finish(false);
    if (match.phase === 'gate') {
      if (clock >= match.until) summon();
      return;
    }
    if (match.phase === 'rest') {
      if (clock >= match.until) {
        clear();
        match.index++;
        land();
      }
      return;
    }
    rifts.bound(boss);
    if (boss.hp > 0) return;
    if (match.index === match.order.length - 1) return finish(true);
    clear();
    p.hp = Math.min(p.max, p.hp + p.max * 0.3);
    match.phase = 'rest';
    match.until = clock + 3.5;
    defeated++;
    sfx('coin');
    burst(p.x, p.y, 0, 55, 13);
    say('Descanso · +30% dos PV', 2);
  }
  function hud(g) {
    const n = match.index + 1;
    const text = match.phase === 'rest' ? 'Descanso ' + Math.ceil(match.until - clock) + 's'
      : 'Anel ' + n + '/' + match.order.length;
    objectiveHud(g, text, (n - (match.phase !== 'rest' ? 1 : 0)) / match.order.length, '#ffda66');
  }

  // Os ataques partem dos anéis visíveis. A troca de fase descarta as ações
  // ainda na fila junto com os golpes do chefe, inclusive os portais antigos.
  function cast(e, a) {
    const f = e.legend;
    const stage = f.stage, move = f.moves[stage];
    const v = f.turn = (f.turn || 0) + 1;
    e.cd = stage === 0 ? 2.8 : 2.5;
    if (stage === 2 && v % 3 === 1) {
      const spots = [0, 1, 2].map(i => pointAlong({ x: 0, y: 0 }, 0.65 * v + TAU * i / 3, 153));
      legendZone(e, 'blast', move, 55, 2.1, 0.22, { rule: 'spots', spots, radius: 54 });
      warn('Hyperspace Fury', 1.65);
      f.lockUntil = clock + 2.2;
      return;
    }
    if (stage === 1 && v % 2) {
      closingShots(e, move, 14, 16, 1.15);
      return;
    }
    if (stage === 2 || (stage === 1 && v % 4 === 2)) {
      const marks = stage === 2 ? 6 : 4;
      for (let i = 0; i < marks; i++) {
        const target = i ? pointAlong(p, a + TAU * i / (marks - 1), 86) : { x: p.x, y: p.y };
        rifts.bound(target);
        legendMark(e, target, 38, 0.85 + i * 0.13, 27, move);
      }
      return;
    }
    const center = { x: p.x, y: p.y };
    const portals = [0, 1, 2].map(i => {
      const q = pointAlong({ x: 0, y: 0 }, 0.68 * v + TAU * i / 3, 262);
      return { ...q, until: clock + 1.24 };
    });
    f.portals = portals;
    for (const point of portals) {
      const dir = angle(point, center);
      afterLegend(e, 0.85, () => {
        for (let j = -1; j <= 1; j++)
          legendShot(e, dir + j * 0.22, stage ? 20 : 16, 143, move, point);
      });
    }
  }
  // Uma textura de piso por anel. As cores acompanham o tipo do lendário.
  const palettes = [
    ['#162839','#285151','#447761','#8ecc87','#d3ed98'],
    ['#261936','#582f45','#86423f','#dc7546','#ffd66f'],
    ['#151d41','#243c67','#3a6590','#68cacf','#caf6ff'],
    ['#22153f','#432968','#633f88','#a27ce6','#e9d2ff'],
    ['#281740','#492952','#734572','#cf77b7','#ffd0f1'],
    ['#17233e','#354766','#527098','#8da9d6','#dff6fc'],
    ['#292039','#524356','#8d6a54','#e2bc6e','#fff4ac'],
    ['#25143d','#543060','#925882','#f3aa47','#fff0a2'],
  ];
  const colors = () => palettes[match.colors];
  function plate() {
    const c = colors();
    const atlas = cv(380, 398), g = atlas.getContext('2d');
    g.translate(190, 184);
    // Perfil de rocha irregular abaixo da ilha e borda de pedra recortada.
    for (let x = -165; x < 166; x++) {
      const dy = Math.round(Math.sqrt(Math.max(0, 165 ** 2 - x ** 2)));
      const shard = Math.floor(x / 8);
      const h = 10 + Math.round(seed(shard, 158) * Math.min(dy, 34));
      rect(g, x, dy, 1, h + 3, '#100c26');
      rect(g, x, dy, 1, h, c[1]);
      rect(g, x, dy + 4, 1, h / 2, seed(shard, 366) < 0.6 ? c[2] : c[0]);
    }
    for (let y = -165; y <= 165; y++) {
      const w = Math.round(Math.sqrt(165 ** 2 - y ** 2));
      rect(g, -w, y, 2 * w, 1, c[3]);
      rect(g, -w + 3, y, Math.max(0, 2 * w - 6), 1, c[1]);
    }
    for (let y = -14; y <= 14; y++) for (let x = -12; x <= 12; x++) {
      const sx = x * 16 + (y % 2) * 8, sy = y * 12;
      if (Math.hypot(sx, sy) > 149) continue;
      rect(g, sx - 7, sy - 5, 15, 11, c[2]);
      rect(g, sx - 7, sy - 5, 15, 1, '#ffffff1d');
      rect(g, sx - 7, sy + 4, 15, 2, '#160b3026');
      if (seed(x, y) < 0.36) rect(g, sx - 7, sy - 5, 15, 10, '#20102426');
      rect(g, sx + (seed(y, x) - 0.5) * 11, sy + 2, 3, 1, '#ffedc62e');
    }
    for (const r of [38, 42, 120, 123, 153, 160]) {
      for (let j = 0; j < r * 8; j++) {
        const a = TAU * j / (r * 8);
        rect(g, Math.cos(a) * r, Math.sin(a) * r, 1, 1, j % 29 < 24 ? c[3] : c[1]);
      }
    }
    for (let j = 0; j < 16; j++) {
      const a = TAU * j / 16;
      const x = Math.cos(a) * 155, y = Math.sin(a) * 155;
      for (let k = -6; k <= 6; k++) {
        const w = 7 - Math.abs(k);
        rect(g, x - w, y + k, w * 2, 1, c[1]);
        if (w > 2) rect(g, x - w + 2, y + k, 2 * w - 4, 1, k < 0 ? c[4] : c[3]);
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      pixoval(g, Math.cos(a) * 18, Math.sin(a) * 18, 9, 9, c[1]);
      pixoval(g, Math.cos(a) * 18, Math.sin(a) * 18, 7, 7, c[3]);
      pixoval(g, Math.cos(a) * 18, Math.sin(a) * 18, 4, 4, c[2]);
    }
    return atlas;
  }
  function ring(g, x, y, size) {
    for (const [offset, hue] of [[0,'#2c1747'],[3,'#bc5b35'],[6,'#ffd25e'],[8,'#fff2a7'],[10,'#ae542c'],[13,'#31143f']]) {
      const w = size - offset * size / 48;
      pixoval(g, x, y, w, w * 1.12, hue);
    }
    for (let i = 0; i < 8; i++) {
      const dir = i * TAU / 8 + clock * 2;
      const r = size * (i % 2 ? 0.54 : 0.82);
      const a = Math.cos(dir) * r, b = Math.sin(dir) * r;
      rect(g, x + a - 2, y + b - 2, 5, 5, i % 2 ? '#de87ff' : '#fff8bd');
    }
  }
  // O campo é desenhado em coordenadas de jogo. O HUD e a área de toque
  // continuam no tamanho normal, inclusive em telas de pouca altura.
  function camera() {
    const zoom = clamp(H / 560, 0.5, 1);
    const width = W / zoom, height = H / zoom;
    const focus = boss || (match.phase === 'gate' ? { x: 0, y: -140 } : p);
    const centerX = (p.x + focus.x) * 0.5;
    const centerY = (p.y + focus.y) * 0.5 - 26;
    const align = n => 2 * Math.round(n / 2);
    const left = align(clamp(centerX - width / 2, p.x - width + 52 / zoom, p.x - 52 / zoom));
    const top = align(clamp(centerY - height / 2, p.y - height + 56 / zoom, p.y - 94 / zoom));
    return { left, top, zoom, width, height };
  }
  function floor(g, l, u) {
    const c = colors(), { width, height } = camera();
    rect(g, l, u, width, height, c[0]);
    for (let i = 0; i < (lightEffects() ? 26 : 75); i++) {
      const x = l + width * seed(i, 571);
      const y = u + height * ((seed(i, 190) + clock * (i % 4 + 1) * 0.006) % 1);
      rect(g, x, y, 2 + i % 2, 2 + i % 2, c[i % 3 + 1]);
    }
    island ??= plate();
    g.drawImage(island, -380, -368, 760, 796);
    if (match.phase === 'gate') {
      const size = 54 * clamp(1 - (match.until - clock) / 1.8, 0.05, 1);
      ring(g, 0, -149, size);
    }
    if (boss?.id !== 720) return;
    for (const z of boss.legend.portals || []) if (z.until > clock) ring(g, z.x, z.y, 31);
    for (const z of boss.legend.zones) if (z.kind === 'blast') {
      for (const spot of z.spots) ring(g, spot.x, spot.y - 19, 30);
    }
    for (const mark of traps) if (mark.fromBoss) {
      const lift = clamp(mark.life, 0, 0.75) * 83;
      ring(g, mark.x, mark.y - lift, 25);
      rect(g, mark.x - 10, mark.y - lift - 10, 21, 20, '#7e347f');
      for (let i = -1; i <= 1; i++) rect(g, mark.x + i * 7 - 3, mark.y - lift + 2, 6, 9, '#ffaddd');
    }
  }
  return { open, start, leave, tick, floor, colors, camera, cast, hud, hoopa, best, lineup,
    get active() { return !!match; } };
})();
