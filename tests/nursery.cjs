// O catálogo simulado deixa os testes da loja independentes da ordem dos parceiros.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = ['camp', 'base']
  .map((file) => fs.readFileSync(path.join(__dirname, '../src/' + file + '.js'), 'utf8'))
  .join('\n');
const memory = {
  raw: JSON.stringify({ money: 500000 }),
  getItem() {
    return this.raw;
  },
  setItem(key, value) {
    this.raw = value;
  },
};
const catalog = [
  [172, 66],
  [92],
  [147],
  [142],
  [],
  [140],
  [446],
  [607],
  [137],
  [10162],
  [479],
  [10103],
  [10229],
  [10253],
  [361],
];
const partners = {
  eggIds(i) {
    return catalog[i];
  },
  egg(i, rng, owned) {
    return catalog[i].find((id) => !owned[id]) || 0;
  },
  name(id) {
    return catalog.flat().includes(+id) ? 'Parceiro ' + id : '';
  },
};
const context = vm.createContext({
  partners,
  localStorage: memory,
  wildProfiles: { 10: [1] },
  bossProfiles: {},
  library: {},
  journalName: () => '',
  clamp: (v, l, h) => Math.max(l, Math.min(v, h)),
  progressAllowed: () => true,
  unitScale: 2,
  difficulty: 0,
  mapSeed: 1,
  clock: 0,
  kills: 0,
  endless: null,
  playback: null,
  tape: {},
  p: {},
});
vm.runInContext(source + '\nObject.assign(globalThis,{camp,campNursery,campCaptures});', context);
const { camp, campNursery, campCaptures } = context;
function walk(steps) {
  context.p = { x: 0, y: 0, lv: 1, greed: 0.18 };
  camp.start();
  assert.equal(context.p.greed, 1.18);
  context.p.expedition.distance = steps * 16 * context.unitScale;
  camp.finish(false);
  return camp.load();
}
camp.load();
assert.equal(camp.eggTiers.length, 14);
assert.equal((campNursery().match(/campAction\('buyEgg'/g) || []).length, 14);
for (const i of [-1, 4, 15, 0.5, '2']) assert(!camp.buyEgg(i));
for (const tier of camp.eggTiers) {
  const ids = partners.eggIds(tier);
  const start = camp.load().money;
  for (const id of ids) assert(camp.buyEgg(tier));
  const paid = start - camp.eggPrices[tier] * ids.length;
  assert.equal(camp.load().money, paid);
  assert(!camp.buyEgg(tier), 'Ovos na fila também contam para esgotar a categoria');
  assert.equal(camp.load().money, paid);
  assert.equal(walk(camp.eggSteps[tier] - 1).eggs[0].tier, tier);
  assert(!camp.hatch(0));
  assert.equal(walk(1).eggs[0].steps, camp.eggSteps[tier]);
  for (const id of ids) {
    assert(camp.hatch(0));
    const data = camp.load();
    assert.equal(data.lastHatch, id);
    assert(data.partners[id]);
    assert(camp.caught(id));
    assert(campNursery().includes('Nasceu Parceiro ' + id));
  }
  assert(!camp.buyEgg(tier));
  assert.equal(camp.load().money, paid);
}
assert.equal(camp.data.hatched, catalog.flat().length);
assert(camp.buddy(10103));
assert.equal(camp.load().buddy, 10103);
assert(campCaptures().includes('Parceiro 10103'));
walk(1);
assert.equal(context.p.buddy.id, 10103);
assert(!camp.grantPartner(100000));
assert(!camp.grantPartner(-1));
memory.raw = JSON.stringify({
  money: 15000,
  eggs: [
    { tier: 4, steps: 2000 },
    { tier: 23, steps: 1234 },
  ],
  looks: { 10103: 2 },
  shiny: { 10103: 1 },
  seen: { 10103: 4 },
  lastHatch: 10103,
});
assert(camp.buyEgg(11));
assert.equal(camp.load().eggs.length, 1);
assert(camp.grantPartner(10103));
assert.equal(camp.load().looks[10103], 2);
assert.equal(camp.load().seen[10103], 4);
assert(camp.load().shiny[10103]);
assert(campNursery().includes('Recuperar'));
assert(camp.hatch(0));
assert.equal(camp.load().money, 15000);
assert.equal(camp.load().hatched, 0);
assert(!camp.hatch(0));
assert.equal(camp.load().money, 15000);
context.playback = {};
assert(!camp.buyEgg(0));
console.log(
  'OK · 14 categorias, passos, fila, coleção, regional de cinco dígitos, reembolso e bônus de moedas',
);
