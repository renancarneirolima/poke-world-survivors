module.exports = (run) => {
  run(`
    function damage(e,d){assert(Number.isFinite(d));e.hits.push(d);e.hp-=d}
    function burst(){}function hitProps(){}function sliceProps(){}function popNumber(){}
    function motion(){return null}
    W=960;H=540;
    function field(id,key,up,points){
      starter=id;clock=0;shots=[];effects=[];delayed=[];links=[];zones=[];wisps=[];
      resetStreams(22);
      p={x:0,y:0,hp:80,max:100,angle:0,r:10,form:2,lv:28,power:1,pace:0,training:true,
         fires:[],buffs:{},mods:{},moves:{[key]:up?8:1},evolved:{[key]:up},cooldowns:{},bolt:0,ice:0,wisp:0};
      en=points.map(([x,y],uid)=>({x,y,r:8,uid,hp:5000,max:5000,hits:[],types:[]}));
      return attackStats(key)
    }
    function advance(n){
      for(let i=0;i<n;i++){
        clock+=1/90;tickActions(1/90);project(1/90);
      }
    }
    const counts=()=>en.map(e=>e.hits.length).join('');
    field(0,'vine',false,[[70,0],[0,70],[-70,0]]);
    act('vine',en[0]);advance(26);assert.equal(counts(),'100');
    field(6,'blade',false,[[50,0]]);
    for(let n=0;n<3;n++){act('blade',en[0]);advance(52)}
    assert.equal(counts(),'3');assert.equal(en[0].hits[2],2*en[0].hits[0]);
    field(7,'kick',false,[[34,0]]);
    act('kick',en[0]);advance(23);
    assert.equal(counts(),'2');assert.equal(en[0].mark.stacks,1);
    field(4,'quick',false,[[50,0],[30,75],[220,0]]);
    p.angle=Math.PI;
    act('quick',en[0]);advance(14);
    assert.equal(counts(),'100');assert(Math.abs(p.x-78)<.001);assert.equal(p.angle,Math.PI);

    const leaf=field(0,'basic',true,[[40,10]]);
    basicVolley(0,en[0],leaf,true);advance(1);
    const [left,right]=p.moveFields;
    assert.equal(p.moveFields.length,leaf.amount);
    assert(Math.abs(left.x+right.x)<.01);
    const start=dist(p,left);p.x+=100;advance(16);
    assert(dist(p,left)>start+20);
    const water=field(2,'basic',true,[[80,0],[185,0],[-80,0]]);
    p.angle=Math.PI;
    basicVolley(2,en[0],water,true);
    advance(2);assert.equal(counts(),'000');
    advance(42);assert(en[0].hits.length>0&&en[1].hits.length>0);
    assert.equal(en[2].hits.length,0);assert.equal(p.angle,Math.PI);
    // O brilho do jato fica após a passagem da água. Entrar no rastro já frio não causa dano.
    const wave=field(2,'basic',true,[[88,-16],[88,82]]);
    basicVolley(2,{x:500,y:0,hp:1},{...wave,amount:1},true);advance(11);
    assert.equal(counts(),'10');en[1].y=-16;advance(18);assert.equal(counts(),'10');
    assert(p.moveFields.some(z=>z.sweep&&z.next===Infinity&&z.until>clock));
    const tri=field(4,'swift',true,[[120,-52],[-160,-52],[0,148]]);
    assert.equal(tri.status,'burn');assert.equal(tri.chance,.3);
    p.moves.swift=10;p.passive='synchronize';
    const scaled=attackStats('swift');assert.equal(scaled.chance,.56);
    assert(Math.abs(scaled.power-.42)<1e-8);
    resetStreams(4); // O primeiro sorteio (0,506) só acerta com o aumento do Nv. 3 e a passiva.
    act('swift',en[0]);
    assert.equal(p.moveFields[0].startHit,Infinity);
    assert.equal(p.moveFields[0].y,-60);
    advance(14);assert.equal(counts(),'000');
    advance(30);assert.equal(counts(),'111');
    assert(en[0].burning&&en[1].slowUntil>clock&&en[2].paralyzedUntil>clock);

    field(2,'orbit',true,[[115,10],[-115,-10],[0,150]]);
    orbitHits(2);advance(65);assert.equal(counts(),'110');
    assert.equal(orbCount(),0);
    field(1,'orbit',true,[[120,0]]);
    orbitHits(1);advance(35);assert.equal(counts(),'0');
    advance(4);assert.equal(counts(),'1');

    const ball=field(1,'ball',false,[[80,0],[180,0]]);
    fireBallVolley(1,ball);advance(40);assert.equal(counts(),'00');
    advance(4);assert.equal(en[0].hits.length+en[1].hits.length,1);
    advance(32);assert.equal(counts(),'11');
    assert.deepEqual(en.map(e=>e.hits[0]).sort((a,b)=>a-b),[ball.damage*.6,ball.damage]);
    const sear=field(1,'ball',true,[[90,0]]);
    fireBallVolley(1,{...sear,amount:1});en[0].x=240;advance(43);
    assert.equal(shots.length,6);
    assert(shots.every(b=>b.pierce===2&&b.len===.6&&b.moveKey==='ball'));

    field(2,'ice',false,[[135,-2],[220,0]]);
    coldWave(1,0);advance(170);
    assert(en[0].hits.length>=2);assert.equal(en[1].hits.length,0);
    assert(shots.every(b=>b.x<160&&Math.abs(b.vx)<2));
    field(2,'ice',true,[[50,0]]);
    extraAttacks(0,en[0]);advance(33);assert.equal(counts(),'0');
    advance(3);assert.equal(counts(),'1');
    advance(60);assert(en[0].hits.length>8);

    field(4,'bolt',false,[[50,0],[50,145],[50,-145]]);
    extraAttacks(0,en[0]);assert.equal(links.length,2);
    field(4,'bolt',true,[[50,0],[50,145],[50,-145]]);
    extraAttacks(0,en[0]);assert.equal(counts(),'111');
    assert.equal(en[1].hits[0],en[2].hits[0]);
    assert.equal(en[1].hits[0],en[0].hits[0]*.85);
    field(1,'wisp',true,[[12,0]]);
    extraAttacks(0,en[0]);assert.equal(counts(),'1');
    clock=.26;extraAttacks(0,en[0]);assert.equal(counts(),'1');
    assert.equal(shots.length,3);
    clock=.51;extraAttacks(0,en[0]);assert.equal(counts(),'2');
  `);
  console.log('OK · alcance, tempo e impactos dos golpes de Kanto, Johto e Hoenn');
};
