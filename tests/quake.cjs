module.exports = (run) => {
  run(`
function damage(e,d){e.hp-=d;e.hits++}
function burst(){}
function hitProps(){}
function sliceProps(){}
W=960;H=540;
function fireQuake(up) {
  clock=1;starter=8;resetStreams(177);
  p={x:0,y:0,hp:90,max:100,form:2,power:1,lv:28,angle:0,training:true,
    moves:{quake:up?8:1},mods:{},evolved:{quake:up},cooldowns:{}};
  en=[{uid:1,x:70,y:0,r:6,hp:500,max:500,hits:0},{uid:2,x:200,y:0,r:6,hp:500,max:500,hits:0}];
  act('quake',en[0]); const visual=p.moveFields.find(z=>z.paint===paintRift);
  assert(visual && visual.startHit===Infinity);
  assert(p.moveFields.every(z=>!z.icon&&!z.ring&&!z.pool));
  p.x=370;
  const tick=n=>{for(let i=0;i<n;i++){clock+=1/90;tickActions(1/90)}};
  tick(6);if(!up)assert.equal(en[0].hits,0);
  tick(30);
  assert.equal(visual.x,0);
  assert(en[0].hits>0);
  if(!up){assert.equal(en[0].hits,1);assert.equal(en[1].hits,0)}
  else assert(en[1].hits>0);
  const n=en[0].hits;
  tick(100);assert.equal(en[0].hits,n);assert.equal(p.moveFields.length,0);
}
fireQuake(false);fireQuake(true)
`);
  console.log('OK · rachaduras de Earthquake e Fissure sem dano extra e com origem fixa');
};
