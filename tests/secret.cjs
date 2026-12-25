module.exports = (run) => {
  run(`
let openings=0;
for(let i=0;i<10000;i++){
  const due=secretArea.due(i)
  assert.equal(due,secretArea.due(i))
  if(due!==Infinity){assert(due>=170&&due<=560);openings++}
}
assert(openings>4300&&openings<4700)
const available={has:()=>true};
function preload(){}function burst(){}function info(k){return {name:k}}
W=890;H=500;starter=1;difficulty=0;
function setup(key){
  resetStreams(key);mapSeed=key;seq=0;
  p={x:0,y:0,r:14,hp:100,max:100,angle:0,moves:{basic:1},inv:0,xp:0,lv:20};
  biome=biomeAt(0,0);en=[];shots=[];traps=[];loot=[];boss=null;
  resetEvents();resetField();
  clock=secretArea.due(key)
}
function tick(seconds=.01){
  clock+=seconds
  en=en.filter(e=>e.hp>0)
  secretArea.tick(seconds)
}
setup(16)
assert.equal(clock,295)
tick();assert.equal(secretArea.marks().length,0)
boss={};tick(20);assert.equal(secretArea.marks().length,0)
clock=690;boss=null;tick();assert.equal(secretArea.marks().length,0)
setup(2)
const before=JSON.stringify(streams)
tick()
const first=secretArea.marks()[0]
assert(first)
assert.equal(JSON.stringify(streams),before)
assert.equal(first.until,clock+80)
waypoint=first;tick(80)
assert.equal(waypoint,null);assert.equal(secretArea.marks().length,0)
let digs=0,groves=0,sparkles=0
for(let i=1;i<90;i++){
  if(!isFinite(secretArea.due(i)))continue
  setup(i);tick()
  const gate=secretArea.marks()[0];if(!gate)continue;
  assert(eventSites().includes(gate))
  p.x=gate.x;p.y=gate.y
  tick(.4)
  assert(!gate.inside)
  tick(.2)
  if(!gate.inside)continue
  assert.equal(gate.until,clock+45);assert(secretArea.reserved)
  const dig=gate.place.name==='Subterrâneo'
  if(dig)digs++;else groves++
  assert.equal(gate.finds.length,dig?6:1)
  const point=gate.finds[0], oldEnd=gate.until
  p.x=point.x;p.y=point.y
  tick(.5)
  if(dig){
    assert.equal(gate.finds.length,6);tick(.6)
    assert.equal(gate.until,oldEnd-2)
  }
  assert(!eventSites().includes(point))
  const normal={hp:100,id:10}
  en.push(normal)
  let lucky
  for(let frame=0;frame<195;frame++){
    tick(.1)
    assert(en.length<=10)
    lucky=gate.wild.find(e=>e.patch&&!e.sparkle)
    if(lucky) {
      const base=({50:8,51:20,440:12,113:24,242:40})[lucky.id]
      assert(Math.abs(lucky.xp-base*(1+lucky.born/150))<1e-7)
    }
    const rare=gate.wild.find(e=>e.sparkle)
    if(rare){
      sparkles++
      assert(rare.shiny)
      const count=fieldDrops.length
      rare.hp=0;tick(.1)
      assert.equal(fieldDrops.length-count,4)
      tick(.1);assert.equal(fieldDrops.length-count,4)
      break
    }
  }
  assert(gate.wild.some(e=>e.patch)||lucky)
  waypoint=gate
  if(i%3===0)boss={}
  else if(i%3===1)p.x=gate.x+400
  else clock=gate.until
  tick()
  assert.equal(waypoint,null);assert.equal(secretArea.marks().length,0)
  assert.equal(en.length,1);assert(en.includes(normal));assert(p.inv>=1)
  boss=null;tick();assert.equal(secretArea.marks().length,0)
}
assert(digs&&groves&&sparkles)
`);
  console.log('OK · zonas por semente, entrada, escavação, XP raro, surto shiny, prazo e saída segura');
};
