// Os marcos e a geometria que os acompanha são estáveis para a semente.
let visit = null,
  transit = null;
const tunnelWait = 0.4, tunnelTime = 2, diveTime = 0.2;
const siteNames = {
  cottage: 'Casa do baú',
  camp: 'Acampamento',
  ruins: 'Ruínas antigas',
  tunnel: 'Túnel de pedra',
  maze: 'Labirinto',
};
function siteName(h) {
  return h.clinic ? 'Enfermaria' : siteNames[h.site];
}
function insideCabin(h) {
  const x = Math.abs(p.x - h.x), y = p.y - h.y;
  return x < 55 && y > -98 && (y < 0 || (x <= 13 && y < 10));
}
function openSite(h) {
  spent.add(h.key);
  journalMission(h.clinic ? 'clinic' : h.site);
  p.inv = Math.max(1.6, p.inv || 0);
  if (h.clinic) {
    heal(p.max);
    p.ult = 0;
    say('Enfermaria · PV e especial restaurados');
  } else if (h.tutorial) {
    heal(20);
    camp.rollEgg('chest');
    grantPrize('Baú · Escolha uma carta');
    say('Baú aberto · Carta e cura');
  } else {
    const y = h.site === 'cottage' ? h.y - 37 : h.y;
    const value = { cottage: 2, maze: 5, camp: 1, ruins: 1 }[h.site];
    scatterCoins({ x: h.x, y }, Array(value).fill(50));
    if (h.site === 'camp') {
      for (let dx of [-16, 16]) dropSupply(h.x + dx, y + 5, 13);
      dropSupply(h.x, y, chooseSupply(1));
    } else if (h.site === 'ruins') {
      p.xp += Math.round(0.6 * needXP());
    } else {
      dropSupply(h.x, y, chooseSupply(0));
      if (h.site === 'maze') dropSupply(h.x + 6, y, chooseSupply(0));
    }
    say(siteName(h) + ' · Tesouro encontrado!');
  }
  burst(h.x, h.y - (h.site === 'cottage' ? 45 : 0), h.clinic ? 4 : 6, 42, 20);
}
function visitCabin(dt) {
  if (transit) {
    transit.t += dt;
    const t = Math.min(1, (transit.t + 1e-9) / tunnelTime);
    const progress = clamp((transit.t - diveTime) / (tunnelTime - 2 * diveTime), 0, 1);
    const rise = clamp((transit.t - tunnelTime + diveTime) / diveTime, 0, 1);
    p.x = transit.from.x + (transit.to.x - transit.from.x) * progress;
    p.y = transit.from.y + 14 * (t === 1 ? 1 : rise);
    if (rise > 0) p.angle = Math.PI / 2;
    p.inv = Math.max(0.15, p.inv || 0);
    p.glideX = p.glideY = 0;
    if (t >= 1) {
      if (p.buddy) {
        p.buddy.x = p.x;
        p.buddy.y = p.y + 12;
      }
      burst(p.x, p.y, 6, 22, 9);
      spent.add(transit.from.key);
      spent.add(transit.from.toKey);
      transit = null;
      journalMission('tunnel');
    }
    return;
  }
  let h = null;
  for (const o of fieldPoints) {
    if (o.kind !== -1 || spent.has(o.key) || Math.abs(p.x - o.x) > 150 || dist(p, o) > 150) continue;
    const d = Math.hypot(p.x - o.x, p.y - o.y + (o.site === 'cottage' ? 37 : 0));
    if (d <= (o.site === 'tunnel' ? 12 : 20)) {
      h = o;
      break;
    }
  }
  if (!h || p.dash || (h.site === 'tunnel' && (p.lunge || p.flight || p.specialCharge))) {
    visit = null;
    return;
  }
  if (visit?.key !== h.key) visit = { key: h.key, t: 0 };
  visit.t += dt;
  if (visit.t + 1e-8 < (h.site === 'tunnel' ? tunnelWait : 0.6)) return;
  visit = null;
  if (h.site === 'tunnel') {
    transit = { from: h, to: { x: h.toX, y: h.y }, t: 0 };
    p.inv = Math.max(p.inv || 0, tunnelTime + 0.15);
    p.x = h.x;
    p.y = h.y;
    p.angle = -Math.PI / 2;
    p.cast = p.specialBuffered = null;
    p.moving = false;
    p.glideX = p.glideY = 0;
    burst(p.x, p.y, 6, 22, 9);
  } else openSite(h);
}
// O rastro fica no chão enquanto a câmera acompanha o deslocamento.
// As pedras seguem arcos locais sem consumir números aleatórios da partida.
function paintBurrow(g) {
  const { t, from } = transit;
  const dir = from.exit ? -1 : 1;
  const distance = Math.abs(p.x - from.x);
  const depth = clamp(Math.min(t, tunnelTime - t) / diveTime, 0, 1);
  const x = Math.round(p.x), y = Math.round(p.y);
  g.save();
  const head = Math.floor(distance / 9);
  for (let i = Math.max(0, head - 15); i <= head; i++) {
    const age = (distance - i * 9) / 144;
    const fade = (1 - age) * depth;
    const sx = from.x + dir * i * 9;
    const sy = from.y + Math.round(4 * Math.sin(2.3 * i));
    g.globalAlpha = fade;
    pixoval(g, sx, sy, 10, 4, '#482b21');
    rect(g, sx - 5, sy - 3, 10, 3, '#271a20');
    const side = i % 2 === 0 ? 1 : -1;
    const edge = sy + side * Math.round(6 + 6 * age);
    pixoval(g, sx, edge, 6, 3, '#75402b');
    rect(g, sx - 4, edge - 3, 7, 2, '#e2a456');
  }
  g.globalAlpha = 1;
  pixoval(g, x, y + 1, 20, 7, '#332139aa');
  pixoval(g, x, y - 1, 17, 6, '#613221');
  pixoval(g, x, y - 2, 15, 5, '#271824');
  // O parceiro afunda e reaparece aos poucos, atrás da borda da terra.
  if (depth < 1) {
    const size = Math.max(...fieldBody(p.id)) * fieldScale(p);
    g.save();
    g.beginPath();
    g.rect(x - size, y - 2 * size, size * 2, size * 2);
    g.clip();
    draw(g, p.id, x, y + depth * (size + 6), size, p);
    g.restore();
  }
  for (let i = 0; i < 7; i++) {
    const sx = x + (i - 3) * 5;
    const sy = y + (i % 2 ? 6 : 4) - Math.round(depth * (8 - 2 * Math.abs(i - 3) + Math.sin(t * 40 + i) * 3));
    pixoval(g, sx, sy, 6, 5, '#4a291f');
    pixoval(g, sx, sy - 1, 5, 4, i % 2 ? '#ac6031' : '#c98244');
    rect(g, sx - 3, sy - 4, 5, 2, '#f4c470');
  }
  for (let i = 0; i < 12; i++) {
    const f = (t * 3.6 + i * 0.37) % 1;
    const size = 3 + i % 4;
    const sx = x + dir * (10 - f * (23 + 5 * (i % 5)));
    const sy = y - 4 - 4 * f * (1 - f) * (13 + i % 4 * 4) + (i % 2 ? 1 : -1) * 11 * f;
    g.globalAlpha = (1 - f * f) * depth;
    rect(g, sx, sy, size, size, '#603523');
    rect(g, sx, sy, size - 1, 2, '#ffc579');
  }
  g.restore();
}
// Caminho único da entrada sul até cada célula. Seis traçados de 5x5.
function mazeWalls(h) {
  if (h.walls) return h.walls;
  const rand = rng(17 + Math.floor(seed(h.x + mapSeed, h.y) * 6) * 8761);
  const seen = new Set(),
    gaps = new Set();
  function carve(cell) {
    seen.add(cell);
    const neighbors = [cell - 5, cell + 5];
    if (cell % 5) neighbors.push(cell - 1);
    if (cell % 5 !== 4) neighbors.push(cell + 1);
    while (neighbors.length) {
      const i = Math.floor(rand() * neighbors.length);
      const to = neighbors.splice(i, 1)[0];
      if (to < 0 || to >= 25 || seen.has(to)) continue;
      gaps.add(Math.min(cell, to) * 25 + Math.max(cell, to));
      carve(to);
    }
  }
  carve(22);
  const walls = [
    [-80, 0, 5, 85],
    [0, -80, 85, 5],
  ];
  for (let i = 0; i < 25; i++) {
    const x = (i % 5) * 32 - 64,
      y = Math.floor(i / 5) * 32 - 64;
    if (!gaps.has(i * 25 + i + 1)) walls.push([x + 16, y, 5, 21]);
    if (i !== 22 && !gaps.has(i * 25 + i + 5)) walls.push([x, y + 16, 21, 5]);
  }
  return (h.walls = walls);
}
// Retângulos locais [centro X, centro Y, meia largura, meia altura].
// O vão na fachada coincide com a escada. A enfermaria usa a mesma planta.
const cabinWalls = [
  [0, -98, 58, 3],
  [-55, -48, 3, 52], [55, -48, 3, 52],
  [-39, 0, 19, 4], [39, 0, 19, 4],
];
// Só o pedestal ocupa o chão. A torre e a lanterna passam por cima de quem está atrás.
const towerFront = 6;
const towerWalls = [[0, towerFront - 8, 24, 8]];
const footRadius = 7;
function landmarkWalls(h) {
  if (h.kind === -2) return towerWalls;
  if (h.site === 'cottage') return cabinWalls;
  if (h.site === 'maze') return mazeWalls(h);
  return null;
}
function collideLandmark(actor) {
  if (actor === p && transit) return;
  const i = Math.round(actor.x / districtSize), j = Math.round(actor.y / districtSize);
  for (const h of district(i, j)) {
    if (Math.abs(actor.x - h.x) > 96 || actor.y < h.y - 130 || actor.y > h.y + 96) continue;
    const walls = landmarkWalls(h);
    if (!walls) continue;
    for (const wall of walls) {
      const dx = actor.x - h.x - wall[0], mx = wall[2] + footRadius - Math.abs(dx);
      if (mx <= 0) continue;
      const dy = actor.y - h.y - wall[1], my = wall[3] + footRadius - Math.abs(dy);
      if (my <= 0) continue;
      if (mx < my) actor.x += dx < 0 ? -mx : mx;
      else actor.y += dy < 0 ? -my : my;
    }
  }
}

// Interseção do segmento com a primeira parede. O passo pode ser maior que
// a parede inteira. Um movimento paralelo à borda continua permitido.
// Para ver se o caminho está livre basta achar uma parede. O dash precisa
// da interseção mais próxima, então continua a busca até o fim.
function wallFraction(h, from, to, pad = 0, anyHit = false) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const ox = from.x - h.x, oy = from.y - h.y;
  const left = Math.min(0, dx), right = Math.max(0, dx);
  const top = Math.min(0, dy), bottom = Math.max(0, dy);
  let first = 1;
  for (const wall of landmarkWalls(h)) {
    const x = ox - wall[0], rx = wall[2] + pad;
    if (x + left >= rx || x + right <= -rx) continue;
    const y = oy - wall[1], ry = wall[3] + pad;
    if (y + top >= ry || y + bottom <= -ry) continue;
    const ax = dx ? (-rx - x) / dx : -Infinity, bx = dx ? (rx - x) / dx : Infinity;
    const ay = dy ? (-ry - y) / dy : -Infinity, by = dy ? (ry - y) / dy : Infinity;
    const start = Math.max(Math.min(ax, bx), Math.min(ay, by));
    const end = Math.min(Math.max(ax, bx), Math.max(ay, by));
    if (start >= 0 && start < end && start < first) {
      if (anyHit) return start;
      first = start;
    }
  }
  return first;
}
// Só o distrito atual pode conter o jogador. Não procure cercas pelo mapa
// a cada alvo. A abertura sul serve para passar, não para atacar de dentro.
function mazeBlocks(target) {
  const h = p?.sectorMaze;
  if (!h || p.training) return false;
  const inside = Math.abs(p.x - h.x) < 80 && Math.abs(p.y - h.y) < 80;
  const otherInside = Math.abs(target.x - h.x) < 80 && Math.abs(target.y - h.y) < 80;
  if (inside !== otherInside) return true;
  return inside && wallFraction(h, p, target) < 1;
}
function shotHitsMaze(x, y, shot) {
  const h = p.sectorMaze;
  if (!h || p.training || Math.min(x, shot.x) > h.x + 85 || Math.max(x, shot.x) < h.x - 85 ||
      Math.min(y, shot.y) > h.y + 85 || Math.max(y, shot.y) < h.y - 85) return false;
  return wallFraction(h, { x, y }, shot) < 1;
}
function rushTo(to) {
  let fraction = 1;
  if (!p.training) {
    for (const h of fieldPoints) {
      if (Math.abs(p.x - h.x) > 96 + Math.abs(to.x - p.x) ||
          Math.abs(p.y - h.y) > 130 + Math.abs(to.y - p.y) || !landmarkWalls(h)) continue;
      fraction = Math.min(fraction, wallFraction(h, p, to, footRadius));
    }
  }
  if (fraction < 1) {
    // Evita ficar alguns ulps dentro da parede no próximo passo.
    const t = Math.max(0, fraction - 1e-6);
    p.x += (to.x - p.x) * t;
    p.y += (to.y - p.y) * t;
    return true;
  }
  p.x = to.x;
  p.y = to.y;
  return false;
}
function drawSite(g, o, actors = []) {
  const used = spent.has(o.key),
    near = dist(p, o) <= 150;
  const ink = '#20203c',
    b = (x, y, w, h, c) => rect(g, x, y, w, h, c);
  g.save();
  g.translate(o.x, o.y);
  if (o.site === 'maze') {
    g.save();
    g.translate(-o.x, -o.y);
    mazeArt.draw(g, o, actors);
    g.restore();
  } else if (o.site === 'tunnel') {
    for (let i = 0; i < 6; i++) {
      const r = 39 - i * 5;
      b(-r, -8 - i * 7, r * 2, 9, ink);
      b(-r + 2, -7 - i * 7, r * 2 - 4, 6, i % 2 ? '#8c7c73' : '#9f9286');
    }
    disk(g, 0, -10, 16, ink);
    b(-16, -11, 32, 15, ink);
    if (used) {
      // Pedras nas duas bocas sinalizam que a passagem se fechou.
      for (const [x, y, w] of [[-7, -23, 14], [-13, -15, 15], [3, -15, 11], [-18, -7, 11], [-6, -7, 14], [9, -7, 10]]) {
        b(x, y, w, 10, ink);
        b(x + 1, y + 1, w - 2, 7, '#786965');
        b(x + 2, y + 1, w - 5, 2, '#b2a08e');
      }
    } else b(-12, 2, 24, 4, '#e9bc79');
    if (near && !used && !transit) {
      const way = o.exit ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const bright = Math.floor(clock * 5) % 3 === i;
        arrowOnMap(g, way * (26 + 11 * i), -8, o.exit ? Math.PI : 0, 0.85, bright ? '#fff6ac' : '#d7994e');
      }
    }
  } else if (o.site === 'camp') {
    pixoval(g, 0, -8, 66, 35, '#dec48d');
    for (let r = 0; r < 20; r++) {
      b(-35 - r, -39 + r * 2, r * 2 + 2, 3, ink);
      b(-34 - r, -38 + r * 2, r * 2, 2, '#c04d28');
      if (r > 6) b(-35 - r / 2, -37 + r * 2, r, 2, '#552835');
    }
    for (let n = 0; n < 8; n++)
      disk(g, 33 + 12 * Math.cos(n * 0.78), -4 + 6 * Math.sin(n * 0.78), 4, '#574653');
    glow(g, 33, -11, 26, 1, 0.9);
    stamp(g, 'flame', 1, 33, -14, 23 + 2 * Math.sin(clock * 10));
  } else {
    pixoval(g, 0, -1, 60, 38, '#555077');
    pixoval(g, 0, -1, 54, 34, '#9188a4');
    for (const x of [-38, 38])
      for (const y of [-22, 20]) {
        const h = y < 0 ? 42 : 26;
        b(x - 8, y - h, 16, h, ink);
        b(x - 6, y - h + 1, 12, h - 3, '#847f99');
        b(x - 5, y - h + 2, 3, h - 8, '#b8b1c3');
        b(x - 11, y - h, 22, 8, ink);
        b(x - 9, y - h + 2, 18, 4, '#d8cfe4');
        if (!used) stamp(g, 'gem', 3, x, y - h / 2, 10);
      }
  }
  if (o.site !== 'tunnel') {
    pixoval(g, 0, 2, 11, 4, '#2418286c');
    if (!used) glow(g, 0, -3, 21, 6, 0.42);
    b(-9, -10, 18, 14, ink);
    b(-8, -8, 16, 11, '#aa3931');
    b(-8, 0, 16, 2, '#d86328');
    b(-7, -11, 14, 2, ink);
    b(-7, -9, 14, 3, '#e3592f');
    for (let x of [-7, 5]) {
      b(x, -9, 2, 12, '#f9bf57');
      b(x, -8, 2, 2, '#fff8c6');
    }
    b(-9, -4, 18, 2, ink);
    if (used) {
      b(-8, -8, 16, 6, '#271b2c');
      b(-6, -6, 12, 3, '#573339');
    } else {
      b(-8, -5, 16, 2, '#ffdb64');
      b(-2, -5, 4, 5, '#fff5ad');
      b(-1, -3, 2, 2, '#783826');
      if (o.site === 'maze' && [0, 5].includes(biomeAt(o.x, o.y).id)) {
        b(-7, -10, 14, 2, '#ebfaff');
        b(-5, -8, 3, 1, '#c3def9');
      }
    }
  }
  g.restore();
  const visiting = visit?.key === o.key;
  if (o.site === 'tunnel') {
    if (visiting) siteProgress(g, o.x, o.y - 61, visit.t / tunnelWait);
  } else if (near && !used) {
    siteCaption(g, o, siteName(o), o.site === 'maze' ? 106 : 70, '#fff4c2', visiting ? visit.t / 0.6 : null);
  }
}
const roofs = new Map();
function roofImage(snow) {
  if (!roofs.has(snow)) {
    const c = cv(156, 130),
      g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    drawCottage(g, 78, 112, 1.58, [], [], snow);
    for (let x of [48, 108]) glow(g, x, 87, 26, 1, 0.56);
    roofs.set(snow, c);
  }
  return roofs.get(snow);
}
function paintCabins(g, actors) {
  for (let h of fieldPoints) {
    if (h.kind !== -1 || Math.abs(h.x - p.x) > W / 2 + 94 || Math.abs(h.y - p.y) > H / 2 + 160) continue;
    if (h.site !== 'cottage') {
      drawSite(g, h, actors);
      continue;
    }
    if (insideCabin(h)) paintCabin(g, h);
    else actors.push({ type: 'cabin', x: h.x, y: h.y, site: h });
  }
}
function paintCabin(g, h) {
  let used = spent.has(h.key),
    m = biomeAt(h.x, h.y);
  g.save();
  g.translate(h.x, h.y);
  const box = (...args) => rect(g, ...args);
  pixoval(g, 0, 2, 80, 14, '#1620443a');
  for (let j = 0; j < 5; j++) {
    let x = -14 + (j % 2) * 7;
    box(x - 2, 9 + j * 9, 26, 7, m.p[0]);
    box(x, 9 + j * 9, 21, 5, m.p[1]);
  }
  for (let sign of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      let x = sign * 44 + j * 9 - 10;
      box(x - 5, 6, 11, 6, m.b[0]);
      box(x - 5, 4, 10, 5, m.b[2]);
      box(x - 3, 3, 5, 4, j === 1 ? '#ffd450' : '#ff7891');
    }
  }
  if (!insideCabin(h)) {
    const behind = (o) => Math.abs(o.x - h.x) < 71 && o.y < h.y && o.y > h.y - 121;
    g.globalAlpha = behind(p)
      ? 0.29
      : traps.some((z) => z.fromBoss && behind(z))
        ? 0.38
        : en.some(behind)
          ? 0.54
          : 1;
    g.drawImage(roofImage(m.id === 0 || m.id === 5), -78, -112);
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const t = (clock * 0.47 + i / 3) % 1;
      oval(
        g,
        38 + Math.sin(t * 7) * 5,
        -110 - t * 28,
        4 + t * 4,
        3 + t * 4,
        'rgba(240,245,255,' + (0.58 - t * 0.55) + ')',
      );
    }

    if (!used) {
      let y = -111 + Math.sin(clock * 4) * 2;
      disk(g, 0, y, 12, '#212446');
      disk(g, 0, y, 10, h.clinic ? '#ff5161' : '#f7af33');
      if (h.clinic) {
        box(-6, y - 2, 12, 4, 'white');
        box(-2, y - 6, 4, 12, 'white');
      } else stamp(g, 'star', 6, 0, y, 17);
    }
  } else {
    box(-58, -100, 116, 104, '#321e38');
    box(-54, -96, 108, 96, '#643942');
    for (let y = -74; y < 0; y += 8) {
      box(-52, y, 104, 7, '#bc7554');
      box(-52, y, 104, 2, '#d9925f');
      box(y % 16 ? -18 : 17, y, 2, 7, '#894649');
    }
    for (let x of [-49, 25]) {
      box(x, -93, 24, 20, '#3d2040');
      box(x + 3, -90, 18, 14, '#ffb963');
      box(x + 11, -90, 2, 14, '#a44738');
      box(x + 3, -84, 18, 2, '#a44738');
      glow(g, x + 12, -84, 21, 6, 0.48);
      box(x, -65, 23, 34, '#592939');
      box(x + 2, -62, 19, 27, h.clinic ? '#faf4db' : '#708c97');
      box(x + 3, -61, 17, 8, '#fcdfb6');
      box(x + 3, -50, 17, 14, h.clinic ? '#e35552' : '#3a788d');
    }
    box(-22, -60, 44, 62, '#813145');
    box(-20, -58, 40, 57, '#f2b955');
    box(-18, -56, 36, 53, '#cb4c48');
    box(-13, -2, 26, 10, '#bd996f');
    let y = -51;
    if (!used) glow(g, 0, y, 24, 6, 0.75);
    box(-12, y - 8, 24, 18, '#351c39');
    box(-10, y - 6, 20, 14, h.clinic ? '#fff0d6' : '#bb5226');
    for (let x of [-8, 6]) box(x, y - 6, 2, 14, '#ffc738');
    box(-11, y - 2, 22, 3, used ? '#271735' : '#f28c22');
    if (used) box(-10, y - 7, 20, 8, '#271c35');
    else if (h.clinic) {
      box(-5, y - 2, 10, 4, '#fd384a');
      box(-2, y - 5, 4, 10, '#fd384a');
    } else box(-2, y - 2, 5, 6, '#fff682');
    oddities.paintTV(g, h);
    label(g, siteName(h), 0, -111, '#fff2b5', 16, 2);
    if (!used) {
      box(-24, -102, 48, 6, '#23213a');
      box(-23, -101, ((visit?.t || 0) * 46) / 0.6, 4, '#fbde59');
    }
  }
  g.restore();
}
