// A Torre usa o combate do treino. Alvos, metas e desbloqueios ficam fora da campanha.
const dojo = (() => {
  const floors = [
    { name: 'Punho certeiro', moves: { dex_dynamicPunch: 3, mach: 3 }, goal: 'dano', target: 650, count: 1, time: 15 },
    { name: 'Tremor', moves: { dex_dynamicPunch: 3, quake: 3 }, goal: 'dano', target: 2500, count: 10, time: 15 },
    { name: 'Perseguição', moves: { mach: 4, dex_dynamicPunch: 2 }, goal: 'acertos', target: 60, count: 4, time: 18 },
    { name: 'Torre das Trevas', moves: { dex_wickedBlow: 3 }, goal: 'nocautes', target: 3, count: 3, time: 25, hp: 420, style: 'dark' },
    { name: 'Torre da Água', moves: { dex_wickedBlow: 3, mach: 4 }, goal: 'acertos', target: 90, count: 5, time: 18, style: 'water' },
  ];
  const storage = 'pws.dojo.v1';
  let cleared;
  function wins() {
    if (!cleared) {
      let entries;
      try { entries = JSON.parse(localStorage.getItem(storage)); } catch {}
      cleared = floors.map((_, i) => entries?.[i] === true);
      for (let i = 1; i < floors.length; i++) {
        if (!cleared[Math.min(i, 3) - 1]) cleared[i] = false;
      }
    }
    return cleared;
  }
  const hasStyle = name => floors.some((floor, i) => floor.style === name && wins()[i]);
  const unlocked = i => i === 0 || wins()[Math.min(i, 3) - 1];
  function advance(t) {
    if (playback || !p.training || !unlocked(t.i)) return;
    if (wins()[t.i]) {
      if (t.i === 2 && !camp.load().shiny[891]) {
        const shiny = Math.random() < legendShinyChance;
        t.hunt = shiny ? 'Kubfu shiny liberado!' : 'Kubfu · Tente o shiny de novo';
        if (shiny) camp.grantPartner(891, true);
        buttons(t);
      }
      return;
    }
    wins()[t.i] = true;
    if (t.i === 2) camp.grantPartner(891);
    if (t.def.style) camp.grantPartner(892);
    try { localStorage.setItem(storage, JSON.stringify(cleared)); } catch { t.sessionOnly = true; }
    buttons(t);
  }
  function buttons(t) {
    const title = t.def.style ? 'Kubfu' : 'Machop';
    const moves = Object.entries(t.def.moves).map(([key, level]) => {
      const a = info(key);
      return `<span>${icon(a.symbol, a.type)}${a.name} · ${level}</span>`;
    }).join('');
    const floorList = floors.map((def, i) =>
      `<button data-floor="${i}" aria-pressed="${i === t.i}" ${unlocked(i) ? '' : 'disabled'}>
        <span>${wins()[i] ? '✓' : i + 1}</span> ${def.name}${i===2 && wins()[2] && !camp.data.shiny[891] ? ' · ★' : ''}
        <small>${def.target} ${def.goal} · ${def.time} s</small></button>`
    ).join('');
    $('#labPlan').innerHTML = `<section id="dojoFloors">
      <div class="dojo-heading"><b>${title}</b> <span>${wins().filter(Boolean).length}/5</span></div>
      <div id="dojoMoves">${moves}</div>
      ${floorList}</section>`;
  }
  function open() {
    const pane = $('#labPlan');
    pane.onchange = null;
    pane.onclick = e => {
      const btn = e.target.closest('[data-floor]');
      if (btn && !btn.disabled) reset(+btn.dataset.floor);
    };
    $('#labShift').hidden = true;
    const canvas = $('#labArena');
    canvas.onpointerdown = e => {
      canvas.setPointerCapture(e.pointerId);
      point(e);
    };
    canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId)) point(e); };
    $('#labReset').onclick = start;
    reset(Math.max(0, wins().indexOf(false)));
  }
  function leave() {
    $('#labShift').hidden = false;
    $('#labReset').textContent = 'Reiniciar';
    $('#labReset').onclick = () => resetTraining();
    $('#labArena').onpointerdown = $('#labArena').onpointermove = null;
  }
  function reset(i) {
    const def = floors[i];
    if (!def || !unlocked(i) || playback) return;
    begin(780531 + i, true);
    resetProps();
    p.talent = p.lineTrait = p.species = p.legendKey = p.pathLegend = null;
    // A família em destaque no menu não entra no cálculo dos atributos da prova.
    const id = def.style ? 891 : 66;
    Object.assign(p, {
      id, moves: { ...def.moves }, types: [11], r: bodyRadius(id, true),
      power: 1, area: 0, duration: 0, extraShots: 0, cooldown: 0,
      pace: 0, projectileSpeed: 0, passive: null, shiny: false, inv: 0,
      x: -107, y: 4, angle: 0,
    });
    preload(id);
    const t = {
      i, def, ready: 180, steps: def.time * 90, hits: 0, progress: 0,
      started: false, done: false, won: false, aim: null,
    };
    lab = { trial: t, layout: 0, key: '', total: 0, status: 0, frames: 0, bank: 0, context: $('#labArena').getContext('2d') };
    lab.context.imageSmoothingEnabled = false;
    for (let j = 0; j < def.count; j++) {
      const e = spawnWild(false, 0, 1, 613, true);
      Object.assign(e, { hp: 1e6, max: 1e6, types: [], s: 0, angle: Math.PI, moving: false,
        practice: { index: j, damage: 0 } });
      place(e, t);
    }
    buttons(t);
    score(t);
    playfield(lab.context);
  }
  function start() {
    const t = lab.trial;
    if (t.started && !t.done) reset(t.i);
    if (t.done) {
      const next = wins().indexOf(false);
      reset(t.won && next !== -1 ? next : t.i);
      return;
    }
    lab.trial.started = true;
    score(lab.trial);
  }
  function keydown(e) {
    const key = e.key.toLowerCase();
    if (!['arrowup','arrowdown','arrowleft','arrowright','a','w','s','d'].includes(key)) return false;
    e.preventDefault();
    if (!lab.trial.started && !lab.trial.done) start();
    lab.trial.aim = null;
    keys[key] = true;
    return true;
  }
  function point(e) {
    const t = lab.trial;
    if (t.done) return;
    if (!t.started) start();
    const b = $('#labArena').getBoundingClientRect();
    t.aim = {
      x: clamp((e.clientX - b.left) / b.width * 420 - 160, -123, 223),
      y: clamp((e.clientY - b.top) / b.height * 174 - 96, -46, 52),
    };
  }
  function place(e, t) {
    const j = e.practice.index, phase = TAU * j / t.def.count;
    let x = 118, y = 3;
    if (t.i === 1) {
      x = 70 + j % 5 * 25;
      y = j < 5 ? -10 : 18;
    } else if (t.i === 2 || t.i === 4) {
      const a = phase + clock * 0.9;
      x = 72 + 79 * Math.cos(a);
      y = 4 + 44 * Math.sin(a);
    } else if (t.i === 3) {
      // Os alvos se aproximam e se dispersam em saltos, abrindo janelas de dano em área.
      const leap = Math.floor(clock / 1.6);
      const progress = Math.min(1, (clock - leap * 1.6) / 0.22);
      const offset = leap + progress;
      const a = phase + clock * 0.35;
      const squeeze = clamp((p.x + 64) / 110, 0, 1);
      const r = 51 - (6 + squeeze * 11) * (1 - Math.cos(offset * Math.PI / 2)) / 2;
      x = 64 + Math.cos(offset * Math.PI / 3) * 68 + r * Math.cos(a);
      y = 3 + r * Math.sin(a) * 0.9;
    }
    e.practice.x = e.x = x;
    e.practice.y = e.y = y;
    e.angle = angle(e, p);
  }
  function step(dt) {
    const t = lab.trial;
    const a = t.aim ? angle(p, t.aim) : heading();
    p.moving = a != null;
    if (p.moving) {
      const stride = Math.min(104 * dt, t.aim ? dist(p, t.aim) : Infinity);
      p.walk += dt;
      p.angle = a;
      const x = p.x, y = p.y;
      p.x = clamp(x + Math.cos(a) * stride, -123, 223);
      p.y = clamp(y + Math.sin(a) * stride, -46, 52);
      p.moving = Math.hypot(p.x - x, p.y - y) > 0.01;
      if (t.aim && dist(p, t.aim) < 1) t.aim = null;
    }
    for (const e of en) {
      const x = e.x, y = e.y;
      place(e, t);
      e.moving = Math.hypot(e.x - x, e.y - y) > 0.01;
      if (e.moving) e.walk = (e.walk || 0) + dt;
    }
  }
  function resolve() {
    const t = lab.trial, def = t.def;
    for (const e of en) {
      e.x = e.practice.x;
      e.y = e.practice.y;
      if (e.practice.damage >= def.hp) {
        e.hp = 0;
        burst(e.x, e.y, 6, 26, 12);
      }
    }
    if (def.hp) en = en.filter(e => e.hp > 0);
    t.progress = def.hp ? def.count - en.length : def.goal === 'acertos' ? t.hits : lab.total;
    t.won = t.progress >= def.target;
    t.done = t.won || lab.frames >= t.steps;
    if (t.won) advance(t);
  }
  function score(t) {
    const { def } = t;
    const left = (t.steps - lab.frames) / 90;
    $('#labTime').textContent = t.done ? (t.won ? 'Vitória!' : 'Tempo esgotado') :
      t.started && t.ready ? 'Prepare-se · ' + Math.ceil(t.ready / 90) : left.toFixed(1).replace('.', ',') + ' s';
    $('#labBar').style.width = Math.min(100, 100 * t.progress / def.target) + '%';
    $('#labTargets').textContent = def.name + ' · ' + t.progress + ' / ' + def.target + ' ' + def.goal;
    const reward = t.hunt || ['2º andar liberado', '3º andar liberado', 'Kubfu liberado', 'Urshifu · Trevas liberado', 'Urshifu · Água liberado'][t.i];
    $('#labTip').textContent = t.done ?
      (t.won ? reward + (t.sessionOnly ? ' · Só nesta sessão' : '') : 'Tente de novo') :
      'Ande com as setas, WASD ou toque no tatame';
    $('#labReset').textContent = t.done ? t.won && wins().includes(false) ? 'Próxima prova' : 'Tentar de novo' :
      t.started ? 'Reiniciar' : 'Iniciar prova';
  }
  function frame(dt) {
    const t = lab.trial;
    if (t.started && !t.done) {
      lab.bank += dt;
      while (lab.bank + 1e-9 >= 1/90 && !t.done) {
        lab.bank -= 1/90;
        if (t.ready) t.ready--;
        else trainingStep();
      }
      score(t);
    }
    playfield(lab.context);
  }
  function paint(g) {
    const { def, aim, done } = lab.trial;
    const palette = def.style === 'dark' ? ['#7c6386', '#957597', '#c49fce'] :
      def.style === 'water' ? ['#397c8d', '#589cab', '#a1ecdc'] : ['#af7547', '#d69d62', '#ffe59c'];
    rect(g, -160, -96, 420, 174, '#342435');
    for (let i = 0; i < 14; i++) {
      const x = -159 + i * 30;
      rect(g, x, -93, 28, 168, '#633d3b');
      rect(g, x + 1, -91, 4, 164, '#8f5143');
      rect(g, x + 7, -80, 16, 4, '#4d3139');
    }
    for (const x of [-150, 249]) {
      for (const y of [-59, 8]) {
        rect(g, x - 6, y - 6, 12, 20, '#352433');
        rect(g, x - 8, y - 3, 16, 13, '#e85c3e');
        rect(g, x - 5, y - 3, 10, 13, '#ffaf54');
        rect(g, x - 2, y - 3, 4, 13, '#ffe492');
      }
    }
    rect(g, -139, -70, 378, 138, '#372838');
    rect(g, -136, -67, 372, 132, palette[0]);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 6; col++) {
        const x = -134 + col * 62, y = -65 + row * 66;
        rect(g, x, y, 59, 63, palette[1]);
        for (let j = 1; j < 12; j++) rect(g, x, y + j * 5, 59, 1, '#33222d17');
      }
    }
    for (const x of [-126, 224]) {
      for (const y of [-57, 55]) {
        rect(g, x, y, 3, 3, palette[2]);
        rect(g, x < 0 ? x : x - 14, y, 17, 2, palette[2]);
        rect(g, x, y < 0 ? y : y - 14, 2, 17, palette[2]);
      }
    }
    if (aim && !done) {
      oval(g, aim.x, aim.y, 7, 4, palette[2]);
      oval(g, aim.x, aim.y, 4, 2, palette[0]);
    }
    if (def.hp) for (const e of en) {
      rect(g, e.x - 14, e.y + 7, 28, 5, '#28233b');
      rect(g, e.x - 13, e.y + 8, Math.round(26 * (1 - e.practice.damage / def.hp)), 3, '#88f0bc');
    }
  }
  return { open, leave, frame, step, resolve, paint, keydown, hasStyle };
})();
