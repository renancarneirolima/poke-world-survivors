// Casos com alvos controlados. A bateria de tests/game.cjs cobre as quatro combinações por golpe.
module.exports = (run) => {
  run(`
function burst() {}
function hitProps() {}
function sliceProps() {}
function popNumber() {}
function motion() { return null; }
function damage(e,d,k,crit,special,tag) {
  assert(Number.isFinite(d));
  e.hits.push({d,tag,crit});
  e.hp -= d;
  e.sleepUntil = 0;
}
function arena(keys,positions=[30,80,150]) {
  W=900; H=460; clock=0; starter=0; difficulty=0;
  resetStreams(9043); resetClimate();
  shots=[]; links=[]; effects=[]; delayed=[]; shake=0;
  p={x:0,y:0,hp:75,max:100,r:10,angle:0.71,inv:0,lv:28,form:2,pace:0,power:1,training:true,
     moves:Object.fromEntries(keys.map(k=>[k,1])),mods:{},evolved:{},buffs:{},cooldowns:{}};
  en=positions.map((x,uid)=>({x,y:0,r:8,uid,hp:10000,max:10000,hits:[],s:0,types:[],contact:8}));
}
function tick(count) {
  while (count--) {
    clock += 1/90;
    p.inv -= 1/90;
    tickActions(1/90);
    project(1/90);
  }
}

// Dig e Fly usam a mesma proteção. Um não pode encerrar o outro.
arena(['dex_dig','fly']);
en[0].elite=true; en[0].max=30000;
en[2].big=true;
act('dex_dig',en[0]); act('fly',en[0]); tick(21);
assert(p.flight.dig && p.hidden && p.inv>0);
forget('fly');
assert(p.flight.dig && p.hidden);
tick(65);
assert(!p.hidden && !p.flight && p.inv>0);
assert.equal(p.x,en[2].x);
assert.equal(en[2].hits.length,1);
assert.equal(en[0].hits.length,0);
assert.equal(p.angle,0.71);
arena(['dex_dig','fly']);
act('fly',en[0]); act('dex_dig',en[0]); tick(12);
assert(!p.flight.dig); forget('dex_dig'); assert(p.hidden && p.flight);
forget('fly'); assert(!p.hidden && !p.flight);
arena(['dex_dig']);
act('dex_dig',en[0]); tick(15); forget('dex_dig'); tick(96);
assert(!p.hidden && !p.flight && p.inv<=0);
assert.equal(p.x,0);
assert(!en.some(e=>e.hits.length));

for(const active of [false,true]) {
  arena(['dex_forcePalm']);
  if(active) en[0].paralyzedUntil=1;
  act('dex_forcePalm',en[0]); tick(35);
  assert.equal(en[0].hits.length,1);
  assert.equal(en[1].hits.length,Number(active));
}
arena(['dex_iceBall'],[33,72,116,156]);
act('dex_iceBall',en[0]); tick(55);
assert.deepEqual(en.flatMap(e=>e.hits.map(h=>h.d)),[7,14,28,35]);
assert(en[3].frozen>clock && !en[2].frozen);
arena(['dex_dreamEater']);
en[1].sleepUntil=3;
act('dex_dreamEater',en[0]); tick(38);
assert.equal(en[1].hits[0].d,33);
assert(!en[1].sleepUntil && p.hp>75);
arena(['dex_curse']);
p.hp=24; act('dex_curse',en[0]); assert.equal(p.hp,24);
p.hp=100; en[2].big=true; act('dex_curse',en[0]); tick(4);
assert.equal(p.hp,85); assert.equal(en[2].hits.length,1); assert.equal(en[0].hits.length,0);

arena(['dex_weatherBall']);
for (const [front,tag] of [['rain',2],['snow',9],['fog',10],['sun',1],['sand',17]]) {
  beginWeather(front,10); act('dex_weatherBall',en[0]);
  beginWeather('clear',10); tick(36);
  assert.equal(en[0].hits.at(-1).tag,tag);
}
arena(['dex_magicCoat']);
act('dex_magicCoat',en[0]);
for (let i=0;i<9;i++) shoot(en[0],Math.PI,4,10,120,3,1);
tickActions(1/90);
assert.equal(shots.filter(s=>s.bad).length,1);
assert(shots.slice(0,8).every(s=>s.vx>0 && s.moveKey==='dex_magicCoat'));
forget('dex_magicCoat');
assert.equal(shots.length,1);
arena(['dex_ironDefense']);
act('dex_ironDefense',en[0]); tick(2);
assert(p.legendShield.block());
assert(!p.legendShield && p.inv>0);
assert(en[1].hits.length===1);
arena(['dex_bite']);
for(let i=0;i<5;i++) act('dex_bite',en[0]);
assert.equal(en[0].mark.stacks,3);
assert.deepEqual(en[0].hits.map(h=>Math.round(h.d)),[10,14,18,22,22]);
arena(['dex_corrosiveGas'],[30,140,250,360]);
act('dex_corrosiveGas',en[0]); tick(2);
assert(en[0].poison && !en[1].poison);
en[0].hp=0; tick(1);
assert(en[1].poison && !en[2].poison);
en[1].hp=0; tick(1);
assert(en[2].poison);
en[2].hp=0; tick(1);
assert(!en[3].poison);
en[3].x=30; tick(2);
assert(en[3].poison);
en[3].hp=0; en[1].hp=10000; en[1].poison=null; tick(1);
assert(en[1].poison);
for(const key of ['dex_rollout','dex_wildCharge','dex_dualWingbeat']) {
  arena([key]);
  act(key,en[0]); tick(13);
  assert(familyHaste()>1);
  forget(key);
  assert.equal(familyHaste(),1);
}
for(const key of ['dex_flareBlitz','dex_powderSnow']) {
  arena([key]);
  act(key,en[0]); assert(en[0].hits.length>0);
  p.x=96; p.moving=true; tick(3);
  assert(p.moveFields.length>=3);
  forget(key); assert(!p.moveFields.length && !p.ongoingMoves.length);
}
function replayDie() {
  arena(['dex_metronome']);
  for(let i=0;i<15;i++){
    act('dex_metronome',en[0]); tick(180);
  }
  return en.map(e=>e.hits);
}
const first=replayDie();
assert(first.some(history=>history.length));
assert.deepEqual(replayDie(),first);
`);
  console.log('OK · Dig e Fly, perfuração, clima, dreno, escudos, rastros, marcas e repetição de Metronome');
};
