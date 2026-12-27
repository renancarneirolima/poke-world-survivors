// Quadros pequenos na resolução da arte. Só os quadros usados são preenchidos.
// Cor, rotação dos reflexos e fase vêm do tempo da animação.
const pixelFx = (() => {
  function sheet(w, h, count, sample) {
    let sheet, pen;
    const ready = new Uint8Array(count);
    return (g, phase, x, y, width, height = width * h / w) => {
      const frame = Math.floor(phase) % count;
      if (!sheet) {
        sheet = cv(w * count, h);
        pen = sheet.getContext('2d');
      }
      if (!ready[frame]) {
        const a = frame * TAU / count;
        for (let py = 0; py < h; py++) {
          for (let px = 0; px < w; px++) {
            const color = sample(px - (w - 1) / 2, py - (h - 1) / 2, a);
            if (color) {
              pen.fillStyle = color;
              pen.fillRect(frame * w + px, py, 1, 1);
            }
          }
        }
        ready[frame] = 1;
      }
      const dx = Math.max(1, Math.round(width / unitScale));
      const dy = Math.max(1, Math.round(height / unitScale));
      g.drawImage(sheet, frame * w, 0, w, h, Math.round(x / unitScale - dx / 2) * unitScale,
        Math.round(y / unitScale - dy / 2) * unitScale, dx * unitScale, dy * unitScale);
    };
  }

  // Faixas de energia se enrolam no núcleo branco, com duas faíscas nas pontas.
  const aura = sheet(21, 21, 8, (x, y, a) => {
    const r = Math.hypot(x, y);
    const twist = Math.cos(2 * Math.atan2(y, x) - r * 0.65 + a);
    if (r > 7) {
      const dx = Math.abs(x - Math.round(8 * Math.cos(a)));
      const dy = Math.abs(y - Math.round(8 * Math.sin(a)));
      if (dx + dy < 2) return '#ffffff';
      if (r < 9.6 && twist > 0.72) return twist > 0.9 ? '#b3ffff' : '#368bf9';
      return;
    }
    if (r > 6.15) return '#152d86';
    if (r > 5.1) return twist > 0.08 ? '#26c9ff' : '#1451d4';
    if (r > 3.65 + twist) return twist < -0.4 ? '#3496fa' : '#7af6ff';
    return r > 2.38 + twist ? '#c2ffff' : '#ffffff';
  });

  const bubble = sheet(13, 13, 6, (x, y, a) => {
    const d = Math.hypot(x, y);
    if (d >= 6.4) return;
    if (d > 5.25) return y > 1 ? '#4543ab' : '#197dc5';
    if (Math.hypot(x + 2.25, y + 2.8) < 1.52 || (x === 3 && y === 1)) return '#fff';
    if (d > 4.15) {
      if (x > 0 && y > 2) return '#ffc1fa';
      return x + y < -1 ? '#dcffff' : '#7eeaff';
    }
    if (y > 2 + Math.sin(a + x * 0.6)) return '#7888ff';
    return d < 3 ? '#4dcaff66' : '#61dfffb0';
  });

  // Cria cada pulso de água na vertical. O disparo inteiro gira na direção do voo.
  const ripple = sheet(11, 19, 8, (x, y, a) => {
    const d = Math.hypot(x * 1.92, y);
    if (d > 9.49 || d < 5.16) return;
    if (d > 8.36 || d < 5.75) return '#233880';
    const gleam = Math.cos(2 * Math.atan2(y, 1.92 * x) + a);
    if (gleam > 0.57) return '#ffffff';
    return gleam > -0.6 ? '#62edff' : '#129fe4';
  });

  // A silhueta é igual no bloqueio e na defesa normal. Só a paleta muda.
  const shell = sheet(39, 39, 2, (x, y, a) => {
    const d = Math.hypot(x, y);
    if (d > 19.45) return;
    if (d > 18.28) return '#17474c';
    if (d > 17) return a ? '#ffffff' : '#bcffb6';
    if (d > 15.75) return a ? '#affff5' : '#3cc388';
    if (d > 14 && (x + y < -18 || x + y > 18)) return '#e9ffd8';
    if (d > 12 && (x + y) % 2 === 0) return '#7bf3b95c';
    return a ? '#b5ffe568' : '#55e79336';
  });

  // Meia mandíbula com presas de tamanhos diferentes. Espelhada na mordida.
  const jaw = sheet(27, 17, 4, (x, y, a) => {
    const u = Math.abs(x);
    const top = Math.round(0.04 * u * u) - 8;
    const row = y - top;
    if (row < 0) return;
    if (row === 0 || (u === 13 && row <= 4)) return '#781b2f';
    if (row < 4) return row === 1 ? '#fa5a15' : Math.sin(x + a) < 0 ? '#ffa92e' : '#fff092';
    const big = u > 3;
    const f = (row - 4) / (big ? 10 : 6);
    const d = Math.abs(u - (big ? 8 - 2 * f : 0));
    if (f > 1 || d > 3.65 - f * 3) return;
    if (d > 2.7 - 3 * f || row === 4) return '#972336';
    return x < 0 || d < 1.5 ? '#fffbd6' : '#ffc857';
  });

  return { sheet, aura, bubble, ripple, shell, jaw };
})();
