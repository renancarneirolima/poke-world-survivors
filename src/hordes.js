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
function wave(cap) {
  const kind = waveIndex++ % 3;
  const a = p.moving ? p.angle : Math.random() * TAU;
  const n = Math.min(cap - en.length, 22, 9 + 2 * difficulty + tier);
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
}
