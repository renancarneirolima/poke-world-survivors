// O efeito já chega posicionado na origem e orientado pelo ângulo do golpe.
// Investidas usam a posição real do parceiro, inclusive ao encostar numa parede.
const catalogImpact = (() => {
  function star(g, x, y, r, tint) {
    rect(g, x - 2, y - r, 4, 2 * r, tint);
    rect(g, x - r, y - 2, 2 * r, 4, tint);
    rect(g, x - 2, y - 2, 4, 4, '#fff');
  }

  function thunder(g, v, t) {
    const r = v.r * (1 - (1 - t) ** 3);
    const rays = lightEffects() ? 4 : 8;
    disk(g, 0, 0, r, '#ffcb432c');
    pulseArc(g, 0, 0, r, 0, TAU, '#fffdae', 3);
    g.beginPath();
    for (let i = 0; i < rays; i++) {
      g.rotate(TAU / rays);
      const y = r * 0.2 * Math.sin(9 * t + i);
      g.moveTo(r * 0.22, 0);
      g.lineTo(r * 0.51, y);
      g.lineTo(r * 0.58, -y);
      g.lineTo(r, 0);
    }
    g.lineJoin = 'bevel';
    g.lineWidth = 6;
    g.strokeStyle = '#e59817';
    g.stroke();
    g.lineWidth = 3;
    g.strokeStyle = '#ffffb8';
    g.stroke();
    star(g, 0, 0, r * 0.38, '#fff86f');
  }

  // Cada mão desliza até a outra e solta entre os cinco apertos.
  function grip(g, v, t) {
    const r = v.r;
    const squeeze = Math.sin(Math.PI * t);
    g.translate((squeeze - 0.58) * 0.58 * r, 0);
    rect(g, -r * 0.8, -0.6 * r, r * 0.87, 1.16 * r, '#603042');
    rect(g, -r * 0.67, -0.51 * r, r * 0.69, 0.96 * r, '#e78a44');
    for (let i = 0; i < 4; i++) {
      const y = (i - 2) * r * 0.39;
      const x = r * (i === 1 || i === 2 ? 0.74 : 0.6) - 0.22 * squeeze * r;
      rect(g, -r * 0.34, y, x + r * 0.34, 0.4 * r, '#603042');
      rect(g, -r * 0.28, y + 2, x + r * 0.28 - 2, 0.3 * r, '#ffb85e');
      rect(g, x - 0.23 * r, y + 2, r * 0.16, r * 0.17, '#fff1bb');
    }
    stamp(g, 'gem', 6, -r * 0.51, 0, r * 0.69, t);
    if (squeeze > 0.8) star(g, 0.53 * r, 0, r * 0.41, '#ffe29c');
  }

  function dream(g, v, t) {
    if (v.style === 'ring') {
      const r = v.r * (1 - (1 - t) ** 3);
      disk(g, 0, 0, r, '#7646aa2d');
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 1.9 * t;
        pulseArc(g, 0, 0, r, a, a + 0.92, '#d385fb', 3);
        const x = r * Math.cos(a), y = r * Math.sin(a);
        if (i % 2) star(g, x, y, 7, '#ffa2df');
        else pulseArc(g, x, y, 8, a, a + 3.84, '#ffe0f9', 5);
      }
      return;
    }
    const r = v.r * (1.2 - 0.49 * t);
    disk(g, 0, 0, r, '#52287cbd');
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 + t * 8;
      pulseArc(g, 0, 0, r * 0.89, a, a + 1.6, '#cc6cff', 5);
      disk(g, dist(p, v) * t * (1 - i * 0.18), Math.sin(t * 8 + i) * 5, 7 - i * 2, i ? '#d88aee' : '#fff8d6');
    }
  }

  function foul(g, v, t) {
    const r = v.r;
    if (v.style === 'mark') {
      const y = -r * (1.2 - 0.54 * t);
      oval(g, 0, y, r * 0.89, r * 0.45, '#341c49db');
      for (const s of [-1, 1]) {
        rect(g, s * r * 0.35 - 5, y - 4, 10, 6, '#ff4972');
        rect(g, s * r * 0.44 - 2, y - 6, 4, 4, '#ffb191');
      }
    } else {
      for (let i = -1; i <= 1; i++) {
        const x = i * r * 0.47 - r * 1.26;
        const a = -1.04 + t * 0.67;
        pulseArc(g, x, 0, 1.34 * r, a, a + 1.43, '#361846', 9);
        pulseArc(g, x, 0, 1.34 * r, a, a + 1.43, '#ef438e', 3);
      }
    }
  }

  function rock(g, v, t) {
    const end = Math.min(t * 5.2, 1) * v.r;
    const w = Math.max(3, v.width * (1 - t));
    rect(g, end * t, -w, end * (1 - t), w * 2, '#93644b');
    rect(g, end * t, -1, end * (1 - t), 3, '#ffd072');
    stamp(g, 'tmBoulder', 6, end, 0, 5 * w, t * 7);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      const d = 36 * Math.max(0, t - 0.16);
      stamp(g, 'tmBoulder', 6, end + Math.cos(a) * d, Math.sin(a) * d, 12 - 6 * t, a + t * 9);
    }
  }

  // A posição das asas, da crista ou do capacete acompanha a investida,
  // mesmo quando o parceiro está andando em outra direção.
  function movement(g) {
    const l = p.lunge;
    const key = l?.options.key;
    if (key !== 'dex_braveBird' && key !== 'dex_headSmash' && key !== 'dex_zenHeadbutt') return false;
    const t = l.age / l.options.time;
    const r = l.options.radius;
    const d = Math.min(l.distance * t, 100);
    g.save();
    g.translate(p.x, p.y);
    g.rotate(l.dir);
    if (key === 'dex_braveBird') {
      const flap = Math.sin(8 * t);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const h = r * (0.46 + 0.21 * i + 0.24 * flap);
          stamp(g, 'flame', 2, -i * d / 4, h * s, r * (1.32 - 0.16 * i), -Math.PI / 2 - s * 0.41);
        }
        stamp(g, 'wing', 5, -r * 0.24, s * r * (0.93 + 0.25 * flap), r * 2, s * 0.47);
      }
      stamp(g, 'drillTip', 2, r * 0.88, 0, r * 1.32, Math.PI / 4);
    } else if (key === 'dex_zenHeadbutt') {
      pulseArc(g, 0, 0, r * 1.14, -1.2, 1.2, '#a94ba3', 10);
      pulseArc(g, 0, 0, r * 1.16, -1.05, 1.05, '#ffcaed', 6);
      for (let i = 0; i < 5; i++) star(g, -d * i * 0.2, r * Math.sin(t * 11 + i * 3), 7 - i, '#ff8ede');
    } else {
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.58;
        stamp(g, 'tmBoulder', 6, r * Math.cos(a), r * Math.sin(a), r * (1.2 - Math.abs(i) * 0.23), a + 0.12 * Math.sin(t * 26));
        if (i) stamp(g, 'tmBoulder', 6, -d * (Math.abs(i) * 0.4), r * 0.6 * i, 11, t * 9);
      }
    }
    g.restore();
    return true;
  }
  function action(g, v, age) {
    switch (v.key) {
      case 'dex_thunderclap': if (v.style !== 'ring') return false; thunder(g, v, age); break;
      case 'dex_crushGrip': if (v.style !== 'cut') return false; grip(g, v, age); break;
      case 'dex_dreamEater': if (v.style !== 'ring' && v.style !== 'cut') return false; dream(g, v, age); break;
      case 'dex_foulPlay': if (v.style !== 'cut' && v.style !== 'mark') return false; foul(g, v, age); break;
      case 'dex_accelerock': if (v.style !== 'beam') return false; rock(g, v, age); break;
      case 'dex_braveBird':
      case 'dex_headSmash': return v.style === 'beam';
      case 'dex_zenHeadbutt': return v.style === 'cut';
      default: return false;
    }
    return true;
  }
  return { movement, action };
})();
