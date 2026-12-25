// Colisões, estados e temporizadores das 12 MT de chefes.
module.exports = (run) => {
  const layout = `
function burst(){}function hitProps(){}function sliceProps(){}function popNumber(){}
function close(a,b){assert(Math.abs(a-b)<1e-7,a+' vs '+b)}
function foe(x,y=0){
 const e={x,y,uid:en.length+1,r:8,hp:1e5,max:1e5,hits:[],types:[]};
 en.push(e);return e;
}
function setup(key,rank=1){
 W=960;H=540;starter=1;difficulty=0;clock=0;mode='play';resetStreams(3456);
 en=[];shots=[];effects=[];delayed=[];links=[];zones=[];wisps=[];
 p={x:0,y:0,r:12,hp:100,max:100,armor:0,power:1,pace:0,lv:10,angle:0,form:0,
  moves:{[key]:rank},mods:{},cooldowns:{},evolved:{},training:true,inv:0,buffs:{}};
}
function frame(count){for(let i=0;i<count;i++){clock+=1/90;tickActions(1/90);project(1/90)}}
`;
  run(
    layout +
      `
function damage(e,d){e.hits.push(d);e.hp-=d;e.bypass=!!e.ignoreWard}
setup('rockSlide');
const first=foe(52),secondRock=foe(90);
act('rockSlide',first);frame(30);
assert.deepEqual(first.hits,[]);
frame(2);assert.deepEqual(first.hits,[16]);assert.deepEqual(secondRock.hits,[]);
frame(12);assert.deepEqual(secondRock.hits,[16]);

setup('yawn');
const alone=foe(-25),crowd=foe(130);
foe(135);foe(139);
act('yawn',alone);frame(79);assert.equal(crowd.hits.length,0);
frame(4);assert.deepEqual(crowd.hits,[12]);assert(heldStill(crowd));
act('yawn',alone);frame(83);assert.deepEqual(crowd.hits,[12,24]);assert.deepEqual(alone.hits,[]);

setup('iceBeam');
p.crown=20;
const ice=foe(72),further=foe(240),aside=foe(95,47);
act('iceBeam',ice);frame(42);
assert(heldStill(ice)&&heldStill(further));assert.deepEqual(ice.hits,[16]);assert.equal(aside.hits.length,0);

setup('discharge');
const near=foe(45),far=foe(104);
act('discharge',near);frame(20);close(near.hits[0],18*.7);assert.equal(far.hits.length,0);
p.dischargeWalk=220*unitScale;
act('discharge',near);frame(20);close(far.hits[0],18*1.5);assert.equal(p.dischargeWalk,0);

setup('heatWave');
const front=foe(75),back=foe(-75);p.mods.heatWave=['rear'];
act('heatWave',front);assert.equal(shots.length,18);
frame(30);assert.deepEqual(front.hits,[13]);assert.deepEqual(back.hits,[13]);

setup('thunderFang');
const jaw=foe(96);jaw.paralyzedUntil=1;
act('thunderFang',jaw);frame(8);assert.deepEqual(jaw.hits,[]);
frame(3);close(jaw.hits[0],16*1.6);

setup('lavaPlume');
act('lavaPlume',foe(-400));
const source=p.moveFields.find(z=>z.lava);
assert.equal(p.moveFields.filter(z=>z.lava).length,4);
const lava=foe(source.x,source.y);
frame(17);assert.deepEqual(lava.hits,[14]);
frame(55);close(lava.hits[1],14*.35);close(lava.hits[2],14*.35);

setup('auroraBeam');
p.crown=20;
const direct=foe(110);const reverse=foe(-110);
act('auroraBeam',direct);frame(2);assert.equal(direct.hits.length,0);
frame(42);close(outgoingFactor(direct),.7);assert.equal(reverse.hits.length,0);
p.mods.auroraBeam=['twin'];act('auroraBeam',direct);frame(42);assert.equal(reverse.hits.length,1);

setup('meteorBeam',8);
const rockTarget=foe(110);
act('meteorBeam',rockTarget);close(p.power,1.13);assert.equal(p.pace,4);frame(26);assert.equal(shots.length,0);
frame(2);assert.equal(shots.length,1);assert(shots[0].seeking&&shots[0].pierce===1);
frame(75);assert(rockTarget.hits.length>0);act('meteorBeam',rockTarget);close(p.power,1.13);
frame(280);close(p.power,1.13);frame(90);close(p.power,1);assert.equal(p.pace,0);
act('meteorBeam',rockTarget);forget('meteorBeam');close(p.power,1);assert.equal(p.pace,0);assert.equal(delayed.length,0);

setup('icyWind');
const towards=foe(-75),behind=foe(45);
p.angle=Math.PI;act('icyWind',behind);frame(55);
assert(towards.hits.length>0);close(afflictionSpeed(towards),.55);assert.equal(behind.hits.length,0);
assert.equal(p.angle,Math.PI);

setup('ironHead');
const contact=foe(20);
act('ironHead',contact);frame(48);
assert.equal(contact.hits.length,2);close(contact.hits[0],26*.4);
forget('ironHead');assert.equal(p.armor,0);assert(!p.ironGuard);

setup('psystrike');
const right=foe(90),left=foe(-120),beyond=foe(180,31);
act('psystrike',right);frame(26);assert.equal(shots.length,0);
frame(7);assert.equal(shots.length,2);assert(shots.every(b=>b.pierce===Infinity));
frame(50);assert(right.bypass&&left.bypass&&beyond.bypass);
assert(!right.ignoreWard&&!left.ignoreWard&&!beyond.ignoreWard);
`,
  );
  run(
    layout +
      `
setup('ironHead');
act('ironHead',foe(250));assert.equal(p.armor,2);
damage(p,18,4,false,false,null);
assert.equal(p.hp,100);assert.equal(shots.length,8);assert(shots.every(b=>b.pierce===2));
assert(!p.ironGuard.block());
frame(140);assert.equal(p.armor,0);assert(!p.ironGuard);
`,
  );
  console.log('OK · as 12 MT dos chefes, carga, controle de grupo, escudo e expiração dos bônus');
};
