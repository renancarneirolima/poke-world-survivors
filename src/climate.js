// A frente é única. Em cada sorteio só entram climas compatíveis com o bioma.
const fronts = [
  { id: 'rain', name: 'Chuva', k: 2, symbol: 'drop', tip: 'Água +50% · Fogo −25%' },
  { id: 'sun', name: 'Sol forte', k: 1, symbol: 'star', tip: 'Fogo +50% · Água −25%' },
  { id: 'snow', name: 'Neve', k: 5, symbol: 'star', immune: [9], tip: 'Gelo imune · dano até 30% PV' },
  { id: 'sand', name: 'Areia', k: 6, symbol: 'ring', immune: [12, 15, 17], tip: 'Terra, Pedra e Aço imunes' },
  { id: 'fog', name: 'Neblina', k: 3, symbol: 'orb', tip: 'Visão reduzida nas bordas' },
];
// A ordem segue os habitats de world.js.
const localWeather = [
  { snow: 5, fog: 1, clear: 2 },
  { sun: 4, rain: 3, clear: 3 },
  { rain: 4, fog: 3, clear: 3 },
  { rain: 4, fog: 2, sun: 1, clear: 3 },
  { fog: 5, rain: 2, clear: 2 },
  { sand: 4, fog: 1, clear: 3 },
  { sun: 5, sand: 2, clear: 2 },
  { sand: 6, sun: 3, clear: 1 },
];
let sky = null,
  nextWeather = 40,
  weatherPulse = Infinity,
  calledFront = null;
function resetClimate() {
  sky = null;
  nextWeather = 40;
  weatherPulse = Infinity;
  calledFront = null;
}
function rollClimate(id, current, roll) {
  const choices = Object.entries(localWeather[id]).filter(([k]) => k !== current);
  let left = roll * choices.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [key, weight] of choices) if ((left -= weight) < 0) return key;
  return 'clear';
}
function beginWeather(id, duration) {
  const definition = fronts.find((o) => o.id === id);
  nextWeather = clock + duration;
  weatherPulse = clock + 2.5;
  sky = definition ? { ...definition, start: clock, until: nextWeather } : null;
  if (sky && typeof journalMission === 'function') journalMission('weather');
}
// Um golpe pode chamar chuva ou sol sem descartar o tempo restante da frente local.
function setClimate(id, duration) {
  if (!calledFront) calledFront = { id: sky?.id || 'clear', remaining: Math.max(0, nextWeather - clock) };
  beginWeather(id, duration);
}
function climateImmune(target) {
  return !!sky?.immune?.some((type) => target.types?.includes(type));
}
function weatherDamage() {
  const room = Math.floor(p.hp - p.max * 0.3);
  if (room > 0 && !climateImmune(p) && !climateShelter(sky?.id)) {
    const amount = Math.min(room, Math.max(1, Math.round(p.max * 0.012)));
    damage(p, amount, 4, false, false, sky.name);
  }
  for (const e of en) {
    if (e.hp <= 0 || climateImmune(e)) continue;
    damage(e, Math.max(1, Math.round(e.max * (e.big ? 0.005 : 0.04))), sky.k, false, false, null, sky);
  }
}
function updateClimate() {
  const id = biome?.id ?? 0;
  if (calledFront && clock >= nextWeather) {
    const { id: old, remaining } = calledFront;
    calledFront = null;
    if (remaining > 0 && localWeather[id][old]) beginWeather(old, remaining);
  }
  if (clock >= nextWeather || (!calledFront && sky && !localWeather[id][sky.id])) {
    const pick = rollClimate(id, sky?.id || 'clear', runRandom());
    beginWeather(pick, 50 + runRandom() * 35);
  }
  if (sky?.immune && clock >= weatherPulse) {
    weatherPulse = clock + 2.5;
    weatherDamage();
  }
}
function climateFactor(element) {
  if (p?.passive === 'cloudNine' || p?.passive === 'airLock') return 1;
  if (!sky || (sky.k !== 1 && sky.k !== 2) || (element !== 1 && element !== 2)) return 1;
  return sky.k === element ? 1.5 : 0.75;
}
function paintWinter(g, t, snow) {
  rect(g, 0, 0, W, H, snow ? '#bdd6ff14' : '#e6a2361e');
  const count = Math.ceil((W * H) / (snow ? 3100 : 4250));
  for (let i = 0; i < count; i++) {
    const x0 = seed(i, 145) * W + t * (snow ? 26 : -169) * (1 + (i % 3) * 0.35) - p.x * 0.35;
    const y0 = seed(i, 176) * H + t * (snow ? 31 : 14) + Math.sin(i + t * 1.4) * 9 - p.y * 0.35;
    const x = ((x0 % W) + W) % W,
      y = ((y0 % H) + H) % H;
    if (snow) {
      const s = (i % 3) + 1;
      rect(g, x - s, y, s * 2 + 1, 1, '#ffffffb6');
      rect(g, x, y - s, 1, 2 * s + 1, '#ffffffc6');
    } else rect(g, x, y, 4 + (i % 13), 1 + (i % 2), i % 2 ? '#fff4c771' : '#be742150');
  }
}
function paintFog(g, t) {
  const radius = Math.min(W, H) * 0.42;
  const fog = g.createRadialGradient(W / 2, H / 2, radius * 0.49, W / 2, H / 2, radius * 1.5);
  fog.addColorStop(0, '#e9f6ff00');
  fog.addColorStop(0.6, '#b2c5eb60');
  fog.addColorStop(1, '#969fb7b0');
  rect(g, 0, 0, W, H, fog);
  for (let i = 0; i < 14; i++) {
    const x = ((t * 15 + i * 87) % (W + 340)) - 170;
    oval(g, x, H * seed(i, 71), 72 + (i % 4) * 27, 9 + (i % 3) * 5, '#f0f6ff18');
  }
}
function paintClimate(g) {
  if (!sky) return;
  const t = clock - sky.start;
  g.save();
  g.globalAlpha = clamp(Math.min(t, sky.until - clock), 0, 1);
  if (sky.id === 'fog') paintFog(g, t);
  else if (sky.immune) paintWinter(g, t, sky.id === 'snow');
  else if (sky.k === 2) {
    rect(g, 0, 0, W, H, '#1a37652a');
    g.strokeStyle = '#c1e5ffb0';
    g.lineWidth = 1.15;
    g.beginPath();
    for (let i = 0; i < Math.ceil((W * H) / 3500); i++) {
      const speed = 220 + 123 * seed(i, 71);
      const x = (((seed(i, 7) * W - speed * 0.39 * t - p.x * 0.34) % W) + W) % W;
      const y = (((seed(i, 9) * H + speed * t - p.y * 0.34) % H) + H) % H;
      const len = 5 + (i % 6);
      g.moveTo(x, y);
      g.lineTo(x - len * 0.39, y + len);
    }
    g.stroke();
    g.strokeStyle = '#b4eaff8a';
    g.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      const age = t * 1.6 + i * 0.17,
        n = Math.floor(age);
      const x = (((seed(i, n) * W - p.x) % W) + W) % W,
        y = (((seed(n, i) * H - p.y) % H) + H) % H;
      g.beginPath();
      g.ellipse(x, y, 1 + 5 * (age - n), 1 + 2 * (age - n), 0, 0, TAU);
      g.stroke();
    }
  } else {
    rect(g, 0, 0, W, H, '#ffbc3916');
    for (let i = -1; i < 8; i++) {
      const x = (i * W) / 6 + Math.sin(t * 0.4 + i) * 49,
        w = 28 + seed(i, 43) * 78;
      g.fillStyle = '#fff3ae13';
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + w, 0);
      g.lineTo(x + w - H * 0.36, H);
      g.lineTo(x - H * 0.47, H);
      g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = (((W * seed(i, 3) + t * 17 - p.x * 0.56) % W) + W) % W,
        y = (((H * seed(i, 21) - t * 26 - p.y * 0.56) % H) + H) % H;
      stamp(g, 'star', 6, x, y, 4 + 3 * Math.sin(i + t * 3));
    }
  }
  g.restore();
}
function climateHud(g, span = W) {
  if (!sky) return;
  const sm = span < 670;
  if (sm) {
    stamp(g, sky.symbol, sky.k, span / 2 + 46, 28, 17);
    label(g, Math.ceil(sky.until - clock) + 's', span / 2 + 46, 42, 'white', 12, 1);
  } else {
    const x = span / 2 - 63;
    stamp(g, sky.symbol, sky.k, x, 29, 21);
    label(g, Math.ceil(sky.until - clock) + 's', x - 13, 29, 'white', 14, 1, 'right');
  }
  if (!urgent && clock - sky.start < 3.2 && clock >= (msgUntil || 0)) {
    const y = boss ? 105 : sm ? 96 : 79;
    hudBox(g, span / 2 - 99, y - 14, 198, 42);
    label(g, sky.name, span / 2, y, tones[sky.k][3], 19, 1);
    label(g, climateImmune(p) ? 'Seu parceiro é imune' : sky.tip, span / 2, y + 16, '#eef4ff', 16, 1);
  }
}
