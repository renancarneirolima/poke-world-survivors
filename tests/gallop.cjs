module.exports = (run) => {
  run(`
function damage(e,d) {
  assert(Number.isFinite(d));
  if (e.ward && !e.ignoreWard) return;
  e.hits.push(d);e.hp-=d;
}
function burst(){}function hitProps(){}function sliceProps(){}function popNumber(){}function motion(){return null}
function near(actual,expected){assert(Math.abs(actual-expected)<1e-7,actual+' ≠ '+expected)}
function area(key,up,points) {
  starter=1;clock=0;difficulty=0;sky=null;
  shots=[];effects=[];delayed=[];links=[];zones=[];wisps=[];shake=0;
  resetStreams(6217);
  p={x:0,y:0,angle:0,hp:40,max:200,lv:28,form:2,power:1,pace:0,training:true,
    moves:{[key]:up?8:1},mods:{},evolved:{[key]:up},cooldowns:{},buffs:{},expedition:{distance:0}};
  en=points.map(([x,y=0,attrs],uid)=>({uid,x,y,r:4,hp:2000,max:2000,hits:[],types:[],...attrs}));
}
function advance(n){
  for(let i=0;i<n;i++){clock+=1/90;tickActions(1/90);project(1/90)}
}
for(const [key,item,name] of [
  ['highHorsepower','scarf','Headlong Rush'],['lowKick','band','Axe Kick'],
  ['hornDrill','crown','Hyper Drill'],['morningSun','clay','Revival Blessing'],['bounce','feather','Sky Drop']
]){
  area(key,false,[[20]]);
  p.moves[key]=8;assert(!readyFor(key));p[item]=1;assert(readyFor(key));
  applyCard({key,evolve:true});assert(p.evolved[key]);assert.equal(resultName(key),name);
  assert.equal(capFor(key),12);assert(attackStats(key,12).damage>attackStats(key,8).damage);
}
area('highHorsepower',false,[[28],[96],[400]]);
act('highHorsepower',en[0]);advance(1);
near(en[0].hits[0],16*.35);assert.equal(en[1].hits.length,0);
advance(38);near(en[1].hits[0],16*.35);assert.equal(en[2].hits.length,0);
p.expedition.distance=220*unitScale;act('highHorsepower',en[0]);advance(1);
near(en[0].hits[1],16);
area('highHorsepower',true,[[28]]);
p.gallopAt=0;p.expedition.distance=240*unitScale;
act('highHorsepower',en[0]);assert.equal(p.moveFields.length,15);near(p.gallopUntil,1.2);
advance(55);assert.equal(en[0].hits.length,9);assert.equal(en[0].hits.filter(n=>n===30).length,3);

area('lowKick',false,[[30],[32,0,{mass:1.5}],[34,0,{big:true}],[-30]]);
act('lowKick',en[0]);advance(18);
near(en[0].hits[0],13);near(en[1].hits[0],13*1.5);near(en[2].hits[0],13*1.5*1.3);
assert.equal(en[3].hits.length,0);
area('lowKick',true,[[30],[180,0,{big:true}],[238]]);
act('lowKick',en[0]);advance(28);assert(en.every(e=>e.hits.length===0));
advance(22);assert.equal(en[0].hits.length,0);near(en[1].hits[0],44*1.5*1.3);
near(en[2].hits[0],44*.45);

area('hornDrill',false,[[30],[100,0,{mass:2,hp:161,max:250}]]);
act('hornDrill',en[0]);advance(44);assert.equal(en[1].hits.length,5);
assert.equal(en[1].slowPower,.7);advance(10);
assert.equal(en[0].hits.length,0);assert(en[1].hp<=0);
area('hornDrill',true,[[100,0,{big:true,ward:100}],[250,0,{ward:100}],[400]]);
act('hornDrill',en[0]);advance(40);assert.equal(en[0].hits.length,0);
advance(30);near(en[0].hits[0],26*2.6*1.8);near(en[1].hits[0],26*1.2);
assert.equal(en[2].hits.length,0);assert(!en[0].ignoreWard&&!en[1].ignoreWard);
assert.equal(shots.length,0);

for(const [weather,gain] of [[null,15],['sun',24],['rain',7],['snow',7],['sand',7],['fog',7]]){
  area('morningSun',false,[[20]]);sky=weather?{id:weather}:null;
  act('morningSun',en[0]);near(p.hp,40+gain);advance(1);near(en[0].hits[0],8);
}
area('morningSun',true,[[110],[300]]);
p.hp=p.max;act('morningSun',en[0]);advance(15);
near(en[0].hits[0],18+15*1.2*1.4*1.6);
en[1].x=25;advance(6);assert.equal(en[1].hits.length,0);

area('bounce',false,[[22],[102]]);
act('bounce',en[0]);advance(19);assert(p.lift>0);assert.equal(en[0].hits.length,0);
advance(28);near(en[0].hits[0],11);
p.x=102;advance(40);near(en[1].hits[0],11*1.15);assert.equal(p.lift,0);
area('bounce',true,[[30],[200],[218],[225]]);
act('bounce',en[0]);advance(150);assert.equal(en[0].hits.length,3);
assert.equal(en[1].hits.length,0);
advance(30);for(const e of en.slice(1)){assert.equal(e.hits.length,2);near(e.hits[0],20*2.2)}
`);
  console.log(
    'OK · cinco evoluções de galope, corrida, peso, perfuração, cura pelo clima e mergulho em grupo',
  );
};
