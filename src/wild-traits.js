// Defesa, movimento e contra-ataques. As distâncias de campo são convertidas
// uma vez em cada consulta e os relógios só avançam durante o combate.
(() => {
  const { add, power, pulse } = familyKits;
  const at = (a,b,c=b) => p.form ? (p.form===1 ? b : c) : a;
  const seconds = n => Math.ceil(Math.max(0,n))+' s';
  const closest = r => nearby(1,p,r*unitScale)[0];
  const ready = n => n>0 ? 'Recarga de '+seconds(n) : 'Pronto';
  function fresh(s) { s.n = s.hold = 0; }
  function gain(s,cap,delay) { s.n = Math.min(cap,s.n+1); s.hold = delay; }
  function fade(s,dt,every) {
    if (s.n && (s.hold-=dt)<=0) { s.n--; s.hold=every; }
  }
  function dots(g,r,n,color) {
    for (let j=0;j<n;j++) {
      const a = j*TAU/n + clock*.9;
      rect(g,Math.round(p.x+Math.cos(a)*r)-2,Math.round(p.y-9+Math.sin(a)*r)-2,4,4,color);
    }
  }
  function resetTail(s) { s.segs=[]; s.wait=s.still=s.coil=0; }
  add('onix','Corpo serpentino',{
    start:resetTail, room:resetTail,
    tick(s,dt) {
      const n=at(3,5), gaps=p.form ? [11,10,9,9,8] : [10,9,8];
      s.still=s.dx>.01 ? 0 : s.still+dt;
      s.coil=clamp(s.coil+(s.still>.4 ? 4 : -4)*dt,0,1);
      const strike=(s.wait-=dt)<=0;
      const radius=strike ? unitScale*at(8,9)*areaScale() : 0;
      if (strike) s.wait=.5;
      const behind=p.angle+Math.PI;
      let prev=p;
      for(let i=0;i<n;i++) {
        const gap=unitScale*(i===0 ? at(14,16)+16*Math.abs(Math.cos(behind)) : gaps[i]);
        const z=s.segs[i] ??= offsetAt(prev,behind,gap);
        const d=dist(prev,z);
        const coil=offsetAt(p,behind+TAU*(i+1)/(n+1),unitScale*at(30,32));
        const k=Math.min(1,dt*10*s.coil);
        const chain=offsetAt(prev,d>.01 ? angle(prev,z) : behind,Math.min(gap,d||gap));
        z.x=chain.x+(coil.x-chain.x)*k;
        z.y=chain.y+(coil.y-chain.y)*k;
        prev=z;
        if (strike) for (const e of en) {
          if (e.hp<=0 || dist(e,z)>radius+e.r || mazeBlocks(e)) continue;
          damage(e,power(at(4,6)),6,false,false,at(17,15));
          knockBack(e,angle(z,e),at(24,40));
        }
      }
    },
    paint(s,g) {
      for (let i=s.segs.length-1;i>=0;i--) {
        const z=s.segs[i], x=Math.round(z.x), y=Math.round(z.y-7);
        const r=at(12,14)-i;
        oval(g,x,y+7,r+2,r*.52,'#27304454');
        rect(g,x-r,y-r+4,2*r,2*r-8,'#273048');
        rect(g,x-r+4,y-r,2*r-8,2*r,'#273048');
        rect(g,x-r+2,y-r+4,2*r-4,2*r-9,p.form?'#819bb4':'#797681');
        rect(g,x-r+5,y-r+2,r,5,p.form?'#dcf6ff':'#c5c4c0');
        rect(g,x+r-7,y,4,r-3,'#485166');
      }
    },
    note:() => at(3,5)+' segmentos causam dano a cada 0,5 s e se enrolam quando você para.',
  });
  add('happiny','Ovos de cura',{
    start(s) { s.eggs=[]; s.wait=11; },
    room(s) { s.eggs=[]; },
    tick(s,dt) {
      if ((s.wait-=dt)<=0) {
        s.wait=at(11,10,9);
        if(s.eggs.length<3) {
          const dir=runRandom()*TAU;
          for(let i=0;i<8;i++) {
            const egg=offsetAt(p,dir+i*TAU/8,unitScale*(22+12*runRandom()));
            if (!p.training && !rifts.active && (terrainBlocked(egg.x,egg.y,8) || mazeBlocks(egg))) continue;
            s.eggs.push({...egg,life:20});
            break;
          }
        }
      }
      for(let i=s.eggs.length-1;i>=0;i--) {
        const egg=s.eggs[i];
        const eat=p.hp<p.max && dist(p,egg)<=unitScale*13 && !mazeBlocks(egg);
        if(eat) { heal(p.max*at(.07,.09,.12)); burst(egg.x,egg.y,0,28,8); }
        if (eat || (egg.life-=dt)<=0) s.eggs.splice(i,1);
      }
    },
    paint(s,g) {
      for(const egg of s.eggs) {
        oval(g,egg.x,egg.y,11,4,'#28234366');
        if (egg.life>2 || Math.sin(clock*10)>0) stamp(g,'eventEgg',4,egg.x,egg.y-10,25);
      }
    },
    note:s => 'Um ovo a cada '+at(11,10,9)+' s. Recupere '+at(7,9,12)+'% dos PV ao pegar um. '+s.eggs.length+' no chão.',
  });
  add('clauncher','Mega Launcher',{
    start(s) { s.n=0; },
    cast(s,key,stats) {
      if (key!=='auraSphere' || ++s.n<at(4,3)) return;
      s.n=0;
      stats.damage*=2.2;
      stats.area*=1.8;
      stats.pierce+=6;
      stats.knockback+=110;
      burst(p.x,p.y-8,2,42,10);
    },
    note:s => s.n+'/'+at(4,3)+' disparos de Aura Sphere para uma esfera maior com 2,2× o dano e seis perfurações extras.',
  });
  add('fletchling','Gale Wings',{
    tick(s) {
      s.on=p.hp>=p.max*.99;
      s.stats.speed=s.on ? at(5,8,11) : 0;
      s.stats.cooldown=s.on ? at(-.04,-.06,-.09) : 0;
    },
    note:() => 'Com pelo menos 99% dos PV, ganha velocidade, recarrega mais rápido e Acrobatics causa +40% de dano.',
  });
  function flight(s,dt,burrow) {
    if(s.air>0) {
      s.air=Math.max(0,s.air-dt);
      if(!burrow) s.lift=42*Math.sin(Math.PI*s.air/s.span);
      if(s.air>0) return;
      s.stats.speed=0;
      s.wait=burrow ? at(8,6.5,5) : 15;
      if(burrow) {
        p.inv=Math.max(p.inv,.35);
        pulse(p,at(38,50,64)*areaScale(),12,at(10,18,28)*(1+.05*s.n),null,150);
      } else pulse(p,at(44,66)*areaScale(),12,at(14,30),null,140);
    } else if ((s.wait-=dt)<=0 && !p.hidden && !p.flight && !p.dash && p.inv<=0 && closest(burrow?34:110)) {
      s.air=s.span=burrow ? at(.8,1,1.2) : at(.5,1.3);
      s.poseAt=clock;
      s.stats.speed=burrow ? at(12,16,20) : at(10,34);
      p.inv=Math.max(p.inv,s.air+.1);
      burst(p.x,p.y,6,40,10);
    }
  }
  add('golett','Propulsores',{
    start(s) { s.wait=7.5; },
    tick(s,dt) { flight(s,dt,false); },
    paint(s,g) {
      if (s.lift>0) for(const side of [-1,1]) stamp(g,'flame',2,p.x+side*13,p.y-s.lift+5,16,Math.PI);
    },
    note:s => 'Decola ao detectar uma ameaça. A aterrissagem arremessa os inimigos. '+ready(s.wait),
  });
  add('nacli','Camadas de sal',{
    start:fresh,
    hit(s,key,e) { s.salted=key==='dex_saltCure'?e:null; },
    kill(s,e) { if(s.salted===e) gain(s,at(3,4,6),5); },
    tick(s,dt) {
      s.salted=null;
      fade(s,dt,2.5);
      s.stats.guard=1-.02*s.n;
      s.stats.armor=.5*s.n;
    },
    note:s => s.n+'/'+at(3,4,6)+' camadas. Cada nocaute com Salt Cure dá +0,5 de defesa e −2% de dano recebido.',
  });
  add('inkay','Topsy-Turvy',{
    start(s) { s.wait=6; },
    tick(s,dt) {
      if((s.wait-=dt)>0) return;
      s.wait=at(12,9);
      pulse(p,at(64,96)*areaScale(),13,at(6,12),e=>confuseFoe(e,at(1.6,2.4)));
    },
    note:s => 'Libera um anel de confusão em '+seconds(s.wait)+'.',
  });
  add('skorupi','Pinça venenosa',{
    start(s) { s.wait=2; },
    tick(s,dt) {
      if((s.wait-=dt)>0) return;
      const e=closest(at(70,92));
      if(!e) { s.wait=.12; return; }
      s.wait=at(5,3.5);
      const d=power(at(6,12));
      damage(e,d,0,false,false,4);
      if(e.hp>0) {
        knockBack(e,angle(e,p),220);
        immobilize(e,at(1,1.4));
        addDot(e,0,3,d*.15);
      }
      effect('cut',e,3,28,.3);
    },
    note:() => 'A cauda puxa, prende e envenena um inimigo próximo por 3 s.',
  });
  add('snover','Snow Warning',{
    start(s) { s.wait=0; },
    tick(s,dt) {
      s.stats.ice=at(.1,.2);
      if ((s.wait-=dt)>0) return;
      s.wait=.6;
      const radius=at(46,62)*unitScale*areaScale();
      for(const e of en) {
        if(e.hp<=0 || dist(p,e)>radius+e.r || mazeBlocks(e)) continue;
        damage(e,power(at(1.5,2.5)),2,false,false,9);
        slowFoe(e,.8,.3);
      }
    },
    paint(s,g) {
      const radius=at(46,62)*unitScale*areaScale();
      for(let i=0;i<18;i++) {
        const t=(i*.35+clock*.58)%1;
        const x=p.x+Math.sin(i*39.3+clock*.32)*radius*.9;
        const y=p.y-10+(t-.5)*1.4*radius;
        rect(g,Math.round(x),Math.round(y),3,3,'#e7faff');
      }
    },
    note:() => 'A neve causa dano e lentidão de 30% ao redor. +'+at(10,20)+'% no dano de gelo.',
  });
  add('dewpider','Water Bubble',{
    start(s) { s.wait=0; s.stats.water=.15; },
    tick(s,dt) { s.wait-=dt; },
    guard(s,d) {
      if (s.wait>0) return d;
      s.wait=at(15,11);
      p.inv=Math.max(.8,p.inv);
      pulse(p,at(40,58)*areaScale(),2,at(12,24));
      return 0;
    },
    paint(s,g) { if(s.wait<=0) dots(g,29,16,'#9cf2ff'); },
    note:s => 'Anula um golpe, estoura em área e fortalece golpes de água em 15%. '+ready(s.wait),
  });
  add('duraludon','Stamina',{
    start:fresh,
    hurt(s) { gain(s,at(3,6),4); },
    tick(s,dt) {
      fade(s,dt,1.5);
      s.stats.armor=s.n*.5;
      s.stats.might=s.n*.02;
    },
    note:s => s.n+'/'+at(3,6)+' cargas. Cada golpe recebido dá +0,5 de defesa e +2% de dano.',
  });
  add('bounsweet','Queenly Majesty',{
    start(s) { s.wait=0; },
    tick(s,dt) {
      if ((s.wait-=dt)>0) return;
      for (const b of shots) {
        if(!b.bad || b.len<=0 || dist(b,p)>at(20,30,42)*unitScale+b.r) continue;
        b.len=0;
        s.wait=at(1.4,1,.6);
        burst(b.x,b.y,0,26,7);
        break;
      }
    },
    paint(s,g) { if(s.wait<=0) dots(g,at(20,30,42)*unitScale,14,'#edffc99c'); },
    note:s => 'Bloqueia um projétil inimigo no alcance. '+ready(s.wait),
  });
  add('sandile','Emboscada',{
    start(s) { fresh(s); s.wait=4; },
    kill(s) { gain(s,at(5,8,12),4); },
    tick(s,dt) {
      fade(s,dt,.8);
      s.stats.might=s.n*.025;
      flight(s,dt,true);
      s.posing=s.air>0;
      s.under=s.posing;
    },
    paint(s,g) {
      if(!s.under) return;
      oval(g,p.x,p.y,18,6,'#684739');
      for(let j=0;j<9;j++){
        const a=j*TAU/9+clock*3;
        rect(g,Math.round(p.x+19*Math.cos(a)),Math.round(p.y-3+9*Math.sin(a)),6,5,j%2?'#e7bd73':'#b57955');
      }
    },
    note:s => s.n+'/'+at(5,8,12)+' cargas de Moxie. Nocautes dão +2,5% de dano e fortalecem a saída do solo em 5% por carga.',
  });
  function release(s) {
    if(s.held) s.held.flyLift=0;
    s.held=s.seen=null;
    s.flight=0;
  }
  function carry(e,to) {
    if(mazeBlocks(to)) return false;
    e.x=to.x;
    e.y=to.y;
    e.push=null;
    if(!p.training) settleTerrain(e);
    return !mazeBlocks(e) && dist(to,e)<10;
  }
  add('stufful','Abraço de urso',{
    start(s) { s.wait=3; },
    room:release,
    tick(s,dt) {
      if(!s.held) {
        if((s.wait-=dt)>0) return;
        const r=at(40,54)*unitScale;
        for (const e of en) {
          if (e.hp<=0 || e.big || e.legend || e.hunt || e.flyby || e.raid || e.alpha || e.sword || e.practice ||
            dist(p,e)>r || mazeBlocks(e) || s.held && s.held.hp>=e.hp) continue;
          s.held=e;
        }
        if (!s.held) { s.wait=.1; return; }
        s.wait=at(.8,.65);
        immobilize(s.held,s.wait+.32);
        burst(s.held.x,s.held.y,4,30,8);
      }
      const e=s.held;
      if (e.hp<=0 || mazeBlocks(e)) { release(s); s.wait=.4; return; }
      if(s.flight>0) {
        const to=offsetAt(e,s.dir,at(300,380)*unitScale*Math.min(s.flight,dt));
        const clear=carry(e,to);
        e.flyLift=26*Math.sin(Math.PI*s.flight/.32);
        for(const other of en) {
          if(other===e || other.hp<=0 || s.seen.has(other) || dist(e,other)>e.r+other.r+4 || mazeBlocks(other)) continue;
          s.seen.add(other);
          damage(other,power(at(16,30)),1,false,false,11);
        }
        if ((s.flight-=dt)<=0 || !clear) {
          pulse(e,at(30,44)*areaScale(),11,at(12,26),null,110);
          release(s);
          s.wait=at(6,4.2);
        }
        return;
      }
      carry(e,offsetAt(p,p.angle,p.r+e.r*.5+16));
      e.flyLift=10;
      if ((s.wait-=dt)>0) return;
      const other=nearby(2,e,160*unitScale).find(o=>o!==e);
      s.dir=other ? angle(e,other) : p.angle;
      s.seen=new Set();
      s.flight=.32;
      damage(e,power(at(16,30)),1,false,false,11);
    },
    note:s => 'Agarra o selvagem com mais PV e o arremessa contra os outros. '+(s.held?'Em ação':ready(s.wait)),
  });
})();
