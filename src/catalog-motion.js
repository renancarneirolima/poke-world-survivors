// A pose é local ao contato. Os efeitos só consultam o relógio e o campo já simulado.
// Nenhuma textura é criada por quadro. As peças usam a mesma cache dos demais ataques.
const catalogMotion = (() => {
  function segment(g, x, y, x2, y2, color, width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();
  }
  function flash(g, x, y, r, color) {
    rect(g, x - r, y - 2, r * 2, 4, color);
    rect(g, x - 2, y - r, 4, r * 2, color);
    rect(g, x - 2, y - 2, 4, 4, '#fff');
  }
  function spark(g, x, y, d, h, color) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + d * 0.5, y - h * 0.6);
    g.lineTo(x + d * 0.4, y + h * 0.46);
    g.lineTo(x + d, y - h);
    g.lineWidth = 6;
    g.strokeStyle = color;
    g.stroke();
    g.lineWidth = 2;
    g.strokeStyle = '#ffffec';
    g.stroke();
  }
  // As duas placas correm no trilho e soltam a pressão no fim do aperto.
  function vise(g, r, t) {
    const gap = 24 * clamp(1 - 3 * t + 5 * Math.max(0, t - 0.46), 0, 1);
    g.save();
    g.scale(r / 36, r / 36);
    rect(g, -31, -33, 9, 66, '#412c47');
    rect(g, -29, -32, 4, 64, '#e3eaf7');
    for (const s of [-1, 1]) {
      g.save();
      g.scale(1, s);
      g.translate(0, gap);
      rect(g, -34, 5, 61, 15, '#412c47');
      rect(g, -31, 8, 55, 9, '#d96c23');
      rect(g, -31, 8, 55, 4, '#ffc14a');
      for (let x = -10; x < 24; x += 8) {
        rect(g, x, 0, 6, 7, '#412c47');
        rect(g, x + 1, 2, 4, 5, '#ffeeb1');
      }
      rect(g, -31, 7, 9, 9, '#604461');
      rect(g, -29, 9, 5, 5, '#f1edf8');
      g.restore();
    }
    g.restore();
  }

  // Cada mandíbula gira sobre a articulação. A ponta curva toca primeiro.
  function mandibles(g, r, t) {
    const open = Math.min(1, Math.abs(t * 2.5 - 0.96));
    for (const s of [-1, 1]) {
      g.save();
      g.scale(1, s);
      g.translate(-r * 0.84, 0);
      g.rotate(open * 0.46);
      g.scale(r / 20, r / 20);
      for (let i = 0; i < 10; i++) {
        const y = 2 * Math.round(5 * Math.sin(i * 0.35));
        const h = 12 - Math.floor(i / 2);
        rect(g, 4 * i, y, 5, h, '#153940');
        rect(g, 4 * i, y + 2, 5, h - 4, i < 7 ? '#9aca22' : '#f0ff96');
        if (i === 3 || i === 6) rect(g, 4 * i, y - 4, 4, 7, '#ddf850');
      }
      rect(g, 2, 4, 4, 4, '#fffbdc');
      g.restore();
    }
    if (t > 0.35) {
      const f = (t - 0.35) / 0.65;
      for (const s of [-1, 1]) stamp(g, 'leaf', 0, r * f, s * r * f, r * 0.8, s * 4 * f);
    }
  }

  function jaws(g, r, t, edge, tooth, count) {
    const gap = r * (0.04 + 0.56 * Math.min(1, Math.abs(2.25 * t - 0.86)));
    for (const s of [-1, 1]) {
      g.save();
      g.scale(1, s);
      g.translate(0, gap);
      g.beginPath();
      g.moveTo(-r, r * 0.16);
      for (let j = 0; j < count; j++) {
        const x = r * (2 * j / count - 1);
        g.lineTo(x, 0.48 * r);
        g.lineTo(x + r / count, j === 0 || j === count - 1 ? 0 : 0.18 * r);
      }
      g.lineTo(r, r * 0.54);
      g.lineTo(-r * 0.25, r * 0.86);
      g.closePath();
      g.lineWidth = 3;
      g.strokeStyle = edge;
      g.stroke();
      g.fillStyle = tooth;
      g.fill();
      g.restore();
    }
  }
  function jab(g, z, dir) {
    const { key, k, r } = z;
    const t = clamp((clock - z.born) / (z.until - z.born), 0, 1);
    const hit = Math.sin(Math.PI * t);
    g.translate(z.x, z.y);
    g.rotate(dir);
    g.globalAlpha *= Math.min(1, (1 - t) * 2.4);
    g.lineJoin = 'bevel';
    if (z.icon === 'dex_fang' || key === 'dex_viseGrip' || key === 'dex_bugBite') {
      if (key === 'dex_viseGrip') {
        vise(g, r, t);
      } else if (key === 'dex_bugBite') {
        mandibles(g, r, t);
      } else if (key === 'dex_poisonFang') {
        jaws(g, r, t, '#6c1a94', '#ffcfff', 4);
        for (const s of [-1, 1]) stamp(g, 'drop', 3, s * r * 0.6, r * t * 1.55, r * 0.86, -dir);
      } else {
        jaws(g, r, t, '#48174b', '#d48bff', 5);
        pulseArc(g, 0, 0, r * (0.74 + t), t * 8, t * 8 + 4.5, '#91185d', 4);
      }
      if (t > 0.25 && t < 0.57) flash(g, 0, 0, r * 0.7, '#fff482');
      return;
    }
    const x = (hit - 0.75) * r * 0.62;
    if (key === 'dex_dualChop' || key === 'dex_stormThrow') {
      const chop = key === 'dex_dualChop';
      g.rotate(chop ? 2.4 * (t - 0.5) : -4 * t);
      for (let i = 0; i < 3; i++) {
        const a = i * 0.5;
        pulseArc(g, 0, 0, r * (0.64 + 0.22 * i), a - 2, a + (chop ? 0 : 2), tones[k][i + 2], 4);
      }
      stamp(g, chop ? 'dex_slash' : 'eventFist', k, x, 0, r * 2.1, Math.PI / 2);
      return;
    }
    if (key === 'dex_hornAttack' || key === 'dex_furyAttack') {
      const fury = key === 'dex_furyAttack';
      for (const s of [-1, 1]) {
        segment(g, -r * (0.8 + t), s * r * 0.56, x, s * r * 0.36, '#ffedbe', 3);
        if (fury) stamp(g, 'drillTip', 6, x - r * 0.55, r * s * 0.5, r, Math.PI / 4);
      }
      stamp(g, 'drillTip', k, x, 0, r * (fury ? 1.9 : 2.6), Math.PI / 4);
      flash(g, x + 0.9 * r, 0, r * hit * 0.5, '#ffad51');
      return;
    }
    if (key === 'dex_fakeOut') {
      const clap = clamp(1 - Math.abs(t - 0.34) * 2.8, 0, 1);
      for (const s of [-1, 1]) {
        g.save();
        g.scale(1, s);
        g.translate(0, r * (1.17 - 0.91 * clap));
        g.rotate(0.47 * (1 - clap));
        g.scale(1, 0.72 - 0.3 * clap);
        stamp(g, 'auraPalm', 6, 0, 0, r * 1.68);
        g.restore();
        if (t > 0.28) {
          const d = r * (0.53 + 1.1 * t);
          for (let i = -1; i <= 1; i++) rect(g, s * d - 4, i * 7, i ? 7 : 12, 3, '#fff7c9');
        }
      }
      if (clap > 0.5) flash(g, 0, 0, clap * r, '#ffcb47');
      return;
    }
    for (const s of [-1, 1]) {
      if (key === 'dex_thunderPunch') spark(g, -1.6 * r, s * r * 0.6, 2.9 * r, s * (0.6 - hit) * r, '#ffae17');
      if (key === 'dex_cometPunch') {
        segment(g, -r * (2 + t), s * r * 0.42, x, 0, '#ffc03d', r * 0.33);
        stamp(g, 'star', 6, -r * (0.8 + t), s * r * hit, 0.76 * r, t * 7);
      }
      if (key === 'dex_dizzyPunch') {
        const a = t * TAU;
        stamp(g, 'star', 6, s * Math.cos(a) * r, s * Math.sin(a) * r, r, t * 8);
        pulseArc(g, 0, 0, r * (0.65 + t * 0.5), a + s * 1.5 - 1, a + s * 1.5 + 1, '#fff685', 3);
      }
    }
    if (key === 'dex_firePunch' || key === 'dex_icePunch' || key === 'dex_poisonJab') {
      for (let i = -2; i <= 2; i++) {
        const side = i * r * 0.4;
        if (key === 'dex_firePunch') stamp(g, 'flame', 1, -r * (0.55 + t) + Math.abs(side), side, 1.36 * r, -1.57 - i * 0.28);
        if (key === 'dex_icePunch') stamp(g, 'eventShard', 2, Math.cos(i * 0.8) * r * (0.6 + t), side * (0.95 + t), r * 1.24, 1.57 + i * 0.8);
        if (key === 'dex_poisonJab') disk(g, x + r * Math.cos(i * 1.6) * (0.67 + t), side * (1 + t), r * 0.26, '#e683ff');
      }
    }
    stamp(g, key === 'dex_highJumpKick' ? 'eventBoot' : 'eventFist', key === 'dex_poisonJab' ? 3 : k,
      x, 0, (1.6 + hit * 0.54) * r, Math.PI / 2);
    if (hit > 0.68) flash(g, x + r * 0.7, 0, (hit - 0.68) * 1.6 * r, tones[k][3]);
  }

  // A trilha termina no ângulo efetivo da lâmina, sem pintar o arco à frente.
  function sweep(g, z, angle, turn, length, r) {
    const { key, k } = z;
    const t = clamp((clock - z.born) / (z.until - z.born), 0, 1);
    const delta = -Math.sign(turn);
    const tail = turn * Math.min(0.4, t);
    const start = Math.min(-tail, 0), end = Math.max(0, -tail);
    g.translate(z.x, z.y);
    g.rotate(angle);
    const tip = length - 0.38 * r;
    if (key === 'dex_ironTail') {
      const bend = Math.sin(t * Math.PI);
      for (let i = 0; i < 6; i++) {
        const d = i / 5;
        stamp(g, 'gem', 5, 14 + d * (tip - 14), bend * delta * Math.sin(d * Math.PI) * 9, r * (1.5 - d * 0.5), d);
      }
      pulseArc(g, 0, 0, tip, start, end, '#daf7ff', 4);
      flash(g, tip, 0, 0.84 * r, '#82c9ff');
    } else if (key === 'dex_wingAttack' || key === 'dex_steelWing') {
      const steel = key === 'dex_steelWing';
      g.scale(1, delta);
      for (let i = 0; i < 4; i++) {
        const x = 19 + (tip - 19) * i / 3;
        const y = (1 - i / 3) * r;
        stamp(g, 'wing', steel ? 5 : k, x, y, r * (1.65 + i * 0.46), 0.65 - i * 0.21);
        if (steel) segment(g, x - 14, y, x + 5, y - 10, '#e5fdff', 3);
        else rect(g, x, y + t * r * 1.8, 6, 3, '#d3fbff');
      }
      if (steel) flash(g, tip * t, 0, 10, '#88eaff');
    } else if (key === 'dex_tropKick') {
      pulseArc(g, 0, 0, tip, start, end, '#80e457', 7);
      for (let i = 0; i <= 3; i++) {
        const a = -tail * i / 3, d = tip - i * 6;
        stamp(g, 'leaf', 0, d * Math.cos(a), d * Math.sin(a), 1.5 * r - i, a + t * 6);
      }
      stamp(g, 'eventBoot', 0, tip, 0, r * 2.8, delta * 0.3);
    } else {
      const claw = key === 'dex_crushClaw', night = key === 'dex_nightSlash';
      const scissor = key === 'dex_xScissor';
      const edge = night ? '#7752c8' : scissor ? '#428939' : claw ? '#956141' : '#e34940';
      const core = night ? '#ffb6fd' : scissor ? '#caff81' : '#fff4cd';
      const count = claw ? 3 : night ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const d = tip - i * r * 0.75;
        pulseArc(g, 0, 0, d, start, end, edge, claw ? 7 : 12);
        pulseArc(g, 0, 0, d, start, end, core, claw ? 3 : 5);
        segment(g, count === 1 ? 17 : d - 12, delta * (scissor ? 13 : 6), d + 4, -delta * 5, edge, 8);
        segment(g, count === 1 ? 17 : d - 12, delta * (scissor ? 13 : 6), d + 4, -delta * 5, core, 4);
      }
      if (scissor) segment(g, tip - 15, 0, tip - 1, delta * 16, '#c8ff6b', 5);
      if (night) stamp(g, 'dex_slash', 3, tip - 8, 0, 2.7 * r, 0.6);
      if (claw) stamp(g, 'dex_boulder', 6, tip + 7, -delta * t * r, r * 0.82, t * 8);
      if (!claw && !night && Math.abs(t - 0.5) < 0.24) flash(g, tip, 0, r, core);
    }
  }
  function rush(g, z, angle, time) {
    const { key, k, r } = z;
    const t = clamp((clock - z.born) / time, 0, 1);
    g.translate(z.x, z.y);
    g.rotate(angle);
    const reach = r * (0.6 + t * 1.85);
    if (key === 'dex_jetPunch' || key === 'dex_fishiousRend') {
      for (const s of [-1, 1]) {
        segment(g, -reach, s * r * 0.9, r * 0.8, 0, '#1786ed', 8);
        segment(g, -reach, s * r * 0.9, r * 0.8, 0, '#c6ffff', 3);
        stamp(g, 'drop', 2, -reach * 0.72, s * r, r * 0.85, -1.6);
      }
      if (key === 'dex_jetPunch') stamp(g, 'eventFist', 2, r * 0.76, 0, 1.92 * r, Math.PI / 2);
      else {
        g.translate(0.78 * r, 0);
        jaws(g, r, t * 0.7, '#1668bd', '#ccfcff', 6);
      }
    } else if (key === 'dex_lunge' || key === 'dex_acrobatics') {
      const bug = key === 'dex_lunge';
      for (const s of [-1, 1]) {
        const flap = Math.sin(t * 9);
        const h = s * (0.68 + 0.3 * (bug ? flap : s * flap)) * r;
        stamp(g, 'wing', bug ? 0 : k, -0.4 * r, h, r * 1.88, s * (0.6 + flap * 0.36));
        segment(g, -reach, h, r * 0.25, 0, bug ? '#bcfc4b' : '#f0fdff', 3);
      }
      if (bug) stamp(g, 'drillTip', 0, r * 0.62, 0, r * 1.8, Math.PI / 4);
      else pulseArc(g, 0, 0, r, t * TAU, t * TAU + 4.7, '#8fe6ff', 4);
    } else {
      for (const s of [-1, 1]) {
        spark(g, -reach, s * r * 0.56, reach + r, s * r * Math.cos(t * 11) * 0.64, '#fda511');
        if (key === 'dex_nuzzle') stamp(g, 'heart', 4, -reach * 0.6, s * r * (0.65 + t), r, -angle);
      }
      if (key === 'dex_boltBeak') stamp(g, 'drillTip', 6, 0.9 * r, 0, 2.15 * r, Math.PI / 4);
      else stamp(g, key === 'dex_nuzzle' ? 'heart' : 'star', key === 'dex_nuzzle' ? 4 : 6, r * 0.8, 0, r * 1.48, key === 'dex_nuzzle' ? -angle : 8 * t);
    }
  }

  function pulse(g, z, icon) {
    const { key, k, r } = z;
    const t = (clock - z.born) / (z.until - z.born);
    g.translate(z.x, z.y);
    if (key === 'dex_hyperVoice') {
      for (let i = 0; i < 3; i++) pulseArc(g, 0, 0, r * (1 - i * 0.17), 0, TAU, i ? '#9beaef98' : '#fff9f5', 3);
      for (let i = 0; i < 16; i++) {
        const a = TAU * i / 16;
        const d = r - (0.5 + 0.5 * Math.cos(t * 15 + i * 3.4)) * Math.min(r, 20);
        segment(g, d * Math.cos(a), d * Math.sin(a), r * Math.cos(a), r * Math.sin(a), '#72dafe', 4);
      }
      return;
    }
    const sing = key === 'dex_sing', eerie = key === 'dex_eerieImpulse';
    const color = sing ? '#ffa5d7' : eerie ? '#cc82ff' : tones[k][3];
    disk(g, 0, 0, r, color + '1f');
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + t * (sing ? 0.96 : 0.52);
      const x = r * Math.cos(a), y = r * Math.sin(a);
      pulseArc(g, 0, 0, r, a, a + 0.52, color, 3);
      if (sing) {
        const y2 = y + Math.sin(i + t * 9) * 6;
        if (i % 2) flash(g, x, y2, 6, '#fff0ca');
        else {
          disk(g, x, y2, 5, '#ff7bb4');
          rect(g, x + 2, y2 - 14, 3, 14, '#fff2fa');
          rect(g, x + 3, y2 - 14, 7, 4, '#fff2fa');
        }
      } else if (eerie) {
        g.save();
        g.rotate(a);
        spark(g, r * 0.58, 0, r * 0.42, 9 * Math.sin(12 * t + i), '#9e52ec');
        g.restore();
      } else if (key === 'dex_clangingScales') {
        stamp(g, 'gem', i % 2 ? 6 : k, x, y, 22, t * 8 + a);
        if (i % 2 === 0) flash(g, x + 6, y - 5, 6, '#ffcf5a');
      } else if (icon) stamp(g, icon, k, x, y, 17, a);
    }
  }

  function lob(g, z, from, to, h, size) {
    const { key, k, icon } = z;
    const t = clamp((clock - z.born) / (z.until - z.born), 0, 1);
    const dx = to.x - from.x, dy = to.y - from.y;
    const x = from.x + dx * t, y = from.y + dy * t;
    const rise = h * 4 * t * (1 - t), turn = Math.atan2(dy + 4 * h * (2 * t - 1), dx);
    const shade = size * (0.46 - 0.23 * rise / h);
    oval(g, x, y, shade, shade * 0.44, '#10143077');
    g.translate(x, y - rise);
    if (key === 'dex_present') {
      for (const s of [-1, 1]) flash(g, s * size * 0.55, -size * Math.sin(t * 11 + s) * 0.63, 5, '#ffe059');
      stamp(g, icon, k, 0, 0, size, 0.5 * Math.sin(8 * t));
    } else if (key === 'dex_darkVoid') {
      disk(g, 0, 0, size * 0.6, '#210d37');
      for (let i = 0; i < 3; i++) {
        const a = i * TAU / 3 + t * 8;
        pulseArc(g, 0, 0, size * 0.61, a, a + 1.72, '#bb79ff', 3);
      }
      disk(g, 0, 0, size * 0.18, '#ff60af');
    } else if (key === 'dex_mindBlown') {
      for (let i = 0; i < 6; i++) {
        const a = TAU * i / 6 + t * 6;
        disk(g, Math.cos(a) * size * 0.48, Math.sin(a) * size * 0.48, size * 0.16, i % 2 ? '#6ad9fa' : '#fc5f9f');
      }
      stamp(g, icon, k, 0, 0, size, t * TAU);
    } else {
      g.rotate(turn);
      if (key === 'dex_autotomize') {
        stamp(g, 'flame', 1, -size * 0.71, 0, size * 1.28, -1.57);
        stamp(g, 'drillTip', 5, 0, 0, size * 1.44, Math.PI / 4);
      } else if (key === 'dex_toxic') {
        for (let i = 1; i <= 3; i++) disk(g, -size * i * 0.34, Math.sin(12 * t + i) * size * 0.24, size * (0.28 - i * 0.05), '#a34ccb');
        disk(g, 0, 0, size * 0.5, '#68218d');
        disk(g, 0, -size * 0.06, size * 0.36, '#dc6ae0');
        disk(g, 3, -size * 0.2, 3, '#fff3ff');
      } else {
        for (const s of [-1, 1]) {
          if (key === 'dex_rockWrecker') segment(g, -size, s * size * 0.35, 0, s * size * 0.21, '#ffbc52b4', 6);
          stamp(g, icon, k, -size * 0.65, s * size * 0.31, size * 0.26, -t * 8);
        }
        stamp(g, icon, k, 0, 0, size, t * TAU);
      }
    }
  }

  // Lâminas e feixes varrem a partir da mesma origem da colisão.
  function legend(g, z, arc) {
    const { key, k, r, span } = z;
    const t = (clock - z.born) / (z.until - z.born);
    g.translate(z.x, z.y - 9);
    g.rotate(z.angle);
    if (key === 'dex_moongeistBeam' || key === 'dex_lusterPurge') {
      const moon = key === 'dex_moongeistBeam';
      rect(g, 0, -r, span, 2 * r, moon ? '#5428929f' : '#ff9acb86');
      rect(g, 0, -r * 0.54, span, r * 1.08, moon ? '#865aef' : '#ffcee3');
      rect(g, 0, -3, span, 6, '#fffce8');
      for (let i = 0; i < 7; i++) {
        const x = span * ((t * 2 + i / 7) % 1);
        const y = r * Math.sin(i * 3 + t * 9) * 0.69;
        if (moon) pulseArc(g, x, y, r * 0.74, -1.57, 1.57, '#ffe9ae', 4);
        else flash(g, x, y, 4 + Math.abs(y) * 0.47, '#fff7af');
      }
      if (moon) {
        disk(g, 0, 0, r * 1.28, '#361456');
        pulseArc(g, 0, 0, r, t * 6, t * 6 + 4.5, '#e4d8ff', 5);
      }
      return;
    }
    const ivy = key === 'dex_ivyCudgel', sword = key === 'dex_secretSword';
    const color = ivy ? ({ 1: '#fa743b', 2: '#50c6ff', 6: '#ecc17a' }[k] ?? '#7ce541') : sword ? '#52d4ee' : '#ff743d';
    const trail = -Math.sign(arc) * Math.min(0.84, Math.abs(arc) * t);
    for (let i = 0; i < 3; i++) {
      pulseArc(g, 0, 0, span - i * r * 0.64, Math.min(0, trail), Math.max(0, trail), color + '85', 8 - i * 2);
    }
    segment(g, 0, 0, span, 0, ivy ? '#714739' : color, 11);
    segment(g, 0, -2, span, -2, ivy ? '#de9f4a' : '#ffffeb', 4);
    if (ivy) {
      for (let i = 0; i < 4; i++) stamp(g, 'leaf', 0, span - r + i * 5, (i % 2 ? 1 : -1) * 9, r * 1.44, i * 2 + t);
      stamp(g, 'gem', k, span, 0, 2.1 * r, t * 4);
    } else if (sword) {
      rect(g, 26, -18, 8, 36, '#f5b43f');
      stamp(g, 'gem', 2, 30, 0, 18);
      flash(g, span * t, 0, 12, '#96ebff');
    } else {
      stamp(g, 'dex_slash', k, span - r, 0, 2.8 * r, 0.7);
      flash(g, span - r, 0, 14, '#ffda63');
    }
  }

  // O reflexo e os rebites ficam em quadros reaproveitados em toda a barreira.
  const facet = pixelFx.sheet(13, 17, 8, (x, y, a) => {
    const edge = Math.abs(x) + Math.abs(y) * 0.75;
    if (edge > 6) return;
    if (edge > 5) return '#66207f';
    if (edge > 4) return '#ffc1ff';
    if (Math.abs(x + y * 0.5 - 3 * Math.sin(a)) < 1) return '#ffffff';
    return y < 0 ? '#91dbff' : '#bd85f0';
  });
  const plate = pixelFx.sheet(17, 9, 1, (x, y) => {
    const dx = Math.abs(x), dy = Math.abs(y);
    if (dx + dy > 10) return;
    if (dx + dy === 10 || dx === 8 || dy === 4) return '#273354';
    if (dx >= 4 && dx <= 5 && dy <= 1) return y < 0 ? '#f8ffff' : '#435875';
    return y < -1 ? '#edfaff' : y > 1 ? '#577aa2' : '#9cb3d9';
  });

  // Cada espelho gira em seu eixo. O reflexo acompanha a face mais larga.
  function mirrors(g, r, age, wave) {
    const count = wave ? 12 : 6;
    const phase = Math.floor(age * 18) / 18;
    const d = wave ? 0.48 : clamp(r / 60, 0.7, 1.35);
    for (let i = 0; i < count; i++) {
      const a = i * TAU / count + 0.67 * phase;
      const f = i * 1.3 + phase * 5;
      const spin = Math.sin(f);
      const x = Math.round(r * Math.cos(a)), y = Math.round(r * Math.sin(a));
      g.save();
      g.translate(x, y);
      if (wave) g.rotate(a + Math.PI / 2);
      const width = 24 * d * (wave ? 1 : 0.36 + 0.64 * Math.abs(spin));
      facet(g, 8 * f / TAU, 0, 0, width, d * 34);
      g.restore();
      if (!wave && spin > 0.65) flash(g, x + 4, y - 6, 7, '#fff3af');
    }
  }

  // As placas se encaixam e ficam firmes até o bloqueio lançar os rebites.
  function plates(g, r, age, wave) {
    const step = Math.min(1, age * 6);
    const w = wave ? 12 : Math.round(r * 0.38);
    for (let i = 0; i < 8; i++) {
      g.save();
      g.rotate(i * TAU / 8);
      g.translate(0, -r + (wave ? 0 : 11 * (1 - step)));
      if (wave) {
        for (const x of [-6, 6]) rect(g, x, 0, 3, 19, '#a7eefeaa');
        g.rotate(age * (i % 2 ? 1 : -1));
      }
      plate(g, 0, 0, 0, 2 * w, 17);
      if (!wave && i === Math.floor(age * 8) % 8) flash(g, 0, -4, 8, '#cefaff');
      g.restore();
    }
  }

  function guard(g, z) {
    const { key, r } = z;
    const age = clock - z.born;
    g.translate(z.x, z.y);
    if (key === 'dex_electroweb') {
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6;
        const x = r * Math.cos(a), y = r * Math.sin(a);
        segment(g, 0, 0, x, y, '#ffe65f', 2);
        segment(g, x, y, r * Math.cos(a + TAU / 6), r * Math.sin(a + TAU / 6), '#ffde67', 2);
        if (i === Math.floor(age * 17) % 6) flash(g, x, y, 6, '#fff9b5');
      }
      pulseArc(g, 0, 0, r * 0.56, 0, TAU, '#fffbbd', 2);
    } else if (key === 'dex_wildCharge') {
      for (let i = 0; i < 4; i++) {
        g.rotate(Math.PI / 2);
        spark(g, -r * 0.6, r * 0.74, r * 1.25, r * 0.28 * Math.cos(age * 22 + i), '#efae16');
      }
    } else if (key === 'dex_ironDefense') {
      plates(g, r, age, false);
    } else {
      disk(g, 0, 0, r, '#ef6cea1a');
      mirrors(g, r, age, false);
    }
  }

  function wave(g, z) {
    const { key, r } = z;
    const t = (clock - z.born) / (z.until - z.born);
    g.translate(z.x, z.y);
    if (key === 'dex_heavySlam') {
      for (let i = 0; i < 8; i++) {
        g.rotate(TAU / 8);
        segment(g, r * 0.26, 0, r * 0.58, -6, '#5b3f49', 5);
        segment(g, r * 0.58, -6, r, 0, '#5b3f49', 4);
        stamp(g, 'tmBoulder', 6, r * 0.89, -13 * Math.sin(Math.PI * t), 16, i + t * 3);
      }
    } else if (key === 'dex_moonblast') {
      pulseArc(g, 0, 0, r, 0, TAU, '#f49ae6', 6);
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5 + t * 1.6;
        flash(g, r * Math.cos(a), r * Math.sin(a), 9, '#fff4b5');
      }
      pulseArc(g, 0, 0, r * 0.56, t * 4, t * 4 + 3, '#fff6cd', 7);
    } else if (key === 'dex_ironDefense') {
      plates(g, r, t, true);
    } else {
      mirrors(g, r, t, true);
    }
  }

  function fist(g, z, dir, r) {
    const t = (clock - z.born) / (z.until - z.born);
    g.translate(z.x, z.y);
    g.rotate(dir);
    if (z.key === 'dex_plasmaFists') {
      for (const s of [-1, 1]) spark(g, -r * 1.55, s * r * 0.6, r * 2.2, s * Math.cos(t * 14) * r * 0.6, '#49c9ff');
      disk(g, 0, 0, r * 0.83, '#5ceafa82');
    } else if (z.key === 'dex_hyperspaceFury') {
      oval(g, -r, 0, r * 0.5, r, '#491551');
      oval(g, -r, 0, r * 0.38, r * 0.84, '#ae51df');
      pulseArc(g, -r, 0, r, t * 5, t * 5 + 2.8, '#ffd248', 4);
    } else {
      for (let i = -1; i < 2; i++) {
        segment(g, -r * (0.92 + t * 0.75), r * i * 0.45, 0, 0, '#49213a', 8);
        segment(g, -r * (0.92 + t * 0.75), r * i * 0.45, 0, 0, '#ff3b56', 3);
      }
    }
    stamp(g, 'dex_knuckle', z.k, 0, 0, r * 1.5, Math.PI / 2);
    if (t > 0.45) flash(g, r * 0.54, 0, r * (1 - t), '#ffe278');
  }

  function falling(g, z, scale) {
    const f = (z.until - clock) / (z.until - z.born);
    const pos = offsetAt(z, -1.22, 180 * f);
    g.translate(pos.x, pos.y);
    g.rotate(-1.22);
    if (z.key === 'dex_dragonAscent') {
      const spread = Math.sin(f * 9);
      for (const s of [-1, 1]) {
        stamp(g, 'wing', 0, 8, s * (12 + 4 * spread), 35 * scale, s * (0.96 + spread * 0.31));
        segment(g, 0, s * 6, 47, s * (10 + 3 * spread), '#b6fb68', 4);
      }
      stamp(g, 'drillTip', 0, 0, 0, 33 * scale, Math.PI * 1.25);
    } else if (z.key === 'dex_wish') {
      for (let j = 1; j < 5; j++) flash(g, j * 11, Math.sin(9 * f + j) * 8, 8 - j, '#fff1ba');
      stamp(g, 'star', 6, 0, 0, 36 * scale, f * TAU);
    } else {
      for (let j = 1; j < 5; j++) stamp(g, 'gem', (z.k + j) % 7, j * 11, 0, 23 - j * 3, f * TAU);
      stamp(g, 'star', z.k, 0, 0, 36 * scale, f * TAU);
      flash(g, 0, 0, 8, '#f7ffff');
    }
  }
  return { jab, sweep, rush, pulse, lob, legend, guard, wave, fist, falling };
})();
