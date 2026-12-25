// Cenários de batalha reproduzíveis para os golpes de Galar e Paldea e as oito fusões.
module.exports = (run) => {
  const scene = `
function burst(){} function hitProps(){} function sliceProps(){}
function approx(a,b){assert(Math.abs(a-b)<1e-6,a+' vs '+b)}
function damage(e,d){ e.damage.push(d);e.hp-=d;e.bypass=!!e.ignoreWard }
function foe(x,y=0){
 const e={x,y,uid:1+en.length,r:9,hp:10000,max:10000,damage:[],types:[]};
 en.push(e);return e;
}
function setup(key,rank=1,up=false){
 clock=0;W=960;H=600;starter=23;difficulty=0;
 resetStreams(884);shots=[];links=[];delayed=[];effects=[];en=[];sky=null;
 p={x:0,y:0,r:12,hp:100,max:100,angle:0,form:0,power:1,pace:0,training:true,
    moves:{[key]:rank},mods:{},evolved:{[key]:up},cooldowns:{},buffs:{}};
}
function advance(frames){for(let i=0;i<frames;i++){clock+=1/90;tickActions();project(1/90)}}
`;
  run(
    scene +
      `
setup('sniper');
const nearbyFoe=foe(64);nearbyFoe.hp=20000;
const marked=foe(280),other=foe(350);other.hp=30000;
act('sniper',nearbyFoe);assert.equal(effects[0].x,280);
p.y=105;advance(26);assert(!shots.length);advance(2);
assert.equal(shots.length,1);approx(shots[0].vy/shots[0].vx,-105/280);
advance(45);assert.equal(marked.damage.length,1);
assert(marked.damage[0]>14*1.8 && marked.damage[0]<=14*2.5);
assert(marked.bypass&&!marked.ignoreWard);assert.equal(nearbyFoe.damage.length,0);
assert.equal(p.angle,0);
setup('flower',2);
const first=foe(120),otherFlower=foe(0,-220);
act('flower',first);advance(10);
assert.equal(shots[0].target,first);assert.equal(shots[1].target,otherFlower);
assert.equal(shots[0].turnRate,14);
first.hp=0;advance(1);assert.equal(shots[0].target,otherFlower);
otherFlower.big=true;advance(90);assert(otherFlower.damage.length>0);approx(otherFlower.damage[0],21);
setup('electro',8,true);
const center=foe(10),outer=foe(650);
act('electro',center);advance(1);
assert.equal(links.length,3);assert.equal(shots.length,3);
const initial=dist(shots[0],p);
advance(90);assert(dist(shots[0],p)>initial+80);
assert(center.damage.length);assert(!outer.damage.length);
advance(70);assert.equal(shots.length,0);
setup('step');
p.moving=true;const trail=foe(50),landing=foe(100);
act('step',landing);advance(19);
approx(p.x,88);approx(p.y,0);assert(p.inv>=.32);
assert(trail.damage.length && landing.damage.length);approx(p.pace,baseWalk*.03);
p.moving=false;
for(let i=0;i<6;i++){act('step',landing);advance(19)}
approx(p.x,88);approx(p.y,0);approx(p.pace,baseWalk*.15);
advance(545);approx(p.pace,0);assert.equal(p.danceSteps,0);
`,
  );
  console.log(
    'OK · ponto da mira, dano por distância, troca de alvo, espiral elétrica e dança com aceleração',
  );
  run(
    scene +
      `
function equip(id,level=1){
  setup('fusion',level);
  p.fusion={...fusionList.find(f=>f.id===id),fields:[],next:0};
}
function pulse(at){clock=at;tickFusion(null,1/90)}
const expected={
 firePledge:[74,12,2.2],waterPledge:[76,7,1.65],grassPledge:[55,6,1.3],
 fusionFlare:[102,3,2],fusionBolt:[201,3,2],ionDeluge:[39,4,1],
 freezeDry:[38,2,1.9],nightmare:[60,9,1.1],
};
for(const name of Object.keys(expected)){
 equip(name,5);
 const s=fusionStatsFor();
 assert.deepEqual([s.damage,s.amount,s.cooldown],expected[name]);
 for(let lv=1;lv<5;lv++){
   p.moves.fusion=lv;assert(fusionUpgradeText({gain:1}).length>0);
 }
}
equip('firePledge');const burned=foe(0);
castFusion();assert.equal(p.fusion.fields.length,9);
pulse(.2);assert(!burned.damage.length);pulse(.26);assert.equal(burned.damage.length,1);
approx(burned.damage[0],19.2);pulse(.77);assert.equal(burned.damage.length,2);
equip('waterPledge');const lifted=foe(99);
castFusion();assert.equal(p.fusion.fields.length,4);
approx(fusionStatusBonus(),.25);pulse(.21);assert(!lifted.damage.length);pulse(.23);assert.equal(lifted.damage[0],54);
en=[];pulse(2.61);assert.equal(fusionStatusBonus(),0);
equip('grassPledge');const stuck=foe(85);
castFusion();pulse(.01);assert.equal(stuck.slowPower,.55);
p.x=520;pulse(.75);assert.equal(p.fusion.fields[0].x,520);
castFusion();assert.equal(p.fusion.fields.filter(z=>z.kind==='swamp').length,1);
for(const name of ['fusionFlare','fusionBolt']){
  equip(name);const lone=foe(70),one=foe(240),two=foe(280);
  castFusion();assert.equal(p.fusion.fields[0].x,260);
  pulse(.59);assert(!one.damage.length);pulse(.61);
  assert(!lone.damage.length);assert.equal(one.damage.length,2);assert.equal(two.damage.length,2);
  approx(one.damage[0],name==='fusionFlare'?84:165);approx(one.damage[1],.15*one.damage[0]);
}
equip('ionDeluge',5);sky={id:'rain'};foe(99);
castFusion();assert.equal(p.fusion.fields.length,5);
castFusion();castFusion();assert.equal(p.fusion.fields.length,12);
equip('freezeDry');const frozen=foe(120);
castFusion();pulse(.05);assert(!frozen.damage.length);pulse(.5);assert.equal(frozen.damage.length,1);
equip('nightmare');const first=foe(90),other=foe(220);first.poison={until:3};
castFusion();approx(first.damage[0],46*3);approx(other.damage[0],46*.85);
pulse(.31);assert.equal(first.damage.length,1);pulse(.34);assert.equal(first.damage.length,2);
pulse(.37);assert.equal(other.damage.length,2);
`,
  );
  run(
    scene +
      `
function resume(){mode='play'}
function journalFusion(){}function popNumber(){}function say(){}
setup('wisp',8);starter=24;
p.moves={swift:1,wisp:8,step:1,drum:8};p.mods={wisp:['drain']};p.evolved={drum:true};
mode='fuseConfirm';
const pair=availableFusions().find(option=>option.recipe.id==='firePledge');
assert(pair);
fusionMenu={from:'play',player:p,options:[pair],index:0};
confirmFusion();
assert.equal(Object.keys(p.moves).join(','),'swift,fusion,step');
assert.equal(p.fusion.drain,.35);
assert(p.banished.has('drum')&&p.banished.has('wisp'));
assert.equal(availableFusions().length,0);
p.hp=25;
fusionHit(foe(90),fusionStatsFor(),p);
assert.equal(p.hp,35);
`,
  );
  console.log('OK · posição da fusão e maior drenagem dos dois ingredientes');
  console.log('OK · curvas de nível e colisões temporizadas das oito fusões, clima, estados e arco-íris');
};
