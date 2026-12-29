// Efeitos das famílias com Mega. A mecânica de cada linha já vale na forma inicial.
;(() => {
  const mega = () => !!p.apex?.active && p.apex.active.kind !== 'tera';
  const at = (base, last, extra) => mega() ? extra : p.form ? last : base;
  const time = (n,dt) => n <= dt+1e-8 ? 0 : n-dt;
  const fields = key => p.moveFields?.filter(z => z.key === key && !z.dead && clock < z.until) || [];
  const place = (id,center,r,life,hit,extra) => earlyField(id,6,null,center,r*unitScale,life,hit,{
    lineTrait:true, ...extra,
  });
  function deal(e,raw,tag,center,force,through=false) {
    if (e.hp <= 0 || mazeBlocks(e)) return;
    const ward = e.ignoreWard;
    if (through) e.ignoreWard = true;
    try {
      damage(e,raw,paintType[tag],false,false,tag);
    } finally {
      if (through) e.ignoreWard = ward;
    }
    if (force) knockBack(e,angle(center,e),force);
  }
  function shot(from,dir,tag,n,speed,r,pierce,ttl,force,icon) {
    const point = { x:from.x, y:from.y };
    shoot(point,dir,paintType[tag],familyKits.power(n),speed*unitScale,r*unitScale,pierce);
    const b = shots.at(-1);
    b.len = ttl;
    b.element = tag;
    b.impact = e => deal(e,b.d,tag,point,force);
    b.drawMachine = (g,q) => stamp(g,icon,q.k,q.x,q.y-10,2.6*q.r,dir+q.age*5);
  }
  function arc(from,to,flight,style) {
    const start = { x:from.x, y:from.y };
    place('kitArc',to,1,flight,null,{
      startHit:Infinity,
      paint(g,z) {
        const t = clamp((clock-z.born)/flight,0,1);
        const x = Math.round(start.x+(to.x-start.x)*t);
        const y = Math.round(start.y+(to.y-start.y)*t-12-Math.sin(t*Math.PI)*(style==='bomb'?75:24));
        if (style === 'bomb') {
          stamp(g,'flame',1,x,y-6,23+t*7,t*4);
          rect(g,x-6,y-6,12,12,'#7d302a');
          rect(g,x-4,y-5,8,7,'#ff9525');
          rect(g,x-3,y-4,5,3,'#ffdc79');
        } else {
          rect(g,x-7,y-7,14,13,'#664043');
          rect(g,x-5,y-9,10,15,'#b58479');
          rect(g,x-4,y-4,8,7,'#f3c788');
          for (const side of [-1,1]) {
            rect(g,x+side*5-2,y-10,4,5,'#79535b');
            rect(g,x+side*3-1,y-5,2,3,'#222242');
          }
          stamp(g,'auraPalm',5,x+7,y,15,t*3);
        }
      },
    });
  }
  familyKits.add('kangaskhan','Vínculo familiar',{
    start(s) { s.wait=0; },
    tick(s,dt) { s.wait=time(s.wait,dt); },
    hit(s,key,e,d) {
      if (s.wait || d<=0 || e.hp<=0) return;
      const boost = mega();
      s.wait = boost ? 0.16 : 0.42;
      const strength = Math.max(1,d*(Math.min(0.65,0.30+0.012*(p.lv-1))+(boost?0.30:0)));
      const target = movePoint(e);
      arc(p,target,0.16,'baby');
      later(0.16,() => {
        const enemies = nearby(boost ? Infinity : 1,target,(boost?18:9)*unitScale);
        for (const foe of enemies) deal(foe,strength,10,p,boost?40:18);
        burst(target.x,target.y,5,boost?26:15,7);
      }, null);
    },
    note() { return 'O filhote soca o alvo logo depois de você. O dano aumenta a cada nível.'; },
  });

  familyKits.add('pinsir','Pinças',{
    start(s) { s.wait=0.9; },
    tick(s,dt) {
      if ((s.wait=time(s.wait,dt))) return;
      const enemy = nearby(1,p,64*unitScale)[0];
      if (!enemy) { s.wait=0.1; return; }
      s.wait = mega() ? 1.05 : 1.8;
      const dir=angle(p,enemy), center=offsetAt(p,dir,Math.min(20*unitScale,dist(p,enemy)));
      const reach=15*areaScale();
      for (const foe of nearby(Infinity,center,reach*unitScale)) {
        const cut = !foe.big && !foe.elite && !foe.alpha && !foe.hunt && !foe.sword && foe.hp <= foe.max*0.22;
        if (cut) damage(foe,Math.ceil(foe.hp),paintType[16],false,false,null);
        else {
          deal(foe,familyKits.power(9),16,p,10);
          if (foe.hp>0) setModifier(foe,{status:'mark',power:0.25,time:2.5});
        }
      }
      place('kitSnap',center,reach,0.24,null,{
        startHit:Infinity,
        paint(g,z) {
          const gap=3+z.r*0.75*Math.abs(1-(clock-z.born)/0.12);
          for (const sign of [-1,1]) {
            const at=offsetAt(z,dir+sign*Math.PI/2,gap);
            stamp(g,'crescent',5,at.x,at.y-10,2*z.r,dir+sign*Math.PI/2);
          }
        },
      });
      if (mega()) shot(p,dir,5,8,210,8*areaScale(),6,0.9,50,'crescent');
    },
    note() { return 'A pinça marca inimigos e elimina selvagens comuns com até 22% de PV.'; },
  });

  function feather(g,z) {
    g.translate(z.x,z.y-5);
    g.rotate(-0.72);
    for (let j=-3;j<=3;j++) {
      const w=8-Math.abs(j)*2;
      rect(g,-w,j*3,w*2,3,j%2?'#7788ac':'#abbdd8');
      rect(g,0,j*3,w,2,'#edf8ff');
    }
    rect(g,-1,-9,2,25,'#3f536f');
    rect(g,0,-8,2,20,'#ebfcff');
  }
  familyKits.add('skarmory','Penas de aço',{
    start(s) { s.walked=0; },
    tick(s) {
      s.walked+=s.dx;
      if (s.walked<30) return;
      s.walked%=30;
      const boost=mega(), cap=Math.min(9,5+Math.floor((p.lv-1)/8))*(boost?2:1);
      if (fields('kitFeather').length>=cap) return;
      const point=offsetAt(p,p.angle+Math.PI,8*unitScale);
      const strength=familyKits.power(boost?11.2:8);
      let uses=boost?4:2;
      place('kitFeather',point,8*areaScale(),10,(e,z) => {
        if (mazeBlocks(e)) return;
        deal(e,strength,15,z,8);
        slowFoe(e,1.5,0.45);
        if (--uses<=0) z.dead=true;
      }, {paint:feather});
    },
    note() { return 'Ao andar, deixa penas que cortam e desaceleram quem pisa nelas.'; },
  });

  function pit(g,z) {
    for (const [n,color] of [[1,'#754836'],[0.86,'#c18c55'],[0.69,'#593841'],[0.49,'#342842']]) {
      const r=Math.round(n*z.r);
      for (let j=-3;j<=3;j++) {
        const w=Math.round(r*(1-j*j*0.06));
        rect(g,z.x-w,z.y+j*r/6,2*w,Math.ceil(r/6)+1,color);
      }
    }
  }
  function hole(point) {
    const prior=fields('kitHole');
    if (prior.length>=(p.form?5:3)) prior[0].dead=true;
    place('kitHole',point,(p.form?13:10)*areaScale(),9,(e,z) => {
      if (mazeBlocks(e)) return;
      deal(e,familyKits.power(3),12,z,0);
      slowFoe(e,1.2,0.6);
    }, {interval:0.6,paint:pit});
    burst(point.x,point.y,5,21,7);
  }
  function emerge(s) {
    if (!s.dive) return;
    const a=s.dive, b=movePoint(p), boost=mega();
    s.dive=null;
    if (p.flight?.drill) { p.flight=null; p.hidden=false; }
    hole(a); hole(b);
    if (++s.tunnels%6===0 && !p.training) dropCrystal({x:p.x,y:p.y-8,xp:3*p.lv});
    if (!p.form || dist(a,b)<24*unitScale) return;
    for (let i=0;i<6;i++) {
      const t=(i+0.5)/6;
      const point={x:b.x+(a.x-b.x)*t, y:b.y+(a.y-b.y)*t};
      later(0.35+0.035*i,() => {
        const r=13*areaScale()*unitScale;
        for (const e of nearby(Infinity,point,r)) deal(e,familyKits.power(14),12,point,60,boost);
        burst(point.x,point.y,5,r,8);
        effect('ring',point,5,r,0.21);
      },null);
    }
  }
  familyKits.add('drilbur','Escavação',{
    start(s) { s.tunnels=0; },
    cast(s,key) {
      if (key!=='dex_drillRun' || p.flight) return;
      const duration=p.form?0.34:0.28;
      s.dive=movePoint(p);
      p.flight={at:clock,until:clock+duration,prior:clock+Math.max(p.inv,0),dig:true,drill:true};
      p.hidden=true;
      p.inv=Math.max(p.inv,duration);
    },
    tick(s) {
      if (s.dive && (!p.flight?.drill || clock>=p.flight.until)) emerge(s);
    },
    surfaced:emerge,
    room(s) {
      s.dive=null;
      if (p.flight?.drill) { p.flight=null; p.hidden=false; }
    },
    note(s) { return 'Drill Run deixa buracos que desaceleram. Túneis até a próxima descoberta de XP · '+(6-s.tunnels%6); },
  });

  familyKits.add('drampa','Fúria do dragão',{
    start(s) { s.wait=0; s.above=true; s.rage=0; },
    tick(s,dt) {
      s.wait=time(s.wait,dt);
      const hp=p.hp/p.max;
      const rage=clamp(Math.floor((0.75-hp)/0.06+1e-8)/10,mega()?0.5:0,1);
      if (rage!==s.rage) {
        s.rage=rage;
        s.stats={might:0.5*rage, area:0.15*rage, cooldown:-0.12*rage};
      }
      if (s.above && hp<0.5 && !s.wait) {
        s.wait=mega()?10:18;
        p.inv=Math.max(p.inv,1);
        familyKits.pulse(p,92*areaScale(),10,18,null,260);
        shake=Math.max(shake,3);
      }
      s.above=hp>=0.5;
    },
    note(s) { return 'Fúria · '+Math.round(s.rage*100)+'%. Abaixo de 50% de PV, o rugido afasta inimigos.'; },
  });

  familyKits.add('meditite','Concentração',{
    start(s) { s.focus=0; s.air=0; },
    leap(s) { s.air=0.3; },
    tick(s,dt) {
      if (s.air) {
        s.air=time(s.air,dt);
        p.lift=unitScale*(p.form?20:14)*Math.sin(Math.PI*s.air/0.3);
      }
      const cap=at(3,5,8);
      if (s.focus>cap) { s.focus=cap; s.stats.might=cap*0.05; }
    },
    judged(s,landed) {
      if (landed) s.focus=Math.min(at(3,5,8),s.focus+1);
      else if (!mega()) {
        s.focus=0;
        const n=Math.max(0,Math.min(Math.round(0.06*p.max),Math.floor(p.hp)-1));
        p.hp-=n;
        if (n) popNumber(p,'hurt',n,'#ff9954','−');
        burst(p.x,p.y,5,33,9);
      }
      s.stats.might=s.focus*0.05;
    },
    room(s) { s.air=p.lift=0; },
    note(s) { return 'High Jump Kick · '+s.focus+'/'+at(3,5,8)+' acertos, +5% de dano cada. Errar custa 6% dos PV máximos.'; },
  });

  function magma(g,z) {
    const r=z.r;
    for (let j=-3;j<=3;j++) {
      const w=Math.round(r*(1-j*j*0.065));
      const y=z.y+j*r/5;
      rect(g,z.x-w-2,y,2*w+4,Math.ceil(r/5)+1,'#872f30');
      rect(g,z.x-w+2,y,2*w-4,Math.ceil(r/5),'#ec5421');
    }
    for (let j=0;j<5;j++) {
      const t=(clock*1.4+j*0.45)%1;
      const x=z.x+r*0.7*Math.sin(j*5.7), y=z.y+r*0.4*Math.cos(j)-t*11;
      rect(g,x-2,y,5,4,'#ffae36');
      rect(g,x-1,y-1,3,2,'#fff17a');
    }
  }
  familyKits.add('numel','Erupção',{
    start(s) { s.wait=9; },
    tick(s,dt) {
      if ((s.wait=time(s.wait,dt))) return;
      s.wait=at(9,7,4.5);
      const count=at(1,2,3)+Math.round(at(3,5,7)*clamp(p.hp/p.max,0,1));
      const foes=nearby(Infinity,p,130*unitScale);
      const n=at(12,20,30),r=at(16,20,26)*areaScale();
      for (let i=0;i<count;i++) {
        const target=i%2===0 && foes.length ? movePoint(earlyAim(foes)) : null;
        const spot=target || offsetAt(p,TAU*runRandom(),unitScale*(40+runRandom()*90));
        if (!target) spot.y=p.y+(spot.y-p.y)*0.75;
        const delay=0.65+0.05*i;
        arc(p,spot,delay,'bomb');
        later(delay,() => {
          familyKits.pulse(spot,r,1,n,null,70);
          place('kitMagma',spot,r/2,3,(e,z) => {
            if (mazeBlocks(e)) return;
            const d=familyKits.power(n*0.22);
            deal(e,d,1,z,0);
            attackStatus(e,{status:'burn',chance:0.4,time:2,power:0.4},d);
          },{interval:0.5,paint:magma});
        },null);
      }
    },
    note(s) { return 'Mais PV rendem mais bombas de lava. Próxima erupção em '+Math.ceil(s.wait)+' s.'; },
  });

  familyKits.add('buneary','Salto evasivo',{
    start(s) { s.wait=s.air=s.counter=0; },
    tick(s,dt) {
      s.wait=time(s.wait,dt);
      s.counter=time(s.counter,dt);
      if (s.air) {
        s.air=time(s.air,dt);
        p.lift=unitScale*(p.form?14:10)*Math.sin(Math.PI*s.air/0.24);
        return;
      }
      if (s.wait || p.lunge || p.dash || p.flight || p.inv>0) return;
      const e=nearby(1,p,p.r+9*unitScale)[0];
      if (!e) return;
      const dir=dist(e,p) ? angle(e,p) : p.angle+Math.PI;
      s.air=0.24;
      s.wait=at(6,4.5,2.8);
      p.inv=Math.max(p.inv,0.34);
      moveLunge(dir,36*unitScale,{
        time:0.24,inv:0.34,
        done() {
          familyKits.pulse(p,at(22,30,36)*areaScale(),mega()?11:10,at(8,16,22),null,120);
          p.talent.counter=4;
          p.talent.air=p.lift=0;
        },
      });
    },
    room(s) { s.air=p.lift=0; },
    note(s) { return s.counter ? 'Dizzy Punch pronto para contra-atacar.' : 'Salta para longe e prepara um contragolpe ao aterrissar.'; },
  });

  function blossom(g,z) {
    const x=z.x, y=z.y-7;
    for (let j=0;j<20;j++) {
      const a=TAU*j/20+clock*0.35;
      rect(g,Math.round(x+z.r*Math.cos(a)),Math.round(y+6+z.r*0.62*Math.sin(a)),4,4,'#d4ffabd4');
    }
    rect(g,x-1,y-6,3,14,'#358655');
    stamp(g,'leaf',0,x+5,y+1,12,1.4);
    for (let j=0;j<5;j++) {
      const a=TAU*j/5;
      const dx=Math.round(x+7*Math.sin(a)),dy=Math.round(y-8+7*Math.cos(a));
      rect(g,dx-4,dy-4,9,9,z.color);
      rect(g,dx-2,dy-3,5,4,'#fff3eb');
    }
    rect(g,x-3,y-11,7,7,'#e9b02b');
    rect(g,x-2,y-10,4,3,'#fff993');
  }
  familyKits.add('flabebe','Jardim de pétalas',{
    start(s) { s.wait=1.5; s.heal=0.5; },
    tick(s,dt) {
      const florges=p.id===671;
      const cap=florges?5:p.form?3:2;
      if (!(s.wait=time(s.wait,dt))) {
        s.wait=p.form?4:5;
        const garden=fields('kitFlower');
        if (garden.length>=cap) garden[0].dead=true;
        const n=florges?8:p.form?12:5;
        place('kitFlower',p,22,14,null,{
          startHit:Infinity, nextShot:clock+0.4, paint:blossom,
          color:florges?'#ff98be':p.form?'#f15c76':'#fbd18b',
          motion(z) {
            if (z.nextShot>clock) return;
            const e=nearby(1,z,360)[0];
            if (!e) { z.nextShot=clock+0.15; return; }
            z.nextShot=clock+(mega()?0.45:florges?1.3:p.form?1.1:1.4);
            shot(z,angle(z,e),18,n,150,5,1,1.5,10,'leaf');
          },
        });
        burst(p.x,p.y,4,17,5);
      }
      if (!(s.heal=time(s.heal,dt))) {
        s.heal=0.5;
        if (p.hp<p.max && fields('kitFlower').some(z => dist(p,z)<=z.r+p.r))
          heal(p.max*(florges?0.02:p.form?0.012:0.008)*0.5);
      }
    },
    note() { return 'As flores lançam pétalas nos inimigos. Fique junto delas para recuperar PV.'; },
  });
})();
