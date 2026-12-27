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
    // O pedestal bloqueia a passagem, mas a torre acima dele fica em primeiro plano.
    for (const side of [-1,1]) {
      place(tower,side*65,0);walk(-side*2,0,70)
      assert((p.x-tower.x)*side>=30)
      assert(rushTo({x:tower.x-side*65,y:tower.y}))
      for (const dy of [-20,-44,-101]) {
        place(tower,side*65,dy);walk(-side*2,0,65)
        assert(Math.abs(p.x-tower.x+side*65)<1e-6 && p.y===tower.y+dy,'bloqueou atrás do farol')
        assert(!rushTo({x:tower.x+side*65,y:tower.y+dy}))
      }
    }
    place(tower,0,-90);walk(0,2,70)
    assert(p.y<tower.y-10 && p.y>=tower.y-20)
    assert(rushTo({x:tower.x,y:tower.y+50}));assert(p.y<tower.y-10)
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
    assert.equal(p.sectorMaze.key,h.key)
    const beyond={x:h.x,y:h.y+110,hp:120,max:120,r:8,uid:2}
    const here={x:p.x+2,y:p.y,hp:120,max:120,r:6,uid:3}
    en=[beyond]
    assert(mazeBlocks(beyond));assert.equal(nearest(p),null);assert.equal(targetInRange(beyond),null)
    assert.equal(nearby(3).length,0)
    damage(beyond,80,1,false,true);inflict(beyond,1,true);knockBack(beyond,0,40)
    assert.equal(beyond.hp,120);assert(!beyond.burning&&!beyond.push)
    en.push(here);assert.equal(nearest(p),here)
    damage(here,17,1,false,false,null);assert.equal(here.hp,103)
    place(h,-64,0)
    assert(shotHitsMaze(p.x,p.y,{x:h.x-130,y:p.y}))
    shots=[false,true].map(bad=>({bad,x:p.x,y:p.y,r:3,vx:-600,vy:0,len:1,age:0,hit:new Set()}))
    project(.1);assert.equal(shots.length,0)
    p.angle=Math.PI;en=[beyond];beyond.x=h.x-105;beyond.y=h.y
    launchDash();stepMotion(.3);assert.equal(beyond.hp,120);assert.equal(beyond.x,h.x-105)
    place(h,-115,0);assert(!mazeBlocks(beyond))
    damage(beyond,20,1,false,false,null);assert.equal(beyond.hp,100)
    en=[]
    // A entrada aberta continua transitável e nenhuma parede interna pode ser pulada.
    for(const [x,y,w,v] of mazeWalls(h)){
      const from={x:h.x+x-(w<v?16:0),y:h.y+y-(v<w?16:0)}
      const to={x:2*(h.x+x)-from.x,y:2*(h.y+y)-from.y}
      assert(wallFraction(h,from,to,7)<1)
      if(Math.max(Math.abs(x),Math.abs(y))<80){
        place(h,from.x-h.x,from.y-h.y)
        assert(mazeBlocks(to))
      }
    }
  }
  assert.equal(shapes.size,6)
  `);
  run(`
  let pairs=0
  for(mapSeed=0;mapSeed<64;mapSeed++){
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const [a,b]=district(i,j)
      if(a?.site!=='tunnel')continue
      pairs++
      assert(b.exit && b.x-a.x===497 && a.y===b.y)
      assert.equal(a.toX,b.x);assert.equal(b.toX,a.x)
      assert.equal(a.toKey,b.key);assert.equal(b.toKey,a.key)
      for (const h of [a,b]){
        assert(Math.abs(h.x-i*districtSize)+72<=districtSize/2)
        assert(landmarkSpace(h.x,h.y+14))
      }
    }
  }
  assert(pairs>500)
  `);
  console.log('OK · túneis de uso único com 497 unidades e duas entradas livres em 64 sementes');
  console.log('OK · entrada pela porta, farol aceso e apagado, dash, mira, tiros e dano nos seis labirintos');
};
