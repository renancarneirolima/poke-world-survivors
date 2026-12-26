// A clareira e a escavação se abrem no próprio terreno. A horda, o relógio,
// os objetos e o jogador continuam no mundo original durante toda a visita.
const secretArea = (() => {
  const clearing = {
    name: 'Clareira secreta',
    tint: 0,
    first: 1.5,
    gap: 3.6,
    rustle: 1.2,
    stay: 7,
    locals: [191, 187, 273, 43, 46, 285, 188, 44, 274, 286, 189, 45, 275],
    rate: 0.45,
    lucky: [
      [440, 80, 12],
      [113, 15, 24],
      [242, 5, 40],
    ],
    finds: [
      ['ball', 40],
      ['coins', 28],
      ['level', 17],
      ['stone', 15],
    ],
  };
  const mine = {
    name: 'Subterrâneo',
    tint: 3,
    first: 1.2,
    gap: 2.4,
    rustle: 0.9,
    stay: 3.2,
    locals: [27, 74, 328, 104, 299, 303, 302, 75, 105, 28, 185, 76, 213],
    rate: 0.5,
    lucky: [
      [50, 75, 8],
      [51, 25, 20],
    ],
    finds: [
      ['xp', 40],
      ['coins', 28],
      ['level', 12],
      ['stone', 12],
      ['amber', 8],
    ],
  };
  const radius = 145 * unitScale;
  let gate = null,
    next = Infinity,
    roll;
  function due(key) {
    return seed(key, 34901) < 0.45 ? 170 + Math.round(390 * seed(key, 34902)) : Infinity;
  }
  function reset() {
    gate = null;
    next = due(mapSeed);
    let draw = 0;
    roll = () => seed(mapSeed ^ 98401, ++draw);
  }
  function marks() {
    return gate ? [gate, ...gate.finds] : [];
  }
  function ahead() {
    return bossTimes.find((t) => t >= clock) ?? Infinity;
  }
  function open() {
    // Procure à frente, em terra livre e sem encobrir casas, itens ou missões.
    for (let i = 0; i < 25; i++) {
      const point = pointAlong(
        p,
        (p.angle || 0) + (i % 2 ? 1 : -1) * i * 0.12,
        (125 + 75 * roll()) * unitScale,
      );
      if (!fitsEncounter(point, [], 26)) continue;
      const [green, stone] = [
        [1, 1.2],
        [1, 1],
        [3, 0.5],
        [3, 0.5],
        [0.6, 1],
        [0.3, 4],
        [1, 1],
        [1, 1],
      ][biome.id];
      const place = roll() * (green + stone) < green ? clearing : mine;
      gate = {
        ...eventMarker('secret', point.x, point.y, place.name),
        place,
        until: clock + 80,
        hold: 0,
        finds: [],
        inside: false,
      };
      next = Infinity;
      return;
    }
    next = clock + 1;
  }
  function patches(o) {
    const spots = [];
    const start = roll() * TAU;
    // O prêmio precisa ficar acessível a pé. A varredura radial rejeita
    // rochas e passagens obstruídas entre a porta e cada ponto de interesse.
    for (let i = 0; i < 96 && spots.length < 9; i++) {
      const a = start + 2.39996 * i;
      const d = (32 + roll() * 79) * unitScale;
      const spot = pointAlong(o, a, d);
      if (spots.some((s) => dist(spot, s) < 58) || underCanopy(spot.x, spot.y)) continue;
      let clear = true;
      for (let step = 1; step <= Math.ceil(d / 20); step++) {
        const at = pointAlong(o, a, Math.min(step * 20, d));
        if (!walkableEventSpot(at.x, at.y, 16)) {
          clear = false;
          break;
        }
      }
      if (clear) spots.push(spot);
    }
    return spots;
  }
  function enter(o) {
    const spots = patches(o);
    if (spots.length < 2) {
      // Muito pouco espaço para explorar nesta posição. Reabra em outro local.
      clearEventPin(o);
      gate = null;
      next = clock + 1;
      return;
    }
    const digs = o.place === mine;
    const count = digs ? 6 : 1;
    for (let i = 0; i < Math.min(count, spots.length); i++) {
      const { x, y } = spots[i];
      const mark = eventMarker('secretFind', x, y, digs ? 'Escavar' : 'Item na grama');
      mark.hold = 0;
      o.finds.push(mark);
    }
    Object.assign(o, {
      inside: true,
      until: clock + 45,
      spots,
      waiting: [],
      wild: [],
      caught: 0,
      at: clock + o.place.first,
      guardAt: clock + 1 / o.place.rate,
      shimmer: roll() < 0.3 ? clock + 6 + 10 * roll() : Infinity,
    });
    clearEventPin(o);
    journalMission('event');
    p.inv = Math.max(p.inv || 0, 1.4);
    burst(o.x, o.y - 12, o.place.tint, 75, 24);
    say(o.place.name + (digs ? ' · Escave os cristais' : ' · Explore a grama'), 1.6);
    sfx('whoosh');
  }
  function treasure(o, site) {
    const stone = held().length < 6 && pairedItems().find((k) => !p[k] && !p.banished?.has(k));
    const table = o.place.finds.filter(([k]) => (k === 'stone' ? stone : k !== 'amber' || !o.amber));
    const find = weightedDraw(table, 1, roll)[0];
    if (find === 'ball') gift(6);
    if (find === 'level') gift(5);
    if (find === 'coins') scatterCoins(site, [50, 50, 50, 50, 50]);
    if (find === 'stone') {
      equipmentRank(stone, 1);
      say('Item para evolução · ' + info(stone).name, 1.4);
    }
    if (find === 'amber') {
      o.amber = true;
      camp.rollEgg('amber');
      grantPrize('Âmbar antigo · Escolha uma melhoria');
    }
    if (find === 'xp') {
      const amount = Math.round(12 * (1 + clock / 150));
      loot.push({ x: site.x, y: site.y, kind: 0, value: amount, pull: true });
    }
    sfx('chat');
    burst(site.x, site.y, 6, 40, 14);
  }
  function search(o, dt) {
    const dig = o.place === mine;
    for (const site of o.finds) {
      if (p.dash || dist(p, site) > 16 * unitScale) {
        site.hold = 0;
        continue;
      }
      site.hold += dt;
      if (dig && site.hold + 1e-8 < 1.1) continue;
      if (dig) o.until -= 2;
      treasure(o, site);
      clearEventPin(site);
      o.finds.splice(o.finds.indexOf(site), 1);
      break;
    }
  }
  function shakeSpot(o, sparkle) {
    const free = o.spots.filter(
      (s) => !o.waiting.some((w) => w.point === s) && !o.wild.some((w) => w.patch === s && w.hp > 0),
    );
    if (!free.length) return;
    const point = free[Math.floor(roll() * free.length)];
    o.waiting.push({ point, sparkle, at: clock + (sparkle ? 2 : o.place.rustle) });
    if (sparkle) o.shimmer = Infinity;
    else o.at = clock + o.place.gap;
  }
  function surface(o, { point, sparkle }) {
    const [id, , xp] = weightedDraw(
      o.place.lucky.map((entry) => [entry, entry[1]]),
      1,
      roll,
    )[0];
    const foe = spawnWild(false, 0, 1, id, true);
    foe.x = point.x;
    foe.y = point.y;
    foe.patch = point;
    foe.xp = xp * (1 + clock / 150);
    // Estes selvagens ficam na toca. Atacá-los antes de se esconderem é opcional.
    foe.heldUntil = foe.retreat = clock + (sparkle ? 12 : o.place.stay);
    if (sparkle) {
      foe.sparkle = true;
      foe.shiny = true;
      foe.xp *= 5;
    } else if (roll() < (4 * (p.shinyOdds || 1)) / wildShinyDenominator) foe.shiny = true;
    o.wild.push(foe);
    burst(point.x, point.y, sparkle ? 6 : o.place.tint, 20, 9);
  }
  function guards(o) {
    o.guardAt = clock + 1 / (o.place.rate * rules().wild);
    if (o.wild.filter((e) => !e.patch).length >= wildCount(6)) return;
    const grades = activeGrades();
    const pool = o.place.locals.filter((id) => grades.includes(wildProfiles[id][0]));
    const ids = pool.length ? pool : o.place.locals;
    const id = ids[Math.floor(roll() * ids.length)];
    const foe = spawnWild(false, roll() * TAU, radius, id, true);
    settleTerrain(foe);
    rarityOfWild(foe, roll() / 4);
    o.wild.push(foe);
  }
  function retire(o, all) {
    for (let i = o.wild.length - 1; i >= 0; i--) {
      const foe = o.wild[i];
      if (foe.hp <= 0) {
        if (foe.patch) o.caught++;
        if (foe.sparkle) {
          scatterCoins(foe, [250, 50, 50]);
          dropSupply(foe.x + 10, foe.y, 6);
          burst(foe.x, foe.y - 8, 6, 65, 28);
        }
      } else if (all || clock >= foe.retreat) {
        // Desaparecer não concede XP, moedas ou registro de abate.
        const index = en.indexOf(foe);
        if (index >= 0) en.splice(index, 1);
        foe.hp = 0;
        burst(foe.x, foe.y, o.place.tint, 18, 6);
      } else continue;
      o.wild.splice(i, 1);
    }
  }
  function close(o) {
    for (const mark of marks()) clearEventPin(mark);
    if (o.inside) {
      retire(o, true);
      p.inv = Math.max(1.5, p.inv || 0);
      if (!boss) say(o.place.name + ' · ' + o.caught + ' raros derrotados', 1.7);
      sfx('whoosh');
    }
    gate = null;
  }
  function tick(dt) {
    if (!gate) {
      if (
        clock >= 690 ||
        clock < next ||
        boss ||
        defense ||
        visit ||
        transit ||
        activeMission ||
        p.dash ||
        ahead() - clock <= 35
      )
        return;
      open();
      return;
    }
    const o = gate;
    const distance = dist(p, o);
    if (clock >= o.until || (boss && o.inside)) return close(o);
    if (!o.inside) {
      if (boss || defense || visit || transit || p.dash || ahead() - clock <= 5) {
        o.hold = 0;
        return;
      }
      if (!o.found && distance <= 60 * unitScale) {
        o.found = true;
        say(o.place.name + ' · Pare no portal', 1.7);
        sfx('chat');
      }
      o.hold = distance <= 10 * unitScale + p.r ? o.hold + dt : 0;
      if (o.hold + 1e-8 >= 0.6) enter(o);
      return;
    }
    if (distance > radius || transit || defense) return close(o);
    search(o, dt);
    if (clock >= o.until) return close(o);
    retire(o, false);
    if (clock >= o.guardAt) guards(o);
    if (clock >= o.shimmer) shakeSpot(o, true);
    if (clock >= o.at && o.waiting.length + o.wild.filter((e) => e.patch).length < 3) shakeSpot(o, false);
    for (let i = o.waiting.length - 1; i >= 0; i--) {
      if (clock < o.waiting[i].at) continue;
      surface(o, o.waiting.splice(i, 1)[0]);
    }
  }
  function drawDoor(g, o) {
    const { x, y } = o,
      k = o.place.tint,
      c = tones[k];
    const open = !boss && ahead() - clock > 5;
    eventRing(g, o, 10 * unitScale + p.r, k, o.hold / 0.6);
    pixoval(g, x, y, 31, 7, '#15214091');
    for (let i = 0; i < 4; i++) {
      rect(g, x - 27 + i * 5, y - 9 - i * 8, 54 - i * 10, 10, '#1e2644');
      rect(g, x - 24 + i * 5, y - 9 - i * 8, 48 - i * 10, 8, c[1]);
      rect(g, x - 24 + i * 5, y - 9 - i * 8, 48 - i * 10, 2, c[2]);
    }
    rect(g, x - 11, y - 16, 22, 17, '#111732');
    rect(g, x - 7, y - 21, 14, 5, '#111732');
    for (const side of [-1, 1]) {
      stamp(g, o.place === mine ? 'gem' : 'leaf', k, x + side * 18, y - 14, 18, side * 0.45);
      rect(g, x + side * 13, y - 15, 2, 15, c[3]);
    }
    glow(g, x, y - 9, 27, k, 0.6);
    stamp(g, 'star', 6, x, y - 36, 14 + 3 * Math.sin(clock * 6));
    if (dist(p, o) < 120) label(g, open ? 'Pare por 0,6 s' : 'Aguarde o chefe', x, y - 58, '#fff4b8', 15, 2);
  }
  function paint(g) {
    const o = gate;
    if (!o) return;
    if (!o.inside) {
      if (inFieldView(o, 90)) drawDoor(g, o);
      return;
    }
    const dig = o.place === mine,
      k = o.place.tint;
    eventRing(g, o, radius, k);
    for (let i = 0; i < 40; i++) {
      const at = pointAlong(o, (i * TAU) / 40, radius - 8);
      if (inFieldView(at)) stamp(g, dig ? 'gem' : 'leaf', k, at.x, at.y, 10, i * 0.7);
    }
    for (const point of o.spots) {
      const wait = o.waiting.find((w) => w.point === point),
        x = point.x,
        y = point.y;
      const j = wait ? 3 * Math.sin(clock * 36) : 0;
      pixoval(g, x, y, 16, 6, dig ? '#291a40cc' : '#174735b0');
      for (let i = -1; i <= 1; i++)
        stamp(
          g,
          dig ? 'gem' : 'leaf',
          k,
          x + i * 8 + j,
          y - (dig ? 0 : 7) + Math.abs(i) * 3,
          dig ? 9 : 16,
          i * 0.5,
        );
      if (wait) {
        glow(g, x, y - 10, 25, wait.sparkle ? 6 : k, 0.85);
        stamp(g, wait.sparkle ? 'star' : 'seed', wait.sparkle ? 6 : k, x, y - 18, 15 + j);
      }
    }
    for (const point of o.finds) {
      const { x, y } = point;
      eventRing(g, point, 16 * unitScale, 6, point.hold / 1.1);
      stamp(g, dig ? 'gem' : 'orb', 6, x, y - 12, 20);
      stamp(g, 'star', 6, x + 8, y - 20, 9 + 3 * Math.sin(clock * 7));
      if (dist(p, point) < 80) label(g, dig ? 'Escavar · −2 s' : 'Coletar', x, y - 35, '#fff4b8', 14, 2);
    }
    for (const foe of o.wild) {
      if (!foe.patch) continue;
      stamp(g, 'star', 6, foe.x + 15, foe.y - 29, 11);
    }
  }
  function hud(g) {
    if (!gate?.inside || defense || boss) return;
    const { x, y } = touchSkill?.objective || { x: W / 2 + (W < 680 ? 29 : 0), y: H - (W < 545 ? 109 : 33) };
    const leaving = dist(p, gate) > radius - 55;
    const text = leaving ? 'Saindo da zona' : gate.place.name;
    hudBox(g, x - 103, y - 16, 206, 32, 5);
    label(g, text, x - 89, y - 3, '#ffffff', 15, 1, 'left');
    label(g, Math.ceil(gate.until - clock) + ' s', x + 90, y - 3, '#ffe583', 15, 1, 'right');
    rect(g, x - 90, y + 8, 180, 3, '#0f1735');
    rect(g, x - 90, y + 8, 180 * clamp((gate.until - clock) / 45, 0, 1), 3, tones[gate.place.tint][3]);
  }
  return {
    due,
    reset,
    tick,
    marks,
    paint,
    hud,
    get reserved() {
      return gate?.inside || gate?.found;
    },
  };
})();
