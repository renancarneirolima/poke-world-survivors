// Efeitos temporizados em coordenadas do mapa. Não mudam a orientação de quem dispara.
let effects = [],
  delayed = [];
function later(seconds, fn, key = activeMove) {
  delayed.push({ at: clock + seconds, fn, key });
}
function effect(style, o, k, r, time = 0.36, a = 0, width = 6) {
  effects.push({ style, x: o.x, y: o.y, k, r, time, a, width, start: clock });
}
// Investidas dos golpes automáticos usam o relógio da simulação e preservam a direção do jogador.
function moveLunge(dir, distance, options = {}) {
  const lunge = { dir, distance, options, age: 0, touched: new Set() };
  if (p.lunge || p.dash) (p.nextLunges ??= []).push(lunge);
  else p.lunge = lunge;
}
function advanceLunge(dt) {
  if (!p || p.dash || (!p.training && transit)) return;
  if (!p.lunge && p.nextLunges?.length) p.lunge = p.nextLunges.shift();
  const l = p.lunge;
  if (!l) return;
  const { time = 0.14, inv = 0.3, radius = 18, hit, done, key } = l.options;
  if (key && !p.moves[key]) {
    p.lunge = null;
    return;
  }
  if (l.age === 0) p.inv = Math.max(p.inv || 0, inv);
  const end = Math.min(time, l.age + dt);
  const distance = (l.distance * (end - l.age)) / time;
  l.age = end;
  // Passos curtos impedem que a investida atravesse árvores e inimigos pequenos.
  const steps = Math.max(1, Math.ceil(Math.abs(distance) / 5));
  const dx = (Math.cos(l.dir) * distance) / steps,
    dy = (Math.sin(l.dir) * distance) / steps;
  for (let j = 0; j < steps; j++) {
    p.x += dx;
    p.y += dy;
    if (!p.training) settleTerrain(p);
    if (hit)
      for (const e of en) {
        if (e.hp <= 0 || l.touched.has(e) || dist(e, p) > radius + e.r) continue;
        l.touched.add(e);
        hit(e);
      }
  }
  if (end >= time) {
    p.lunge = null;
    done?.();
  }
}
function tickActions(dt = 1 / 90) {
  advanceLunge(dt);
  const pending = delayed;
  delayed = [];
  for (const task of pending)
    if (task.at <= clock) castAs(task.key, task.fn);
    else delayed.push(task);
  tickEarlyMoves();
  updateMiddleMoves(dt);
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
      const r = v.style === 'roar' ? v.r : v.r * (v.style === 'mark' ? 1 - age * 0.22 : 1 - (1 - age) ** 3);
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
  sliceProps(from.x, from.y, from.x + len * x, from.y + len * y, width);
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
function rechargeTime() {
  const claw = mode === 'guide' ? 0 : clamp(p?.speed || 0, 0, ranks.speed);
  return [11, DASH_CD - DASH_CLAW_STEP * claw, 12, 10][specialKind()];
}
function specialPose() {
  if (!p.skillPose) return;
  let { at, kind } = p.skillPose,
    age = clock - at;
  const m = motion(p.id);
  if (kind === 3 && age < 0.76) return { clip: m.clips.Swing || m.melee, age: age % 0.19, len: 0.19 };
  if (kind === 2 && age < 0.57) return { clip: m.attack, age, len: 0.57 };
  if (kind === 0 && age < 0.54) return { clip: m.clips.Charge || m.attack, age, len: 0.54 };
}
function specialHint() {
  const stage = mode === 'guide' ? 0 : p?.form || 0;
  return (
    specialName(stage) +
    ' · ' +
    [
      stage === 2
        ? 'Raízes prendem e semeiam os sobreviventes.'
        : 'Raízes prendem grupos ao redor dos alvos.',
      stage === 2
        ? 'Avance, exploda e incendeie o chão na chegada.'
        : 'Avance na direção do movimento e exploda na chegada.',
      stage === 2
        ? 'Uma rajada em leque atravessa a horda e dissipa disparos.'
        : 'Um jato de água atravessa a horda e dissipa disparos.',
      stage === 2
        ? 'Quatro cortes com um impacto maior no fim.'
        : 'Corte vários inimigos com uma sequência de avanços.',
    ][specialKind()] +
    ' Recarga de ' +
    prettyStat(rechargeTime()) +
    ' s.'
  );
}
function superMove() {
  if (mode !== 'play' || p.ult > 0 || p.dash) return;
  const kind = specialKind(),
    final = p.form === 2;
  recordAction('special', heading());
  if (kind === 1) {
    journalMission('dash');
    journalMission('special');
    launchDash();
    return comboMove(DASH_TIME);
  }
  if (kind === 3 && (!nearest(p) || dist(p, nearest(p)) > 280)) {
    sfx('denied');
    say('Aproxime-se de um alvo', 0.8);
    return;
  }
  journalMission('special');
  sfx(kind === 2 ? 'splash' : kind === 3 ? 'charge' : 'specialBlast');
  p.skillPose = { kind, at: clock };
  say(specialName(p.form), 1.05);
  p.inv = Math.max(p.inv, 1.05);
  p.ult = rechargeTime();
  comboMove(0);
  const power = (final ? (kind === 2 ? 52 : 54) : 30) * (1 + 0.04 * (p.lv - 1)),
    target = nearest(p),
    a = target ? angle(p, target) : p.angle;
  if (kind === 2) {
    for (let j = 0; j < (final ? 5 : 3); j++)
      later(j * 0.12, () => {
        const dir = a + (final ? [0, 0.24, -0.24, 0.12, -0.12][j] : 0);
        shots = shots.filter((b) => !b.bad || dist(p, b) > 410 || Math.cos(angle(p, b) - dir) < 0.95);
        lineAttack(p, dir, 410, final ? 32 : 21, 2, (e) => {
          damage(e, power * 0.62, 2, false, true);
          inflict(e, 2, true);
          if (!e.big) e.chill = clock + 1.6;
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
            if (final) seedFoe(e, true);
            e.chill = clock + 3;
            immobilize(e, 1.05);
          }
      }),
    );
  } else {
    const hit = new Set();
    for (let i = 0; i < (final ? 4 : 3); i++)
      later(i * 0.19, () => {
        let e =
          en.filter((e) => e.hp > 0 && !hit.has(e)).sort((l, r) => dist(p, l) - dist(p, r))[0] || nearest(p);
        if (!e || dist(p, e) > 280) return;
        hit.add(e);
        const dir = angle(p, e),
          len = Math.min(142, dist(p, e) + 18);
        lineAttack(p, dir, len, 14, 0, (foe) => damage(foe, power * 0.65, 0, false, true));
        p.x += len * Math.cos(dir);
        p.y += len * Math.sin(dir);
        // O impacto de cada corte sai do ponto de chegada livre, como no dash de fogo.
        settleTerrain(p);
        effect('cut', p, 0, 62, 0.32, dir, 17);
        if (final && i === 3) effect('ring', p, 6, 97, 0.48);
        explode(p.x, p.y, final && i === 3 ? 97 : 69, power * 0.64, 0);
      });
  }
}

function comboMove(delay) {
  if (!p.metro) return;
  later(delay, () => {
    const pool = Object.keys(p.moves).filter((k) => k !== 'trail' && k !== 'fusion');
    for (let i = 0; i < p.metro && pool.length; i++) {
      const [key] = pool.splice(Math.floor(runRandom() * pool.length), 1);
      if (key === 'orbit') p.orbitState = null;
      else if (techniques[key]) p.cooldowns[key] = 0;
      else p[key === 'basic' ? 'cd' : key] = 0;
    }
  });
}
