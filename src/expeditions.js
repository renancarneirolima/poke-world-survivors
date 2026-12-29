// As quatro rotas sorteiam uma ordem por partida. Compartilham o isolamento
// de uma fenda, mas o objetivo depende da sala e não do chefe do mundo.
const expeditions = (() => {
  const sites = [
    ['Caverna', ['#1e1a34','#524159','#966962','#fac876','#fff2af'], [74, 104, 302, 105], 208],
    ['Cemitério', ['#19172c','#392f52','#6c6388','#9bfbce','#ffeaff'], [92, 93, 355, 356], 442],
    ['Esconderijo Rocket', ['#201d33','#34344c','#697694','#ff5458','#fff3cc'], [88, 42, 109, 110], 10150],
    ['Santuário do céu', ['#46689d','#7197c2','#a4dff0','#ffdf7a','#fff8e9'], [17, 278, 22, 42], 149],
  ];
  // Em uma partida curta a posição das rotas varia, mas a geração não usa
  // o sorteio das cartas ou das hordas. Há sempre um acesso ao primeiro local.
  const slots = [125, 323, 529, 700];
  // Uma sequência por semente, independente dos portais e da geração dos inimigos.
  let pieces, shard;
  function schedule() {
    const draw = seed(mapSeed,58041);
    const n = draw < .15 ? 0 : draw < .5 ? 1 : draw < .8 ? 2 : 3;
    const core = seed(mapSeed,58042) < 1/7;
    const total = n + Number(core);
    const coreAt = core ? Math.floor(seed(mapSeed,58043)*total) : -1;
    const span = 735 / Math.max(total,1);
    return Array.from({length:total},(_,i) => ({
      due: Math.round(75+i*span+(span-120)*seed(mapSeed,58055+i)),
      core: i===coreAt, shiny: i===coreAt && seed(mapSeed,58044)<legendShinyChance,
    }));
  }
  function updateCube(dt) {
    const cube = p.cubePath;
    if (!cube || !p.expedition || p.rush) return;
    if (shard) {
      if (shard.core) {
        const a = angle(p,shard)+.75*Math.sin(clock*2.2);
        const x = shard.x + Math.cos(a)*16*unitScale*dt;
        const y = shard.y + Math.sin(a)*16*unitScale*dt;
        if (walkableEventSpot(x,y,6)) { shard.x=x; shard.y=y; }
      }
      if (clock < shard.until && dist(p,shard)<=p.r+7*unitScale && !mazeBlocks(shard)) {
        const n = legendPaths.collectPiece(shard.core,shard.shiny);
        sfx('pickup');
        burst(shard.x,shard.y,0,50,14);
        say(shard.eventLabel+' · '+n+'/100',1.4);
      } else if (clock < shard.until) return;
      clearEventPin(shard);
      shard=null;
    }
    const next = pieces[0];
    if (boss || !next || clock < next.due) return;
    if ((!next.core && cube.cells>=95) || (next.core && cube.cores>=5 && cube.cells>=95 && cube.bright)) {
      pieces.shift();
      return;
    }
    for(let i=0;i<20;i++) {
      const a = seed(mapSeed ^ next.due,58059+i)*TAU;
      const pos = pointAlong(p,a,(120+55*seed(mapSeed ^ next.due,58121+i))*unitScale);
      if (!fitsEncounter(pos,[],9)) continue;
      pieces.shift();
      shard = { ...pos, ...next, key:'cube/'+next.due, kind:'cube', until:clock+40,
        eventLabel: next.shiny ? 'Núcleo shiny' : next.core ? 'Núcleo de Zygarde' : 'Célula de Zygarde' };
      say(shard.eventLabel,1.3);
      return;
    }
    next.due = clock+1;
  }
  function paintCube(g) {
    if (!shard || !inFieldView(shard,60)) return;
    const x=Math.round(shard.x), y=Math.round(shard.y);
    const tint=shard.shiny ? '#ffd15b' : '#baf85c';
    const top=y-14+Math.round(3*Math.sin(clock*5));
    pixoval(g,x,y,13,5,'#16322966');
    rect(g,x-12,top-7,24,14,'#134439');
    rect(g,x-7,top-11,14,22,'#134439');
    rect(g,x-9,top-5,18,10,tint);
    rect(g,x-5,top-8,10,16,tint);
    rect(g,x-4,top-5,8,10,shard.core?'#eb4952':'#31bd6c');
    rect(g,x-5,top-6,5,4,'#fff');
    if (shard.shiny) stamp(g,'star',6,x+10,top-9,12);
    if (dist(p,shard)<150) siteCaption(g,shard,shard.eventLabel,40,tint,(shard.until-clock)/40);
  }
  let index, entry, pass, order, route;
  function reset() {
    index = 0;
    shard = null;
    pieces = schedule();
    entry = pass = route = null;
    order = sites.map((_, i) => i).sort((a,b) => seed(mapSeed, 3132+a) - seed(mapSeed, 3132+b));
  }
  function marks() {
    return entry ? pass ? [entry, pass] : [entry] : [];
  }
  function locate(salt, gap) {
    for (let i = 0; i < 54; i++) {
      const at = pointAlong(p, seed(mapSeed + salt, 2800+i) * TAU, gap + 3 * i);
      if (fitsEncounter(at, [], 34) && !landmarkSpace(at.x, at.y - 39)) return at;
    }
  }
  function clear() {
    if (pass) clearEventPin(pass);
    if (entry) clearEventPin(entry);
    entry = pass = null;
  }
  function tick(dt) {
    if (p.training || transit || route) return;
    updateCube(dt);
    if (entry && (clock > entry.until || dist(entry,p) > 1400)) clear();
    if (!entry && !boss && index < slots.length && clock >= slots[index]) {
      const i = order[index], at = locate(77 + index, 216);
      if (!at) return;
      entry = { ...at, i, kind: 'passage', eventLabel: sites[i][0], key: 'route/'+index, hold: 0, until: clock+92 };
      if (i === 2) {
        const card = locate(391, 104);
        if (!card) { clear(); return; }
        pass = { ...card, kind:'passage', eventLabel:'Passe Rocket', key:'rocket/pass', i, card:true };
      }
      index++;
    }
    if (!entry) return;
    if (pass && dist(p,pass) < 25) {
      clearEventPin(pass);
      pass = null;
      say('Passe Rocket');
      sfx('pickup');
    }
    const can = !pass && !boss && !p.dash && !p.lunge && !p.flight && !p.moving &&
      !p.specialCharge && !p.bladeChain && dist(p,entry) < 27;
    entry.hold = can ? entry.hold + dt : 0;
    if (entry.hold < 0.38) return;
    const portal = entry;
    clear();
    route = { i:portal.i, phase:0, start:clock, wave:0, next:clock, wings:0, fight:null };
    rifts.visit(portal);
    p.y = 105;
    if (portal.i===3) nextWing();
    sfx('whoosh');
  }
  function nextWing() {
    const a = -1.57 + route.wings * 2.4;
    route.wing = {x: Math.round(Math.cos(a)*138), y:Math.round(Math.sin(a)*138)};
  }
  function group() {
    const {i,phase} = route;
    const size = i===1 ? 5 : i===2 ? 6 : 4;
    const pool = sites[i][2];
    for (let j=0;j<size;j++) {
      const a = (j/size + 0.37*route.wave)*TAU, id = pool[(j+route.wave)%pool.length];
      const e = spawnWild(false, a, 125, id, true);
      if (Math.hypot(e.x,e.y)>288) {
        e.x = Math.cos(a)*176; e.y = Math.sin(a)*176;
      }
      e.home = [7,4,2,1][i];
      e.shot = i===2 || i===3 || j===0;
      e.max = e.hp = Math.round(e.hp * (1.2+phase*0.28));
    }
    route.wave++;
    route.next = clock + 3.2;
  }
  function summon() {
    const id = sites[route.i][3];
    const foe = spawnWild(false,-Math.PI/2,120,[208,94,89,149][route.i],true);
    if (typeof library !== 'undefined' && library[id]) preload(id);
    Object.assign(foe,{ id,x:0,y:-130,shot:true, home:[7,4,3,1][route.i],
      types:[[15,12],[7,14],[13],[3,5]][route.i], r:Math.min(36,bodyRadius(id)+6), mass:28,
      name:['Steelix','Spiritomb','Mewtwo Shadow','Dragonite'][route.i], mythical:true,
      contact:14 + Math.floor(route.start/120), s:72, cd:0.75, chamber:true });
    foe.hp = foe.max = Math.round((680 + route.start*5.7) * rules().life);
    route.fight=foe;
    route.next=clock+1.3;
    say(foe.name, 1.25);
  }
  function step(room) {
    const r=route;
    const lost=p.hp<=0;
    const won=!lost && r.fight && r.fight.hp<=0;
    if (won || lost || clock>=room.end) {
      const id=r.i, drops=loot.slice();
      route=null;
      rifts.leave(lost);
      if (!won) { say(lost?'Resgate · 30% dos PV':'Tempo esgotado'); return; }
      for (const l of drops) loot.push({...l, x:p.x, y:p.y, pull:true});
      gift(17, [500,400,650,350][id]);
      const legend = id===0 && legendPaths.dig();
      if (id===0) {
        camp.rollEgg('place');
      }
      if (id===1) {
        p.balls++;
        camp.rollEgg('place');
        camp.discover(442);
      }
      if (id===2) {
        p.shadowPrize=true;
        p.expedition.foes[150]=(p.expedition.foes[150]||0)+1;
      }
      if (id===3) { p.pace+=8; p.max+=10; heal(10); }
      grantPrize(sites[id][0]);
      say(legend || ['Tesouro da caverna','Spiritomb derrotado','Mewtwo Shadow','Asas · +8 velocidade e +10 PV'][id]);
      sfx('pickup');
      return;
    }
    for (const e of en) rifts.bound(e);
    if (r.fight) {
      if (clock >= r.next) {
        const foe = r.fight;
        const dir=angle(foe,p);
        for(let j=-2;j<=2;j++) {
          shoot(foe,dir+j*0.35,[6,5,3,2][r.i],foe.contact*0.78,166,6,1);
          shots.at(-1).hostileIcon=['gem','orb','star','wing'][r.i];
        }
        r.next=clock+(foe.hp<foe.max/2?1.5:2.6);
      }
      return;
    }
    if (r.i===3) {
      if (dist(p,r.wing)<30) {
        r.wings++;
        burst(r.wing.x,r.wing.y,6,20,8);
        heal(6);
        if(r.wings===4){r.wing=null;summon();return;}
        nextWing();
      }
      if(clock>=r.next && en.length<12)group();
      return;
    }
    const count=r.i===1?4:r.i===2?3:2;
    if(r.wave<count && (clock>=r.next || !en.length))group();
    else if(r.wave===count && !en.length) {
      if (r.i===0 && !r.phase) {
        r.phase++;r.wave=0;r.next=clock+1;
        p.x=0;p.y=100;
        say('Caverna · Andar 2');sfx('whoosh');
      } else summon();
    }
  }
  function hud(g,room) {
    const r=route;
    const remaining=Math.ceil(room.end-clock);
    const title=r.fight?r.fight.name:r.i===0?'Andar '+(1+r.phase)+'/2':r.i===1?
      'Espíritos '+(5*r.wave-en.length)+'/20':r.i===2?'Rocket '+r.wave+'/3':'Asas '+r.wings+'/4';
    const value=r.fight?r.fight.hp/r.fight.max:(room.end-clock)/room.duration;
    objectiveHud(g, title+' · '+remaining+'s',value,sites[r.i][1][3],r.wing?angle(p,r.wing):null);
  }
  function decor(g) {
    const r=route, palette=sites[r.i][1];
    for(let j=0;j<24;j++) {
      const a=TAU*j/24;
      g.save();g.translate(302*Math.cos(a),302*Math.sin(a));
      if(r.i===0) {
        stamp(g,'tmBoulder',6,0,0,42);
        stamp(g,'gem',3,5,-13,18+6*r.phase);
      } else if(r.i===1) {
        rect(g,-11,-31,22,32,palette[0]);rect(g,-8,-35,16,33,palette[2]);
        rect(g,-2,-28,4,17,palette[1]);rect(g,-6,-24,12,4,palette[1]);
      } else if(r.i===2) {
        rect(g,-18,-24,36,25,palette[0]);rect(g,-16,-22,32,5,palette[2]);
        rect(g,-9,-15,18,4,palette[3]);
      } else {
        pixoval(g,-12,0,26,12,'#c6e9ff');pixoval(g,6,-9,24,15,palette[4]);
      }
      g.restore();
    }
    if(r.wing) {
      const {x,y}=r.wing;
      glow(g,x,y,38,6);stamp(g,'wing',6,x,y+5*Math.sin(clock*5),37);
    }
  }
  function draw(g) {
    paintCube(g);
    for (const o of marks()) {
      if (!inFieldView(o,94))continue;
      const [name,c]=sites[o.i];
      g.save();g.translate(o.x,o.y);
      if(o.card) {
        glow(g,0,0,34,6);rect(g,-14,-14,28,21,c[0]);rect(g,-12,-12,24,17,c[4]);
        rect(g,-12,-9,24,4,c[3]);rect(g,2,-3,7,4,c[1]);
      } else {
        pixoval(g,0,0,42,11,'#17142670');
        for(let j=0;j<6;j++) {
          const w=39-j*4;
          rect(g,-w,-8*j-10,2*w,11,c[0]);rect(g,-w+2,-8*j-8,2*w-4,8,c[1]);
          for(let x=-w+3;x<w-5;x+=9)rect(g,x,-8*j-8,8,4,seed(j,x)<0.5?c[1]:c[2]);
        }
        rect(g,-15,-32,30,34,c[0]);
        for(const side of [-1,1]){
          rect(g,side*20-3,-34,6,35,c[2]);rect(g,side*20-4,-28,8,4,c[3]);
          rect(g,side*21-4,-3,8,4,c[3]);
        }
        for(let j=0;j<4;j++)rect(g,-13-j*2,-7+j*3,26+j*4,2,c[2]);
        if(o.i===2)label(g,'R',0,-41,c[3],20);
        else stamp(g,['gem','orb','star','wing'][o.i],o.i===1?5:6,0,-42,21);
      }
      g.restore();
      if(dist(o,p)<145)siteCaption(g,o,o.card?o.eventLabel:name+(pass?' · Passe':''),
        o.card?30:68,c[4],o.hold?o.hold/0.38:null);
    }
  }
  return {reset,marks,tick,step,draw,hud,decor,colors:i=>sites[i][1],cube:()=>shard};
})();
