// Espadas da Justiça. O parceiro e a arena de cada prova pertencem à
// partida gravada, mesmo se a coleção mudar antes de assistir ao replay.
const duels = (() => {
  const roster = [
    { id: 638, name: 'Cobalion', mass: 36, move: 'Sacred Sword', biomes: [0, 5], seconds: 25, hp: 1,
      tip: 'Mantenha 30% de PV', k: 5, color: '#8bf5ff' },
    { id: 639, name: 'Terrakion', mass: 38, move: 'Sacred Sword', biomes: [7, 6], seconds: 32, hp: 0.45,
      tip: 'Derrote Terrakion', k: 4, color: '#ffbe6e' },
    { id: 640, name: 'Virizion', mass: 32, move: 'Sacred Sword', biomes: [2, 3], seconds: 26, hp: 0.7,
      tip: 'Alcance as 6 folhas', k: 0, color: '#b3ff78' },
    { id: 647, name: 'Keldeo', mass: 30, move: 'Secret Sword', k: 2, color: '#8bf5ff' },
  ];
  const swords = roster.slice(0, 3);
  const find = id => roster.find(o => o.id === id);
  const owns = id => !!find(id);
  function plan(account) {
    if (seed(mapSeed, 91863) >= 0.3) return;
    const pool = swords.filter(o => o.id !== p.id && !account.shiny[o.id]);
    if (!pool.length) return;
    const { id } = pool[Math.floor(seed(mapSeed, 92205) * pool.length)];
    return { id, again: camp.caught(id) };
  }
  function valid(cfg) {
    return cfg == null || (swords.some(s => s.id === cfg.id) && typeof cfg.again === 'boolean');
  }
  function init(cfg) {
    if (!cfg || !valid(cfg)) return;
    const o = find(cfg.id);
    p.justice = {
      ...o, stage: 'hidden', dwell: 0, kind: 'sword', key: 'sword/' + o.id, eventLabel: o.name,
      shiny: cfg.again && seed(mapSeed, 18614) < legendShinyChance,
    };
    preload(o.id);
  }
  function notes() {
    return '<h3>Espadas da Justiça</h3>' + swords.map(o => {
      const habitats = o.biomes.map(i => biomes[i].name).join(' · ');
      const icon = camp.data.shiny[o.id] ? '★ ' : camp.caught(o.id) ? '✓ ' : '';
      return '<article class="daily-event"><canvas data-buddy="' + o.id +
        '" width="108" height="98"></canvas><div><b>' + icon + o.name + '</b><small>' +
        habitats + '</small><small>' + o.tip + ' · ' + o.seconds + 's</small></div></article>';
    }).join('') + '<p>' + (camp.caught(647) ? '✓ Keldeo capturado' :
      'Vença os três duelos para receber Keldeo · ' + swords.filter(o => camp.caught(o.id)).length + '/3') + '</p>';
  }
  const waiting = () => p?.justice?.stage === 'waiting';
  const marks = () => waiting() ? [p.justice] : [];
  function paint(g) {
    if (!waiting()) return;
    const q = p.justice;
    if (!inFieldView(q, 95)) return;
    for (let i = 0; i < 48; i++) {
      const a = i * TAU / 48 + clock * 0.52;
      rect(g, q.x + Math.cos(a) * 47 - 2, q.y + Math.sin(a) * 47 - 2, 4, 4, i % 4 ? q.color : '#fff');
    }
    q.angle = angle(q, p);
    draw(g, q.id, q.x, q.y, 48, q);
    siteCaption(g, q, q.name + ' · ' + Math.ceil(q.end - clock) + 's', 91, q.color, q.stand / 1.2);
  }
  function findSpot(q) {
    for (let n = 0; n < 24; n++) {
      const dir = p.angle + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.12;
      const point = pointAlong(p, dir, 260 + 80 * seed(mapSeed, q.id + n));
      if (fitsEncounter(point, [], 34) && q.biomes.includes(biomeAt(point.x, point.y).id)) return point;
    }
  }
  function tick(dt) {
    const q = p.justice;
    if (!q || q.stage === 'done' || clock < 100 || rifts.active) return;
    const maze = p.sectorMaze;
    const insideMaze = maze && Math.abs(p.x - maze.x) < 80 && Math.abs(p.y - maze.y) < 80;
    const free = !transit && !boss && !p.roam?.body && !insideMaze && !defense && !visit && !p.hidden;
    const latest = nextBoss - q.seconds - 8;
    if (q.stage === 'hidden') {
      q.dwell = free && q.biomes.includes(biome.id) ? q.dwell + dt : 0;
      if (q.dwell < 6 || latest - clock < 15 || q.retry > clock) return;
      const spot = findSpot(q);
      if (!spot) { q.retry = clock + 1; return; }
      Object.assign(q, spot, { stage: 'waiting', end: Math.min(clock + 40, latest), stand: 0 });
      burst(q.x, q.y, q.k, 50, 14);
      say(q.name + ' · ' + q.tip, 2);
      sfx('whoosh');
    }
    if (!waiting()) return;
    if (clock >= Math.min(q.end, latest) || boss) {
      q.stage = 'done';
      clearEventPin(q);
      return;
    }
    q.stand = free && dist(p, q) < 48 ? q.stand + dt : Math.max(0, q.stand - dt * 0.5);
    if (q.stand >= 1.2 - 1e-8 && free && !p.dash && !p.lunge && !p.specialCharge && !p.bladeChain) enter(q);
  }
  function enter(q) {
    clearEventPin(q);
    q.stage = 'fight';
    q.end = clock + q.seconds;
    q.count = 0;
    q.mark = null;
    rifts.visit({ duel: true });
    p.y = 28;
    const e = boss = spawnWild(true, -Math.PI / 2, 112, q.id);
    const minutes = Math.max(0, (clock - 240) / 60);
    const factor = (1 + minutes * 0.75) * [0.65, 0.8, 1, 1.25][difficulty] * q.hp;
    e.hp = e.max = Math.round(bossProfiles[q.id][1] * factor);
    e.rushDamage = 1 + minutes * 0.09;
    Object.assign(e, { name: q.name, shiny: q.shiny, mass: q.mass, move: q.move, index: 7, spawned: clock });
    arm(e);
    if (q.id === 640) mark(q);
    burst(e.x, e.y, q.k, 52, 19);
    say(q.tip, 2.1);
    sfx('thunder');
  }
  function mark(q) {
    const offset = seed(mapSeed, q.count + 32667) * TAU;
    for (let i = 0; i < 9; i++) {
      const spot = pointAlong({ x: 0, y: 0 }, offset + i * 2.4, 124 + 32 * seed(q.count, i + mapSeed));
      if (dist(p, spot) > 120 && (i > 5 || dist(spot, boss) > 48)) { q.mark = spot; return; }
    }
  }
  function fight(room) {
    const q = p.justice;
    rifts.bound(boss);
    const alive = p.hp > 0;
    if (!alive || boss.hp <= 0) return finish(room, alive);
    if (q.id === 638 && p.hp < 0.3 * p.max) return finish(room, false);
    if (q.id === 640 && q.mark && dist(p, q.mark) <= 24 + p.r) {
      burst(q.mark.x, q.mark.y, 0, 21, 7);
      sfx('coin');
      if (++q.count === 6) return finish(room, true);
      mark(q);
    }
    if (clock >= q.end) finish(room, q.id === 638);
  }
  function finish(room, success) {
    const q = p.justice;
    q.stage = 'done';
    q.mark = null;
    if (success && boss.hp > 0) {
      kills++;
      journalKO(boss);
      battleForms.ko(boss);
    }
    // A duração do duelo conta para a próxima onda. A janela de início
    // termina com oito segundos de folga antes do próximo chefe.
    room.saved.clock = clock;
    rifts.leave(p.hp <= 0);
    if (success) {
      const gift = progressAllowed() && camp.sword(q.id, q.shiny);
      say((q.shiny ? '★ ' : '') + q.name + (gift ? ' e Keldeo capturados!' : ' capturado!'), 2.6);
      burst(p.x, p.y, q.k, 72, 24);
      sfx('coin');
    } else {
      say(q.name + ' foi embora', 1.75);
      sfx('whoosh');
    }
  }
  function colors() {
    return p.justice.id === 638 ? ['#152945', '#32516b', '#5086a3', '#90e5f1', '#edfaff'] :
      p.justice.id === 639 ? ['#301f33', '#693d3c', '#a05f46', '#e39a5b', '#ffed99'] :
      ['#162e36', '#22504c', '#3a8264', '#93d87b', '#e1ff95'];
  }
  function decor(g) {
    const q = p.justice;
    for (let i = 0; i < 72; i++) {
      const dir = TAU * i / 72;
      rect(g, 199 * Math.cos(dir) - 2, 199 * Math.sin(dir) - 2, 5, 5, i % 6 ? q.color : '#fff');
    }
    if (!q.mark) return;
    const { x, y } = q.mark;
    pixoval(g, x, y, 26, 26, '#123444');
    pixoval(g, x, y, 24, 24, '#82f278');
    pixoval(g, x, y, 20, 20, '#185344');
    stamp(g, 'leaf', 0, x, y - Math.sin(clock * 6) * 4, 30);
    if (Math.abs(x - p.x) > W / 2 - 44 || Math.abs(y - p.y) > H / 2 - 60) {
      const dir = angle(p, q.mark);
      arrowOnMap(g, p.x + Math.cos(dir) * 70, p.y + Math.sin(dir) * 70, dir, 1.9, '#b3ff78');
    }
  }
  function hud(g) {
    const q = p.justice;
    const text = q.id === 638 ? 'PV ≥ 30%' : q.id === 639 ? 'Nocaute' : 'Folhas ' + q.count + '/6';
    objectiveHud(g, text + ' · ' + Math.ceil(q.end - clock) + 's', (q.end - clock) / q.seconds, q.color);
  }
  // Uma fase por espada, tanto no duelo quanto nos Anéis de Hoopa.
  function arm(e) {
    const { k, move } = find(e.id);
    e.sword = {
      burst: clock + 1.3, ring: clock + 2.5, sweep: clock + 3, charge: clock + 2, next: clock + (e.id === 639 ? 7 : 6),
    };
    e.legend = { hue: k, moves: [move], stage: 0, gates: [], opens: clock, zones: [], queue: [], nextSpecial: Infinity };
  }
  function blades(e, count, dir, power, delay) {
    for (let j = 0; j < count; j++) {
      const offset = (j - (count - 1) / 2) * 116;
      const start = pointAlong(pointAlong({ x: 0, y: 0 }, dir + Math.PI / 2, offset), dir, -440);
      legendBeam(e, start, dir, e.move, power, delay, 0.4, 24, 880);
    }
  }
  function ultimate(e, s) {
    const dir = angle(e, p);
    warn(e.name + ' · ' + e.move, 1.3);
    if (e.id === 639) {
      legendZone(e, 'blast', e.move, 30, 2.4, 0.23,
        { rule: 'far', spots: [{ x: e.x, y: e.y }], radius: 192 });
      s.next = clock + 15;
    } else if (e.id === 647) {
      legendBeam(e, e, dir, e.move, 26, 1.25, 1.45, 45, 510, 3.4);
      afterLegend(e, 1.65, () => legendRing(e, dir, 14, 17, 156));
      s.next = clock + 11;
    } else {
      const steel = e.id === 638;
      const many = steel ? 5 : 4;
      const power = steel ? 22 : 18;
      blades(e, many, dir, power, steel ? 1.3 : 1.1);
      afterLegend(e, steel ? 1.6 : 1.2, () => blades(e, many, dir + Math.PI / 2, power, steel ? 1.2 : 1.1));
      s.next = clock + (steel ? 14 : 13);
    }
    s.stop = clock + (e.id === 639 ? 2.4 : 1.2);
  }
  function charge(e, count) {
    const s = e.sword, fast = e.id === 640;
    const dir = angle(e, p), delay = fast ? 0.7 : 0.9;
    const speed = fast ? 560 : 460;
    const until = clock + delay + Math.min(0.47, (dist(p, e) + 74) / speed);
    s.dash = { dir, at: clock + delay, until, count, speed };
    legendBeam(e, e, dir, 'Investida', fast ? 16 : 20, delay, 0.18, fast ? 36 : 44, (until - clock - delay) * speed);
  }
  function move(e, dt) {
    const s = e.sword, dir = angle(e, p), d = dist(e, p);
    const steel = e.id === 638, stone = e.id === 639, leaf = e.id === 640;
    e.angle = dir;
    if (s.dash) {
      const dash = s.dash;
      e.moving = clock >= dash.at;
      e.angle = dash.dir;
      tickPose(e, dt);
      if (clock < dash.at) return;
      e.x += dt * dash.speed * Math.cos(e.angle);
      e.y += dt * dash.speed * Math.sin(e.angle);
      rifts.bound(e);
      if (clock >= dash.until) {
        s.dash = null;
        if (dash.count > 1) charge(e, dash.count - 1);
      }
      return;
    }
    if (clock >= s.next) ultimate(e, s);
    if (clock < s.stop) {
      e.moving = false;
      tickPose(e, dt);
      return;
    }
    if (!stone && clock >= s.charge && s.next - clock > 2.8) {
      charge(e, leaf ? 3 : 2);
      s.charge = clock + (leaf ? 3.6 : 5.6);
      return;
    }
    if (clock >= s.burst) {
      if (steel || stone) legendMarks(e, stone ? 5 : 4, stone ? 20 : 18, stone ? 28 : 30, stone ? 140 : 120);
      else legendFan(e, 'Rajada', 5, 14, 120, 0.9, 0.6);
      s.burst = clock + (steel ? 4.8 : stone ? 3.8 : 3.4);
      attack(e, dir, 1, () => {});
    }
    if (clock >= s.ring) {
      if (steel) legendRing(e, dir, 14, 16, 64, 'Metal');
      else if (stone) legendMark(e, e, 104, 1.3, 24, 'Impacto');
      else if (!leaf) legendRing(e, dir, 10, 15, 134, 'Cascata');
      s.ring = clock + (steel ? 4.2 : 5.2);
    }
    if (stone && clock >= s.sweep) {
      for (let i = 0; i < 10; i++) {
        const point = pointAlong(p, i * TAU / 10, 140);
        legendZone(e, 'trail', 'Rock Tomb', 16, 1, 3, { ...point, radius: 26 });
      }
      s.sweep = clock + 9;
    }
    const desired = stone ? 0 : steel ? 140 : 220;
    const speed = foeSpeed(e) * (stone ? 0.7 : steel ? 0.8 : 1.1);
    const along = stone ? 1 : clamp((d - desired) / 26, -0.75, 1);
    e.moving = Math.abs(along) > 0.05;
    if (e.moving) {
      e.x += along * speed * dt * Math.cos(dir);
      e.y += along * speed * dt * Math.sin(dir);
    }
    if (d < e.r + p.r) basicHit(e);
    tickPose(e, dt);
  }
  return { roster, owns, plan, valid, init, notes, marks, paint, tick, fight, colors, decor, hud, arm, move };
})();
