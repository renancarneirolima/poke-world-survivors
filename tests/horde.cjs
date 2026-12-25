// Medição local da separação em uma cena com 300 selvagens.
// A referência de custo visita todos os pares. Os dois métodos partem das mesmas posições.
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const source = ['balance', 'hordes']
  .map((name) => fs.readFileSync(path.join(__dirname, '../src/' + name + '.js'), 'utf8'))
  .join('\n');
const en = Array.from({ length: 300 }, (_, i) => ({ x: 0, y: 0, r: 11 + (i % 4), hp: 50 }));
const grid = vm.compileFunction(source + '\nreturn spreadHorde', ['en'])(en);
function reset() {
  for (let i = 0; i < en.length; i++) {
    en[i].x = (i % 20) * 29 + ((i * 19) % 17);
    en[i].y = Math.floor(i / 20) * 26 + ((i * 23) % 13);
  }
}
function allPairs() {
  for (let i = 1; i < en.length; i++) {
    const a = en[i];
    for (let j = 0; j < i; j++) {
      const b = en[j],
        dx = a.x - b.x,
        dy = a.y - b.y,
        r = a.r + b.r - 3,
        sq = dx * dx + dy * dy;
      if (sq >= r * r) continue;
      const k = 0.28 * (r / Math.sqrt(sq) - 1);
      a.x += dx * k;
      a.y += dy * k;
      b.x -= dx * k;
      b.y -= dy * k;
    }
  }
}
function measure(fn) {
  const start = performance.now();
  for (let n = 0; n < 200; n++) {
    reset();
    fn();
  }
  return (performance.now() - start) / 200;
}
const brute = [],
  cells = [];
for (let j = 0; j < 13; j++) {
  const times = j % 2 ? [measure(allPairs), measure(grid)] : [measure(grid), measure(allPairs)].reverse();
  if (j >= 2) {
    brute.push(times[0]);
    cells.push(times[1]);
  }
}
function median(a) {
  return +a.sort((a, b) => a - b)[5].toFixed(3);
}
console.log('300 selvagens · mediana em ms por passo', { pares: median(brute), grade: median(cells) });
