// Desvios locais. O mapa é estático durante a partida, então os selvagens
// compartilham as passagens de cada obstáculo, mesmo chegando por lados distintos.
let wildRoutes = new WeakMap();

function crossesFeet(pieces, from, to, pad) {
  // Transforme cada base elíptica num círculo unitário e teste o ponto
  // do segmento mais próximo do centro. Um caminho tangente é válido.
  for (const o of pieces) {
    const rx = o.rx + pad, ry = o.ry + pad;
    if (Math.min(from.x, to.x) >= o.x + rx || Math.max(from.x, to.x) <= o.x - rx ||
        Math.min(from.y, to.y) >= o.cy + ry || Math.max(from.y, to.y) <= o.cy - ry) continue;
    const x = (from.x - o.x) / rx, y = (from.y - o.cy) / ry;
    const dx = (to.x - from.x) / rx, dy = (to.y - from.y) / ry;
    const t = clamp(-(x * dx + y * dy) / (dx * dx + dy * dy || 1), 0, 1);
    if ((x + t * dx) ** 2 + (y + t * dy) ** 2 < 1 - 1e-8) return true;
  }
  return false;
}

function wildBarrier(e, to, pad = wildFoot(e), checked = null) {
  // Para uma sondagem curta, só as estruturas do distrito atual alcançam o segmento.
  for (const h of district(Math.round(e.x / districtSize), Math.round(e.y / districtSize))) {
    if (h === checked || Math.abs(e.x - h.x) > 180 || Math.abs(e.y - h.y) > 200 || !landmarkWalls(h)) continue;
    if (wallFraction(h, e, to, footRadius, true) < 1) return h;
  }
  for (let j = Math.floor(Math.min(e.y, to.y) / TILE); j <= Math.floor(Math.max(e.y, to.y) / TILE); j++) {
    for (let i = Math.floor(Math.min(e.x, to.x) / TILE); i <= Math.floor(Math.max(e.x, to.x) / TILE); i++) {
      const cell = landCell(i, j);
      if (cell !== checked && crossesFeet(cell.stuff, e, to, pad)) return cell;
    }
  }
  return null;
}

function wildContact(e, distance) {
  // O contato precisa de um caminho livre, inclusive entre dois corredores vizinhos.
  return distance < e.r + p.r && (floatsOver(e) || !wildBarrier(e, p, 0));
}

function buildPassages(obstacle, pad) {
  const nodes = [];
  const { stuff, x, y } = obstacle;
  const walls = stuff ? null : landmarkWalls(obstacle);
  const clear = stuff
    ? (a, b) => !crossesFeet(stuff, a, b, pad)
    : (a, b) => wallFraction(obstacle, a, b, footRadius, true) === 1;
  function add(x, y) {
    if (stuff) {
      if (stuff.some(o => containsFoot(o, x, y, pad))) return;
    } else {
      for (const [cx, cy, w, h] of walls) {
        if (Math.abs(x - obstacle.x - cx) < w + footRadius &&
            Math.abs(y - obstacle.y - cy) < h + footRadius) return;
      }
    }
    const node = { x, y, edges: [] };
    for (const other of nodes) {
      if (!clear(node, other)) continue;
      const cost = dist(node, other);
      node.edges.push({ next: other, cost });
      other.edges.push({ next: node, cost });
    }
    nodes.push(node);
  }
  if (stuff) {
    for (const o of stuff) {
      // Um octógono circunscrito deixa o corpo passar inclusive entre duas curvas.
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8;
        add(o.x + (o.rx + pad) * 1.12 * Math.cos(a), o.cy + (o.ry + pad) * 1.12 * Math.sin(a));
      }
    }
  } else if (obstacle.site === 'maze') {
    // Os centros são fixos, mas a semente decide quais corredores estão ligados.
    for (let i = 0; i < 25; i++) add(x + (i % 5 - 2) * 32, y + (Math.floor(i / 5) - 2) * 32);
    add(x, y + 96);
    for (const dx of [-96, 96]) for (const dy of [-96, 96]) add(x + dx, y + dy);
  } else {
    for (const [cx, cy, w, h] of walls) {
      for (const sx of [-1, 1]) for (const sy of [-1, 1])
        add(x + cx + sx * (w + footRadius + 3), y + cy + sy * (h + footRadius + 3));
    }
  }
  return { nodes, clear };
}

function passagePoint(e, obstacle, goal) {
  const pad = obstacle.stuff ? wildFoot(e) : footRadius;
  if (obstacle.stuff ? !crossesFeet(obstacle.stuff, e, goal, pad) :
      wallFraction(obstacle, e, goal, footRadius, true) === 1) return null;
  let sizes = wildRoutes.get(obstacle);
  if (!sizes) wildRoutes.set(obstacle, sizes = new Map());
  let graph = sizes.get(pad);
  if (!graph) sizes.set(pad, graph = buildPassages(obstacle, pad));
  const { nodes, clear } = graph;
  // Dijkstra de trás para frente. Uma só busca atende à horda que persegue o mesmo alvo.
  if (!graph.target || dist(graph.target, goal) > 6) {
    graph.target = { x: goal.x, y: goal.y };
    // Um parceiro encostado na árvore pode ter uma base menor que a do perseguidor.
    const close = obstacle.stuff?.some(o => containsFoot(o, goal.x, goal.y, pad));
    for (const v of nodes) {
      const d = dist(v, goal);
      const t = close && d > 0 ? Math.min(1, (pad + 6) / d) : 0;
      const end = close ? { x: goal.x + t * (v.x - goal.x), y: goal.y + t * (v.y - goal.y) } : goal;
      v.cost = clear(v, end) ? d : Infinity;
      v.done = false;
    }
    for (;;) {
      let best = null, cost = Infinity;
      for (const v of nodes) if (!v.done && v.cost < cost) {
        cost = v.cost;
        best = v;
      }
      if (!best) break;
      best.done = true;
      for (const edge of best.edges) {
        if (!edge.next.done) edge.next.cost = Math.min(edge.next.cost, cost + edge.cost);
      }
    }
  }
  let point = null, best = Infinity;
  for (const v of nodes) {
    if (v.cost >= best) continue;
    const dx = e.x - v.x, dy = e.y - v.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const score = distance + v.cost;
    if (distance < 0.1 || score >= best || !clear(e, v)) continue;
    point = v;
    best = score;
  }
  return point && { x: point.x, y: point.y, remaining: point.cost };
}

// Em campo aberto, mantenha a perseguição, a interceptação ou o flanco originais.
// Alterne as consultas para não fazer a horda inteira planejar no mesmo passo.
function advanceWild(e, step, heading, goal = p) {
  if (!floatsOver(e) && !e.rush && step > 0 && !p.training) {
    if (e.detour && Math.abs(e.x - e.detour.x) < 0.1 && Math.abs(e.y - e.detour.y) < 0.1) {
      e.detour = null;
      e.probeAt = 0;
    }
    if (!(e.probeAt > clock)) {
      let obstacle = e.routeBlock;
      if (!obstacle) {
        const look = Math.min(64, dist(e, goal));
        obstacle = wildBarrier(e, { x: e.x + look * Math.cos(heading), y: e.y + look * Math.sin(heading) });
      }
      // Preserve o contorno até enxergar o alvo, mesmo que o próximo passo
      // já esteja livre. A saída de uma casa pode ficar atrás do selvagem.
      let point = obstacle && passagePoint(e, obstacle, goal);
      e.routeBlock = point ? obstacle : null;
      if (point) {
        // Uma fileira de pedras pode estar entre o perseguidor e a quina da casa.
        const other = wildBarrier(e, point, wildFoot(e), obstacle);
        if (other) point = passagePoint(e, other, point) || point;
      } else if (obstacle) {
        // Se só o flanco está bloqueado, volte a perseguir diretamente.
        point = { x: goal.x, y: goal.y };
      }
      e.detour = point;
      e.probeAt = clock + 0.1 + ((e.uid || 0) % 9) * 0.01;
    }
    if (e.detour) {
      heading = angle(e, e.detour);
      step = Math.min(step, dist(e, e.detour));
    }
  }
  e.angle = heading;
  e.x += step * Math.cos(heading);
  e.y += step * Math.sin(heading);
}
