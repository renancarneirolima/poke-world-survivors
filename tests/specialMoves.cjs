module.exports = (run) => {
  run(`
function burst(){}
function damage(e,d,k,crit,isSpecial){
 assert(isSpecial)
 ;(e.hits??=[]).push([d,k])
}
mode='play';W=960;H=540;clock=0
for (starter=0;starter<27;starter++){
 p={speed:0}
 const kind=starter===6||starter===24?3:starter%3
 assert.equal(specialKind(),kind)
 assert.equal(rechargeTime(),[11,10,12,8][kind])
 p.speed=5
 assert.equal(rechargeTime(),kind===1?7:[11,0,12,8][kind]*paceOf())
}
starter=2
p={x:0,y:0,angle:0,inv:0,lv:1,form:0,ult:0,moves:{},training:true}
const on={x:10,y:44,hp:900,r:3},off={x:90,y:20,hp:900,r:3}
en=[off,on]
shots=[{x:10,y:44,bad:true},{x:10,y:-40,bad:true},{x:10,y:44,bad:false}]
superMove()
assert.equal(p.ult,12);assert.equal(specialSpeed(),.45);assert.equal(p.inv,0)
clock=.54;tickActions();assert(!p.specialField);assert(!on.hits)
p.angle=Math.PI/2;p.x=10;p.y=20
clock=.55;tickActions()
assert.equal(p.specialField.len,420);assert.equal(p.specialField.kind,2);assert.equal(specialSpeed(),.3)
assert.equal(shots.length,3);assert(!on.hits)
p.angle=0;p.x=100
clock=.57;tickActions()
assert.equal(on.hits.length,1);assert.deepEqual(on.hits[0],[30*.22,2]);assert(!off.hits)
assert.equal(shots.length,2);assert.equal(shots[0].y,-40);assert(!shots[1].bad)
clock=.572;tickActions();assert.equal(on.hits.length,1)
clock=.60;tickActions();assert.equal(on.hits.length,2)
clock=.72;tickActions();assert.equal(on.hits.length,3)
clock=1.32;tickActions();assert.equal(specialSpeed(),1);assert(p.specialField)
clock=1.6;tickActions();assert(!p.specialField)
p.ult=.2;p.form=2;p.lv=6;p.wideLens=1
superMove();assert(!p.specialCharge)
clock+=.21;p.ult=-.01;tickActions();assert(p.specialCharge)
clock+=.56;tickActions()
assert.equal(p.specialField.len,210*unitScale*1.1*1.35)
assert.equal(p.specialField.power,52*1.2*.22)
`);
  run(`
function burst(){}
function damage(e,d,k){e.hits=(e.hits||0)+1;e.d=d;assert.equal(k,0)}
mode='play';starter=0;clock=0
p={x:0,y:0,angle:0,inv:0,lv:1,form:0,ult:0,moves:{},training:true}
const near={x:62,y:0,r:3,hp:1e3},far={x:10+100*Math.cos(.4),y:100*Math.sin(.4),r:3,hp:1e3}
en=[near,far]
superMove()
assert.equal(specialSpeed(),.45);assert.equal(p.inv,0)
clock=.39;tickActions();assert(!near.hits)
p.x=10;clock=.4;tickActions()
assert.equal(specialSpeed(),1);assert.equal(near.hits,1);assert.equal(near.d,30)
assert.equal(near.slowUntil,1);assert.equal(near.slowPower,.75)
assert(!far.hits)
clock=.54;tickActions();assert.equal(near.hits,1);assert.equal(far.hits,1)
clock=1.35;tickActions();assert(!p.specialField)
p.form=2;p.ult=0
superMove();clock+=.41;tickActions()
const outer=p.specialField.points.filter(v=>v.delay===.26)
assert(outer.length>0);assert(Math.abs(dist(p,outer[0])-74*unitScale*1.3)<1e-6)
assert.equal(p.specialField.power,54)
`);
  run(`
function damage(e,d){(e.hits??=[]).push(d)}
function burst(){}
mode='play';W=960;H=540;clock=0
function jump(){
 superMove()
 for(let i=0;i<11;i++){clock+=1/90;tickActions(1/90)}
}
for (starter of [6,24]) for(const form of [0,2]){
 p={x:0,y:0,angle:Math.PI/2,inv:0,lv:1,form,ult:0,moves:{},training:true}
 const a={x:80,y:0,r:3,hp:1e3}, b={x:220,y:0,r:3,hp:1e3}
 en=[a,b]
 const power=form===2?40:24
 jump()
 assert(Math.abs(p.x-100)<.001);assert.equal(p.angle,Math.PI/2)
 assert.deepEqual(a.hits,[power*.6,power]);assert.equal(p.bladeChain.last,a)
 assert.equal(p.inv,.3);assert.equal(p.ult,0)
 clock+=.16;tickActions();assert.equal(p.bladeChain.last,a);assert.equal(a.hits.length,2)
 jump();assert.equal(p.bladeChain.last,b)
 jump()
 if(form===2){assert.equal(p.bladeChain.last,a);jump()}
 assert.equal(p.ult,8);assert(!p.bladeChain)
 p.ult=0;p.herb=2
 jump();reduceSpecialTime();assert.equal(p.ult,0)
 clock+=.51;tickActions();assert.equal(p.ult,7.5);assert(!p.bladeChain)
 p.ult-=1
 for(let i=0;i<20;i++)reduceSpecialTime()
 assert.equal(p.ultDuration,4);assert.equal(p.ult,3)
 p.ult=0;p.x=p.y=0
 en=[{x:0,y:260,r:3,hp:1e3},{x:350,y:0,r:3,hp:1e3}]
 jump();assert(!p.bladeChain);assert.equal(p.ult,8);assert(Math.abs(p.y-140)<.001)
}
`);
  console.log('OK · especiais dos 27 parceiros, carga, jato, raízes, cortes e recarga com Power Herb');
};
