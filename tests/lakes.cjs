// O mesmo contorno determina desenho, radar e deslocamento, inclusive no gelo.
module.exports = run => run(`
let total = 0, big = 0, most = 0;
const shapes = new Set(), surfaces = new Set(), styles = new Set();
for (let n = 1; n <= 48; n++) {
  mapSeed = n;
  styles.add(mapStyle());
  let count = 0;
  for (let i = -12; i < 12; i++) for (let j = -12; j < 12; j++) {
    const lake = chooseLake(i,j);
    if (!lake) continue;
    count++;
    total++;
    big += Number(lake.big);
    const id = lakeShapes.indexOf(lake.shape);
    assert(id>=0);
    surfaces.add(lake.surface);
    for (let v=j-1; v<=j+1; v++) for (let u=i-1; u<=i+1; u++)
      if (i!==u || j!==v) assert(!chooseLake(u,v));
    if (shapes.has(id) && total > 12) continue;
    shapes.add(id);
    const cell = landCell(i,j);
    assert.equal(cell.stuff.length,0);
    assert.equal(cell.lake.size,lake.size);
    assert.equal(cell.lake.angle,lake.angle);
    const mask = lakeMask(cell.lake);
    assert.equal(mask,lakeMask(cell.lake));
    let wet = 0;
    for (let y = 0; y < TILE; y += lakeStep) for (let x = 0; x < TILE; x += lakeStep) {
      const d = mask[y / lakeStep * lakeWidth + x / lakeStep];
      if (d < -7) continue;
      const wx = i * TILE + x, wy = j * TILE + y;
      assert(x>=3 && y>=3 && x<TILE-3 && y<TILE-3);
      assert(pathAt(wx,wy)>28 && !landmarkSpace(wx,wy));
      assert.equal(terrainSurface(wx,wy), d>=0 ? lake.surface : 'land');
      if (d>=0) {
        if (!wet) assert.equal(terrainRadar(wx,wy),lake.surface==='ice'?'#acf1ff':'#3897cf');
        wet++;
      }
    }
    assert(wet > 200);
    landCells.clear();
    assert.deepEqual(lakeMask(landCell(i,j).lake),mask);
  }
  most = Math.max(most,count);
}
assert(most>3 && styles.size===6 && shapes.size===5 && surfaces.size===2);
const fraction = total/(48*24*24);
assert(fraction>0.01 && fraction<0.025);
assert(big/total>0.25 && big/total<0.43);
console.log('OK · lagos esparsos, cinco formatos, margem livre, gelo, movimento e radar');
`);
