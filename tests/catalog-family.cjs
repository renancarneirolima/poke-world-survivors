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
  if(active) assert.equal(en[1].hits[0].d, 17 * 0.8);
}
arena(['dex_iceBall'],[33,72,116,156]);
act('dex_iceBall',en[0]); tick(55);
assert.deepEqual(en.flatMap(e=>e.hits.map(h=>h.d)),[7,14,28,35]);
assert(en[3].frozen>clock && !en[2].frozen);
arena(['dex_rollout'],[36]);
p.angle=0;
act('dex_rollout',en[0]); tick(44);
assert.equal(en[0].hits.length,1);
assert(p.x > 65 && p.y === 0);
p.angle=Math.PI;
tick(4); assert.deepEqual(en[0].hits.map(h=>h.d),[5,10]);
forget('dex_rollout'); const stopped=p.x; tick(6);
assert(!p.rolloutUntil && p.x===stopped);
arena(['dex_gigaImpact'],[30,125]);
act('dex_gigaImpact',en[1]); tick(36);
assert.deepEqual(en[0].hits.map(h=>h.d),[42*0.35,42]);
assert(p.beamRootUntil>clock);
arena(['dex_dreamEater']);
en[1].sleepUntil=3;
act('dex_dreamEater',en[0]); tick(38);
assert.equal(en[1].hits[0].d,33);
assert(!en[1].sleepUntil && p.hp>75);
arena(['dex_curse']);
p.hp=24; act('dex_curse',en[0]); assert.equal(p.hp,24);
p.hp=100; en[2].big=true; act('dex_curse',en[0]); tick(42);
assert.equal(en[2].hits.length,0); tick(4);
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
assert(!en[1].hits.length);
tick(17);
assert.equal(en[1].hits.length,1);
assert.equal(en[1].hits[0].d,20);
assert.equal(en[2].hits.length,0);
arena(['dex_bite']);
for(let i=0;i<5;i++) { act('dex_bite',en[0]);tick(12); }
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
assert(en[3].poison);
assert.equal(en[3].poison.power,0.75**3);
en[3].x=30; tick(2);
assert(en[3].poison);
en[3].hp=0; en[1].hp=10000; en[1].poison=null; tick(1);
assert(en[1].poison);
arena(['dex_corrosiveGas'],[30,140,147,156]);
act('dex_corrosiveGas',en[0]); tick(2);
const poisoned=en.find(e=>e.poison);
for(const e of en) if(e!==poisoned) {
  e.x=poisoned.x+80+e.uid; e.poison=null;
}
poisoned.hp=0;tick(1);
assert.equal(en.filter(e=>e!==poisoned&&e.poison).length,2);
for(const key of ['dex_wildCharge','dex_dualWingbeat']) {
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

// Metronome não concede as habilidades que sorteia, nem deixa efeitos soltos ao ser trocado.
assert.deepEqual(familyDraws.map(group=>new Set(group).size),[18,12]);
for(const up of [false,true]) {
  for(const id of familyDraws[Number(up)]) {
    const key='dex_metronome';
    arena([key],[25,55,85,120,160,200,240,280,320]);
    p.moves[key]=8;
    const context={key,rank:8,stats:attackStats(key),target:en[0],a:angle(p,en[0]),echo:false};
    castAs(key,()=>familyInvoke(context,id,up));
    tick(56);
    assert.deepEqual(Object.keys(p.moves),[key]);
    assert(!Object.keys(p.evolved).length);
    assert.equal(p.angle,0.71);
    assert(shots.every(b=>b.moveKey===key),id);
    assert((p.moveFields||[]).every(z=>z.key===key),id);
    assert((p.ongoingMoves||[]).every(z=>z.key===key),id);
    assert(en.some(e=>e.hits.length),id);
    forget(key);
    assert(!shots.length && !p.moveFields.length && !p.ongoingMoves?.length && !delayed.length,id);
  }
}
arena(['dex_perishSong'],[30,50,510]);
en[1].big=true;
act('dex_perishSong',en[0]); tick(169);
act('dex_perishSong',en[0]); tick(269);
assert(!en.some(e=>e.hits.length));
tick(4);
assert.deepEqual(en.map(e=>e.hits.map(h=>h.d)),[[24],[600],[]]);
arena(['dex_appleAcid'],[30]);
p.form=2; act('dex_appleAcid',en[0]); tick(37);
assert(!en[0].hits.length);
tick(8); assert.equal(en[0].hits[0].d,14);
arena(['dex_electroweb'],[30,175,305,500]);
act('dex_electroweb',en[0]);
assert.deepEqual(en.map(e=>e.hits.map(h=>h.d)),[[9],[9*0.85],[9*0.85**2],[]]);
arena(['dex_spore']);
p.moves.dex_spore=8;
p.mods.dex_spore=['sporePoison','sporeMark'];
p.crown=4;
act('dex_spore',en[0]);
assert(en[0].sleepUntil===3.5 && en[0].poison && en[0].mark && !en[0].chill);
assert(!en.some(e=>e.hits.length));
arena(['dex_spore']);
p.moves.dex_spore=4;
p.mods.dex_spore=['sporeSlow'];
p.crown=4; act('dex_spore',en[0]);
assert(en[0].sleepUntil===2.5 && !en[0].poison && !en[0].mark && en[0].slowPower===0.4);
arena(['dex_avalanche'],[30,42]);
p.recentHits=[{at:0}];
act('dex_avalanche',en[0]); tick(14);assert(!en[0].hits.length);
tick(38);act('dex_avalanche',en[0]);tick(54);
for (const e of en) assert.deepEqual(e.hits.map(h=>h.d),[28,14]);
arena(['dex_wildCharge'],[20,25,30,32,35,38]);
act('dex_wildCharge',en[0]);tick(4);act('dex_wildCharge',en[0]);tick(35);
assert.equal(p.moveFields.length,1);
assert.equal(p.hp,70);
arena(['dex_aerialAce'],[30]);
act('dex_aerialAce',en[0]);tick(24);
assert.equal(en[0].hits.length,1);
arena(['dex_headSmash'],[30,50,110,155,230,280]);
act('dex_headSmash',en[0]);tick(28);
assert.equal(p.hp,71);
assert.deepEqual(en.map(e=>e.hits.length),[1,1,1,1,1,0]);
arena(['dex_bulldoze'],[42,120,235,320]);
act('dex_bulldoze',en[0]); tick(90);
assert.deepEqual(en.map(e=>e.hits.length),[1,1,1,0]);
arena(['dex_heavySlam'],[30,80]);
p.legendBuffs={dex_heavySlam:{until:2,stats:{armor:5}}};
act('dex_heavySlam',en[0]);tick(21);
assert(!en[0].hits.length && p.inv>0);
tick(28);
assert.equal(en[1].hits[0].d,18*1.6);
arena(['dex_gigatonHammer'],[30,80,119]);
act('dex_gigatonHammer',en[0]);tick(32);
assert(!en[0].hits.length);
tick(18);act('dex_gigatonHammer',en[0]);tick(12);
assert.deepEqual(en[0].hits.map(h=>h.d),[22,22*0.22]);
assert.equal(en[1].hits.length,1);
arena(['dex_fieryDance'],[65]);
act('dex_fieryDance',en[0]); tick(80);
assert.deepEqual(en[0].hits.map(h=>h.d),[9,9]);
arena(['dex_leechLife'],[30,50]);
act('dex_leechLife',en[0]);tick(4);
assert(!en[0].hits.length);
tick(6);
assert(en[0].hits.length && en[1].hits.length && p.hp>75);
arena(['dex_chargeBeam'],[80]);
en[0].y=70;
act('dex_chargeBeam',{x:80,y:0});tick(4);
assert(!en[0].hits.length);
p.y=70;tick(3);
assert.equal(en[0].hits.length,1);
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
