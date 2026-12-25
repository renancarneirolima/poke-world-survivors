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
    damage: [8, [3, 3], [4, 0, -1], [7, 4, 0]],
    cooldown: [0.75, [5, -0.1], [7, 0, 0.1]],
    amount: [1, [2, 1], [6, 1], [8, 1]],
    speed: [290, [4, -60, 0]],
    pierce: [2, [4, 1, 0], [8, 2]],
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
    pierce: 1,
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
    pierce: 1,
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
function attackStats(key, rank = p.moves[key] ?? 1, up = !!p.evolved[key], preview) {
  if (key === 'fusion') return fusionStatsFor(rank);
  const id = moveVariant(key);
  const row = moveTuning[(up ? 'super' : '') + id];
  if (!row) throw Error('Golpe sem parâmetros: ' + id);
  const stage = up ? Math.max(1, rank - 7) : Math.max(1, rank);
  const stats = { area: 1, amount: 1, duration: 1, pierce: Infinity, speed: 0 };
  const branch4 = forkChoices(key, 4)[1][0],
    branch7 = forkChoices(key, 7)[1][0];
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
  stats.damage = Math.max(0, stats.damage) * moveAffinity(id, row, up);
  stats.amount = Math.max(1, stats.amount) + (p.amount || 0);
  stats.area = Math.max(0.35, stats.area) * areaScale();
  const minimum = ['quick', 'turn', 'self'].includes(key) ? 1.5 : 0.1;
  stats.cooldown = Math.max(minimum, stats.cooldown * paceOf());
  stats.duration *= durationScale();
  if (stats.status) {
    stats.chance = Math.min(1, stats.chance + (stats.statusChance || 0) + (p.crown || 0) * .06 + passiveStat('statusChance') + fusionStatusBonus());
    stats.time *= durationScale();
    if (['burn','poison','seed'].includes(stats.status))
      stats.power *= 1 + (stats.statusDamage || 0) + passiveStat('statusDamage');
  }
  return stats;
}
function attackStatus(e, s, hit) {
  if (!s.status || e.hp <= 0 || runRandom() >= s.chance) return;
  if (s.status === 'mark' || s.status === 'weaken') setModifier(e, s);
  if (s.status === 'slow') slowFoe(e, s.time, s.power);
  if (s.status === 'freeze') freezeFoe(e, s.time);
  if (s.status === 'paralysis') paralyzeFoe(e, s.time);
  if (s.status === 'confuse') confuseFoe(e, s.time);
  if (s.status === 'burn' || s.status === 'poison')
    addDot(e, +(s.status === 'burn'), s.time, hit * s.power * 0.5);
}
// Um disparo empurra na direção do impacto. O próximo acerto só substitui
// o impulso se ainda tiver força para vencer o deslocamento restante.
function knockBack(e, direction, force) {
  if (!force || e.hp <= 0 || p.training || e.brace || e.dash || e.legend?.opens > clock) return;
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
function attackShot(o, a, k, s, r, tag = k, key = 'basic') {
  shoot(o, a, k, s.damage, s.speed * shotScale, r * s.area, s.pierce);
  const b = shots.at(-1);
  b.impact = (e) => {
    pathHit(key, e, b.d, k, tag, false, b, b);
    attackStatus(e, s, b.d);
    if (b.wave) waterImpact(e, b, s);
    else knockBack(e, b.angle, s.knockback);
  };
  return prepareShot(b, key, tag, s);
}
function shotAngle(a, j, count, step) {
  // Em leques pares, alinhe um dos dois tiros internos com o alvo.
  // O padrão circular conserva a distribuição original.
  if (j === count / 2 && count * Math.abs(step) < TAU) return a;
  return a + (j - (count - 1) / 2) * step;
}
function basicVolley(k, target, s, up, echo = false) {
  if (!echo) echoCast('basic', () => basicVolley(k, target, { ...s, damage: s.damage * 0.5 }, up, true));
  if (up) sfx(['whirl', 'heatWave', 'splash'][k], 250);
  const foe = target.hp > 0 ? target : nearest(p) || target;
  const a = angle(p, foe);
  const n = s.amount,
    wave = k === 2 ? {} : null;
  function fire(j, rear = false) {
    if (!p.moves.basic) return;
    let dir = rear
      ? shotAngle(a + Math.PI, j, n, k === 1 ? 0.2 : 0.45)
      : k === 2
        ? a + (runRandom() - 0.5) * 0.16
        : shotAngle(a, j, n, k === 1 ? 0.2 : 0.45);
    const shot = attackShot(p, dir, k, s, up ? 9 : [8, 6, 7][k]);
    if (wave) shot.wave = wave;
    if (k === 0) {
      if (!up) shot.returnAt = 0.67;
      shot.len = 2.2 * s.duration;
    } else shot.len = k === 1 ? 1.6 : 0.9;
    if (shot.seeking && !rear) shot.target = foe;
    if (up) {
      shot.ultimate = true;
      shot.turn = j % 2 ? 1 : -1;
      if (k === 2) {
        shot.vx = Math.cos(dir) * 540;
        shot.vy = Math.sin(dir) * 540;
      }
    }
  }
  if (up && k === 1 && hasPath('basic', 'rear')) fire(0, true);
  if (up && k === 1) return igniteJet(a, foe, s);
  multiple(n, k === 2 ? 0.08 : 0, (i) => {
    fire(i);
    if (hasPath('basic', 'rear')) fire(i, true);
  });
  burst(p.x + 17 * Math.cos(a), p.y + 17 * Math.sin(a), k, 6, 3);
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
function auto(target, dt) {
  const k = starter % 3,
    m = p.moves;
  if (m.basic && target && p.cd <= 0 && !p.cast?.fire) {
    const s = attackStats('basic'),
      up = !!p.evolved.basic;
    p.cd = s.cooldown;
    attack(p, angle(p, target), p.cd, () => basicVolley(k, target, s, up));
  }
  tickPatches();
  runTechniques(target);
  updateFire(dt);
  extraAttacks(dt, target);
  if (m.dragon && target && p.dragon <= 0) dragonBreath(target);
  if (p.roar) tickDragonRoar();
  if (m.ball && target && p.ball <= 0) {
    const s = attackStats('ball');
    if (opening() === 'ball' && !p.cast) attack(p, angle(p, target), s.cooldown, () => {});
    sfx('kick', 200);
    p.ball = s.cooldown;
    const toss = (power) =>
      multiple(s.amount, 0.12, () => {
        if (!p.moves.ball) return;
        const choices = nearby(Infinity, p, 170 * shotScale);
        const foe = choices[Math.floor(runRandom() * choices.length)] || nearest(p);
        if (!foe) return;
        const dir = angle(p, foe);
        shoot(p, dir, k, power, Math.max(0, dist(p, foe) - 12) / 0.45, 10, 1, 0.45);
        const b = shots.at(-1);
        b.radius = (20 * shotScale * s.area) / areaScale();
        b.scatter = p.evolved.ball;
        b.knockback = s.knockback;
        b.ballStats = s;
      });
    toss(s.damage);
    echoCast('ball', () => toss(s.damage * 0.5));
  }
  if (m.trail && p.moving && (!p.lastTrail || dist(p, p.lastTrail) >= 11 * shotScale)) {
    const s = attackStats('trail');
    p.lastTrail = { x: p.x, y: p.y };
    zones.push({
      ...p.lastTrail,
      life: s.duration,
      k,
      cd: 0,
      s,
      r: 9 * shotScale * s.area,
    });
  }
  for (const z of zones) {
    z.life -= dt;
    z.cd -= dt;
    if (z.life <= 0 && p.evolved.trail) explode(z.x, z.y, 37 * z.s.area, z.s.damage, z.k);
    if (z.cd > 0) continue;
    z.cd = 0.4;
    hitProps(z.x, z.y, z.r);
    for (const e of en)
      if (e.hp > 0 && dist(e, z) < e.r + z.r && !(e.hot > clock)) {
        pathHit('trail', e, z.s.damage, z.k, z.k, false, z, z);
        attackStatus(e, z.s, z.s.damage);
        e.hot = clock + 0.39;
      }
  }
  zones = zones.filter((z) => z.life > 0);
  if (m.orbit) orbitHits(k);
}
function orbitHits(k) {
  if (!p.orbitState || clock >= p.orbitState.until) {
    const s = attackStats('orbit');
    const state = (p.orbitState = { ...s, until: clock + s.cooldown, active: clock + s.duration });
    echoCast('orbit', () => {
      state.echoEnd = clock + s.duration;
    });
  }
  const s = p.orbitState;
  const radius = orbitRadius();
  if (k === 2) {
    hitProps(p.x, p.y, radius);
    for (const e of en)
      if (e.hp > 0 && dist(e, p) < radius + e.r && !(e.lastOrb > clock)) {
        e.lastOrb = clock + s.cooldown;
        pathHit('orbit', e, s.damage, k, k, false, p, s);
        knockBack(e, angle(p, e), s.knockback);
        attackStatus(e, s, s.damage);
      }
    return;
  }
  for (let j = 0; j < orbCount(); j++) {
    const a = orbAngle(j),
      radius = orbitRadius(j),
      copy = j >= s.amount && !outerOrb(j),
      pos = { x: p.x + radius * Math.cos(a), y: p.y + radius * Math.sin(a) };
    const d = copy ? s.damage * 0.5 : s.damage;
    if (hasPath('orbit', 'trail')) pathPatch('orbit', pos, d, k, k, s);
    hitProps(pos.x, pos.y, 11 * s.area);
    const timer = j >= s.amount ? 'lastOrbCopy' : 'lastOrb';
    for (let e of en)
      if (e.hp > 0 && dist(e, pos) < e.r + 11 * s.area && !(e[timer] > clock)) {
        e[timer] = clock + 0.45;
        pathHit('orbit', e, d, k, k, false, pos, s);
        knockBack(e, angle(p, e), s.knockback);
        attackStatus(e, s, d);
      }
  }
}
function orbCount() {
  const s = p.orbitState;
  if (!s) return 0;
  if (starter % 3 === 2) return Math.max(2, s.amount);
  if (s.active <= clock) return 0;
  return s.amount * (1 + Number(hasPath('orbit', 'twin')) + Number(s.echoEnd > clock));
}
function outerOrb(j) {
  return j >= p.orbitState?.amount && j < p.orbitState.amount * 2 && hasPath('orbit', 'twin');
}
function orbAngle(j) {
  const n = starter % 3 === 2 ? orbCount() : p.orbitState.amount;
  const speed = p.orbitState.speed || 3.4;
  return (
    clock * speed * (outerOrb(j) ? -0.8 : 1) +
    (j * TAU) / Math.max(1, n) +
    (j >= n && !outerOrb(j) ? Math.PI / n : 0)
  );
}
function orbitRadius(j = 0) {
  const r = 57 * (p.orbitState?.area || 1) + (p.evolved.orbit ? 26 + 25 * Math.sin(clock * 3) : 0);
  return r * (outerOrb(j) ? 1.65 : 1);
}

function coldWave(rank, offset, enhanced) {
  const s = attackStats('ice', rank);
  const n = s.amount * (hasPath('ice', 'rear') ? 2 : 1);
  for (let i = 0; i < n; i++) {
    const dir = shotAngle(offset + (i >= s.amount ? Math.PI : 0), i % s.amount, s.amount, 0.32);
    const b = attackShot(p, dir, 2, { ...s, speed: s.speed || 180 }, 5, 9, 'ice');
    b.freeze = enhanced ? 2 : 1;
    b.len = s.duration;
  }
}
