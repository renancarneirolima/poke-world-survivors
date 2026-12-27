// Projéteis do catálogo. A distância do rastro depende do voo já percorrido,
// inclusive em disparos que nascem longe do parceiro. Sem sorteios por quadro.
const catalogFx = (() => {
  const styles = {
    dex_acidSpray: ['venom', '#7bd637', '#e1ff86'],
    dex_venomDrench: ['venom', '#ac40ca', '#ff9cec'],
    dex_psychoBoost: ['mind', '#db49bb', '#fbb1ff'],
    dex_mysticalPower: ['mind', '#9251ef', '#e6c0ff'],
    dex_heartSwap: ['mind', '#ff4c84', '#ffc7e6'],
    dex_shadowPunch: ['shade', '#6858c6', '#b99afb'],
    dex_moonblast: ['moon', '#ff8fc2', '#fff7d3'],
    dex_iceBall: ['ice', '#46c3fa', '#ddfcff'],
    dex_frostBreath: ['frost', '#4098f0', '#acfaff'],
    dex_zapCannon: ['bolt', '#f49915', '#fff677'],
    dex_diamondStorm: ['gem', '#58c2f3', '#f2fdff'],
    dex_powerGem: ['gem', '#ff6294', '#fcf5bf'],
    dex_metalBurst: ['gem', '#7595be', '#e0f5ff'],
    dex_saltCure: ['gem', '#e19681', '#fffde4'],
    dex_rockBlast: ['stone', '#8e523b', '#ffc878'],
    dex_ancientPower: ['stone', '#824e50', '#f4b08f'],
    dex_overheat: ['heat', '#ff490d', '#ffdb61'],
    dex_flameBurst: ['plume', '#ff7226', '#ffef83'],
  };

  // Seis fases por núcleo, gravadas na grade da arte só no primeiro disparo.
  // Desenhar no referencial do voo permite que a cauda aponte para trás.
  const cores = {};
  for (const [key, [kind, tint, light]] of Object.entries(styles)) {
    cores[key] = pixelFx.sheet(19, 19, 6, (x, y, a) => {
      const u = Math.abs(x), v = Math.abs(y), d = Math.hypot(x, y);
      const shine = Math.round(4 * Math.sin(a)), white = '#fffdea';
      if (kind === 'venom') {
        const acid = key === 'dex_acidSpray';
        const tip = acid ? x : y;
        const w = acid ? v : u;
        const edge = Math.min(Math.hypot(tip - 2, w) - 6.6,
          tip > -9 && tip < 2 ? w - 4.7 - tip * 0.47 - Math.sin(tip + a) : 10);
        if (edge > 0) return;
        if (edge > -1.3) return acid ? '#285232' : '#4c1c5c';
        if (Math.hypot(x + 1, y + 2) < 2 || Math.hypot(x - 3, y - shine) < 1.6) return white;
        return y < Math.sin(x + a) * 1.6 ? light : tint;
      }
      if (kind === 'mind') {
        const theta = Math.atan2(y, x);
        if (key === 'dex_heartSwap') {
          const dy = y - Math.round(Math.sin(a));
          const heart = Math.min(Math.hypot(u - 3.5, dy + 2) - 4.5, dy >= 0 ? u + dy - 8 : 9);
          if (heart <= 0) return heart > -1 ? '#8a255a' : x === shine ? white : dy < 0 ? light : tint;
        } else if (key === 'dex_mysticalPower') {
          if (u + v < 5) return white;
          if (d < 9 && d < 7 + 2 * Math.cos(5 * theta - a)) return d < 6 ? tint : light;
        } else {
          const spin = Math.cos(theta * 2 - d * 0.85 + a);
          if (d < 2.4) return white;
          if (d < 9 && spin > -0.6) return spin > 0.6 ? light : d > 6 ? '#8e257d' : tint;
        }
        return;
      }
      if (kind === 'shade') {
        const fingers = x <= 7 - (v > 4 ? 2 : 0) && x >= -5 && v <= 6;
        if (!fingers) return x < -4 && v < 4 + Math.sin(x + a) * 2 ? '#463468' : null;
        if (v === 6 || x === -5 || x > 0 && (y + 4) % 3 === 0) return '#332456';
        return x > 3 + Math.sin(a) || x < -2 ? light : tint;
      }
      if (kind === 'moon') {
        const shade = Math.hypot(x - 4 - Math.sin(a), y + 3);
        if (d > 8.5 || shade < 6.8) return;
        return d > 7.5 ? '#b44687' : shade < 8 || y === shine ? white : y > 5 ? tint : light;
      }
      if (kind === 'ice') {
        if (d > 8.5) return;
        if (d > 7.4) return '#225da2';
        if (Math.abs(x - shine + y * 0.35) < 1.1) return white;
        return x + y < 1 || u - v === 3 ? light : tint;
      }
      if (kind === 'frost') {
        const angle = Math.atan2(y, x) + a / 6;
        const branch = Math.abs(Math.sin(3 * angle)) * d;
        if (d < 3 || d < 9 && branch < 2.4) return d < 6 ? white : light;
        if (Math.abs(branch - 2 * (d - 4)) < 1.8 && d < 7) return tint;
        return;
      }
      if (kind === 'bolt') {
        const line = Math.abs(x + y * 0.63 - (y < 0 ? -1.7 : 1.7));
        if (line < 2.8 && v < 9) return line < 1.8 ? white : light;
        if (d < 6.3 + Math.sin(Math.atan2(y, x) * 7 + a)) return d < 4 ? light : '#e27814';
        return;
      }
      if (kind === 'gem') {
        if (key === 'dex_saltCure') {
          for (const [cx, cy, r] of [[-3, 4, 4], [4, 3, 3], [0, -4, 4]]) {
            const dx = x - cx, dy = y - cy;
            if (Math.max(Math.abs(dx), Math.abs(dy)) <= r)
              return dx === -r || dy === r ? '#ac6756' : dy < -1 || dx === shine ? white : dx > 1 ? tint : '#ffdeb4';
          }
          return;
        }
        if (key === 'dex_metalBurst') {
          const tip = Math.cos(6 * Math.atan2(y, x) - a);
          if (d < 4) return white;
          if (d < 7 + tip * 2) return tip > 0 ? light : '#4e628a';
          return;
        }
        const diamond = key === 'dex_diamondStorm';
        const edge = diamond ? Math.max(u - 8, u - y - 11, u + y * 0.8 - 7, -y - 5)
          : Math.max(u + v - 10, v - 7, u - 7);
        if (edge > 0) return;
        if (edge > -1.1) return diamond ? '#236297' : '#a23566';
        if (x + y === shine || y === -2) return white;
        return u * 2 + y < 5 || y < -2 && x < 0 ? light : tint;
      }
      if (kind === 'stone') {
        if (Math.max(u - 7, v - 7, u + v - 10, x - y - 9) > 0) return;
        if (key === 'dex_ancientPower' && (u + v === 4 || u < 1 && v <= 6)) return y > shine ? '#ffbe56' : white;
        return x + y < -5 ? light : x + y > 5 || x - y === 3 && y < 0 ? '#572e33' : tint;
      }
      if (kind === 'heat') {
        if (d > 7.8 + Math.cos(a + x * 2)) return;
        if (d < 3.5 || Math.cos(x + Math.sin(a + y) * 2) > 0.8) return white;
        return d < 6 ? light : '#f13e0c';
      }
      const flame = Math.hypot(x - 2, y) + 1.6 * Math.sin(2 * y + a) * Math.max(0, -x / 4);
      if (flame < 7.5) return flame < 3 ? white : flame < 5.5 ? light : tint;
    });
  }

  function bolt(g, length, amp, t, tint, light) {
    g.beginPath();
    g.moveTo(0, 0);
    for (let j = 1; j <= 6; j++) {
      const y = (j % 2 ? 1 : -1) * amp * Math.sin(j * 1.7 + t);
      g.lineTo(-length * j / 6, y);
    }
    g.lineWidth = 4;
    g.strokeStyle = tint;
    g.stroke();
    g.lineWidth = 2;
    g.strokeStyle = light;
    g.stroke();
  }

  function trail(g, b, style, angle, lean) {
    const [kind, tint, light] = style;
    const r = b.r, t = b.age * 16;
    const length = Math.min(r * 4, b.age * Math.hypot(b.vx, b.vy));
    if (length < 1) return;
    if (kind === 'bolt') {
      bolt(g, length, r * 0.55, Math.floor(t), tint, light);
      return;
    }
    // Enrolar dois fios de energia em sentidos opostos em torno do eixo.
    const twist = kind === 'mind' || kind === 'moon';
    const n = lean ? 3 : twist ? 9 : 6;
    for (let i = n; i >= 1; i--) {
      const f = i / n, x = -f * length;
      const d = r * (0.76 - f * 0.56);
      const y = Math.sin(6 * f - t) * r * (twist ? 0.64 : 0.28);
      g.globalAlpha = 0.93 - 0.63 * f;
      if (twist) {
        rect(g, x, y, d + 1, 3, tint);
        rect(g, x, -y, d, 2, light);
      } else if (kind === 'shade') {
        if (i % 2) stamp(g, 'eventFist', 5, x, y, 3 * d, -angle);
      } else if (kind === 'plume' || kind === 'heat') {
        stamp(g, 'flame', 1, x, y, 3.1 * d, -Math.PI / 2);
      } else if (kind === 'venom') {
        const h = r * f * f * (1.4 + 0.6 * Math.sin(t + i));
        const dx = x + Math.sin(angle) * h, dy = y + Math.cos(angle) * h;
        disk(g, dx, dy, d * 0.62, tint);
        rect(g, dx - 1, dy - 1, 2, 2, light);
      } else {
        const spread = Math.sin(t * 0.6 + i * 17) * r * f;
        rect(g, x, y + spread, d, d, tint);
        rect(g, x, y + spread, d * 0.67, 2, light);
        if (kind !== 'stone' && i % 2 && !lean) rect(g, x + 1, y + spread - 2, 2, 6, '#fff');
      }
    }
    g.globalAlpha = 1;
  }

  function draw(g, b, angle, style) {
    const [kind, tint, light] = style;
    const key = b.moveKey, r = b.r, t = b.age * 16;
    const size = Math.max(16, Math.round(2.55 * r));
    const lean = lightEffects();
    g.save();
    g.translate(Math.round(b.x), Math.round(b.y));
    if (!lean && kind !== 'stone') glow(g, 0, 0, r * 2.4, b.k, 0.54);
    g.rotate(angle);
    trail(g, b, style, angle, lean);
    if (kind === 'bolt') {
      const n = lean ? 2 : 4;
      for (let i = 0; i < n; i++) {
        g.rotate(TAU / n);
        bolt(g, r * 1.28, r * 0.43, Math.floor(t * 1.4) + i, tint, light);
      }
    }
    if (kind === 'moon' || kind === 'mind' || kind === 'ice') {
      for (let i = 0; i < 2; i++) {
        const arc = i * Math.PI + t * 0.44;
        pulseArc(g, 0, 0, r, arc, arc + 1.8, i ? tint : light, 2);
      }
    }
    if (key === 'dex_overheat') {
      // Duas plumas laterais se abrem ao redor da brasa.
      for (const side of [-1, 1]) {
        const spread = r * (0.56 + 0.27 * Math.cos(t));
        stamp(g, 'wing', 1, -r * 0.42, spread * side, size * 0.8, side * 0.55);
      }
    }
    // Power Gem parte como rocha e revela a gema quando o núcleo se abre.
    if (key === 'dex_powerGem' && b.icon === 'rockRise') {
      stamp(g, 'rockRise', b.k, 0, 0, size, t * 0.42);
    } else {
      const spin = kind === 'stone' || key === 'dex_iceBall' || key === 'dex_metalBurst';
      const aligned = ['frost', 'plume', 'shade'].includes(kind) || key === 'dex_acidSpray';
      if (!aligned) g.rotate(spin ? t * 0.68 : -angle + 0.14 * Math.sin(t));
      cores[key](g, t, 0, 0, size);
    }
    if (kind === 'gem' || kind === 'moon') {
      const x = r * Math.sin(t) * 0.69, y = r * Math.cos(t) * 0.67;
      rect(g, x - 4, y - 1, 8, 2, light);
      rect(g, x - 1, y - 4, 2, 8, '#fff');
    }
    g.restore();
  }

  function impact(g, o, style, f, lean) {
    const [kind, tint, light] = style;
    const reach = clamp(o.r, 8, 19) * (0.6 + 1.15 * f);
    const n = lean ? 4 : 7;
    g.save();
    g.translate(Math.round(o.x), Math.round(o.y));
    g.globalAlpha = 1 - f * f;
    if (kind === 'moon' || kind === 'mind' || kind === 'shade') {
      pulseArc(g, 0, 0, reach, 0, TAU, light, 4 * (1 - f));
      if (!lean) pulseArc(g, 0, 0, reach * 0.67, f * 5, f * 5 + 4.1, tint, 2);
    }
    if (f < 0.4) disk(g, 0, 0, reach * (1 - f * 2.5), '#fff');
    for (let i = 0; i < n; i++) {
      const fan = kind === 'heat' || kind === 'frost';
      const a = o.angle + (fan ? (i / (n - 1) - 0.5) * 2.5 : TAU * i / n);
      const d = reach * (i % 2 ? 0.73 : 1);
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (kind === 'ice' || kind === 'frost') {
        stamp(g, 'iceLance', o.k, x, y, (1 - f) * 18, a);
        rect(g, x, y, 2, 2, light);
      } else if (kind === 'gem') {
        g.save();
        g.translate(x, y);
        g.rotate(a + f * 2);
        rect(g, -3, -2, 7, 5, tint);
        rect(g, -1, -3, 3, 7, light);
        rect(g, 0, -2, 2, 2, '#fff');
        g.restore();
      } else if (kind === 'bolt') {
        g.rotate(TAU / n);
        bolt(g, d, 4, i + Math.floor(f * 5), tint, light);
      } else if (kind === 'plume' || kind === 'heat') {
        stamp(g, 'flame', 1, x, y - f * 13, 18 - f * 12, a - 1.57);
      } else {
        const fall = kind === 'venom' || kind === 'stone' ? 28 * f * f - 14 * f : 0;
        if (kind === 'venom') disk(g, x, y + fall, 4 - 2 * f, tint);
        else rect(g, x - 2, y + fall - 2, 5, 5, tint);
        rect(g, x - 1, y + fall - 2, 3, 2, light);
      }
    }
    g.restore();
  }

  return { styles, draw, impact };
})();
