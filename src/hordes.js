let waveIndex = 0;
// Uma margem de segurança fora do retângulo visível, inclusive no celular.
function entranceDistance(a) {
  return Math.min(
    (W / 2 + 35) / Math.max(0.0001, Math.abs(Math.cos(a))),
    (H / 2 + 35) / Math.max(0.0001, Math.abs(Math.sin(a))),
  );
}

const encounters = Array.from({ length: 6 }, (_, grade) =>
  Object.keys(wildProfiles)
    .map(Number)
    .filter((id) => wildProfiles[id][0] === grade),
);
function activeGrades() {
  return stageGrades[stages.indexOf(wildStage(clock))];
}

function roleFor(e) {
  if (e.big) return;
  if (e.id === 81 || e.id === 436) e.traitWait = 2 + 3 * seed(e.uid, mapSeed);
  if (e.grade >= 3 && e.max >= 65) {
    e.heavy = true;
  }
}

function wildStage(t) {
  return stages.find((row) => t < row[0]);
}
// O nível do parceiro não entra no orçamento. O relógio da partida define
// a etapa e, após os 15 min, também a aceleração do modo sem fim.
function hordeBudget(time = clock, mods = tension) {
  const [, base, limit] = wildStage(time);
  const more = rules().rate,
    extra = endless ? Math.max(0, time - 900) / 60 : 0;
  const speed = endless ? 1 + 0.12 * extra : mods.finale ? 0.2 : mods.bossNear ? 0.3 : 1;
  const size = endless ? 1 + 0.08 * extra : mods.finale ? 0.25 : mods.cap;
  const wanted = limit * more * size;
  const weight = endless ? Math.max(1, wanted / 1200) : 1;
  return { rate: (base * more * mods.rate * speed) / weight, cap: weight > 1 ? 1200 : wanted, weight };
}
function weighWild(e, weight) {
  if (weight > 1) {
    e.weight = weight;
    e.hp = e.max = Math.round(e.max * weight);
    e.contact *= weight ** 0.25;
  }
  return e;
}
// O pulso de chegada afasta a horda sem contar abates nem perder o que está no chão.
// Só os Alfas abandonam a luta contra Mewtwo. Em modo sem fim ficam em campo.
function repelFinale() {
  if (!endless) en = en.filter((e) => !e.alpha);
  const force = endless ? 320 : 1100;
  for (const e of en) {
    if (e.big || e.hp <= 0 || e.dash || e.brace) continue;
    const direction = angle(p, e);
    const distance = (unitScale * force) / (9 * (e.mass || (e.heavy ? 1.4 : 1)));
    e.push = { x: distance * Math.cos(direction), y: distance * Math.sin(direction), remaining: 1 };
  }
  burst(p.x, p.y - 8 * unitScale, endless ? 6 : 3, 96, 38);
}
function overtimeWave(weight) {
  if (clock < endless.nextWave) return;
  const sources = currentRound().plain;
  const fast = sources.filter(([id]) => canFly(id) || wildProfiles[id][3] >= 40);
  const crossing = endless.waves % 2 === 1 && fast.length > 0;
  const choices = crossing ? fast : sources.slice();
  const id = weightedDraw(choices, 1, wildRandom)[0];
  const amount = 30 + Math.round(Math.max(0, clock - 900) / 15);
  const count = Math.max(12, Math.round(amount / weight));
  tensionWave(crossing ? 'swarm' : 'ring', count, id, weight);
  endless.waves++;
  endless.nextWave = clock + 40;
}
function rarityOfWild(e, roll) {
  if (e.big || roll >= (e.weight || 1) / wildShinyDenominator) return;
  // O brilho muda PV e recompensa. A espécie conserva o seu modo de ataque.
  e.shiny = true;
  e.hp = e.max = e.max * 8;
  e.xp = Math.max(1, e.xp ?? 1) * 10;
}

function scheduledWaves() {
  while (waveIndex < waveEvents.length && clock >= waveEvents[waveIndex][0]) {
    const [, kind, count] = waveEvents[waveIndex];
    tensionWave(kind, count, encounterPlan().events[waveIndex++]);
    if (!boss) warn(kind === 'ring' ? 'Cerco · procure uma saída!' : 'Debandada!', 1.24);
  }
}

// O Voltorb selvagem dá tempo de sair da área ou interromper a explosão.
// O Voltorb coletável (field.js) continua sendo um bônus para o parceiro.
const fuseTime = 1.1;
const fuseCues = [0, 0.32, 0.58, 0.78, 0.92, 1.02];
const blastReach = (e) => e.r + 26 * unitScale;
function voltStep(e, dt) {
  if (e.id !== 100 || e.spitter || e.flyby || e.big || e.hp <= 0) return false;
  if (e.fuse == null) {
    if (dist(e, p) > e.r + p.r + 14 * unitScale || p.buffs?.[4] > clock) return false;
    e.fuse = fuseTime;
    e.beep = 0;
    e.moving = false;
    e.angle = angle(e, p);
    if (!p.voltTip && !urgent) {
      p.voltTip = true;
      warn('Voltorb · Afaste-se da explosão!', 1.35);
    }
  }
  tickPose(e, dt);
  e.fuse -= dt;
  if (e.fuse > 1e-9) {
    if (fuseTime - e.fuse >= fuseCues[e.beep]) sfx('fuse', 45, e.beep++);
    return true;
  }
  sfx('blast', 140);
  const fuseRadius = blastReach(e);
  const power = bodyDamage(e) * 2.5;
  burst(e.x, e.y, 1, fuseRadius, 24);
  burst(e.x, e.y, 6, fuseRadius * 0.65, 12);
  // A própria explosão não concede XP. Um vizinho derrotado deixa os itens
  // habituais, sem bônus de tipo, equipamentos ou ataque do parceiro.
  e.hp = 0;
  if (dist(e, p) < fuseRadius + 0.7 * p.r) damage(p, power, 1, false, false, hitSource(e, 'Self-Destruct'));
  for (const other of en) {
    if (other.hp <= 0 || dist(e, other) >= fuseRadius + other.r) continue;
    damage(other, other.big ? power : Math.ceil(other.max * 0.6), 1, false, false, null);
    knockBack(other, angle(e, other), 140);
  }
  return true;
}
function paintFuse(g, e) {
  const fuseRadius = blastReach(e);
  const f = clamp(1 - e.fuse / fuseTime, 0, 1);
  const pulse = Math.sin(f * 33 + f * f * 12) > 0;
  const ice = e.frozen > clock;
  disk(g, e.x, e.y, fuseRadius, ice ? '#278db235' : '#ec173536');
  disk(g, e.x, e.y, f * fuseRadius, ice ? '#7defff55' : '#ed253954');
  g.save();
  g.beginPath();
  g.arc(e.x, e.y, fuseRadius, 0, TAU);
  g.lineWidth = 2;
  g.strokeStyle = ice ? '#aaeaff' : pulse ? '#fff1ad' : '#a21539';
  g.stroke();
  g.restore();
  glow(g, e.x, e.y, pulse ? 36 : 19, ice ? 2 : 1, pulse ? 0.92 : 0.55);
  label(g, '!', e.x, e.y - 24, pulse ? 'white' : '#ffdd64', 24, 2);
}
// O traçado do Magnemite fica no mundo. O aviso, a luz e a colisão usam
// o mesmo segmento, mesmo que a horda empurre o atirador após a mira.
const beamReach = 240 * unitScale,
  beamWidth = 7 * unitScale;
function magnetStep(e, dt) {
  if (e.id !== 81 || e.spitter || e.flyby || e.big || e.hp <= 0) return false;
  if (!e.beam) {
    e.traitWait -= dt;
    if (e.traitWait > 0 || dist(e, p) > 150 * unitScale || !inFieldView(e, -8 * unitScale)) return false;
    const y = e.y - e.r;
    e.angle = Math.atan2(p.y - p.r - y, p.x - e.x);
    e.beam = { x: e.x, y, a: e.angle, delay: 0.8 };
    sfx('beamCharge', 300);
    e.moving = false;
    if (!urgent && !p.beamTip) {
      p.beamTip = true;
      warn('Magnemite · Saia da linha do raio!', 1.1);
    }
    return true;
  }
  tickPose(e, dt);
  const beam = e.beam;
  beam.delay -= dt;
  if (beam.delay > 1e-9) return true;
  if (beam.delay <= -0.3 + 1e-9) {
    e.beam = null;
    e.traitWait = 5;
    return true;
  }
  if (!beam.firing) {
    beam.firing = true;
    sfx('beam', 300);
    attack(e, beam.a, 0.5, null);
  }
  const dx = p.x - beam.x,
    dy = p.y - p.r - beam.y,
    c = Math.cos(beam.a),
    s = Math.sin(beam.a);
  const along = clamp(dx * c + dy * s, 0, beamReach);
  if (Math.hypot(dx - along * c, dy - along * s) < beamWidth / 2 + 0.7 * p.r)
    damage(p, bodyDamage(e) * 1.6, 4, false, false, hitSource(e, 'Raio'));
  return true;
}
function paintMagnetBeam(g, e) {
  const b = e.beam;
  const ice = e.frozen > clock;
  g.save();
  g.translate(b.x, b.y);
  g.rotate(b.a);
  const line = (width, color) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(beamReach, 0);
    g.stroke();
  };
  g.lineCap = 'round';
  line(beamWidth, ice ? '#5199d799' : b.firing ? '#ff6824' : '#d722445e');
  if (!b.firing) {
    g.setLineDash([8, 6]);
    g.lineDashOffset = b.delay * 70;
  }
  line(b.firing ? 7 : 3, ice ? '#e9ffff' : b.firing ? '#fff57b' : '#ffedac');
  if (b.firing) line(3, 'white');
  glow(g, 0, 0, b.firing ? 31 : 22 - 14 * b.delay, ice ? 2 : 6, 0.9);
  g.restore();
}
// Bronzor renova a proteção em vez de somar escudos. A duração segue o
// relógio da partida, mesmo se o aliado congelar ou o Bronzor cair.
const wardRadius = 56 * unitScale;
function bronzorPulse(e, dt) {
  if (e.big || e.spitter || e.flyby || e.hp <= 0) return;
  e.traitWait -= dt;
  if (e.traitWait > 0 || !inFieldView(e, -8 * unitScale)) return;
  let protectedAny = false;
  for (const ally of en) {
    if (ally === e || ally.big || ally.hp <= 0 || dist(e, ally) >= wardRadius) continue;
    ally.ward = Math.round(ally.max * 0.4);
    ally.wardUntil = clock + 6;
    protectedAny = true;
  }
  e.traitWait = protectedAny ? 5 : 0.5;
  if (protectedAny) {
    sfx('enemyPulse', 140);
    attack(e, angle(e, p), 0.5, null);
    burst(e.x, e.y, 2, wardRadius, 12);
    if (!p.wardTip && !urgent) {
      p.wardTip = true;
      warn('Bronzor · Escudos nos selvagens próximos!', 1.8);
    }
  }
}
function wardHit(e, hit) {
  const absorbed = Math.min(e.ward, hit);
  e.ward -= absorbed;
  popNumber(e, 'ward', absorbed, '#80deff');
  return hit - absorbed;
}
function paintWard(g, e, center, w, h) {
  g.save();
  g.beginPath();
  g.ellipse(e.x, center, w / 2 + 4, h / 2 + 4, 0, 0, TAU);
  g.fillStyle = '#68caff28';
  g.fill();
  g.globalAlpha = Math.min(1, 2 * (e.wardUntil - clock));
  g.lineWidth = 2;
  g.strokeStyle = '#85e7ff';
  g.stroke();
  g.restore();
}
function windUpRush(e, d) {
  if (e.id === 100 && !e.elite) return;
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
  const length = z.length ?? z.life * 610;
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
  if (!e.big) {
    e.x = p.x + 0.7 * (p.x - e.x);
    e.y = p.y + 0.7 * (p.y - e.y);
    return;
  }
  let a = angle(p, e);
  // Uma investida ou um disparo já anunciado deve terminar no ponto de origem.
  if (e.cast || e.dash || e.rush?.until > clock) return;
  if (p.moving) {
    e.returnSide = e.returnSide === 1 ? -1 : 1;
    a = p.angle + (e.returnSide * Math.PI) / 3;
  }
  const r = Math.max(entranceDistance(a) + 9, (p.r || 12) + (e.r || 11) + 35);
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
      e.contact ?? 8,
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
    danger(
      p.x + i * 64 * Math.cos(a),
      p.y + i * 64 * Math.sin(a),
      32,
      1.04 + Math.abs(i) * 0.29,
      k,
      hitSource(e, 'Explosão'),
    );
}

// Mantém só os vizinhos a até uma célula de distância no teste de colisão.
function spreadHorde() {
  const cells = new Map();
  for (const a of en) {
    if (a.flyby || a.brace || a.hp <= 0) continue;
    const x = Math.floor(a.x / 48),
      y = Math.floor(a.y / 48);
    const at = x + y * 65536;
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const bucket = cells.get(at + i + j * 65536);
        if (!bucket) continue;
        for (const b of bucket) {
          const dx = a.x - b.x,
            dy = a.y - b.y,
            r = a.r + b.r - 3;
          const sq = dx * dx + dy * dy;
          if (sq >= r * r) continue;
          if (!sq) {
            a.x += 0.5;
            b.x -= 0.5;
            continue;
          }
          const k = 0.28 * (r / Math.sqrt(sq) - 1);
          a.x += dx * k;
          a.y += dy * k;
          b.x -= dx * k;
          b.y -= dy * k;
        }
      }
    if (!cells.has(at)) cells.set(at, []);
    cells.get(at).push(a);
  }
}
