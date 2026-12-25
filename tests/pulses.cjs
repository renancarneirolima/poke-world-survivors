// Golpes do tutor em cenas determinísticas, sem bônus de equipamento ou clima.
module.exports = (run) => {
  run(`
 function damage(e,d){assert(Number.isFinite(d)); e.hp-=d;e.hits.push(d)}
 function burst(){}function hitProps(){}function sliceProps(){}function popNumber(){}
 function setup(key,rank=1) {
   en=[];shots=[];effects=[];delayed=[];zones=[];links=[];wisps=[];
   W=980;H=600;difficulty=0;clock=0;starter=1;resetStreams(23456);
   p={x:0,y:0,r:12,hp:100,max:100,angle:Math.PI/2,form:0,lv:1,power:1,pace:0,
     training:true,moves:{[key]:rank},evolved:{},mods:{},cooldowns:{},buffs:{}};
 }
 function foe(x,y=0) {
   const e={uid:en.length+1,hp:10000,max:10000,r:8,x,y,hits:[],types:[]};
   en.push(e);return e;
 }
 function ticks(n){
   for(let i=0;i<n;i++){clock+=1/90;tickActions();project(1/90)}
 }
 function close(a,b){assert(Math.abs(a-b)<1e-7,a+' vs '+b)}

 setup('dragonPulse');
 const nearPulse=foe(24), farPulse=foe(-117), outside=foe(146);
 act('dragonPulse',nearPulse);p.x=260;
 ticks(5);assert.deepEqual(nearPulse.hits,[8]);assert.deepEqual(farPulse.hits,[]);
 ticks(35);assert.deepEqual(nearPulse.hits,[8]);assert.deepEqual(farPulse.hits,[8]);assert.deepEqual(outside.hits,[]);
 assert.equal(p.moveFields.length,0);

 setup('waterPulse');
 const waterFirst=foe(72), waterNext=foe(132);
 p.crown=20;act('waterPulse',waterFirst);ticks(45);
 assert.deepEqual(waterFirst.hits,[7]);assert.deepEqual(waterNext.hits,[]);
 close(afflictionSpeed(waterFirst),.6);
 p.moves.waterPulse=6;
 act('waterPulse',waterFirst);assert.equal(shots.length,1);ticks(6);
 assert.equal(shots.length,2);assert(shots.every(b=>b.pierce===2));
 assert(shots[0].vy<0&&shots[1].vy>0);assert.equal(p.angle,Math.PI/2);

 setup('auraSphere');
 const vanished=foe(120),nextAura=foe(163,16);
 act('auraSphere',vanished);ticks(1);assert.equal(shots[0].target,vanished);
 vanished.hp=0;ticks(1);assert.equal(shots[0].target,nextAura);
 ticks(55);assert.deepEqual(nextAura.hits,[9]);assert.equal(shots.length,0);

 setup('shadowClaw');
 const primary=foe(55), lateral=foe(38,40), rear=foe(-56), farClaw=foe(121);
 act('shadowClaw',primary);ticks(22);
 assert.deepEqual(primary.hits,[9]);assert.deepEqual(lateral.hits,[9]);
 assert.deepEqual(rear.hits,[]);assert.deepEqual(farClaw.hits,[]);
 p.passive='sharpness';close(attackStats('shadowClaw').damage,9*1.35);

 setup('dragonDarts',6);
 const dartA=foe(202),dartB=foe(0,207),dartC=foe(-213);
 act('dragonDarts',dartA);assert.equal(shots.length,1);ticks(20);
 assert.deepEqual(shots.map(b=>b.target.uid),[1,1,2,3]);
 assert(shots.every(b=>b.seeking&&b.pierce===1));
 assert.equal(p.angle,Math.PI/2);ticks(105);
 assert(dartA.hits.length&&dartB.hits.length&&dartC.hits.length);
 p.mods.dragonDarts=['halo'];act('dragonDarts',dartA);ticks(22);
 assert(shots.filter(b=>b.halo!==undefined).length===4);

 setup('fireFang');
 const victim=foe(100);
 p.crown=20;act('fireFang',victim);ticks(10);assert.deepEqual(victim.hits,[]);
 ticks(5);assert.equal(victim.hits.length,1);assert(victim.burning.until>clock);
 const prior=victim.burning.until;
 act('fireFang',victim);ticks(12);assert(victim.sleepUntil>clock);
 assert.equal(victim.burning.until,prior);
 p.passive='strongJaw';close(attackStats('fireFang').damage,16*1.4);

 setup('bubbleBeam');
 const bubble=foe(174);
 act('bubbleBeam',bubble);ticks(13);
 assert.equal(shots.length,6);
 for(let i=1;i<shots.length;i++)assert(Math.hypot(shots[i].vx,shots[i].vy)<Math.hypot(shots[i-1].vx,shots[i-1].vy));
 ticks(45);assert(bubble.hits.length);close(afflictionSpeed(bubble),.65);
 setup('bubbleBeam',7);p.mods.bubbleBeam=['guide','rear'];
 act('bubbleBeam',foe(160));ticks(3);assert.equal(shots.length,4);assert(shots.some(b=>b.vx<0));
 forget('bubbleBeam');ticks(29);assert.equal(shots.length,0);
`);
  console.log(
    'OK · Dragon Pulse, Water Pulse, Aura Sphere, Shadow Claw, Dragon Darts, Fire Fang e Bubble Beam',
  );
};
