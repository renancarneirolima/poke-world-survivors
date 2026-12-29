const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync(path.join(__dirname, '../src/mega-dex.js'), 'utf8');
const { stones, options } = vm.runInNewContext(code + '\nmegaDex');
const rows = Object.values(stones);
assert.equal(rows.length,71);
assert.equal(new Set(rows.map(m=>m.id)).size,71);
assert.equal(new Set(rows.map(m=>m.stone)).size,71);
assert.equal(new Set(rows.map(m=>m.special)).size,52);
assert.equal(new Set(rows.map(m=>m.dex)).size,65);
for (const [key,a] of Object.entries(stones)) {
  assert.ok(options(a.dex).includes(key));
  assert.ok(a.name.startsWith('Mega ') && a.ability && a.attack);
  assert.ok(a.tag>=0 && a.tag<=18 && a.tag!==6);
  assert.ok(['stats','weather','aura','ability','commander'].includes(a.effect.kind));
  assert.ok(Object.values(a.stats).every(Number.isFinite));
  assert.ok(Object.keys(a.extra||{}).every(i=>+i>=0 && +i<=18));
}
for(const [dex,pair] of [[6,'Charizard CharizardY'],[26,'RaichuX RaichuY'],[150,'MewtwoX MewtwoY'],
    [359,'Absol AbsolZ'],[445,'Garchomp GarchompZ'],[448,'Lucario LucarioZ']]) {
  assert.equal(options(dex).join(' '),pair);
}
for (const dex of [10100,900,671,2718,718]) assert.equal(options(dex).length,0);
for (const dex of [26,212,10061,4718]) assert.ok(options(dex).length);
console.log('OK · 71 Megas, 65 formas de origem, seis pares de pedras e 52 especiais');
