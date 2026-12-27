// Eventos de campo que não contam como integrantes da horda. Os visitantes
// recebem os mesmos testes de interseção que os objetos quebráveis.
const oddities = (() => {
  const pace = [
    // início, intervalo inicial/final, duração da rampa, aviso, fator de dano, ritmo com Mewtwo
    [540, 12, 7, 360, 1.2, 1.2, 0],
    [420, 10, 5.5, 420, 1.05, 1.5, 0.4],
    [300, 9, 4, 480, 0.9, 1.6, 0.6],
    [240, 8, 3.6, 480, 0.85, 1.65, 0.65],
  ];
  const flavors = {
    ice: ['Granizo', 5, 9, '#87dcfc', '#ffffff'],
    sun: ['Erupção solar', 1, 1, '#ff9225', '#ffff91'],
    rock: ['Chuva de pedras', 6, 17, '#b98253', '#ffdd97'],
    water: ["Jato de água", 2, 2, '#49befe', '#c3fcff'],
    toxic: ['Nuvem tóxica', 3, 4, '#c18ae6', '#fdc9fb'],
    bolt: ['Relâmpago', 6, 8, '#ffc535', '#fffaac'],
  };
  let visitors = [], hazards = [], tutors = 0, untilAttack = 0, weatherGuest = false, tv = null;
  function reset() {
    visitors = [];
    hazards = [];
    tutors = untilAttack = 0;
    weatherGuest = seed(mapSeed, 87531) < 0.2;
    tv = seed(mapSeed, 35613) < 0.2 ? { key: null, charge: 0 } : null;
  }
  function choices(pool) {
    if (clock >= 30) pool.push(['bomb', 1.5]);
    if (clock >= 40) pool.push(['meowth', 1.2]);
    if (!tutors && clock >= 170 && clock <= 480) pool.push(['tutor', 12]);
    if (tutors === 1 && clock >= 330 && clock <= 540) pool.push(['tutor', 4]);
  }
  function spawn(kind) {
    const spot = kind === 'tutor' ? pickEventSpot(p, 300, 480)
      : kind === 'bomb' ? pickEventSpot(p, 180, 400)
      : kind === 'castform' ? pickEventSpot(p, 260, 380)
      : pickEventSpot(p, 220, 300);
    if (!spot) return false;
    const [name, life] = { tutor: ['Tutor', 75], bomb: ['Bomba', 45],
      meowth: ['Meowth', 15], castform: ['Castform', 28] }[kind];
    const o = eventMarker(kind, spot.x, spot.y, name);
    Object.assign(o, { born: clock, until: clock + life, time: 0 });
    if (kind === 'tutor') tutors++;
    if (kind === 'meowth' || kind === 'castform') {
      Object.assign(o, {
        r: kind === 'meowth' ? 16 : 18, hp: kind === 'meowth' ? 10 : 1,
        ready: 0, phase: seed(14, encounterSeq ^ mapSeed) * TAU, walk: 0, moving: true,
        id: kind === 'meowth' ? 52 : 351,
      });
      visitors.push(o);
    }
    fieldEvents.push(o);
    return true;
  }
  function lessonPrice() {
    return p.tutorTaken ? 300 : 0;
  }
  function tuition(o, dt) {
    const cost = lessonPrice();
    const affordable = (p.expedition?.coins || 0) >= cost;
    const inside = !transit && !p.dash && dist(p, o) <= 26 * unitScale + p.r;
    o.time = clamp(o.time + (inside && affordable ? dt : -dt), 0, 0.6);
    if (o.time > 0) o.until = Math.max(o.until, clock + 3);
    if (o.time < 0.6 || p.tutorOffer) return true;
    const types = p.types || [starter % 3];
    const native = partners.family().sets.flat();
    const affinity = new Set(types);
    // Tipos complementares que cobrem as fraquezas da forma em uso.
    for (let tag = 0; tag < tags.length; tag++)
      if (tag !== 6 && types.some(t => typeFactor(tag, [t]) > 1 || typeFactor(t, [tag]) > 1)) affinity.add(tag);
    const pool = lessonOptions().filter(k => !native.includes(k) && affinity.has(moveType(k)));
    const keys = weightedDraw(pool.map(k => [k, types.includes(moveType(k)) ? 2 : 1]), 2);
    if (keys.length) p.tutorOffer = { keys, cost };
    else gift(17, 50);
    journalMission('event');
    return false;
  }
  function teach() {
    if (mode !== 'play' || p.dash || transit || !p.tutorOffer || p.hp <= 0) return false;
    const { keys, cost } = p.tutorOffer;
    delete p.tutorOffer;
    offer = {
      cards: keys.map(key => ({ key, gain: 1 })),
      prize: true, ball: true, tuition: cost,
      title: 'Tutor · ' + (cost ? '₽ ' + cost : 'Aula grátis'),
    };
    renderOffer();
    return true;
  }
  function enroll(cost) {
    // O pagamento vem das moedas desta partida, descontado antes de creditar
    // o prêmio da Base. Trocas canceladas e aulas recusadas não custam nada.
    if (cost) p.expedition.tuition = cost;
    p.tutorTaken = true;
  }
  function unlock(o, id) {
    const name = id === 351 ? 'Castform' : 'Rotom';
    const known = p.newPartners?.[id];
    (p.newPartners ??= {})[id] = true;
    sfx('select');
    burst(o.x, o.y - 16, id === 351 ? 5 : 6, 47, 18);
    say(name + ' encontrado!', 2);
    scatterCoins(o, known ? [50, 50, 50] : [50, 50]);
    journalMission('event');
  }
  // Não há nova unidade na lista de inimigos, nem experiência, perseguição ou dano de contato.
  function contact(x, y, endX, endY, radius) {
    if (!visitors.length || p.training || rifts.active) return;
    const dx = endX - x, dy = endY - y;
    for (const o of visitors) {
      if (o.ready > clock || !o.hp || clock >= o.until || mazeBlocks(o)) continue;
      const cy = o.y - o.r * 0.5;
      const u = clamp(((o.x - x) * dx + (cy - y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      if ((o.x - x - dx * u) ** 2 + (cy - y - dy * u) ** 2 > (radius + o.r) ** 2) continue;
      o.ready = clock + 0.18;
      o.flash = 0.16;
      --o.hp;
      if (o.kind === 'castform') unlock(o, o.id);
      else {
        dropSupply(o.x, o.y - 6, 17, 10);
        burst(o.x, o.y - 12, 6, 16, 4);
        if (!o.hp) {
          scatterCoins(o, [50, 50, 50, 50]);
          burst(o.x, o.y, 6, 38, 16);
          say('Meowth · Pay Day!', 1.6);
          journalMission('event');
        }
      }
    }
  }
  function moveGuest(o, dt) {
    const age = clock - o.born;
    const coin = o.kind === 'meowth';
    const d = dist(o, p);
    if (!o.hp || d > 840) return false;
    if (!coin && !transit && d < o.r + p.r) {
      unlock(o, o.id);
      o.hp = 0;
      return false;
    }
    o.flash = Math.max(0, (o.flash || 0) - dt);
    const speed = coin ? (152 - 76 * clamp((d - 100) / 260, 0, 1)) * (o.flash ? 0.4 : 1) : 48;
    const head = coin ? angle(p, o) + 0.62 * Math.sin(age * 2.7 + o.phase) : o.phase + 0.8 * Math.sin(age);
    o.moving = false;
    // A primeira dobra livre define o desvio, sem atravessar cabanas ou árvores.
    for (const turn of [0, 0.65, -0.65, 1.25, -1.25, 1.8, -1.8, Math.PI]) {
      const a = head + turn;
      const x = o.x + speed * dt * Math.cos(a), y = o.y + speed * dt * Math.sin(a);
      if (!walkableEventSpot(x, y, 10)) continue;
      o.x = x; o.y = y;
      o.angle = a;
      o.moving = true;
      o.walk += dt;
      break;
    }
    return true;
  }
  function factor(stat) {
    const minutes = clock / 60, late = Math.max(0, minutes - wildGrowth.afterMinute);
    return 1 + rules().ramp * (minutes * wildGrowth[stat] +
      late * (stat === 'life' ? wildGrowth.extraLife : wildGrowth.extraHit));
  }
  function fuse(o, dt) {
    if (!o.lit) {
      if ((!transit && dist(o, p) < 44 + p.r) || en.some(e => e.hp > 0 && dist(o, e) < 44)) {
        o.lit = true;
        o.until = Infinity;
        o.beep = 0;
      }
      return true;
    }
    o.time += dt;
    if (o.time < 1.6 - 1e-8) {
      if (o.time >= fuseCues[o.beep] * 1.45 && dist(p, o) < 330) sfx('fuse', 45, o.beep++);
      return true;
    }
    if (dist(o, p) < 380) sfx('blast', 100);
    if (dist(o, p) <= 112 + p.r) damage(p, p.max * 0.2, 1, false, false, 'Bomba');
    const hit = 80 * rules().life * factor('life');
    for (const e of en)
      if (e.hp > 0 && dist(o, e) < 112 + e.r)
        damage(e, e.big ? e.max * 0.04 : hit, 1, false, false, null, o);
    burst(o.x, o.y - 5, 6, 105, 22);
    burst(o.x, o.y - 5, 1, 83, 18);
    return false;
  }
  function update(o, dt) {
    switch (o.kind) {
      case 'tutor': return tuition(o, dt);
      case 'meowth':
      case 'castform': return moveGuest(o, dt);
      case 'bomb': return fuse(o, dt);
    }
  }
  function remove(o) {
    const i = visitors.indexOf(o);
    if (i !== -1) visitors.splice(i, 1);
  }
  function theme(zone) {
    const skyType = { rain: 'bolt', sand: 'rock', snow: 'ice', sun: 'sun' }[sky?.id];
    return skyType || ['ice', 'water', 'bolt', zone ? 'toxic' : 'rock', 'toxic', 'rock', 'sun', 'rock'][biome.id];
  }
  function strike(pattern, phase, rule) {
    const zone = pattern === 'zone', line = pattern === 'line';
    const kind = theme(zone);
    const n = (line ? 5 : zone ? 2 : 3) + Math.round(phase * (zone ? 1 : 2));
    const dir = p.moving ? p.angle : runRandom() * TAU;
    const ahead = line && p.moving ? walkSpeed() * movementStrength() * 1.1 : 0;
    const side = runRandom() < 0.5 ? -1 : 1;
    const r = line ? 22 : zone ? 24 : 26;
    const base = 9 * rule[5] * factor('hit');
    const enemyHit = 17.5 * rules().life * factor('life');
    let patches = hazards.filter(h => h.zone).length;
    for (let i = 0; i < n; i++) {
      if (zone && patches++ >= 9) break;
      const a = line ? dir + Math.PI / 2 : runRandom() * TAU;
      const d = line ? (i - (n - 1) / 2) * 44 * side : i ? r + runRandom() * (zone ? 16 : 70) : 0;
      const x = p.x + Math.cos(dir) * ahead + Math.cos(a) * d;
      const y = p.y + Math.sin(dir) * ahead + Math.sin(a) * d * (line ? 1 : 0.8);
      const windup = Math.max(0.8, rule[4]) + (line ? i * 0.06 : 0);
      const at = clock + windup;
      hazards.push({ x, y, r, kind, zone, at, windup, until: at + (zone ? 6 : 0.22),
        hit: base * (zone ? 0.5 : 1), enemyHit, repeat: 0, fired: false });
    }
  }
  function dangerTick(dt) {
    const rule = pace[difficulty] || pace[1];
    const [start, initial, final, ramp] = rule;
    if (clock < start) return;
    if (!untilAttack) untilAttack = start;
    const quiet = transit || (boss && clock - boss.spawned < 4);
    const rhythm = quiet ? 0 : boss?.id === 150 ? rule[6] : boss || en.some(e => e.alpha && e.dash) ? 0.5 : 1;
    if (rhythm && clock >= untilAttack) {
      const phase = clamp((clock - start) / ramp, 0, 1);
      const roll = runRandom() * 7;
      strike(roll < 3 ? 'volley' : roll < 5 ? 'line' : 'zone', phase, rule);
      const interval = initial + (final - initial) * phase;
      untilAttack = clock + interval * (endless ? Math.max(0.55, 1 - (clock - 900) / 1500) : 1);
    } else untilAttack += dt * (1 - rhythm);
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      if (clock >= h.until) {
        hazards.splice(i, 1);
        continue;
      }
      if (clock < h.at || (h.fired && (!h.zone || h.repeat > clock || h.until - clock < 0.3))) continue;
      const [name, k, type] = flavors[h.kind];
      if (!h.fired) {
        h.fired = true;
        if (dist(p, h) < 414) sfx(h.kind === 'bolt' ? 'thunder' : 'thud', 130);
        burst(h.x, h.y, k, h.r * 1.45, 8);
        for (const enemy of en)
          if (enemy.hp > 0 && !enemy.big && dist(h, enemy) < h.r + enemy.r)
            damage(enemy, h.enemyHit, k, false, false, null, h);
      }
      if (dist(h, p) <= h.r + p.r && !transit) {
        damage(p, h.hit, k, false, false, { label: name, types: [type] });
        h.repeat = clock + 0.65;
      }
    }
  }
  function hasTV(h) {
    return !!tv && h.site === 'cottage' && !h.clinic && (!tv.key || tv.key === h.key);
  }
  function tick(dt) {
    if (p.training || rifts.active) return;
    if (weatherGuest && sky && clock >= 150 && clock >= sky.start + 15 && !transit && !boss &&
        !fieldEvents.some(e => e.kind === 'castform') && spawn('castform')) weatherGuest = false;
    if (tv) {
      const h = !transit && fieldPoints.find(o => hasTV(o) && insideCabin(o));
      if (h && !tv.key) tv.key = h.key;
      if (h && Math.hypot(p.x - h.x, p.y - h.y + 74) < 32 + p.r) {
        tv.charge += dt;
        if (tv.charge >= 1.6 - 1e-8) {
          unlock({ x: h.x, y: h.y - 74 }, 479);
          tv = null;
        }
      } else tv.charge = 0;
    }
    dangerTick(dt);
  }

  function paintTV(g, h) {
    if (!hasTV(h)) return;
    const bright = Math.floor(clock * 6) % 4;
    const box = (x, y, w, h, c) => rect(g, x, y, w, h, c);
    box(-16, -91, 32, 23, '#251930');
    box(-14, -89, 28, 19, '#866055');
    box(-12, -87, 19, 15, '#362d45');
    box(-10, -85, 15, 11, bright ? '#6cd8e0' : '#fff3ab');
    for (let j = 0; j < 4; j++) {
      box(-8 + j * 2, -90 - j * 2, 3, 2, '#a1bace');
      box(6 - j * 2, -90 - j * 2, 3, 2, '#a1bace');
      box(-9 + (bright + j * 2) % 5, -84 + j * 3, 7, 2, '#deffff');
    }
    box(9, -85, 3, 3, '#ffd680');
    box(9, -77, 3, 3, '#7eec8a');
    if (tv.charge > 0) siteProgress(g, 0, -125, Math.min(1, tv.charge / 1.6), '#8bfff3');
  }

  function paintTutor(g, o) {
    const x = o.x, y = o.y;
    const cost = lessonPrice();
    pixoval(g, x, y, 29, 9, '#1c1b3f44');
    rect(g, x - 24, y - 35, 48, 36, '#241c39');
    rect(g, x - 21, y - 29, 42, 28, '#d7ac76');
    rect(g, x - 13, y - 27, 26, 25, '#463054');
    for (let row = 0; row < 6; row++) {
      const width = 16 + row * 3;
      rect(g, x - width, y - 55 + row * 4, width * 2, 6, '#251934');
      rect(g, x - width + 2, y - 53 + row * 4, width * 2 - 4, 4, row === 5 ? '#922f44' : '#d95251');
      rect(g, x - 7 - row, y - 53 + row * 4, 14 + row * 2, 4, row === 5 ? '#eda766' : '#ffe7ae');
    }
    rect(g, x - 21, y - 13, 42, 10, '#965049');
    rect(g, x - 22, y - 17, 44, 5, '#ffcf88');
    for (const sign of [-1, 1]) {
      const left = x + (sign < 0 ? -11 : 1);
      rect(g, left, y - 22, 10, 10, '#9dc7f9');
      rect(g, left, y - 23, 10, 8, '#fffcda');
      rect(g, left + 2, y - 21, 6, 2, '#ba8459');
    }
    if (dist(o, p) < 145)
      siteCaption(g, o, cost ? 'Tutor · ₽ ' + cost : 'Tutor', 79, '#fff0aa', o.time / 0.6);
  }

  function paintBomb(g, o) {
    const x = o.x, y = o.y;
    const lit = o.lit && Math.floor(o.time * (o.time > 1 ? 16 : 9)) % 2;
    pixoval(g, x, y, 15, 4, '#22203699');
    pixoval(g, x, y - 12, 13, 13, '#1b1831');
    pixoval(g, x, y - 13, 11, 10, lit ? '#f26833' : '#414866');
    rect(g, x - 7, y - 20, 6, 3, lit ? '#ffdf72' : '#94a2be');
    rect(g, x - 4, y - 28, 8, 5, '#684454');
    rect(g, x - 2, y - 27, 4, 2, '#ffbb50');
    const n = Math.max(0, 5 - Math.floor(o.time * 3));
    for (let j = 0; j <= n; j++)
      rect(g, x + j * 2, y - 29 - Math.min(j, 3) * 2, 3, 3, '#e7ba81');
    if (o.lit) stamp(g, 'star', 6, x + 2 * n, y - 30 - Math.min(n, 3) * 2, lit ? 17 : 12, clock * 5);
  }

  function paint(g, o) {
    if (o.kind === 'bomb') paintBomb(g, o);
    else if (o.kind === 'tutor') paintTutor(g, o);
    else if (o.kind === 'meowth' || o.kind === 'castform') {
      const coin = o.kind === 'meowth';
      if (!o.hp) return true;
      pixoval(g, o.x, o.y, 15, 5, '#20183877');
      const rise = coin ? 0 : 6 + Math.sin(clock * 4) * 4;
      draw(g, o.id, o.x, o.y - rise, 39, o);
      if (coin) {
        siteProgress(g, o.x, o.y - 54, o.hp / 10);
        stamp(g, 'gem', 6, o.x, o.y - 63 + Math.sin(clock * 7) * 3, 15);
      } else stamp(g, sky?.symbol || 'star', sky?.k || 6, o.x, o.y - rise - 48, 18);
    } else return false;
    return true;
  }

  // A própria matéria do ataque se reúne no ponto de queda. Sem texto ou área vermelha.
  function paintHazards(g) {
    for (const h of hazards) {
      if (!inFieldView(h, 140)) continue;
      const [, , , tint, light] = flavors[h.kind];
      const grade = clamp((h.at - clock) / h.windup, 0, 1);
      const beat = Math.floor(clock * 16);
      const x = Math.round(h.x), y = Math.round(h.y);
      const radius = h.r;
      g.save();
      if (h.until - clock < 0.3) g.globalAlpha *= clamp((h.until - clock) / 0.3, 0, 1);
      pixoval(g, x, y, radius, radius * 0.52, grade ? '#231c3c77' : tint + '99');
      const n = lightEffects() ? 5 : 8;
      for (let j = 0; j < n; j++) {
        const a = j * TAU / n + grade * 1.8;
        const d = radius * (grade ? 1.2 + 0.53 * grade : 0.84);
        const px = x + Math.round(Math.cos(a) * d);
        const py = y + Math.round(Math.sin(a) * d * 0.72);
        const len = grade ? 4 : (h.zone ? 6 : 11) + ((j + beat) % 4);
        rect(g, px - 3, py - len, 6, len + 2, '#241736');
        rect(g, px - 2, py - len, 4, len, tint);
        rect(g, px - 2, py - len, 4, 2, light);
      }
      const lift = 110 * grade + 6;
      if (h.kind === 'bolt') {
        for (let i = 0; i < 10; i++) {
          const dx = (i + beat) % 4 - 2;
          rect(g, x + dx * 2, y - lift - i * 6, 6, 8, tint);
          rect(g, x + dx * 2, y - lift - i * 6, 3, 8, light);
        }
      } else if (h.kind === 'sun' || h.kind === 'water') {
        stamp(g, h.kind === 'sun' ? 'flame' : 'drop', h.kind === 'sun' ? 1 : 2, x, y - lift - 6, 29);
      } else if (h.kind === 'ice') {
        for (let j = -1; j <= 1; j++) {
          const dx = j * 9, dy = Math.abs(j) * 7;
          rect(g, x + dx - 4, y - lift - dy - 8, 8, 12, tint);
          rect(g, x + dx - 2, y - lift - dy - 12, 4, 18, light);
        }
      } else {
        pixoval(g, x, y - lift - 7, 12, 10, '#382138');
        pixoval(g, x, y - lift - 8, 10, 8, tint);
        rect(g, x - 6, y - lift - 14, 7, 4, light);
        if (h.kind === 'toxic') {
          for (let j = 0; j < 4; j++)
            rect(g, x + (j * 7 % 13) - 8, y - lift - 10 - (beat + j * 5) % 21, 4, 4, light);
        }
      }
      g.restore();
    }
  }
  return { reset, choices, spawn, update, remove, tick, contact, teach, enroll, paint, paintTV, paintHazards };
})();
