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
  clock=0; W=960; H=450; starter=1; sky=null;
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
  assert.equal(shots.at(-1).element,tag);
}
forget(key);
assert.equal(p.appliance,undefined);
key=startEvent('transform');
en[2].big=true; en[2].types=[9];
act(key,en[0]);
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
assert.equal(en[0].hits[1].d,dry*1.5);
key=startEvent('voltSwitch');
en.length=1;
act(key,en[0]);
advance(135);
assert.equal(en[0].hits.length,2);
key=startEvent('poisonJab');
addDot(en[0],0,3,4); addDot(en[0],0,3,4); addDot(en[0],1,3,4);
act(key,en[0]);
assert.equal(en[0].hits[0].d,40);
assert(en[0].burning);
assert(!en[0].poison || en[0].poison.stacks===1);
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
assert.equal(p.hp,64);
forget(key);
advance(100);
assert.equal(p.hp,64);
key=startEvent('steelWing');
p.guardUntil=0.3;
act(key,en[0]);
assert.equal(p.guardUntil,0.7);
forget(key);
assert.equal(p.guardUntil,0.3);
`);
  console.log('OK · 72 trocas de golpe, Transform, Sketch, Rotom, chuva, retorno, veneno, gelo e cura');
};
