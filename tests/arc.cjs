// Os danos dos saltos e das explosões são observados sem variações de tipo e sorte.
module.exports = run => run(`
function damage(e,d){e.hp-=d;e.hits.push(d)}
function burst(){}
function hitProps(){}
function setup(mods) {
  W=800;H=480;clock=0;shots=[];links=[];effects=[];delayed=[];
  starter=0;difficulty=0;resetStreams(834);
  p={x:0,y:0,lv:10,hp:100,max:100,r:10,power:1,training:true,moves:{vine:8},mods:{vine:mods},evolved:{},buffs:{}};
  en=[20,80,150,280].map((x,i)=>({x,y:0,uid:i,r:6,hp:1000,max:1000,hits:[],types:[]}));
}
const status={status:'slow',chance:1,time:1.25,power:0.4};
setup(['arc']);
const stats={...status};
const a={...p,moveKey:'vine',spec:stats},b={...p,moveKey:'vine',spec:stats};
for(let i=0;i<4;i++) pathHit('vine',en[0],20,0,0,false,a,stats);
assert.equal(a.arcs,3);
assert(!stats.arcs);
assert.deepEqual(en.map(e=>e.hits.length),[4,3,3,0]);
assert.equal(en[1].slowUntil,1.25);
assert.equal(en[2].slowPower,0.4);
pathHit('vine',en[0],20,0,0,false,b,stats);
assert.equal(b.arcs,1);
assert.deepEqual(en[1].hits,[10,10,10,10]);

// As duas áreas usam os mesmos atributos. Mesmo um golpe sem origem explícita
// deve respeitar a cota individual de cada uma.
setup(['arc']);
for(let i=0;i<2;i++)
  earlyField('vine',0,null,en[0],8,0.3,e=>pathHit('vine',e,20,0,0,false,p,stats),{interval:0.02});
for(let i=0;i<5;i++){clock+=0.03;tickEarlyMoves()}
assert.equal(links.length,12);
assert.deepEqual(en.map(e=>e.hits.length),[10,6,6,0]);
assert(!activePathField && !stats.arcs);

// Um novo alvo que entra no raio durante os 50 ms também recebe dano e estado.
setup(['burst','hunter']);
en[0].elite=true;en[0].hp=20;en[1].x=40;en[2].x=87;en[3].x=90;
pathHit('vine',en[0],20,0,0,false,p,{spec:status});
assert.deepEqual(en.map(e=>e.hits),[[30],[12],[],[]]);
assert.equal(en[1].slowPower,0.4);
clock=0.02;en[2].x=65;tickEarlyMoves();
clock=0.07;en[3].x=56;tickEarlyMoves();
assert.deepEqual(en.map(e=>e.hits),[[30],[12],[12],[]]);
assert.equal(en[2].slowPower,0.4);

// Explosões secundárias não voltam a explodir por conta própria.
setup(['burst']);
en[1].x=70;en[2].x=120;en[0].hp=en[1].hp=1;
p.training=false;
pathHit('vine',en[0],30,0,0,false,p,status);
assert.equal(en[1].hp,-17);
assert(!en[2].hits.length);
setup(['burst']);
p.training=false;
en[0].hp=1;en[1].x=45;
pathHit('vine',en[0],30,0,0,false,p,status);
assert(Math.abs(en[1].push.x-60*0.22)<1e-8);
console.log('OK · limites individuais de Faísca, estados herdados e janela de Estouro');
`);
