// Cada linha descreve um encontro de fenda e os dois especiais de fase.
// As Tera Raids continuam com o sorteio e os escudos próprios.
const domains = (() => {
  const bosses = [
    [249,'Lugia',3400,56,28,[13,5],5,'Whirlwind','Aeroblast','Hurricane','131836 273d63 39668c 9fdafa e5fbff'],
    [250,'Ho-Oh',3400,56,30,[1,5],1,'Sacred Fire','Heat Wave','Burn Up','351631 732840 a54335 f9913a fff690'],
    [382,'Kyogre',3800,44,28,[2],2,'Origin Pulse','Water Spout','Tidal Wave','0c1b35 174564 216a82 41c2e6 c8ffff'],
    [383,'Groudon',4200,38,32,[12],1,'Scorching Sands','Precipice Blades','Eruption','361527 633037 8f4840 ff7842 fff7ad'],
    [384,'Rayquaza',3000,66,30,[3,5],0,'Dragon Pulse','Dragon Ascent','Extreme Speed','112639 175547 30815e d6d357 f8ffaf'],
    [483,'Dialga',3600,46,30,[15,3],5,'Flash Cannon','Roar of Time','Time Warp','17143a 323460 446191 9af2f4 fbffff'],
    [380,'Latias',3200,64,28,[3,13],4,'Mist Ball','Dragon Pulse','Healing Wish','331934 603864 825780 ff97ac fcecc8'],
    [381,'Latios',3200,66,30,[3,13],2,'Luster Purge','Psyshock','Dragon Rush','331934 603864 825780 9fcfff fcecc8'],
    [386,'Deoxys',2800,70,32,[13],3,'Psycho Boost','Psybeam','Cosmic Power','171539 432760 6a4e97 f2797a 87ffcb'],
    [484,'Palkia',3600,50,30,[2,3],3,'Dragon Pulse','Spacial Rend','Hydro Pump','231338 503560 835687 fab4f2 fbf5ff'],
  ];
  const roster = bosses.map(([id,name,hp,speed,hit,types,hue,move,second,last,palette],i) => {
    bossProfiles[id] = [0,hp,hit,speed,0,1,types];
    legends[id] = { gates:[66,33], hue, moves:[move,second,last] };
    legendKits[id] = {
      ring:[8+2*(i%5),16+Math.floor(i/4),126+speed/2],
      marks:[2+i%3,18+Math.floor(hit/6),26+i%4*2,82+(i%4)*18],
      slam:[70+Math.round(hp/140),20+i%5],
      ringWait:3.1+i%4*.32, marksWait:4+(i%3)*.5,
      jump:speed>=62?[52,21,7]:null,
    };
    return {id,name,move,mass:40,domain:true,colors:palette.split(' ').map(hex=>'#'+hex)};
  });
  const draws = () => roster.filter(s => s.id!==381 && s.id!==p.id && !(s.id===380 && p.id===381));
  function open(gate, main) {
    const list = [main];
    if (main.id === 380) {
      const mate = spawnChief(roster.find(o=>o.id===381),7,-Math.PI/2,200);
      main.x = -126;
      mate.x = 126;
      main.y = mate.y = 10;
      main.hp = main.max = mate.hp = mate.max = Math.round(main.max*.6);
      mate.cd += 1.25;
      mate.contact = main.contact;
      list.push(mate);
    }
    for (const e of list) {
      e.domainCapture = true;
      e.spawned = clock;
      e.s *= .9;
    }
    return list;
  }
  // Cada guardião ocupa um lado da arena enquanto os dois estiverem vivos.
  // Se os dois forem empurrados até a borda, abre espaço ao longo da tangente.
  function separate([a,b]) {
    if (!b || a.hp <= 0 || b.hp <= 0) return;
    const limit = 140;
    if (dist(a,b) >= limit) return;
    let x = (a.x+b.x)/2, y = (a.y+b.y)/2;
    const h = Math.hypot(x,y);
    let heading = angle(a,b);
    if (h>215) {
      heading = Math.atan2(y,x)+Math.PI/2;
      if ((b.x-a.x)*Math.cos(heading)+(b.y-a.y)*Math.sin(heading)<0) heading+=Math.PI;
      if(h>273){x*=273/h;y*=273/h;}
    }
    const dx = Math.cos(heading)*limit/2, dy=Math.sin(heading)*limit/2;
    a.x=x-dx; a.y=y-dy; b.x=x+dx; b.y=y+dy;
  }
  function pairHud(g, pair, span, sm) {
    const w=Math.min(153,span*.18), y=sm?77:67;
    pair.forEach((e,i)=>{
      const center=span/2+(i?1:-1)*(w/2+5);
      label(g,e.name+' · '+(e.legend.stage+1)+'/3',center,y-16,e.shiny?'#ffe573':'white',w<114?14:17);
      rect(g,center-w/2-1,y-1,w+2,7,'#191932');
      rect(g,center-w/2,y,w*clamp(e.hp/e.max,0,1),5,i?'#58bdff':'#ff627b');
      legendBar(g,e,w,y,center*2);
    });
  }
  function special(e,move,a) {
    const last=e.legend.stage===2;
    const beam=(direction,width,sweep=0)=>legendBeam(e,e,direction,move,24,.96,sweep?1.4:.4,width,720,sweep);
    const sweep=(count,turn,span) => {
      for(let i=0;i<count;i++) afterLegend(e,i*turn,()=>legendFan(e,move,7,21,170,span,.68));
      return count*turn+.8;
    };
    switch(e.id) {
      case 249:
        beam(a,38,last?1.8:1.1);
        if(last)afterLegend(e,1.2,()=>closingShots(e,move,16,18,1.3));
        return 2.5;
      case 250:
        for(let j=0;j<(last?3:2);j++)afterLegend(e,.8*j,()=>legendMarks(e,4,22,36,110));
        if(last)legendRing(e,a,12,18,155,move);
        return 2.8;
      case 382:
        if(last)closingShots(e,move,14,20,1.5);
        return sweep(last?4:3,.7,2.1);
      case 383:
        for(let i=0;i<6;i++){
          const d=48+i*58;
          legendMark(e,{x:e.x+d*Math.cos(a),y:e.y+d*Math.sin(a)},35,.65+i*.15,26,move);
        }
        if(last)afterLegend(e,1,()=>legendLanes(e,move,a+Math.PI/2,1,22));
        return 2.3;
      case 384:
        legendLanes(e,move,a,.8,23);
        if(last)afterLegend(e,1.05,()=>legendLanes(e,move,a+Math.PI/2,.8,23));
        return last?2.5:1.4;
      case 483:
        for(let i=0;i<(last?3:2);i++){
          const target={x:p.x,y:p.y};
          afterLegend(e,.74*i,()=>legendMark(e,target,50+i*14,1,25,move));
        }
        if(last)closingShots(e,move,18,20,1.65);
        return 2.8;
      case 380: {
        const other=en.find(o=>o.id===381 && o.hp>0);
        if(last&&other){
          other.hp=Math.min(other.max,other.hp+other.max*.06);
          burst(other.x,other.y,0,40,14);
        }
        return sweep(2,.85,1.25);
      }
      case 381:
        beam(a,35);
        if(last)afterLegend(e,1.1,()=>beam(angle(e,p),47));
        return last?2.6:1.5;
      case 386:
        for(let j=0;j<(last?4:3);j++)afterLegend(e,.5*j,()=>legendRing(e,a+.29*j,10,17,172,move));
        return 2.3;
      case 484:
        for(const sign of [-1,1])beam(a+sign*.36,26,-sign*.94);
        if(last)afterLegend(e,1.6,()=>legendFan(e,move,8,21,180,1.6,.75));
        return last?2.6:2.3;
    }
  }
  return { roster, draws, open, special, separate, pairHud };
})();
