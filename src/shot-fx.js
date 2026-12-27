// A animação vive só no desenho e na fila visual de impactos. Nenhuma escolha
// de cor, brilho ou partícula avança os sorteios da partida.
const shotFx = (() => {
  // Em cada folha as colunas são ângulos, e as linhas são fases do movimento.
  // A célula só é pintada quando aparece. Mesmo uma curva usa uma só textura.
  const atlases = new Map();
  function frame(g, id, side, columns, row, col, sample, palette, x, y, scale) {
    let sheet = atlases.get(id);
    if (!sheet) {
      const canvas = cv(columns * side, side * 4);
      sheet = { canvas, ready: new Uint8Array(columns * 4), ink: canvas.getContext('2d') };
      atlases.set(id, sheet);
    }
    const sx = col * side, sy = row * side, index = row * columns + col;
    if (!sheet.ready[index]) {
      const tile = sheet.ink.createImageData(side, side);
      const a = (col * TAU) / columns, c = Math.cos(a), s = Math.sin(a);
      for (let v = 0; v < side; v++) for (let u = 0; u < side; u++) {
        const dx = u + 0.5 - side / 2, dy = v + 0.5 - side / 2;
        const shade = sample(dx * c + dy * s, dy * c - dx * s, row);
        if (shade < 0) continue;
        const rgb = palette[shade], i = (v * side + u) * 4;
        tile.data[i] = rgb >> 16;
        tile.data[i + 1] = (rgb >> 8) & 255;
        tile.data[i + 2] = rgb & 255;
        tile.data[i + 3] = 255;
      }
      sheet.ink.putImageData(tile, sx, sy);
      sheet.ready[index] = 1;
    }
    const width = 2 * Math.round(side * scale * 0.5);
    g.drawImage(sheet.canvas, sx, sy, side, side, Math.round(x) - width / 2, Math.round(y) - width / 2, width, width);
  }

  const fire = [0x721527, 0xc42121, 0xff5016, 0xff9028, 0xffd946, 0xffffce];
  const aqua = [0x152e86, 0x2052cd, 0x1b99ed, 0x24cdf9, 0x93f4ff, 0xffffff];

  // Chama em três línguas. A cauda ondula mais que o núcleo.
  function flame(x, y, q) {
    const tip = Math.max(0, -x);
    const d = Math.hypot(x * 0.96, y);
    if (x > 0 && d > 4.4) return -1;
    const sway = Math.sin(tip * 0.51 - q * Math.PI / 2) * tip * 0.14;
    const u = Math.abs(y - sway);
    const width = 4.5 - tip * 0.3 + Math.sin(q * 1.58 - tip * 0.94) * 0.48;
    if (d > 4.4 && u > width) {
      if (tip < 3 || tip > 10 + (q % 2) || Math.abs(y + sway * 0.6) > 6 - tip * 0.15) return -1;
      if (Math.abs(Math.abs(y + sway * 0.6) - (3.3 + Math.cos(tip * 0.6 + q))) > 0.8) return -1;
      return tip < 7 ? 2 : 1;
    }
    if (d > 3.6 && (x > 0 || u > width - 0.8)) return 0;
    if (Math.hypot(x - 0.3, y) < 2.1 || (x < 0 && u < 1.1 - tip * 0.14)) return 5;
    if (d < 2.95 || (x < 0 && u < 2.5 - tip * 0.23)) return 4;
    if (x > 0) return 3;
    return u < width * 0.6 && tip < 10 ? 3 : tip > 9 ? 1 : 2;
  }

  // Gota comprimida no eixo do disparo com um reflexo na bolha da frente.
  function jet(x, y, q) {
    const length = [1.12, 0.97, 0.88, 1.03][q];
    x /= length;
    y = y * length + Math.sin(q * Math.PI / 2 - x * 0.5) * Math.max(0, -x) * 0.09;
    const edge = x < -1 ? (Math.abs(y) + (-x - 1) * 0.37) / 4.6 : Math.hypot((x + 1) * 0.84, y) / 4.6;
    if (edge > 1) return -1;
    if (edge > 0.83) return 0;
    if (Math.hypot(x - 1.5, y + 1.6) < 1.4 || (x < -3 && Math.abs(y + 0.8) < 0.46)) return 5;
    if (edge > 0.68) return y < 0 || x > 2 ? 4 : 1;
    return y > 1.1 ? 2 : x > -1 || y < -0.7 ? 4 : 3;
  }

  function direction(b) {
    return b.halo !== undefined || (!b.vx && !b.vy) ? b.angle : Math.atan2(b.vy, b.vx);
  }
  function comet(g, b, lean) {
    const water = b.k === 2, a = direction(b);
    const col = Math.round((a * 32) / TAU) & 31;
    const row = Math.floor(b.age * (water ? 18 : 16)) & 3;
    const scale = clamp(b.r / (water ? 5 : 4), 1, 4);
    if (!lean) {
      glow(g, b.x, b.y, b.r * 2.15, b.k, 0.42);
      const c = Math.cos(a), s = Math.sin(a);
      for (let i = 0; i < (water ? 5 : 3); i++) {
        const t = (i * 0.39 + b.age * 4) % 1;
        const back = (5 + 16 * t) * scale;
        if (back > b.age * 340) continue;
        const side = Math.sin(i * 2.7 + t * 3) * scale * (2 + t * 3);
        const x = b.x - back * c - side * s;
        const y = b.y - back * s + side * c + t * t * (water ? 13 : -9);
        const d = Math.ceil(4 - t * 3);
        rect(g, x, y, d, d, tones[b.k][3 - Math.floor(t * 3)]);
        if (water && d >= 3) rect(g, x, y, 2, 1, '#fff');
      }
    }
    frame(g, water ? 'jet' : 'ember', 36, 32, row, col, water ? jet : flame, water ? aqua : fire, b.x, b.y, scale);
  }

  function glint(g, x, y, r, tint) {
    rect(g, x - r, y - 1, r * 2, 2, tint);
    rect(g, x - 1, y - r, 2, r * 2, tint);
    rect(g, x - 1, y - 1, 2, 2, '#fff');
  }
  function leaf(g, b, lean) {
    const spin = b.age * 16, size = b.r * 2.14;
    const speed = Math.hypot(b.vx, b.vy);
    if (speed > 45) {
      const gap = Math.min(0.034, b.age / 2, 0.88 * b.r / speed);
      for (let n = lean ? 1 : 2; n > 0; n--) {
        g.globalAlpha = 0.46 / n;
        stamp(g, 'leaf', 0, b.x - b.vx * n * gap, b.y - b.vy * n * gap, size, spin - n * 0.52);
      }
      g.globalAlpha = 1;
    }
    stamp(g, 'leaf', 0, b.x, b.y, size, spin);
    const spark = Math.cos(spin * 2);
    if (spark > 0.42) glint(g, b.x + Math.cos(spin - 0.78) * b.r * 0.6, b.y + Math.sin(spin - 0.78) * b.r * 0.6, 5 * spark, '#edffac');
  }
  function swift(g, b, lean) {
    const a = direction(b), s = Math.sin(a), c = Math.cos(a);
    const r = b.r;
    for (let j = lean ? 2 : 5; j > 0; j--) {
      const d = r * (j * 0.7 + 0.3);
      if (d > b.age * 360) continue;
      const wave = Math.sin(b.age * 25 - j * 0.8) * j;
      g.globalAlpha = 1 - j * 0.14;
      glint(g, b.x - d * c - wave * s, b.y - d * s + wave * c, 6 - 0.8 * j, j % 2 ? '#ffbb52' : '#fff49a');
    }
    g.globalAlpha = 1;
    if (!lean) glow(g, b.x, b.y, r * 2.4, 6, 0.6);
    stamp(g, 'star', 6, b.x, b.y, r * 2.6, b.age * 12);
    glint(g, b.x, b.y, 3 + 1.8 * Math.sin(b.age * 19), '#fffbcd');
  }

  // Painéis incandescentes que giram em torno de um centro claro.
  function hotBall(x, y, q) {
    const d = Math.hypot(x, y);
    if (d > 7.4) return -1;
    if (d > 6.5) return 0;
    if (d > 5.8) return 2;
    const seam = Math.cos(5 * Math.atan2(y, x) + q * Math.PI / 4 + d * 0.32);
    if (d < 2.9 + seam * 0.46) return d < 2.3 ? 5 : 4;
    if (seam < -0.55) return 1;
    return seam > 0.16 ? 4 : 3;
  }
  function pyro(g, b, lean) {
    const t = b.age / b.arc, lift = 66 * Math.sin(t * Math.PI);
    const shade = 1 - 0.54 * lift / 66;
    g.globalAlpha = 0.4 * shade;
    oval(g, b.x, b.y + 3, 13 * shade, 5 * shade, '#311934');
    for (let n = lean ? 3 : 6; n > 0; n--) {
      const u = t - n * 0.047;
      if (u < 0) continue;
      const dt = (t - u) * b.arc;
      const radius = 12 - n * 1.5;
      const x = b.x - b.vx * dt;
      const y = b.y - b.vy * dt - 66 * Math.sin(u * Math.PI);
      g.globalAlpha = 1 - 0.11 * n;
      stamp(g, 'flame', 1, x, y, radius * 2.6, -1.57 + Math.atan2(b.vy - 66 * Math.PI * Math.cos(u * Math.PI) / b.arc, b.vx));
      if (!lean) rect(g, x + Math.cos(n * 7) * 10, y - n * 2, 3, 3, '#ffe998');
    }
    g.globalAlpha = 1;
    if (!lean) glow(g, b.x, b.y - lift, 33, 1, 0.73);
    const pose = Math.floor(b.age * 20) & 7;
    frame(g, 'pyro', 16, 2, pose >> 1, pose & 1, hotBall, fire, b.x, b.y - lift, 2);
  }
  function draw(g, b) {
    if (b.moveKey === 'basic') {
      if (b.k === 0) leaf(g, b, lightEffects());
      else if (b.k === 1 || b.k === 2) comet(g, b, lightEffects());
      else return false;
    } else if (b.moveKey === 'swift') swift(g, b, lightEffects());
    else if (b.moveKey === 'ball' && b.k === 1) {
      if (b.arc) pyro(g, b, lightEffects());
      else comet(g, b, lightEffects());
    } else {
      const style = catalogFx.styles[b.moveKey];
      if (b.arc) return false;
      if (!style) return tutorFx.draw(g, b, direction(b));
      catalogFx.draw(g, b, direction(b), style);
    }
    return true;
  }

  // Os detalhes menores cedem espaço aos acertos e pousos. Guarde só a
  // geometria do instante do impacto, sem reter o tiro nem seus alvos.
  function emit(b, phase, radius, x, y) {
    const small = lightEffects();
    const minor = phase === 'launch' || phase === 'fade';
    if (phase !== 'landing' && rings.length >= (small ? 32 : 104) * (minor ? 0.5 : 1)) return;
    const key = b.moveKey, k = b.k;
    const basic = key === 'basic' || key === 'ball' || key === 'wisp' || key === 'swift';
    if (minor && (!basic && (small || !key || phase === 'fade'))) return;
    const shot = key === 'swift' ? 'star' : key === 'wisp' ? 'fire' :
      key === 'mud' ? 'mud' : k === 0 ? 'leaf' : k === 1 ? 'fire' : k === 2 ? 'water' : 'spark';
    const len = phase === 'landing' ? 0.4 : phase === 'launch' ? 0.105 : phase === 'fade' ? 0.21 : 0.27;
    const style = phase === 'hit' && !b.drawMachine && !b.arc ? catalogFx.styles[key] : undefined;
    rings.push({ shot, phase, x, y, k, r: radius, angle: direction(b), age: 0, len, style });
  }

  function launch(g, o, f, tint) {
    const c = Math.cos(o.angle), s = Math.sin(o.angle);
    const tail = (1 - f) * Math.min(18, o.r * 1.6);
    g.globalAlpha = 1 - f;
    for (let side = -1; side <= 1; side++) {
      const d = side ? side * tail * 0.42 : 0;
      const length = side ? tail * 0.6 : tail;
      rect(g, o.x + c * length - s * d - 2, o.y + s * length + c * d - 2, 4, 4, tint[3]);
    }
    glint(g, o.x, o.y, Math.max(2, tail * 0.6), tint[4]);
  }
  function steam(g, x, y, f, lean) {
    const h = 2 + 4 * f;
    g.globalAlpha = 0.68 * (1 - f);
    oval(g, x + f * 4, y - f * 20, h, h, '#56445b');
    if (!lean) oval(g, x - f * 5, y - f * 15, h * 0.9, h * 0.8, '#c3adb1');
  }
  function landing(g, o, f, lean) {
    const r = o.r, reach = r * (1 - (1 - f) ** 5);
    const rise = 4 * f * (1 - f);
    g.globalAlpha = Math.min(1, (1 - f) * 2);
    if (!lean) glow(g, o.x, o.y, r * 1.6, 1, 0.85);
    oval(g, o.x, o.y, reach, reach * 0.44, '#c7281f88');
    const count = lean ? 6 : 10;
    for (let i = 0; i < count; i++) {
      const a = TAU * i / count;
      const x = o.x + reach * Math.cos(a);
      const y = o.y + reach * Math.sin(a) * 0.58;
      rect(g, x, y, 6, 3, '#ffca38');
      stamp(g, 'flame', 1, x * 0.77 + o.x * 0.23, y - rise * (9 + i % 3 * 4), r * (0.66 - 0.35 * f), Math.cos(a) * 0.6);
    }
    if (f < 0.54) {
      oval(g, o.x, o.y - rise * 8, r * 0.68, r * rise * 0.58, '#ff5419');
      oval(g, o.x, o.y - rise * 10, r * 0.47, r * rise * 0.45, f < 0.23 ? '#fff' : '#ffe159');
    } else {
      steam(g, o.x, o.y - 15, (f - 0.54) / 0.46, lean);
    }
  }
  function paint(g, o) {
    const f = o.age / o.len, hit = o.phase === 'hit', lean = lightEffects();
    const tint = o.shot === 'mud' ? mudPalette : tones[o.k];
    g.globalAlpha = 1;
    if (o.style) catalogFx.impact(g, o, o.style, f, lean);
    else if (o.phase === 'launch') launch(g, o, f, tint);
    else if (o.phase === 'landing') landing(g, o, f, lean);
    else {
      const count = (lean ? 3 : 6) - (hit ? 0 : 1);
      const height = Math.min(15, Math.max(7, o.r)) * (hit ? 1 : 0.52);
      if (hit && f < 0.37) glint(g, o.x, o.y, (1 - f) * height * 1.5, tint[3]);
      g.globalAlpha = 1 - f * f;
      if (o.shot === 'water' && hit) {
        const wave = height * (0.5 + f * 1.3);
        g.beginPath();
        g.ellipse(o.x, o.y, wave, 0.45 * wave, 0, 0, TAU);
        g.strokeStyle = '#9dffff';
        g.lineWidth = 2;
        g.stroke();
      }
      for (let i = 0; i < count; i++) {
        const a = o.angle + i * TAU / count;
        const d = height * (0.43 + (i % 3) * 0.2 + f);
        const x = o.x + d * Math.cos(a), y = o.y + d * Math.sin(a) * 0.65;
        if (o.shot === 'water' || o.shot === 'mud') {
          const top = y - 4 * f * (1 - f) * d + f * 9;
          rect(g, x, top, 4, 5, tint[1]);
          rect(g, x, top, 3, 3, tint[3]);
          rect(g, x, top, 2, 1, tint[4]);
        } else if (o.shot === 'fire') {
          if (hit) rect(g, x, y - f * 15, 4, 4, tint[4 - Math.floor(f * 4)]);
        } else if (o.shot === 'leaf') {
          stamp(g, 'leaf', 0, x, y - 8 * f, 10 - 5 * f, a + f * 5);
        } else if (o.shot === 'star') glint(g, x, y - 7 * f, 6 - 4 * f, '#ffde63');
        else {
          rect(g, x, y, 4, 4, tint[1]);
          rect(g, x + 1, y - 1, 3, 3, tint[3]);
        }
      }
      if (o.shot === 'fire' && (!hit || f > 0.29)) steam(g, o.x, o.y, f, lean);
    }
    g.globalAlpha = 1;
  }
  return { emit, draw, paint };
})();
