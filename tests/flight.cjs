// O jogador sai da trajetória depois do lançamento. Os alvos continuam no mesmo lugar.
module.exports = (run) => run(`
function burst() {}
function sliceProps() {}
function hitProps() {}
function damage(e,d) { e.hp -= d; e.hits.push(clock); }
function setup(key, mods = []) {
  starter = 0; clock = 0; shots = []; en = []; delayed = []; links = []; effects = [];
  difficulty = 0; W = 844; H = 390; resetStreams(112);
  p = { x:0, y:0, r:10, hp:100, max:100, lv:20, form:1, angle:0, training:true,
    moves:{[key]:8}, evolved:{}, mods:{[key]:mods}, buffs:{}, power:1 };
}
function advance(n) {
  for (let i=0; i<n; i++) { clock+=1/90; tickActions(); project(1/90); }
}
setup('basic');
const foe = (x,uid) => ({ x,y:-12,uid,hp:9999,max:9999,r:8,types:[],hits:[] });
en = [foe(50,1),foe(133,2),foe(187,3)];
const s = attackStats('basic',1);
basicVolley(0,{x:240,y:0,hp:100},s,false);
const leaf = shots[0];
p.y = 150;
advance(60);
assert(Math.abs(leaf.x - 137.6667) < 0.1 && Math.abs(leaf.vx)<1e-6);
advance(59);
assert(Math.abs(leaf.y + 12) < 1e-6 && leaf.vx < 0);
assert.deepEqual(en.map(e=>e.hits.length),[2,1,0]);
assert(en[0].hits[1]-en[0].hits[0]>=0.6);
setup('basic',['boomerang']); starter=2;
basicVolley(2,{x:220,y:0,hp:99},{...attackStats('basic'),amount:1},false);
advance(55);
assert(shots[0].returning && shots[0].pierce===Infinity && shots[0].repeat===0.5);
assert(shots[0].len>=1.35);
for (const key of ['swift','voice','ice','psyshock','song','psybeam','tornado','dragonDarts']) {
  setup(key,['halo']);
  en = [foe(200,1)];
  if (key==='ice') coldWave(8,0);
  else act(key,en[0]);
  const s = attackStats(key);
  advance(45);
  const ring = shots.filter(b=>b.halo!==undefined);
  assert.equal(ring.length,s.amount,key);
  for (const [index,b] of ring.entries()) {
    assert(Math.abs(b.halo - index*TAU/s.amount) < 0.0001,key);
    assert(Math.abs(dist(p,b)-38*unitScale*s.area)<0.001,key);
    assert.equal(b.len,s.cooldown+0.02,key);
  }
}
setup('fusion');
p.fusion = { id:'nightmare', tag:3, drain:0 };
for (const state of ['mark','weaken','bud']) {
  const e=foe(10,1);
  e[state]={until:1}; fusionHit(e,{damage:10},p); assert.equal(e.hp,9979,state);
  e[state].until=0; fusionHit(e,{damage:10},p); assert.equal(e.hp,9969,state);
}
console.log('OK · volta de Razor Leaf, acertos por passagem, oito anéis de satélites e estados de Nightmare');
`);
