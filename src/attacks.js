// Parâmetros de combate por golpe. Os ganhos são cumulativos a partir do nível marcado.
// Uma dupla de valores representa os dois caminhos, na ordem das cartas.
// As versões superiores usam quatro melhorias próprias após a evolução.
const moveTuning = {
  aria: {
    damage: [12, [3, 4], [4, 4, 0], [7, 5, 0]],
    cooldown: [2.2, [5, -0.3]],
    amount: [4, [2, 1], [6, 2], [8, 2]],
    speed: 70,
    duration: 1.8,
    knockback: 50,
    area: [1, [4, 0, 0.2], [8, 0.15]],
  },
  ball: {
    damage: [20, [3, 6], [6, 8], [8, 6]],
    cooldown: [2.4, [5, -0.3]],
    amount: [1, [2, 1], [7, 1, 0]],
    knockback: 90,
    area: [1, [4, 0.15, 0.25], [8, 0.25]],
  },
  blade: {
    damage: [13, [2, 4], [6, 6]],
    cooldown: [1.5, [5, -0.2]],
    amount: [1, [4, 0, 1], [8, 1]],
    speed: 12,
    knockback: 50,
    area: [1, [3, 0.2], [7, 0.2, 0.1]],
  },
  bolt: {
    damage: [12, [3, 4], [6, 5], [7, 0, -2]],
    cooldown: [1.6, [4, -0.1, 0]],
    amount: [3, [2, 1], [4, 0, -1], [5, 1], [8, 2]],
    status: 'paralysis',
    chance: 0.2,
    time: 1.5,
    power: 0,
    statusChance: [0, [6, 0.1], [7, 0.1, 0]],
  },
  brine: {
    damage: [16, [3, 5], [4, 0, 4], [7, 10, 7], [8, 5]],
    cooldown: [1.5, [4, -0.1, -0.2]],
    amount: [1, [2, 1], [6, 1], [8, 1]],
    knockback: 40,
    area: [1, [5, 0.25]],
  },
  cannon: {
    damage: [16, [2, 6], [6, 8]],
    cooldown: [2.2, [4, -0.2, -0.1]],
    amount: [1, [5, 1], [8, 1]],
    speed: 150,
    knockback: 80,
    area: [1, [3, 0.25], [7, 0.1, 0.25]],
  },
  charge: {
    damage: [16, [2, 5], [5, 6], [8, 8]],
    cooldown: [3.4, [4, -0.3, -0.4], [7, -0.4, -0.3]],
    knockback: 160,
    status: 'burn',
    chance: 0.4,
    time: 2.5,
    power: 0.3,
    area: [1, [3, 0.2], [6, 0.2], [8, 0.15]],
  },
  cold: {
    damage: [6, [2, 2], [4, 6, -1], [6, 2]],
    cooldown: [3.5, [5, -0.4], [8, -0.4]],
    duration: 0.5,
    knockback: 20,
    status: 'slow',
    chance: 1,
    time: 1.2,
    power: 0.4,
    area: [1, [3, 0.15], [7, 0.1, 0.2]],
  },
  crunch: {
    damage: [18, [2, 6], [4, -3, 0], [7, 8, 0]],
    cooldown: [1.6, [5, -0.2]],
    amount: [1, [3, 1], [6, 1], [8, 1]],
    knockback: 30,
    area: [1, [4, 0, 0.15], [7, 0, 0.2], [8, 0.2]],
  },
  dragon: {
    damage: [8, [3, 3], [4, 3, 0], [7, 4, 3]],
    cooldown: [1.3, [5, -0.15]],
    amount: [3, [2, 1], [6, 1], [8, 2]],
    speed: 170,
    knockback: 35,
    status: 'burn',
    chance: 0.2,
    time: 2,
    power: 0.3,
    area: [1, [4, 0, 0.2]],
    statusChance: [0, [7, 0, 0.2]],
  },
  drill: {
    damage: [6, [2, 2], [4, 4, -1], [6, 3], [7, 4, 0], [8, 3]],
    cooldown: [1.6, [5, -0.25]],
    amount: [1, [3, 1], [8, 1]],
    speed: 210,
    knockback: 8,
    area: [1, [7, 0.1, 0.25]],
  },
  drum: {
    damage: [11, [2, 4], [6, 5], [8, 5]],
    cooldown: [1.9, [5, -0.25]],
    amount: [1, [4, 1, 1], [7, 1, 1]],
    duration: 0.3,
    knockback: 40,
    status: 'slow',
    chance: 1,
    time: 0.6,
    power: 0.35,
    area: [1, [3, 0.2], [8, 0.25]],
  },
  echoed: {
    damage: [7, [2, 3], [4, -4, 4], [5, 3], [8, 4]],
    cooldown: [1.5, [4, 0, -0.2], [7, -0.2, -0.2]],
    knockback: 40,
    area: [1, [3, 0.2], [6, 0.2]],
  },
  electro: {
    damage: [18, [2, 5], [4, 20, -7], [6, 6], [8, 5]],
    cooldown: [1.6, [4, -0.1, -0.2]],
    amount: [1, [5, 1], [8, 1]],
    speed: 180,
    pierce: [2, [3, 1]],
    knockback: 50,
    status: 'paralysis',
    chance: 0.2,
    time: 1.2,
    power: 0,
    statusChance: [0, [6, 0.1]],
    area: [1, [7, 0.15, 0.25]],
  },
  ember: {
    damage: [10, [3, 4], [7, 4, 0]],
    cooldown: [1, [4, -0.1, 0], [7, 0, 0.1]],
    amount: [1, [2, 1], [5, 1], [8, 1]],
    speed: [190, [4, 0, -40]],
    pierce: [1, [6, 1]],
    knockback: 40,
    status: 'burn',
    chance: 0.3,
    time: 2.5,
    power: 0.3,
    statusChance: [0, [3, 0.1]],
    area: [1, [8, 0.25]],
  },
  eruption: {
    damage: [22, [3, 6], [4, 0, -4], [7, 8, 11]],
    cooldown: [3, [6, -0.4]],
    amount: [5, [2, 1], [5, 2], [8, 2]],
    knockback: 60,
    status: 'burn',
    chance: 0.3,
    time: 2.5,
    power: 0.3,
    area: [1, [4, 0.1, 0], [8, 0.15]],
  },
  flower: {
    damage: [14, [3, 4], [6, 5], [7, -5, 6]],
    cooldown: [1.4, [4, -0.1, -0.2]],
    amount: [1, [2, 1], [5, 1], [8, 2]],
    speed: [180, [7, 60, 60]],
    pierce: 1,
    knockback: 30,
  },
  focus: {
    damage: [70, [2, 18], [4, 31, 0], [5, 22], [7, 26, 4], [8, 22]],
    cooldown: [0.2, [3, -0.02], [6, -0.02]],
    knockback: 220,
    area: [1, [4, 0.1, 0.2], [8, 0.2]],
  },
  future: {
    damage: [42, [2, 10], [6, 14], [7, 0, 13], [8, 14]],
    cooldown: [5, [5, -0.6]],
    amount: [3, [4, 1, 1], [7, 1, 1]],
    knockback: 50,
    area: [1, [3, 0.2], [8, 0.2]],
  },
  gun: {
    damage: [8, [3, 3], [4, -1, 0], [7, 4, 0]],
    cooldown: [0.75, [5, -0.1], [7, 0, 0.1]],
    amount: [1, [2, 1], [6, 1], [8, 1]],
    speed: [290, [4, 0, -60]],
    pierce: [2, [4, 0, 1], [8, 2]],
    knockback: 60,
  },
  gust: {
    damage: [8, [2, 3], [6, 4]],
    cooldown: [3, [4, -0.3, -0.1]],
    amount: [1, [5, 1], [8, 1]],
    duration: 0.45,
    knockback: 170,
    area: [1, [3, 0.2], [7, 0.3, 0.2]],
  },
  gyro: {
    damage: [10, [3, 3], [7, 4, 9], [8, 5]],
    cooldown: 0.25,
    amount: [1, [2, 1], [6, 1]],
    speed: [3.2, [5, 0.8]],
    knockback: 70,
    area: [1, [4, 0.1, 0.2], [8, 0.2]],
  },
  hammer: {
    damage: [30, [2, 6], [5, 8], [7, -10, 11], [8, 10]],
    cooldown: [2.6, [4, -0.2, -0.3], [7, -0.2, -0.3]],
    knockback: 150,
    area: [1, [3, 0.2], [6, 0.2]],
  },
  hex: {
    damage: [11, [3, 4], [4, -6, 8], [6, 5], [7, -6, 11]],
    cooldown: [1.5, [4, -0.1, -0.2]],
    amount: [3, [2, 1], [5, 1], [8, 2]],
    area: [1, [7, 0.25, 0.1]],
  },
  ice: {
    damage: [7, [3, 3], [4, 6, -2], [7, 3, 2]],
    cooldown: [1.4, [6, -0.2]],
    amount: [2, [2, 1], [5, 1], [8, 2]],
    speed: 240,
    duration: [2.4, [4, 0, 0.5]],
    knockback: 10,
    status: 'slow',
    chance: 0.5,
    time: 1.5,
    power: 0.5,
    statusChance: [0, [7, 0, 0.2]],
    area: [1, [8, 0.2]],
  },
  kick: {
    damage: [10, [2, 3], [4, 0, 6], [5, 4], [7, 10, 2]],
    cooldown: [1.3, [4, -0.1, 0.1]],
    amount: [1, [6, 1]],
    knockback: [50, [8, 40]],
    status: 'mark',
    chance: 1,
    time: 0.5,
    power: 0.5,
    area: [1, [3, 0.2], [8, 0.25]],
  },
  lariat: {
    damage: [11, [2, 3], [6, 4], [7, -2, 9], [8, 5]],
    cooldown: [3.4, [5, -0.4]],
    amount: [2, [7, 0, 1]],
    duration: [1.5, [4, 0.3, 0.4]],
    knockback: 60,
    area: [1, [3, 0.2], [8, 0.15]],
  },
  leaf: {
    damage: [11, [3, 4], [4, -2, 0], [7, 0, 5]],
    cooldown: 1.5,
    amount: [1, [2, 1], [5, 1], [8, 1]],
    speed: [210, [6, 52]],
    duration: 1,
    knockback: 25,
    status: 'poison',
    chance: 0.15,
    time: 3,
    power: 0.2,
    area: [1, [4, 0, 0.2]],
    statusChance: [0, [7, 0.25, 0]],
  },
  leech: {
    damage: [6, [3, 3], [4, 0, -1], [7, 4, 0]],
    cooldown: [2.2, [5, -0.3]],
    amount: [2, [2, 1], [6, 1], [8, 2]],
    knockback: 10,
    status: 'seed',
    chance: 1,
    time: 4,
    power: 0.5,
    statusDamage: [0, [4, 0.15, 0]],
    area: [1, [7, 0, 0.2]],
  },
  mach: {
    damage: [9, [3, 3], [7, 6, 5]],
    cooldown: [1.1, [6, -0.2]],
    amount: [3, [2, 1], [5, 1], [8, 2]],
    knockback: 50,
    area: [1, [4, 0.1, 0.2]],
  },
  mud: {
    damage: [9, [2, 3], [4, 7, 0], [6, 4], [7, 5, 0], [8, 4]],
    cooldown: [1.8, [5, -0.25], [7, 0, 0.1]],
    amount: [1, [4, 0, 1], [8, 1]],
    speed: 130,
    knockback: 30,
    status: 'weaken',
    chance: 1,
    time: 3,
    power: 0.25,
    area: [1, [3, 0.2], [7, 0.1, 0]],
  },
  needles: {
    damage: [12, [2, 3], [4, 0, 16], [6, 4], [7, -4, 8], [8, 4]],
    cooldown: [4.5, [5, -0.5]],
    amount: [8, [3, 2], [7, 1, 1]],
    duration: [1.5, [4, 0.3, 0], [8, 0.4]],
    knockback: 140,
  },
  orbit: {
    damage: [9, [4, -3, 4], [7, 5, 0]],
    cooldown: 3.4,
    amount: [2, [2, 1], [6, 1], [8, 1]],
    speed: [3.4, [4, 0, -0.6], [8, 1]],
    duration: [2.6, [5, 0.6]],
    knockback: 30,
    status: 'burn',
    chance: 0.25,
    time: 2,
    power: 0.3,
    area: [1, [3, 0.2]],
    statusDamage: [0, [7, 0, 0.4]],
  },
  petals: {
    damage: [8, [3, 3], [4, 2, 0], [7, 4, 0]],
    cooldown: [2.4, [6, -0.3]],
    amount: [5, [2, 1], [5, 1], [8, 2]],
    speed: 3.4,
    duration: [1.5, [4, 0, 0.3]],
    knockback: 30,
    area: [1, [7, 0, 0.15]],
  },
  pins: {
    damage: [5, [3, 2], [4, 0, -1], [7, 2, 5]],
    cooldown: [1.2, [5, -0.15]],
    amount: [3, [2, 1], [4, 0, 1], [8, 2]],
    speed: 280,
    pierce: [1, [6, 1]],
    knockback: 12,
    status: 'poison',
    chance: 0.15,
    time: 2.5,
    power: 0.2,
  },
  psybeam: {
    damage: [8, [3, 3], [6, 3], [8, 4]],
    cooldown: [1.7, [5, -0.25]],
    amount: [6, [2, 2], [7, 1, 1]],
    speed: 190,
    knockback: 15,
    status: 'confuse',
    chance: 0.12,
    time: 2,
    power: 0,
    statusChance: [0, [4, 0, 0.06], [8, 0.06]],
    area: [1, [6, 0.2]],
  },
  psyshock: {
    damage: [9, [3, 3], [6, 4]],
    cooldown: 2.2,
    amount: [4, [2, 1], [5, 1], [8, 2]],
    speed: [170, [7, 40, 20]],
    duration: 1,
    knockback: 30,
    area: [1, [4, 0.1, 0.2]],
  },
  quake: {
    damage: [24, [2, 8], [6, 10], [8, 10]],
    cooldown: [3.2, [4, -0.2, -0.4]],
    amount: [1, [5, 1], [8, 1]],
    duration: 0.35,
    knockback: 60,
    area: [1, [3, 0.2], [7, 0.25, 0.15]],
  },
  quick: {
    damage: [14, [2, 5], [4, 0, 11], [5, 6], [7, -8, 26], [8, 8]],
    cooldown: [2.4, [4, -0.2, -0.3], [7, -0.3, -0.3]],
    speed: [360, [6, 70]],
    knockback: 90,
    area: [1, [3, 0.2], [8, 0.2]],
  },
  rock: {
    damage: [16, [3, 6], [4, 3, 0], [7, 8, 11]],
    cooldown: [2.2, [5, -0.3]],
    amount: [2, [2, 1], [6, 1], [8, 1]],
    knockback: 40,
    status: 'slow',
    chance: 1,
    time: 1.2,
    power: 0.5,
    area: [1, [4, 0.1, 0.2], [8, 0.2]],
  },
  roost: {
    damage: [10, [2, 6], [7, 4, 0], [8, 10]],
    cooldown: 0.25,
    knockback: 140,
    area: [1, [4, 0, 0.2], [5, 0.3]],
  },
  self: {
    damage: [70, [2, 15], [5, 20], [8, 25]],
    cooldown: [10, [4, -0.7, -1], [7, -1, -0.8]],
    knockback: 260,
    area: [1, [3, 0.15], [6, 0.15], [8, 0.2]],
  },
  shackle: {
    damage: [8, [3, 3], [7, 1, 6]],
    cooldown: [1.4, [6, -0.2]],
    amount: [3, [2, 1], [5, 1], [8, 2]],
    speed: 260,
    pierce: [2, [4, 1, 0]],
    knockback: 20,
    status: 'slow',
    chance: 1,
    time: 0.8,
    power: 0.9,
  },
  shell: {
    damage: [15, [3, 5], [6, 6], [8, 6]],
    cooldown: [1.2, [5, -0.15]],
    amount: [1, [2, 1], [8, 1]],
    knockback: 80,
    status: 'mark',
    chance: 0.5,
    time: 4,
    power: 0.15,
    area: [1, [4, 0.1, 0.2], [7, 0.2, 0.1]],
  },
  shuriken: {
    damage: [5, [3, 2], [4, 6, 7], [6, 3], [7, 0, 2]],
    cooldown: [0.9, [4, -0.08, -0.12]],
    amount: [2, [2, 1], [5, 1], [8, 2]],
    speed: [230, [7, 60, 60]],
    pierce: 2,
    knockback: 15,
  },
  sludge: {
    damage: [6, [3, 2], [7, 1, 3]],
    cooldown: 3.6,
    amount: [1, [2, 1], [6, 1], [8, 1]],
    duration: [2.6, [4, 0.3, 0]],
    status: 'poison',
    chance: 0.6,
    time: 3,
    power: 0.35,
    statusDamage: [0, [3, 0.25]],
    area: [1, [5, 0.2], [8, 0.2]],
  },
  sniper: {
    damage: [14, [2, 5], [4, 8, 0], [5, 6], [7, 13, -9], [8, 8]],
    cooldown: [1.9, [4, -0.2, -0.3]],
    amount: [1, [6, 1]],
    speed: 430,
    pierce: [1, [3, 1], [7, 1, 2]],
    knockback: 70,
  },
  solar: {
    damage: [30, [2, 8], [4, 9, 0], [5, 10], [8, 12]],
    cooldown: [4.2, [4, -0.4, -0.5], [8, -0.4]],
    amount: [1, [6, 1]],
    duration: 0.6,
    knockback: 40,
    area: [1, [3, 0.15], [7, 0.2, 0.1]],
  },
  song: {
    damage: [9, [3, 3], [4, 10, -4], [7, 5, 3]],
    cooldown: [2, [6, -0.3]],
    amount: [5, [2, 1], [5, 2], [8, 2]],
    speed: 115,
    pierce: [2, [4, 1, 0]],
    knockback: 20,
    area: [1, [8, 0.2]],
  },
  spikes: {
    damage: [18, [2, 6], [6, 8], [8, 6]],
    cooldown: 1.4,
    amount: [1, [3, 1], [7, 1, 1]],
    duration: [6, [5, 2]],
    knockback: 50,
    status: 'poison',
    chance: 0.6,
    time: 3,
    power: 0.3,
    area: [1, [4, 0.2, 0.1], [8, 0.25]],
    statusDamage: [0, [6, 0.25]],
  },
  spin: {
    damage: [10, [2, 3], [6, 4], [7, 0, 16], [8, 5]],
    cooldown: [4, [5, -0.5]],
    duration: [1.2, [3, 0.3], [7, 0.3, 0]],
    knockback: [170, [8, 50]],
    area: [1, [4, 0.1, 0.1], [7, 0, 0.15]],
  },
  step: {
    damage: [26, [2, 4], [5, 5], [7, 8, 0], [8, 6]],
    cooldown: [1.8, [4, -0.2, -0.25], [7, -0.25, -0.25]],
    knockback: 80,
    area: [1, [3, 0.2], [6, 0.2], [8, 0.2]],
  },
  stones: {
    damage: [12, [3, 4], [7, 6, 4], [8, 6]],
    cooldown: 8,
    amount: [5, [2, 1], [6, 2]],
    duration: [20, [4, 3, 3], [8, 5]],
    knockback: 30,
    area: [1, [5, 0.2]],
  },
  sucker: {
    damage: [14, [2, 4], [6, 6], [7, 11, 0], [8, 6]],
    cooldown: [0.6, [4, -0.05, -0.08], [8, -0.08]],
    amount: [1, [3, 1], [7, 1, 1]],
    knockback: 120,
    area: [1, [5, 0.2]],
  },
  superball: {
    damage: [28, [3, 10]],
    cooldown: [2, [5, -0.3]],
    amount: [2, [2, 1], [5, 1]],
    speed: 150,
    area: [1.3, [4, 0.25]],
    knockback: 90,
    status: 'burn',
    chance: 0.5,
    time: 2.5,
    power: 0.35,
    statusDamage: [0, [4, 0.25]],
  },
  superblade: {
    damage: [24, [2, 8], [5, 8]],
    cooldown: [1.6, [5, -0.25]],
    amount: [2, [4, 1]],
    area: [1.2, [3, 0.2]],
    duration: 0.45,
    knockback: 80,
  },
  superbolt: {
    damage: [30, [3, 8]],
    cooldown: [1.2, [5, -0.2]],
    amount: [8, [2, 3], [5, 3]],
    area: [1.3, [4, 0.25]],
    status: 'paralysis',
    chance: 0.35,
    time: 2,
    power: 0,
    statusChance: [0, [4, 0.15]],
  },
  superbrine: {
    damage: [26, [3, 8]],
    cooldown: [1.5, [5, -0.2]],
    amount: [6, [2, 2], [5, 2]],
    area: [1.2, [4, 0.25]],
    knockback: 60,
  },
  supercannon: {
    damage: [22, [2, 6], [5, 6]],
    cooldown: 2.2,
    amount: [1, [3, 1], [5, 1]],
    area: [1.2, [4, 0.15]],
    duration: [0.8, [4, 0.3]],
    knockback: 30,
  },
  supercold: {
    damage: [44, [3, 10]],
    cooldown: [2.1, [5, -0.3]],
    amount: [2, [2, 1], [5, 1]],
    speed: 290,
    area: [1.15, [4, 0.2]],
    knockback: 70,
    status: 'freeze',
    chance: 0.25,
    time: 1.5,
    power: 0,
    statusChance: [0, [4, 0.15]],
  },
  supercrunch: {
    damage: [17, [3, 8], [5, 6]],
    cooldown: [1.5, [4, -0.15]],
    amount: [3, [2, 1], [5, 1]],
    area: [1.2, [4, 0.25]],
    knockback: 40,
    status: 'slow',
    chance: 1,
    time: 1,
    power: 0.8,
  },
  superdragon: {
    damage: [18, [2, 5]],
    cooldown: [1.6, [5, -0.25]],
    amount: [3, [3, 1]],
    speed: 200,
    area: [1.4, [4, 0.2]],
    knockback: 70,
    status: 'burn',
    chance: 0.3,
    time: 2.5,
    power: 0.35,
    statusChance: [0, [5, 0.15]],
  },
  superdrum: {
    damage: [13, [3, 4], [5, 3]],
    cooldown: 1.7,
    amount: [4, [2, 1], [5, 2]],
    duration: [1.5, [4, 0.5]],
    status: 'slow',
    chance: 1,
    time: 0.4,
    power: 0.5,
  },
  superelectro: {
    damage: [22, [3, 7]],
    cooldown: 2,
    amount: [3, [2, 1], [5, 1]],
    speed: 3.6,
    duration: [1.7, [4, 0.4]],
    knockback: 40,
    status: 'paralysis',
    chance: 0.25,
    time: 1.2,
    power: 0,
    area: [1, [4, 0.2]],
    statusChance: [0, [5, 0.15]],
  },
  superember: {
    damage: [18, [2, 5]],
    cooldown: [0.9, [5, -0.15]],
    amount: [7, [3, 2], [5, 2]],
    speed: [240, [3, 40]],
    duration: [1.4, [4, 0.8]],
    area: [1.3, [2, 0.15]],
    knockback: 30,
    status: 'burn',
    chance: 0.35,
    time: 2.5,
    power: 0.35,
    statusDamage: [0, [4, 0.3]],
  },
  superfocus: {
    damage: [92, [2, 20], [5, 24]],
    cooldown: 0.2,
    amount: [2, [3, 1], [5, 1]],
    area: [1.1, [4, 0.2]],
    knockback: 260,
  },
  superfuture: {
    damage: [58, [2, 14], [5, 16]],
    cooldown: [4.2, [5, -0.5]],
    amount: [3, [3, 1]],
    duration: [1.2, [4, 0.3]],
    area: [1.15, [4, 0.2]],
    knockback: 120,
  },
  supergun: {
    damage: [36, [2, 8]],
    cooldown: [1, [5, -0.2]],
    amount: [2, [4, 1]],
    area: [1.2, [3, 0.2]],
    knockback: [170, [5, 60]],
  },
  supergust: {
    damage: [16, [2, 5]],
    cooldown: [4.5, [5, -0.6]],
    amount: [2, [3, 1]],
    speed: [1.6, [5, 0.4]],
    duration: [4.5, [4, 1]],
    knockback: 50,
    area: [1, [4, 0.2]],
  },
  supergyro: {
    damage: [24, [2, 6], [5, 7]],
    cooldown: [1.8, [5, -0.25]],
    amount: [2, [4, 1]],
    speed: 170,
    area: [1.1, [3, 0.2]],
    knockback: 50,
  },
  superhex: {
    damage: [14, [3, 5], [5, 4]],
    cooldown: 2.6,
    amount: [6, [2, 2], [5, 2]],
    speed: [75, [4, 15]],
    duration: [3.2, [4, 1]],
    area: 1.2,
    knockback: 12,
    status: 'burn',
    chance: 0.35,
    time: 2.5,
    power: 0.3,
    statusChance: [0, [3, 0.15]],
  },
  superice: {
    damage: [22, [3, 6]],
    cooldown: [1.8, [5, -0.3]],
    amount: [8, [2, 3], [5, 2]],
    duration: [2.6, [4, 1]],
    area: [1.3, [4, 0.2]],
    knockback: 30,
    status: 'slow',
    chance: 1,
    time: 1.5,
    power: 0.6,
  },
  superleaf: {
    damage: [15, [3, 6]],
    cooldown: [1.8, [5, -0.25]],
    amount: [10, [2, 4]],
    speed: [240, [5, 60]],
    duration: [1.8, [4, 0.4]],
    area: [1.2, [4, 0.2]],
    knockback: 35,
  },
  supermach: {
    damage: [44, [2, 10], [5, 8]],
    cooldown: [1.3, [5, -0.25]],
    amount: [6, [3, 3]],
    area: [1.3, [4, 0.2]],
    knockback: 110,
  },
  superorbit: {
    damage: [40, [3, 8], [5, 8]],
    cooldown: [2.4, [5, -0.4]],
    amount: [2, [2, 1]],
    duration: [0.8, [4, 0.4]],
    area: [1.2, [3, 0.15]],
    knockback: 90,
    status: 'burn',
    chance: 0.4,
    time: 3,
    power: 0.35,
    statusChance: [0, [4, 0.15]],
  },
  superpins: {
    damage: [42, [2, 10]],
    cooldown: [1.4, [5, -0.25]],
    amount: [2, [3, 1]],
    speed: [340, [4, 40]],
    area: [1.5, [4, 0.25]],
    knockback: 140,
    status: 'poison',
    chance: 0.3,
    time: 3,
    power: 0.3,
    statusChance: [0, [5, 0.2]],
  },
  superpsyshock: {
    damage: [34, [3, 10]],
    cooldown: 2.2,
    amount: [3, [2, 1], [5, 1]],
    area: [1.2, [4, 0.2]],
    duration: [1, [5, 0.3]],
    knockback: 140,
    status: 'confuse',
    chance: 0.6,
    time: 2.5,
    power: 0,
    statusChance: [0, [3, 0.2]],
  },
  superquake: {
    damage: [50, [3, 12]],
    cooldown: [2.1, [5, -0.3]],
    amount: [4, [2, 1], [5, 1]],
    area: [1.2, [4, 0.2]],
    duration: 0.9,
    knockback: 20,
  },
  superquick: {
    damage: [36, [2, 10], [4, 6], [5, 12]],
    cooldown: 1.5,
    speed: [560, [4, 60]],
    area: [1.4, [3, 0.25]],
    knockback: [160, [5, 60]],
  },
  superrock: {
    damage: [34, [2, 10], [5, 6]],
    cooldown: [1.5, [5, -0.3]],
    amount: [3, [3, 1]],
    area: [1.3, [4, 0.2]],
    knockback: 90,
  },
  superroost: {
    damage: [36, [2, 9], [5, 9]],
    cooldown: [1.3, [4, -0.2]],
    amount: [2, [3, 1], [5, 1]],
    knockback: 70,
  },
  superself: {
    damage: [120, [2, 25], [5, 30]],
    cooldown: [9, [4, -1.2]],
    area: [1.1, [3, 0.15], [5, 0.15]],
    knockback: 320,
  },
  supershackle: {
    damage: [36, [3, 10]],
    cooldown: [1.5, [5, -0.2]],
    amount: [5, [2, 2], [5, 2]],
    area: [1.2, [4, 0.25]],
    knockback: 30,
    status: 'slow',
    chance: 1,
    time: 1.4,
    power: 0.85,
  },
  supershell: {
    damage: [26, [3, 10]],
    cooldown: [1.3, [5, -0.2]],
    amount: [2, [2, 1], [5, 1]],
    speed: 210,
    area: [1.3, [4, 0.2]],
    knockback: 150,
    status: 'mark',
    chance: 0.5,
    time: 4,
    power: 0.15,
    statusChance: [0, [4, 0.2]],
  },
  supershuriken: {
    damage: [22, [3, 5], [5, 5]],
    cooldown: 1,
    amount: [4, [2, 1]],
    speed: [260, [5, 60]],
    area: [1.4, [4, 0.25]],
    knockback: 40,
  },
  supersludge: {
    damage: [17, [3, 4], [5, 5]],
    cooldown: [2.4, [5, -0.4]],
    amount: [2, [2, 1]],
    duration: [2.2, [4, 0.6]],
    area: [1.4, [4, 0.2]],
    status: 'poison',
    chance: 0.7,
    time: 3.5,
    power: 0.4,
    statusDamage: [0, [3, 0.25]],
  },
  supersolar: {
    damage: [46, [2, 10], [5, 12]],
    cooldown: [3.4, [5, -0.4]],
    amount: [3, [3, 1]],
    duration: 0.7,
    area: [1.1, [4, 0.2]],
    knockback: 60,
  },
  supersong: {
    damage: [30, [3, 12]],
    cooldown: [2.1, [5, -0.3]],
    amount: [4, [2, 2], [5, 2]],
    area: [1.2, [4, 0.25]],
    knockback: 50,
    status: 'burn',
    chance: 0.8,
    time: 3,
    power: 0.4,
    statusDamage: [0, [4, 0.25]],
  },
  superspikes: {
    damage: [38, [3, 10]],
    cooldown: [1.2, [5, -0.2]],
    amount: [4, [2, 2], [5, 2]],
    duration: 7,
    area: [1.4, [4, 0.2]],
    knockback: 70,
    status: 'poison',
    chance: 0.8,
    time: 3.5,
    power: 0.4,
    statusDamage: [0, [4, 0.3]],
  },
  superstones: {
    damage: [46, [2, 10], [5, 12]],
    cooldown: 1.4,
    amount: [3, [3, 1], [5, 1]],
    duration: [5, [4, 1]],
    area: [1.15, [4, 0.15]],
    knockback: 130,
  },
  supersucker: {
    damage: [44, [2, 10], [5, 11]],
    cooldown: [0.75, [5, -0.12]],
    amount: [1, [3, 1]],
    area: [1.15, [4, 0.2]],
    knockback: 150,
  },
  superswift: {
    damage: [22, [2, 6], [5, 6]],
    cooldown: [1.3, [5, -0.25]],
    amount: [3, [4, 3]],
    area: [1.2, [3, 0.15]],
    knockback: 30,
    status: 'burn',
    chance: 0.3,
    time: 2.5,
    power: 0.35,
    statusChance: [0, [3, 0.2]],
  },
  supertail: {
    damage: [40, [2, 8], [5, 10]],
    cooldown: [1.6, [4, -0.3]],
    area: [1.15, [3, 0.2], [5, 0.15]],
    knockback: 60,
    status: 'weaken',
    chance: 1,
    time: 3,
    power: 0.3,
  },
  supertrail: {
    damage: [18, [2, 4], [4, 5], [5, 5]],
    cooldown: 0.5,
    duration: [2.2, [3, 0.6]],
    area: [1.15, [3, 0.15], [5, 0.2]],
    knockback: 60,
    status: 'burn',
    chance: 0.35,
    time: 2.5,
    power: 0.35,
    statusChance: [0, [4, 0.15]],
  },
  superturn: {
    damage: [38, [2, 9], [5, 10]],
    cooldown: [2.4, [4, -0.3]],
    amount: [3, [3, 1], [5, 1]],
    speed: 360,
    area: 1.1,
    knockback: 120,
  },
  supervenom: {
    damage: [9, [2, 3], [5, 3]],
    cooldown: [2.3, [5, -0.3]],
    amount: [2, [3, 1]],
    area: [1.1, [4, 0.2]],
    knockback: 70,
    status: 'poison',
    chance: 0.5,
    time: 3.5,
    power: 0.3,
    statusChance: [0, [4, 0.15]],
  },
  supervine: {
    damage: [36, [2, 10]],
    cooldown: [1.3, [5, -0.25]],
    amount: [2, [4, 1]],
    area: [1.3, [3, 0.2]],
    knockback: [130, [5, 40]],
  },
  supervoice: {
    damage: [24, [3, 8]],
    cooldown: [1.9, [5, -0.3]],
    amount: [2, [2, 1], [5, 1]],
    area: [1.2, [4, 0.2]],
    duration: 0.75,
    knockback: 70,
    status: 'confuse',
    chance: 0.45,
    time: 2.5,
    power: 0,
    statusChance: [0, [3, 0.15]],
  },
  superwhirl: {
    damage: [24, [2, 6], [5, 4]],
    cooldown: [1.6, [5, -0.25]],
    amount: [2, [4, 1]],
    duration: 0.9,
    knockback: 140,
    status: 'slow',
    chance: 1,
    time: 0.8,
    power: 0.5,
    area: [1, [3, 0.2]],
  },
  superwisp: {
    damage: [22, [2, 6]],
    cooldown: [4.5, [5, -1]],
    amount: [3, [3, 1]],
    speed: 200,
    duration: [8, [4, 2]],
    knockback: 30,
    status: 'burn',
    chance: 0.6,
    time: 3,
    power: 0.4,
    area: [1, [4, 0.25]],
    statusChance: [0, [5, 0.15]],
  },
  swift: {
    damage: [7, [3, 3], [4, 6, 2], [7, 5, 0]],
    cooldown: [1.25, [7, 0, -0.15]],
    amount: [2, [2, 1], [4, 0, 1], [5, 1], [8, 2]],
    speed: 170,
    pierce: [1, [6, 1]],
    knockback: 20,
  },
  tail: {
    damage: [20, [2, 6], [5, 7], [7, 0, 12], [8, 9]],
    cooldown: [1.8, [4, -0.15, -0.2], [7, -0.2, -0.2]],
    area: [1, [3, 0.2], [6, 0.2]],
  },
  thrash: {
    damage: [9, [2, 3], [6, 4], [8, 3]],
    cooldown: [5.5, [8, -1]],
    amount: [5, [3, 1], [7, 1, 1]],
    duration: [2.5, [5, 0.5]],
    knockback: 45,
    area: [1, [4, 0.1, 0.2]],
  },
  tornado: {
    damage: [6, [2, 2], [4, 0, 3], [6, 3], [8, 3]],
    cooldown: 3.2,
    amount: [1, [5, 1], [8, 1]],
    speed: 55,
    duration: [1.8, [4, 0.3, 0]],
    status: 'slow',
    chance: 1,
    time: 0.6,
    power: 0.4,
    area: [1, [3, 0.2], [7, 0.2, 0.2]],
  },
  trail: {
    damage: [8, [2, 3], [5, 3], [7, 4, 2], [8, 3]],
    cooldown: 0.5,
    duration: [1.6, [3, 0.6], [6, 0.6]],
    status: 'burn',
    chance: 0.25,
    time: 2,
    power: 0.3,
    area: [1, [4, 0.1, 0.2], [8, 0.25]],
    statusChance: [0, [5, 0.1]],
  },
  turn: {
    damage: [26, [2, 6], [5, 8], [7, 0, 25], [8, 10]],
    cooldown: [2.6, [4, -0.2, -0.3], [7, -0.3, -0.3]],
    speed: [340, [6, 60]],
    knockback: 110,
    area: [1, [3, 0.2], [8, 0.2]],
  },
  venom: {
    damage: [12, [3, 4], [6, 5], [7, 4, 0], [8, 4]],
    cooldown: [1.2, [4, -0.1, -0.15]],
    amount: [1, [2, 1], [5, 1], [8, 1]],
    speed: 170,
    pierce: [1, [7, 0, 1]],
    knockback: 20,
    status: 'poison',
    chance: 0.2,
    time: 3,
    power: 0.25,
    statusChance: [0, [6, 0.1]],
  },
  vine: {
    damage: [14, [3, 5], [6, 6], [8, 8]],
    cooldown: [1.3, [5, -0.15]],
    amount: [1, [2, 1]],
    knockback: 70,
    status: 'poison',
    chance: 0.25,
    time: 3,
    power: 0.2,
    area: [1, [4, 0.1, 0.2], [7, 0.2, 0.1]],
  },
  voice: {
    damage: [7, [3, 3], [4, 9, -4], [7, 2, 4]],
    cooldown: [1.6, [5, -0.2]],
    amount: [6, [2, 2], [6, 2], [8, 4]],
    speed: 150,
    pierce: 1,
    knockback: 30,
  },
  whirl: {
    damage: [5, [3, 2], [6, 3], [8, 3]],
    cooldown: [0.6, [4, -0.04, -0.08], [7, -0.08, -0.08]],
    knockback: 14,
    status: 'slow',
    chance: 1,
    time: 0.6,
    power: 0.4,
    area: [1, [2, 0.2], [5, 0.2], [8, 0.25]],
  },
  wisp: {
    damage: [9, [2, 3], [4, 6, -2], [6, 4], [7, 0, 4], [8, 3]],
    cooldown: [6.5, [5, -1]],
    amount: [1, [4, 1, 1], [8, 1]],
    speed: 170,
    duration: [5, [3, 1.5], [7, 0.5, 1.5]],
    knockback: 20,
    status: 'burn',
    chance: 0.3,
    time: 2.5,
    power: 0.3,
    statusChance: [0, [6, 0.1]],
  },
};

// Os tempos e o dano usam unidades de combate. A velocidade dos projéteis
// é convertida para a escala do mundo da beta somente no lançamento.
const shotScale = unitScale;
function attackStats(key, rank = p.moves[key] ?? 1, up = !!p.evolved[key], preview, id = moveVariant(key)) {
  if (key === 'fusion') return fusionStatsFor(rank);
  const row = moveTuning[(up ? 'super' : '') + id];
  if (!row) throw Error('Golpe sem parâmetros: ' + id);
  const stage = up ? Math.max(1, rank - 7) : Math.max(1, rank);
  const stats = { area: 1, amount: 1, duration: 1, pierce: Infinity, speed: 0, knockback: 0 };
  const branch4 = pathsByMove[id][0][1][0],
    branch7 = pathsByMove[id][1][1]?.[0];
  for (const field in row) {
    const curve = row[field];
    if (!Array.isArray(curve)) {
      stats[field] = curve;
      continue;
    }
    let n = curve[0];
    for (let j = 1; j < curve.length; j++) {
      const [at, left, right] = curve[j];
      if (at > stage) break;
      n += right !== undefined && hasPath(key, at === 4 ? branch4 : branch7, preview) ? right : left;
    }
    stats[field] = n;
  }
  // O impacto já inclui o bônus de tipo. Some a afinidade sem multiplicar um bônus pelo outro.
  const affinity = moveAffinity(id, row, up) - 1;
  const base = Math.max(0, stats.damage);
  stats.damage = affinity ? base * (1 + affinity / (1 + damageBonus(moveType(key)))) : base;
  stats.amount = Math.max(1, stats.amount) + (p.amount || 0);
  stats.area = Math.max(0.35, stats.area) * areaScale();
  const minimum = extraMoves[key]?.minCooldown ??
    (key === 'fly' ? 2 : ['quick', 'turn', 'self'].includes(key) ? 1.5 : 0.1);
  stats.cooldown = Math.max(minimum, stats.cooldown * paceOf());
  stats.duration *= durationScale();
  if (stats.status) {
    stats.chance = Math.min(
      1,
      stats.chance +
        (stats.statusChance || 0) +
        (p.crown || 0) * 0.06 + (p.curses?.includes('flameOrb') ? 0.10 : 0) +
        (p.statusChance || 0) + passiveStat('statusChance') +
        fusionStatusBonus(),
    );
    stats.time *= durationScale();
    if (['burn', 'poison', 'seed'].includes(stats.status))
      stats.power *= 1 + (stats.statusDamage || 0) + (p.statusDamage || 0) + passiveStat('statusDamage');
  }
  return stats;
}
function attackStatus(e, s, hit) {
  if (!s.status || e.hp <= 0 || runRandom() >= s.chance) return;
  if (s.status === 'mark' || s.status === 'weaken') setModifier(e, s);
  if (s.status === 'slow') slowFoe(e, s.time, s.power);
  if (s.status === 'freeze') freezeFoe(e, s.time, s.freezeLook);
  if (s.status === 'sleep') e.sleepUntil = Math.max(e.sleepUntil || 0, clock + s.time * (e.big ? 0.35 : 1));
  if (s.status === 'paralysis') paralyzeFoe(e, s.time);
  if (s.status === 'confuse') confuseFoe(e, s.time);
  if (s.status === 'burn' || s.status === 'poison')
    addDot(e, +(s.status === 'burn'), s.time, hit * s.power * 0.5);
}
// Um disparo empurra na direção do impacto. O próximo acerto só substitui
// o impulso se ainda tiver força para vencer o deslocamento restante.
function knockBack(e, direction, force) {
  if (!force || e.hp <= 0 || p.training || e.brace || e.dash || e.legend?.opens > clock || mazeBlocks(e)) return;
  const weight = e.mass ? 1 / e.mass : e.big ? 0.2 : e.elite ? 0.55 : e.heavy ? 0.72 : 1;
  const progress = clamp((clock - 300) / 600, 0, 1);
  const resistance = e.big ? 1 : 1 + progress * (finalPushResistance[difficulty] - 1);
  const distance = (Math.min(44, force * 0.22) * weight) / resistance;
  startPush(e, direction, distance);
}
function startPush(e, direction, distance) {
  if (e.push && Math.hypot(e.push.x, e.push.y) * e.push.remaining ** 2 >= distance) return;
  e.push = { x: Math.cos(direction) * distance, y: Math.sin(direction) * distance, remaining: 1 };
}
// O jato aplica um impulso por alvo e por rajada, mesmo com Loaded Dice.
function waterImpact(e, shot, s) {
  if (!shot.wave || p.training || e.hp <= 0 || e.lastWave === shot.wave) return;
  e.lastWave = shot.wave;
  knockBack(e, shot.angle, s.knockback);
}
function tickPush(e, dt) {
  if (e.brace || e.dash) e.push = null;
  const impulse = e.push;
  if (!impulse) return;
  const prev = impulse.remaining;
  const f = (impulse.remaining = Math.max(0, prev - dt / 0.15));
  const step = prev * prev - f * f;
  const steps = Math.max(1, Math.ceil((Math.hypot(impulse.x, impulse.y) * step) / 4));
  for (let n = 0; n < steps; n++) {
    const x = e.x + (impulse.x * step) / steps,
      y = e.y + (impulse.y * step) / steps;
    if (!floatsOver(e) && terrainBlocked(x, y, e.r * 0.8)) {
      e.push = null;
      return;
    }
    e.x = x;
    e.y = y;
    collideLandmark(e);
  }
  if (!f) e.push = null;
}
function attackShot(o, a, k, s, r, tag = k, key = 'basic', index = 0) {
  shoot(o, a, k, s.damage, s.speed * shotScale, r * s.area, s.pierce);
  const b = shots.at(-1);
  b.impact = (e) => {
    pathHit(key, e, b.d, k, tag, false, b, b);
    attackStatus(e, s, b.d);
    if (b.wave) waterImpact(e, b, s);
    else knockBack(e, b.angle, s.knockback);
  };
  return prepareShot(b, key, tag, s, index);
}
function shotAngle(a, j, count, step) {
  // Em leques pares, alinhe um dos dois tiros internos com o alvo.
  // O padrão circular conserva a distribuição original.
  if (j === count / 2 && count * Math.abs(step) < TAU) return a;
  return a + (j - (count - 1) / 2) * step;
}
function basicVolley(k, target, s, up, echo = false, key = 'basic') {
  if (!echo) {
    curses.cast();
    if (p.talent) familyKits.event('cast',key,s,target);
  }
  if (!echo) echoCast(key, () => basicVolley(k, target, { ...s, damage: s.damage * 0.5 }, up, true, key));
  if (up) sfx(['whirl', 'heatWave', 'splash'][k], 250);
  const foe = target.hp > 0 ? target : nearest(p) || target;
  const a = angle(p, foe),
    n = s.amount,
    wave = k === 2 ? {} : null;
  const rear = hasPath(key, 'rear');
  if (up && k === 0) {
    for (let i = 0; i < n; i++) {
      const pair = Math.floor(i / 2),
        heading = clock * 1.3 + pair * 0.55 + (i % 2) * Math.PI;
      earlyOrb(
        key,
        0,
        'leaf',
        heading,
        24,
        s.speed / 70,
        12 * s.area,
        s.duration,
        0.45,
        (e, z) => moveImpact(key, s, 0, e, z),
        { spread: 144 * s.area, delay: pair * 0.06 },
      );
    }
    return;
  }
  if (up && k === 2) {
    const reach = 350 * s.area;
    for (let i = 0; i < n; i++) {
      const off = i - (n - 1) * 0.5,
        dir = a + off * 0.16,
        delay = i * 0.04;
      const start = offsetAt(p, dir + Math.PI / 2, off * 10),
        end = offsetAt(start, dir, reach);
      start.y -= 8 * unitScale;
      end.y -= 8 * unitScale;
      const hit = (e, z, mul) => {
        pathHit(key, e, s.damage * mul, 2, 2, false, z, s);
        waterImpact(e, { wave, angle: dir }, s);
      };
      earlyBeam(
        key,
        2,
        'drop',
        start,
        dir,
        reach,
        12 * s.area,
        reach / 2200 + 0.3,
        (e, z) => hit(e, z, 1),
        { grow: 2200, delay, paint: paintBeamFront },
      );
      const landing = delay + reach / 2200;
      earlyField(key, 2, 'drop', end, 32 * s.area, 0.4, (e, z) => hit(e, z, 0.6), {
        delay: landing,
        endHit: clock + landing + 0.06,
        paint: paintPumpSplash,
      });
    }
    return;
  }
  function fire(j, back = false) {
    if (!p.moves[key]) return;
    const dir =
      k === 2 && !back
        ? a + (runRandom() - 0.5) * 0.16
        : shotAngle(a + (back ? Math.PI : 0), j, n, k === 1 ? 0.2 : 0.45);
    const b = attackShot(p, dir, k, s, [12, 8, 10][k], k, key);
    if (wave) b.wave = wave;
    if (k === 0) {
      b.x = p.x;
      b.y = p.y - 6 * unitScale;
      boomerangShot(b, 1.5, 0.6);
    }
    b.len = k === 0 ? 2.2 * s.duration : k === 1 ? 1.6 : 0.9;
    if (b.seeking && !back) b.target = foe;
  }
  if (up && k === 1) return igniteJet(a, foe, s);
  castAs(key, () =>
    multiple(n, k === 2 ? 0.08 : 0, (i) => {
      fire(i);
      if (rear) fire(i, true);
    }),
  );
}
function moveImpact(key, s, k, e, z, mul = 1, tag = k, force = s.knockback) {
  const d = s.damage * mul;
  pathHit(key, e, d, k, tag, false, z, s);
  attackStatus(e, s, d);
  knockBack(e, angle(z, e), force);
}
// Os pulsos externos saem depois do centro. A origem e a mira ficam no
// ponto de disparo, mas o rugido acompanha o parceiro durante a esquiva.
function dragonBreath(target) {
  const s = attackStats('dragon'),
    rage = p.evolved.dragon,
    aim = angle(p, target),
    origin = { x: p.x, y: p.y - 6 },
    width = shotScale,
    beat = 0.16;
  sfx('blast', 300);
  p.dragon = s.cooldown;
  curses.cast();
  if (p.talent) familyKits.event('cast','dragon',s,target);
  function puff(dir) {
    const shot = attackShot(origin, dir + (runRandom() - 0.5) * 0.16, 3, s, 3 * width, 3, 'dragon');
    const speed = 1.1 - runRandom() * (rage ? 0.5 : 0.55);
    shot.vx *= speed;
    shot.vy *= speed;
    shot.len = 0.45;
    shot.growth = 14 * width * s.area;
  }
  function fan(dir, count) {
    for (let i = 0; i < count; i++) {
      const offset = i - (count - 1) / 2;
      const fire = () => {
        const heading = dir + offset * (rage ? 0.18 : 0.2);
        if (hasPath('dragon', 'rear')) puff(heading + Math.PI);
        puff(heading);
      };
      if (offset) later(Math.abs(offset) * (rage ? 0.03 : 0.04), fire);
      else fire();
    }
  }

  if (!rage) return fan(aim, s.amount);
  multiple(s.amount, beat, (i) => {
    const side = i === s.amount - 1 ? 0 : i % 2 ? 1 : -1;
    fan(aim + side * 0.3, Math.min(9, 3 + i * 2));
  });
  later(s.amount * beat, () => {
    effect('roar', p, 3, 8 * shotScale, 0.32);
    p.roar = { ring: effects.at(-1), hit: new Set(), stats: s };
  });
}
function tickDragonRoar() {
  const { ring, hit, stats } = p.roar;
  const progress = Math.min(1, (clock - ring.start) / ring.time);
  ring.x = p.x;
  ring.y = p.y;
  ring.r = (8 + 64 * stats.area * progress) * shotScale;
  const power = stats.damage * 1.2;
  for (const e of en) {
    if (e.hp <= 0 || hit.has(e.uid) || dist(p, e) > ring.r + e.r) continue;
    hit.add(e.uid);
    pathHit('dragon', e, power, 3);
    knockBack(e, angle(p, e), 220);
    attackStatus(e, stats, power);
  }
  if (progress === 1) {
    hitProps(p.x, p.y, ring.r);
    p.roar = null;
  }
}
function fireBallVolley(k, s) {
  const up = p.evolved.ball;
  const options = earlyTargets(Infinity, 340).filter((e) => inFieldView(e));
  const origin = { x: p.x, y: p.y };
  // O salto é definido no chute, antes que o primeiro impacto afaste os alvos.
  function arc(start, spot, power, time, delay, radius, force) {
    const launch = () => {
      shoot(start, angle(start, spot), k, s.damage * power, dist(start, spot) / time, 10, 1, time);
      const b = shots.at(-1);
      b.displayOnly = true;
      earlyField(
        'ball',
        k,
        k === 1 ? null : 'orb',
        spot,
        radius * s.area,
        0.1,
        (e, z) => moveImpact('ball', s, k, e, z, power, k, force),
        { delay: time, pool: k !== 1 },
      );
      later(
        time,
        () => {
          if (k === 1) shotEvent(b, 'landing', radius * s.area, spot.x, spot.y);
          else burst(spot.x, spot.y, k, radius * s.area, 18);
          if (hasPath('ball', 'trail')) pathPatch('ball', spot, s.damage * power, k, k, s);
        },
        'ball',
      );
    };
    if (delay) later(delay, launch, 'ball');
    else castAs('ball', launch);
  }
  for (let i = 0; i < s.amount; i++) {
    const foe = earlyAim(options) || offsetAt(origin, p.angle, 180);
    const spot = { x: foe.x, y: foe.y },
      delay = i * (up ? 0.15 : 0.12);
    arc(origin, spot, 1, 0.45, delay, up ? 48 : 40, s.knockback);
    if (up) {
      later(
        delay + 0.47,
        () => {
          const shard = { ...s, pierce: 2, knockback: 20, damage: s.damage * 0.4 };
          for (let j = 0; j < 6; j++)
            attackShot(spot, (j * TAU) / 6 + i * 0.5, k, shard, 10, k, 'ball').len = 0.6;
        },
        'ball',
      );
    } else {
      const next = options
        .filter((e) => e !== foe && dist(e, spot) < 180)
        .sort((a, b) => dist(a, spot) - dist(b, spot) || a.uid - b.uid)[0];
      const landing = next
        ? { x: next.x, y: next.y }
        : offsetAt(spot, angle(origin, spot), dist(origin, spot) * 0.4);
      arc(spot, landing, 0.6, 0.3, delay + 0.45, 30, s.knockback * 0.7);
    }
  }
}
function wheelTrail(k, dt) {
  const up = p.evolved.trail;
  const gap = up ? 18 : 22;
  const walking = p.moving && !p.hidden;
  if (walking && (!p.lastTrail || dist(p, p.lastTrail) >= gap)) {
    const s = attackStats('trail');
    curses.cast();
    if (p.talent) familyKits.event('cast','trail',s);
    p.lastTrail = { x: p.x, y: p.y };
    zones.push({ ...p.lastTrail, life: s.duration, k, cd: 0, s, r: (up ? 22 : 18) * s.area });
  }
  if (up) {
    // O avanço real conta até numa curva fechada. Parar retém no máximo meia carga.
    const prev = p.flamePosition;
    p.flamePosition = walking ? { x: p.x, y: p.y } : null;
    if (!walking) p.flameSteps = Math.min(150, p.flameSteps || 0);
    else {
      const s = zones.at(-1)?.s || attackStats('trail');
      if (prev) p.flameSteps = (p.flameSteps || 0) + Math.min(34, dist(p, prev));
      if (p.flameSteps >= 300) {
        p.flameSteps %= 300;
        earlyRing('trail', k, 16, 100 * s.area, 0.22, (e, z) => moveImpact('trail', s, k, e, z, 1, k, 160), {
          fixed: true,
        });
      }
      if (!(p.wheelAura > clock)) {
        p.wheelAura = clock + 0.3;
        earlyRing('trail', k, 30 * s.area, 30 * s.area, 0.3, (e, z) => moveImpact('trail', s, k, e, z), {
          touch: (e, z) => p.moving && !p.hidden && dist(e, z) <= z.r + e.r,
        });
      }
    }
  }
  for (const z of zones) {
    z.life -= dt;
    z.cd -= dt;
    if (z.life <= 0 || z.cd > 0) continue;
    z.cd = up ? 0.35 : 0.4;
    hitProps(z.x, z.y, z.r);
    for (const e of en)
      if (e.hp > 0 && dist(e, z) < e.r + z.r && !(e.hot > clock)) {
        moveImpact('trail', z.s, z.k, e, z);
        e.hot = clock + z.cd - 0.01;
      }
  }
  zones = zones.filter((z) => z.life > 0);
}
function auto(target, dt) {
  const k = partners.element('basic'),
    m = p.moves;
  if (m.basic && target && p.cd <= 0 && !p.cast?.fire) {
    const s = attackStats('basic'),
      up = !!p.evolved.basic;
    p.cd = s.cooldown;
    attack(p, angle(p, target), p.cd, () => basicVolley(k, target, s, up), 'basic');
  }
  tickPatches();
  runTechniques(target);
  updateFire(dt);
  extraAttacks(dt, target);
  if (m.dragon && target && p.dragon <= 0) castAs('dragon', () => dragonBreath(target));
  if (p.roar) tickDragonRoar();
  if (m.ball && target && p.ball <= 0) {
    const s = attackStats('ball');
    if (opening() === 'ball' && !p.cast) attack(p, angle(p, target), s.cooldown, () => {}, 'ball');
    sfx('kick', 200);
    p.ball = s.cooldown;
    curses.cast();
    if (p.talent) familyKits.event('cast','ball',s,target);
    const ballType = partners.element('ball');
    fireBallVolley(ballType, s);
    echoCast('ball', () => fireBallVolley(ballType, { ...s, damage: s.damage * 0.5 }));
  }
  if (m.trail) wheelTrail(partners.element('trail'), dt);
  if (m.orbit) orbitHits(partners.element('orbit'));
}
function fireBlastStar(s, key = 'orbit', aim = p.angle) {
  const targets = earlyTargets(s.amount, 460);
  for (let i = 0; i < s.amount; i++) {
    const center = targets[i] || offsetAt(p, aim + (runRandom() - 0.5) * 2, 160);
    const delay = 0.42 + i * 0.12;
    const spot = movePoint(center);
    earlyField(key, 1, 'flame', spot, 44 * s.area, 0.09, (e, z) => moveImpact(key, s, 1, e, z), {
      delay, pool: true, fireOrigin: { x: p.x, y: p.y - 16 },
    });
    for (let arm = 0; arm < 5; arm++)
      for (let j = 1; j <= 2; j++) {
        const at = offsetAt(center, (arm * TAU) / 5 - Math.PI / 2, 30 * s.area * j);
        at.y = center.y + (at.y - center.y) * 0.8;
        earlyField(
          key,
          1,
          'flame',
          at,
          16 * s.area,
          s.duration - 0.035 * j,
          (e, z) => moveImpact(key, s, 1, e, z, 0.5),
          { delay: delay + 0.035 * j, interval: 0.5, pool: true },
        );
      }
  }
}
function surfWaves(s, key = 'orbit', aim = p.angle) {
  for (let i = 0; i < s.amount; i++) {
    const dir = aim + (i * TAU) / s.amount;
    // A frente curva usa sete discos que compartilham uma lista de colisões.
    const hits = new WeakMap();
    for (let j = -3; j <= 3; j++) {
      const off = j / 6;
      const side = offsetAt(p, dir + Math.PI / 2, off * 208 * s.area);
      const start = offsetAt(side, dir, 20 + 18 * s.area * (1 - 4 * off * off));
      start.y -= 12;
      earlyField(
        key,
        2,
        'drop',
        start,
        26 * s.area,
        s.duration,
        (e, z) => moveImpact(key, s, 2, e, z),
        {
          delay: i * 0.1,
          hits,
          pool: true,
          surfPart: j,
          motion: (z, t) => Object.assign(z, offsetAt(start, dir, t * 460)),
        },
      );
    }
  }
}
function orbitHits(k) {
  const up = !!p.evolved.orbit;
  if (!p.orbitState || p.orbitState.up !== up || clock >= p.orbitState.until) {
    const s = attackStats('orbit');
    curses.cast();
    if (p.talent) familyKits.event('cast','orbit',s);
    const state = (p.orbitState = {
      ...s,
      up,
      until: clock + s.cooldown,
      active: clock + s.duration,
      hits: [],
    });
    if (up) return k === 2 ? surfWaves(s) : fireBlastStar(s);
    echoCast('orbit', () => {
      state.echoEnd = clock + s.duration;
    });
  }
  if (up) return;
  const s = p.orbitState;
  if (k === 2) {
    const r = orbitRadius();
    hitProps(p.x, p.y, r);
    for (const e of en)
      if (e.hp > 0 && dist(e, p) < r + e.r && !(e.lastOrb > clock)) {
        e.lastOrb = clock + s.cooldown;
        moveImpact('orbit', s, k, e, p);
      }
    return;
  }
  for (let j = 0; j < orbCount(); j++) {
    const pos = offsetAt(p, orbAngle(j), orbitRadius(j));
    const mul = j >= s.amount && !outerOrb(j) ? 0.5 : 1;
    const hits = (s.hits[j] ??= new WeakMap());
    const radius = 14 * s.area;
    if (hasPath('orbit', 'trail')) pathPatch('orbit', pos, s.damage * mul, k, k, s);
    hitProps(pos.x, pos.y, radius);
    for (const e of en)
      if (e.hp > 0 && dist(e, pos) < e.r + radius && !(hits.get(e) > clock)) {
        hits.set(e, clock + 0.45);
        moveImpact('orbit', s, k, e, pos, mul);
      }
  }
}
function orbCount() {
  const s = p.orbitState;
  if (!s || s.up) return 0;
  if (partners.element('orbit') === 2) return Math.max(2, s.amount);
  if (s.active <= clock) return 0;
  return s.amount * (1 + Number(hasPath('orbit', 'twin')) + Number(s.echoEnd > clock));
}
function outerOrb(j) {
  return j >= p.orbitState?.amount && j < p.orbitState.amount * 2 && hasPath('orbit', 'twin');
}
function orbAngle(j) {
  const n = partners.element('orbit') === 2 ? orbCount() : p.orbitState.amount;
  const speed = p.orbitState.speed || 3.4;
  return (
    clock * speed * (outerOrb(j) ? -0.8 : 1) +
    (j * TAU) / Math.max(1, n) +
    (j >= n && !outerOrb(j) ? Math.PI / n : 0)
  );
}
function orbitRadius(j = 0) {
  const r = (partners.element('orbit') === 2 ? 68 : 72) * (p.orbitState?.area || 1);
  return r * (outerOrb(j) ? 1.65 : 1);
}
function coldWave(rank, offset, key = 'ice', s = attackStats(key, rank), up = p.evolved[key]) {
  if (up) {
    const options = earlyTargets(Infinity, 300).filter((e) => inFieldView(e));
    for (let i = 0; i < s.amount; i++) {
      const target = earlyAim(options) || offsetAt(p, runRandom() * TAU, runRandom() * 300);
      const spot = { x: target.x + (runRandom() - 0.5) * 24, y: target.y + (runRandom() - 0.5) * 16 };
      const delay = 0.38 + i * 0.07;
      earlyDrop(key, 2, 'star', spot, 26 * s.area, delay, (e, z) => moveImpact(key, s, 2, e, z, 1, 9));
      earlyField(
        key,
        2,
        'star',
        spot,
        14 * s.area,
        s.duration - 0.12,
        (e, z) => moveImpact(key, s, 2, e, z, 0.35, 9, 0),
        { delay: delay + 0.12, pool: true, interval: 0.6 },
      );
    }
    return;
  }
  const n = s.amount * (hasPath(key, 'rear') ? 2 : 1);
  for (let i = 0; i < n; i++) {
    const dir = shotAngle(offset + (i >= s.amount ? Math.PI : 0), i % s.amount, s.amount, 0.32);
    const b = attackShot(p, dir, 2, s, 10, 9, key, i);
    if (b.halo !== undefined) continue;
    b.drag = 3.4;
    b.repeat = 0.5;
    b.len = s.duration;
    b.nextHits ??= new Map();
  }
}
