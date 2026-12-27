// Sinais de estado desenhados na posição do corpo. Nenhuma animação sorteia valores da partida.
const statusFx = (() => {
  const chips = new Map();
  function chip(name, rows, palette) {
    const c = cv(Math.max(...rows.map(r => r.length)), rows.length), g = c.getContext('2d');
    rows.forEach((r, y) => {
      for (let x = 0; x < r.length; x++) if (palette[r[x]]) rect(g, x, y, 1, 1, palette[r[x]]);
    });
    chips.set(name, c);
  }
  function prepare() {
    if (chips.size) return;
    const frost = {
      '#': '#285682', b: '#4b9dddad', a: '#46bbec40', w: '#e5ffff', c: '#83e3ff',
      v: '#e3fcff91', s: '#639ce8db',
    };
    chip('ice', [
      '       ###       ',
      '    ###wwc##     ',
      '   #wwcvaacc##   ',
      '  #caavaaabawc#  ',
      ' #wvaavaaaaaabc# ',
      ' #caaavaaavaabc# ',
      ' #waaaaaavaaabc# ',
      ' #waaaaaavaaabc# ',
      ' #caaaaaaaavabc# ',
      ' #baaavaaaavabc# ',
      ' #baavaaaaaaacb# ',
      ' #caavaaaaaavcb# ',
      ' #ccvaaaavaavcb# ',
      ' #bsccbaabbccb#  ',
      '  ##sbccwccbs#   ',
      '    ###ssb###    ',
      '       ###       ',
    ], frost);
    chip('time', [
      '    ###    ',
      '  ##yyy##  ',
      ' #ypwwwwy# ',
      ' #wwpwwwp# ',
      '#ywwpwwwwy#',
      '#ypwwppwpy#',
      '#ywwwwwwwy#',
      ' #pwwwwwp# ',
      ' #ywwpwwy# ',
      '  ##yyy##  ',
      '    ###    ',
    ], { '#':'#35205f', y:'#ffcb55', w:'#fff6d4', p:'#7b399b' });
    const fire = { '#':'#8a2521', r:'#ff5524', a:'#ffab23', w:'#ffffaa' };
    chip('hot', ['   #  ', '  #r# ', ' #rr# ', '#raar#', '#rawa#', ' #aw# ', '  ##  '], fire);
    chip('hot2', [' #    ', ' #r# #', ' #arr#', '#raar#', '#rawr#', ' #wa# ', '  ##  '], fire);
    chip('venom', ['  ###  ', ' #llm# ', '#lwwlm#', '#lwllm#', '#mllmm#', ' #mmd# ', '  ###  '],
      { '#':'#471754', w:'#ffe3ff', l:'#ed93ff', m:'#bb41de', d:'#812db3' });
    chip('zap', ['   ##', '  #w#', ' #wy#', '#www#', '##wy#', ' #y# ', ' #w# ', ' ##  '],
      { '#':'#8b4211', w:'#fffec5', y:'#ffcc22' });
    chip('sleep', ['#####','#www#','##ww#',' #w# ','#ww##','#www#','#####'],
      { '#':'#40395c', w:'#e9f5ff' });
    chip('dazed', ['  y  ',' yyw ','yywww',' ywv ','  v  '], { y:'#ffb321', w:'#fffabe', v:'#944a18' });
    chip('glint', ['  c  ','  w  ','cwwwc','  w  ','  c  '], frost);
  }
  function show(g, name, x, y, w, h = w) {
    g.drawImage(chips.get(name), Math.round(x - w / 2), Math.round(y - h / 2), w, h);
  }

  // Folhas coloridas compartilhadas entre inimigos da mesma espécie e pose.
  // O limite de pixels evita manter uma cópia de cada animação vista na partida.
  const sheets = new Map();
  let area = 0, lastPaint = -1, made = 0;
  function tint(g, e, clip, sx, sy, x, y, w, h) {
    const frozen = e.frozen > clock, fire = e.burning?.until > clock, poison = e.poison?.until > clock;
    if (!(frozen || fire || poison || e.paralyzedUntil > clock) || lightEffects()) return;
    const tick = clock * 5 + e.uid;
    const color = frozen ? (e.freezeLook === 'ice' ? '#4ddaff' : '#ac8cff') :
      fire && (!poison || Math.sin(tick) > 0) ? '#ff5822' : poison ? '#ce47ff' : '#ffde33';
    const image = clip.b, pixels = image.width * image.height;
    if (!pixels || pixels > 524288) return;
    let variants = sheets.get(image);
    let sheet = variants?.get(color);
    if (!sheet) {
      if (lastPaint !== clock) { lastPaint = clock; made = 0; }
      if (++made > 3) return;
      if (area + pixels > 524288) {
        sheets.clear();
        variants = null;
        area = 0;
      }
      if (!variants) sheets.set(image, variants = new Map());
      sheet = cv(image.width, image.height);
      const ink = sheet.getContext('2d');
      ink.drawImage(image, 0, 0);
      ink.globalCompositeOperation = 'source-in';
      ink.fillStyle = color;
      ink.fillRect(0, 0, image.width, image.height);
      variants.set(color, sheet);
      area += pixels;
    }
    const alpha = g.globalAlpha;
    g.globalAlpha *= frozen ? 0.39 : 0.29 + Math.sin(tick) * 0.08;
    g.drawImage(sheet, sx, sy, clip.w, clip.h, x, y, w, h);
    g.globalAlpha = alpha;
  }
  function draw(g, e, size, height) {
    prepare();
    const x = e.x, y = e.y - Math.max(e.lift || 0, e.flyLift || 0);
    const top = y - height, phase = clock * 3 + e.uid, lite = lightEffects();
    const side = Math.min(36, size * 0.39);
    if (e.frozen > clock) {
      if (e.freezeLook === 'clock') {
        const clockSize = lite ? 15 : 20;
        show(g, 'time', x, top - 8, clockSize);
      } else if (e.freezeLook !== 'lift') {
        const w = Math.max(26, size + 9), h = Math.max(28, height + 9);
        show(g, 'ice', x, y - height / 2, w, h);
        if (!lite && Math.sin(phase * 2) > 0.2) show(g, 'glint', x + w * 0.32, top + h * 0.1, 12);
      }
    }
    if (e.burning?.until > clock) {
      show(g, Math.sin(phase * 4) > 0 ? 'hot' : 'hot2', x - side, y - height * 0.25, 13, 16);
      if (!lite) {
        const rise = phase % 1;
        rect(g, x - side - 2 + 3 * Math.sin(phase * 2), y - 12 - rise * height * 0.6, 3, 3, '#ffac35');
        rect(g, x - side + 5, y - 6 - ((phase + 0.5) % 1) * height * 0.7, 2, 2, '#fff297');
      }
    }
    if (e.poison?.until > clock) {
      show(g, 'venom', x + side, y - height * 0.6 + 2 * Math.sin(phase * 2), 14);
      if (!lite) show(g, 'venom', x + side - 5, y - height * 0.65 - 12 * (phase % 1), 7);
    }
    if (e.sleepUntil > clock) {
      show(g, 'sleep', x + side * 0.5, top - 4 + 2 * Math.sin(phase), 10, 12);
      if (!lite) show(g, 'sleep', x + side * 0.5 + 11, top - 11 + 2 * Math.sin(phase + 1), 7, 9);
    }
    if (e.confusedUntil > clock) {
      for (let i = 0; i < 3; i++) {
        const angle = phase + i * TAU / 3;
        show(g, 'dazed', x + 14 * Math.cos(angle), top - 4 + 4 * Math.sin(angle), 10);
      }
    }
    if (e.paralyzedUntil > clock) {
      show(g, 'zap', x + (Math.sin(phase * 3) > 0 ? 1 : -1) * side, top + 6, 11, 18);
    } else if (e.heldUntil > clock || e.stunUntil > clock) {
      show(g, 'dazed', x + side, top + 4, 13);
    }
  }
  return { tint, draw };
})();
