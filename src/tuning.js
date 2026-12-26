// Ajustes da partida. Salve o arquivo, rode node build.cjs e reabra o HTML.
// Atributos individuais de parceiros, selvagens e chefes ficam em balance.js.

// Antes dos bônus da família. Distâncias em pixels do mapa e tempo em segundos.
const baseHp = 100;
const baseWalk = 68;
const basePickup = 30;

// Níveis das três formas. Mantenha o primeiro em 1 e os demais em ordem crescente.
const formLevels = [1, 12, 28];
// Custo do primeiro nível e aumentos por nível até o 20, até o 40 e a partir do 41.
const xpCurve = { start: 5, early: 9, middle: 15, late: 25 };

// As cartas shiny dão uma escolha extra. As raras podem dar dois níveis.
const shinyCardOdds = 1 / 64;
const rareCardOdds = 0.1;

// Dash de fogo. O motor usa duas unidades internas por pixel do mapa.
const DASH_TIME = 0.3;
const DASH_LENGTH = 148;
const DASH_RADIUS = 93;
const DASH_CD = 10;
const DASH_CLAW_STEP = 0.6; // 10 s sem Quick Claw, 7 s no quinto nível.
const legendShinyChance = 0.1;

// Nas tabelas de dificuldade, a ordem é Fácil, Normal, Difícil e Pesadelo.
// life, hit e speed ajustam PV, dano e velocidade. rate ajusta a taxa e o limite.
// ramp controla o aumento com o tempo. heal altera a cura e inv é a proteção após dano.
// Resistência ao empurrão ao fim da partida. Cresce desde os 5 min.
const finalPushResistance = [2.5, 3, 3.5, 4];
// Bônus exclusivo de PV, dano e geração dos selvagens. Não afeta chefes nem armadilhas.
const wildBoost = 1.16;
const difficultySettings = [
  { wild: 1, life: 1, hit: 1, rate: 1, speed: 1, ramp: 1, heal: 1, inv: 0.45 },
  { wild: wildBoost, life: 1.4, hit: 1.45, rate: 1.25, speed: 1.1, ramp: 1.12, heal: 1, inv: 0.36 },
  { wild: wildBoost, life: 1.8, hit: 2, rate: 1.5, speed: 1.2, ramp: 1.25, heal: 0.5, inv: 0.27 },
  { wild: wildBoost, life: 2.2, hit: 2.5, rate: 1.75, speed: 1.3, ramp: 1.38, heal: 0.4, inv: 0.225 },
];

// Crescimento por minuto. Os valores extra somam-se ao crescimento após afterMinute.
const wildGrowth = { life: 0.24, hit: 0.07, afterMinute: 8, extraLife: 0.6, extraHit: 0.12 };
const wildShinyDenominator = 450; // Chance base de 1 em 450.

// Cada linha contém o fim da etapa em segundos, a taxa por segundo e o limite de selvagens.
// Mantenha os tempos em ordem crescente e a última etapa com Infinity.
const stages = [
  [60, 1.4, 40],
  [120, 2.2, 70],
  [180, 3, 100],
  [300, 3.6, 130],
  [420, 4.2, 160],
  [600, 5, 200],
  [780, 7, 250],
  [Infinity, 9, 300],
];

// As linhas seguem as etapas acima. Cada número é a faixa de força de uma espécie.
// newSlots indica quantas vagas de cada etapa são reservadas a espécies novas.
const stageGrades = [
  [1, 1, 1],
  [1, 1, 1, 2],
  [1, 2, 2, 2],
  [1, 2, 2, 2, 3],
  [2, 3, 3, 3, 3],
  [3, 3, 4, 4],
  [3, 4, 4, 4, 5],
  [4, 4, 5, 5],
];
const newSlots = [3, 2, 2, 2, 3, 2, 2, 2];

// Cada evento tem instante, tipo, quantidade e faixa. O quinto campo fixa uma espécie.
// swarm atravessa a tela e ring cerca o jogador.
const waveEvents = [
  [75, 'swarm', 16, 1],
  [165, 'swarm', 24, 1],
  [240, 'ring', 28, 2],
  [270, 'ring', 10, null, 100],
  [390, 'swarm', 36, 1],
  [480, 'ring', 30, 3],
  [540, 'swarm', 40, 1],
  [660, 'ring', 40, 3],
  [810, 'swarm', 60, 1],
];

// Aumentos máximos sob pressão. near aproxima o ponto de entrada dos selvagens.
// period é o intervalo entre eventos extras quando a pressão está no máximo.
const tensionGains = [
  { rate: 0.25, cap: 0.05, near: 0.5, speed: 0.05, elite: 0.05, period: 60 },
  { rate: 0.6, cap: 0.1, near: 0.75, speed: 0.12, elite: 0.12, period: 30 },
  { rate: 1.5, cap: 0.15, near: 1, speed: 0.2, elite: 0.2, period: 20 },
  { rate: 1.75, cap: 0.18, near: 1, speed: 0.23, elite: 0.24, period: 16 },
];

// Alfas. interval é a espera mínima e quiet cobre os primeiros segundos de um chefe.
// max limita quantos Alfas convivem. Os outros valores multiplicam PV, dano e investida.
const firstAlphaTime = 240;
const alphaRules = [
  { interval: 85, quiet: 45, max: 1, hp: 1, damage: 1.2, charge: 1 },
  { interval: 75, quiet: 30, max: 1, hp: 1, damage: 2, charge: 1.4 },
  { interval: 60, quiet: 0, max: 2, hp: 0.7, damage: 2, charge: 1.6 },
  { interval: 50, quiet: 0, max: 2, hp: 0.75, damage: 2.1, charge: 1.7 },
];
