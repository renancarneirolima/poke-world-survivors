// Poderes temporários do parceiro. O tempo restante é relativo ao passo
// de simulação, inclusive dentro de outras arenas e durante replays.
const battleForms = (() => {
  const megaBook = {
    Venusaur:   { attack: 'Petal Blizzard', tag: 0, kind: 'petals', stats: { max: 50, armor: 3, recovery: 1 } },
    Charizard:  { attack: 'Dragon Flare', tag: 3, kind: 'flare', stats: { power: 0.3, pace: 8, armor: 1 } },
    CharizardY: { attack: 'Heat Wave', tag: 1, kind: 'heat', stats: { power: 0.25, area: 0.15 }, sky: 'sun' },
    Blastoise:  { attack: 'Water Pulse', tag: 2, kind: 'pulse', stats: { extraShots: 1, projectileSpeed: 0.3, armor: 2 } },
    Meganium:   { attack: 'Solar Beam', tag: 0, kind: 'beam', stats: { max: 40, recovery: 2 }, extra: { 0: 0.3, 18: 0.3 } },
    Feraligatr: { attack: 'Wave Crash', tag: 2, kind: 'crash', stats: { power: 0.25, armor: 1 }, extra: { 2: 0.2, 3: 0.35 } },
    Sceptile:   { attack: 'Dragon Claw', tag: 3, kind: 'claws', stats: { pace: 12, power: 0.2 }, extra: { 0: 0.2, 3: 0.2 } },
    Blaziken:   { attack: 'Blaze Kick', tag: 1, kind: 'kick', stats: { pace: 16, power: 0.25, cooldown: -0.1 } },
    Swampert:   { attack: 'Muddy Water', tag: 2, kind: 'mud', stats: { max: 50, power: 0.25, pace: 8 }, sky: 'rain' },
    Emboar:     { attack: 'Heat Crash', tag: 1, kind: 'impact', stats: { power: 0.35, max: 40 } },
    Chesnaught: { attack: 'Spiky Shield', tag: 0, kind: 'shield', stats: { armor: 2, max: 50 }, guard: 0.7 },
    Delphox:    { attack: 'Mystical Fire', tag: 1, kind: 'wisp', stats: { cooldown: -0.15, power: 0.2, area: 0.15 } },
    Greninja:   { attack: 'Night Slash', tag: 14, kind: 'slash', stats: { power: 0.3, pace: 8, cooldown: -0.1 } },
  };
  const tint = ['#a5ee66', '#fa6e43', '#47cdf5', '#b69cff', '#e577ff', '#cff1ff', null, '#a387de', '#ffdc41',
    '#adfaff', '#ffddad', '#fa8b4f', '#eeb568', '#ff71ab', '#c1a1c2', '#b4deee', '#d0eb53', '#ebc38a', '#ff9beb'];
  const shortTag = ['Grama', 'Fogo', 'Água', 'Dragão', 'Veneno', 'Voador', '', 'Fantasma', 'Raio', 'Gelo',
    'Normal', 'Luta', 'Terra', 'Psíquico', 'Sombrio', 'Aço', 'Inseto', 'Pedra', 'Fada'];
  const valid = tag => Number.isInteger(tag) && !!tint[tag];
  const state = () => (p.apex ??= {
    orb: 0, tag: -1, gems: [], stone: '', choice: false, cooldown: 0, active: null, move: null,
  });
  const modern = () => !playback || !!playback.run?.megaDexRevision;
  const book = () => modern() ? megaDex.stones : megaBook;
  function choices(training = false) {
    if (!modern()) {
      const old = partners.title(starter, 2);
      return old === 'Charizard' ? ['Charizard','CharizardY'] : Object.hasOwn(megaBook, old) ? [old] : [];
    }
    if (partners.refKey() === 'zygarde') return training || p?.cubePath?.maxForm === 2 ? ['Zygarde'] : [];
    return megaDex.options(partners.dex(starter, partners.maxForm()));
  }
  function finalStage() {
    if (!modern()) return 2;
    if (partners.refKey() === 'zygarde') return 2;
    // Os demais lendários já começam na espécie final. Os dois despertares são bônus.
    return partners.isLegend() ? 0 : partners.maxForm();
  }
  const ready = () => p.form >= finalStage();
  const required = () => partners.level(starter, finalStage());
  const variant = key => megaDex.stones[key].name.match(/ ([XYZ])$/)?.[1] || 'M';
  const stoneName = key => megaDex.stones[key].stone;
  const current = () => p?.apex?.active;
  const stellarOrb = () => p?.pathLegend === 'terapagos' && (!playback || playback.run?.speciesRevision);
  const element = () => current()?.kind === 'tera' ? current().tag : -1;
  const title = () => element() >= 0 ? specialName(p.form) : current()?.attack;
  function short() {
    if (p?.legendKey === 'deoxys' && element() < 0) return 'FORMA';
    const a = current();
    if (!a || a.kind === 'tera') return uniqueSpecials.short();
    if (a.special) return megaSpecials.spec(a.special).short;
    return a.attack.split(' ').at(-1).toUpperCase();
  }
  function power(tag) {
    if (p?.stellar) return legendPaths.power(tag);
    const a = current();
    if (!a) return 1;
    if (a.kind !== 'tera') return 1 + (a.extra?.[tag] || 0);
    if (a.tag !== tag) return 1;
    return p.types?.includes(tag) ? 1.6 : 1.3;
  }
  function guard(attackTypes) {
    if (p?.stellar) return 1;
    const a = current();
    if (!a) return 1;
    if (a.kind !== 'tera') return a.guard ?? 1;
    if (!attackTypes.length) return 1;
    let worst = 0;
    for (const tag of attackTypes) worst = Math.max(worst, typeFactor(tag, [a.tag]));
    return (1 + worst) / 2;
  }
  function charge(s, amount) {
    if (p.stellar) return;
    if (p.pathLegend === 'ogerpon' && p.form >= 2) amount *= 2;
    if (element() < 0) s.orb = Math.min(1, s.orb + amount);
  }
  function ko(e) {
    if (!p.training) charge(state(), e.big ? 0.2 : 1 / 110);
  }
  function tera(type) {
    if (p.stellar) return;
    const s = state();
    const t = typeof type === 'string' ? tags.indexOf(type.toUpperCase()) : type;
    s.tag = stellarOrb() ? 10 : valid(t) ? t : (p.types?.find(valid) ?? starter % 3);
    if (p.pathLegend === 'ogerpon') s.tag = legendPaths.mask(s.tag);
    s.orb = 1;
    if (!p.training) say('Orbe Tera · ' + (stellarOrb() ? 'Estelar' : shortTag[s.tag]), 1.7);
  }
  function mega() {
    const s = state(), stones = choices();
    if (!stones.length || (p.everstone && (!modern() || !ready()))) return tera();
    if (!modern() || !s.stone) s.cooldown = 0;
    if (stones.length > 1 && !s.stone) s.choice = true;
    else if (!s.stone) s.stone = stones[0];
    if (!p.training) say(s.choice ? stones.map(stoneName).join(' ou ') : stoneName(s.stone), 1.7);
  }
  // As pedras do mesmo par são alternativas. A busca de um trecho livre
  // só usa a semente do mapa, sem avançar o sorteio do combate.
  function shards(e) {
    if (p.stellar || stellarOrb()) return;
    if (p.training || !Number.isFinite(e.x + e.y) || !e.types?.length) return;
    const masks = p.pathLegend === 'ogerpon' && legendPaths.masks.filter(t => t !== p.maskType);
    const s = state(), a = masks ? masks[Math.floor(seed(mapSeed + 89, e.uid || 0) * masks.length)] : e.types.find(valid);
    if (!valid(a)) return;
    const own = (p.types || []).filter(t => valid(t) && t !== a);
    const pool = masks ? masks.filter(t => t !== a) : own.length ? own : tint.flatMap((c, i) => c && i !== a ? [i] : []);
    const b = pool[Math.floor(seed(mapSeed + 67, e.uid || 0) * pool.length)];
    for (const center of [e, p]) {
      for (let i = 0; i < 16; i++) {
        const angle = i * Math.PI / 8, radius = i < 8 ? 44 : 66;
        const pair = [a, b].map((tag, j) => ({
          tag, held: 0, x: center.x + (j ? 1 : -1) * radius * Math.cos(angle),
          y: center.y + (j ? 1 : -1) * radius * Math.sin(angle),
        }));
        if (pair.every(gem => !terrainBlocked(gem.x, gem.y, p.r + 1) && !mazeBlocks(gem))) {
          s.gems.push(pair);
          if (s.gems.length > 4) s.gems.shift();
          return;
        }
      }
    }
    // Sem um par de posições acessíveis, a afinidade do parceiro prevalece.
    s.tag = masks ? legendPaths.mask(b) : b;
  }
  function collectGems(s, dt) {
    if (p.dash || transit || s.active?.kind === 'tera') return;
    for (let i = s.gems.length - 1; i >= 0; i--) {
      for (const gem of s.gems[i]) {
        if (dist(gem, p) > p.r + 18 || mazeBlocks(gem)) {
          gem.held = Math.max(0, gem.held - dt * 3);
          continue;
        }
        gem.held += dt;
        if (gem.tag !== s.tag && gem.held < 0.8) continue;
        s.tag = p.pathLegend === 'ogerpon' ? legendPaths.mask(gem.tag) : gem.tag;
        s.gems.splice(i, 1);
        sfx('select');
        burst(gem.x, gem.y, paintType[gem.tag], 28, 8);
        say('Fragmento Tera · ' + shortTag[s.tag], 1.2);
        break;
      }
    }
  }
  // Somar e retirar só o delta preserva as cartas e equipamentos escolhidos
  // durante os vinte segundos da Mega.
  function adjust(a, direction) {
    // A escolha viaja com a transformação, inclusive ao entrar ou sair de fendas.
    // Restaurar o id diretamente mantém as cargas sem reaplicar grantPassive.
    if (a.effect?.kind === 'ability') p.perkStacks = 0;
    if (a.suspended) {
      if (direction > 0) {
        a.pausedAt = clock;
        p.passive = null;
      } else {
        p.passive = a.suspended;
        if (p.passive === 'speedBoost') p.perkStarted += Math.max(0, clock - a.pausedAt);
      }
    }
    if (!a.stats) return;
    for (const [key, bonus] of Object.entries(a.stats)) p[key] = (p[key] || 0) + bonus * direction;
    if (a.stats.max) {
      if (direction > 0) p.hp = Math.min(p.max, p.hp + a.stats.max);
      else p.hp = Math.min(p.hp, p.max);
    }
  }
  function transform(s, useTera) {
    const a = s.active = {
      ...(useTera
        ? { tag: s.tag, kind: 'tera' }
        : { kind: 'mega', ...book()[s.stone] }),
      left: 20,
    };
    if (useTera) s.orb = 0;
    else if (!playback || playback.run?.megaRevision) a.suspended = p.passive;
    else if (s.stone === 'Feraligatr') a.stats = { power: 0.25 };
    if (useTera && stellarOrb()) p.stellar = { temporary: true, left: 20, spent: 0 };
    if (useTera && p.pathLegend === 'ogerpon') {
      a.tag = s.tag = legendPaths.mask(s.tag);
      a.stats = legendPaths.embody(a.tag);
    }
    adjust(a, 1);
    if (a.effect) {
      p.ult = p.ultDuration = 0;
      p.specialBuffered = null;
      if (a.sprite) preload(a.sprite);
      megaAbilities.start(a);
    } else if (a.sky) setClimate(a.sky, 20);
    if (p.training) return;
    p.inv = Math.max(p.inv, useTera ? 1.2 : 1.5);
    const reach = useTera ? 140 : 200;
    burst(p.x, p.y, paintType[a.tag], reach, 26);
    sfx('specialBlast');
    for (const e of nearby(Infinity, p, reach)) {
      damage(e, specialPower(useTera ? 28 : 50, useTera ? 28 : 50), paintType[a.tag], false, true, a.tag);
      knockBack(e, angle(p, e), useTera ? 260 : 320);
    }
    say(useTera ? 'Terastalização · ' + (stellarOrb() ? 'Estelar' : shortTag[s.tag]) : megaDex.stones[s.stone].name, 1.35);
  }
  // Nas linhas com duas pedras, E escolhe a primeira e Q a segunda.
  function activate(code) {
    if (mode !== 'play' || !p?.apex || transit || p.dash || p.lunge || p.bladeChain || p.specialCharge) return false;
    const s = p.apex;
    if (s.active || ![0, 1, 2].includes(code)) return false;
    if (code === 1) {
      if (!valid(s.tag) || s.orb < 1) return false;
    } else {
      if (code === 2 && !s.choice) return false;
      if (s.choice) {
        const stone = choices()[code === 2 ? 1 : 0];
        if (!stone) return false;
        s.stone = stone;
        s.choice = false;
        recordAction('formAction', code);
        if (!ready()) {
          say(stoneName(stone) + ' · Nv. ' + required(), 1.7);
          return true;
        }
        transform(s, false);
        return true;
      }
      if (!s.stone || s.cooldown > 0 || !ready()) return false;
    }
    recordAction('formAction', code);
    transform(s, code === 1);
    return true;
  }
  function tick(dt) {
    if (!p.apex && p.training) return;
    const s = state();
    if (stellarOrb() && !p.stellar) s.tag = 10;
    if (!p.training) charge(s, dt / 150);
    if (p.stellar?.temporary && (p.stellar.left -= dt) <= 1e-8) p.stellar = null;
    if (s.gems.length) collectGems(s, dt);
    s.cooldown = Math.max(0, s.cooldown - dt);
    if (s.move && (s.move.age += dt) >= s.move.life) s.move = null;
    if (s.active && (s.active.left -= dt) < 1e-8) {
      adjust(s.active, -1);
      if (s.active.kind !== 'tera') s.cooldown = 60;
      s.active = null;
    }
    if (s.active?.effect) megaAbilities.tick(s.active, dt);
  }

  // O especial continua no mesmo botão e conserva a recarga acumulada.
  // A direção parte do adversário mais próximo sem virar o parceiro.
  const pattern = {
    petals: ['around', 194, 72, 'Solta uma tempestade de pétalas que enraíza o grupo.'],
    flare: ['fan', 284, 90, 'Cospe fogo dracônico e incendeia o cone à frente.'],
    heat: ['fan', 326, 75, 'Uma frente larga de calor queima e empurra os inimigos.'],
    pulse: ['around', 230, 74, 'A onda de água afasta os selvagens e dissipa tiros.'],
    beam: ['ray', 525, 112, 'Um raio solar atravessa os alvos numa linha longa.'],
    crash: ['fan', 224, 96, 'Uma onda empurra e desacelera o grupo à frente.'],
    claws: ['cut', 195, 114, 'Três garras marcam os inimigos à frente.'],
    kick: ['cut', 160, 126, 'Um chute de fogo lança e queima os inimigos próximos.'],mud: ['around', 199, 73, 'Água barrenta reduz a velocidade na área.'],
    impact: ['around', 162, 104, 'Um impacto de fogo repele e queima o grupo.'],
    shield: ['around', 157, 60, 'Ergue espinhos e impede dano por dois segundos.'],
    wisp: ['target', 127, 92, 'Uma labareda no alvo queima e enfraquece os inimigos próximos.'],
    slash: ['cut', 225, 98, 'Um corte sombrio deixa os inimigos mais vulneráveis.'],
    // O especial de cada tipo Tera vem do repertório do parceiro.
  };
  function hint() {
    const a = current();
    if (!a || a.kind === 'tera' || mode === 'guide') return '';
    if (a.special) return megaSpecials.hint(a.special);
    return a.attack + ' · ' + pattern[a.kind][3] + ' Recarga de ' + prettyStat(rechargeTime()) + ' s.';
  }
  function special() {
    const a = current();
    if (!a || a.kind === 'tera') return false;
    if (a.special) return megaSpecials.cast(a.special);
    const [shape, distance, force] = pattern[a.kind];
    const r = distance * areaScale(), k = paintType[a.tag];
    const target = nearby(1, p, Math.max(r, 360))[0];
    const from = shape === 'target' && target ? target : p;
    const dir = target ? angle(p, target) : p.angle;
    p.apex.move = { shape, kind: a.kind, tag: a.tag, x: from.x, y: from.y, dir, r, age: 0, life: 0.48 };
    p.ult = p.ultDuration = rechargeTime();
    p.skillPose = { kind: shape === 'cut' ? 3 : 0, at: clock };
    journalMission('special');
    comboMove(0);
    sfx(k === 2 ? 'splash' : 'specialBlast');
    say(a.attack, 1);
    if (a.kind === 'shield') p.inv = Math.max(p.inv, 2);
    if (a.kind === 'pulse') shots = shots.filter(b => !b.bad || dist(b, p) > r);
    const width = 21 * areaScale();
    if (shape === 'ray') {
      sliceProps(p.x, p.y, p.x + Math.cos(dir) * r, p.y + Math.sin(dir) * r, width);
    } else if (shape === 'around' || shape === 'target') hitProps(from.x, from.y, r);
    for (const e of nearby(Infinity, from, r)) {
      const d = dist(e, from), bearing = angle(from, e), delta = bearing - dir;
      if (shape === 'ray' && (Math.abs(Math.sin(delta)) * d > width + e.r || Math.cos(delta) * d < -e.r)) continue;
      if (shape === 'fan' && Math.cos(delta) < 0.67 && d > e.r + 20) continue;
      if (shape === 'cut' && Math.cos(delta) < 0 && d > e.r + 20) continue;
      damage(e, specialPower(force, force), k, false, true, a.tag);
      if (e.hp <= 0) continue;
      if (a.tag === 1 || a.kind === 'flare') inflict(e, 1, true);
      if (a.kind === 'petals') immobilize(e, 1.6);
      if (a.kind === 'crash' || a.kind === 'mud') slowFoe(e, 2, 0.52);
      if (a.kind === 'claws' || a.kind === 'slash') setModifier(e, { status: 'mark', time: 3.5, power: 0.16 });
      if (a.kind === 'wisp') setModifier(e, { status: 'weaken', time: 4, power: 0.32 });
      knockBack(e, bearing, ['kick', 'crash', 'impact', 'pulse'].includes(a.kind) ? 330 : 120);
    }
    return true;
  }
  function summary() {
    if (p?.stellar) return 'Estelar · 3× no primeiro acerto de cada tipo · ' + Math.ceil(p.stellar.left) + ' s<br>';
    const s = p?.apex;
    if (!s?.choice && !s?.stone && !valid(s?.tag)) return '';
    const rows = [];
    if (s.choice) rows.push(choices().map((key,i) => stoneName(key) + (i ? ' · Q' : ' · E')).join(' ou '));
    else if (s.stone) {
      const a = megaDex.stones[s.stone];
      rows.push(a.name + ' · E · ' + a.ability + ' · ' + a.attack);
    }
    if (valid(s.tag)) rows.push('Tera ' + (stellarOrb() ? 'Estelar' : shortTag[s.tag]) + ' · T · ' + Math.floor(100 * s.orb) + '%');
    return rows.join('<br>') + '<br>';
  }
  // Cada cristal tem duas faces e um reflexo em degraus.
  function crystal(g, x, y, tag, size) {
    const half = size * 0.48;
    for (let i = -4; i <= 4; i++) {
      const d = Math.ceil((5 - Math.abs(i)) * half / 5);
      const py = Math.round(y + i * size / 7);
      rect(g, x - d - 1, py, 2 * d + 2, size / 7 + 2, '#272049');
      rect(g, x - d, py, 2 * d, size / 7, tint[tag]);
      if (i < 2) rect(g, x - d, py, Math.max(1, d - 1), size / 7, i < -1 ? '#fff' : '#fff7e2');
    }
  }
  function paint(g, height, width) {
    if (p?.stellar) return legendPaths.crown(g, height, width);
    const a = current();
    if (!a) return;
    const x = Math.round(p.x), y = Math.round(p.y - height);
    const elapsed = 20 - a.left;
    const scale = clamp(Math.round(width / 26), 1, 2);
    g.save();
    if (a.kind === 'tera') {
      for (const side of [-1, 1]) {
        rect(g, x + side * 6 * scale - scale, y - 4 * scale, 4 * scale, 4 * scale, '#653b65');
        crystal(g, x + side * 6 * scale, y - 6 * scale, a.tag, 5 * scale);
      }
      crystal(g, x, y - 8 * scale, a.tag, 10 * scale);
      rect(g, x - 8 * scale, y - 2 * scale, 16 * scale, 2 * scale, '#ffcf6c');
    } else {
      // Duas fitas helicoidais sobem pelas laterais do corpo.
      const edge = Math.max(13, width * 0.45);
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 8; i++) {
          const a0 = i * 0.69 + elapsed * 5;
          const dx = Math.round(edge + Math.cos(a0) * 4);
          const px = x + side * dx, py = y + (i + 1) * height / 10;
          rect(g, px - scale, py, 3 * scale, 2 * scale, i % 3 ? tint[a.tag] : '#fff6af');
          if (i % 2) rect(g, px + side * 4, py + 3, 2, 2, '#fff');
        }
      }
      for (let j = -4; j <= 4; j++) {
        const u = Math.round(Math.sin(elapsed * 5 + j * 0.6) * 4);
        rect(g, x + j * 2, y - 9 + u, 3, 3, '#ffab51');
        rect(g, x + j * 2, y - 9 - u, 3, 3, '#93f5ff');
      }
    }
    if (elapsed < 0.55) for (let i = 0; i < 9; i++) {
      const phase = TAU * i / 9 + elapsed * 2;
      const r = 15 + 48 * elapsed;
      rect(g, x + r * Math.cos(phase), y + height * 0.6 + r * Math.sin(phase), 4, 4, tint[a.tag]);
    }
    g.restore();
  }
  function field(g) {
    const s = p.apex;
    if (!s) return;
    for (const pair of s.gems) for (const gem of pair) {
      if (!inFieldView(gem, 44)) continue;
      const { x, y, tag } = gem;
      pixoval(g, x, y, 12, 4, '#16203a69');
      crystal(g, x, y - 12 + Math.sin(clock * 5 + x) * 2, tag, 17);
      label(g, shortTag[tag], x, y - 32, '#fff', 14, 3);
      if (gem.held) {
        rect(g, x - 16, y + 6, 32, 5, '#151638');
        rect(g, x - 15, y + 7, 30 * Math.min(1, gem.held / 0.8), 3, tint[tag]);
      }
    }
    const m = s.move;
    if (!m) return;
    const t = m.age / m.life, r = m.r * Math.min(1, t * 3 + 0.16), col = tint[m.tag];
    g.save();
    g.translate(m.x, m.y - 8);
    g.rotate(m.dir);
    g.globalAlpha *= 1 - t * t;
    if (m.shape === 'ray') {
      const w = (1 - t) * 15;
      for (let x = 0; x < r; x += 10) {
        const d = Math.round(w * (0.75 + 0.22 * Math.cos(x * 0.08 - 17 * t)));
        rect(g, x, -d, 10, 2 * d, col);
        rect(g, x, -d * 0.4, 10, Math.max(2, d * 0.8), '#fffce1');
        if (x % 50 === 0) {
          const y = Math.sin(x + t * 15) * 21;
          if (m.kind === 'tera') crystal(g, x, y, m.tag, 11);
          else stamp(g, 'leaf', 0, x, y, 16, t * 7);
        }
      }
    } else if (m.shape === 'cut') {
      for (let i = -1; i <= 1; i++) {
        const angle = t * 3 - 1.8 + i * 0.41;
        pulseArc(g, 0, 0, r * (0.74 + i * 0.12), angle - 1.1, angle + 0.5, col, 9);
        pulseArc(g, 0, 0, r * (0.74 + i * 0.12), angle - 0.8, angle + 0.5, '#fffce0', 3);
      }
      if (m.kind === 'kick') stamp(g, 'eventBoot', 1, r * 0.68, 0, 56, 2 * t);
    } else {
      const spread = m.shape === 'fan' ? 1.7 : TAU;
      const n = spread === TAU ? 14 : 9;
      for (let i = 0; i < n; i++) {
        const angle = (i / n - 0.5) * spread;
        const d = r * (0.85 + 0.11 * Math.sin(i + t * 8));
        const x = d * Math.cos(angle), y = d * Math.sin(angle);
        if (m.kind === 'shield') stamp(g, 'barb', 0, x, y, 31, angle);
        else if (m.kind === 'petals') {
          stamp(g, 'leaf', 0, x, y, 40, angle + t * 8);
          rect(g, x + 5, y + 5, 6, 7, '#ff86ba');
        } else if (m.tag === 2) {
          pulseArc(g, 0, 0, d, angle, angle + spread / n, m.kind === 'mud' && i % 2 ? '#b78a5d' : col, 9);
          rect(g, x - 2, y, 4, 6, '#ebffff');
        } else {
          stamp(g, 'flame', paintType[m.tag], x, y, 34 + i % 3 * 9, angle + Math.PI / 2);
          rect(g, x * 0.74, y * 0.74, 4, 6, col);
        }
      }
    }
    g.restore();
  }

  // Um só cálculo para o toque e o desenho. As formas ficam do lado do
  // especial, inclusive quando o direcional é invertido.
  function buttons() {
    const s = p?.apex || {}, out = [];
    if (!(s.stone || s.choice || valid(s.tag) || uniqueSpecials.manual())) return out;
    const touch = touchSkill, u = touch ? touch.r : 32;
    const size = touch ? Math.max(20 * touch.hudScale, u * 0.69) : 24;
    function add(code, text, tag, value, fill, active = false) {
      const col = code >= 2 ? 1 : 0, row = code === 1 || code === 3 ? 1 : 0;
      const gap = size * 2.24;
      const x = touch ? touch.x + (touch.stickRight ? 1 : -1) * (u + size * 1.56 + col * gap)
        : W - 37 - gap * (code === 3 ? 3 : s.choice && code === 0 ? 2 : code === 1 ? 0 : 1);
      const y = touch ? touch.y + (row ? 1 : -1) * size * 1.13 : H - 40;
      out.push({ x, y, r: size, code, text, tag, value, fill, active });
    }
    const a = s.active;
    if (s.choice) {
      choices().forEach((key, i) => add(i ? 2 : 0, 'Mega', megaDex.stones[key].tag, variant(key), 1));
    } else if (s.stone) {
      const active = a && a.kind !== 'tera';
      const value = active ? Math.ceil(a.left) + 's' : !ready() ? 'Nv' + required()
        : s.cooldown > 0 ? Math.ceil(s.cooldown) + 's' : variant(s.stone);
      add(0, 'Mega', book()[s.stone].tag, value, active ? a.left / 20 : 1 - s.cooldown / 60, active);
    }
    if (valid(s.tag)) {
      const active = a?.kind === 'tera';
      const value = active ? Math.ceil(a.left) + 's' : s.orb >= 1 ? 'T' : Math.floor(100 * s.orb) + '%';
      add(1, stellarOrb() ? 'Estelar' : shortTag[s.tag], s.tag, value, active ? a.left / 20 : s.orb, active);
    }
    uniqueSpecials.control(add);
    return out;
  }
  function tap(x, y) {
    for (const b of buttons()) {
      if (Math.hypot(x - b.x, y - b.y) <= b.r * 1.1) {
        if (b.code === 3) uniqueSpecials.trigger();
        else activate(b.code);
        return true;
      }
    }
    return false;
  }
  function hud(g) {
    if (!p.apex && !uniqueSpecials.manual()) return;
    g.save();
    for (const b of buttons()) {
      const { x, y, r } = b;
      const ready = b.fill >= 1 && (b.code === 3 || (!p.apex.active && (b.code === 1 || p.form >= finalStage() || p.apex.choice)));
      const col = tint[b.tag];
      disk(g, x, y + 2, r + 2, '#12132d');
      disk(g, x, y, r, b.active ? '#fff3bc' : '#515575');
      disk(g, x, y, r - 2, b.active ? '#5e3684' : '#202543');
      if (b.fill > 0) pulseArc(g, x, y, r - 1, -Math.PI / 2, TAU * b.fill - Math.PI / 2, col, 3);
      label(g, b.value, x, y - 0.17 * r, ready ? '#fff' : col, Math.round(r * 0.76), 2);
      label(g, b.text, x, y + 0.38 * r, '#ffefcd', Math.round(r * (b.text.length > 6 ? 0.5 : 0.58)), 2);
      if (!touchSkill) label(g, '[' + ['E', 'T', 'Q', 'Shift'][b.code] + ']', x, y - r - 10, '#fff', 14, 3);
    }
    g.restore();
  }
  function trainingOptions() {
    if (partners.refKey() === 'terapagos') return [];
    // O índice das Teras nas builds salvas não muda quando uma nova Mega fica disponível.
    const list = choices(true).map(stone => ({ stone, name: megaDex.stones[stone].name }));
    const old = list.length && Object.hasOwn(megaBook, list[0].stone);
    const tera = [];
    for (let i = 0; i < tint.length; i++) if (valid(i) && (partners.refKey() !== 'ogerpon' || legendPaths.masks.includes(i)))
      tera.push({ tag: i, name: 'Tera · ' + shortTag[i] });
    return [...list.map((item,i) => [3 + (old ? 0 : tera.length) + i, item.name, item]),
      ...tera.map((item,i) => [3 + (old ? list.length : 0) + i, item.name, item])];
  }
  function lab(value) {
    if (!p.training || value < 3) return;
    const opt = trainingOptions().find(([id]) => id === value)?.[2];
    if (!opt) return;
    const s = state();
    if (opt.stone) s.stone = opt.stone;
    else s.tag = opt.tag;
    transform(s, !opt.stone);
  }
  function sprite(id) {
    const entry = current();
    if (entry?.sprite && typeof library !== 'undefined' && library[entry.sprite] && good(loadClip(motion(entry.sprite).walk)))
      return entry.sprite;
    if (p?.legendSprite && p.id ===id && typeof library !== 'undefined' && library[p.legendSprite]) return p.legendSprite;
    if (p?.species?.sprite) return speciesTraits.sprite(id);
    if (p?.lineTrait && id === p.id) {
      const alternate = lineTraits.sprite(id);
      if (alternate !== id && (typeof library === 'undefined' || library[alternate])) return alternate;
    }
    if (id === 479 && p?.rotom) return 20479 + p.appliance * 10000;
    if (id === 681 && p?.bladeForm && typeof library !== 'undefined' && library[20681]) return 20681;
    const a = current();
    if (p?.pathLegend === 'ogerpon') return legendPaths.sprite(id);
    if (!a || a.effect || a.kind === 'tera' || typeof library === 'undefined') return id;
    const key = p.apex.stone === 'CharizardY' ? 20006 : id + 10000;
    if (!library[key]) return id;
    const m = motion(key);
    if (!good(loadClip(m.walk))) return id;
    return key;
  }
  // As salas suspendem o mapa, mas o tempo das transformações continua correndo.
  function returnFromRoom(fighter) {
    const gems = p.apex?.gems || [];
    const prior = current();
    if (prior) adjust(prior, -1);
    p.apex = fighter.apex;
    if (!p.apex) return;
    p.apex.gems = gems;
    p.apex.move = null;
    const a = current();
    if (a) adjust(a, 1);
    if (a?.sky) setClimate(a.sky, a.left);
    else if (prior?.sky && sky?.id === prior.sky && calledFront) {
      nextWeather = clock;
      updateClimate();
    }
  }
  return { active: current, returnFromRoom, ko, power, guard, element, shards, mega, tera, tick, activate, title, short, hint, special,
    field, paint, hud, tap, buttons, summary, trainingOptions, lab, sprite };
})();