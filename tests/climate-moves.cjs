module.exports = (run) => {
  run(`
function hitProps(){}function sliceProps(){}function burst(){}function motion(){return null}function popNumber(){}
function damage(e,d){assert(Number.isFinite(d));e.hits.push(d);e.hp-=d}
function near(value,target){assert(Math.abs(value-target)<1e-6,value+' ≠ '+target)}
function scene(key,points,rank=1,mods=[]){
  clock=0;resetStreams(2323);resetClimate();starter=1;difficulty=0;
  shots=[];effects=[];delayed=[];links=[];shake=0;
  p={x:0,y:0,r:10,lv:28,form:2,hp:40,max:200,power:1,pace:0,inv:0,angle:0,hits:[],types:[],training:true,
     moves:{[key]:rank},mods:{[key]:mods},evolved:{},buffs:{},cooldowns:{}};
  en=points.map(([x,y=0],uid)=>({x,y,r:5,uid,hp:10000,max:10000,hits:[],s:25,types:[]}));
  assert(!recipeItems[key]);assert.equal(capFor(key),8);
}
function tick(frames){
  for(let i=0;i<frames;i++){
    clock+=1/90;p.inv-=1/90;tickActions(1/90);project(1/90);
  }
}
for(const [key,weather] of [['rainDance','rain'],['sunnyDay','sun'],['sandstorm','sand'],['snow','snow']]){
  scene(key,[[55],[145],[235],[330]]);
  act(key,en[0]);assert.equal(sky.id,weather);near(nextWeather,40);
  tick(81);assert.equal(p.moveFields.length,2);
  assert.notEqual(p.moveFields[0].x,p.moveFields[1].x);
  tick(30);assert(en.every(e=>!e.hits.length));
  p.moves[key]=2;tick(8);
  assert.deepEqual(en.flatMap(e=>e.hits),[10,10]);
  assert.equal(en[3].hits.length,0);
  act(key,en[0]);assert.equal(p.ongoingMoves.length,1);
  tick(81);assert.deepEqual(en.flatMap(e=>e.hits).sort((a,b)=>a-b),[10,10,12,12]);
  forget(key);assert.equal(p.ongoingMoves.length,0);assert(!p.forecasts[key]);
}
scene('rainDance',[],4,['drain']);
act('rainDance',p);tick(180);assert.equal(p.hp,43);
beginWeather('sun',10);tick(180);assert.equal(p.hp,43);
scene('sunnyDay',[[40],[150]],4,['cruel']);
act('sunnyDay',en[0]);tick(82);assert(en[0].burning && !en[1].burning);
for(const [key,path] of [['snow','cruel'],['sandstorm','drain']]){
  scene(key,[],4,[path]);p.hp=100;act(key,p);weatherDamage();assert.equal(p.hp,100);
  p.mods[key]=[];weatherDamage();assert(p.hp<100);
}
scene('snow',[[50]],4,['cruel']);
act('snow',en[0]);tick(3000);assert(en[0].frozen>0);

scene('swordsDance',[[48]],4,['twin']);
act('swordsDance',en[0]);tick(72);assert(en[0].hits.length>0);
for(let i=0;i<6;i++)act('swordsDance',en[0]);
assert.equal(p.bladeDance.stacks,5);near(p.power,1.4);
tick(560);near(p.power,1);assert(!p.bladeDance);
p.mods.swordsDance=[];for(let i=0;i<5;i++)act('swordsDance',en[0]);
near(p.power,1.24);forget('swordsDance');near(p.power,1);

scene('drainPunch',[[36]]);
act('drainPunch',en[0]);tick(2);assert.equal(p.hp,47);near(moveDrain('drainPunch'),.35);
scene('drainPunch',[[36]],8,['execute','hunter']);
near(moveDrain('drainPunch'),.65);act('drainPunch',en[0]);tick(2);assert.equal(p.hp,60);
scene('thunderWave',[[55],[165],[375]],8,['cruel','hunter']);
act('thunderWave',en[0]);assert.equal(shots.length,5);
tick(64);assert.deepEqual(en.map(e=>e.hits.length),[1,1,0]);
assert(en[0].paralyzedUntil>=5 && en[1].paralyzedUntil>5 && !en[2].paralyzedUntil);

scene('fly',[[10],[174]]);
p.protectUntil=0.1;act('fly',en[0]);assert(!p.hidden);
clock=1;act('fly',en[0]);tick(33);assert(p.hidden && p.inv>0 && p.flyLift>0);
assert(flyWander(en[0],1/90));assert(!flyWander({...en[1],fuse:0.5},1/90));
p.x=153;tick(65);assert(!p.hidden);assert.equal(p.flyLift,0);assert(p.inv>0);
assert.deepEqual(en.map(e=>e.hits.length),[0,1]);
scene('fly',[[32]],8,['trail','arc']);p.speed=5;p.cooldown=-1;p.clay=5;
near(attackStats('fly').cooldown,2);act('fly',en[0]);near(p.inv,0.65);
tick(60);assert(!p.hidden);assert(p.inv<=0.35);
act('fly',en[0]);tick(2);forget('fly');assert(!p.hidden&&!p.flight&&!p.flyLift);
assert(p.inv>0 && p.inv<0.35);
`);
  console.log('OK · clima renovável, abrigo, cura, proteções e impactos das oito MTs de clima e combate');
};
