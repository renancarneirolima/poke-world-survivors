// Efeitos temporizados em coordenadas do mapa. Não mudam a orientação de quem dispara.
let effects = [],
  delayed = [];
function later(seconds, fn, key = activeMove) {
  delayed.push({ at: clock + seconds, fn, key });
}
function effect(style, o, k, r, time = 0.36, a = 0, width = 6, key = activeMove) {
  effects.push({ key, style, x: o.x, y: o.y, k, r, time, a, width, start: clock });
}
// Investidas dos golpes automáticos usam o relógio da simulação e preservam a direção do jogador.
function moveLunge(dir, distance, options = {}) {
  if (activeMove && !options.key) options = { ...options, key: activeMove };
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
    if (done) castAs(key, done);
  }
}
function tickActions(dt = 1 / 90) {
  advanceLunge(dt);
  tickSpecialMoves(dt);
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
  partnerFx.movement(g);
  catalogImpact.movement(g);
  legendLook.charge(g);
  for (let v of effects) {
    if (upgradeFx.action(g, v)) continue;
    const age = clamp((clock - v.start) / v.time, 0, 1),
      t = tones[v.k];
    g.save();
    g.translate(Math.round(v.x), Math.round(v.y));
    g.rotate(v.a);
    g.globalAlpha = Math.min(1, (1 - age) * 2);
    if (partnerFx.action(g, v, age) || catalogImpact.action(g, v, age) ||
        catalogField.action(g, v, age) || familyLook.action(g, v, age) ||
        legendLook.action(g, v, age) || tutorFx.landing(g, v, age)) {
      g.restore();
      continue;
    }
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
  return uniqueSpecials.kind(i);
}
function specialName(stage = 0, i = starter) {
  if (legendTraits.deoxys(i)) return 'Forme Change';
  if (mode !== 'guide' && i === starter && typeof battleForms !== 'undefined' && battleForms.element() < 0 && battleForms.title())
    return battleForms.title();
  if (mode === 'guide' && partners.refKey(i) === 'honedge' && stage === 2) return 'Stance Change';
  if (i === starter && mode !== 'guide' && familyAbilities.stance()) return 'Stance Change';
  if (uniqueSpecials.applianceReady(i)) return 'Forme Change';
  const typed = uniqueSpecials.title(stage, i);
  if (typed) return typed;
  return [
    ['Grass Knot', 'Frenzy Plant'],
    ['Flare Blitz', 'Blast Burn'],
    ['Hydro Pump', 'Hydro Cannon'],
    ['Leaf Blade', 'Solar Blade'],
  ][uniqueSpecials.kind(i, stage)][stage >= partners.maxForm(i) ? 1 : 0];
}
function rechargeTime() {
  if (legendTraits.deoxys()) return 2;
  const kind = specialKind();
  const preview = mode === 'guide' || !p;
  if (uniqueSpecials.applianceReady()) return 3;
  if (!preview && familyAbilities.stance()) return 2;
  if (kind === 4) return Math.max(4, uniqueSpecials.recharge() * (preview ? 1 : paceOf()));
  if (kind === 1) {
    const claw = preview ? 0 : clamp(p.speed || 0, 0, ranks.speed);
    return DASH_CD - DASH_CLAW_STEP * claw;
  }
  return Math.max(4, [11, 0, 12, 8][kind] * (preview ? 1 : paceOf()));
}

// Power Herb encurta a duração total, sem reiniciar o tempo já transcorrido.
function reduceSpecialTime() {
  const cut = (p.herb || 0) * 0.25 + (p.specialRecharge || 0) + passiveStat('specialRecharge');
  if (p.bladeChain) {
    p.bladeChain.cut += cut;
    return;
  }
  if (!(p.ult > 0)) return;
  const total = p.ultDuration ?? rechargeTime();
  const saved = Math.min(cut, p.ult, Math.max(0, total - 4));
  p.ult -= saved;
  p.ultDuration = total - saved;
}

function specialSpeed() {
  if (p.specialCharge) return 0.45;
  if (p.toxicSteps > 0) return 1.15;
  const f = p.specialField;
  return f?.kind === 2 && clock - f.at < 0.75 ? 0.3 : 1;
}

function specialPose() {
  const prep = p.specialCharge;
  if (prep) {
    const m = motion(p.id);
    return { clip: m.clips.Charge || m.attack, age: clock - prep.at, len: prep.time };
  }
  if (!p.skillPose) return;
  const { kind, at } = p.skillPose,
    age = clock - at;
  const len = kind === 3 ? 0.19 : kind === 2 ? 0.75 : 0.33;
  if (age < len) {
    const m = motion(p.id);
    return { clip: kind === 3 ? m.clips.Swing || m.melee : m.attack, age, len };
  }
}
function specialHint() {
  if (legendTraits.deoxys()) return legendTraits.hint();
  const form = typeof battleForms !== 'undefined' && battleForms.hint();
  if (form) return form;
  if (mode !== 'guide' && familyAbilities.stance()) return abilityBook.stanceChange.note;
  if (uniqueSpecials.applianceReady()) return 'Forme Change · Troque o aparelho de Rotom para mudar o tipo e a trajetória de Discharge. Recarga de 3 s.';
  const typed = uniqueSpecials.hint();
  if (typed) return typed;
  const stage = mode === 'guide' ? 0 : p?.form || 0;
  const final = stage >= partners.maxForm();
  const text = [
    'Carregue por 0,4 s e erga ' +
      (final ? 'três' : 'dois') +
      ' anéis de raízes que desaceleram os inimigos.',
    final
      ? 'Avance, exploda e incendeie o chão na chegada.'
      : 'Avance na direção do movimento e exploda na chegada.',
    'Mire enquanto carrega por 0,55 s. O jato contínuo empurra inimigos e dissipa disparos.',
    'Salte até o alvo mais próximo. Aperte de novo em até 0,5 s para encadear até ' +
      (final ? 'quatro' : 'três') +
      ' cortes.',
  ][specialKind()];
  return specialName(stage) + ' · ' + text + ' Recarga de ' + prettyStat(rechargeTime()) + ' s.';
}

function superMove() {
  if (mode !== 'play' || p.dash || transit) return;
  if (p.ult > 0.25 || p.specialCharge) return;
  recordAction('special', heading());
  if (p.ult > 0 || p.bladeChain?.jumping || (specialKind() === 3 && p.lunge)) {
    p.specialBuffered = clock + 0.25;
    return;
  }
  beginSpecial();
}
function beginSpecial() {
  const kind = specialKind();
  p.specialBuffered = null;
  if (typeof battleForms !== 'undefined' && battleForms.special()) return;
  if (familyAbilities.switchStance()) return;
  if (legendTraits.deoxys()) return legendTraits.cycle();
  if (uniqueSpecials.rotate()) return;
  if (uniqueSpecials.cast()) return;
  if (kind === 1) {
    journalMission('dash');
    journalMission('special');
    launchDash();
    return comboMove(DASH_TIME);
  }
  if (!p.bladeChain) {
    journalMission('special');
    say(specialName(p.form), 1.05);
  }
  if (kind === 3) return startBladeJump();
  p.ult = p.ultDuration = rechargeTime();
  p.specialCharge = { kind, at: clock, time: kind === 2 ? 0.55 : 0.4 };
  sfx('specialCharge');
}
function specialPower(base, final) {
  return (partners.finalForm() ? final : base) * (1 + 0.04 * (p.lv - 1));
}
function specialScale(last) {
  return unitScale * areaScale() * (partners.finalForm() ? last : 1);
}

// Cada trecho do jato e cada raiz têm sua própria janela de colisão.
// O ponto de lançamento e a direção só são fixados no fim do preparo.
function releaseSpecial(kind) {
  p.specialCharge = null;
  p.skillPose = { kind, at: clock };
  comboMove(0);
  const water = kind === 2,
    scale = specialScale(water ? 1.35 : 1.3);
  const f = (p.specialField = {
    kind,
    at: clock,
    x: p.x,
    y: p.y,
    dir: p.angle,
    r: 9 * scale,
    time: water ? 0.75 : 0.8,
    power: water ? specialPower(30, 52) * 0.22 : specialPower(30, 54),
    points: [],
  });
  const add = (a, d, delay) =>
    f.points.push({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, a, delay, hits: new Map() });
  if (water) {
    sfx('splash');
    f.len = 210 * scale;
    f.speed = 900 * unitScale;
    for (let d = 12 * unitScale; d < f.len; d += 9 * unitScale) add(f.dir, d, d / f.speed);
  } else {
    sfx('specialBlast');
    for (let ring = 0; ring < (partners.finalForm() ? 3 : 2); ring++) {
      const radius = (26 + 24 * ring) * scale,
        count = Math.round((TAU * radius) / (16 * unitScale));
      for (let i = 0; i < count; i++) add(ring * 0.4 + (TAU * i) / count, radius, 0.13 * ring);
    }
  }
  burst(p.x, p.y, kind, 40, 15);
}

function tickSpecialField(f) {
  const age = clock - f.at;
  if (age >= f.time + f.points[f.points.length - 1].delay) {
    p.specialField = null;
    return;
  }
  const water = f.kind === 2;
  for (const point of f.points) {
    if (age < point.delay || age >= point.delay + f.time) continue;
    if (!point.open) {
      point.open = true;
      hitProps(point.x, point.y, f.r);
    }
    for (const e of en) {
      if (
        e.hp <= 0 ||
        Math.abs(point.x - e.x) > f.r + e.r ||
        dist(e, point) > f.r + e.r ||
        point.hits.get(e) > clock
      )
        continue;
      point.hits.set(e, water ? clock + 0.14 : Infinity);
      damage(e, f.power, f.kind, false, true);
      knockBack(e, point.a, water ? 70 : 30);
      if (!water && e.hp > 0) slowFoe(e, 0.6, 0.75);
    }
  }
  if (!water || !shots.length) return;
  const dx = Math.cos(f.dir),
    dy = Math.sin(f.dir);
  const head = Math.min(f.len, age * f.speed),
    tail = Math.max(0, (age - f.time) * f.speed);
  shots = shots.filter((b) => {
    if (!b.bad) return true;
    const x = b.x - f.x,
      y = b.y - f.y,
      along = x * dx + y * dy;
    return along < tail || along > head || Math.abs(x * dy - y * dx) > f.r + (b.r || 0);
  });
}
function endBladeChain() {
  p.ult = p.ultDuration = Math.max(4, rechargeTime() - p.bladeChain.cut);
  p.bladeChain = null;
}
function startBladeJump() {
  const chain = (p.bladeChain ??= { left: partners.finalForm() ? 4 : 3, cut: 0 });
  let target = null,
    reach = 170 * unitScale;
  for (const e of en) {
    if (e.hp <= 0 || e === chain.last || (W && H && !inFieldView(e, -8 * unitScale))) continue;
    const d = dist(e, p);
    if (d < reach) {
      target = e;
      reach = d;
    }
  }
  chain.last = target;
  chain.left--;
  chain.jumping = true;
  const dir = target ? angle(p, target) : p.angle;
  const distance = target ? reach + 10 * unitScale : 70 * unitScale;
  const scale = specialScale(1.2),
    power = specialPower(24, 40);
  const start = { x: p.x, y: p.y };
  p.skillPose = { kind: 3, at: clock, start, dir };
  sfx('specialCharge');
  moveLunge(dir, distance, {
    time: 0.1,
    inv: 0.3,
    radius: 11 * scale,
    hit(e) {
      damage(e, power * 0.6, 0, false, true);
      knockBack(e, dir, 90);
    },
    done() {
      chain.jumping = false;
      sliceProps(start.x, start.y, p.x, p.y, 11 * scale);
      const r = 22 * scale;
      p.bladeSlash = { x: p.x, y: p.y, dir, r, power, until: clock + 0.07, hits: new Set() };
      hitProps(p.x, p.y, r);
      effect('cut', p, 0, r, 0.3, dir, 17);
      burst(p.x, p.y, 0, r, target ? 18 : 8);
      sfx('specialBlast');
      if (!target || !chain.left) endBladeChain();
      else chain.until = clock + 0.5;
      comboMove(0, p.bladeChain ? 1 : Infinity);
    },
  });
}
function tickSpecialMoves(dt = 1 / 90) {
  if (!p) return;
  uniqueSpecials.tick(dt);
  const chain = p.bladeChain;
  if (chain && !chain.jumping && (clock >= chain.until ||
      (chain.branchSpec?.mega && !megaSpecials.current()))) endBladeChain();
  if (p.specialBuffered != null) {
    if (clock > p.specialBuffered) p.specialBuffered = null;
    else if (mode === 'play' && p.ult <= 0 && !p.lunge && !p.dash && !p.specialCharge) beginSpecial();
  }
  const c = p.specialCharge;
  if (c && clock >= c.at + c.time) {
    if (c.spec) uniqueSpecials.release(c.spec);
    else releaseSpecial(c.kind);
  }
  if (p.specialField) tickSpecialField(p.specialField);
  const slash = p.bladeSlash;
  if (!slash) return;
  if (clock >= slash.until) {
    p.bladeSlash = null;
    return;
  }
  for (const e of en) {
    if (e.hp <= 0 || slash.hits.has(e) || dist(slash, e) > slash.r + e.r) continue;
    slash.hits.add(e);
    damage(e, slash.power, 0, false, true);
    knockBack(e, slash.dir, 220);
  }
}

function paintSpecialMoves(g) {
  if (typeof battleForms !== 'undefined') battleForms.field(g);
  uniqueSpecials.field(g);
  const charge = p.specialCharge;
  if (charge?.spec) uniqueSpecials.charge(g, charge.spec, clamp((clock - charge.at) / charge.time, 0, 1));
  else if (charge) {
    const t = clamp((clock - charge.at) / charge.time, 0, 1),
      k = charge.kind;
    const range = 28 + 22 * (1 - t);
    glow(g, p.x, p.y, range + 15, k, 0.35 + t * 0.52);
    for (let i = 0; i < 14; i++) {
      const a = (i * TAU) / 14 + t * 2;
      const u = (t * 1.6 + i * 0.37) % 1;
      const r = range * (1.5 - u);
      stamp(
        g,
        k === 2 ? 'drop' : 'leaf',
        k,
        p.x + r * Math.cos(a),
        p.y + r * Math.sin(a),
        6 + u * 10,
        a + 1.57,
      );
    }
    if (k === 2) {
      // O indicador acompanha a última direção até o disparo.
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.angle);
      const reach = 210 * specialScale(1.35);
      for (let d = 40; d < reach; d += 18) {
        g.globalAlpha = 0.25 + 0.6 * t;
        rect(g, d, -1, 8, 3, tones[2][3]);
      }
      stamp(g, 'star', 2, reach, 0, 16 + t * 8, clock * 4);
      g.restore();
    }
  }
  const f = p.specialField;
  if (f?.kind === 2) paintWaterJet(g, f);
  if (f?.kind === 0) paintRootRings(g, f);
  const chain = p.bladeChain,
    pose = p.skillPose;
  if (pose?.kind === 3 && pose.start && clock - pose.at < 0.18) {
    const { start, dir } = pose;
    const reach = dist(p, start);
    g.save();
    g.globalAlpha = 0.85 * (1 - (clock - pose.at) / 0.18);
    g.translate(start.x, start.y);
    g.rotate(dir);
    for (let d = 0; d < reach; d += 8) {
      const w = 4 + 8 * Math.sin((Math.PI * d) / reach);
      rect(g, d, -w, 8, w * 2, tones[0][2]);
      rect(g, d, -w * 0.4, 8, w * 0.8, tones[0][4]);
      if (d % 32 === 0) stamp(g, 'leaf', 0, d, Math.sin(d) * 18, 18, clock * 12 + d);
    }
    g.restore();
  }
  if (chain && !chain.jumping && !chain.branchSpec) {
    const fraction = clamp((chain.until - clock) / 0.5, 0, 1);
    for (let i = 0; i < chain.left; i++)
      stamp(g, 'leaf', 0, p.x + (i - (chain.left - 1) / 2) * 16, p.y - 39, 17, -0.4);
    rect(g, p.x - 21, p.y - 30, 42, 5, tones[0][0]);
    rect(g, p.x - 20, p.y - 29, 40 * fraction, 3, tones[0][3]);
  }
}
function paintWaterJet(g, f) {
  const age = clock - f.at,
    front = Math.min(f.len, age * f.speed),
    back = Math.max(0, (age - f.time) * f.speed);
  if (front <= back) return;
  g.save();
  g.translate(f.x, f.y);
  g.rotate(f.dir);
  evolvedFx.jet(g, back, front, f.r, age);
  g.restore();
}
function paintRootRings(g, f) {
  const color = tones[0];
  for (const point of f.points) {
    const age = clock - f.at - point.delay;
    if (age < 0 || age >= f.time) continue;
    const { x, y, a } = point;
    const h = Math.min(1, age * 8, (f.time - age) * 5) * f.r;
    const curve = Math.sin(age * 8 + 3 * a) * h * 0.44;
    disk(g, x, y, h * 0.7, '#12332966');
    for (let j = 0; j < 5; j++) {
      const u = j / 5,
        w = h * (0.42 - 0.29 * u);
      const xx = x + curve * u,
        yy = y - h * 1.65 * u;
      rect(g, xx - w, yy - h * 0.36, w * 2, h * 0.42, color[0]);
      rect(g, xx - w * 0.63, yy - h * 0.36, w * 1.26, h * 0.42, color[2]);
      rect(g, xx, yy - h * 0.36, w * 0.33, h * 0.42, color[3]);
    }
    stamp(g, 'leaf', 0, x + curve, y - h * 1.68, h * 1.45, 0.6 * Math.sin(a * 3 + age * 5));
    if (age < 0.22) stamp(g, 'star', 6, x + curve, y - h * 2, 16 * (1 - age / 0.22), a);
  }
}
function comboMove(delay, limit = Infinity) {
  if (!p.metro) return;
  later(delay, () => {
    const pool = Object.keys(p.moves).filter((k) => k !== 'trail' && k !== 'fusion');
    for (let i = 0; i < Math.min(limit, p.metro) && pool.length; i++) {
      const [key] = pool.splice(Math.floor(runRandom() * pool.length), 1);
      if (key === 'orbit') p.orbitState = null;
      else if (techniques[key]) p.cooldowns[key] = 0;
      else p[key === 'basic' ? 'cd' : key] = 0;
    }
  });
}
