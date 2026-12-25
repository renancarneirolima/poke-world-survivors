// Casos de comportamento independentes dos efeitos aleatórios do cálculo final de dano.
module.exports = (run) => {
  run(`
function burst(){}function hitProps(){}function sliceProps(){}function popNumber(){}function settleTerrain(){}
function damage(e,d){
 assert(Number.isFinite(d));
 if(e.ward&&!e.ignoreWard)return;
 e.hp-=d;
 e.log.push(d);
}
function fresh(key,up=false,rank=up?8:1){
 clock=0;W=960;H=560;starter=15;difficulty=0;resetStreams(2348);
 shots=[];effects=[];en=[];links=[];delayed=[];transit=null;
 p={x:0,y:0,angle:0,form:2,r:12,hp:75,max:100,moving:false,inv:0,power:1,pace:0,buffs:{},cooldowns:{},
 moves:{[key]:rank},mods:{},evolved:{[key]:up}};
}
function foe(x,y=0,hp=10000){
 const e={uid:en.length+1,x,y,hp,max:hp,r:8,types:[],log:[],s:0,mass:1};
 en.push(e);return e;
}
function cast(){act(Object.keys(p.moves)[0],en[0])}
function wait(frames){
 for(let i=0;i<frames;i++){
 clock+=1/90;tickActions(1/90);project(1/90);
 }
}
const count=e=>e.log.length;
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b);

fresh('hammer');let far=foe(100);cast();p.x=50;wait(22);
assert(!count(far));wait(4);assert.equal(count(far),1);assert.equal(p.hp,71);
fresh('hammer');foe(148);cast();wait(35);assert.equal(p.hp,75);
fresh('hammer');p.hp=2;foe(50);cast();wait(35);assert.equal(p.hp,1);

fresh('song');foe(40);cast();assert.equal(shots.length,5);assert.equal(shots[0].pierce,2);
near(shots[0].d,9);cast();near(shots.at(-1).d,9*1.08);assert.equal(p.songStreak,2);
fresh('song',true);foe(28);foe(100);foe(160);foe(220);let strong=foe(330,0,20000);strong.big=true;
cast();assert(!shots.length);wait(26);assert.equal(count(strong),0);wait(3);near(strong.log[0],45);

fresh('turn');let turnTarget=foe(60);cast();wait(35);
near(p.x,0);near(p.y,0);assert.equal(count(turnTarget),2);
fresh('turn',true);foe(45);foe(105);foe(160);cast();wait(55);assert(p.x>160);assert(en.every(count));

fresh('drill');foe(50);foe(155);cast();assert.equal(shots[0].pierce,Infinity);wait(14);
assert(Math.hypot(shots[0].vx,shots[0].vy)<420);wait(100);assert(en.every(e=>count(e)>=2));
fresh('tornado');let pulled=foe(55,15);cast();wait(12);
assert(pulled.y<15);near(pulled.slowPower,.4);en=[];wait(153);
assert.equal(shots.length,6);assert(shots.every(b=>b.pierce===2&&b.len===.4&&b.d===9));
fresh('charge');p.moving=true;p.max=200;
let back=foe(-80);foe(-86);foe(-90);let crowd=foe(120);foe(136);cast();wait(35);
near(p.x,120);near(p.pace,0);assert(!count(back));assert.deepEqual(crowd.log,[12.8,32]);
fresh('charge');p.moving=true;foe(-40);cast();near(p.cooldowns.charge,.4);assert(!p.lunge);

fresh('self');foe(100);foe(145);cast();wait(21);
assert.deepEqual(en.map(count),[1,0]);assert.equal(p.hp,75);near(p.inv,.8);
fresh('self',true);foe(171,0,20);let chained=foe(225);cast();assert.equal(count(chained),0);
wait(14);near(chained.log[0],60);
fresh('sucker');foe(55);foe(109);cast();assert.deepEqual(en.map(count),[1,0]);near(en[0].log[0],14);
fresh('sucker',true);foe(55).ward=true;foe(62,12);foe(-59);cast();
assert.deepEqual(en.map(count),[1,1,0]);assert(!en[0].ignoreWard);

fresh('needles');foe(60);cast();wait(17);assert.equal(count(en[0]),1);near(en[0].log[0],9.6);
p.retaliate(en[0]);near(en[0].log[1],19.2);near(p.thornsUntil,1.5);
fresh('psybeam');foe(110);cast();assert.equal(shots.length,1);assert.equal(count(en[0]),0);
wait(10);assert(shots[0].r>10);wait(60);assert.equal(count(en[0]),6);
fresh('psyshock');foe(67);cast();assert.equal(shots.length,4);wait(71);
assert(shots[0].vx<0);wait(84);assert(count(en[0])>=2);
fresh('psyshock',true);foe(85);let pulledPsy=foe(140);cast();wait(40);
assert(pulledPsy.x<140);assert(pulledPsy.log.every(n=>n<10));wait(55);
assert(pulledPsy.log.some(n=>n>=34));
fresh('future');foe(100);foe(112);foe(121);cast();
assert.equal(effects.length,1);near(effects[0].x,(100+112+121)/3*.55);
en[0].x=61;wait(177);assert(!count(en[0]));wait(6);assert.equal(count(en[0]),1);
fresh('future',true);foe(100);foe(135);cast();wait(55);assert(en[0].x>100);wait(66);assert(en[0].log.includes(58));
fresh('shackle');foe(85);cast();wait(17);assert(count(en[0]));near(en[0].slowPower,.9);assert(!heldStill(en[0]));
fresh('shackle',true);foe(130);cast();assert.equal(shots.length,0);wait(43);assert(!count(en[0]));wait(5);
near(en[0].slowPower,.85);
fresh('hex');foe(70).slowUntil=1;en[0].chill=1;foe(240);foe(400);foe(-140);cast();
near(en[0].log[0],11*1.7);near(en[1].log[0],11*.85);near(en[2].log[0],11*.85**2);assert(!count(en[3]));
fresh('hex',true);foe(70);cast();assert.equal(shots.length,1);wait(43);assert.equal(shots.length,6);
fresh('lariat');foe(65).ward=true;foe(110);cast();wait(130);assert(count(en[0])>=3);assert(!count(en[1]));assert(!en[0].ignoreWard);
fresh('aria');foe(34);cast();wait(12);near(p.hp,77);assert.equal(count(en[0]),1);
fresh('echoed');foe(98);cast();wait(44);assert.equal(count(en[0]),1);cast();wait(44);cast();wait(60);
assert.equal(p.echoStreak,3);assert.deepEqual(en[0].log,[7,8.75,10.5,10.5]);
`);
  console.log(
    'OK · 17 golpes de Sinnoh a Alola e 8 evoluções, com trajetórias, alcance, intervalos e custo de PV',
  );
};
