// A mecânica da espécie vale desde a eclosão, mesmo antes da escolha de habilidade.
// Os bônus ficam separados dos itens para que trocar de forma não altere a build.
const speciesTraits = (() => {
  const forms = {
    wishiwashi: 20746, mimikyu: 20778, finizen: 20964, eiscue: 20875,
    minior: 20774, morpeko: 20877, ditto: 0,
  };
  const bonuses = {
    wishiwashi: [{}, { might: 0.9, area: 0.25 }],
    finizen: [{}, { might: 0.35, speed: 8 }],
    eiscue: [{ armor: 2 }, { speed: 14, cooldown: -0.1 }],
    minior: [{ armor: 2, speed: -6, guard: 0.85 }, { armor: -1, speed: 14, might: 0.3, cooldown: -0.12 }],
    morpeko: [{ speed: 8 }, { speed: -5, might: 0.2 }],
  };
  const borrowed = {
    boss: { might: 0.22, guard: 0.9 }, elite: { max: 30, armor: 2 },
    fast: { speed: 9, cooldown: -0.05 }, plain: { might: 0.1, area: 0.06 },
  };
  const base = {};
  function start() {
    const key = partners.refKey();
    if (!Object.hasOwn(forms, key)) return;
    p.species = { key, changed: false, stats: bonuses[key]?.[0] || base, sprite: 0,
      left: key === 'morpeko' ? 6 : 0, count: 0, rest: 0, tag: null };
    if (forms[key] && typeof preload === 'function') preload(forms[key]);
  }
  const is = (key) => p?.species?.key === key;
  const active = (key) => is(key) && p.species.changed;
  function sprite(id) {
    const other = p?.species?.sprite;
    if (other && id === p.id && (typeof library === 'undefined' || library[other])) return other;
    return id;
  }
  // Reaplica só a diferença de PV. Copiar a mesma elite não pode curar repetidamente.
  function syncBody() {
    const s = p.species;
    if (s.key === 'wishiwashi') {
      p.r = s.changed ? Math.min(bodyRadius(forms.wishiwashi, true), 16 * unitScale) : bodyRadius(p.id, true);
    }
    if (s.key === 'ditto') {
      const extra = s.stats.max || 0;
      const diff = extra - (p.copiedHp || 0);
      p.max += diff;
      if (p.hp > 0) p.hp = Math.min(p.max, p.hp + Math.max(0, diff));
      p.copiedHp = extra;
    }
  }
  function restore(fighter) {
    // O tempo da sala conta para as mudanças de forma mesmo ao voltar ao mapa.
    p.species = fighter.species;
    syncBody();
  }
  function change(on, color, duration = 0) {
    const s = p.species;
    s.left = duration;
    s.changed = on;
    s.sprite = on ? forms[s.key] : 0;
    s.stats = bonuses[s.key]?.[+on] || base;
    syncBody();
    burst(p.x, p.y - 10, color, on ? 52 : 30, on ? 21 : 12);
  }
  function copy(e) {
    const s = p.species;
    const role = e.big || e.legend || e.alpha ? 'boss' : e.elite ? 'elite' :
      e.s >= 62 * unitScale ? 'fast' : 'plain';
    if (s.sprite !== e.id) burst(p.x, p.y - 10, 3, 38, 14);
    s.changed = true;
    s.sprite = e.id;
    s.left = 14;
    s.tag = e.types?.[0] ?? 10;
    s.stats = borrowed[role];
    syncBody();
  }
  function typeBonus(tag) {
    return tag != null && active('ditto') && p.species.tag === tag ? 0.35 : 0;
  }
  function ko() {
    const s = p.species;
    if (s.key === 'wishiwashi' && !s.changed && !s.rest && ++s.count >= 40) {
      s.count = 0;
      change(true, 2, 9);
    }
  }
  function rescue() {
    if (!is('finizen') || p.form < 1 || p.species.changed) return false;
    p.hp = p.max * 0.6;
    p.inv = Math.max(p.inv, 2.5);
    change(true, 2);
    sfx('select');
    return true;
  }
  // As ondas e os estilhaços usam as mesmas colisões e barreiras que os golpes.
  function fracture(ice) {
    const tag = ice ? 9 : 17, k = paintType[tag];
    const origin = { x: p.x, y: p.y - 8 * unitScale };
    const power = 1 + 0.04 * (p.lv - 1);
    function emit(dir, speed, radius, strength, push) {
      shoot(origin, dir, k, power * strength, speed * unitScale, radius * unitScale, speed ? 2 : Infinity);
      const b = shots.at(-1);
      b.element = tag;
      b.x = origin.x;
      b.y = origin.y;
      b.moveKey = ice ? 'dex_headbutt' : 'dex_powerGem';
      b.impact = (e) => {
        damage(e, b.d, k, false, false, tag);
        knockBack(e, speed ? dir : angle(origin, e), push);
        if (ice) freezeFoe(e, 1.2);
      };
      return b;
    }
    const ring = emit(0, 0, ice ? 8 : 6, 16, ice ? 120 : 140);
    ring.len = ice ? 0.16 : 0.22;
    ring.growth = ((ice ? 46 : 58) * unitScale * areaScale() - ring.r) / ring.len;
    ring.drawMachine = drawFracture;
    if (ice) {
      const turn = runRandom() * TAU;
      for (let j = 0; j < 8; j++) {
        const b = emit(turn + j * TAU / 8, 200, 5, 7, 30);
        b.len = 0.7;
        b.drawMachine = drawShard;
      }
    }
    shake = Math.max(shake, 4);
    sfx(ice ? 'iceBeam' : 'explosion');
  }
  function drawShard(g, b) {
    stamp(g, 'iceLance', 2, b.x, b.y, 25, b.angle);
  }
  function drawFracture(g, b) {
    const stone = b.element === 17, t = b.age / b.len;
    for (let j = 0; j < 24; j++) {
      const angle = j * TAU / 24;
      const r = b.r * (j % 2 ? 0.8 : 1);
      const x = Math.round(b.x + Math.cos(angle) * r);
      const y = Math.round(b.y + Math.sin(angle) * r * 0.82 - Math.sin(t * Math.PI) * 13);
      rect(g, x - 4, y - 4, 9, 10, stone ? '#683f33' : '#448ab8');
      rect(g, x - 3, y - 5, 7, 7, stone ? '#dd9252' : '#80eaff');
      rect(g, x - 2, y - 4, 4, 3, stone ? '#ffe299' : '#efffff');
    }
  }
  function block() {
    const s = p.species;
    if (s.changed) return false;
    if (s.key === 'mimikyu') {
      p.inv = Math.max(p.inv, 0.8);
      change(true, 3, 24);
      sfx('hit');
    } else if (s.key === 'eiscue') {
      p.inv = Math.max(p.inv, 0.7);
      change(true, 2, 16);
      fracture(true);
    } else return false;
    return true;
  }
  function tick(dt) {
    const s = p.species;
    if (s.key === 'minior') {
      const core = p.hp < p.max * (s.changed ? 0.62 : 0.5);
      if (core !== s.changed && p.hp > 0) {
        change(core, 5);
        p.inv = Math.max(p.inv, 0.6);
        if (core) fracture(false);
      }
      return;
    }
    if (s.rest > 0) {
      s.rest = s.rest <= dt + 1e-8 ? 0 : s.rest - dt;
      return;
    }
    if (!s.left) return;
    s.left -= dt * (s.key === 'eiscue' && sky?.id === 'snow' ? 16 / 6 : 1);
    if (s.left > 1e-8) return;
    if (s.key === 'morpeko') {
      change(!s.changed, s.changed ? 6 : 3, 6 + s.left);
      return;
    }
    if (s.key === 'wishiwashi') s.rest = 16;
    s.tag = null;
    change(false, s.key === 'wishiwashi' || s.key === 'eiscue' ? 2 : 3);
  }
  function peck(c) {
    for (const side of [-1, 1]) {
      const dir = c.a + side * 0.3;
      const at = offsetAt(p, dir, 18 * unitScale);
      earlyField(c.key, 6, 'star', at, 10 * unitScale * c.size, 0.18, (e) => {
        if (!mazeBlocks(e)) c.hit(e, 0.62, false, p, false, { status: false });
      }, {
        delay: side === 1 ? 0.12 : 0,
        paint(g, z) {
          stamp(g, 'star', 6, z.x, z.y - 11, z.r * 1.65, dir);
          rect(g, z.x - 2, z.y - 14, 5, 5, '#fffad2');
        },
      });
    }
  }
  function schoolPulse(fire, amount, from) {
    const n = 8 + amount;
    for (let i = 0; i < n; i++) {
      const shot = fire(i * TAU / n, 1, 0, 1, 7 * unitScale, null, from);
      shot.pierce++;
      Object.assign(shot, from, { len: 1.1, drawMachine: drawWaterPulse });
    }
  }
  function meter(g) {
    const s = p.species;
    if (s.key !== 'wishiwashi') return;
    // Oito escamas sob a sombra, uma para cada cinco adversários vencidos.
    const fill = s.changed ? s.left / 9 : s.rest ? 1 - s.rest / 16 : s.count / 40;
    for (let i = 0; i < 8; i++) {
      const x = Math.round(p.x - 18 + i * 5);
      const y = Math.round(p.y + 18 + Math.sin(i * Math.PI / 7) * 3);
      rect(g, x - 1, y - 1, 5, 5, '#172234');
      rect(g, x, y, 3, 3, i >= 8 * fill ? '#47526d' : s.rest ? '#bcbdca' : s.changed ? '#fff281' : '#65eeff');
    }
  }
  function summary() {
    const s = p.species;
    if (!s) return '';
    const left = Math.ceil(s.left) + ' s';
    const rows = {
      wishiwashi: ['Cardume', s.changed ? '+90% de dano e +25% de área por mais ' + left :
        s.rest ? 'Recarrega em ' + Math.ceil(s.rest) + ' s.' : s.count + '/40 derrotados. Ative o cardume por 9 s para disparar Water Pulse em todas as direções.'],
      mimikyu: ['Disfarce', s.changed ? 'Retorna em ' + left : 'Bloqueia o próximo ataque. Recarga de 24 s.'],
      finizen: ['Zero a Herói', s.changed ? 'Herói ativo. +35% de dano e +8 de velocidade.' : 'Palafin escapa do primeiro nocaute e recupera 60% dos PV.'],
      eiscue: ['Face de Gelo', s.changed ? 'Sem gelo. Bica duas vezes, ganha velocidade e recupera o gelo mais rápido na neve.' : 'Bloqueia um golpe e espalha estilhaços congelantes.'],
      minior: ['Escudo Meteoro', s.changed ? 'Núcleo exposto. As gemas perfuram mais. A casca volta com 62% de PV.' : 'A casca protege e se quebra abaixo de 50% de PV.'],
      morpeko: ['Fome', (s.changed ? 'Faminto. +20% de dano.' : 'Saciado. +8 de velocidade.') + ' Muda em ' + left],
      ditto: ['Transform', s.changed ? '+35% de dano em golpes do tipo ' + tags[s.tag] + ' por mais ' + left : 'Copia a aparência e recebe bônus conforme o alvo mais forte por perto.'],
    };
    const [name, note] = rows[s.key];
    return '<div class="perk-summary"><span><b>' + name + '</b> ' + note + '</span></div>';
  }
  return { start, is, active, sprite, restore, tick, copy, typeBonus, block, rescue, ko, peck, schoolPulse, meter, summary };
})();
