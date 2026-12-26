// Comportamentos próprios das técnicas de famílias e eventos. O simulador
// separa dano bruto e tipo para não depender da oscilação aleatória de dano.
module.exports = (run) => {
  run(`
function damage(e,d,k,crit,special,tag=k) {
  assert(Number.isFinite(d) && d > 0, String(d));
  e.hits.push({d, tag});
  e.hp -= d;
}
function burst(){}
function hitProps(){}
function sliceProps(){}
function popNumber(){}
function startEvent(id, form=2) {
  const key='dex_'+id;
  clock=0; kills=0; W=960; H=450; starter=1; sky=null;
  shots=[]; effects=[]; delayed=[]; links=[]; wisps=[];
  p={x:0,y:0,id:6,r:12,hp:63,max:100,form,lv:28,pace:0,angle:0,power:1,
    moves:{[key]:1},mods:{},evolved:{},cooldowns:{},buffs:{},training:true};
  en=Array.from({length:5},(_,i)=>({
    uid:i+1,hp:1e5,max:1e5,r:12,x:30+i*12,y:0,types:[1],hits:[]
  }));
  resetStreams(627);
  return key;
}
function advance(frames) {
  for(let i=0;i<frames;i++) {
    clock+=1/90;
    tickActions(1/90);
    project(1/90);
  }
}
const events = extraKeys().filter((k)=>extraMoves[k].group==='event');
assert.equal(events.length,72);
for(const id of events) {
  const key=startEvent(extraMoves[id].id);
  act(key,en[0]);
  advance(6);
  forget(key);
  assert.equal(p.lunge ?? null,null,id);
  for(const bucket of [p.moveFields,p.ongoingMoves,p.patches,p.nextLunges,shots,delayed])
    assert(!bucket?.length,id);
  const hits = en.map(e=>e.hits.length);
  advance(120);
  assert.deepEqual(en.map(e=>e.hits.length),hits,id);
}
// Um alvo na direção oposta ao olhar ainda é atingido. Nenhuma técnica vira o parceiro.
for (const id of events) {
  const key = startEvent(extraMoves[id].id);
  p.angle = Math.PI;
  act(key,en[0]);
  advance(160);
  assert(en.some(e=>e.hits.length>0), id);
  assert.equal(p.angle,Math.PI,id);
}
// O desenho usa o tipo escolhido para o ataque real. Toda a animação é cancelável,
// inclusive quando o desenho chama uma técnica evoluída, um terremoto ou um vórtice.
for(const boss of [true,false]) for(let type=0;type<tags.length;type++){
  if(tags[type]==='ITEM') continue;
  const key=startEvent('sketch');
  en[2].big=boss;
  en[boss?2:0].types=[type];
  act(key,en[0]);
  assert.equal(p.sketchInk.tag,type);
  assert.equal(p.sketchInk.boss,boss && [0,1,2,3,5,8,9,10,16,17].includes(type));
  advance(60);
  assert(en.flatMap(e=>e.hits).every(hit=>hit.tag===type));
  assert.deepEqual(Object.keys(p.moves),[key]);
  forget(key);
  for (const bucket of [p.moveFields,p.ongoingMoves,shots,delayed]) assert(!bucket?.length);
}
let key=startEvent('sketch');
for(const type of [1,2,3,4]){
  en[0].types=[type];
  act(key,en[0]);
  assert.equal(p.sketchInk.tag,type===4?4:1);
}
forget(key);
assert(!p.sketchInk);
key=startEvent('rotomDischarge');
for(const tag of [1,2,9,5,0,1]){
  act(key,en[0]);
  if(tag===5) {
    const fans = p.moveFields.filter(z=>z.k===paintType[5]);
    assert.equal(fans.length,4);
    advance(2);
    assert(Math.abs(dist(fans[0],p)-72)<0.01);
  } else assert.equal(shots.at(-1).element,tag);
}
forget(key);
assert.equal(p.appliance,undefined);
key=startEvent('transform');
en[2].big=true; en[2].types=[9];
act(key,en[0]);
advance(1);
assert.equal(en[2].hits[0].tag,9);
assert.equal(p.id,6);
assert.deepEqual(Object.keys(p.moves),[key]);
key=startEvent('electroShot');
act(key,en[0]);
assert(!en[0].hits.length);
advance(74);
const dry = en[0].hits[0].d;
sky={id:'rain'};
act(key,en[0]);
advance(1);
assert.equal(en[0].hits[1].d,dry*1.5);
key=startEvent('voltSwitch');
en.length=1;
act(key,en[0]);
advance(135);
assert.equal(en[0].hits.length,2);
key=startEvent('poisonJab');
addDot(en[0],0,3,4); addDot(en[0],0,3,4); addDot(en[0],1,3,4);
act(key,en[0]);
advance(1);
assert.equal(en[0].hits[0].d,10);
assert(Math.abs(en[0].hits[1].d-0.9*16*(3-1/90))<1e-6);
assert(en[0].burning);
assert.equal(en[0].poison,null);
key=startEvent('icicleCrash');
en[1].hp--; en[2].big=true;
act(key,en[0]);
advance(38);
assert(en[0].frozen>clock);
assert(!en[1].frozen);
assert(!en[2].frozen);
key=startEvent('teatime');
act(key,en[0]);
advance(75);
assert.equal(p.hp,63);
p.x=52;
advance(85);
assert.equal(p.hp,64);
forget(key);
advance(100);
assert.equal(p.hp,64);
key=startEvent('steelWing');
p.guardUntil=0.3;
act(key,en[0]);
advance(20);
assert(p.guardUntil>0.7 && p.guardUntil<0.9);
forget(key);
assert.equal(p.guardUntil,0.3);
function launch(id, frames=90, setup=()=>{}, form=2) {
  const key=startEvent(id,form);
  setup();
  act(key,en[0]);
  advance(frames);
  return en[0].hits.map(h=>h.d);
}
assert.deepEqual(launch('crossChop'),[8,8]);
assert.deepEqual(launch('nightSlash',20,()=>{en[0].big=true;}),[13]);
assert.deepEqual(launch('dualChop',10),[7]);
advance(10);
assert.equal(en[0].hits.length,2);
assert.deepEqual(launch('wingAttack'),[10,10]);
assert.deepEqual(launch('cometPunch'),[5,5,5]);
assert.deepEqual(launch('tripleKick'),[5,10,15]);
assert.deepEqual(launch('firePunch',12,()=>{en[0].x=-60;}),[13]);
assert.deepEqual(launch('bugBite',40,()=>{},0),[7]);
assert.deepEqual(launch('bugBite'),[7,7]);
assert.deepEqual(launch('jetPunch'),[11]);
assert(Math.abs(p.x - 93.6) < 0.001);
assert.deepEqual(launch('fishiousRend'),[22]);
assert.deepEqual(launch('boltBeak',50,()=>{for (const foe of en) foe.hp--;}),[10]);
assert.deepEqual(launch('jumpKick'),[8.8,22]);
assert.deepEqual(launch('highJumpKick'),[22]);
assert.equal(p.highKickChain,1);
act('dex_highJumpKick',en[0]);
for(const foe of en) foe.y=220;
advance(50);
assert.equal(p.hp,57);
assert.equal(p.highKickChain,0);
assert.deepEqual(launch('eggBomb',44),[]);
advance(3);
assert.equal(en[0].hits[0].d,12);
assert.deepEqual(launch('flameBurst'),[10]);
assert.deepEqual(en[1].hits.map(h=>h.d),[5]);
assert.deepEqual(launch('shadowSneak'),[9]);
assert.equal(en.filter(e=>e.hits.length>0).length,2);
assert.deepEqual(launch('shadowPunch'),[10]);
assert.deepEqual(launch('psychoCut',30,()=>{en[0].chill=3;}),[10,10]);
assert.deepEqual(launch('stormThrow',15,()=>{en[0].mark={until:3};}),[20.8]);
assert.deepEqual(launch('venomDrench',160,()=>{en.length=1;en[0].x=470;}),[20,10]);
assert(en[0].poison.until>clock);
assert.deepEqual(launch('hyperVoice'),[7,7]);
assert.deepEqual(launch('auraWheel',45,()=>{clock=6;}),[9*1.35]);
assert.equal(en[0].hits[0].tag,14);
launch('powerGem',1,()=>{p.hp=49;en[0].x=200;});
assert.equal(shots[0].pierce,3);
assert(Math.abs(Math.hypot(shots[0].vx,shots[0].vy)-475)<0.001);
key=startEvent('falseSurrender');
act(key,en[0]);
en[0].y=200;
advance(60);
assert.equal(en[0].hits.length,0);
assert.equal(en[1].hits[0].d,12);
key=startEvent('populationBomb');
for(let i=0;i<8;i++) act(key,en[0]);
assert.equal(p.moveFields.filter(z=>z.mouse).length,5);
advance(60);
assert.equal(en[0].hits.length,10);
key=startEvent('crushClaw');
for(let i=0;i<6;i++) {
  act(key,en[0]);
  advance(85);
}
assert.equal(en[0].hits.length,6);
assert.equal(en[0].hits[5].d,11*2.2);
assert.equal(p.crushChain,null);
key=startEvent('powerTrip');
act(key,en[0]);
kills += 3;
advance(40);
act(key,en[0]);
advance(20);
assert.equal(en[0].hits[1].d,12.4);
advance(390);
assert.equal(p.tripChain.count,2);
forget(key);
assert.equal(p.tripChain,undefined);
assert.equal(p.ongoingMoves.length,0);
key=startEvent('beatUp');
act(key,en[0]);
kills += 6;
advance(30);
assert.equal(p.packHunt.streak,6);
advance(200);
assert.equal(p.packHunt.streak,0);
key=startEvent('voltSwitch');
act(key,en[0]);
advance(135);
assert.equal(en.flatMap(e=>e.hits).length,2);

`);
  console.log('OK · 72 golpes de eventos, 36 cenários de Sketch, mira, séries, investidas, retorno, estados e cura');
};
