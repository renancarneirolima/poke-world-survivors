module.exports = (run) => {
  const scene = `
function damage(e, d) { e.received.push(d); e.hp -= d }
function burst(){}
const smashed=[];
function hitProps(x,y,r){smashed.push({x,y,r,at:clock})}
function foe(x, y=0) {
  const e={x,y,uid:1+en.length,hp:10000,max:10000,s:0,r:9,types:[],received:[]};
  en.push(e);
  return e;
}
function setup(key,rank=1,up=false) {
  starter=1;clock=0;W=960;H=540;
  resetStreams(715);en=[];delayed=[];shots=[];effects=[];links=[];smashed.length=0;
  p={x:0,y:0,angle:Math.PI,form:2,power:1,r:12,hp:100,max:100,pace:0,training:true,
      moves:{[key]:rank},mods:{},evolved:{[key]:up},buffs:{},cooldowns:{}};
}
function advance(frames){
  for(let i=0;i<frames;i++){clock+=1/90;tickActions(1/90)}
}
`;
  run(
    scene +
      `
setup('thunder');
const solo=foe(155);
act('thunder',solo);advance(19);
assert.equal(solo.received.length,0);assert.equal(smashed.length,0);
advance(1);assert.deepEqual(solo.received,[22]);
advance(10);assert.equal(solo.received.length,1);
advance(1);assert.deepEqual(solo.received,[22,22]);
advance(40);assert(!p.moveFields.length);assert.equal(smashed.length,2);
setup('thunder');
const offscreen=foe(540), moving=foe(400);
assert(!targetInRange(moving));
p.moves.basic=1;
runTechniques(null);
assert(p.moveFields.every(v=>v.x===400));
moving.x=90;advance(45);
assert.equal(moving.received.length+offscreen.received.length,0);
setup('thunder',8);
p.mods.thunder=['arc','trail'];
const s=attackStats('thunder');
assert.equal(s.damage,64);assert.equal(s.amount,4);assert.equal(s.chance,.65);
assert(!readyFor('thunder'));p.magnet=1;assert(readyFor('thunder'));
applyCard({key:'thunder',evolve:true});
assert(!p.mods.thunder);assert.equal(resultName('thunder'),'Wildbolt Storm');
const evolved=attackStats('thunder',12);
assert.equal(evolved.amount,10);assert.equal(evolved.damage,50);assert.equal(evolved.cooldown,1.5);
const trio=[foe(0),foe(-70),foe(70)];
act('thunder',trio[0]);
const z=p.moveFields.filter(v=>!v.fork&&v.startHit!==Infinity);
assert.equal(z.length,6);
assert.equal(p.moveFields.filter(v=>v.fork).length,12);
advance(17);assert.equal(smashed.length,0);
advance(5);assert.equal(smashed.length,3);
assert.deepEqual(trio.flatMap(o=>o.received).sort((a,b)=>a-b),[20,20,40]);
forget('thunder');advance(90);assert.equal(smashed.length,3);
`,
  );
  run(
    scene +
      `
setup('bonemerang');
const near=foe(60), far=foe(180), beyond=foe(350);
act('bonemerang',near);advance(38);
assert.deepEqual(near.received,[15]);assert.deepEqual(far.received,[15]);
assert(!beyond.received.length);assert.equal(p.angle,Math.PI);
advance(44);
assert.deepEqual(near.received,[15,15]);assert.deepEqual(far.received,[15,15]);
p.y=80;advance(30);assert.equal(p.moveFields.length,0);
setup('bonemerang');
const outgoing=foe(160), crossing=foe(90,55);
act('bonemerang',outgoing);advance(35);
assert.equal(crossing.received.length,0);
p.y=110;advance(70);assert.deepEqual(crossing.received,[15]);
setup('bonemerang',8);p.mods.bonemerang=['trail','execute'];
const bone=attackStats('bonemerang');
assert.equal(bone.speed,290);assert.equal(bone.damage,32);assert.equal(bone.amount,3);
act('bonemerang',foe(180));advance(18);assert(p.patches.length>1);
assert(!readyFor('bonemerang'));p.sand=1;assert(readyFor('bonemerang'));
applyCard({key:'bonemerang',evolve:true});
assert.equal(resultName('bonemerang'),'Thousand Arrows');assert(!p.moveFields.length&&!p.patches.length);
const arrows=attackStats('bonemerang',12);
assert.equal(arrows.amount,18);assert.equal(arrows.damage,45);assert.equal(arrows.cooldown,1.2);
setup('bonemerang',8,true);
const air=foe(200), ground=foe(200), jumping=foe(200);
air.types=[5];jumping.lift=18;
act('bonemerang',ground);
assert.equal(p.moveFields.length,12);
advance(40);assert.equal(smashed.length,0);
advance(1);assert.equal(smashed.length,1);
assert.deepEqual(ground.received,[36]);assert.deepEqual(air.received,[72]);assert.deepEqual(jumping.received,[72]);
advance(90);assert.equal(smashed.length,12);assert.equal(p.moveFields.length,0);
`,
  );
  console.log(
    'OK · Thunder e seus raios em cadeia, Bonemerang na ida e na volta e flechas contra alvos no ar',
  );
};
