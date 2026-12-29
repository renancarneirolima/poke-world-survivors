// No celular deitado, o especial fica do lado oposto ao direcional.
// A mesma geometria é usada para desenhar o botão e reconhecer o segundo toque.
function fitTouchControl(cssScale) {
  if (!window.matchMedia('(pointer: coarse) and (orientation: landscape)').matches || innerHeight > 600) {
    touchSkill = null;
    return;
  }
  const safe = getComputedStyle(document.documentElement);
  const right = parseFloat(safe.getPropertyValue('--safe-right')) || 0;
  const bottom = parseFloat(safe.getPropertyValue('--safe-bottom')) || 0;
  const r = clamp(innerHeight * 0.084, 28, 39);
  const left = parseFloat(safe.getPropertyValue('--safe-left')) || 0;
  const stickRight = mobilePrefs.hand === 1;
  const handInset = stickRight ? right : left;
  const edge = (stickRight ? left : right) + (mobilePrefs.skill === 2 ? 3.4 : 2) * r;
  const high = mobilePrefs.skill === 1;
  // A câmera encaixa pixels inteiros da arte. Os painéis seguem a área útil
  // em CSS, para não encolherem junto com o mapa em telas de alta densidade.
  const usable = innerWidth - left - right;
  const size = Math.min(1.2, innerHeight / 355, usable / 560);
  const hudScale = size / cssScale;
  const panelX = stickRight ? W - right / cssScale - 184 * hudScale : left / cssScale;
  const stickY = H - (bottom + 44) / cssScale - 100 * hudScale;
  const radarY = radarTop * hudScale;
  // Se o direcional chegar à altura do minimapa, deixe espaço ao lado dele.
  const cramped = stickRight && stickY - 46 / cssScale < radarY + 94 * hudScale;
  const reach = handInset + 48 + (cramped ? 94 : 62) * size;
  const skillY = H - (bottom + (high ? 3.4 : 1.85) * r) / cssScale;
  // Reserve a distância ao destino e o espaço dos bônus ou do especial, mesmo
  // quando o usuário escolhe manter esse botão mais alto.
  const radarBottom = stickRight
    ? H - bottom / cssScale - 190 * hudScale
    : skillY - (r + 7) / cssScale;
  const radarLimit = Math.max(40 / cssScale, radarBottom - radarY - 20 * hudScale);
  const middle = (W + (left - right) / cssScale) / (2 * hudScale);
  const shift = Math.max(0, 300 - usable / (2 * size));
  touchSkill = {
    stickRight,
    hudScale,
    panelX,
    objective: { x: middle + (stickRight ? -shift : shift), y: H / hudScale - 35 },
    anchor: mobilePrefs.stick
      ? {
          x: stickRight ? W - reach / cssScale : reach / cssScale,
          y: stickY,
          unit: 1 / cssScale,
        }
      : null,
    left: left / cssScale,
    right: right / cssScale,
    bottom: bottom / cssScale,
    radarLimit,
    x: stickRight ? edge / cssScale : W - edge / cssScale,
    y: skillY,
    r: r / cssScale,
  };
}
function thumbSpecial(g, element) {
  const { x, y, r } = touchSkill;
  const charging = p.ult > 0;
  disk(g, x, y + 4, r + 3, '#10172cc9');
  disk(g, x, y, r + 2, charging ? '#57618a' : '#fff19a');
  disk(g, x, y, r - 1, charging ? '#272d4ae8' : '#29223cf2');
  g.save();
  g.strokeStyle = charging ? '#93ccff' : '#f8a526';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(
    x,
    y,
    r - 3,
    -Math.PI / 2,
    TAU * clamp(1 - p.ult / (p.ultDuration || rechargeTime()), 0, 1) - Math.PI / 2,
  );
  g.stroke();
  g.globalAlpha = charging ? 0.35 : 1;
  uniqueSpecials.icon(g, x, y - 1, r * 1.32);
  g.restore();
  if (charging) label(g, Math.ceil(p.ult), x, y, 'white', Math.round(r * 0.86), 2);
  else
    label(
      g,
      battleForms.short() || ['RAÍZES', 'DASH', 'JATO', 'CORTES'][specialKind()],
      x,
      y + r * 0.58,
      '#ffecb0',
      Math.round(r * 0.42),
      2,
    );
}
let skyCache = null, menuBiome = null;
// Só registra o cenário quando a vila aparece. Redimensionar ou abrir o Diário mantém a escolha.
function nextMenuBiome(previous) {
  const key = 'pws.menuBiome';
  if (!previous) {
    try {
      previous = biomes[localStorage.getItem(key)];
    } catch {}
  }
  const pool = biomes.filter(m => m !== previous);
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  try {
    localStorage.setItem(key, String(chosen.id));
  } catch {}
  return chosen;
}
function specialX() {
  return W < 375 ? 138 : W < 545 ? 168 : 200;
}
function hudBox(g, x, y, w, h, r = 6, c = '#1d233ff2') {
  g.fillStyle = '#141a34';
  g.beginPath();
  g.roundRect(x - 1, y - 1, w + 2, h + 4, r + 1);
  g.fill();
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function drawPanels(g, span, tall, scale) {
  const k = starter % 3,
    sm = span < 545;
  rect(g, 0, 0, span, 11, '#1a203e');
  const levelEdge = span - (touchSkill ? touchSkill.right / scale + 5 : 0);
  let xpW = Math.floor((levelEdge - (touchSkill ? 44 : 37)) * Math.min(1, p.xp / needXP()));
  rect(g, 0, 0, xpW, 9, '#59adec');
  rect(g, 0, 0, xpW, 4, '#95edff');
  if (touchSkill) label(g, 'Nv ' + p.lv, levelEdge, 7, '#fff', 15, 2, 'right');
  else label(g, 'Nv ' + p.lv, span - 18, 7, '#fff', 15);
  g.save();
  g.translate((touchSkill?.left || 0) / scale, 0);
  let skills = Object.keys(p.moves),
    sz = span < 375 ? 16 : sm ? 21 : touchSkill && span < 670 ? 22 : 26;
  for (let i = 0; i < 6; i++) {
    let x = 7 + i * (sz + 2);
    hudBox(g, x, 18, sz - 1, sz - 1, 5, '#333957d9');
    if (i < skills.length) {
      let a = info(skills[i]);
      stamp(g, a.symbol, a.type, x + sz / 2, 18 + sz / 2, sz - 2);
      label(g, p.evolved[skills[i]] ? '★' : a.lv, x + sz - 2, 18 + sz - 3, 'white', 13);
    }
  }
  let equipment = gear.filter((i) => p[i]);
  for (let i = 0; i < 6; i++) {
    let x = sz / 2 + 6 + i * sz;
    disk(g, x, sz + 32, sz * 0.42, '#202644bd');
    if (i < equipment.length) {
      let a = info(equipment[i]);
      stamp(g, a.symbol, a.type, x, sz + 32, sz * 0.82);
      label(g, a.lv, x + 8, sz + 40, 'white', 11, 2);
    }
  }
  g.restore();
  const sx = specialX();
  if (!touchSkill) {
    const dy = sm ? 33 : 37;
    hudBox(g, sx - 16, dy - 17, 32, 34, 6, p.ult > 0 ? '#353954' : '#efac25');
    rect(g, sx - 14, dy - 15, 28, 30, '#171a33');
    uniqueSpecials.icon(g, sx, dy - 2, 30);
    if (specialKind() === 1) {
      for (let j = 0; j < 2; j++)
        for (let i = -3; i <= 3; i++) rect(g, sx - 10 + j * 6 - Math.abs(i), dy + i - 3, 3, 1, '#fff9ae');
    }
    if (p.ult > 0) {
      rect(g, sx - 14, dy - 15, 28, 30, '#16182aa6');
      rect(g, sx - 14, dy + 12, 28 * (1 - p.ult / (p.ultDuration || rechargeTime())), 3, '#ffdd67');
      label(g, Math.ceil(p.ult), sx, dy, 'white', 18);
    } else label(g, 'ESPAÇO', sx, dy + 11, '#fff', 10, 2);
    if (!sm) label(g, battleForms.short() || ['RAÍZES', 'DASH', 'JATO', 'CORTES'][specialKind()], sx, dy + 26, '#ffdf84', 13, 2);
  }
  const radar = radarBounds();
  const statsRight = radar.x / scale - 10;
  const statsTop = radar.y / scale + 5;
  label(g, kills, statsRight, statsTop, 'white', 18, 3, 'right');
  stamp(g, 'star', 6, statsRight - g.measureText(kills).width - 12, statsTop, 17);
  label(g, rush.active && !difficulty ? 'Ensaio' : modes[difficulty], statsRight, statsTop + 18, '#ffe289', 16, 3, 'right');
  // Só em janelas muito estreitas o relógio precisa ficar na segunda linha.
  g.save();
  const secondRow = statsRight - span / 2 < 120;
  if (secondRow) g.translate(0, 64);
  label(g, fmt(rifts.time), span / 2, 30, '#fff', span < 375 ? 20 : sm ? 26 : 31, 4);
  if (boss && rifts.pair) {
    domains.pairHud(g, rifts.pair, span, sm);
  } else if (boss) {
    let w = Math.min(290, span * 0.35);
    const duel = boss.duel;
    const phase = boss.raid || boss.sword ? '' : boss.legend
      ? 'Fase ' + (1 + boss.legend.stage) + (boss.ultra ? '/2' : '/3')
      : duel
        ? duel.far
          ? 'Distância'
          : 'Corpo a corpo'
        : '';
    const title = phase ? boss.name + ' · ' + phase + (duel?.rage ? ' · Fúria' : '') : boss.name;
    label(g, title, span / 2, sm ? 65 : 54, boss.shiny ? '#ffe573' : duel?.rage ? '#ffd285' : 'white', 19);
    rect(g, span / 2 - w / 2 - 1, sm ? 76 : 66, w + 2, 7, '#191932');
    rect(g, span / 2 - w / 2, sm ? 77 : 67, w * Math.max(0, boss.hp / boss.max), 5, '#ff5363');
    if (boss.legend && !boss.raid) legendBar(g, boss, w, sm ? 77 : 67, span);
    if (boss.raid) rifts.shieldBar(g, boss, span / 2, sm ? 77 : 67, w);
  }
  paintMessages(g, sm, span, secondRow ? 0 : span - radar.x / scale);
  if (!urgent && clock >= msgUntil && !boss) {
    let countdown = nextBoss - clock;
    if (countdown >= 0 && countdown <= 10)
      label(g, 'Chefe em ' + Math.ceil(countdown) + ' s', span / 2, sm ? 73 : 56, '#ffdc83', 18);
    else label(g, endless ? 'Sem fim' : 'Meta 15:00', span / 2, sm ? 73 : 50, '#f1f3ff', 14, 2);
  }
  climateHud(g, span);
  g.restore();
  g.save();
  g.translate((touchSkill?.panelX || 0) / scale, -(touchSkill?.bottom || 0) / scale);
  let y = tall - 61,
    hp = clamp(p.hp / p.max, 0, 1);
  hudBox(g, 9, y, 166, 51, 8, '#293150ee');
  rect(g, 15, y + 8, 37, 37, '#151830');
  rect(g, 17, y + 10, 33, 33, ['#8fc878', '#f6b06f', '#76c0eb'][k]);
  portrait(g, aid(), 17, y + 10, 33);
  label(g, monName(), 59, y + 12, 'white', 17, 1, 'left');
  label(g, 'Nv ' + p.lv, 168, y + 12, 'white', 14, 1, 'right');
  label(g, 'PV', 66, y + 27, '#ffc950', 12, 1);
  rect(g, 76, y + 23, 92, 7, '#151b31');
  rect(g, 77, y + 24, 90 * hp, 5, hp > 0.5 ? '#5fd85d' : hp > 0.25 ? '#f1bb2d' : '#f64d44');
  label(g, Math.max(0, Math.ceil(p.hp)) + ' / ' + p.max, 59, y + 41, 'white', 15, 1, 'left');
  buffHud(g, tall);
  paintPassive(g, 9, tall - 61);
  g.restore();
  g.save();
  g.translate(0, -(touchSkill?.bottom || 0) / scale);
  if (rifts.active) rifts.hud(g);
  else {
    defenseHud(g);
    eventHud(g);
  }
  g.restore();
  g.save();
  g.translate((touchSkill?.left || 0) / scale, 0);
  journalHud(g);
  g.restore();
}
function hud(g) {
  const scale = touchSkill?.hudScale || 1;
  g.save();
  g.scale(scale, scale);
  drawPanels(g, W / scale, H / scale, scale);
  g.restore();
  drawRadar(g, false, true);
  if (touchSkill) thumbSpecial(g, starter % 3);
  battleForms.hud(g);
  if (boss && !rush.active) bossDirection(g);
  if (!stick && touchSkill?.anchor && !playback) {
    const { x, y, unit } = touchSkill.anchor;
    disk(g, x, y, 36 * unit, '#e4efff60');
    disk(g, x, y, 34 * unit, '#19244390');
    disk(g, x, y, 14 * unit, '#ffffff90');
  }
  if (stick) {
    const a = Math.atan2(stick.dy, stick.dx),
      unit = stick.unit ?? 1,
      r = stick.unit ? stickReach * unit * stick.strength : Math.min(30, Math.hypot(stick.dx, stick.dy));
    disk(g, stick.x, stick.y, 34 * unit, '#19244355');
    disk(g, stick.x + r * Math.cos(a), stick.y + r * Math.sin(a), 14 * unit, '#ffffffb0');
  }
}
// Um aro vermelho delimita o dano. O gelo fecha o círculo até o impacto.
function frostWarning(g, z) {
  const t = 1 - z.life / z.len;
  g.save();
  g.translate(z.x, z.y);
  disk(g, 0, 0, z.r, '#60193c52');
  disk(g, 0, 0, z.r * t, '#85eef681');
  g.lineWidth = 2;
  g.strokeStyle = '#b12146';
  g.beginPath();
  g.arc(0, 0, z.r, 0, TAU);
  g.stroke();
  g.lineWidth = 3;
  g.strokeStyle = '#edffff';
  g.beginPath();
  g.arc(0, 0, z.r - 3, -Math.PI / 2, TAU * t - Math.PI / 2);
  g.stroke();
  for (let i = 0; i < 6; i++) {
    g.rotate(TAU / 6);
    rect(g, -1, -z.r, 3, 7, '#9c183b');
    rect(g, 0, -z.r + 1, 1, 4, '#fffbe4');
  }
  stamp(g, 'gem', 2, 0, -(1 - t) * 13, 18 + t * 7);
  g.restore();
}
// A arte tem um pixel a cada unitScale unidades. Desenha as curvas e os
// projéteis nessa grade, depois amplia sem interpolar, como os parceiros.
// A câmera já se move em múltiplos de unitScale, inclusive no treino.
let moveSurface;
function movePass(g, left, top, paint, choice = mobilePrefs.opacity) {
  const unit = unitScale * (rush.active ? rush.camera().zoom : 1);
  const width = Math.ceil(g.canvas.width / unit);
  const height = Math.ceil(g.canvas.height / unit);
  if (!moveSurface || moveSurface.width !== width || moveSurface.height !== height) {
    moveSurface = cv(width, height);
  }
  const layer = moveSurface.getContext('2d');
  layer.save();
  layer.clearRect(0, 0, width, height);
  layer.imageSmoothingEnabled = false;
  layer.scale(1 / unitScale, 1 / unitScale);
  layer.translate(-left, -top);
  paint(layer);
  layer.restore();
  g.save();
  g.imageSmoothingEnabled = false;
  g.globalAlpha *= choice === 1 ? 0.7 : choice === 2 ? 0.4 : 1;
  g.drawImage(moveSurface, left, top, width * unitScale, height * unitScale);
  g.restore();
}
const aboveTargets = [];
function foregroundMoves(g) {
  paintEarlyMoves(g, aboveTargets);
  fusionFx.paint(g, true);
  if (!transit) paintOrbit(g);
  if (mobilePrefs.opacity) {
    for (const shot of shots) if (!shot.bad) paintBullet(g, shot);
    for (const impact of rings) if (impact.shot) shotFx.paint(g, impact);
  } else {
    for (const shot of shots) paintBullet(g, shot);
    paintFX(g);
  }
}
// A preferência de transparência afeta apenas os golpes do jogador.
function enemyAndContactFx(g) {
  for (const shot of shots) if (shot.bad) paintBullet(g, shot);
  paintFX(g, false);
}
function groundMoves(g) {
  if (p.patches)
    for (const z of p.patches) {
      g.globalAlpha = clamp((z.until - clock) * 1.5, 0, 0.7);
      const c = z.key === 'mud' ? mudPalette : tones[z.k],
        w = 9 * unitScale;
      rect(g, z.x - w, z.y - 5, w * 2, 10, c[0]);
      rect(g, z.x - w + 4, z.y - 8, w * 2 - 8, 16, c[1]);
      for (let i = 0; i < 3; i++)
        rect(g, z.x - 11 + i * 9, z.y - 4 - ((i * 3 + clock * 12) % 10), 4, 4, c[3]);
    }
  g.globalAlpha = 1;
  for (let z of zones) {
    g.globalAlpha = clamp(z.life * 2, 0, 1);
    glow(g, z.x, z.y, 19, z.k);
    stamp(g, ['leaf', 'flame', 'drop'][z.k], z.k, z.x, z.y, 18 + Math.sin(clock * 22 + z.x) * 3);
  }
  g.globalAlpha = 1;
  paintDash(g);
  paintExtras(g);
  paintFire(g);
  aboveTargets.length = 0;
  paintEarlyMoves(g, p.moveFields, aboveTargets);
  paintMachineFx(g);
  paintActions(g);
  // A carapaça fica atrás do parceiro e da barra de vida em todas as opacidades.
  partnerFx.thorns(g);
  paintSpecialMoves(g);
  fusionFx.paint(g, false);
}
function playfield(g) {
  let shakeX = shake * Math.sin(clock * 130),
    l = unitScale * Math.round((p.x - W / 2 + shakeX) / unitScale),
    u = unitScale * Math.round((p.y - H / 2 + shake * Math.cos(clock * 95)) / unitScale),
    m = biome;
  g.save();
  if (p.training) {
    l = -160;
    u = -96;
  }
  if (rush.active) {
    const view = rush.camera();
    l = view.left;
    u = view.top;
    g.scale(view.zoom, view.zoom);
  }
  g.translate(-l, -u);
  if (p.training) paintTraining(g);
  if (rifts.active) rifts.floor(g, l, u);
  let scenery = p.training || rifts.active ? [] : terrain(g, l, u, W, H, m);
  // Paint ground details first. Sort canopies against feet, keeping threats visible.
  let trees = [];
  for (let o of scenery) {
    if (o.type === 'stone') decor(g, o, o.m);
    else trees.push(o);
  }
  if (!p.training && !rifts.active) {
    paintCabins(g, trees);
    beaconBase(g, trees);
  }
  const leftBound = l;
  for (let l of loot) {
    if (l.x < -24 + leftBound || l.y < u - 24 || l.x > leftBound + W + 24 || l.y > u + H + 24) continue;
    if (l.kind === 0) {
      paintXp(g, l);
      continue;
    }
    let y = l.y + Math.sin(clock * 5 + l.x) * 1.6;
    if (l.value > 1) glow(g, l.x, y, 20, 2, 0.85);
    oval(g, l.x, l.y + 5, 6, 2, '#1a2b454a');
    stamp(g, l.kind === 1 ? 'heart' : 'star', l.kind === 1 ? 4 : 6, l.x, y, 18);
  }
  if (!p.training && !rifts.active) {
    paintField(g);
    rifts.paint(g);
    duels.paint(g);
    expeditions.draw(g);
    paintEvents(g);
    paintVenom(g);
  }
  for (const e of en) if (e.beam) paintMagnetBeam(g, e);
  for (const z of traps) {
    if (!z.fromBoss) continue;
    if (z.landed) {
      const fade = Math.max(0, 1 + z.life / z.window);
      g.save();
      g.globalAlpha = fade;
      disk(g, z.x, z.y, z.r, z.frost ? '#9ceeffc0' : '#ffb24ca8');
      g.strokeStyle = '#fffbe5';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(z.x, z.y, z.r, 0, TAU);
      g.stroke();
      g.restore();
      continue;
    }
    if (z.frost) {
      frostWarning(g, z);
      continue;
    }
    let a = 1 - z.life / z.len;
    disk(g, z.x, z.y, z.r, '#e51d353d');
    disk(g, z.x, z.y, z.r * a, '#ee27453d');
    g.lineWidth = 1.5;
    g.strokeStyle = '#d8334b';
    g.beginPath();
    g.arc(z.x, z.y, z.r, 0, TAU);
    g.stroke();
    if (z.k !== 4) {
      stamp(
        g,
        ['leaf', 'flame', 'star', 'orb', 'orb', 'orb', 'star'][z.k],
        z.k,
        z.x,
        z.y,
        17 + 5 * a,
        clock * 0.85,
      );
    } else label(g, '!', z.x, z.y, '#ffdde4', 25);
  }
  movePass(g, l, u, groundMoves);
  for (const e of en) if (e.legend) paintLegendZones(g, e);
  const party = transit ? [] : p.buddy ? [p, p.buddy] : [p];
  let actors = [...en, ...party, ...trees].sort(
    (a, b) => a.y + (a.r || 0) - (b.y + (b.r || 0)),
  );
  for (let e of actors) {
    if (e.type === 'beacon') {
      paintBeacon(g, e.site);
      continue;
    }
    if (e.type === 'stonework') {
      siteArt.front(g, e);
      continue;
    }
    if (e.type === 'parapet') {
      mazeArt.wall(g, e);
      continue;
    }
    if (e.type === 'cabin') {
      paintCabin(g, e.site);
      continue;
    }
    if (e.type) {
      let overlaps = (o) => o.y < e.y && e.y - o.y < 85 * e.s + 14 && Math.abs(e.x - o.x) < 32 * e.s + 9;
      let opacity = overlaps(p)
        ? 0.31
        : en.some(overlaps)
          ? 0.55
          : traps.some((z) => z.fromBoss && overlaps(z))
            ? 0.45
            : 1;
      if (boss?.legend?.zones.some((z) => z.kind === 'blast' && z.spots.some(overlaps))) opacity = 0.31;
      decor(g, e, e.m, opacity);
      continue;
    }
    if (e === p.buddy) {
      oval(g, e.x, e.y, 13, 4, '#17234066');
      draw(g, e.id, e.x, e.y, 31, e);
      stamp(g, e.shiny ? 'star' : 'heart', e.shiny ? 6 : 4, e.x, e.y - 36, 10);
      continue;
    }
    const me = e === p,
      k = fieldScale(e),
      shownId = me ? (p.shadow && !battleForms.active()?.effect ? 10150 : battleForms.sprite(e.id)) : e.questLook || e.id,
      [bw, bh] = fieldBody(shownId);
    const h = bh * k,
      w = bw * k,
      s = Math.max(w, h),
      center = e.y - h / 2;
    if (!rush.active && (e.x < l - w || e.y < u - h || e.x > l + W + w || e.y > u + H + h)) continue;
    oval(g, e.x, e.y + 2, w * 0.41, Math.min(12, w * 0.145), '#20234947');
    if (me) oval(g, e.x, e.y, w * 0.75, 10, '#ffffff33');
    if (e.elite || e.shiny) {
      glow(g, e.x, center, 34, 4, 0.65);
      if (!me) {
        rect(g, e.x - 15, e.y - h - 11, 30, 5, '#232342');
        rect(g, e.x - 14, e.y - h - 10, (28 * e.hp) / e.max, 3, '#ff5252');
      }
    }
    if (e.chill > clock) glow(g, e.x, center, 24, 2, 0.83);
    if (e.big) glow(g, e.x, center - (e.lift || 0), 51, e.brace ? 2 : 4);
    if (e.flash > 0.055 || (me && p.inv > 0.01 && p.inv < 0.8 && Math.sin(clock * 37) < 0))
      g.globalAlpha = 0.55;
    if (e.legend?.opens > clock) g.globalAlpha = 0.58;
    if (!me || !(p.flight?.dig || p.talent?.under)) {
      const lift = Math.max(e.lift || 0, e.flyLift || 0, me ? p.talent?.lift || 0 : 0);
      draw(g, shownId, e.x, e.y - lift, s, e);
    }
    g.globalAlpha = 1;
    if (e.ward > 0 && e.wardUntil > clock) paintWard(g, e, center, w, h);
    if (me) {
      if (p.talent) familyKits.event('paint', g);
      battleForms.paint(g, h, w);
      if (p.species) speciesTraits.meter(g);
      if (p.lineTrait) lineTraits.paint(g);
      const y = e.y + 9;

      rect(g, e.x - 19, y, 38, 6, '#172234');
      const hp = clamp(e.hp / e.max, 0, 1);
      rect(g, e.x - 18, y + 1, 36 * hp, 4, hp > 0.5 ? '#61df69' : hp > 0.25 ? '#ffcb40' : '#ff4b4b');
    }
    if (e.shiny) {
      for (let j = 0; j < 4; j++) {
        const a = clock * 2.4 + (j * TAU) / 4;
        stamp(
          g,
          'star',
          6,
          e.x + Math.cos(a) * s * 0.68,
          center + Math.sin(a) * s * 0.57,
          10 + 4 * Math.sin(2 * a),
        );
      }
    }
    if (e.bud) stamp(g, 'seed', 0, e.x - s * 0.32, e.y - s * 0.42, 14);
    if (me && (p.guardUntil > clock || p.obstructUntil > clock)) stamp(g, 'ring', 2, e.x, e.y, s * 1.55, clock * 9);
    if (!me) ailmentIcon(g, e, s, h);
    if (e.alpha) alphaBar(g, e, e.y - h - 10);
    else if (e.mythical || e.hunt) guestBar(g, e, e.y - h - 10);
    else if (e.big) stamp(g, 'star', 6, e.x, e.y - h - 8 - (e.lift || 0), 18);
  }
  if (transit) paintBurrow(g);
  if (aboveTargets.length || p.fusion || p.moves.orbit || shots.length || rings.length || sparks.length)
    movePass(g, l, u, foregroundMoves);
  if (mobilePrefs.opacity && (sparks.length || rings.some(o => !o.shot) || shots.some(b => b.bad)))
    movePass(g, l, u, enemyAndContactFx, 0);
  paintDamageNumbers(g);
  g.restore();
  if (p.training) return;
  const density = m.id === 0 ? 84 : 24;
  if (!rifts.active) {
    weather(g, W, H, m, clock, lightEffects() ? density / 4 : density, p.x, p.y);
    paintClimate(g);
  }
  hud(g);
}
function preview(c, id, s, t, card = false) {
  let g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  draw(
    g,
    id,
    c.width / 2,
    c.height * 0.52,
    s,
    id === partners.dex(starter) ? { moving: true, walk: wall } : null,
    t,
    card,
  );
}
function lobby() {
  if (villagePending) {
    menuBiome = nextMenuBiome(menuBiome);
    villagePending = false;
    skyCache = null;
  }
  if (!skyCache) skyCache = village(W, H, menuBiome);
  paintVillage(ctx, skyCache, wall);
  weather(ctx, W, H, menuBiome, wall, menuBiome.id === 0 ? 128 : 54);
  if (mode === 'menu')
    ui.querySelectorAll('.card canvas').forEach((c, i) => preview(c, ids[i], 70, i * 0.19, true));

  if (mode === 'camp' && $('#roomScene')) room.paint();
  if (mode === 'camp')
    for (const c of ui.querySelectorAll('[data-buddy]')) preview(c, +c.dataset.buddy, 42, 0.5, true);
  if (mode === 'guide')
    for (const c of ui.querySelectorAll('[data-dex]')) preview(c, +c.dataset.dex, 37, 0.5);
  if (mode === 'demo') showDemo();
}
let prev = 0,
  acc = 0,
  skyCacheStamp = 0;
function frame(now) {
  const measure = mode === 'play' && !mobilePrefs.effects;
  const start = measure ? performance.now() : 0, gap = now - prev;
  let dt = Math.min(0.085, gap / 1000);
  prev = now;
  wall += dt;
  if (playback) replayFrame(dt);
  else if (mode === 'play') {
    acc += dt;
    while (acc >= 1 / 90 && mode === 'play') {
      step(1 / 90);
      acc -= 1 / 90;
    }
  } else acc = 0;
  if (['menu', 'guide', 'import', 'credits', 'journal', 'demo', 'camp', 'mobile'].includes(mode)) {
    if (now - skyCacheStamp > 33) {
      lobby();
      skyCacheStamp = now;
    }
  } else if (mode === 'arena') {
    arena.frame(dt);
  } else if (mode === 'training') {
    if (!skyCache) lobby();
    trainFrame(dt);
  } else if (p) {
    playfield(ctx);
    if (mode === 'evo') showEvolution();
  }
  if (measure && mode === 'play') fxLoad.observe(performance.now() - start, gap);
  requestAnimationFrame(frame);
}
ids.forEach(preload);
[25, 613, 220, 363].forEach(preload);
onresize = resize;
window.visualViewport?.addEventListener('resize', resize);
setupPhoneDisplay();
resize();
menu();
restore();
requestAnimationFrame(frame);

function showEvolution() {
  const c = $('#evolving'),
    g = c.getContext('2d'),
    t = wall - evolutionTime;
  g.clearRect(0, 0, c.width, c.height);
  glow(g, 120, 66, 88, 6, 0.55);
  for (let j = 0; j < 14; j++) {
    let a = t * 1.72 + j * 2.4,
      r = 45 + 21 * Math.sin(j * 0.83 + t * 4) + Math.min(13, t * 6);
    stamp(
      g,
      'star',
      6,
      120 + Math.cos(a) * r * 1.4,
      64 + Math.sin(a) * r * 0.8,
      9 + Math.sin(j * 20 + t * 7) * 4,
    );
  }
  draw(g, partners.dex(starter, p.form - (t < 0.61 ? 1 : 0)), 120, 65, t < 0.61 ? 70 : 96, { moving: true, walk: wall });
  if (t < 1) glow(g, 120, 65, 112, 6, Math.max(0, 1 - Math.abs(t - 0.61) * 2.66));
}
