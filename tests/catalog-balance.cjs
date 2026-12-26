module.exports = (run) => {
  run(`
function hitProps() {}
function burst() {}
function sliceProps() {}
function popNumber() {}
function damage(foe,d) { foe.hp -= d; }
starter=1; clock=0; difficulty=0; W=844; H=390;
resetStreams(4289);
p={id:4, x:0,y:0,r:10,moves:{},mods:{},cooldowns:{},evolved:{},buffs:{},hp:100,max:100,power:1,pace:0,lv:28,form:2,training:true};
function profile(id,rank=1,branch=0){
 const key='dex_'+id;
 p.moves[key]=rank;
 p.mods[key]=rank<4?[]:[forkChoices(key,4)[branch][0]];
 return attackStats(key);
}
for(const [group,ids] of Object.entries(catalog)){
 for(const id of ids){
  const key='dex_'+id, cap=['legend','ultra'].includes(group)?5:8;
  assert.equal(capFor(key),cap);
  assert.equal(forkChoices(key,7).length,cap===5?0:2);
  assert(profile(id).damage>0,id);
  const limits=extraMoves[key].minCooldown;
  if(limits){
   p.cooldown=-2;
   assert.equal(profile(id,cap).cooldown,limits,id);
   p.cooldown=0;
  }
 }
}
assert.equal(profile('roarOfTime').damage,140);
assert.equal(profile('roarOfTime',5).damage,210);
assert.equal(profile('roarOfTime',5,1).damage,250);
assert.equal(profile('acidSpray').amount,5);
assert.equal(profile('acidSpray',5).pierce,2);
assert.equal(profile('acidSpray',5).status,'confuse');
assert.equal(profile('acidSpray',5).amount,7);
assert.equal(profile('acidSpray',5,0).chance,0.55);
assert.equal(profile('acidSpray',5,1).chance,0.3);
const foe={x:62,y:0,r:10,hp:2000,max:2000,uid:1,types:[],contact:14};
en=[foe];shots=[];delayed=[];effects=[];links=[];
addDot(foe,1,2,0);clock=.51;updateAilment(foe);
assert.equal(foe.hp,2000);assert.equal(bodyDamage(foe),7);
addDot(foe,1,2,4);clock=1.01;updateAilment(foe);assert.equal(foe.hp,1996);
const pace=walkSpeed();
profile('autotomize');
act('dex_autotomize',foe);
assert.equal(walkSpeed(),pace+6*unitScale);
forget('dex_autotomize');assert.equal(walkSpeed(),pace);assert.equal(delayed.length,0);
profile('wideGuard');
act('dex_wideGuard',foe);
assert(p.legendShield.block());assert.equal(p.legendShield,null);
forget('dex_wideGuard');
profile('guillotine');
act('dex_guillotine',foe);
for(let i=0;i<36;i++){clock+=1/90;tickActions(1/90)}
assert.equal(foe.hp,1996-58);
`);
  console.log('OK · limites, especializações, estados sem dano, foguetes, guarda e colisão de Guillotine');
};
