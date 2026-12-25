module.exports = (run) => {
  const scene = `
function burst(){} function popNumber(){} function hitProps(){} function sliceProps(){}
function setup(key, rank=1) {
  starter=2;clock=0;W=960;H=540;difficulty=0;
  resetStreams(741);en=[];effects=[];links=[];shots=[];delayed=[];fieldDrops=[];
  p={x:0,y:0,r:12,hp:40,max:100,power:1,pace:0,angle:Math.PI,lv:28,form:2,
    training:true,inv:0,moves:{[key]:rank},mods:{},evolved:{},buffs:{},cooldowns:{}};
}
function foe(x,y=0){
  const e={x,y,r:8,uid:en.length+1,hp:1e5,max:1e5,received:[],types:[]};
  en.push(e);return e;
}
function advance(n){for(let i=0;i<n;i++){clock+=1/90;tickActions(1/90);project(1/90)}}
`;
  const hits =
    scene +
    `
function damage(e,d){e.received.push(d);e.hp-=d}
`;
  run(
    hits +
      `
function sampleRun(){return 0}
function dropSupply(x,y,kind,value){fieldDrops.push([kind,value])}
setup('payDay');
const coin=foe(90);act('payDay',coin);advance(60);
assert.deepEqual(coin.received,[9]);assert.equal(fieldDrops.length,0);
p.training=false;p.payDayCoins=119;
act('payDay',coin);advance(60);act('payDay',coin);advance(60);
assert.equal(p.payDayCoins,120);assert.deepEqual(fieldDrops,[[17,10]]);
p.mods.payDay=['burst','bounce'];
assert.equal(attackStats('payDay',8).statusChance,.05);
setup('thief');
const trash=foe(60),chief=foe(190);
chief.alpha=true;act('thief',trash);advance(10);
assert.deepEqual(chief.received,[22*1.3]);assert.deepEqual(trash.received,[]);
assert.equal(fieldDrops.length,0);assert(!chief.robbed);
p.training=false;act('thief',trash);advance(10);act('thief',trash);advance(10);
assert(chief.robbed);assert.equal(fieldDrops.length,2);assert.deepEqual(fieldDrops[1],[17,50]);
assert.notEqual(fieldDrops[0][0],17);
`,
  );
  run(
    scene +
      `
setup('protect');
act('protect',foe(100));
damage(p,15,1);damage(p,10,4,false,false,'Neve');
assert.equal(p.hp,40);assert.equal(p.protectUntil,1);
advance(35);p.x=25;advance(1);assert.equal(p.moveFields[0].x,25);
forget('protect');assert(!(p.protectUntil>clock));assert(!p.moveFields.length);
setup('protect');p.thornsUntil=.2;advance(50);act('protect',foe(90));assert(!p.protectUntil);
advance(40);act('protect',en[0]);assert(p.protectUntil>clock);
setup('protect');p.flight={at:0};act('protect',foe(90));assert(!p.protectUntil);
advance(40);p.flight=null;p.flyLanded=clock;advance(30);
act('protect',en[0]);assert(!p.protectUntil);
advance(40);act('protect',en[0]);assert(p.protectUntil>clock);
setup('protect',8);p.mods.protect=['echo','arc'];p.cooldown=-.95;p.clay=5;
act('protect',foe(100));assert(p.protectUntil<=.6*attackStats('protect').cooldown);
`,
  );
  run(
    hits +
      `
function walkTerrain(){p.x+=9}
setup('hyperBeam');p.moving=true;
const line=foe(80), farther=foe(440), wide=foe(80,85);
act('hyperBeam',line);
advance(35);stepMotion(1/90);assert.equal(p.x,0);assert(!p.moving);assert.equal(line.received.length,0);
advance(3);assert.deepEqual(line.received,[34]);assert.deepEqual(farther.received,[34]);assert.equal(wide.received.length,0);
advance(28);stepMotion(1/90);assert.equal(p.x,9);
advance(30);assert.equal(line.received.length,5);assert.equal(p.angle,Math.PI);
act('hyperBeam',line);forget('hyperBeam');assert(!(p.beamRootUntil>clock));assert(!delayed.length);
setup('shadowBall');p.crown=15;
const one=foe(56), secondFoe=foe(129), three=foe(219);
act('shadowBall',one);assert.equal(shots[0].turnRate,3.5);
advance(120);assert(one.mark&&secondFoe.mark&&!three.mark);assert.deepEqual(three.received,[]);
setup('energyBall');
const direct=foe(85), neighbor=foe(85,41), behind=foe(180);
act('energyBall',direct);advance(68);
assert.deepEqual(direct.received,[16]);assert.deepEqual(neighbor.received,[16*.6]);assert.deepEqual(behind.received,[]);
setup('clearSmog');p.crown=15;
const single=foe(56), pair=foe(192), other=foe(214);
act('clearSmog',single);advance(5);assert.equal(single.received.length,0);
assert.equal(p.moveFields[0].x,pair.x);assert(pair.poison&&other.poison);
advance(45);assert.equal(pair.poison.stacks,2);
advance(240);assert.equal(other.received.length,6);assert.equal(p.moveFields.length,0);
`,
  );
  console.log('OK · sete MTs, limites de moedas e roubo, bolha, recarga, perfuração e impactos secundários');
};
