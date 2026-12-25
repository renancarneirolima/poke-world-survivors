// Reproduz os passos da última partida nesta aba. Só grava mudanças nos comandos.
// O jogo continua sendo a fonte das regras. A fita não injeta PV, inimigos ou cartas.
let tape = null,
  playback = null,
  savedRun = null;
function startTape(practice) {
  if (playback || practice) {
    tape = null;
    return;
  }
  tape = {
    key: streams.key,
    starter,
    difficulty,
    width: W,
    height: H,
    steps: 0,
    commands: [],
    samples: [],
    next: 30,
    hpLost: 0,
    damage: 0,
    xp: 0,
    firstBoss: null,
  };
}
function recordAction(name, ...args) {
  if (!tape || playback || !progressAllowed()) return;
  tape.commands.push([tape.steps, name, args, mode]);
}
function captureStep(dt) {
  if (!tape || playback) return;
  const angle = heading(),
    strength = movementStrength();
  if (angle !== tape.angle || strength !== tape.strength || dt !== tape.dt || W !== tape.w || H !== tape.h) {
    tape.angle = angle;
    tape.strength = strength;
    tape.dt = dt;
    tape.w = W;
    tape.h = H;
    recordAction('direction', angle, dt, W, H, strength);
  }
  tape.steps++;
  if (clock >= tape.next) {
    tape.samples.push(runSnapshot(tape));
    tape.next += 30;
  }
}
function runSnapshot(data) {
  return {
    t: Math.round(clock * 100) / 100,
    hp: p.hp,
    kills,
    lv: p.lv,
    xp: p.xp,
    form: p.form,
    x: p.x,
    y: p.y,
    fieldXp: loot.reduce((n, c) => n + (c.kind === 0 ? c.value || 1 : 0), 0),
    collected: data.xp,
    damage: data.damage,
    lost: data.hpLost,
    firstBoss: data.firstBoss,
    defeated,
    moves: Object.entries(p.moves),
    items: held().map((k) => [k, p[k]]),
    evolved: Object.keys(p.evolved),
    passive: p.passive?.id ?? p.passive,
    fusion: p.fusion?.name,
  };
}
function finishTape(won) {
  if (!tape || playback) return;
  tape.result = runSnapshot(tape);
  tape.won = won;
  savedRun = tape;
}
function setReplayCamera(w, h) {
  if (W === w && H === h) return;
  W = world.width = w;
  H = world.height = h;
  ctx.imageSmoothingEnabled = false;
}
function startPlayback() {
  if (!savedRun || playback) return;
  const run = savedRun;
  starter = run.starter;
  difficulty = run.difficulty;
  playback = { run, step: 0, index: 0, angle: null, speed: 1, paused: false, dt: 1 / 90, bank: 0 };
  document.body.classList.add('watching');
  setReplayCamera(run.width, run.height);
  begin(run.key);
  const controls = document.createElement('div');
  controls.id = 'filmbar';
  controls.innerHTML =
    '<b>REPLAY</b><span id="filmTime"></span><button id="filmPlay" onclick="toggleFilm()">Pausar</button><button id="filmRate" onclick="speedFilm()">1×</button><button onclick="exitFilm()">Sair</button>';
  document.body.appendChild(controls);
  acc = 0;
}
function toggleFilm() {
  if (!playback) return;
  playback.paused = !playback.paused;
  $('#filmPlay').textContent = playback.paused ? 'Continuar' : 'Pausar';
}
function speedFilm() {
  playback.speed = playback.speed === 4 ? 1 : playback.speed * 2;
  $('#filmRate').textContent = playback.speed + '×';
}
function closeFilm() {
  playback = null;
  document.body.classList.remove('watching');
  $('#filmbar')?.remove();
  resize();
  acc = 0;
}
function exitFilm() {
  closeFilm();
  menu();
}
function filmCommand([, action, args, view]) {
  if (view === 'pause' && mode === 'play') hold();
  if (view === 'play' && mode === 'pause') resume();
  if (action === 'direction') {
    playback.angle = args[0];
    playback.dt = args[1];
    playback.strength = args[4] ?? 1;
    setReplayCamera(args[2], args[3]);
    return;
  }
  if (action === 'special') {
    // O toque no especial pode ocorrer entre dois passos de movimento.
    const previous = playback.angle;
    playback.angle = args[0];
    superMove();
    playback.angle = previous;
    return;
  }
  if (action === 'banish') {
    chosen = args[0];
    banishCard();
    return;
  }
  const actions = {
    take,
    backToCards,
    reroll,
    trade,
    cancelSwap,
    passBall,
    continueEndless,
    afterEvolution,
    choosePassive,
    openFusions,
    previewFusion,
    cancelFusion,
    closeFusions,
    confirmFusion,
  };
  if (actions[action]) actions[action](...args);
  else throw Error('Ação desconhecida no replay');
}
function replayFrame(dt) {
  const f = playback;
  if (f.paused) return;
  f.bank += dt * f.speed;
  const commands = f.run.commands;
  while (f.bank + 1e-9 >= f.dt) {
    while (f.index < commands.length && commands[f.index][0] === f.step) filmCommand(commands[f.index++]);
    // Consultar fusões durante a pausa não consome tempo de jogo.
    if (mode === 'pause') resume();
    if (f.step >= f.run.steps) break;
    if (mode !== 'play') {
      break;
    }
    if (f.bank + 1e-9 < f.dt) break;
    step(f.dt);
    f.bank -= f.dt;
    f.step++;
  }
  $('#filmTime').textContent = fmt(clock) + ' / ' + fmt(f.run.result.t);
  if (f.step >= f.run.steps || (mode !== 'play' && commands[f.index]?.[0] !== f.step)) {
    const result = f.run.result;
    const actual = runSnapshot({});
    const ok =
      f.step === f.run.steps &&
      [
        't',
        'hp',
        'kills',
        'lv',
        'x',
        'y',
        'xp',
        'moves',
        'items',
        'defeated',
        'form',
        'evolved',
        'passive',
        'fusion',
      ].every((k) => JSON.stringify(actual[k]) === JSON.stringify(result[k]));
    closeFilm();
    mode = 'filmEnd';
    panel(
      ok ? 'Fim do replay' : 'Replay interrompido',
      '<p>' +
        (ok ? 'A simulação repetiu o resultado da partida.' : 'A simulação divergiu da partida gravada.') +
        '</p><div class="next">' +
        fmt(clock) +
        ' · Nv. ' +
        p.lv +
        ' · ' +
        kills +
        ' derrotados</div><p><button class="go" onclick="startPlayback()">Assistir de novo</button> <button onclick="begin(savedRun.key)">Jogar esta semente</button></p><button onclick="menu()">Voltar</button>',
    );
  }
}
function filmKey(e) {
  if (e.repeat) return;
  if (e.key === 'Escape') exitFilm();
  if (e.key === ' ') {
    e.preventDefault();
    toggleFilm();
  }
  if (e.key.toLowerCase() === 'v') speedFilm();
}
