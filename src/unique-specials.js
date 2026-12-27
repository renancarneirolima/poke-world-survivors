// Especiais de tipos adicionais. As cargas e impactos pertencem ao parceiro,
// independentemente dos seis golpes automáticos escolhidos.
const uniqueSpecials = (() => {
  // Tipo, nomes antes/depois da última forma, padrão, recarga, preparo,
  // potência, quantidade, escala final, nome curto e descrição da pausa.
  const book = new Map([
    [3,'Dragon Pulse','Draco Meteor','rain',11,0.45,30,52,10,16,1.30,'METEORO','Meteoros caem sobre a horda e podem queimar.'],
    [4,'Toxic Spikes','Malignant Chain','trail',11,0.20,30,50,18,26,1.25,'VENENO','Acelera e planta espinhos venenosos por onde passa.'],
    [5,'Air Cutter','Aeroblast','fan',9,0.30,30,50,5,7,1.30,'VENTO','Espalha lâminas de ar na direção do movimento.'],
    [7,'Shadow Ball','Astral Barrage','ring',9,0.30,30,50,10,16,1.25,'SOMBRAS','Dispara esferas sombrias em todas as direções. Pode paralisar.'],
    [8,'Thunderbolt','Bolt Strike','bolt',9,0.35,34,58,5,8,1.25,'RAIOS','Atinge vários alvos em sequência com raios paralisantes.'],
    [9,'Icicle Crash','Blizzard','rain',10,0.40,26,42,11,18,1.25,'NEVE','Uma tempestade de gelo reduz a velocidade dos alvos.'],
    [10,'Hyper Voice','Boomburst','nova',9,0.25,28,48,1,2,1.30,'SOM','Uma onda sonora que acompanha o parceiro e afasta inimigos.'],
    [11,'Vacuum Wave','Aura Sphere','ring',9,0.30,32,54,10,16,1.25,'AURA','Esferas de aura irradiam ao redor do parceiro.'],
    [12,'Bulldoze','Precipice Blades','fan',10,0.35,32,54,5,7,1.30,'TERRA','Abre fendas em leque, fazendo a horda perder velocidade.'],
    [13,'Psychic','Expanding Force','nova',9,0.30,30,50,1,2,1.35,'MENTE','Expande uma onda psíquica capaz de desacelerar.'],
    [14,'Dark Pulse','Night Daze','nova',9,0.30,28,48,1,2,1.30,'NOITE','Emite pulsos que podem adormecer os alvos.'],
    [15,'Magnet Bomb','Doom Desire','bolt',10,0.40,40,68,4,6,1.45,'METAL','Bombardeia alvos com projéteis de metal.'],
    [16,'Pin Missile','Attack Order','ring',9,0.30,24,40,12,20,1.20,'ENXAME','Um enxame parte em todas as direções e pode envenenar.'],
    [17,'Rock Slide','Stone Edge','rain',10,0.40,32,52,10,16,1.25,'ROCHAS','Provoca uma chuva de rochas ao redor do parceiro.'],
    [18,'Dazzling Gleam','Light of Ruin','bolt',9,0.35,30,52,6,9,1.20,'LUZ','Fachos de luz atingem a horda e podem fazê-la dormir.'],
  ].map(([tag, base, last, shape, cd, prep, a, b, n, m, area, short, text]) =>
    [tag, { tag, base, last, shape, cd, prep, a, b, n, m, area, short, text }]));
  const symbols = ['leaf', 'flame', 'drop', 'orb', 'barb', 'wing', 'star', 'orb', 'star',
    'iceLance', 'ring', 'orb', 'quake', 'ring', 'crescent', 'gem', 'wing', 'coal', 'star'];
  const ailments = {
    3: ['burn', 0.3, 2, 0.3], 4: ['poison', 1, 3, 0.3], 7: ['paralysis', 0.3, 1.2, 0],
    8: ['paralysis', 0.6, 1.6, 0], 9: ['slow', 1, 1.5, 0.6], 12: ['slow', 1, 1, 0.5],
    13: ['slow', 0.6, 1.2, 0.5], 14: ['sleep', 0.35, 1.5, 0], 16: ['poison', 0.4, 3, 0.25],
    18: ['sleep', 0.35, 1.5, 0],
  };
  const weatherTags = { rain: 2, sun: 1, snow: 9 };
  const appliance = [1, 2, 9, 5, 0];
  function tag(i = starter, stage = 0) {
    const play = mode !== 'guide' && mode !== 'menu' && i === starter;
    const tera = play ? battleForms.element() : -1;
    if (tera >= 0) return tera;
    if (i < 27) return i % 3;
    if (play && p?.id === 351) return weatherTags[sky?.id] ?? 10;
    if (play && p?.id === 479) return appliance[p.appliance] ?? 8;
    const initial = !play && typeof partners !== 'undefined' && partners.stats(i)?.[0]?.[stage]?.[0];
    const selected = play ? p?.types?.[0] : initial;
    return Number.isInteger(selected) && selected !== 6 ? selected : 10;
  }
  function kind(i, stage = 0) {
    if ((i === 6 || i === 24) && (i !== starter || mode === 'guide' || battleForms.element() < 0)) return 3;
    const t = tag(i, stage);
    return t < 3 ? t : 4;
  }
  function title(stage, i = starter) {
    const spec = book.get(tag(i, stage));
    if (spec) return stage === 2 ? spec.last : spec.base;
    return '';
  }
  function hint() {
    const spec = book.get(tag());
    if (!spec) return '';
    return title(mode === 'guide' ? 0 : p?.form) + ' · ' + spec.text + ' Recarga de ' + prettyStat(rechargeTime()) + ' s.';
  }
  function short() {
    return book.get(tag())?.short || '';
  }
  function recharge() { return book.get(tag())?.cd || 0; }
  function icon(g, x, y, w) {
    const t = tag();
    stamp(g, symbols[t], paintType[t], x, y, w);
  }
  function cast() {
    const s = book.get(tag());
    if (!s) return false;
    journalMission('special');
    const at = clock;
    p.ult = p.ultDuration = rechargeTime();
    p.specialCharge = { kind: 4, at, time: s.prep, spec: s };
    say(title(p.form), 1.1);
    sfx('specialCharge');
    return true;
  }
  function release(s) {
    p.specialCharge = null;
    p.skillPose = { kind: 0, at: clock };
    comboMove(0);
    sfx('specialBlast');
    const final = p.form === 2, n = final ? s.m : s.n;
    const size = (final ? s.area : s.tag === 15 ? 1.15 : 1) * unitScale * areaScale();
    const { tag, shape } = s;
    const power = specialPower(s.a, s.b);
    const status = ailments[tag];
    const statusSpec = status && { status: status[0], chance: status[1], time: status[2], power: status[3] };
    const targets = shape === 'bolt' || shape === 'rain' ? nearby(n, p, shape === 'rain' ? 210 : 420) : [];
    const rot = p.angle;
    const pulses = p.specialPulses ??= [];
    for (let j = 0; j < n; j++) {
      const v = { shape, tag, power, statusSpec, k: paintType[tag], age: 0, life: 0.45, size,
        x: p.x, y: p.y, dir: rot, r: 18 * size, hits: new Set() };
      if (shape === 'bolt' || shape === 'rain') {
        const bolt = shape === 'bolt';
        const focus = (bolt || j < n * 0.6) && targets[j];
        const q = rot + 2.4 * j, d = (bolt ? 180 : 210) * Math.sqrt((j + 0.5) / n);
        v.x = focus ? focus.x : p.x + d * Math.cos(q);
        v.y = focus ? focus.y : p.y + d * Math.sin(q);
        v.age = -(bolt ? 0.14 + 0.07 * j : 0.1 + 0.9 * j / n);
        v.r = (bolt ? 32 : 26) * size;
        v.life = 0.28;
      } else if (shape === 'nova') {
        v.age = -0.18 * j;
      } else if (shape === 'trail') {
        v.age = -j * 0.09;
        v.life = 1.6;
        v.r = 21 * size;
        p.toxicSteps = n * 0.09;
      } else {
        const fan = shape === 'fan';
        v.dir += fan ? (j - (n - 1) / 2) * 0.21 : TAU * j / n;
        v.life = fan ? 0.9 : 0.85;
        v.r = (fan ? 18 : 12) * size;
        v.dx = (fan ? 350 : 420) * Math.cos(v.dir);
        v.dy = (fan ? 350 : 420) * Math.sin(v.dir);
      }
      pulses.push(v);
    }
  }
  function tick(dt) {
    if (!p.specialPulses?.length) return;
    p.toxicSteps = Math.max(0, (p.toxicSteps || 0) - dt);
    let n = 0;
    for (const v of p.specialPulses) {
      v.age += dt;
      if (v.age >= v.life) continue;
      p.specialPulses[n++] = v;
      if (v.age < 0) continue;
      if (v.shape === 'nova') {
        v.r = 12 + 190 * v.size * v.age / v.life;
        v.x = p.x;
        v.y = p.y;
      } else if (v.shape === 'trail') {
        if (v.age <= dt) { v.x = p.x; v.y = p.y; }
      } else if (v.dx != null) {
        v.x += v.dx * dt;
        v.y += v.dy * dt;
      } else if (v.age > 0.1) continue;
      if (v.age <= dt || v.dx != null) hitProps(v.x, v.y, v.r);
      for (const e of en) {
        if (e.hp <= 0 || v.hits.has(e) || dist(e, v) > e.r + v.r || mazeBlocks(e)) continue;
        v.hits.add(e);
        damage(e, v.power, v.k, false, true, v.tag);
        if (v.statusSpec) attackStatus(e, v.statusSpec, v.power);
        knockBack(e, angle(p, e), v.shape === 'nova' ? 240 : 82);
        if (v.shape === 'ring') { v.age = v.life; break; }
      }
    }
    p.specialPulses.length = n;
  }
  function charge(g, s, t) {
    const k = paintType[s.tag];
    for (let i = 0; i < 9; i++) {
      const dir = i * TAU / 9 + t * 4;
      const dist = 48 - 34 * t;
      const x = p.x + Math.cos(dir) * dist, y = p.y - 14 + Math.sin(dir) * dist;
      rect(g, x - 3, y - 3, 6, 6, tones[k][i % 2 + 2]);
      rect(g, x - 1, y - 1, 3, 3, '#fff');
    }
  }
  function field(g) {
    if (!p.specialPulses?.length) return;
    for (const v of p.specialPulses) {
      const { x, y, tag, shape, k, r, age } = v;
      if (age < -0.14 || (age < 0 && shape !== 'bolt' && shape !== 'rain')) continue;
      const t = Math.max(0, age / v.life);
      g.save();
      g.translate(x, y - 8);
      g.globalAlpha *= 1 - t ** 3;
      if (age < 0) {
        const z = age * 610;
        stamp(g, symbols[tag], k, z * 0.4, z, 38, z * 0.04);
        rect(g, -8, 6, 16, 3, tones[k][3]);
      } else if (shape === 'bolt' || shape === 'rain') {
        if (tag === 8) {
          for (let i = 0; i <= 15; i++) {
            const dx = Math.round(Math.cos(1.3 * i + age * 28) * 5);
            rect(g, dx - 4, -8 * i, 12, 10, '#f9d453');
            rect(g, dx - 2, -8 * i, 7, 10, '#fff');
          }
        }
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6 + t, d = t * r;
          stamp(g, symbols[tag], k, d * Math.cos(a), d * Math.sin(a), 16 - 9 * t, a);
        }
      } else if (shape === 'nova') {
        for (let i = 0; i < 9; i++) {
          const dir = i * TAU / 9 + t;
          pulseArc(g, 0, 0, r, dir, dir + 0.57, tones[k][2], 7);
          pulseArc(g, 0, 0, r - 3, dir, dir + 0.39, tones[k][4], 3);
          if (tag === 10) rect(g, r * Math.cos(dir), r * Math.sin(dir), 5, 10, '#fff6ba');
          if (tag === 14) stamp(g, 'crescent', 5, r * Math.cos(dir), r * Math.sin(dir), 22, dir + 1.5);
        }
      } else if (shape === 'trail') {
        const h = (1 - t) * r;
        for (let i = -1; i <= 1; i++) stamp(g, 'barb', 3, i * h * 0.52, 0, h * 1.25, i * 0.8);
      } else {
        g.rotate(v.dir);
        if (tag === 11) pixelFx.aura(g, age * 21, 0, 0, 2.8 * r);
        else {
          for (let i = 1; i <= 5; i++)
            rect(g, -i * r * 0.44, Math.sin(age * 23 - i) * 6, 8 - i, 8 - i, tones[k][i < 3 ? 3 : 2]);
          stamp(g, symbols[tag], k, 0, 0, 2.5 * r, tag === 12 ? age * 9 : 0);
        }
      }
      g.restore();
    }
  }

  const enabled = () => !!(p?.moves?.quick || p?.moves?.turn);
  const manual = () => !!p?.manualLunges && enabled();
  function toggleLabel() {
    const moves = [p.moves.quick && 'Quick Attack', p.moves.turn && 'U-turn'].filter(Boolean);
    return moves.join(' / ') + ' · ' + (manual() ? 'Manual' : 'Automático');
  }
  function manualRow() {
    return enabled()
      ? '<button id="manualLunges" onclick="uniqueSpecials.toggle()">' + toggleLabel() + '</button><br>'
      : '';
  }
  function toggle() {
    if (mode !== 'pause' || !enabled()) return;
    recordAction('toggleLunges');
    p.manualLunges = !p.manualLunges;
    const button = $('#manualLunges');
    if (button) button.textContent = toggleLabel();
  }
  function next() {
    if (!manual()) return;
    if (!p.moves.quick) return 'turn';
    if (!p.moves.turn || !(p.cooldowns.quick > clock)) return 'quick';
    return (p.cooldowns.turn || 0) < p.cooldowns.quick ? 'turn' : 'quick';
  }
  function trigger(dir = heading()) {
    const key = next();
    if (!key || mode !== 'play' || p.lunge || p.dash || p.specialCharge || p.bladeChain ||
        transit || p.cooldowns[key] > clock || p.nextLunges?.length) return false;
    const stats = attackStats(key);
    const target = key === 'quick' ? offsetAt(p, dir ?? p.angle, 218) : nearby(1, p, moveReach(key, stats))[0];
    if (!target) return false;
    recordAction('lunge', dir);
    p.cooldowns[key] = clock + stats.cooldown;
    act(key, target);
    return true;
  }
  function control(add) {
    const key = next();
    if (!key) return;
    const wait = Math.max(0, (p.cooldowns[key] || 0) - clock);
    const name = key === 'quick' ? 'Quick' : 'U-turn';
    add(3, name, key === 'quick' ? 10 : 16, wait ? Math.ceil(wait) + 's' : '»', wait ? 0 : 1);
  }
  return { tag, kind, title, hint, short, recharge, icon, cast, release, tick, charge, field,
    manual, manualRow, toggle, trigger, control };
})();
