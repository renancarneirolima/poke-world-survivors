// Encontros opcionais. O mundo fica em suspenso e as técnicas da arena usam
// o mesmo passo, controles e relógio interno do combate em campo aberto.
const rifts = (() => {
  const radius = 324, hold = 0.33;
  const lineups = [
    { at: 240, kind: 'rift' }, { at: 490, kind: 'raid' },
    { at: 620, kind: 'rift' }, { at: 790, kind: 'raid', daily: true },
  ];
  const crystals = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
  const raidGates = [[0.8], [0.7, 0.35], [0.75, 0.45, 0.3]];
  const aura = {
    rift: ['#211844', '#422669', '#8153be', '#d596ff', '#fff3ff'],
    raid: ['#102844', '#244075', '#408bba', '#7be2ee', '#ecffff'],
  };
  let day, next, portal, room, floorImage, visits;

  function reset() {
    next = 0;
    room = portal = floorImage = null;
    // A espécie vem da fita, não da coleção atual de quem assiste.
    visits = [];
    if (p.ultraGate) visits.push({ from:350, until:468, slot:8, gate:ultraHunt.gate(p.ultraGate) });
    if (p.festival) visits.push({ from:688, until:776, slot:9, gate:festivalFights.gate(p.festival) });
    // A data vai para a fita. Um replay assistido no dia seguinte conserva a raid.
    day = p.watching ? playback?.run.riftDay : daily.day ?? daily.today();
    if (tape) { tape.riftDay = day; tape.domains = true; }
  }
  function marks() {
    return portal ? [portal] : [];
  }
  function scheduleAt(i) {
    return i < 4 ? lineups[i].at + Math.floor(seed(mapSeed, 36140 + i) * 21) - 10
      : 990 + (i - 4) * 146;
  }
  function location(i) {
    const turn = TAU * seed(mapSeed, 1098 + i);
    for (let j = 0; j < 80; j++) {
      const point = pointAlong(p, turn + j * 2.39996, 200 + j * 3);
      if (!fitsEncounter(point, [], 37)) continue;
      // O cabeçalho do portal também fica fora da copa e da parede norte.
      if (!landmarkSpace(point.x, point.y - 45) && !landmarkSpace(point.x, point.y + 34))
        return point;
    }
    return null;
  }
  function arrival(index, point) {
    const entry = lineups[index] || { kind: index % 2 ? 'raid' : 'rift' };
    const raid = entry.kind === 'raid', key = entry.daily ? day : mapSeed;
    const draw = (choices, offset) => choices[Math.floor(seed(key, 14040 + index * 7 + offset) * choices.length)];
    // Uma fita anterior às novas fendas ainda usa o sorteio original.
    const classic = p.watching && !playback.run.domains;
    const roster = raid ? [...trios.flat(), ...mythicals] : classic ?
      trios.filter((group) => group[0].id !== threatFor(2).id).flat() : domains.draws();
    let spec = draw(roster.filter((foe) => !p.pressure || foe.id !== p.id), 1), type = draw(crystals, 3);
    const lap = Math.max(0, Math.floor((index - 2) / 2));
    let stars = raid ? (entry.daily ? draw([5, 6, 7], 4) : Math.min(7, 3 + draw([0, 1], 4) + lap)) : 0;
    const quest = raid && legendQuests.raid(index,day,stars);
    if (quest) {
      stars = quest.stars;
      if (quest.spec) { spec = quest.spec; type = quest.type; }
    }
    preload(spec.id);
    if (spec.id === 380) preload(381);
    return {
      ...point, index, spec, type, kind: entry.kind, stars, lap, daily: !!entry.daily,
      eventLabel: quest?.label || (raid ? (entry.daily ? 'Raid do dia ' : 'Tera Raid ') + stars + '★' : 'Fenda lendária'),
      key: 'rift/' + index, until: clock + 62, charge: 0,
    };
  }
  function expire() {
    if (waypoint === portal) waypoint = null;
    portal = null;
  }
  function tick(dt) {
    if (p.training || !Number.isInteger(day)) return;
    if (portal && clock >= portal.until) expire();
    if (!portal && !boss && !transit && (next < 4 || endless) && clock >= scheduleAt(next)) {
      const point = location(next);
      if (!point) return;
      portal = arrival(next++, point);
      sfx('whoosh');
      say(portal.eventLabel, 1.75);
    }
    // Uma janela entre as fendas comuns. Nunca adie uma entrada da campanha.
    if (!portal && !boss && !transit && visits.length) {
      while (visits.length && clock >= visits[0].until) visits.shift();
      const visit = visits[0];
      if (visit && clock >= visit.from) {
        if (!visit.gate) { visits.shift(); return; }
        const point = location(visit.slot);
        if (!point) return;
        portal = {
          ...point, ...visit.gate, kind:'rift', key:'visit/'+visit.slot, bonus:true,
          index:visit.slot, until:Math.min(visit.until,clock+62), charge:0, lap:0,
        };
        visits.shift();
        preload(portal.spec.id);
        sfx('whoosh');
        say(portal.eventLabel,1.75);
      }
    }
    if (!portal) return;
    const open = !boss && !transit && !p.dash && !p.lunge && !p.flight && !p.hidden &&
      !p.moving && !p.specialCharge && !p.bladeChain && dist(p, portal) < 28;
    portal.charge = open ? portal.charge + dt : 0;
    if (portal.charge >= hold) enter(portal);
  }

  // Preserva os objetos originais: inimigos, tiros e efeitos atrasados têm
  // referências uns aos outros. A sala recebe só uma cópia de combate do parceiro.
  function stash() {
    const saved = {
      clock, p, en, boss, shots, loot, traps, zones, sparks, rings, numbers, magnet, shake,
      delayed, effects, embers, links, wisps, blast, tension, props, fieldPoints, fieldDrops,
      visit, defense, activeMission, waypoint, fieldEvents, sky, calledFront, nextWeather, weatherPulse,
      msg, msgUntil, urgent, messages,
    };
    en = []; shots = []; loot = []; traps = []; zones = []; sparks = []; rings = []; numbers = [];
    delayed = []; effects = []; embers = []; links = []; wisps = [];
    props = []; fieldPoints = []; fieldDrops = []; fieldEvents = [];
    boss = blast = visit = defense = activeMission = waypoint = sky = calledFront = null;
    magnet = nextWeather = weatherPulse = Infinity;
    shake = 0;
    resetFeedback();
    resetTension();
    p = {
      ...p, x: 0, y: 0, angle: -Math.PI / 2, glideX: 0, glideY: 0, moving: false,
      apex: p.apex ? { ...p.apex, active: p.apex.active && { ...p.apex.active }, gems: [], move: null } : undefined,
      specialPulses: [], toxicSteps: 0, specialCharge: null, bladeChain: null, specialBuffered: null,
      cast: null, sectorMaze: null, jet: null, dash: null, lunge: null, nextLunges: [], buddy: null,
      inv: 1.5, recentHits: [], popups: [], skillPose: null, specialField: null, bladeSlash: null,
      cooldowns: { ...p.cooldowns }, buffs: { ...p.buffs }, fires: [], patches: [], moveFields: [],
      ongoingMoves: [], orbitState: null, roar: null, lastTrail: null, siphons: {},
      fusion: p.fusion ? { ...p.fusion, fields: [] } : null,
    };
    if (p.talent) {
      p.talent = { ...p.talent, stats: { ...p.talent.stats }, x:p.x, y:p.y };
      familyKits.event('room', true);
    }
    const amount = Object.getOwnPropertyDescriptor(saved.p, 'amount');
    if (amount) Object.defineProperty(p, 'amount', amount);
    return saved;
  }
  function restore(saved, fallen) {
    const fighter = p;
    ({
      clock, p, en, boss, shots, loot, traps, zones, sparks, rings, numbers, magnet, shake,
      delayed, effects, embers, links, wisps, blast, tension, props, fieldPoints, fieldDrops,
      visit, defense, activeMission, waypoint, fieldEvents, sky, calledFront, nextWeather, weatherPulse,
      msg, msgUntil, urgent, messages,
    } = saved);
    battleForms.returnFromRoom(fighter);
    legendPaths.restore(fighter);
    legendTraits.restore(fighter);
    if (fighter.species) speciesTraits.restore(fighter);
    if (fighter.lineTrait) lineTraits.restore(fighter);
    p.hp = fallen ? Math.max(1, Math.round(p.max * 0.3)) : Math.min(p.max, fighter.hp);
    p.revive = fighter.revive;
    if (p.rotom) p.appliance = fighter.appliance;
    if (fighter.talent) {
      p.talent = fighter.talent;
      p.talent.x = p.x;
      p.talent.y = p.y;
      familyKits.event('room', false);
    }
    p.ult = fighter.ult;
    p.ultDuration = fighter.ultDuration;
    p.manualLunges = fighter.manualLunges;
    p.inv = Math.max(p.inv, 1.65);
    p.flash = 0;
  }
  function enter(gate) {
    expire();
    const saved = stash();
    const raid = gate.kind === 'raid';
    const duration = raid ? 90 + (gate.stars - 3) * 10 : 90;
    const span = gate.spec.id===1024 ? 150 : gate.spec.festival ? 120 : duration;
    room = { saved, gate, duration:span, end: clock + span };
    p.y = 100;
    boss = spawnChief(gate.spec, 7, -Math.PI / 2, 200);
    if (!gate.bonus) {
      const base = [3100, 5800, 8700, 12200][gate.index] || (15500 * 1.45 ** Math.min(30, gate.lap));
      boss.hp = boss.max = Math.round(base * rules().life * (raid ? 0.8 + 0.05 * (gate.stars - 3) : 1));
      boss.contact = (18 + 3 * Math.min(6, gate.index)) * (1 + gate.lap * 0.09);
    }
    boss.r = Math.round(boss.r * (raid ? 1.36 : 1.09));
    if (gate.spec.domain) room.guardians = domains.open(gate, boss);
    if (raid) {
      boss.types = [gate.type];
      boss.raid = {
        type: gate.type, gates: raidGates[gate.stars < 5 ? 0 : gate.stars < 7 ? 1 : 2],
        count: 0, shield: 0, strength: 0, vulnerable: -1,
      };
      if (boss.id===1024) {
        boss.raid.gates=[.8,.55,.3];
        boss.name += ' · Estelar';
      } else boss.name += ' · ' + tags[gate.type];
    }
    sfx('thunder');
    burst(0, p.y, raid ? 2 : 3, 55, 18);
  }
  function bound(o) {
    const edge = (room?.gate.duel ? 200 : radius) - Math.max(10, Math.min(o.r || 10, 30));
    const d = Math.hypot(o.x, o.y);
    if (d <= edge) return;
    o.x *= edge / d;
    o.y *= edge / d;
  }
  function guard(e, damage, type) {
    const a = e.raid;
    if (a.shield > 0) {
      const tera = typeof battleForms !== 'undefined' && battleForms.element() === type;
      const advantage = tera || typeFactor(type, e.types) > 1;
      a.shield = Math.max(0, a.shield - damage * (advantage ? 2 : 1));
      e.flash = 0.1;
      if (!a.shield) {
        a.vulnerable = clock + 3;
        e.stunUntil = clock + 1.5;
        e.brace = e.cast = null;
        clearBossAttacks(e);
        burst(e.x, e.y, paintType[a.type], 64, 32);
        sfx('superHit');
      }
      // O escudo não deixa o chefe cair antes da quebra.
      return Math.min(e.hp - 1, Math.round(damage * (advantage ? 0.25 : 0.1)));
    }
    if (a.vulnerable > clock) damage = Math.round(damage * 1.5);
    const threshold = Math.ceil(e.max * a.gates[a.count]);
    if (a.count < a.gates.length && e.hp - damage <= threshold) {
      a.count++;
      a.shield = a.strength = Math.round(e.max * (0.08 + 0.015 * room.gate.stars));
      e.legend.stage = Math.min(2, a.count);
      e.legend.nextSpecial = clock + 2;
      burst(e.x, e.y, 2, 74, 21);
      sfx('whoosh');
      return Math.max(0, e.hp - threshold);
    }
    return damage;
  }
  function finish(won, fallen) {
    const { saved, gate } = room;
    const prizeDrops = fieldDrops, candy = loot;
    const name = room.guardians?.length === 2 ? 'Latias e Latios' : boss.name;
    if (won && room.guardians) for (const foe of room.guardians) camp.knockout(foe);
    // Na campanha solo, o presente do Festival das Lanternas é por participar.
    if (gate.spec.gift && !won && p.expedition && progressAllowed()) p.expedition.foes[boss.id] = 1;
    room = floorImage = null;
    restore(saved, fallen);
    if (won) {
      if (gate.spec.ultra) ultraHunt.win(gate);
      if (!gate.bonus) legendPaths.advance(gate.kind === 'raid' ? 'raids' : 'rifts');
      if (gate.kind === 'raid' && gate.stars >= 7) legendPaths.advance('stellar');
      if (gate.kind === 'raid') legendQuests.raidWon(gate);
      // Doces e prêmios voltam para os pés do parceiro, não para o centro da arena.
      for (const item of prizeDrops) dropSupply(p.x, p.y, item.kind, item.value);
      for (const drop of candy) loot.push({ ...drop, x: p.x, y: p.y, pull: true });
      grantPrize(gate.eventLabel + ' · ' + name);
      if (typeof battleForms !== 'undefined') {
        if (gate.kind === 'raid') battleForms.tera(gate.type);
        else battleForms.mega();
      } else gift(17, gate.kind === 'raid' ? gate.stars * 50 : 200);
      say(gate.eventLabel + ' vencida!', 2);
      sfx('pickup');
    } else {
      say(fallen ? 'Resgate · 30% dos PV' : gate.eventLabel + ' · Tempo esgotado', 2);
      sfx('whoosh');
    }
    burst(p.x, p.y, gate.kind === 'raid' ? 2 : 3, 58, 20);
  }
  function visitRoom(gate) {
    room = { saved: stash(), gate, visit:true, duration:100, end:clock+100 };
    floorImage = null;
  }
  function leaveRoom(fallen) {
    const {saved}=room;
    room = floorImage = null;
    restore(saved, fallen);
  }
  function roomColors() {
    if (room.gate.rush) return rush.colors();
    if (room.gate.duel) return duels.colors();
    return room.visit ? expeditions.colors(room.gate.i) : room.gate.spec?.colors || aura[room.gate.kind];
  }
  function fight() {
    bound(p);
    if (room.gate.rush) return rush.tick();
    if (room.gate.duel) return duels.fight(room);
    if (room.visit) return expeditions.step(room);
    if (room.guardians) {
      if (room.guardians.length === 2) domains.separate(room.guardians);
      for (const foe of room.guardians) bound(foe);
      if (boss.hp <= 0) boss = room.guardians.find(e => e.hp > 0) || boss;
    } else bound(boss);
    const fallen = p.hp <= 0;
    if (fallen || boss.hp <= 0 || clock >= room.end) finish(!fallen && boss.hp <= 0, fallen);
  }

  // A arena é um único mosaico de 2 × 2. O fundo e as lajes são estáticos,
  // só as fagulhas, o brilho dos cristais e a barreira do chefe mudam.
  function crystal(g, x, y, size, colors) {
    for (let i = -5; i <= 5; i++) {
      const w = Math.ceil((6 - Math.abs(i)) * size * 0.7);
      rect(g, x - w, y + i * size, w * 2, size, colors[1]);
      if (w > 1) {
        rect(g, x - w + 1, y + i * size, w - 1, size, i <= 1 ? colors[4] : colors[2]);
        rect(g, x, y + i * size, w - 1, size, i <= 0 ? colors[3] : colors[1]);
      }
    }
  }
  function makeFloor(colors) {
    const n = radius / 2, center = n + 16;
    const tile = cv(center * 2), g = tile.getContext('2d');
    for (let y = -n - 7; y <= n + 7; y++) {
      const h = Math.round(Math.sqrt((n + 7) ** 2 - y * y));
      const w = Math.round(Math.sqrt(Math.max(0, n * n - y * y)));
      rect(g, center - h, center + y + 8, h * 2, 1, colors[1]);
      rect(g, center - h, center + y, h * 2, 1, colors[2]);
      rect(g, center - w, center + y, w * 2, 1, colors[1]);
    }
    for (let y = -7; y <= 7; y++) {
      for (let x = -8; x <= 8; x++) {
        const dx = x * 21 + (y % 2) * 10, dy = y * 20;
        if (Math.hypot(dx, dy) > n - 13) continue;
        const a = center + dx - 10, b = center + dy - 10;
        rect(g, a, b, 20, 19, seed(x, y) > 0.6 ? '#ffffff0b' : '#00000013');
        rect(g, a, b, 20, 1, '#ffffff13');
        rect(g, a, b + 18, 20, 1, '#040a243f');
        rect(g, a + seed(y, x) * 13, b + 2 + seed(x, y) * 14, 3, 1, '#ffffff19');
      }
    }
    for (const r of [38, 42, 127, 151, n + 1]) {
      for (let y = -r; y <= r; y++) {
        const x = Math.round(Math.sqrt(r * r - y * y));
        for (const side of [-1, 1]) {
          const c = r === n + 1 ? colors[3] : colors[2];
          rect(g, center + side * x, center + y, 1, 1, c);
          rect(g, center + y, center + side * x, 1, 1, c);
        }
      }
    }
    for (let i = 0; i < 24; i++) {
      const a = TAU * i / 24, x = center + Math.cos(a) * (n + 4), y = center + Math.sin(a) * (n + 4);
      crystal(g, x, y - 5, i % 3 ? 1 : 2, colors);
      rect(g, center + Math.cos(a) * 139 - 2, center + Math.sin(a) * 139 - 2, 4, 4, colors[3]);
    }
    crystal(g, center, center, 4, colors);
    return tile;
  }
  function floor(g, l, u) {
    if (room.gate.rush) return rush.floor(g, l, u);
    const colors = roomColors();
    rect(g, l, u, W, H, colors[0]);
    floorImage ??= makeFloor(colors);
    const side = room.gate.duel ? Math.round(floorImage.width * 200 / radius) : floorImage.width;
    g.drawImage(floorImage, -side, -side, side * 2, side * 2);
    for (let i = 0; i < (lightEffects() ? 16 : 40); i++) {
      const f = (clock * 0.47 + seed(i, 27)) % 1;
      const a = TAU * seed(i, 66), reach = radius + 7 + 100 * seed(i, 50);
      rect(g, Math.cos(a) * reach, Math.sin(a) * reach - f * 25, 3, 3, colors[f < 0.5 ? 2 : 3]);
    }
    if (room.gate.duel) return duels.decor(g);
    if (room.visit) return expeditions.decor(g);
    if (boss.raid) {
      const r = boss.r;
      const x = boss.x, y = boss.y - r;
      const color = tones[paintType[boss.raid.type]];
      crystal(g, x, y - r * 1.95 - 5 * Math.sin(clock * 5), 2, color);
      if (boss.raid.shield > 0) {
        for (let j = 0; j < 14; j++) {
          const a = j * TAU / 14 + clock * 1.4;
          crystal(g, x + r * Math.cos(a) * 1.8, y + r * Math.sin(a) * 1.75, 1, color);
        }
      }
    }
  }
  function paint(g) {
    const o = portal;
    if (!o || !inFieldView(o, 92)) return;
    const colors = o.bonus ? o.spec.colors : aura[o.kind], x = o.x, y = o.y;
    pixoval(g, x, y + 3, 37, 12, '#110f2d77');
    pixoval(g, x, y, 32, 10, colors[1]);
    pixoval(g, x, y, 25, 8, colors[2]);
    if (o.kind === 'rift') {
      pixoval(g, x, y - 27, 22, 30, colors[1]);
      pixoval(g, x, y - 27, 19, 27, colors[3]);
      pixoval(g, x, y - 27, 15, 24, colors[0]);
    } else {
      crystal(g, x - 14, y - 15, 3, colors);
      crystal(g, x + 14, y - 15, 3, colors);
    }
    crystal(g, x, y - 26 + Math.sin(clock * 4) * 3, o.kind === 'rift' ? 2 : 5, colors);
    for (let i = 0; i < 10; i++) {
      const a = clock * 2 + TAU * i / 10;
      rect(g, x - 2 + Math.cos(a) * 27, y - 29 + Math.sin(a) * 28, 4, 4, colors[i % 2 ? 3 : 4]);
    }
    if (dist(p, o) < 150) siteCaption(g, o, o.eventLabel, 77, colors[4], o.charge / hold);
  }
  function pin(g, o, x, y, large) {
    const color = aura[o.kind], r = large ? 10 : 5;
    pixoval(g, x, y, r, r, color[2]);
    if (o.kind === 'raid') crystal(g, x, y, large ? 2 : 1, color);
    else {
      pixoval(g, x, y, r * 0.7, r * 0.85, color[3]);
      pixoval(g, x, y, r * 0.4, r * 0.6, color[0]);
    }
  }
  function map(g, b) {
    const r = Math.min(b.w, b.h) / 2 - 4, s = r / (room.gate.duel ? 200 : radius);
    const colors = roomColors();
    rect(g, b.x, b.y, b.w, b.h, colors[0]);
    disk(g, b.X, b.Y, r, colors[3]);
    disk(g, b.X, b.Y, r - 2, colors[1]);
    if (room.gate.duel && p.justice.mark) disk(g, b.X + p.justice.mark.x * s, b.Y + p.justice.mark.y * s, 4, '#baff69');
    if (room.visit) for (const e of en) disk(g, b.X+e.x*s,b.Y+e.y*s,2,'#ff7264');
    if (boss) disk(g, b.X + boss.x * s, b.Y + boss.y * s, b.w > 200 ? 8 : 4, '#ff6863');
    arrowOnMap(g, b.X + p.x * s, b.Y + p.y * s, p.angle, b.w > 200 ? 2 : 1, '#ffffff');
  }
  function shieldBar(g, e, x, y, w) {
    const a = e.raid;
    for (const t of a.gates) rect(g, x - w / 2 + t * w - 1, y, 2, 5, '#fff6d2');
    if (!(a.shield > 0)) return;
    rect(g, x - w / 2 - 1, y + 6, w + 2, 6, '#151936');
    rect(g, x - w / 2, y + 7, w * a.shield / a.strength, 4, '#8cfaff');
  }
  function hud(g) {
    if (room.gate.rush) return rush.hud(g);
    if (room.gate.duel) return duels.hud(g);
    if (room.visit) return expeditions.hud(g,room);
    const left = Math.max(0, room.end - clock);
    const a = boss?.raid;
    const name = a?.shield > 0 ? 'Escudo ' + tags[a.type] :
      a?.vulnerable > clock ? 'Vulnerável' : room.gate.eventLabel;
    objectiveHud(g, name + ' · ' + Math.ceil(left) + 's', left / room.duration, aura[room.gate.kind][3]);
  }
  return {
    reset, marks, tick, fight, paint, pin, map, hud, guard, floor, shieldBar, bound,
    visit:visitRoom, leave:leaveRoom,
    get pair() {
      const group = room?.guardians;
      return group?.length === 2 && group[0].hp>0 && group[1].hp>0 ? group : null;
    },
    get active() { return !!room; },
    get time() { return room && !room.gate.rush && !room.gate.duel ? room.saved.clock : clock; },
  };
})();
