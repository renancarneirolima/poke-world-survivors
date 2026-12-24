let waveIndex = 0;
// Uma margem de segurança fora do retângulo visível, inclusive no celular.
function entranceDistance(a) {
  return Math.min(
    (W / 2 + 35) / Math.max(0.0001, Math.abs(Math.cos(a))),
    (H / 2 + 35) / Math.max(0.0001, Math.abs(Math.sin(a))),
  );
}
function habitat(x, y) {
  const pool = wilds[biomeAt(x, y).id];
  // O habitat começa com espécies locais mais comuns.
  const count = Math.min(pool.length, 4 + Math.floor(clock / 19));
  return pool[Math.floor(Math.random() * count)];
}
function roleFor(e) {
  if (e.big) return;
  const index = wilds[biomeAt(e.x, e.y).id].indexOf(e.id);
  if (index === 4 || index === 7) {
    e.heavy = true;
    e.hp = e.max = Math.ceil(e.hp * 1.48);
    e.s *= 0.8;
    e.r = 14;
    e.shot = false;
  } else if (index === 1 || index === 6) {
    e.flank = e.uid % 2 ? 1 : -1;
    e.s *= 1.16;
  } else if (index === 3) {
    e.shot = true;
    e.ranger = true;
  }
}
// Patamares de referência documentados em MAPA-E-ITENS.md.
// A fração restante passa para o próximo quadro, mesmo com atualização irregular.
const stages = [
  [60, 1.4, 40],
  [120, 2.2, 70],
  [180, 3, 100],
  [300, 3.6, 130],
  [420, 4.2, 160],
  [600, 5, 200],
  [780, 7, 250],
  [Infinity, 9, 300],
];
function wildStage(t) {
  return stages.find((row) => t < row[0]);
}
function wildRate(time, pressure) {
  return wildStage(time)[1] + Math.max(0, pressure - 6) * 0.46;
}
function populationCap() {
  return boss ? Math.min(78, 18 + 2 * tier) : wildStage(clock)[2];
}
function rarityOfWild(e, roll) {
  if (e.big || roll >= 1 / 450) return;
  e.shiny = true;
  e.elite = true;
  e.r = 16;
  e.hp = e.max = e.max * 8;
  e.shot = true;
}
function wildLife(time, pressure) {
  const phase = Math.min(150, time);
  return (
    21 +
    phase * 0.21 +
    Math.min(36, Math.max(0, time - 150) * 0.13) +
    pressure * (12 + Math.min(7, pressure * 1.35))
  );
}
function wave(cap) {
  const kind = waveIndex++ % 3;
  const a = p.moving ? p.angle : Math.random() * TAU;
  const n = Math.min(cap - en.length, 22, 7 + 2 * difficulty + tier);
  if (n <= 0) return;
  const id = habitat(p.x, p.y);
  if (!boss) say(['Cerco · procure uma saída!', 'Debandada!', 'Ataque pelos flancos!'][kind], 1.24);
  for (let i = 0; i < n; i++) {
    let angle =
      kind === 0
        ? a + (TAU * (i + 1)) / (n + 2)
        : kind === 1
          ? a + (i - (n - 1) / 2) * 0.091
          : a + (i % 2 ? 1 : -1) * (1.1 + (i / n - 0.5) * 1.4);
    let e = spawnWild(false, angle, entranceDistance(angle) + (i % 3) * 9, kind === 1 ? id : undefined);
    if (kind === 1) {
      e.rush = { angle: angle + Math.PI, until: clock + 3.2 };
      e.s = Math.max(135, e.s * 1.5);
      e.shot = false;
    } else if (kind === 2) {
      e.flank = i % 2 ? 1 : -1;
      e.s *= 1.09;
    }
  }
}
function windUpRush(e, d) {
  if (!e.flank || e.rush || e.big || e.lunged || clock < 35 || e.uid % 3 === 0) return;
  e.lunged = true;
  const lead = p.moving ? Math.min(102, d * 0.57) : 0;
  const dx = p.x + lead * Math.cos(p.angle) - e.x,
    dy = p.y + lead * Math.sin(p.angle) - e.y;
  e.dash = {
    a: Math.atan2(dy, dx),
    delay: [0.76, 0.65, 0.55][difficulty],
    life: Math.min(0.45, (Math.hypot(dx, dy) + 43) / 610),
  };
}
function paintRush(g, e) {
  const z = e.dash;
  if (!z || z.delay <= 0) return;
  g.save();
  g.translate(e.x, e.y);
  g.rotate(z.a);
  const length = z.life * 610;
  rect(g, 0, -8, length, 16, '#ca143731');
  for (let side of [-1, 1]) rect(g, 0, side * 8, length, 1, '#e93a54b2');
  for (let j = 0; j < length - 20; j += 32) {
    const x = j + ((clock * 65) % 27);
    for (let t = 0; t < 5; t++) {
      rect(g, x - t, -t, 3, 2, '#ffe298');
      rect(g, x - t, t, 3, 2, '#ffe298');
    }
  }
  g.restore();
}
function pursuit(e, d, a) {
  if (e.rush && clock < e.rush.until && d > 53) return e.rush.angle;
  if (e.rush) {
    e.rush = null;
    e.s *= 0.8;
  }
  if (e.flank && d > 84) return a + e.flank * 0.41;
  if (e.ranger && !e.elite && d < 149 && d > 69) return a + (e.uid % 2 ? 1 : -1) * 1.23;
  return a;
}
function relocate(e) {
  // Inimigos fora de visão retornam pelas bordas, sem surgir em cima do jogador.
  let a = e.big ? angle(p, e) : p.angle + Math.sin(e.uid * 31) * 1.7;
  let r = entranceDistance(a) + 9;
  e.x = p.x + r * Math.cos(a);
  e.y = p.y + r * Math.sin(a);
  e.rush = null;
  e.dash = null;
}

// Atiradores miram à frente só depois do primeiro minuto.
// A direção fica travada durante a animação, deixando tempo para desviar.
const habitatShots = [
  [2, 'star'],
  [2, 'drop'],
  [6, 'star'],
  [0, 'leaf'],
  [3, 'orb'],
  [5, 'ring'],
  [1, 'flame'],
  [6, 'orb'],
];
function wildAim(e) {
  if (!p.moving || !difficulty || clock < 75 || !(e.ranger || e.elite)) return angle(e, p);
  let lead = Math.min(dist(e, p) * 0.56, 60 + difficulty * 25);
  return Math.atan2(p.y + Math.sin(p.angle) * lead - e.y, p.x + Math.cos(p.angle) * lead - e.x);
}
function wildVolley(e, a) {
  const [k, icon] = habitatShots[e.home];
  const spread = e.elite ? 2 : e.ranger && tier > 0 && difficulty && e.cycle % 3 === 0 ? 1 : 0;
  for (let i = -spread; i <= spread; i++) {
    shoot(
      e,
      a + i * 0.22,
      k,
      8 + Math.min(5, tier) + (e.elite ? 3 : 0),
      (e.ranger ? 186 : 151) + Math.min(38, tier * 6) + (e.elite ? 24 : 0),
      6,
      1,
    );
    shots.at(-1).hostileIcon = icon;
  }
}
// Ao chegar a meia vida, a elite deixa uma única sequência de zonas de perigo.
function eliteWarning(e) {
  if (!e.elite || e.warned || e.hp > e.max * 0.5 || e.hp <= 0) return;
  e.warned = true;
  const a = p.angle + (e.home % 2 ? 1.57 : 0),
    k = habitatShots[e.home][0];
  for (let i = -1; i <= 1; i++)
    danger(p.x + i * 64 * Math.cos(a), p.y + i * 64 * Math.sin(a), 32, 1.04 + Math.abs(i) * 0.29, k);
}
function pincer() {
  if (!difficulty || !tier || boss) return;
  // Alterna o lado de ataque. A área de trás fica livre para recuar.
  const side = p.angle + (waveIndex % 2 ? 1 : -1) * 0.58;
  for (let i = 0; i < 2 + (difficulty === 2 ? 1 : 0); i++) {
    const d = 116 + i * 64;
    danger(p.x + Math.cos(side) * d, p.y + Math.sin(side) * d, 43, 1.05 + 0.27 * i, 6);
  }
}
