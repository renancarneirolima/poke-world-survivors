// Reproduz a última partida. Só grava mudanças nos comandos.
// O jogo continua sendo a fonte das regras. A fita não injeta PV, inimigos ou cartas.
let tape = null,
  playback = null,
  savedRun = null;
const replayKey = 'pws.lastReplay',
  replayVersion = 1;

function validRecording(run) {
  const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  const angle = (a) => a === null || (Number.isFinite(a) && Math.abs(a) <= Math.PI);
  const camera = (w, h) => int(w, 8192) && int(h, 8192) && w > 0 && h > 0 && w * h <= 16777216;
  if (
    run?.version !== replayVersion ||
    !int(run.key, 0xffffffff) ||
    !partners.valid(run.starter) ||
    !int(run.difficulty, modes.length - 1) ||
    !camera(run.width, run.height) ||
    !int(run.steps, 1e7) ||
    !Array.isArray(run.commands) ||
    !Array.isArray(run.samples) ||
    !Number.isFinite(run.result?.t) ||
    run.result.t < 0 ||
    !Array.isArray(run.result.moves) ||
    !Array.isArray(run.result.items) ||
    typeof run.won !== 'boolean'
  )
    return false;
  const setup = run.camp;
  if (
    !Array.isArray(setup?.ranks) ||
    !duels.valid(setup.duel) ||
    setup.ranks.length !== camp.upgrades.length ||
    !setup.ranks.every((n, i) => int(n, camp.upgrades[i][2])) ||
    !Array.isArray(setup.items) ||
    setup.items.length > 4 ||
    !setup.items.every((n) => int(n, camp.products.length - 1)) ||
    !int(setup.outbreak ?? 0, 9999) ||
    !int(setup.buddy, 99999) ||
    typeof setup.shiny !== 'boolean'
  )
    return false;
  const screens = {
    take: 'pick',
    backToCards: 'pick',
    reroll: 'pick',
    passBall: 'pick',
    banish: 'pick',
    skipChoice: 'pick',
    removeMove: 'pause',
    chooseLesson: 'pause',
    chooseCurse: 'curseOffer',
    trade: 'swap',
    cancelSwap: 'swap',
    continueEndless: 'win',
    afterEvolution: 'evo',
    choosePassive: 'passive',
    previewFusion: 'fusions',
    cancelFusion: 'fuseConfirm',
    closeFusions: 'fusions',
    confirmFusion: 'fuseConfirm',
    direction: 'play',
    special: 'play',
    formAction: 'play',
    lunge: 'play',
    toggleLunges: 'pause',
  };
  let last = 0;
  return run.commands.every((command) => {
    if (!Array.isArray(command) || command.length !== 4) return false;
    const [step, action, args, view] = command;
    if (!int(step, run.steps) || step < last || !Array.isArray(args) || typeof action !== 'string')
      return false;
    last = step;
    if (action === 'openFusions') return ['pause', 'play', 'pick'].includes(view) && !args.length;
    if (!Object.hasOwn(screens, action) || screens[action] !== view) return false;
    const [a, b, w, h, s] = args;
    switch (action) {
      case 'direction':
        return (
          args.length === 5 &&
          angle(a) &&
          Number.isFinite(b) &&
          b >= 1 / 240 &&
          b <= 0.1 &&
          camera(w, h) &&
          Number.isFinite(s) &&
          s >= 0 &&
          s <= 1
        );
      case 'formAction':
        return args.length === 1 && int(a, 2);
      case 'lunge':
      case 'special':
        return args.length === 1 && angle(a);
      case 'trade':
        return args.length === 2 && int(a, 5) && int(b, 5);
      case 'take':
      case 'banish':
      case 'choosePassive':
        return args.length === 1 && int(a, 5);
      case 'previewFusion':
        return args.length === 1 && int(a, 63);
      case 'chooseCurse':
        return args.length === 1 && int(a, 1);
      case 'chooseLesson':
        return args.length === 1 && typeof a === 'string' && Object.hasOwn(extraMoves,a) && !extraMoves[a].boss;
      case 'removeMove':
        return args.length === 1 && typeof a === 'string' &&
          (/^[a-z][a-z0-9]{0,48}$/i.test(a) || Object.hasOwn(extraMoves, a));
      default:
        return args.length === 0;
    }
  });
}
// O controle analógico pode registrar centenas de milhares de comandos. Fitas
// longas usam uma base separada para não ocupar o espaço do Diário e da loja.
function replayArchive(value) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('pws-replay', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('recordings');
    request.onerror = request.onblocked = () => reject();
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('recordings', value ? 'readwrite' : 'readonly');
      const store = tx.objectStore('recordings');
      const query = value ? store.put(value, 'last') : store.get('last');
      tx.oncomplete = () => resolve(query.result);
      tx.onabort = () => reject();
      db.close();
    };
  });
}
async function restoreReplay() {
  try {
    const raw = localStorage.getItem(replayKey);
    if (!raw) return;
    const run = JSON.parse(raw === 'archive' ? await replayArchive() : raw);
    if (!savedRun && validRecording(run)) {
      savedRun = run;
      // No armazenamento assíncrono a Base pode ter sido aberta enquanto o arquivo era lido.
      if (mode === 'camp' && campTab === 4) openCamp(campTab);
    }
  } catch {
    // Storage desativado ou partida de outra versão. O botão permanece oculto.
  }
}
// A lista completa de aulas só existe depois de carregar os módulos de golpes.
const replayReady = Promise.resolve().then(restoreReplay);
async function persistReplay(run) {
  try {
    const raw = JSON.stringify(run);
    if (raw.length <= 500000) {
      localStorage.setItem(replayKey, raw);
      return;
    }
    await replayArchive(raw);
    if (savedRun === run) localStorage.setItem(replayKey, 'archive');
  } catch {
    // A gravação atual continua acessível em memória mesmo sem espaço em disco.
  }
}
function startTape(practice) {
  if (playback || practice) {
    tape = null;
    return;
  }
  tape = {
    version: replayVersion,
    balanceRevision: 2,
    megaRevision: 1,
    megaDexRevision: 1,
    speciesRevision: 1,
    questRevision: 1,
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
  if (rifts.time >= tape.next) {
    tape.samples.push(runSnapshot(tape));
    tape.next += 30;
  }
}
function runSnapshot(data) {
  return {
    t: Math.round(rifts.time * 100) / 100,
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
    passive: p.passive?.id ?? p.passive ?? p.apex?.active?.suspended,
    fusion: p.fusion?.name,
  };
}
function finishTape(won) {
  if (!tape || playback || !progressAllowed()) return;
  tape.result = runSnapshot(tape);
  tape.won = won;
  // Ao continuar no modo sem fim, a fita segue crescendo. A cópia da vitória não.
  savedRun = { ...tape, commands: tape.commands.slice(), samples: tape.samples.slice() };
  persistReplay(savedRun);
}
function setReplayCamera(w, h) {
  if (W === w && H === h) return;
  W = world.width = w;
  H = world.height = h;
  ctx.imageSmoothingEnabled = false;
}
function startPlayback() {
  if (!savedRun || playback) return;
  daily.restore();
  const run = savedRun;
  const previous = { starter, difficulty };
  starter = run.starter;
  difficulty = run.difficulty;
  playback = { run, previous, step: 0, index: 0, angle: null, speed: 1, paused: false, dt: 1 / 90, bank: 0 };
  // A geração e as janelas de dano precisam coincidir com a partida gravada.
  if (!run.balanceRevision) {
    const original = difficultySettings[difficulty];
    playback.classicRules = {
      ...original,
      wild: run.wildRevision ? original.wild : 1,
      inv: [0.5, 0.4, 0.3, 0.25][difficulty],
    };
  }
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
  ({ starter, difficulty } = playback.previous);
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
  if (mode !== view) throw Error('Tela divergente no replay');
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
    skipChoice: () => skipChoice(),
    removeMove: (key) => removeMove(key),
    chooseLesson: (key) => chooseLesson(key),
    chooseCurse: curses.decide,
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
    formAction: battleForms.activate,
    lunge: uniqueSpecials.trigger,
    toggleLunges: uniqueSpecials.toggle,
    confirmFusion,
  };
  if (Object.hasOwn(actions, action)) actions[action](...args);
  else throw Error('Ação desconhecida no replay');
}
function replayFrame(dt) {
  const f = playback;
  if (f.paused) return;
  f.bank += dt * f.speed;
  const commands = f.run.commands;
  while (f.bank + 1e-9 >= f.dt || f.step === f.run.steps) {
    try {
      while (f.index < commands.length && commands[f.index][0] === f.step) filmCommand(commands[f.index++]);
    } catch {
      closeFilm();
      mode = 'filmEnd';
      panel(
        'Replay interrompido',
        '<p>As decisões gravadas não conferem com esta versão da partida.</p><button onclick="menu()">Voltar</button>',
      );
      return;
    }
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
  $('#filmTime').textContent = fmt(rifts.time) + ' / ' + fmt(f.run.result.t);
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
        ' derrotados</div><p><button class="go" onclick="startPlayback()">Assistir de novo</button></p><button onclick="menu()">Voltar</button>',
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
