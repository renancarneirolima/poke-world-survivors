module.exports = run => run(`
// Chegar longe em uma direção não pode reutilizar a célula de outra linha.
assert.notEqual(cellKey(65535, 0), cellKey(-1, 1));
assert.notEqual(cellKey(-32768, 1), cellKey(32768, 0));
const coords = [new Set(),new Set(),new Set()], directions = new Set();
for (let n = 1; n <= 256; n++) {
  mapSeed = n;
  const nearbySites = () => [[1,0],[0,1],[-1,0],[0,-1]].flatMap(([i,j])=>district(i,j));
  const clinics = nearbySites().filter(o => o.clinic);
  assert.equal(clinics.length,1);
  const [supply,house,tower] = district(0,0);
  assert(house.tutorial && tower.kind === -2);
  const sites = [house,tower,clinics[0]];
  directions.add(clinics[0].key);
  for (const [i,o] of sites.entries()) {
    coords[i].add(o.x + ',' + o.y);
    assert(landmarkSpace(o.x,o.y));
    assert(Math.hypot(o.x,o.y)>190 && Math.hypot(o.x,o.y)<1140);
    assert(dist(o,supply)>=184);
    if (o.kind === -1) assert(!terrainBlocked(o.x,o.y-37,12));
  }
  assert(dist(house,tower)>=290);
  const layout = JSON.stringify(sites);
  siteCache.clear();
  const clinic = nearbySites().find(o => o.clinic);
  assert.equal(JSON.stringify([...district(0,0).slice(1),clinic]),layout);
}
assert.equal(directions.size,4);
assert(coords.every(s => s.size >= 250));
console.log('OK · 256 sementes com casa, farol e enfermaria variáveis e repetíveis');
`);
