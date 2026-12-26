module.exports = run => run(`
const layouts = new Set(), junctions = new Set();
for (let n = 0; n < 64; n++) {
  mapSeed = n;
  resetStreams(n);
  const before = JSON.stringify(streams);
  const plan = roadsForSeed();
  const house = district(0,0).find(o => o.tutorial);
  const clinic = [[1,0],[0,1],[-1,0],[0,-1]].flatMap(([i,j])=>district(i,j)).find(o => o.clinic);
  for (const o of [house,clinic]) assert(pathAt(o.x,o.y+38)<1e-6);
  junctions.add(plan.arms.length);
  const points = [];
  for (const arm of plan.arms) {
    for (let t=0; t<2800; t+=47) {
      const bend = roadBend(arm,t);
      const x = plan.x + t*arm.cos - bend*arm.sin;
      const y = plan.y + t*arm.sin + bend*arm.cos;
      assert(pathAt(x,y)<1e-6);
      assert.equal(terrainSurface(x,y),'land');
      assert(!terrainBlocked(x,y,15));
      assert.equal(terrainRadar(x,y),biomeAt(x,y).p[1]);
      const edge = pathAt(x+26,y-11);
      assert.equal(pathAt(x+26,y-11,25),Math.min(25,edge));
      if (t%235===0) points.push([x,y,edge]);
    }
    for (let index = 1; index <= 6; index++) {
      const t = index*arm.span;
      assert(Math.abs(roadBend(arm,t-0.01) - roadBend(arm,t+0.01)) < 0.001);
    }
  }
  layouts.add(JSON.stringify(points));
  mapSeed = n + 100;
  pathAt(0,0);
  siteCache.clear();
  mapSeed = n;
  for (const [x,y,edge] of points.reverse()) assert.equal(pathAt(x+26,y-11),edge);
  assert.equal(JSON.stringify(streams),before);
}
assert.deepEqual([...junctions].sort(),[3,4]);
assert.equal(layouts.size,64);
console.log('OK · 64 traçados por semente, ligação à enfermaria, continuidade, obstáculos e radar');
`);
