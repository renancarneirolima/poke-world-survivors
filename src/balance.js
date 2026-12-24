// Atributos e parâmetros numéricos. Origem e unidades em MAPA-E-ITENS.md.
// Tipos por forma e acréscimos cumulativos a cada evolução.
// prettier-ignore
const partnerStats = {
  1: [[[0,4],[0,4],[0,4]],[{"regen":0.4,"maxHp":10.0},{"maxHp":30.0,"regen":0.4,"might":0.08},{"maxHp":45.0,"regen":0.6,"might":0.15,"area":0.15}]],
  4: [[[1],[1],[1,5]],[{"might":0.15,"maxHp":-10.0},{"maxHp":25.0,"might":0.1,"speed":3.0},{"maxHp":40.0,"might":0.2,"speed":6.0,"area":0.1}]],
  7: [[[2],[2],[2]],[{"maxHp":20.0,"armor":1.0,"speed":-3.0},{"maxHp":35.0,"armor":1.0,"might":0.05},{"maxHp":50.0,"armor":2.0,"might":0.15,"amount":1.0}]],
  152: [[[0],[0],[0]],[{"maxHp":25.0,"regen":0.3,"speed":-4.0,"might":-0.05},{"maxHp":30.0,"regen":0.3,"area":0.05},{"maxHp":55.0,"regen":0.7,"armor":1.0,"area":0.15}]],
  155: [[[1],[1],[1]],[{"area":0.15,"duration":0.15,"maxHp":-5.0},{"maxHp":25.0,"might":0.08,"area":0.1},{"maxHp":40.0,"might":0.18,"area":0.15,"speed":4.0}]],
  158: [[[2],[2],[2]],[{"might":0.12,"armor":1.0,"speed":-2.0},{"maxHp":30.0,"might":0.1,"armor":1.0},{"maxHp":50.0,"might":0.22,"armor":1.0,"speed":3.0}]],
  252: [[[0],[0],[0]],[{"speed":10.0,"cooldown":-0.06,"maxHp":-15.0},{"maxHp":20.0,"speed":4.0,"cooldown":-0.04},{"maxHp":35.0,"speed":6.0,"might":0.15,"cooldown":-0.06}]],
  255: [[[1],[1,11],[1,11]],[{"might":0.1,"speed":4.0,"maxHp":-5.0},{"maxHp":25.0,"might":0.12,"speed":3.0},{"maxHp":40.0,"might":0.25,"speed":4.0}]],
  258: [[[2],[2,12],[2,12]],[{"maxHp":30.0,"armor":1.0,"speed":-5.0},{"maxHp":35.0,"armor":1.0,"might":0.05},{"maxHp":60.0,"armor":2.0,"might":0.12,"area":0.1}]],
  387: [[[0],[0],[0,12]],[{"maxHp":40.0,"armor":2.0,"speed":-9.0,"cooldown":0.05},{"maxHp":40.0,"armor":1.0,"might":0.05},{"maxHp":70.0,"armor":2.0,"might":0.15,"area":0.2}]],
  390: [[[1],[1,11],[1,11]],[{"speed":8.0,"cooldown":-0.08,"maxHp":5.0},{"maxHp":25.0,"speed":3.0,"might":0.1},{"maxHp":35.0,"speed":5.0,"might":0.2,"cooldown":-0.06}]],
  393: [[[2],[2],[2,15]],[{"armor":1.0,"might":0.05,"projectileSpeed":0.1},{"maxHp":30.0,"armor":1.0,"might":0.06},{"maxHp":45.0,"armor":2.0,"might":0.16,"area":0.1}]],
  495: [[[0],[0],[0]],[{"speed":6.0,"cooldown":-0.05,"magnet":12.0},{"maxHp":25.0,"speed":3.0,"cooldown":-0.04},{"maxHp":40.0,"speed":5.0,"might":0.14,"area":0.1}]],
  498: [[[1],[1,11],[1,11]],[{"maxHp":25.0,"might":0.08,"speed":-4.0},{"maxHp":30.0,"might":0.08},{"maxHp":55.0,"might":0.2,"armor":1.0}]],
  501: [[[2],[2],[2]],[{"might":0.06,"armor":1.0},{"maxHp":30.0,"might":0.08,"area":0.05},{"maxHp":45.0,"might":0.18,"armor":1.0,"area":0.1}]],
  650: [[[0],[0],[0,11]],[{"maxHp":15.0,"armor":1.0,"speed":-6.0},{"maxHp":35.0,"armor":1.0,"might":0.05},{"maxHp":60.0,"armor":2.0,"might":0.15,"area":0.1}]],
  653: [[[1],[1],[1,13]],[{"area":0.1,"duration":0.2,"might":0.05,"maxHp":5.0},{"maxHp":20.0,"might":0.1,"area":0.05},{"maxHp":35.0,"might":0.2,"area":0.15,"cooldown":-0.05}]],
  656: [[[2],[2],[2,14]],[{"speed":12.0,"projectileSpeed":0.15,"maxHp":-5.0},{"maxHp":20.0,"speed":4.0,"might":0.08},{"maxHp":30.0,"speed":6.0,"might":0.2,"amount":1.0}]],
  722: [[[0,5],[0,5],[0,7]],[{"projectileSpeed":0.1,"magnet":15.0,"might":0.05},{"maxHp":25.0,"might":0.08,"projectileSpeed":0.05},{"maxHp":40.0,"might":0.18,"projectileSpeed":0.1,"amount":1.0}]],
  725: [[[1],[1],[1,14]],[{"might":0.12,"maxHp":5.0,"speed":-2.0},{"maxHp":30.0,"might":0.1,"armor":1.0},{"maxHp":55.0,"might":0.22,"armor":1.0}]],
  728: [[[2],[2],[2,18]],[{"regen":0.25,"area":0.1,"duration":0.1},{"maxHp":25.0,"regen":0.3,"area":0.05},{"maxHp":40.0,"regen":0.5,"might":0.15,"area":0.1}]],
  810: [[[0],[0],[0]],[{"area":0.15,"maxHp":10.0,"cooldown":0.03},{"maxHp":30.0,"might":0.08,"area":0.05},{"maxHp":50.0,"might":0.18,"area":0.15,"armor":1.0}]],
  813: [[[1],[1],[1]],[{"speed":10.0,"might":0.08,"maxHp":-15.0},{"maxHp":25.0,"speed":3.0,"might":0.1},{"maxHp":35.0,"speed":5.0,"might":0.22,"area":0.1}]],
  816: [[[2],[2],[2]],[{"projectileSpeed":0.25,"might":0.1,"maxHp":-15.0,"speed":-2.0},{"maxHp":20.0,"might":0.1,"projectileSpeed":0.1},{"maxHp":35.0,"might":0.22,"projectileSpeed":0.15,"amount":1.0}]],
  906: [[[0],[0],[0,14]],[{"cooldown":-0.06,"growth":0.1,"maxHp":-5.0},{"maxHp":25.0,"might":0.08,"cooldown":-0.03},{"maxHp":35.0,"might":0.2,"speed":4.0,"cooldown":-0.05}]],
  909: [[[1],[1],[1,7]],[{"maxHp":30.0,"regen":0.15,"speed":-6.0},{"maxHp":35.0,"might":0.08,"regen":0.15},{"maxHp":60.0,"might":0.18,"regen":0.3,"area":0.1}]],
  912: [[[2],[2],[2,11]],[{"speed":6.0,"might":0.06,"duration":0.1},{"maxHp":25.0,"speed":3.0,"might":0.08},{"maxHp":40.0,"speed":5.0,"might":0.2,"cooldown":-0.05}]],
};

// Faixa, PV, dano, velocidade, XP, peso de encontro e tipos.
// prettier-ignore
const wildProfiles = {
  10: [1,10,4,35,1,1.0,[16]],
  16: [1,8,4,43,1,1.0,[10,5]],
  23: [2,18,8,41,1,1.0,[4]],
  25: [2,15,7,48,1,0.84,[8]],
  26: [5,50,11,40,4,0.48,[8]],
  27: [2,22,9,36,2,1.0,[12]],
  34: [5,60,11,38,5,0.35,[4,12]],
  35: [2,23,7,34,2,0.73,[18]],
  37: [2,18,7,43,1,0.84,[1]],
  41: [1,9,4,42,1,1.0,[4,5]],
  43: [2,20,8,32,2,1.0,[0,4]],
  45: [5,64,12,32,5,0.35,[0,4]],
  46: [2,19,9,29,1,0.84,[16,0]],
  50: [1,6,5,45,1,1.0,[12]],
  54: [2,19,7,41,1,0.84,[2]],
  58: [3,44,10,40,3,0.84,[1]],
  59: [5,59,11,39,5,0.48,[1]],
  63: [2,14,10,48,1,0.86,[13]],
  65: [5,48,14,41,4,0.38,[13]],
  66: [2,22,9,34,2,0.81,[11]],
  69: [2,17,9,36,1,1.0,[0,4]],
  72: [3,48,8,42,4,0.84,[2,4]],
  74: [2,21,9,26,2,1.0,[17,12]],
  77: [4,47,12,41,4,0.84,[1]],
  86: [2,24,6,38,2,0.84,[2]],
  88: [2,24,9,29,2,0.84,[4]],
  90: [2,18,8,36,1,0.84,[2]],
  92: [2,14,10,46,1,0.84,[7,4]],
  94: [5,49,14,40,4,0.35,[7,4]],
  98: [2,16,10,40,1,0.93,[2]],
  102: [2,23,7,36,2,0.54,[0,13]],
  104: [2,23,6,34,2,0.84,[12]],
  109: [3,49,10,33,4,0.84,[4]],
  111: [3,62,12,28,5,0.64,[12,17]],
  114: [4,57,13,36,4,0.35,[0]],
  116: [2,16,8,42,1,0.93,[2]],
  120: [3,38,10,45,3,0.93,[2]],
  121: [5,54,11,41,4,0.42,[2,13]],
  126: [5,53,11,39,4,0.35,[1]],
  167: [1,9,5,29,1,1.0,[16,4]],
  170: [3,55,9,42,4,0.84,[2,8]],
  177: [2,16,8,50,1,0.84,[13,5]],
  179: [2,21,8,34,2,0.95,[8]],
  187: [1,9,4,41,1,1.0,[0,5]],
  200: [4,53,11,40,4,0.35,[7]],
  215: [4,49,12,43,4,0.42,[14,9]],
  218: [1,9,6,24,1,0.84,[1]],
  220: [1,9,5,36,1,0.93,[9,12]],
  228: [3,39,12,41,3,0.64,[14,1]],
  231: [3,64,10,34,5,0.64,[12]],
  239: [3,38,10,46,3,0.35,[8]],
  240: [3,37,10,45,3,0.35,[1]],
  246: [2,20,8,37,2,0.35,[17,12]],
  278: [2,16,7,53,1,0.84,[2,5]],
  309: [2,16,8,43,1,0.64,[8]],
  322: [2,20,8,34,2,1.0,[1,12]],
  337: [4,62,12,38,5,0.35,[17,13]],
  355: [2,22,6,29,2,0.84,[7]],
  360: [1,14,3,26,1,0.65,[13]],
  361: [2,20,7,40,2,0.84,[9]],
  363: [2,25,7,29,2,1.0,[9,2]],
  403: [1,8,5,35,1,0.95,[8]],
  420: [2,21,8,34,2,0.84,[0]],
  436: [2,29,5,28,2,1.0,[15,13]],
  459: [3,52,10,34,4,0.64,[0,9]],
  595: [2,19,7,43,1,0.84,[16,8]],
  613: [2,19,8,36,1,0.64,[9]],
  712: [2,23,8,31,2,0.84,[9]],
  100: [2,20,9,50,2,1,[8]],
  81: [2,26,8,34,3,1,[8,15]],
  95: [3,60,8,42,5,0.35,[17,12]],
};

const bossProfiles = {
  614: [0, 1100, 18, 38, 50, 1, [9]],
  143: [0, 2800, 24, 30, 90, 1, [10]],
  144: [0, 5200, 26, 46, 150, 1, [9, 5]],
  145: [0, 8000, 30, 50, 200, 1, [8, 5]],
  146: [0, 11500, 34, 54, 250, 1, [1, 5]],
  150: [0, 22000, 45, 62, 0, 1, [13]],
  493: [0, 300000, 90, 60, 0, 1, [10]],
};
const unitScale = 142 / 68;
const difficultySettings = [
  { life: 1, hit: 1, rate: 1, speed: 1, ramp: 1, heal: 1, inv: 0.5 },
  { life: 1.4, hit: 1.45, rate: 1.25, speed: 1.1, ramp: 1.12, heal: 1, inv: 0.4 },
  { life: 1.8, hit: 2, rate: 1.5, speed: 1.2, ramp: 1.25, heal: 0.5, inv: 0.3 },
];
function rules() {
  return difficultySettings[difficulty];
}
function statsAt(id, time, big = false, mode = rules(), roll = Math.random()) {
  const [grade, hp, hit, speed, xp, weight, types] = (big ? bossProfiles : wildProfiles)[id];
  const t = big ? 0 : time / 60;
  const early = Math.min(t, 8),
    late = t - early;
  const growth = Math.min(10000, 1.08 ** Math.max(t - 30, 0));
  const max = Math.round(hp * mode.life * growth * (1 + mode.ramp * (0.24 * t + 0.6 * late)));
  const contact = hit * growth * (1 + mode.ramp * (0.07 * t + 0.12 * late));
  const s = speed * unitScale * (0.92 + 0.16 * roll) * (big ? 1 : mode.speed);
  return { hp: max, max, contact, xp, s, types, grade };
}
// Ataque nas linhas, defesa nas colunas. Somar expoentes permite combinar tipos.
const typeTable = Array.from({ length: 19 }, () => new Int8Array(19));
function matchUp(type, strong, weak, immune = []) {
  for (const id of strong) typeTable[type][id] = 1;
  for (const id of weak) typeTable[type][id] = -1;
  for (const id of immune) typeTable[type][id] = -4;
}
matchUp(0, [2, 12, 17], [0, 1, 3, 4, 5, 15, 16]);
matchUp(1, [0, 9, 15, 16], [1, 2, 3, 17]);
matchUp(2, [1, 12, 17], [0, 2, 3]);
matchUp(3, [3], [15], [18]);
matchUp(4, [0, 18], [4, 7, 12, 17], [15]);
matchUp(5, [0, 11, 16], [8, 15, 17]);
matchUp(7, [7, 13], [14], [10]);
matchUp(8, [2, 5], [0, 3, 8], [12]);
matchUp(9, [0, 3, 5, 12], [1, 2, 9, 15]);
matchUp(10, [], [15, 17], [7]);
matchUp(11, [9, 10, 14, 15, 17], [4, 5, 13, 16, 18], [7]);
matchUp(12, [1, 4, 8, 15, 17], [0, 16], [5]);
matchUp(13, [4, 11], [13, 15], [14]);
matchUp(14, [7, 13], [11, 14, 18]);
matchUp(15, [9, 17, 18], [1, 2, 8, 15]);
matchUp(16, [0, 13, 14], [1, 4, 5, 7, 11, 15, 18]);
matchUp(17, [1, 5, 9, 16], [11, 12, 15]);
matchUp(18, [3, 11, 14], [1, 4, 15]);
const matchupScale = [0.5, 0.75, 1, 1.5, 2];
function typeFactor(tag, types) {
  if (!types || !typeTable[tag]) return 1;
  let score = 0;
  for (const type of types) score += typeTable[tag][type];
  return matchupScale[clamp(score, -2, 2) + 2];
}
