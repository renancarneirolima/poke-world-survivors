// Casos de regressão integrados ao ambiente de tests/game.cjs.
module.exports = (run) => {
  run(`
function draft() {}
function burst() {}
function close(a,b){assert(Math.abs(a-b)<1e-7,a+' ≠ '+b)}
clock=0
for(starter=0;starter<27;starter++){
  for(let i=0;i<3;i++){
    mode='passive'
    p={x:0,y:0,r:10,hp:100,max:100,form:1,lv:12,power:1,pace:0,moves:{basic:1},evolved:{}}
    choosePassive(i)
    assert.equal(p.passive,passiveOptions()[i])
    tickPassive(.1)
    assert(Number.isFinite(attackPower()) && Number.isFinite(walkSpeed()) && Number.isFinite(paceOf()))
    assert(Number.isFinite(attackStats('basic').damage))
  }
}
starter=16
assert.equal(passiveOptions().join(' '),'blaze synchronize magician')
p.passive='magician'
loot=[]
passiveKill({weight:20,xp:4,x:10,y:15})
assert.equal(loot.length,1);assert.equal(loot[0].value,12)
p.passive='synchronize'
close(attackStats('psybeam',1).chance,.18)
p.passive='strongJaw'
close(attackStats('crunch',1).damage,moveTuning.crunch.damage[0]*1.4)
p.passive='contrary'
for(let i=0;i<18;i++)passiveHurt()
close(passiveStat('might'),.3)
p.passive='moxie';p.perkStacks=0
for(let i=0;i<40;i++)passiveKill({})
close(passiveStat('might'),.3)
clock=2.1;tickPassive(.1);close(passiveStat('might'),.28)
p.passive='bulletproof'
close(passiveDefense([],projectileSource('Disparo')),.6)
p.passive='damp'
assert(passiveImmune(hitSource({types:[8]},'Self-Destruct')))
assert(!passiveImmune(hitSource({types:[8]},'Disparo')))
assert.equal(recipeItems.bolt,'magnet')
p.pull=5;close(damageBonus(8),0)
p.magnet=3;close(damageBonus(8),.3)
starter=20;p.passive='liquidVoice';p.item=2
// Sparkling Aria é de água e sonora. 20% do item, 10% de água e 30% de som.
close(attackStats('aria',1).damage*(1+damageBonus(2)),moveTuning.aria.damage[0]*1.6)
starter=6;p.passive='sharpness';p.item=3
close(attackStats('basic',1).damage*(1+damageBonus(0)),moveTuning.leaf.damage[0]*1.65)
close(attackStats('basic',8,true).damage*(1+damageBonus(0)),moveTuning.superleaf.damage[0]*1.65)
`);
  run(`
clock=0;starter=0;p={x:0,y:0,mods:{ice:['halo']}}
const e={x:0,y:0,hp:20,r:10,uid:1},bossFoe={big:true,hp:20}
attackStatus(e,{status:'slow',chance:1,time:2,power:.4},1)
assert.equal(afflictionSpeed(e),.6)
paralyzeFoe(e,2)
assert(heldStill(e));clock=.5;assert(!heldStill(e))
assert(Math.abs(afflictionSpeed(e)-.45)<1e-7)
slowFoe(bossFoe,2,.4);assert.equal(bossFoe.slowUntil,1.5)
confuseFoe(bossFoe,2);assert(!wanderConfused(bossFoe,.01))
confuseFoe(e,2);assert(!heldStill(e));assert(Number.isFinite(e.wanderAngle))
clock=3;assert.equal(afflictionSpeed(e),1)
const b={x:0,y:0,age:.2,angle:0,vx:100,vy:0,bounces:2,pierce:2,hit:new Set(),len:2}
en=[{uid:3,x:0,y:10,hp:10}]
assert(!bounceShot(b));assert.equal(b.bounces,2)
b.pierce=1;assert(bounceShot(b));assert.equal(b.bounces,1)
prepareShot(b,'ice',9,{area:1.6,duration:2});advancePathShot(b,.01)
assert(Math.abs(dist(b,p)-38*unitScale*1.6)<.0001)
`);
  console.log('OK · 81 escolhas de habilidade, Magician, Magnet, estados, ricochete e Satélites');
};
