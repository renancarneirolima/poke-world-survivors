// Mapa em tempo real e mapa de consulta. As escalas usam as mesmas coordenadas do terreno.
let waypoint = null;
const radarTop = 21;
let radarRight = 54;
// A pausa é um botão HTML. Reserve o espaço dela no canvas só ao redimensionar.
function fitRadar(cssScale) {
  const style = getComputedStyle(pause);
  const top = radarTop * (touchSkill?.hudScale || 1);
  const overflow = Math.max(0, W * cssScale - innerWidth);
  radarRight = Math.ceil((parseFloat(style.width) + parseFloat(style.right) + 8 + overflow) / cssScale);
  pause.style.setProperty('--radar-top', Math.round(top * cssScale) + 'px');
}
function radarBounds(large = false) {
  const unit = touchSkill?.hudScale || 1;
  const compact = mobilePrefs.radar !== 0 || W / unit < 670 || touchSkill?.stickRight;
  const mobileScale = touchSkill && mobilePrefs.radar !== 2 ? 0.85 : 1;
  const side = Math.min((W / unit < 385 ? 54 : compact ? 75 : 102) * unit * mobileScale, touchSkill?.radarLimit ?? Infinity);
  const w = large ? 580 : Math.round(side / 3) * 3,
    h = large ? 396 : mobilePrefs.radar === 2 ? Math.round(32 * unit) : w;
  const x = large ? 0 : W - w - radarRight,
    y = large ? 0 : Math.round(radarTop * unit);
  return { x, y, w, h, X: x + w / 2, Y: y + h / 2, scale: large ? 5 : Math.max(1664, W * 1.3, H * 1.2) / w };
}
function radarHit(x, y) {
  const b = radarBounds();
  const bottom = b.y + b.h + (waypoint && mobilePrefs.radar !== 2 ? 15 * (touchSkill?.hudScale || 1) : 0);
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= bottom;
}
function mapCoord(b, o, pin = false) {
  let x = (o.x - p.x) / b.scale,
    y = (o.y - p.y) / b.scale;
  let edge = pin ? Math.max(1, Math.abs(x) / (b.w / 2 - 8), Math.abs(y) / (b.h / 2 - 8)) : 1;
  return { x: b.X + x / edge, y: b.Y + y / edge };
}
function mapName(o) {
  if (o.xpAnchor) return 'Grupo de doces · ' + Math.round(o.value) + ' XP';
  if (o.eventLabel) return o.eventLabel;
  if (o.kind === -2) return 'Farol · defenda por 7 s';
  if (o.site === 'tunnel') return 'Atalho de 2 s ' + (o.exit ? 'para oeste' : 'para leste');
  if (o.kind === -1) return siteName(o);
  if (o.key?.startsWith('prop/')) return ['Bola de item', 'Árvore de frutas', 'Mato alto'][o.kind];
  if (o.kind === 19) return 'MT · ' + techniques[o.value].name;
  if (o.kind >= 0) return supplies[o.kind][0];
  return biomeAt(o.x, o.y).name;
}
function pinAt(point) {
  let sites = [...fieldPoints, ...fieldDrops, ...eventSites(), ...xpGroups(true)].filter(
    (o) => !spent.has(o.key) && dist(o, point) < (o.xpAnchor ? 46 : 75),
  );
  sites.sort((a, b) => dist(a, point) - dist(b, point));
  waypoint = sites[0] || props.find((o) => o.hp && dist(o, point) < 28) || point;
  if (waypoint.xpAnchor) {
    waypoint.x = waypoint.xpAnchor.x;
    waypoint.y = waypoint.xpAnchor.y;
  }
}
function checkPin() {
  if (
    waypoint &&
    (spent.has(waypoint.key) ||
      dist(p, waypoint) < 22 ||
      (waypoint.xpAnchor && (waypoint.xpAnchor.pull || !loot.includes(waypoint.xpAnchor))) ||
      (waypoint.expires && !fieldDrops.includes(waypoint)))
  )
    waypoint = null;
}
function arrowOnMap(g, x, y, a, size, color) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(size, size);
  g.beginPath();
  g.moveTo(6, 0);
  g.lineTo(-4, -4.6);
  g.lineTo(-2, 0);
  g.lineTo(-4, 4.6);
  g.closePath();
  g.lineWidth = 2;
  g.strokeStyle = '#151932';
  g.stroke();
  g.fillStyle = color;
  g.fill();
  g.restore();
}
function mapSite(g, o, x, y, large) {
  const used = spent.has(o.key);
  if (used && o.kind >= 0) return;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  if (o.kind === -2) {
    const s = large ? 2 : 1;
    g.scale(s, s);
    if (used) g.globalAlpha = 0.48;
    rect(g, -3, -5, 7, 12, '#1c2641');
    rect(g, -2, -4, 5, 10, '#fff8dd');
    rect(g, -2, 0, 5, 3, '#e74948');
    rect(g, -4, -6, 9, 3, '#28304c');
    disk(g, 0, -6, 2.5, used ? '#fbe156' : '#55edff');
  } else if (o.kind === -1 && o.site !== 'cottage') {
    disk(g, 0, 0, large ? 10 : 4, '#131b38');
    const [icon, k] = { tunnel: ['ring', 5], maze: ['leaf', 0], ruins: ['gem', 3], camp: ['flame', 1] }[
      o.site
    ];
    if (used) g.globalAlpha = 0.5;
    stamp(g, icon, k, 0, 0, large ? 19 : 9);
  } else if (o.kind === -1) {
    let k = large ? 2 : 1;
    g.scale(k, k);
    if (used) g.globalAlpha = 0.49;
    const shade = used ? '#abaabb' : o.clinic ? '#e93d56' : '#ffac22';
    rect(g, -5, -2, 11, 8, '#1b2036');
    rect(g, -4, -1, 9, 6, shade);
    for (let i = 0; i < 5; i++) rect(g, -1 - i, i - 6, 3 + i * 2, 2, '#1b2036');
    for (let i = 0; i < 4; i++) rect(g, -i, i - 5, 1 + i * 2, 2, shade);
    if (o.clinic) {
      rect(g, -1, -2, 3, 7, 'white');
      rect(g, -3, 0, 7, 3, 'white');
    } else rect(g, -1, 1, 3, 4, '#37213e');
  } else if (o.kind === 8) {
    disk(g, 0, 0, large ? 11 : 5, '#172443');
    stamp(g, 'star', 2, 0, 0, large ? 19 : 10);
  } else {
    disk(g, 0, 0, large ? 10 : 3.4, '#1b1c3d');
    disk(g, 0, 0, large ? 8 : 2.1, '#76fbff');
    if (large) {
      disk(g, 0, 0, 7, '#202748');
      stamp(g, supplies[o.kind][1], supplies[o.kind][2], 0, 0, 15);
    }
  }
  g.restore();
}
// As células se sobrepõem para não dividir grupos nas bordas. O destino é
// sempre um doce real, nunca a média das posições em cima de um obstáculo.
function xpGroups(large = false) {
  if (loot.length < 5) return [];
  const b = radarBounds(large);
  const cells = new Map();
  const size = 56;
  for (const o of loot) {
    if (o.kind !== 0 || o.pull) continue;
    if (Math.abs(o.x - p.x) > (b.w / 2 - 5) * b.scale || Math.abs(o.y - p.y) > (b.h / 2 - 5) * b.scale)
      continue;
    const x = Math.floor(o.x / size),
      y = Math.floor(o.y / size);
    for (let i = x; i <= x + 1; i++)
      for (let j = y; j <= y + 1; j++) {
        const key = i + j * 65536;
        let cell = cells.get(key);
        if (!cell) {
          cell = { count: 0, value: 0, best: Infinity };
          cells.set(key, cell);
        }
        cell.count++;
        cell.value += o.value || 1;
        const d = (o.x - size * i) ** 2 + (o.y - size * j) ** 2;
        if (d < cell.best) {
          cell.best = d;
          cell.xpAnchor = o;
          cell.x = o.x;
          cell.y = o.y;
        }
      }
  }
  const groups = [];
  const candidates = [];
  const minimum = large ? 80 : 9 * b.scale;
  for (const cell of cells.values()) {
    if (cell.count < 5) continue;
    cell.distance = dist(cell, p);
    if (cell.distance > minimum) candidates.push(cell);
  }
  candidates.sort((a, b) => b.value - a.value || a.distance - b.distance);
  for (const c of candidates) {
    if (groups.some((g) => dist(g, c) < Math.max(150, 10 * b.scale))) continue;
    groups.push(c);
    if (groups.length === (large ? 5 : 3)) break;
  }
  if (!groups.length) return groups;
  // O farol e a casa podem ocupar toda a região de um grupo no minimapa.
  // Deslocar só o símbolo nesse caso, preservando o alvo real para a seta.
  const landmarks = [...fieldPoints, ...fieldDrops, ...eventSites()].filter(
    (o) => o.kind < 0 || !spent.has(o.key),
  );
  const gap = (large ? 22 : 12) * b.scale;
  for (const group of groups) {
    const site = landmarks.find((o) => dist(o, group) < gap);
    if (!site) continue;
    const a = angle(site, group);
    group.x = site.x + gap * Math.cos(a);
    group.y = site.y + gap * Math.sin(a);
  }
  return groups;
}
// Terreno estático na grade do mundo. Um bloco de folga cobre a rolagem
// entre células. As duas vistas nunca invalidam a superfície uma da outra.
const radarLayers = [null, null];
function radarGround(g, b, large) {
  const slot = large ? 1 : 0;
  const step = large ? 4 : 3;
  const { w, h, scale } = b;
  // Amostrar sempre nos mesmos pontos da partida evita cintilar ao caminhar.
  const u = Math.round(p.x / scale),
    v = Math.round(p.y / scale);
  const left = Math.floor(u / step) * step,
    top = Math.floor(v / step) * step;
  const width = w + step,
    height = h + step;
  let layer = radarLayers[slot];
  if (
    !layer ||
    layer.w !== w ||
    layer.h !== h ||
    layer.scale !== scale ||
    layer.seed !== mapSeed ||
    layer.player !== p
  ) {
    const canvas = cv(width, height);
    layer = radarLayers[slot] = {
      canvas,
      ctx: canvas.getContext('2d', { alpha: false }),
      seed: mapSeed,
      player: p,
      w,
      h,
      scale,
      left: left - width,
      top,
    };
  }
  const dx = left - layer.left,
    dy = top - layer.top;
  if (dx || dy) {
    const surface = layer.ctx;
    const paint = (x0, y0, x1, y1) => {
      for (let y = y0; y < y1; y += step) {
        const wy = (top + y - h / 2) * scale;
        for (let x = x0; x < x1; x += step) {
          surface.fillStyle = terrainRadar((left + x - w / 2) * scale, wy);
          surface.fillRect(x, y, step, step);
        }
      }
    };
    if (Math.abs(dx) >= width || Math.abs(dy) >= height) paint(0, 0, width, height);
    else {
      // A cópia no mesmo canvas respeita a sobreposição entre origem e destino.
      surface.drawImage(layer.canvas, -dx, -dy);
      const x0 = Math.max(0, -dx),
        x1 = Math.min(width, width - dx);
      if (dx) paint(dx > 0 ? x1 : 0, 0, dx > 0 ? width : x0, height);
      if (dy) paint(x0, dy > 0 ? height - dy : 0, x1, dy > 0 ? height : -dy);
    }
    layer.left = left;
    layer.top = top;
  }
  g.drawImage(layer.canvas, u - left, v - top, w, h, Math.round(b.x), Math.round(b.y), w, h);
}
function radarEnemies(g, b, large) {
  // Um só traçado para todos os pontos pequenos. Chefes e elites ficam por cima.
  const margin = large ? 4 : 2;
  const rangeX = (b.w / 2 + margin) * b.scale,
    rangeY = (b.h / 2 + margin) * b.scale;
  if (!large) g.beginPath();
  for (const e of en) {
    if (e.big || e.elite || e.shiny || Math.abs(e.x - p.x) > rangeX || Math.abs(e.y - p.y) > rangeY) continue;
    const { x, y } = mapCoord(b, e);
    if (large) {
      disk(g, x, y, 3, '#80153a');
      disk(g, x, y, 2, '#ff5b69');
    } else g.rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
  }
  if (!large) {
    g.lineWidth = 0.7;
    g.strokeStyle = '#80153a';
    g.stroke();
    g.fillStyle = '#ff5b69';
    g.fill();
  }
  for (const e of en) {
    if (!e.big && !e.elite && !e.shiny) continue;
    const { x, y } = mapCoord(b, e, e.big);
    disk(g, x, y, large ? 9 : 5, '#351839');
    stamp(g, 'star', e.shiny ? 6 : e.big ? 4 : 1, x, y, large ? 18 : 10);
  }
}
// O HUD reapresenta a última imagem entre pulsos de 50 ms. O mapa aberto
// e as chamadas avulsas redesenham na hora para responder à marcação de destino.
let lastRadar = null;
function drawRadar(g, large = false, live = false) {
  const b = radarBounds(large);
  if (large || !live) return paintRadar(g, b, large);
  const tick = Math.floor(clock * 20 + 1e-7);
  const { x, y, w, h } = b;
  if (!lastRadar || lastRadar.w !== w || lastRadar.h !== h) {
    lastRadar?.bitmap?.close();
    // O bitmap permanece imutável até o pulso seguinte. Assim a GPU não
    // precisa terminar a leitura do quadro anterior antes de compor o próximo.
    let layer, surface;
    if (typeof OffscreenCanvas === 'function' && OffscreenCanvas.prototype.transferToImageBitmap) {
      layer = new OffscreenCanvas(w + 10, h + 56);
      surface = layer.getContext('2d');
    }
    if (!surface) {
      layer = cv(w + 10, h + 56);
      surface = layer.getContext('2d');
    }
    surface.imageSmoothingEnabled = false;
    lastRadar = { layer, surface, w, h };
  }
  const frame = lastRadar;
  if (
    frame.tick !== tick ||
    frame.player !== p ||
    frame.seed !== mapSeed ||
    frame.width !== W ||
    frame.height !== H ||
    frame.mark !== waypoint ||
    frame.touch !== touchSkill ||
    Math.abs(p.x - frame.px) > b.scale * 4 ||
    Math.abs(p.y - frame.py) > b.scale * 4
  ) {
    const { layer, surface } = frame;
    surface.clearRect(0, 0, layer.width, layer.height);
    surface.save();
    surface.translate(5 - x, 12 - y);
    paintRadar(surface, b, false);
    surface.restore();
    if (layer.transferToImageBitmap) {
      frame.bitmap?.close();
      frame.bitmap = layer.transferToImageBitmap();
    }
    Object.assign(frame, {
      tick,
      player: p,
      seed: mapSeed,
      width: W,
      height: H,
      mark: waypoint,
      touch: touchSkill,
      px: p.x,
      py: p.y,
    });
  }
  g.drawImage(frame.bitmap || frame.layer, x - 5, y - 12);
}
function paintRadar(g, b, large) {
  const { x, y, w, h, X, Y, scale } = b;
  if (!large && mobilePrefs.radar === 2) {
    hudBox(g, x, y, w, h);
    if (waypoint) arrowOnMap(g, x + w * 0.2, Y, angle(p, waypoint), 1, '#ffe36c');
    // Mapa dobrado para quem escolheu a opção “Só botão”.
    g.save();
    g.translate(X + (waypoint ? w * 0.1 : 0), Y);
    g.scale(h / 32, h / 32);
    for (let i = 0; i < 3; i++) {
      const left = -12 + i * 8, rise = i === 1 ? 3 : -3;
      g.fillStyle = i === 1 ? '#78b69c' : '#b5efbb';
      g.beginPath();
      g.moveTo(left, -8 - rise / 2);
      g.lineTo(left + 8, -8 + rise / 2);
      g.lineTo(left + 8, 8 + rise / 2);
      g.lineTo(left, 8 - rise / 2);
      g.fill();
    }
    disk(g, 4, -2, 4, '#a33248');
    disk(g, 4, -3, 3, '#ff6464');
    g.restore();
    return;
  }
  if (!large) hudBox(g, x, y, w, h, 5, '#edf3ff');
  g.save();
  const inset = large ? 0 : 2;
  g.beginPath();
  g.rect(x + inset, y + inset, w - inset * 2, h - inset * 2);
  g.clip();
  radarGround(g, b, large);
  rect(g, x, y, w, h, '#171d4148');
  g.strokeStyle = '#f6fdffa6';
  g.lineWidth = 1;
  g.strokeRect(X - W / (scale * 2), Y - H / (scale * 2), W / scale, H / scale);
  if (large) {
    g.save();
    g.setLineDash([5, 4]);
    g.strokeStyle = '#ffe28b';
    g.lineWidth = 2;
    for (const o of fieldPoints) {
      if (o.site !== 'tunnel' || o.exit || spent.has(o.key)) continue;
      const start = mapCoord(b, o);
      g.beginPath();
      g.moveTo(start.x, start.y);
      g.lineTo(start.x + (o.toX - o.x) / b.scale, start.y);
      g.stroke();
    }
    g.restore();
  }
  for (const cluster of xpGroups(large)) {
    const pos = mapCoord(b, cluster);
    disk(g, pos.x, pos.y, large ? 10 : 5, '#171735');
    stamp(g, 'xp', 2, pos.x, pos.y, large ? 18 : 9);
  }
  radarEnemies(g, b, large);
  if (large)
    for (const o of props) {
      if (!o.hp) continue;
      const pos = mapCoord(b, o);
      disk(g, pos.x, pos.y, 5, '#1b1c3d');
      stamp(g, ['orb', 'seed', 'leaf'][o.kind], [4, 2, 0][o.kind], pos.x, pos.y, 10);
    }
  for (let o of [...fieldPoints, ...fieldDrops]) {
    let pos = mapCoord(b, o);
    if (pos.x > x - 6 && pos.y > y - 6 && pos.x < x + w + 6 && pos.y < y + h + 6)
      mapSite(g, o, pos.x, pos.y, large);
  }
  drawEventPins(g, b, large);
  if (waypoint) {
    let dest = mapCoord(b, waypoint, true);
    g.beginPath();
    g.moveTo(X, Y);
    g.lineTo(dest.x, dest.y);
    g.strokeStyle = '#ffe559';
    g.lineWidth = large ? 3 : 2;
    g.setLineDash([5, 4]);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(dest.x, dest.y, large ? 14 : 6, 0, TAU);
    g.stroke();
  }
  arrowOnMap(g, X, Y, p.angle, large ? 2 : 1, '#ffffff');
  g.restore();
  if (large) return;
  label(g, 'N', X, y, 'white', 13);
  if (!waypoint) return;
  const size = Math.min(touchSkill?.hudScale || 1, w / 66);
  g.save();
  g.translate(X, y + h);
  g.scale(size, size);
  hudBox(g, -33, -3, 66, 18, 5);
  arrowOnMap(g, -24, 6, angle(p, waypoint), 1, '#ffe36c');
  label(g, Math.round(dist(waypoint, p) / 10) + ' m', 6, 6, '#ffe36c', 15, 1);
  g.restore();
}
function openMap() {
  if (mode !== 'play') return;
  mode = 'map';
  panel(
    'Mapa · ' + biome.name,
    '<canvas id="atlasView" width="580" height="396" aria-label="Mapa da região. Toque para marcar um destino"></canvas>' +
      '<div class="legend"><b>Casa</b><b>Enfermaria</b><b>Item</b><b>Selvagem</b><b>Farol</b><span>' +
      icon('xp', 2) +
      ' Grupo de XP</span></div><small>Altar · bônus　 Gota · cura<br>Baú · emboscada　 ! · missão<br><span style="color:#87d7ff">★ Exp. Share</span>　<span style="color:#ffe073">★ Shiny</span></small>' +
      '<div id="mapTip" role="status"></div><div class="map-actions"><button id="erasePin">Limpar marca</button> <button class="go" onclick="resume()">Voltar</button></div>',
    'map-panel',
  );
  let c = $('#atlasView'),
    b = radarBounds(true);
  function renderMap() {
    drawRadar(c.getContext('2d'), true);
    $('#mapTip').textContent = waypoint
      ? mapName(waypoint) +
        ' · ' +
        Math.round(dist(waypoint, p) / 10) +
        ' m' +
        (waypoint.key?.startsWith('prop/')
          ? ' · Acerte ' + waypoint.hp + '×'
          : waypoint.kind >= 0
            ? ' · ' + supplies[waypoint.kind][3]
            : '')
      : 'Toque no mapa para marcar seu destino.';
    $('#erasePin').disabled = !waypoint;
  }
  c.onclick = (e) => {
    const bounds = c.getBoundingClientRect();
    pinAt({
      x: p.x + ((e.clientX - bounds.left) / bounds.width - 0.5) * b.w * b.scale,
      y: p.y + ((e.clientY - bounds.top) / bounds.height - 0.5) * b.h * b.scale,
    });
    renderMap();
  };
  $('#erasePin').onclick = () => {
    waypoint = null;
    renderMap();
  };
  renderMap();
}
