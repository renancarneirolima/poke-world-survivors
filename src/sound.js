// Efeitos de Web Audio adaptados de src/engine/audio.ts e src/ui/castSfx.ts
// pedrobarretto/pokemon-survivors @ 947211d0ce8f67d16b85901a7805cd2635e6a878
// Copyright (c) 2026 Pedro Barretto, MIT. Licença em vendor/LICENSE-audio.txt.
const gameSound = (() => {
  const key = 'pws.effects.1';
  let graph,
    volume = 80,
    muted = false;
  const last = new Map();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Number.isInteger(saved?.volume) && saved.volume >= 0 && saved.volume <= 100) {
      volume = saved.volume;
      muted = saved.muted === true;
    }
  } catch {}
  function mix() {
    if (!graph) return;
    const { ctx, sfx } = graph;
    const level = muted || document.hidden ? 0 : 0.35 * (volume / 100) ** 2;
    sfx.gain.setTargetAtTime(level, ctx.currentTime, 0.005);
  }
  function unlock() {
    try {
      if (!graph || graph.ctx.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio || muted || !volume) return;
        const ctx = new Audio(),
          sfx = ctx.createGain();
        sfx.gain.value = 0;
        sfx.connect(ctx.destination);
        graph = { ctx, sfx };
        last.clear();
        mix();
      }
      if (graph.ctx.state !== 'running') graph.ctx.resume().catch(() => {});
    } catch {}
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    for (const type of ['pointerdown', 'keydown', 'touchend'])
      window.addEventListener(type, unlock, { capture: true, passive: true });
    document.addEventListener('visibilitychange', mix);
  }
  // O ruído usa uma sequência separada do sorteio da partida.
  let seed = 73503;
  function hiss() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const tone = (freq, endFreq, duration, wave, volume = 0.3, delay = 0) => {
    const out = graph;
    if (!out) return;
    const { ctx, sfx } = out;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain).connect(sfx);
    osc.start(t);
    osc.stop(t + duration);
  };

  const noise = (duration, volume = 0.2, delay = 0) => {
    const out = graph;
    if (!out) return;
    const { ctx, sfx } = out;
    const t = ctx.currentTime + delay;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (hiss() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buffer;
    gain.gain.value = volume;
    src.connect(gain).connect(sfx);
    src.start(t);
  };

  // Os seis sinais passam pelo relógio da partida para que parar ou derrotar
  // o Voltorb interrompa o aviso imediatamente.
  const SFX = {
    fuse: (index) => {
      const hz = 1100 + 90 * index;
      tone(hz, hz, 0.05, 'square', 0.07);
    },
    coin: () => {
      tone(988, 988, 0.05, 'square', 0.1);
      tone(1319, 1319, 0.14, 'square', 0.1, 0.05);
    },
    beamCharge: () => tone(220, 880, 0.75, 'triangle', 0.09),
    enemyPulse: () => tone(660, 990, 0.16, 'triangle', 0.06),
    spit: () => {
      noise(0.05, 0.05);
      tone(520, 240, 0.08, 'square', 0.05);
    },
    open: () => {
      tone(1400, 900, 0.03, 'square', 0.08);
      noise(0.06, 0.08, 0.03);
    },
    hit: () => tone(320, 90, 0.07, 'square', 0.08),
    superHit: () => tone(520, 120, 0.1, 'square', 0.12),
    kill: () => noise(0.08, 0.06),
    pickup: () => tone(880, 1320, 0.06, 'triangle', 0.12),
    hurt: () => {
      tone(200, 60, 0.18, 'sawtooth', 0.2);
      noise(0.12, 0.15);
    },
    denied: () => tone(160, 120, 0.16, 'square', 0.12),
    select: () => tone(660, 990, 0.08, 'square', 0.12),
    move: () => tone(440, 440, 0.04, 'square', 0.06),
    chat: () => tone(880, 1180, 0.06, 'triangle', 0.12),
    thunder: () => {
      noise(0.35, 0.18);
      tone(120, 40, 0.3, 'sawtooth', 0.12);
    },
    break: () => {
      noise(0.06, 0.12);
      tone(700, 220, 0.07, 'square', 0.06);
    },
    specialCharge: () => {
      tone(160, 880, 0.32, 'square', 0.1);
      tone(240, 1320, 0.32, 'triangle', 0.08, 0.04);
    },
    specialBlast: () => {
      noise(0.5, 0.26);
      tone(150, 32, 0.55, 'sawtooth', 0.22);
      tone(90, 30, 0.7, 'square', 0.14, 0.05);
    },
    spikes: () => {
      tone(1800, 500, 0.09, 'sawtooth', 0.06);
      noise(0.05, 0.08);
    },
    explosion: () => {
      noise(0.7, 0.35);
      tone(180, 30, 0.6, 'sawtooth', 0.22);
    },
    blast: () => {
      noise(0.4, 0.24);
      tone(160, 40, 0.35, 'sawtooth', 0.16);
    },
    beam: () => {
      noise(0.2, 0.08);
      tone(1200, 300, 0.28, 'sawtooth', 0.09);
    },
    whoosh: () => {
      noise(0.3, 0.07);
      tone(200, 620, 0.3, 'triangle', 0.05);
    },
    zip: () => [0, 0.07].forEach((d) => tone(900, 1800, 0.07, 'square', 0.05, d)),
    charge: () => {
      tone(90, 300, 0.22, 'sawtooth', 0.14);
      noise(0.2, 0.1);
    },
    solarBeam: () => {
      noise(0.45, 0.12);
      tone(1400, 380, 0.5, 'sawtooth', 0.08);
    },
    electroBall: () => tone(900, 1800, 0.1, 'square', 0.05),
    suckerPunch: () => tone(300, 140, 0.06, 'square', 0.07),
    rockSlide: () =>
      [0.34, 0.41, 0.48, 0.55].forEach((d, i) => {
        noise(0.07, 0.1, d);
        tone(150 - i * 12, 60, 0.08, 'square', 0.1, d);
      }),
    iceBeam: () => {
      tone(1800, 2600, 0.18, 'triangle', 0.06);
      tone(2400, 1200, 0.28, 'sine', 0.04, 0.05);
    },
    discharge: () => {
      noise(0.18, 0.1);
      tone(140, 900, 0.12, 'sawtooth', 0.05);
      tone(900, 300, 0.1, 'square', 0.04, 0.1);
    },
    heatWave: () => {
      noise(0.4, 0.08);
      tone(200, 320, 0.4, 'triangle', 0.06);
    },
    seedPop: () => [330, 494].forEach((f, i) => tone(f, f * 1.5, 0.06, 'triangle', 0.1, i * 0.07)),
    spin: () => {
      noise(0.3, 0.07);
      tone(220, 880, 0.3, 'triangle', 0.08);
    },
    eruption: () => {
      noise(0.45, 0.16);
      tone(110, 35, 0.45, 'sawtooth', 0.14);
    },
    kick: () =>
      [0, 0.15].forEach((d, i) => {
        noise(0.05, 0.1, d);
        tone(i ? 240 : 180, 60, 0.08, 'square', 0.1, d);
      }),
    splat: () => {
      noise(0.12, 0.12);
      tone(200, 70, 0.12, 'triangle', 0.12);
    },
    hammer: () => {
      noise(0.25, 0.22);
      tone(120, 30, 0.3, 'square', 0.18);
    },
    drill: () => tone(520, 980, 0.22, 'square', 0.05),
    whirl: () => {
      noise(0.5, 0.05);
      tone(300, 520, 0.5, 'triangle', 0.06);
    },
    flameRush: () => {
      noise(0.2, 0.1);
      tone(160, 640, 0.3, 'sawtooth', 0.08);
    },
    quills: () => [1600, 2000].forEach((f, i) => tone(f, f * 0.5, 0.06, 'sawtooth', 0.05, i * 0.04)),
    lariat: () =>
      [0, 0.18, 0.36].forEach((d) => {
        noise(0.1, 0.06, d);
        tone(300, 160, 0.12, 'sawtooth', 0.05, d);
      }),
    snipe: () => {
      tone(1800, 240, 0.09, 'square', 0.1);
      noise(0.05, 0.1);
    },
    splash: () => {
      noise(0.12, 0.08);
      tone(400, 900, 0.1, 'sine', 0.1);
    },
    crit: () => [1568, 2349].forEach((f, i) => tone(f, f, 0.06, 'square', 0.07, i * 0.04)),
    thud: () => {
      tone(120, 45, 0.26, 'triangle', 0.18);
      tone(600, 560, 0.12, 'square', 0.04, 0.02);
    },
    rumble: () => {
      tone(60, 90, 0.4, 'sawtooth', 0.08);
      noise(0.35, 0.07);
    },
    sludge: () => {
      noise(0.25, 0.1);
      tone(110, 70, 0.3, 'triangle', 0.16);
      tone(180, 90, 0.2, 'square', 0.05, 0.05);
    },
    uppercut: () => {
      noise(0.22, 0.24);
      tone(80, 420, 0.18, 'square', 0.16);
      tone(220, 60, 0.25, 'sawtooth', 0.1, 0.12);
    },
    swipe: () => {
      noise(0.3, 0.12);
      tone(120, 300, 0.15, 'sawtooth', 0.1);
      tone(300, 90, 0.2, 'sawtooth', 0.1, 0.15);
    },
    windCut: () => {
      noise(0.08, 0.06);
      tone(1800, 2600, 0.06, 'triangle', 0.05);
    },
    brawl: () =>
      [0, 0.07, 0.15, 0.21].forEach((d, i) => tone(i % 2 ? 300 : 500, 200, 0.05, 'square', 0.06, d)),
    roll: () => {
      tone(70, 110, 0.35, 'sawtooth', 0.09);
      noise(0.3, 0.05);
    },
    echo: () =>
      [880, 880, 880].forEach((f, i) => tone(f, f * 1.2, 0.07, 'triangle', 0.09 - i * 0.025, i * 0.09)),
    curse: () => {
      tone(392, 196, 0.5, 'sawtooth', 0.06);
      tone(370, 185, 0.5, 'triangle', 0.08, 0.05);
    },
    focusPunch: () => {
      noise(0.18, 0.22);
      tone(220, 50, 0.22, 'square', 0.18);
    },
    stealthRock: () => [0, 0.05, 0.1].forEach((d) => tone(240, 120, 0.06, 'square', 0.08, d)),
    uTurn: () => {
      tone(600, 1500, 0.12, 'square', 0.06);
      tone(1500, 600, 0.12, 'square', 0.06, 0.2);
    },
    dragonTail: () => {
      noise(0.16, 0.12);
      tone(160, 70, 0.18, 'sawtooth', 0.12);
    },
    sheerCold: () => {
      tone(2400, 1200, 0.3, 'triangle', 0.06);
      tone(3200, 1600, 0.25, 'sine', 0.05, 0.05);
    },
    brine: () => {
      tone(400, 700, 0.1, 'triangle', 0.05);
      noise(0.14, 0.1, 0.28);
    },
    psystrike: () => {
      tone(440, 1760, 0.22, 'sine', 0.07);
      tone(660, 1320, 0.22, 'triangle', 0.04, 0.3);
    },
  };
  function play(name, gap = 40, index = 0) {
    if (!graph || muted || !volume || document.hidden || !SFX[name]) return;
    const now = graph.ctx.currentTime * 1000;
    if (now - (last.get(name) ?? -Infinity) < gap) return;
    last.set(name, now);
    SFX[name](index);
  }
  function adjust(value) {
    if (value === undefined) {
      if (!volume) {
        volume = 80;
        muted = false;
      } else muted = !muted;
    } else {
      volume = Number(value);
      muted = false;
    }
    unlock();
    mix();
    try {
      localStorage.setItem(key, JSON.stringify({ volume, muted }));
    } catch {}
    const bar = document.querySelector('.sound-bar');
    bar.querySelector('button').textContent = label();
    bar.querySelector('button').setAttribute('aria-pressed', String(!!(muted || !volume)));
    bar.querySelector('input').value = volume;
    bar.querySelector('output').textContent = volume + '%';
    play('select', 100);
  }
  function label() {
    return muted || !volume ? 'Ativar som' : 'Silenciar';
  }
  function controls() {
    return (
      '<div class="sound-bar"><button onclick="gameSound.adjust()" aria-pressed="' +
      !!(muted || !volume) +
      '">' +
      label() +
      '</button><label>Efeitos <input type="range" aria-label="Volume dos efeitos" min="0" max="100" value="' +
      volume +
      '" oninput="gameSound.adjust(this.value)"></label><output>' +
      volume +
      '%</output></div>'
    );
  }
  return { play, adjust, controls };
})();
const sfx = gameSound.play;
const castCues = {
  leech: ['seedPop', 120],
  spin: ['spin', 200],
  eruption: ['eruption', 250],
  kick: ['kick', 200],
  mud: ['splat', 150],
  hammer: ['hammer', 200],
  drill: ['drill', 150],
  tornado: ['whirl', 300],
  charge: ['flameRush', 250],
  needles: ['quills', 250],
  lariat: ['lariat', 400],
  sniper: ['snipe', 120],
  step: ['splash', 200],
  blade: ['crit', 200],
  rock: ['rockSlide', 300],
  brine: ['brine', 200],
  cold: ['sheerCold', 300],
  tail: ['dragonTail', 200],
  electro: ['electroBall', 120],
  sucker: ['suckerPunch', 120],
  turn: ['uTurn', 200],
  focus: ['focusPunch', 200],
  self: ['explosion', 400],
  stones: ['stealthRock', 200],
  solar: ['solarBeam', 600],
  quick: ['whoosh', 150],
  shuriken: ['zip', 120],
  gyro: ['roll', 250],
  quake: ['rumble', 400],
  sludge: ['sludge', 250],
  echoed: ['echo', 200],
  gust: ['windCut', 150],
  hex: ['curse', 250],
  vine: ['swipe', 200],
  mach: ['uppercut', 200],
  pins: ['spikes', 150],
  cannon: ['beam', 250],
  psyshock: ['psystrike', 250],
  shackle: ['snipe', 150],
  psybeam: ['beam', 200],
  thrash: ['brawl', 300],
  flower: ['seedPop', 150],
  petals: ['whirl', 200],
};
