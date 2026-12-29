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
  [172, 66, 133],
  [92],
  [147],
  [142],
  [],
  [140],
  [446],
  [607],
  [137, 175, 239, 777],
  [10162],
  [479],
  [10103],
  [10229],
  [10253],
  [361],
];
const partners = {
  isLegend: () => false,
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
let roll = 0, day = Date.UTC(2026,10,16,12);
class Calendar extends Date { static now() { return day; } }
const context = vm.createContext({
  partners,
  Date: Calendar,
  biome: { id: 1 }, sky: null,
  seed: () => roll,
  Math: Object.assign(Object.create(Math), { random: () => roll }),
  localStorage: memory,
  wildProfiles: { 10: [1] },
  bossProfiles: {},
  library: {},
  journalName: () => '',
  clamp: (v, l, h) => Math.max(l, Math.min(v, h)),
  progressAllowed: () => !context.playback,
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
assert(campNursery().includes('Vitrine'));
for (const i of [-1, 4, 15, 0.5, '2', 1, 2, 3, 5, 6, 9, 10, 12, 13]) assert(!camp.buyEgg(i));
assert(camp.buyEgg(0));
assert(!camp.buyEgg(0), 'Vitrine vend uma unidade por dia');
assert(camp.buyEgg(11));
assert(!camp.buyEgg(11), 'Uma viagem por dia');
assert.equal(camp.load().money, 500000 - 1500 - 8000);
walk(1999);
assert(!camp.hatch(0));
walk(1);
assert(camp.hatch(0));
assert.equal(camp.load().lastHatch, 172);
assert(!camp.hatch(0));
roll = 0.04;
walk(1000);
assert(camp.hatch(0));
assert(camp.data.partners[10103]);
assert(campNursery().includes('Nasceu Parceiro 10103'));
assert(camp.buyEgg(6), 'Presente após 3 partidas');
assert(!camp.buyEgg(6));
walk(2000);
assert(camp.hatch(0));
assert(camp.data.partners[446]);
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
// Catálogo semanal e transição às 03:00 UTC.
day = Date.UTC(2026,10,23,2,59);
assert.equal(camp.offer(11).cost, 8000);
day += 60000;
assert.equal(camp.offer(9).cost, 8000);
assert.equal(camp.offer(11).cost, undefined);
day += 7 * 86400000;
assert.equal(camp.offer(12).cost, 8000);
day += 7 * 86400000;
assert.equal(camp.offer(13).cost, 8000);
memory.raw = JSON.stringify({money: 1000000});
assert(camp.buyEgg(8,10000));
assert(!camp.buyEgg(8,10000));
assert(camp.buyEgg(8,20000));
assert(camp.buyEgg(8,40000));
assert(!camp.buyEgg(8), 'Confirmar a partir de 80000');
assert(camp.buyEgg(8,80000));
assert.equal(camp.load().money, 850000);
assert(!camp.buyEgg(8), 'Ovos na fila reservam vagas');
for (const id of catalog[8]) camp.grantPartner(id);
for (let i=0;i<4;i++) assert(camp.hatch(0));
assert.equal(camp.load().money, 1000000);
assert(!camp.buyEgg(8));
camp.stamp();
camp.stamp();
assert.equal(camp.load().nursery.stamps, 1);
for (let i=1;i<100;i++) { day += 86400000; camp.stamp(); }
assert(camp.stampGift(1));
assert(!camp.stampGift(1));
assert(camp.stampGift(8));
assert(!camp.stampGift(8));
assert(!camp.hatch(0));
walk(4000);
roll = .15;
assert(camp.hatch(0));
assert(camp.hatch(0));
assert(camp.data.shiny[137]);
assert.equal(camp.data.lastDuplicate,2500);

// Ovo legado de Fóssil pode continuar entregando Kabuto mesmo sem a nova escavação.
memory.raw = JSON.stringify({eggs:[{tier:3,steps:3000,paid:true}],partners:{138:true,142:true}});
camp.load();
assert(camp.hatch(0));
assert(camp.data.partners[140]);
memory.raw = JSON.stringify({eggs:[{tier:8,steps:1000,paid:true}],partners:{175:true,239:true,777:true}});
assert(camp.hatch(0));
assert.equal(camp.data.money,8000);
memory.raw = JSON.stringify({eggVersion:2,eggs:Array.from({length:6},()=>({tier:0,steps:2000})), partners:{172:true}});
roll = .05;
for(let i=0;i<5;i++) {assert(camp.hatch(0));assert.equal(camp.data.lastHatch,172);}
assert.equal(camp.data.money,1500);
assert(camp.hatch(0));
assert.equal(camp.data.lastHatch,66);
assert.equal(camp.data.repeats[0],0);
memory.raw = JSON.stringify({eggVersion:2, eggs:[{tier:0,steps:2000},{tier:8,steps:4000}], partners:{172:true,137:true}});
roll = .20;
assert(camp.hatch(0));
assert.equal(camp.data.lastHatch,66,'Peso triplo para inéditos');
assert(camp.hatch(0));
assert.equal(camp.data.lastHatch,137,'Chances iguais em Kecleon');

memory.raw = JSON.stringify({money: 2000});
context.kills = 5000;
for(let i=0;i<3;i++) {
  context.p = { lv:1, types:[2], greed:0, x:0, y:0 };
  camp.start();
  context.p.expedition.strikes=34;
  camp.explore('water',true,5);
  camp.discover('safari');
  camp.discover('dig');
  camp.discover('dig');
  camp.discover('dig');
  camp.discover(442);
  camp.finish(false);
  camp.finish(false);
}
assert.equal(camp.data.nursery.runs,3);
assert.equal(camp.data.nursery.tokens,3000);
assert.equal(camp.data.nursery.hits,102);
for(const id of [56,704,978,140,746,442,225,131]) assert(camp.data.partners[id],String(id));
assert(camp.redeem(132));
assert(!camp.redeem(132));
assert(camp.tradeTokens());
assert.equal(camp.data.nursery.tokens,100);
assert(camp.buyEgg(7,0,'candy'));
assert(camp.buyEgg(14,0,'gifts'));
assert(!camp.buyEgg(14,0,'gifts'));
assert.equal(camp.data.nursery.gifts,1000);
assert.equal(camp.data.nursery.candy,2000);
walk(3000);
assert(camp.hatch(0));
assert(camp.hatch(0));
assert(camp.data.looks[991]);
context.playback = {};
assert(!camp.buyEgg(0));
assert(!camp.tradeTokens());
assert(!camp.discover(746));
console.log('OK · fontes locais, incubação, loja, fidelidade, migração e garantias de ovos');
