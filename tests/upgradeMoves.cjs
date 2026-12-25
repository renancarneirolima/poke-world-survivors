// Substituição de golpes e efeitos que atravessam quadros da simulação.
module.exports = (run) => {
  run(`
function burst(){}
function popNumber(){}
function damage(e,d){e.hp -= d}
difficulty=0;starter=1;clock=8;shots=[];en=[];delayed=[];
p={x:0,y:0,max:100,hp:25,form:2,inv:0,lv:28,angle:2,moves:{basic:8,orbit:8},mods:{basic:['guide','split'],orbit:['drain','arc']},evolved:{},item:1,cd:5,cooldowns:{},fires:[{},{blast:true}]};
let fired=[];
for(const key of ['basic','orbit']){
  castAs(key,()=>{
   shoot(p,0,1,5,180,7,1);
   later(.15,()=>fired.push(key));
  });
}
p.moveFields=[{key:'basic'}, {key:'orbit',born:99,until:100}];
p.patches=[{key:'basic'},{key:'orbit'}];
applyCard({key:'basic',evolve:true});
assert(!p.mods.basic && !moveDrain('basic'));assert.equal(p.cd,.3);
assert.deepEqual(shots.map(b=>b.moveKey),['orbit']);assert.deepEqual(p.fires,[{blast:true}]);
assert.equal(p.patches.length,1);assert.equal(p.moveFields[0].key,'orbit');
clock=8.2;tickActions();assert.deepEqual(fired,['orbit']);
applyCard({key:'orbit',evolve:true});
assert(!p.mods.orbit);assert.equal(moveDrain('orbit'),.2);assert.equal(shots.length,0);
pathHit('orbit',{hp:100},90,1);
assert.equal(p.hp,35);
healFromHit('orbit',100,.2);assert.equal(p.hp,35);
healFromHit('leech',100,.5);assert.equal(p.hp,45);
clock+=.5;healFromHit('orbit',100,.2);assert.equal(p.hp,50);
forget('orbit');assert(!moveDrain('orbit'));
for(const [key,share] of [['drum',.35],['roost',.5]]){
  p.moves[key]=8;p.mods[key]=['drain'];evolveTechnique(key);
  assert.equal(moveDrain(key),share);
  const hp=p.hp;
  pathHit(key,{hp:20},60,1);
  assert.equal(p.hp-hp,20*share);
}
p.pace=16;p.stepBoost=11;p.danceSteps=3;p.stepUntil=clock+3;
forget('step');assert.equal(p.pace,5);assert.equal(p.danceSteps,0);
p.cooldown=-.95;p.speed=5;
for(const key of ['quick','self','turn'])for(const up of [false,true]){
  p.moves[key]=up?12:8;p.evolved[key]=up;
  assert(attackStats(key).cooldown>=1.5);
}
p.training=true;
let hits=0;en=[{x:39,y:0,r:4,hp:20}];
moveLunge(0,100,{hit:()=>hits++,radius:4,done:()=>moveLunge(Math.PI,100)});
for(let i=0;i<30;i++)advanceLunge(1/90);
assert.equal(hits,1);assert(Math.abs(p.x)<1e-8);assert.equal(p.angle,2);
p.moves.step=1;
castAs('step',()=>moveLunge(0,24,{done:()=>later(.1,()=>hits++)}));
advanceLunge(.2);
assert.equal(delayed[0].key,'step');
castAs('step',()=>moveLunge(0,24));
forget('step');
assert(!p.lunge);assert.equal(delayed.length,0);
`);
  console.log('OK · evolução exclui os tiros antigos, preserva drenagem e separa a cura por golpe');
};
