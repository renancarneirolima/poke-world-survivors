let skyCache = null;
function specialX() {
  return W < 545 ? 168 : 200;
}
function hudBox(g, x, y, w, h, r = 6, c = '#1d233ff2') {
  g.fillStyle = '#141a34';
  g.beginPath();
  g.roundRect(x - 1, y - 1, w + 2, h + 4, r + 1);
  g.fill();
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function hud(g) {
  let k = starter % 3,
    sm = W < 545;
  rect(g, 0, 0, W, 11, '#1a203e');
  let xpW = Math.floor((W - 37) * Math.min(1, p.xp / needXP()));
  rect(g, 0, 0, xpW, 9, '#59adec');
  rect(g, 0, 0, xpW, 4, '#95edff');
  label(g, 'Nv ' + p.lv, W - 18, 7, '#fff', 15);
  let skills = Object.keys(p.moves),
    sz = sm ? 21 : 26;
  for (let i = 0; i < 6; i++) {
    let x = 7 + i * (sz + 2);
    hudBox(g, x, 18, sz - 1, sz - 1, 5, '#333957d9');
    if (i < skills.length) {
      let a = info(skills[i]);
      stamp(g, a.symbol, a.type, x + sz / 2, 18 + sz / 2, sz - 2);
      label(g, p.evolved[skills[i]] ? '★' : a.lv, x + sz - 2, 18 + sz - 3, 'white', 13);
    }
  }
  let equipment = gear.filter((i) => p[i]);
  for (let i = 0; i < 6; i++) {
    let x = sz / 2 + 6 + i * sz;
    disk(g, x, sz + 32, sz * 0.42, '#202644bd');
    if (i < equipment.length) {
      let a = info(equipment[i]);
      stamp(g, a.symbol, a.type, x, sz + 32, sz * 0.82);
      label(g, a.lv, x + 8, sz + 40, 'white', 11, 2);
    }
  }
  let sx = specialX(),
    dy = sm ? 33 : 37;
  hudBox(g, sx - 16, dy - 17, 32, 34, 6, p.ult > 0 ? '#353954' : '#efac25');
  rect(g, sx - 14, dy - 15, 28, 30, '#171a33');
  stamp(g, ['leaf', 'flame', 'drop'][k], k, sx, dy - 2, 30);
  if (specialKind() === 1) {
    for (let j = 0; j < 2; j++)
      for (let i = -3; i <= 3; i++) rect(g, sx - 10 + j * 6 - Math.abs(i), dy + i - 3, 3, 1, '#fff9ae');
  }
  if (p.ult > 0) {
    rect(g, sx - 14, dy - 15, 28, 30, '#16182abb');
    label(g, Math.ceil(p.ult), sx, dy, 'white', 18);
  } else label(g, 'ESPAÇO', sx, dy + 11, '#fff', 10, 2);
  if (specialKind() === 1 && !sm) label(g, 'DASH', sx, dy + 26, '#ffdf84', 13, 2);
  label(g, fmt(clock), W / 2, 30, '#fff', sm ? 26 : 31, 4);
  let cx = W - 51;
  stamp(g, 'star', 6, cx - 31, 26, 16);
  label(g, kills, cx, 26, 'white', 18);
  label(g, endless ? 'Sem fim' : modes[difficulty], cx - 10, 45, '#ffe289', 16);
  if (boss) {
    let w = Math.min(290, W * 0.35);
    label(g, boss.name, W / 2, 54, 'white', 19);
    rect(g, W / 2 - w / 2 - 1, 66, w + 2, 7, '#191932');
    rect(g, W / 2 - w / 2, 67, w * Math.max(0, boss.hp / boss.max), 5, '#ff5363');
  }
  if (clock < msgUntil) {
    let y = boss ? 99 : sm ? 85 : 70;
    g.font = '19px pixel,monospace';
    let w = g.measureText(msg).width + 22;
    hudBox(g, W / 2 - w / 2, y - 12, w, 24);
    label(g, msg, W / 2, y, '#fff3bd', 19, 1);
  } else if (!boss) {
    let countdown = nextBoss - clock;
    if (countdown <= 10) label(g, 'Chefe em ' + Math.ceil(countdown) + ' s', W / 2, 56, '#ffdc83', 18);
    else label(g, endless ? 'Sem fim' : 'Meta 15:00', W / 2, 50, '#f1f3ff', 14, 2);
  }
  let y = H - 61,
    hp = clamp(p.hp / p.max, 0, 1);
  hudBox(g, 9, y, 166, 51, 8, '#293150ee');
  rect(g, 15, y + 8, 37, 37, '#151830');
  rect(g, 17, y + 10, 33, 33, ['#8fc878', '#f6b06f', '#76c0eb'][k]);
  portrait(g, aid(), 17, y + 10, 33);
  label(g, monName(), 59, y + 12, 'white', 17, 1, 'left');
  label(g, 'Nv ' + p.lv, 168, y + 12, 'white', 14, 1, 'right');
  label(g, 'PV', 66, y + 27, '#ffc950', 12, 1);
  rect(g, 76, y + 23, 92, 7, '#151b31');
  rect(g, 77, y + 24, 90 * hp, 5, hp > 0.5 ? '#5fd85d' : hp > 0.25 ? '#f1bb2d' : '#f64d44');
  label(g, Math.max(0, Math.ceil(p.hp)) + ' / ' + p.max, 59, y + 41, 'white', 15, 1, 'left');
  let s = sm ? 61 : 88,
    x = W - s - 10,
    top = 61;
  hudBox(g, x, top, s, s, 5, '#dde2e8');
  g.save();
  g.beginPath();
  g.rect(x + 2, top + 2, s - 4, s - 4);
  g.clip();
  let m = biome;
  rect(g, x, top, s, s, m.g[0]);
  for (let j = 0; j < s; j += 3)
    for (let i = 0; i < s; i += 3) {
      let a = p.x + (i - s / 2) * 13,
        b = p.y + (j - s / 2) * 13;
      m = biomeAt(a, b);
      rect(g, x + i, top + j, 3, 3, m.g[0]);
      if (pathAt(a, b) < 29) rect(g, x + i, top + j, 3, 3, m.p[1]);
      else if (seed(Math.floor(a / 85), Math.floor(b / 85)) < 0.22) rect(g, x + i, top + j, 3, 3, m.b[1]);
    }
  let X = x + s / 2,
    Y = top + s / 2;
  g.strokeStyle = '#ffffff59';
  g.lineWidth = 1;
  g.strokeRect(X - W / 26, Y - H / 26, W / 13, H / 13);
  for (let e of en) {
    let a = X + (e.x - p.x) / 13,
      b = Y + (e.y - p.y) / 13;
    if (e.big) stamp(g, 'star', 4, a, b, 14);
    else rect(g, a, b, 2, 2, '#e52f56');
  }
  g.translate(X, Y);
  g.rotate(p.angle);
  g.beginPath();
  g.moveTo(6, 0);
  g.lineTo(-4, -4);
  g.lineTo(-2, 0);
  g.lineTo(-4, 4);
  g.closePath();
  g.lineWidth = 2;
  g.strokeStyle = '#10162c';
  g.stroke();
  g.fillStyle = 'white';
  g.fill();
  g.restore();
  label(g, 'N', X, top, 'white', 13);
  buffHud(g);
  if (boss) bossDirection(g);
  if (stick) {
    let a = Math.atan2(stick.dy, stick.dx),
      r = Math.min(30, Math.hypot(stick.dx, stick.dy));
    disk(g, stick.x, stick.y, 34, '#19244355');
    disk(g, stick.x + r * Math.cos(a), stick.y + r * Math.sin(a), 14, '#ffffffb0');
  }
}
function playfield(g) {
  let shakeX = shake * Math.sin(clock * 130),
    l = Math.round(p.x - W / 2 + shakeX),
    u = Math.round(p.y - H / 2 + shake * Math.cos(clock * 95)),
    m = biome;
  g.save();
  g.translate(-l, -u);
  let scenery = terrain(g, l, u, W, H, m);
  // Paint ground details first. Sort canopies against feet, keeping threats visible.
  let trees = [];
  for (let o of scenery) {
    if (o.type === 'stone') decor(g, o, o.m);
    else trees.push(o);
  }
  paintCabins(g);
  for (let l of loot) {
    let y = l.y + Math.sin(clock * 5 + l.x) * 1.6;
    if (l.value > 1) glow(g, l.x, y, 20, 2, 0.85);
    oval(g, l.x, l.y + 5, 6, 2, '#1a2b454a');
    stamp(g, ['gem', 'heart', 'star'][l.kind], [2, 4, 6][l.kind], l.x, y, l.kind ? 18 : l.value > 1 ? 20 : 13);
  }
  paintField(g);
  for (let z of traps) {
    let a = 1 - z.life / z.len;
    disk(g, z.x, z.y, z.r, '#e51d353d');
    disk(g, z.x, z.y, z.r * a, '#ee27453d');
    g.lineWidth = 1.5;
    g.strokeStyle = '#d8334b';
    g.beginPath();
    g.arc(z.x, z.y, z.r, 0, TAU);
    g.stroke();
    if (z.k !== 4) {
      stamp(
        g,
        ['leaf', 'flame', 'star', 'orb', 'orb', 'orb', 'star'][z.k],
        z.k,
        z.x,
        z.y,
        17 + 5 * a,
        clock * 0.85,
      );
    } else label(g, '!', z.x, z.y, '#ffdde4', 25);
  }
  for (let z of zones) {
    g.globalAlpha = clamp(z.life * 2, 0, 1);
    glow(g, z.x, z.y, 19, z.k);
    stamp(
      g,
      ['leaf', 'flame', 'drop'][z.k],
      z.k,
      z.x,
      z.y,
      (hasPath('trail', 'wide') ? 27 : 18) + Math.sin(clock * 22 + z.x) * 3,
    );
  }
  g.globalAlpha = 1;
  paintDash(g);
  paintExtras(g);
  paintFire(g);
  paintActions(g);
  let actors = [...en, p, ...trees].sort((a, b) => a.y + (a.r || 0) - (b.y + (b.r || 0)));
  for (let e of actors) {
    if (e.type) {
      let overlaps = (o) => o.y < e.y && e.y - o.y < 85 * e.s + 14 && Math.abs(e.x - o.x) < 32 * e.s + 9;
      let opacity = overlaps(p) ? 0.31 : en.some(overlaps) ? 0.55 : traps.some(overlaps) ? 0.45 : 1;
      decor(g, e, e.m, opacity);
      continue;
    }
    let me = e === p,
      s = me ? 32 + p.form * 6 : e.big ? 65 : e.elite ? 39 : e.heavy ? 32 : 27;
    if (e.x < l - 70 || e.y < u - 70 || e.x > l + W + 70 || e.y > u + H + 70) continue;
    oval(g, e.x, e.y + s * 0.39, s * 0.41, s * 0.145, '#20234947');
    if (me) oval(g, e.x, e.y + 3, 36, 25, '#ffffff33');
    if (e.elite) {
      glow(g, e.x, e.y, 34, 4, 0.65);
      rect(g, e.x - 15, e.y - 26, 30, 5, '#232342');
      rect(g, e.x - 14, e.y - 25, (28 * e.hp) / e.max, 3, '#ff5252');
    }
    if (e.chill > clock) glow(g, e.x, e.y, 24, 2, 0.83);
    if (e.big) glow(g, e.x, e.y, 51, 4);
    if (e.flash > 0.055 || (me && p.inv > 0.01 && p.inv < 0.8 && Math.sin(clock * 37) < 0)) g.globalAlpha = 0.55;
    draw(g, e.id, e.x, e.y, s, e);
    g.globalAlpha = 1;
    if (me) {
      let y = e.y + s * 0.48 + 4;
      rect(g, e.x - 19, y, 38, 6, '#172234');
      rect(g, e.x - 18, y + 1, 36 * clamp(e.hp / e.max, 0, 1), 4, '#61df69');
    }
    if (e.bud) stamp(g, 'seed', 0, e.x - s * 0.32, e.y - s * 0.42, 14);
    if (me && p.guardUntil > clock) stamp(g, 'ring', 2, e.x, e.y, s * 1.55, clock * 9);
    if (!me) ailmentIcon(g, e, s);
    if (e.big) stamp(g, 'star', 6, e.x, e.y - s * 0.54, 18);
  }
  paintOrbit(g);
  for (let b of shots) paintBullet(g, b);
  paintFX(g);
  g.restore();
  weather(g, W, H, m, clock, m.id === 0 ? 84 : 24, p.x, p.y);
  hud(g);
}
function preview(c, id, s, t) {
  let g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  draw(g, id, c.width / 2, c.height * 0.52, s, id === ids[starter] ? { moving: true, walk: wall } : null, t);
}
function lobby() {
  if (!skyCache) skyCache = village(W, H);
  paintVillage(ctx, skyCache, wall);
  weather(ctx, W, H, biomes[0], wall, 128);
  if (mode === 'menu') ui.querySelectorAll('.card canvas').forEach((c, i) => preview(c, ids[i], 70, i * 0.19));

  if (mode === 'guide') for (const c of ui.querySelectorAll('[data-dex]')) preview(c, +c.dataset.dex, 37, 0.5);
  if (mode === 'demo') showDemo();
}
let prev = 0,
  acc = 0,
  skyCacheStamp = 0;
function frame(now) {
  let dt = Math.min(0.085, (now - prev) / 1000);
  prev = now;
  wall += dt;
  if (mode === 'play') {
    acc += dt;
    while (acc >= 1 / 90 && mode === 'play') {
      step(1 / 90);
      acc -= 1 / 90;
    }
  } else acc = 0;
  if (['menu', 'guide', 'import', 'credits', 'demo'].includes(mode)) {
    if (now - skyCacheStamp > 33) {
      lobby();
      skyCacheStamp = now;
    }
  } else if (p) {
    playfield(ctx);
    if (mode === 'evo') showEvolution();
  }
  requestAnimationFrame(frame);
}
ids.forEach(preload);
[25, 613, 220, 363].forEach(preload);
onresize = resize;
resize();
menu();
restore();
requestAnimationFrame(frame);

function showEvolution() {
  const c = $('#evolving'),
    g = c.getContext('2d'),
    t = wall - evolutionTime;
  g.clearRect(0, 0, c.width, c.height);
  glow(g, 120, 66, 88, 6, 0.55);
  for (let j = 0; j < 14; j++) {
    let a = t * 1.72 + j * 2.4,
      r = 45 + 21 * Math.sin(j * 0.83 + t * 4) + Math.min(13, t * 6);
    stamp(g, 'star', 6, 120 + Math.cos(a) * r * 1.4, 64 + Math.sin(a) * r * 0.8, 9 + Math.sin(j * 20 + t * 7) * 4);
  }
  draw(g, aid() - (t < 0.61 ? 1 : 0), 120, 65, t < 0.61 ? 70 : 96, { moving: true, walk: wall });
  if (t < 1) glow(g, 120, 65, 112, 6, Math.max(0, 1 - Math.abs(t - 0.61) * 2.66));
}
