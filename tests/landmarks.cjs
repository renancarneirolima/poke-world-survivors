// Exercita a geometria real das estruturas, inclusive as que não são o primeiro ponto do distrito.
module.exports = (run) => {
  run(`
  function burst() {}
  function hitProps() {}
  W=844;H=390;clock=1;mode='play';starter=1;mapSeed=284
  p={x:0,y:0,lv:30,hp:120,max:120,inv:0,form:2,angle:0,moves:{},fires:[],ult:0,r:10}
  resetField()
  const startHouse = fieldPoints.find(h=>h.tutorial)
  const clinic = fieldPoints.find(h=>h.clinic)
  const tower = district(0,0).find(h=>h.kind===-2)
  function place(h,x,y){ p.x=h.x+x;p.y=h.y+y;refreshField() }
  function walk(dx,dy,n){
    for(let i=0;i<n;i++){ p.x+=dx;p.y+=dy;collideLandmark(p) }
  }
  for (const h of [startHouse,clinic]) {
    for(const side of [-1,1]) {
      place(h,side*90,-36);walk(-side*2,0,65)
      assert(!insideCabin(h)&&Math.abs(p.x-h.x)>=60)
      assert(rushTo({x:h.x,y:h.y-37}));assert(!insideCabin(h))
    }
    place(h,0,-130);walk(0,2,65);assert(!insideCabin(h))
    place(h,32,36);walk(0,-2,46);assert(!insideCabin(h))
    place(h,0,36);walk(0,-2,37);assert(insideCabin(h))
    walk(2,0,46);assert(insideCabin(h));assert(p.x-h.x<52)
    place(h,0,-38);walk(0,2,38);assert(!insideCabin(h))
  }
  for (const used of [false,true]) {
    if (used) spent.add(tower.key)
    place(tower,-65,-26);walk(2,0,70);assert(p.x<=tower.x-30)
    place(tower,0,48);walk(0,-2,80);assert(p.y>tower.y+6)
    assert(dist(p,tower)<beaconRadius)
    assert(rushTo({x:tower.x,y:tower.y-90}));assert(p.y>tower.y+6)
  }
  const shapes=new Set()
  for(let i=0;i<500 && shapes.size<6;i++){
    const h=district(i,6)[0]
    if(h?.site!=='maze') continue
    const shape=JSON.stringify(mazeWalls(h))
    if(shapes.has(shape))continue
    shapes.add(shape)
    for (const [x,y,a] of [[-116,0,0],[116,0,Math.PI],[0,-116,Math.PI/2],[32,116,-Math.PI/2]]) {
      for(const dt of [1/90,.3]){
        place(h,x,y);p.angle=a;p.ult=0;launchDash()
        for(let n=0;p.dash&&n<40;n++)stepMotion(dt)
        assert(!p.dash)
        assert(Math.max(Math.abs(p.x-h.x),Math.abs(p.y-h.y))>=91.99)
        assert(blast&&blast.x===p.x&&blast.y===p.y)
      }
    }
    place(h,0,110);walk(0,-2,23);assert.equal(p.y-h.y,64)
    // A entrada aberta continua transitável e nenhuma parede interna pode ser pulada.
    for(const [x,y,w,v] of mazeWalls(h)){
      const from={x:h.x+x-(w<v?16:0),y:h.y+y-(v<w?16:0)}
      const to={x:2*(h.x+x)-from.x,y:2*(h.y+y)-from.y}
      assert(wallFraction(h,from,to,7)<1)
    }
  }
  assert.equal(shapes.size,6)
  `);
  console.log('OK · entrada pela porta, farol aceso e apagado, dash nos seis labirintos');
};
