// Cada lendário atravessa duas mudanças de fase. Um impacto grande pode
// adiantar a transição, mas o restante do combo não atravessa a pausa.
const legends = {
  144: { gates: [66, 33], hue: 2, moves: ['Ice Beam', 'Sheer Cold', 'Snowscape'] },
  145: { gates: [66, 33], hue: 6, moves: ['Thunder', 'Zap Cannon', 'Electric Terrain'] },
  146: { gates: [66, 33], hue: 1, moves: ['Fire Blast', 'Heat Wave', 'Overheat'] },
  150: { gates: [70, 40], hue: 3, moves: ['Psywave', 'Telekinesis', 'Psystrike'] },
  493: { gates: [60, 30], hue: 6, moves: ['Judgment', 'Hyper Beam', 'Judgment'] },
};

function clearBossAttacks() {
  traps = traps.filter((z) => !z.fromBoss);
  // Um tiro do jogador pode iniciar a transição dentro do laço de projéteis.
  for (const b of shots) if (b.bossShot) b.len = 0;
}

function openLegendPhase(e, stage) {
  const spec = legends[e.id];
  const pause = !stage ? 0 : e.id === 150 && stage === 2 ? 1.5 : 1.2;
  const opens = clock + pause;
  e.legend = {
    ...spec,
    stage,
    opens,
    nextSpecial: stage ? opens + 1.5 : Infinity,
    nextJump: opens + 3.3,
    nextTrail: opens,
    zones: [],
    queue: [],
  };
  if (stage === 0) return;
  clearBossAttacks();
  e.cd = 0.85;
  e.moving = false;
  e.cast = e.push = e.dash = e.leap = e.brace = null;
  e.lift = 0;
  burst(e.x, e.y - e.r, spec.hue, 78, 36);
  warn(e.name + ' · Fase ' + (stage + 1), pause);
}

function legendDamage(e, amount) {
  const f = e.legend;
  if (f.opens > clock) return 0;
  if (f.stage === 2 || (e.hp - amount) * 100 > e.max * f.gates[f.stage]) return amount;
  const floor = f.stage === 0 ? Math.ceil((e.max * f.gates[1]) / 100) + 1 : 1;
  openLegendPhase(e, f.stage + 1);
  return Math.min(amount, e.hp - floor);
}

function legendBar(g, e, w, y) {
  const f = e.legend;
  const left = W / 2 - w / 2;
  for (const t of f.gates) {
    const x = Math.round(left + (w * t) / 100);
    rect(g, x - 2, y - 1, 4, 7, '#161837');
    rect(g, x - 1, y - 1, 2, 7, '#ffe9ae');
  }
  if (clock < f.opens) {
    const time = e.id === 150 && f.stage === 2 ? 1.5 : 1.2;
    rect(g, left, y + 7, (w * (f.opens - clock)) / time, 2, '#8feffd');
  }
}

// A cadência de cada golpe é independente. O tempo do voo não consome
// a recarga de outro padrão e os ataques não se acumulam fora da tela.
const legendKits = {
  144: { ring: [12, 18, 144], marks: [3, 18, 26, 0], slam: [84, 20], jump: [56, 20, 7] },
  145: { marks: [4, 24, 30, 128], slam: [88, 24], jump: [52, 22, 6.5] },
  146: { ring: [8, 20, 120], marks: [3, 20, 26, 0], slam: [88, 22], jump: [60, 24, 6.5] },
  150: { ring: [16, 26, 160], marks: [5, 30, 36, 160], slam: [104, 30], jump: [60, 28, 6] },
  493: { ring: [24, 40, 160], marks: [7, 45, 32, 200], jump: [68, 40, 12] },
};

function legendStride(e, distance) {
  if (e.legend.lockUntil > clock) return 0;
  return e.id === 493 ? 1 : bossFootwork(e, distance);
}

function legendShot(e, a, power, speed, move, origin) {
  shoot(e, a, e.legend.hue, power, speed, 10, 1);
  const b = shots.at(-1);
  if (origin) {
    b.x = origin.x;
    b.y = origin.y;
  }
  b.source = hitSource(e, move);
  b.hostileIcon = e.id === 144 ? 'gem' : e.id === 146 ? 'flame' : e.id === 150 ? 'orb' : 'star';
}

function legendRing(e, a, count, power, speed, move = e.move) {
  for (let i = 0; i < count; i++) legendShot(e, a + (i * TAU) / count, power, speed, move);
}

function legendMark(e, point, radius, delay, power, move = e.move) {
  const z = bossStrike(
    point.x,
    point.y,
    radius,
    delay,
    e.legend.hue,
    hitSource(e, move),
    power * outgoingFactor(e),
  );
  z.frost = e.id === 144;
  return z;
}

function legendMarks(e, count, power, radius, spread) {
  const lead = p.moving && e.id !== 493 ? 96 : 0;
  for (let i = 0; i < count; i++) {
    const a = e.cycle * 1.7 + (i * TAU) / count;
    const r = i ? spread * (i % 2 ? 0.6 : 1) : 0;
    const ahead = spread ? (i ? lead : 0) : (i * (lead || 52)) / 2;
    const heading = p.moving ? p.angle : e.angle;
    const point = {
      x: p.x + ahead * Math.cos(heading) + r * Math.cos(a),
      y: p.y + ahead * Math.sin(heading) + r * Math.sin(a),
    };
    legendMark(e, point, radius, e.id === 145 || e.id === 493 ? 1 : 1.1, power);
  }
}

function legendJump(e, radius, power, interval) {
  const teleport = e.legend.stage > 0 && (e.id === 150 || e.id === 493);
  const delay = teleport ? (e.id === 150 ? 0.9 : 1) : e.id === 145 || e.id === 150 ? 1.2 : 1.3;
  const lead = p.moving && !teleport ? 88 : 0;
  const dest = clearTerrainDrop({ x: p.x + lead * Math.cos(p.angle), y: p.y + lead * Math.sin(p.angle) });
  collideLandmark(dest);
  e.brace = legendMark(
    e,
    dest,
    teleport && e.id === 150 ? 64 : radius,
    delay,
    power,
    teleport ? 'Teletransporte' : 'Mergulho',
  );
  e.leap = { x: e.x, y: e.y, teleport };
  e.legend.nextJump = clock + (teleport && e.id === 150 ? 8 : interval);
  e.cd = delay + 0.45;
}

function legendTurn(e, a) {
  const f = e.legend,
    kit = legendKits[e.id],
    d = dist(e, p);
  if (d > Math.hypot(W, H) * 0.6) {
    e.cd = 0.15;
    return;
  }
  if (f.lockUntil > clock || (f.nextSpecial - clock < 1.4 && d <= Math.min(340, W * 0.44))) {
    e.cd = 0.1;
    return;
  }
  const far = e.duel?.far || d > 200 || !kit.slam;
  const jump = e.id === 493 ? f.stage > 0 : (e.id === 150 && f.stage > 0) || d > 240;
  if (jump && clock >= f.nextJump) return legendJump(e, ...kit.jump);
  const ring = e.id === 145 ? f.stage && e.hp <= e.max / 2 && [12, 20, 180] : kit.ring;
  const ranged = e.id === 150 || e.id === 493;
  if (ring && (ranged || far) && !(f.nextRing > clock)) {
    attack(e, a, 1, () => legendRing(e, a, ...ring));
    f.nextRing = clock + (e.id === 146 || e.id === 493 ? 4.5 : e.id === 145 ? 4 : 3.2);
  } else if (!far && !(f.nextSlam > clock)) {
    const [radius, power] = kit.slam;
    e.brace = legendMark(e, e, radius, e.id === 145 ? 1.1 : 1.2, power);
    f.nextSlam = clock + 4;
  } else if (far && !(f.nextMarks > clock)) {
    const marks = e.id === 145 && f.stage ? [f.stage === 1 ? 3 : 4, 22, 30, 128] : kit.marks;
    attack(e, a, 1, () => legendMarks(e, ...marks));
    f.nextMarks = clock + (e.id === 145 ? 2.6 : e.id === 493 ? 3 : e.id === 150 ? 4.5 : 4);
  } else {
    e.cd = 0.12;
    return;
  }
  e.cd = 1.4;
}

// Os avisos e o dano usam os mesmos pontos do mapa. A câmera pode se
// deslocar durante a carga sem mover o ataque para cima do parceiro.
function legendZone(e, kind, move, power, delay, duration, shape) {
  const z = {
    kind,
    source: hitSource(e, move),
    power: power * outgoingFactor(e),
    start: clock,
    at: clock + delay,
    until: clock + delay + duration,
    ...shape,
  };
  e.legend.zones.push(z);
  return z;
}

function afterLegend(e, wait, cast) {
  e.legend.queue.push({ at: clock + wait, cast });
}

function legendBeam(e, origin, angle, move, power, delay, duration, width, reach, sweep = 0) {
  legendZone(e, 'beam', move, power, delay, duration, {
    x: origin.x,
    y: origin.y,
    angle: angle - sweep / 2,
    sweep,
    reach,
    width,
  });
}

function beamHeading(z) {
  return z.angle + z.sweep * clamp((clock - z.at) / (z.until - z.at), 0, 1);
}

function legendLanes(e, move, a, delay, power) {
  for (let i = -2; i <= 2; i++) {
    const x = p.x - 560 * Math.cos(a) - 112 * i * Math.sin(a);
    const y = p.y - 560 * Math.sin(a) + 112 * i * Math.cos(a);
    legendBeam(e, { x, y }, a, move, power, delay, 0.4, 28, 1120);
  }
}

function legendShelters(e) {
  const result = [];
  const heading = angle(p, e) + Math.PI;
  for (let i = 0; i < 3; i++) {
    const a = heading + (TAU * i) / 3;
    for (const r of [144, 110, 78, 0]) {
      const pt = { x: p.x + r * Math.cos(a), y: p.y + r * Math.sin(a) };
      collideLandmark(pt);
      if (r && (terrainBlocked(pt.x, pt.y, 12) || dist(pt, e) < 60)) continue;
      result.push(pt);
      break;
    }
  }
  return result;
}

function legendBlast(e, move, power, wait, rule = 'spots') {
  const spots = rule === 'spots' ? legendShelters(e) : [{ x: e.x, y: e.y }];
  const radius = rule === 'near' ? 124 : rule === 'far' ? 232 : 54;
  legendZone(e, 'blast', move, power, wait, 0.2, { rule, spots, radius });
  warn(move + (rule === 'far' ? ' · Saia do círculo!' : ' · Entre no verde!'), wait);
}

function legendHits(z, target) {
  if (z.kind === 'blast') {
    const inside = z.spots.some((pt) => dist(pt, target) <= z.radius);
    return z.rule === 'far' ? inside : !inside;
  }
  if (z.kind === 'trail') return dist(target, z) <= z.radius + target.r * 0.7;
  if (z.kind !== 'beam') return false;
  const a = beamHeading(z),
    c = Math.cos(a),
    s = Math.sin(a);
  const dx = target.x - z.x,
    dy = target.y - z.y;
  const along = clamp(dx * c + dy * s, 0, z.reach);
  return Math.hypot(dx - along * c, dy - along * s) <= z.width / 2 + target.r * 0.7;
}

function closingShots(e, move, count, power, gap) {
  const center = { x: p.x, y: p.y };
  const wayOut = angle(e, p);
  const points = [];
  for (let i = 0; i < count; i++) {
    const a = wayOut + gap / 2 + ((TAU - gap) * i) / (count - 1);
    points.push({ x: center.x + Math.cos(a) * 236, y: center.y + Math.sin(a) * 236 });
  }
  legendZone(e, 'markers', move, 0, 0.9, 0, { points });
  afterLegend(e, 0.9, () => {
    for (const pt of points) {
      legendShot(e, angle(pt, center), power, 116, move, pt);
      shots.at(-1).len = 2.05;
    }
  });
}

function legendFan(e, move, count, power, speed, span, delay) {
  const a = angle(e, p);
  const origin = { x: e.x, y: e.y };
  legendZone(e, 'fan', move, 0, delay, 0, { ...origin, a, span });
  afterLegend(e, delay, () => {
    for (let i = 0; i < count; i++)
      legendShot(e, a + span * (i / (count - 1) - 0.5), power, speed, move, origin);
  });
}

function legendSpecial(e) {
  const f = e.legend,
    move = f.moves[f.stage],
    a = angle(e, p);
  warn(e.name + ' · ' + move, 1.35);
  f.nextSpecial = clock + 18;
  let hold;
  if (f.stage === 1) {
    if (e.id === 144) {
      closingShots(e, move, 20, 18, 1);
      afterLegend(e, 1.7, () => closingShots(e, move, 20, 18, 0.9));
      hold = 2.6;
    } else if (e.id === 145) {
      legendBeam(e, e, a, move, 26, 1.3, 0.5, 44, 760);
      afterLegend(e, 1.9, () => {
        for (const side of [-1, 1]) legendBeam(e, e, angle(e, p) + side * 0.25, move, 24, 1.1, 0.5, 36, 760);
      });
      hold = 3.5;
    } else if (e.id === 146) {
      legendFan(e, move, 9, 20, 200, 1.6, 1);
      afterLegend(e, 1.4, () => legendFan(e, move, 9, 20, 220, 1.6, 0.9));
      hold = 2.3;
    } else if (e.id === 150) {
      closingShots(e, move, 22, 26, 0.85);
      afterLegend(e, 1.7, () => legendFan(e, move, 5, 26, 250, 0.9, 0.9));
      hold = 2.6;
    } else {
      legendBeam(e, e, a, move, 32, 1.3, 1.6, 36, 720, 2);
      hold = 2.9;
    }
  } else if (e.id === 144) {
    legendBlast(e, move, 26, 2.4);
    afterLegend(e, 2.6, () => legendRing(e, angle(e, p), 14, 16, 140, move));
    hold = 2.6;
  } else if (e.id === 145) {
    legendBlast(e, move, 30, 2.4, 'far');
    afterLegend(e, 2.6, () => legendLanes(e, move, Math.PI / 2, 1.2, 22));
    hold = 3.8;
  } else if (e.id === 146) {
    legendBlast(e, move, 34, 2.6, 'near');
    hold = 2.8;
  } else if (e.id === 150) {
    legendLanes(e, move, 0, 1.2, 26);
    afterLegend(e, 1.5, () => legendLanes(e, move, Math.PI / 2, 1.1, 26));
    afterLegend(e, 3, () => legendBlast(e, move, 34, 2.2));
    hold = 5.4;
  } else {
    legendBlast(e, move, 60, 2.4);
    afterLegend(e, 2.6, () => legendMarks(e, 9, 45, 32, 220));
    hold = 2.6;
  }
  f.lockUntil = clock + hold;
  e.cd = hold + 0.45;
  attack(e, a, hold, null);
}

function stepLegend(e) {
  const f = e.legend;
  if (!e.brace && !e.cast && clock >= f.nextSpecial && dist(e, p) <= Math.min(340, W * 0.44))
    legendSpecial(e);
  for (const item of f.queue) if (item.at <= clock) item.cast();
  if (f.queue.length) f.queue = f.queue.filter((item) => item.at > clock);
  const ice = e.id === 144 && difficulty === 2 && !e.duel?.far;
  if ((e.id === 146 || ice) && clock >= f.nextTrail && e.moving && !e.leap) {
    f.nextTrail = clock + (ice ? 0.25 : f.stage === 1 ? 0.2 : 0.16);
    legendZone(e, 'trail', ice ? 'Gelo' : 'Rastro de fogo', ice ? 12 : 14, 0, ice ? 2.4 : 3.2, {
      x: e.x,
      y: e.y,
      radius: 14,
      ice,
    });
  }
  if (!f.zones.length) return;
  for (const z of f.zones) {
    if (clock < z.at || clock >= z.until || z.hit || !legendHits(z, p)) continue;
    const hp = p.hp;
    damage(p, z.power, 4, false, false, z.source);
    if (z.kind !== 'trail' && p.hp < hp) z.hit = true;
  }
  f.zones = f.zones.filter((z) => z.until > clock);
}

function paintLegendZones(g, e) {
  const color = e.id === 150 ? '#cf92ff' : e.id === 144 ? '#83e5ff' : e.id === 146 ? '#ff853d' : '#ffe15b';
  for (const z of e.legend.zones) {
    const live = clock >= z.at;
    const progress = live ? 1 : clamp((clock - z.start) / (z.at - z.start), 0, 1);
    g.save();
    if (z.kind === 'beam') {
      g.translate(z.x, z.y);
      g.rotate(beamHeading(z));
      g.lineCap = 'round';
      if (!live && z.sweep) {
        g.fillStyle = '#fb36472e';
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, z.reach, 0, z.sweep);
        g.fill();
      }
      const ray = (width, ink) => {
        g.strokeStyle = ink;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(z.reach, 0);
        g.stroke();
      };
      ray(z.width + 3, live ? '#ab2844' : '#e31c495b');
      if (live) {
        ray(z.width, color);
        ray(z.width * 0.42, '#fffde4');
      } else {
        ray(z.width * progress, '#ff52414a');
        g.setLineDash([11, 7]);
        g.lineDashOffset = -clock * 60;
        ray(3, '#fff4a1');
      }
    } else if (z.kind === 'blast') {
      const far = z.rule === 'far';
      if (!far) {
        g.fillStyle = live ? '#ff643875' : '#c819452c';
        g.fillRect(p.x - W / 2 - 10, p.y - H / 2 - 10, W + 20, H + 20);
      }
      for (const pt of z.spots) {
        const { x, y } = pt,
          r = z.radius;
        disk(g, x, y, r, far ? (live ? '#f8312eaa' : '#ef292e45') : '#0f9358aa');
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.strokeStyle = far ? '#9b1b42' : '#083d43';
        g.lineWidth = 7;
        g.stroke();
        g.lineWidth = 3;
        g.strokeStyle = far ? '#ff976f' : '#82ffd2';
        g.stroke();
        g.beginPath();
        g.arc(x, y, r - 6, -Math.PI / 2, progress * TAU - Math.PI / 2);
        g.strokeStyle = '#ffffda';
        g.stroke();
        if (!far) {
          g.translate(x, y);
          g.beginPath();
          g.moveTo(-10, 0);
          g.lineTo(-3, 7);
          g.lineTo(11, -8);
          g.strokeStyle = '#f2ffec';
          g.lineWidth = 5;
          g.stroke();
          g.translate(-x, -y);
        }
      }
    } else if (z.kind === 'trail') {
      g.globalAlpha = clamp((z.until - clock) * 2, 0, 1);
      disk(g, z.x, z.y, z.radius, z.ice ? '#21669abb' : '#dc2b32a1');
      stamp(g, z.ice ? 'gem' : 'flame', z.ice ? 2 : 1, z.x, z.y, 18 + 3 * Math.sin(13 * clock + z.x));
    } else if (z.kind === 'markers') {
      for (const pt of z.points) {
        disk(g, pt.x, pt.y, 12, '#961536a1');
        disk(g, pt.x, pt.y, 3 + 7 * progress, color);
      }
    } else if (z.kind === 'fan') {
      g.beginPath();
      g.moveTo(z.x, z.y);
      g.arc(z.x, z.y, 370, z.a - z.span / 2, z.a + z.span / 2);
      g.closePath();
      g.fillStyle = '#e81b393b';
      g.fill();
      g.setLineDash([10, 7]);
      g.strokeStyle = '#ffde94';
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
  }
}
