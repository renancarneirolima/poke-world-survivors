// Uma casa por região. O telhado sai quando o parceiro atravessa a soleira.
let visit = null;
function insideCabin(h) {
  return Math.abs(p.x - h.x) < 59 && p.y > h.y - 101 && p.y < h.y + 10;
}
function visitCabin(dt) {
  const h = fieldPoints.find((o) => o.kind === -1 && insideCabin(o) && !spent.has(o.key));
  if (!h || p.dash || Math.hypot(p.x - h.x, p.y - h.y + 37) > 38) {
    visit = null;
    return;
  }
  if (visit?.key !== h.key) visit = { key: h.key, t: 0 };
  visit.t += dt;
  if (visit.t < 0.5) return;
  visit = null;
  spent.add(h.key);
  p.inv = Math.max(1.6, p.inv || 0);
  if (h.clinic) {
    heal(p.max);
    p.ult = 0;
    say('Enfermaria · PV e especial restaurados');
  } else {
    heal(20);
    grantPrize('Baú · Escolha uma carta');
    say('Baú aberto · Carta e cura');
  }
  burst(h.x, h.y - 45, h.clinic ? 4 : 6, 42, 20);
}
const roofs = new Map();
function roofImage(snow) {
  if (!roofs.has(snow)) {
    const c = cv(156, 130),
      g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    drawCottage(g, 78, 112, 1.58, [], [], snow);
    for (let x of [48, 108]) glow(g, x, 87, 26, 1, 0.56);
    roofs.set(snow, c);
  }
  return roofs.get(snow);
}
function paintCabins(g, actors) {
  for (let h of fieldPoints) {
    if (h.kind !== -1 || Math.abs(h.x - p.x) > W / 2 + 94 || Math.abs(h.y - p.y) > H / 2 + 160) continue;
    if (insideCabin(h)) paintCabin(g, h);
    else actors.push({ type: 'cabin', x: h.x, y: h.y, site: h });
  }
}
function paintCabin(g, h) {
  let used = spent.has(h.key),
    m = biomeAt(h.x, h.y);
  g.save();
  g.translate(h.x, h.y);
  const box = (...args) => rect(g, ...args);
  pixoval(g, 0, 2, 80, 14, '#1620443a');
  for (let j = 0; j < 5; j++) {
    let x = -14 + (j % 2) * 7;
    box(x - 2, 9 + j * 9, 26, 7, m.p[0]);
    box(x, 9 + j * 9, 21, 5, m.p[1]);
  }
  for (let sign of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      let x = sign * 44 + j * 9 - 10;
      box(x - 5, 6, 11, 6, m.b[0]);
      box(x - 5, 4, 10, 5, m.b[2]);
      box(x - 3, 3, 5, 4, j === 1 ? '#ffd450' : '#ff7891');
    }
  }
  let near = dist(p, h) < 135,
    inside = insideCabin(h);
  if (!inside) {
    const behind = (o) => Math.abs(o.x - h.x) < 71 && o.y < h.y && o.y > h.y - 121;
    g.globalAlpha = behind(p) ? 0.29 : traps.some(behind) ? 0.38 : en.some(behind) ? 0.54 : 1;
    g.drawImage(roofImage(m.id === 0 || m.id === 5), -78, -112);
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const t = (clock * 0.47 + i / 3) % 1;
      oval(
        g,
        38 + Math.sin(t * 7) * 5,
        -110 - t * 28,
        4 + t * 4,
        3 + t * 4,
        'rgba(240,245,255,' + (0.58 - t * 0.55) + ')',
      );
    }

    if (!used) {
      let y = -111 + Math.sin(clock * 4) * 2;
      disk(g, 0, y, 12, '#212446');
      disk(g, 0, y, 10, h.clinic ? '#ff5161' : '#f7af33');
      if (h.clinic) {
        box(-6, y - 2, 12, 4, 'white');
        box(-2, y - 6, 4, 12, 'white');
      } else stamp(g, 'star', 6, 0, y, 17);
      if (near) label(g, h.clinic ? 'Enfermaria' : 'Casa do baú', 0, -131, '#fff3ba', 16, 2);
    }
  } else {
    box(-58, -100, 116, 104, '#321e38');
    box(-54, -96, 108, 96, '#643942');
    for (let y = -74; y < 0; y += 8) {
      box(-52, y, 104, 7, '#bc7554');
      box(-52, y, 104, 2, '#d9925f');
      box(y % 16 ? -18 : 17, y, 2, 7, '#894649');
    }
    for (let x of [-49, 25]) {
      box(x, -93, 24, 20, '#3d2040');
      box(x + 3, -90, 18, 14, '#ffb963');
      box(x + 11, -90, 2, 14, '#a44738');
      box(x + 3, -84, 18, 2, '#a44738');
      glow(g, x + 12, -84, 21, 6, 0.48);
      box(x, -65, 23, 34, '#592939');
      box(x + 2, -62, 19, 27, h.clinic ? '#faf4db' : '#708c97');
      box(x + 3, -61, 17, 8, '#fcdfb6');
      box(x + 3, -50, 17, 14, h.clinic ? '#e35552' : '#3a788d');
    }
    box(-22, -60, 44, 62, '#813145');
    box(-20, -58, 40, 57, '#f2b955');
    box(-18, -56, 36, 53, '#cb4c48');
    box(-13, -2, 26, 10, '#bd996f');
    let y = -51;
    if (!used) glow(g, 0, y, 24, 6, 0.75);
    box(-12, y - 8, 24, 18, '#351c39');
    box(-10, y - 6, 20, 14, h.clinic ? '#fff0d6' : '#bb5226');
    for (let x of [-8, 6]) box(x, y - 6, 2, 14, '#ffc738');
    box(-11, y - 2, 22, 3, used ? '#271735' : '#f28c22');
    if (used) box(-10, y - 7, 20, 8, '#271c35');
    else if (h.clinic) {
      box(-5, y - 2, 10, 4, '#fd384a');
      box(-2, y - 5, 4, 10, '#fd384a');
    } else box(-2, y - 2, 5, 6, '#fff682');
    label(g, used ? 'Visitada' : h.clinic ? 'Restaurar PV' : 'Abrir baú', 0, -111, '#fff2b5', 16, 2);
    if (!used) {
      box(-24, -102, 48, 6, '#23213a');
      box(-23, -101, (visit?.t || 0) * 92, 4, '#fbde59');
    }
  }
  g.restore();
}
