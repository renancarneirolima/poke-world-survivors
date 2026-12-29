const library = PWS_ATLAS,
  artistText = PWS_CREDITS,
  creditLine =
    Object.keys(library).length +
    ' formas incluídas · PMDCollab / SpriteCollab. Animações de repouso, caminhada, ataque e dano disponíveis offline.';
const custom = {},
  allowedIds = Object.keys(library).map(Number),
  available = new Map();
function imgOf(src) {
  let img = new Image();
  img.src = src;
  return img;
}
function motion(id) {
  if (custom[id]) return custom[id];
  if (available.has(id)) return available.get(id);
  const rec = library[id];
  if (!rec) return null;
  let sets = {},
    s = { clips: sets, portraits: {}, base: 24, offset: 0 };
  for (let [name, o] of Object.entries(rec.clips)) {
    let total = 0,
      ends = o.d.map((n) => (total += n));
    sets[name] = { ...o, total, ends, release: (ends[o.hit - 1] || 0) / total };
  }
  for (let [name, n] of Object.entries(rec.aliases)) sets[name] = sets[n];
  Object.assign(s, {
    idle: sets.Idle || sets.Walk,
    walk: sets.Walk,
    attack: sets.Shoot || sets.Attack,
    melee: sets.Attack,
    hurt: sets.Hurt,
  });
  s.base = Math.max(s.walk.w, s.walk.h) * 0.65;
  available.set(id, s);
  return s;
}
const good = (b) => b && (!('complete' in b) || (b.complete && b.naturalWidth > 0));
function loadClip(c) {
  if (c && !c.b) {
    if (c.blob) {
      const url = URL.createObjectURL(c.blob);
      c.b = imgOf(url);
      c.b.onload = c.b.onerror = () => URL.revokeObjectURL(url);
    } else c.b = imgOf(c.src);
  }
  return c?.b;
}
function measure(m) {
  if (m.measured || !good(m.walk.b)) return;
  const a = m.walk,
    x = cv(a.b.width, a.b.height),
    g = x.getContext('2d', { willReadFrequently: true });
  g.drawImage(a.b, 0, 0);
  const alpha = g.getImageData(0, 0, x.width, x.height).data;
  let top = a.h,
    bottom = 0,
    w = 0;
  for (let j = 0; j < a.rows; j++) {
    let low = a.w,
      high = 0;
    for (let y = 0; y < a.h; y++)
      for (let i = 0; i < x.width; i++) {
        if (alpha[((j * a.h + y) * x.width + i) * 4 + 3] < 96) continue;
        if (j === 0) {
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
        low = Math.min(low, i % a.w);
        high = Math.max(high, i % a.w);
      }
    w = Math.max(w, high - low + 1);
  }
  m.offset = (top + bottom + 1 - a.h) / 2;
  m.front = bottom - top + 1;
  m.base = Math.max(17, w * 0.87, bottom - top + 1);
  m.measured = true;
}
function preload(id) {
  let m = motion(id);
  if (!m) return;
  for (let c of [m.idle, m.walk, m.attack, m.melee, m.hurt, m.clips.Strike, m.clips.Charge, m.clips.Swing])
    loadClip(c);
  let rec = library[id];
  if (rec?.portrait.Normal && m.portraits && !m.portraits.Normal)
    m.portraits.Normal = imgOf(rec.portrait.Normal);
}
function dir(a) {
  // PMDCollab lines are S, SE, E, NE, N, NW, W, SW. Canvas Y increases downward.
  return ((Math.round(((Math.PI / 2 - a) * 8) / TAU) % 8) + 8) % 8;
}
// Só nos cartões. Medir a silhueta frontal durante o ciclo inteiro evita
// que margens transparentes, caudas laterais e passos alterem a escala.
const frontSizes = new WeakMap();
function frontSize(c) {
  if (frontSizes.has(c)) return frontSizes.get(c);
  const canvas = cv(c.w * c.d.length, c.h),
    g = canvas.getContext('2d', { willReadFrequently: true });
  g.drawImage(c.b, 0, 0);
  const data = g.getImageData(0, 0, canvas.width, c.h).data;
  const frames = c.d.map((_, n) => {
    let pixels = 0,
      left = c.w,
      right = 0,
      top = c.h,
      bottom = 0;
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        if (data[4 * (y * canvas.width + n * c.w + x) + 3] < 96) continue;
        left = Math.min(left, x);
        right = Math.max(right, x + 1);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y + 1);
        pixels++;
      }
    return {
      pixels,
      width: right - left,
      height: bottom - top,
      x: (left + right - c.w) / 2,
      y: bottom - c.h / 2,
    };
  });
  const avg = (key) => frames.reduce((sum, f) => sum + f[key], 0) / frames.length;
  const max = (key) => Math.max(1, ...frames.map((f) => f[key]));
  // A escala é constante por animação. Limite só o deslocamento das poses que saltam.
  const scale = Math.min(
    72 / max('width'),
    79 / max('height'),
    1 / (0.8 * Math.sqrt(avg('pixels') / 2410) + (0.2 * avg('height')) / 67),
  );
  const base = max('y');
  const result = { scale, x: avg('x'), feet: frames.map((f) => Math.min(base, f.y + 5 / scale)) };
  frontSizes.set(c, result);
  return result;
}
// O último bipe já disparado controla o pulso mesmo com o som desligado.
function voltFlash(e) {
  if (e?.id !== 100 || !(e.fuse > 0) || !e.beep) return 0;
  const i = e.beep - 1;
  const span = (fuseCues[i + 1] ?? fuseTime) - fuseCues[i];
  const t = Math.max(0, fuseTime - e.fuse - fuseCues[i]) / Math.min(0.16, span * 0.72);
  return t >= 1 ? 0 : (0.72 + i * 0.035) * (1 - t * t);
}
let voltMask;
function flashFrame(g, c, sx, sy, x, y, w, h, strength) {
  // A máscara segue os pixels opacos do quadro atual, sem tingir a sombra ou o chão.
  if (!voltMask || voltMask.width !== c.w || voltMask.height !== c.h) voltMask = cv(c.w, c.h);
  const mask = voltMask.getContext('2d');
  mask.globalCompositeOperation = 'source-over';
  mask.clearRect(0, 0, c.w, c.h);
  mask.drawImage(c.b, sx, sy, c.w, c.h, 0, 0, c.w, c.h);
  mask.globalCompositeOperation = 'source-in';
  mask.fillStyle = '#ff1717';
  mask.fillRect(0, 0, c.w, c.h);
  g.save();
  g.globalAlpha *= strength;
  g.drawImage(voltMask, x, y, w, h);
  g.restore();
}
// Só a forma sem folha própria recebe a borda. Reutiliza a máscara enquanto
// a animação continuar no mesmo quadro e direção, inclusive em passos lentos.
let megaEdge;
function outlineMega(g, clip, sx, sy, dx, dy, w, h) {
  const phase = Math.floor(clock * 8) % 6;
  if (!megaEdge || megaEdge.clip !== clip || megaEdge.sx !== sx || megaEdge.sy !== sy || megaEdge.phase !== phase) {
    const layer = megaEdge?.canvas || cv(clip.w + 2, clip.h + 2);
    if (layer.width !== clip.w + 2) layer.width = clip.w + 2;
    if (layer.height !== clip.h + 2) layer.height = clip.h + 2;
    const ctx = layer.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, layer.width, layer.height);
    for (const [x,y] of [[0,1],[2,1],[1,0],[1,2]])
      ctx.drawImage(clip.b, sx, sy, clip.w, clip.h, x, y, clip.w, clip.h);
    const colors = ['#ff7586','#ffc458','#fff795','#7cffab','#70ddff','#d487ff'];
    ctx.globalCompositeOperation = 'source-in';
    const band = Math.ceil(layer.height / 6);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = colors[(i + phase) % 6];
      ctx.fillRect(0, i * band, layer.width, band);
    }
    megaEdge = { canvas: layer, clip, sx, sy, phase };
  }
  const k = Math.max(1, Math.round(w / clip.w));
  g.drawImage(megaEdge.canvas, dx - k, dy - k, w + 2*k, h + 2*k);
}
function draw(g, id, x, y, s, obj = null, phase = 0, card = false) {
  let m = motion(id);
  if (!m) return;
  loadClip(m.walk);
  const field = obj && (obj === p || obj.uid !== undefined);
  if (!field) measure(m);
  let cast = obj?.cast,
    ang = obj === p && p ? p.angle : (cast?.angle ?? obj?.angle ?? Math.PI / 2);
  if (obj?.brace) {
    const { life, len } = obj.brace;
    const air = obj.leap && life <= 0.48;
    const clip = air ? m.clips.Hop : obj.leap ? m.clips.Charge : m.clips.Swing;
    const duration = air ? 0.48 : obj.leap ? len - 0.48 : len;
    cast = { clip: clip || m.melee, age: air ? duration - life : len - life, len: duration };
  }
  if (p && obj === p) {
    cast = specialPose() || cast;
    // Só o desenho usa a nova folha. O instante do disparo permanece o original.
    if (cast && id !== obj.id) {
      const melee = cast.clip === motion(obj.id)?.melee || obj.skillPose?.kind === 3;
      cast = { ...cast, clip: melee ? m.melee : m.attack };
    }
  }
  if (obj === p && p?.dash) cast = { clip: m.clips.Strike || m.melee, age: p.dash.t, len: DASH_TIME };
  let action = cast && (cast.clip || m.attack),
    hit = !action && obj?.flash > 0 && m.hurt;
  let c = action || hit || (obj?.moving ? m.walk : m.idle);
  if (!good(loadClip(c))) {
    if (!good(m.walk.b)) return;
    c = m.walk;
  }
  let tm = obj?.moving ? obj.walk : obj === p || obj?.uid !== undefined ? clock : wall + phase;
  let time = action
    ? (cast.age / cast.len) * c.total
    : hit
      ? (1 - obj.flash / (obj === p ? 0.14 : 0.16)) * c.total
      : (tm * 60) % c.total;
  let col = c.ends.findIndex((n) => n > time);
  if (col < 0) col = c.ends.length - 1;
  let row = Math.round((dir(ang) * c.rows) / 8) % c.rows,
    k = s / m.base;
  if (card) {
    const fit = frontSize(c);
    k = fit.scale;
    x -= fit.x * k;
    y = g.canvas.height * 0.82 - fit.feet[col] * k;
  } else if (field) {
    k = fieldScale(obj);
  } else if (s > 52) k = Math.max(1, Math.round(k));
  let w = Math.round(c.w * k),
    h = Math.round(c.h * k);
  g.imageSmoothingEnabled = false;
  const dx = field ? unitScale * Math.round((x - w / 2) / unitScale) : Math.round(x - w / 2);
  const dy = field
    ? unitScale * Math.round((y - h / 2 - fieldBody(id)[2] * k) / unitScale)
    : Math.round(y - h / 2 - (card ? 0 : m.offset * k));
  const sx = col * c.w, sy = row * c.h;
  if (field && obj === p && p.apex?.active?.effect && !p.apex.active.sprite)
    outlineMega(g,c,sx,sy,dx,dy,w,h);
  g.drawImage(c.b, sx, sy, c.w, c.h, dx, dy, w, h);
  if (field && obj !== p) {
    const strength = id === 100 && voltFlash(obj);
    if (strength) flashFrame(g, c, sx, sy, dx, dy, w, h, strength);
    else statusFx.tint(g, obj, c, sx, sy, dx, dy, w, h);
  }
}
function portrait(g, id, x, y, s) {
  let m = motion(id),
    rec = library[id]?.portrait,
    n = p.flash > 0 ? 'Pain' : p.hp / p.max < 0.25 ? 'Determined' : 'Normal';
  if (rec && m.portraits && rec[n] && !m.portraits[n]) m.portraits[n] = imgOf(rec[n]);
  let img = m.portraits?.[n];
  if (!good(img)) img = m.portraits?.Normal;
  if (good(img)) g.drawImage(img, x, y, s, s);
  else draw(g, id, x + s / 2, y + s / 2, s * 0.75);
}
function showDemo() {
  let c = $('#demo'),
    g = c.getContext('2d'),
    id = partners.dex(starter, demoForm),
    m = motion(id),
    clip = m.clips?.[demoAction] || m[demoAction.toLowerCase()] || m.attack;
  g.clearRect(0, 0, c.width, c.height);
  let u = wall - demoTime,
    ratio =
      (u % (clip.total / 60 + (['Walk', 'Idle', 'Sleep'].includes(demoAction) ? 0 : 0.33))) /
      (clip.total / 60);
  let ang = (demoDir * Math.PI) / 4 + Math.PI / 2;
  oval(g, 136, 118, 39, 7, '#141b37');
  draw(g, id, 136, 78, 77, { angle: ang, cast: { angle: ang, clip, len: 1, age: Math.min(ratio, 0.999) } });
  if (demoAction === 'Shoot' && ratio > clip.release) {
    let r = (ratio - clip.release) * 115;
    stamp(
      g,
      ['leaf', 'flame', 'drop'][starter % 3],
      starter % 3,
      136 + Math.cos(ang) * r,
      78 + Math.sin(ang) * r,
      27,
      ang - Math.PI / 2,
    );
  }
}
let demoAction = 'Walk',
  demoForm = 0,
  demoDir = 0,
  demoTime = 0;
function demo() {
  mode = 'demo';
  demoTime = wall;
  let id = partners.dex(starter, demoForm);
  preload(id);
  let m = motion(id);
  panel(
    'Animações · ' + partners.stage(starter, demoForm),
    '<canvas width="272" height="160" id="demo"></canvas><div class="demoButtons">' +
      [
        ['Idle', 'Repouso'],
        ['Walk', 'Andar'],
        ['Shoot', 'Disparar'],
        ['Attack', 'Atacar'],
        ['Strike', 'Investida'],
        ['Hurt', 'Dano'],
        ['Pose', 'Pose'],
        ['Sleep', 'Dormir'],
      ]
        .filter(([a]) => !!m.clips?.[a] || a === 'Shoot' || a === 'Walk')
        .map(
          ([a, title]) =>
            '<button data-key="' +
            a +
            '" class="' +
            (demoAction === a ? 'chosen' : '') +
            '">' +
            title +
            '</button>',
        )
        .join('') +
      '</div><p><button onclick="demoDir=(demoDir+7)%8">↶</button> Direção <button onclick="demoDir=(demoDir+1)%8">↷</button></p><p><button onclick="demoForm=(demoForm+1)%3;demoAction=\'Walk\';demo()">Mudar forma</button> <button onclick="menu()">Voltar</button></p>',
  );
  ui.querySelectorAll('[data-key]').forEach(
    (el) =>
      (el.onclick = () => {
        demoAction = el.dataset.key;
        demo();
      }),
  );
}
