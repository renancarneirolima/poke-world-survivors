module.exports = run => run(`
resetStreams(123);
const before = JSON.stringify(streams);
const counts = Array(biomes.length).fill(0);
const samples = new Map();
for (let n = 0; n < 4096; n++) {
  mapSeed = n;
  const m = biomeAt(0, 0);
  counts[m.id]++;
  if (!samples.has(m)) samples.set(m, n);
}
assert.equal(samples.size, biomes.length);
const expected = 4096 / biomes.length;
assert(counts.every(n => Math.abs(n - expected) < expected * 0.2));
for (const [m, n] of samples) {
  mapSeed = n;
  assert.equal(biomeAt(0, 0), m);
  assert.equal(biomeAt(0, 0, null, true), m);
  assert.equal(terrainRadar(0, 0), pathAt(0, 0) < 33 ? m.p[1] : m.g[1]);
  assert.equal(terrainSurface(0, 0), 'land');
  assert(!terrainBlocked(0, 0, 15));
}
assert.equal(JSON.stringify(streams), before);
console.log('OK · 4096 sementes, repetição e minimapa de cada bioma inicial', counts.join(', '));
`);
