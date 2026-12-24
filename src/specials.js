// Efeitos temporizados em coordenadas do mapa. Não mudam a orientação de quem dispara.
let effects = [],
  delayed = [];
function later(seconds, fn) {
  delayed.push({ at: clock + seconds, fn });
}
function effect(style, o, k, r, time = 0.36, a = 0, width = 6) {
  effects.push({ style, x: o.x, y: o.y, k, r, time, a, width, start: clock });
}
function tickActions() {
  const pending = delayed;
  delayed = [];
  for (const task of pending)
    if (task.at <= clock) task.fn();
    else delayed.push(task);
  effects = effects.filter((x) => x.start + x.time > clock);
}
function paintActions(g) {
  for (let v of effects) {
    const age = clamp((clock - v.start) / v.time, 0, 1),
      t = tones[v.k];
    g.save();
    g.translate(Math.round(v.x), Math.round(v.y));
    g.rotate(v.a);
    g.globalAlpha = Math.min(1, (1 - age) * 2);
    if (v.style === 'beam') {
      const len = v.r * Math.min(1, age * 6 + 0.15);
      for (let x = 0; x < len; x += 5) {
        const w = v.width * (0.88 + 0.12 * Math.sin(age * 13 + x * 0.09)) * (1 - age * 0.52);
        rect(g, x, -w, 6, 2 * w, t[1]);
        rect(g, x, -w * 0.74, 6, w * 1.48, t[2]);
        rect(g, x, -w * 0.42, 6, 0.84 * w, t[3]);
        rect(g, x, -w * 0.16, 6, w * 0.32, t[4]);
        if (x % 30 === 0) stamp(g, 'star', v.k, x, w * 1.2 * Math.sin(x + age * 19), w * 0.87);
      }
    } else if (v.style === 'cut') {
      let rad = v.r * (0.6 + 0.4 * Math.sin((age * Math.PI) / 2));
      for (let j = -10; j <= 10; j++) {
        let a = j * 0.096 + age * 0.51 - 0.25,
          s = v.width * (1 - Math.abs(j) * 0.079);
        stamp(g, 'beam', v.k, Math.cos(a) * rad, Math.sin(a) * rad, s * 2, a + 1.57);
      }
    } else if (v.style === 'root') {
      for (let i = 0; i < 9; i++) {
        let a = (i * TAU) / 9,
          r = v.r * (0.3 + age * 0.68),
          x = Math.cos(a) * r,
          y = Math.sin(a) * r * 0.72;
        for (let j = 0; j < 7; j++)
          rect(g, x + Math.sin(a + j * 0.61) * 6, y - j * 4 * Math.sin(Math.PI * age), 4, 5, t[1 + (j % 2)]);
        stamp(g, 'leaf', v.k, x, y - 24 * Math.sin(age * Math.PI), 22, a);
      }
    } else {
      let r = v.r * (v.style === 'mark' ? 1 - age * 0.22 : 1 - (1 - age) ** 3);
      disk(g, 0, 0, r, t[2] + '28');
      for (let j = 0; j < 2; j++) {
        g.beginPath();
        g.arc(0, 0, Math.max(1, r - j * 3), 0, TAU);
        g.strokeStyle = t[2 + j];
        g.lineWidth = 3 - j;
        g.stroke();
      }
      if (v.style === 'mark') stamp(g, 'star', v.k, 0, 0, 15 + age * 14, age * 2);
    }
    g.restore();
  }
}
function lineAttack(from, a, len, width, k, hit) {
  effect('beam', from, k, len, 0.4, a, width);
  let x = Math.cos(a),
    y = Math.sin(a);
  for (let e of en)
    if (e.hp > 0) {
      let dx = e.x - from.x,
        dy = e.y - from.y,
        d = dx * x + dy * y;
      if (d >= -e.r && d <= len + e.r && Math.abs(dx * y - dy * x) < width + e.r) hit(e);
    }
}
function specialKind(i = starter) {
  return [6, 24].includes(i) ? 3 : i % 3;
}
function specialName(stage = 0, i = starter) {
  return [
    ['Grass Knot', 'Frenzy Plant'],
    ['Flare Blitz', 'Blast Burn'],
    ['Hydro Pump', 'Hydro Cannon'],
    ['Leaf Blade', 'Solar Blade'],
  ][specialKind(i)][stage === 2 ? 1 : 0];
}
function specialHint() {
  const stage = mode === 'guide' ? 0 : p?.form || 0;
  return (
    specialName(stage) +
    ' · ' +
    [
      'Raízes prendem grupos ao redor dos alvos. Recarga de 12 s.',
      'Avance na direção do movimento e exploda na chegada. Recarga de 8 s.',
      'Um jato de água atravessa a horda. Recarga de 12 s.',
      'Corte vários inimigos com uma sequência de avanços. Recarga de 10 s.',
    ][specialKind()]
  );
}
function superMove() {
  if (mode !== 'play' || p.ult > 0 || p.dash) return;
  const kind = specialKind(),
    final = p.form === 2;
  if (kind === 1) return launchDash();
  say(specialName(p.form), 1.05);
  p.inv = Math.max(p.inv, 1.05);
  p.ult = kind === 3 ? 10 : 12;
  const power = (72 + p.lv * 3) * (final ? 1.4 : 1),
    target = nearest(p),
    a = target ? angle(p, target) : p.angle;
  if (kind === 2) {
    for (let j = 0; j < (final ? 5 : 3); j++)
      later(j * 0.12, () => {
        lineAttack(p, a, 410, final ? 32 : 21, 2, (e) => {
          damage(e, power * 0.62, 2, false, true);
          inflict(e, 2, true);
        });
      });
  } else if (kind === 0) {
    const centers = [{ x: p.x, y: p.y }];
    const sorted = en.filter((e) => e.hp > 0).sort((l, r) => dist(p, l) - dist(p, r));
    for (let e of sorted)
      if (centers.length < (final ? 4 : 3) && centers.every((o) => dist(o, e) > 82))
        centers.push({ x: e.x, y: e.y });
    centers.forEach((o, i) =>
      later(0.07 * i, () => {
        const r = final ? 112 : 94;
        effect('root', o, 0, r, 0.81);
        effect('ring', o, 0, r, 0.52);
        for (let e of en)
          if (dist(e, o) < r + e.r) {
            damage(e, power, 0, false, true);
            e.chill = clock + 3;
            if (!e.big) e.frozen = clock + 1.05;
          }
      }),
    );
  } else {
    const hit = new Set();
    for (let i = 0; i < (final ? 4 : 3); i++)
      later(i * 0.19, () => {
        let e = en.filter((e) => e.hp > 0 && !hit.has(e)).sort((l, r) => dist(p, l) - dist(p, r))[0] || nearest(p);
        if (!e || dist(p, e) > 280) return;
        hit.add(e);
        const dir = angle(p, e),
          len = Math.min(142, dist(p, e) + 18);
        lineAttack(p, dir, len, 14, 0, (foe) => damage(foe, power * 0.65, 0, false, true));
        p.x += len * Math.cos(dir);
        p.y += len * Math.sin(dir);
        effect('cut', p, 0, 62, 0.32, dir, 17);
        explode(p.x, p.y, 69, power * 0.64, 0);
      });
  }
}
