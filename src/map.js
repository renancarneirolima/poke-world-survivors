// Mapa em tempo real e mapa de consulta. As escalas usam as mesmas coordenadas do terreno.
let waypoint = null;
function radarBounds(large = false) {
  const w = large ? 580 : W < 545 ? 75 : 102,
    h = large ? 396 : w;
  const x = large ? 0 : W - w - 10,
    y = large ? 0 : 61;
  return { x, y, w, h, X: x + w / 2, Y: y + h / 2, scale: large ? 5 : Math.max(1664, W * 1.3, H * 1.2) / w };
}
function radarHit(x, y) {
  const b = radarBounds();
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h + 14;
}
function mapCoord(b, o, pin = false) {
  let x = (o.x - p.x) / b.scale,
    y = (o.y - p.y) / b.scale;
  let edge = pin ? Math.max(1, Math.abs(x) / (b.w / 2 - 8), Math.abs(y) / (b.h / 2 - 8)) : 1;
  return { x: b.X + x / edge, y: b.Y + y / edge };
}
function mapName(o) {
  if (o.eventLabel) return o.eventLabel;
  if (o.kind === -2) return 'Farol · defenda por 7 s';
  if (o.kind === -1) return siteName(o);
  if (o.key?.startsWith('prop/')) return ['Bola de item', 'Árvore de frutas', 'Mato alto'][o.kind];
  if (o.kind >= 0) return supplies[o.kind][0];
  return biomeAt(o.x, o.y).name;
}
function pinAt(point) {
  let sites = [...fieldPoints, ...fieldDrops, ...eventSites()].filter(
    (o) => !spent.has(o.key) && dist(o, point) < 75,
  );
  sites.sort((a, b) => dist(a, point) - dist(b, point));
  waypoint = sites[0] || props.find((o) => o.hp && dist(o, point) < 28) || point;
}
function checkPin() {
  if (
    waypoint &&
    (spent.has(waypoint.key) || dist(p, waypoint) < 22 || (waypoint.expires && !fieldDrops.includes(waypoint)))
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
    const [icon, k] = { tunnel: ['ring', 5], maze: ['leaf', 0], ruins: ['gem', 3], camp: ['flame', 1] }[o.site];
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
function drawRadar(g, large = false) {
  const b = radarBounds(large),
    { x, y, w, h, X, Y, scale } = b;
  if (!large) hudBox(g, x, y, w, h, 5, '#edf3ff');
  g.save();
  const inset = large ? 0 : 2;
  g.beginPath();
  g.rect(x + inset, y + inset, w - inset * 2, h - inset * 2);
  g.clip();
  const pitch = large ? 4 : 3;
  for (let j = 0; j < h; j += pitch)
    for (let i = 0; i < w; i += pitch) {
      const a = p.x + (i - w / 2) * scale,
        v = p.y + (j - h / 2) * scale;
      const c = terrainRadar(a, v);
      rect(g, x + i, y + j, pitch, pitch, c);
    }
  rect(g, x, y, w, h, '#171d4148');
  g.strokeStyle = '#f6fdffa6';
  g.lineWidth = 1;
  g.strokeRect(X - W / (scale * 2), Y - H / (scale * 2), W / scale, H / scale);
  for (let e of en) {
    let { x: a, y: v } = mapCoord(b, e, e.big);
    if (e.big || e.elite) {
      disk(g, a, v, large ? 9 : 5, '#351839');
      stamp(g, 'star', e.shiny ? 6 : e.big ? 4 : 1, a, v, large ? 18 : 10);
    } else {
      disk(g, a, v, large ? 3 : 1.35, '#80153a');
      disk(g, a, v, large ? 2 : 1, '#ff5b69');
    }
  }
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
  hudBox(g, X - 25, y + h - 3, 50, 15, 4);
  label(g, 'M · MAPA', X, y + h + 5, '#dae3ff', 12, 1);
  if (waypoint) {
    const cy = y + h + 26;
    hudBox(g, x, cy - 9, w, 18, 5);
    arrowOnMap(g, x + 10, cy, angle(p, waypoint), 1, '#ffe36c');
    label(g, Math.round(dist(waypoint, p) / 10) + ' m', X + 5, cy, '#ffe36c', 15, 1);
  }
}
function openMap() {
  if (mode !== 'play') return;
  mode = 'map';
  panel(
    'Mapa · ' + biome.name,
    '<canvas id="atlasView" width="580" height="396" aria-label="Mapa da região. Toque para marcar um destino"></canvas>' +
      '<div class="legend"><b>Casa</b><b>Enfermaria</b><b>Item</b><b>Selvagem</b><b>Farol</b></div><small>Gota · fonte　 Baú · emboscada　 ! · missão</small>' +
      '<div id="mapTip" role="status"></div><button id="erasePin">Limpar marca</button> <button class="go" onclick="resume()">Voltar</button>',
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
