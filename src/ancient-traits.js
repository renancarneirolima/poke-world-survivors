// Sete fósseis e quatro famílias do Safári. Os tempos são de simulação,
// independentes da velocidade dos golpes e do número de quadros desenhados.
;(() => {
  const { add, power, pulse } = familyKits;
  const stage = (a,b,c=b) => p.form === 0 ? a : p.form === 1 ? b : c;
  const mega = () => p.apex?.active && p.apex.active.kind !== 'tera';
  const countdown = (t,dt) => t < dt+1e-8 ? 0 : t-dt;
  const full = e => e.hp >= e.max;
  function hit(e,amount,tag,force,dir) {
    if (e.hp<=0 || mazeBlocks(e)) return;
    const raw = power(amount);
    damage(e,raw,paintType[tag],false,false,tag);
    if (e.hp<=0) return;
    if (tag===4) addDot(e,0,3,0.15*raw);
    knockBack(e,dir,force);
  }
  function ring(tag,n,strength,speed,turn) {
    const toxic=tag===4;
    for (let i=0;i<n;i++) {
      const a=turn+i*TAU/n;
      shoot(p,a,paintType[tag],power(strength),speed*unitScale,5*unitScale*(toxic?areaScale():1),toxic?1:2);
      const b=shots.at(-1);
      b.len=toxic?0.55:0.6;
      b.element=tag;
      b.impact=e=>hit(e,strength,tag,toxic?30:60,a);
      b.drawMachine=(g,q)=>stamp(g,toxic?'barb':'drillTip',q.k,q.x,q.y-10,q.r*2.6,q.angle+Math.PI/4);
    }
    burst(p.x,p.y-14,paintType[tag],34,15);
  }
  function pips(g,n,cap,color) {
    if (!n) return;
    for (let j=0;j<cap;j++) {
      const x=Math.round(p.x+(j-(cap-1)/2)*7), y=Math.round(p.y+18);
      rect(g,x-1,y-1,6,6,'#17243b');
      rect(g,x,y,4,4,j<n?color:'#485765');
    }
  }
  function dive() {
    if (p.hidden || p.dash || p.lunge) return false;
    const priority=e=>e.big?2:e.elite?1:0;
    let target;
    for (const e of en) {
      if (e.hp<=0 || dist(p,e)>160*unitScale || mazeBlocks(e)) continue;
      if (!target || priority(e)>priority(target) || (priority(e)===priority(target) && e.hp>target.hp)) target=e;
    }
    if (!target) return false;
    const duration=Math.min(0.32,(dist(p,target)+target.r)/(430*unitScale));
    const dir=angle(p,target), strength=mega()?30:22;
    moveLunge(dir,duration*430*unitScale,{
      time:duration,inv:duration+0.3,radius:16*unitScale*areaScale(),
      hit(e) { hit(e,strength,17,130,dir); },
    });
    burst(p.x,p.y-12,5,32,10);
    return true;
  }
  add('aerodactyl','Mergulho ancestral',{
    start(s) { s.wait=3; s.repeat=0; },
    tick(s,dt) {
      if (s.repeat && !(s.repeat=countdown(s.repeat,dt))) dive();
      if ((s.wait=countdown(s.wait,dt))) return;
      if (!dive()) { s.wait=0.5; return; }
      s.wait=mega()?4.5:6;
      if (mega()) s.repeat=0.4;
    },
    note() { return 'Mergulha sobre o adversário mais forte por perto, priorizando chefes e elites.'; },
  });

  add('omanyte','Quebra de concha',{
    start(s) { s.shell=s.rest=0; },
    tick(s,dt) {
      if (s.shell) {
        s.shell=countdown(s.shell,dt);
        if (!s.shell) { s.rest=stage(18,14); s.stats={}; }
        return;
      }
      if ((s.rest=countdown(s.rest,dt))) return;
      let crowd=0;
      const radius2=(64*unitScale)**2;
      for (const e of en) {
        if (e.hp<=0 || (e.x-p.x)**2+(e.y-p.y)**2>radius2 || mazeBlocks(e)) continue;
        if (++crowd<4) continue;
        s.shell=stage(6,8);
        s.stats={armor:-2,might:stage(0.25,0.4),speed:stage(4,6),cooldown:stage(-0.08,-0.12)};
        ring(17,stage(8,12),stage(7,12),210,TAU*runRandom());
        shake=Math.max(shake,4);
        break;
      }
    },
    note(s) {
      return s.shell ? 'Concha aberta · +2 tiros em Spike Cannon, mais dano e velocidade, −2 de defesa.' :
        s.rest ? 'A concha se regenera em '+Math.ceil(s.rest)+' s.' : 'Com quatro inimigos próximos a concha se abre e libera espinhos.';
    },
  });

  add('lileep','Ventosas',{
    start(s) { s.still=s.wait=0; s.roots=false; s.vines=[]; },
    room(s) { s.vines=[]; s.still=0; },
    tick(s,dt) {
      s.still=s.dx>0?0:s.still+dt;
      if (s.vines.length) s.vines=s.vines.filter(z=>(z.life-=dt)>0);
      if (s.roots!==(s.still>=0.7)) {
        s.roots=!s.roots;
        s.wait=0.2;
        s.stats=s.roots?{armor:stage(1,2),regen:stage(1,2)}:{};
        if (s.roots) burst(p.x,p.y,0,26,7);
      }
      if (!s.roots || (s.wait=countdown(s.wait,dt))) return;
      const victims=nearby(Infinity,p,stage(72,96)*unitScale)
        .filter(e=>!e.big&&!e.alpha).slice(0,stage(1,2));
      s.wait=victims.length?stage(1.4,1.1):0.4;
      for (const e of victims) {
        const before=e.hp;
        hit(e,stage(4,8),0,170,angle(e,p));
        if (e.hp>0) slowFoe(e,1,0.5);
        if (before>e.hp) heal((before-Math.max(0,e.hp))*0.5);
        s.vines.push({x:e.x,y:e.y-e.r,life:0.32});
      }
    },
    paint(s,g) {
      for (const z of s.vines) {
        for(let i=0;i<=24;i++) {
          const t=i/24;
          const x=Math.round(p.x+(z.x-p.x)*t),y=Math.round(p.y-6+(z.y-p.y+6)*t+Math.sin(t*9+clock*12)*5);
          rect(g,x-2,y-2,6,6,'#553968');
          rect(g,x-1,y-1,4,3,'#e78bc3');
          if (i%6===2) stamp(g,'leaf',0,x,y-5,10,i);
        }
      }
    },
    note(s) { return s.roots?'Enraizado · drena PV e fortalece Ingrain em 30%.':'Cria raízes após 0,7 s parado e puxa selvagens próximos.'; },
  });
  // O próprio golpe registra um elo por corte, mesmo com vários alvos.
  const links=()=>p.crushChain?.until>clock?p.crushChain.links:0;
  add('anorith','Sequência de garras',{
    paint(s,g) { pips(g,links(),stage(4,5),'#ffc674'); },
    note() { return 'Crush Claw · '+links()+'/'+stage(4,5)+' elos, +15% por elo. Armaldo termina a sequência com um corte em cruz.'; },
  });

  const first = (key,e) => (key==='dex_boltBeak'||key==='dex_fishiousRend') && full(e);
  add('dracozolt','Cauda geradora',{
    start(s) { s.charge=0; },
    hit(s,key,e) {
      if (!first(key,e) || ++s.charge<6) return;
      s.charge=0;
      // O acerto que completa a carga deve ser aplicado antes da descarga.
      later(0,() => {
        pulse(p,62*areaScale(),8,22,foe=>paralyzeFoe(foe,1.1),70);
        sfx('discharge',140);
      },null);
    },
    paint(s,g) { pips(g,s.charge,6,'#fff376'); },
    note(s) { return 'Carga · '+s.charge+'/6. Acertar inimigos ilesos com Bolt Beak carrega uma descarga paralisante.'; },
  });
  add('arctozolt','Calafrio',{
    start(s) { s.wait=2.4; },
    tick(s,dt) {
      if ((s.wait=countdown(s.wait,dt))) return;
      s.wait=sky?.id==='snow'?1.44:2.4;
      pulse(p,54*areaScale(),9,3,e=>slowFoe(e,1.4,0.4),20);
    },
    note() { return 'O frio desacelera inimigos próximos. Sob a neve, os pulsos ficam mais frequentes.'; },
  });
  function frenzy(s,n) {
    s.fury=clamp(n,0,5);
    s.stats.might=s.fury*0.05;
    s.stats.speed=s.fury*1.5;
  }
  add('dracovish','Frenesi alimentar',{
    start(s) { s.wait=s.fury=0; },
    hit(s,key,e) {
      if (!first(key,e)) return;
      s.wait=3.8;
      frenzy(s,s.fury+1);
    },
    tick(s,dt) {
      if (!s.fury || (s.wait=countdown(s.wait,dt))) return;
      frenzy(s,s.fury-1);
      s.wait=0.8;
    },
    paint(s,g) { pips(g,s.fury,5,'#72e9ee'); },
    note(s) { return 'Frenesi · '+s.fury+'/5. Morder um alvo ileso aumenta dano e velocidade.'; },
  });

  function barbs(s) {
    ring(4,stage(6,8,12),stage(5,8,12),190,clock*7.3);
    s.fill=0;
  }
  add('nidoranF','Ponto venenoso',{
    start(s) { s.fill=s.check=0; },
    hurt(s) { if (s.fill>=0.5 && p.hp>0) barbs(s); },
    tick(s,dt) {
      s.fill+=dt/stage(4.5,3.8,3.2);
      if (s.fill>=1-1e-8) barbs(s);
      if (p.form!==2 || (s.check=countdown(s.check,dt))) return;
      s.check=0.5;
      let n=0;
      for (const e of en) {
        if (e.hp<=0 || !(e.poison?.until>clock) || dist(p,e)>80*unitScale || mazeBlocks(e)) continue;
        if (++n===4) break;
      }
      s.stats.armor=n*0.5;
    },
    note(s) { return 'Espinhos · '+Math.floor(s.fill*100)+'%. Sofrer dano antecipa o disparo a partir de 50% de carga.'; },
  });
  add('nidoranM','Investida de chifre',{
    start(s) { s.wait=3; },
    tick(s,dt) {
      if ((s.wait=countdown(s.wait,dt)) || p.lunge || p.dash || p.hidden) return;
      const enemy=nearby(1,p,stage(90,110,130)*unitScale)[0];
      if (!enemy) { s.wait=0.08; return; }
      const dir=angle(p,enemy);
      s.wait=stage(6,5,4.2)+0.3;
      moveLunge(dir,0.3*stage(330,360,400)*unitScale,{
        time:0.3,inv:0.38,radius:stage(11,13,15)*unitScale*areaScale(),
        hit(e) { hit(e,stage(10,16,24),4,120,dir); },
        done() {
          if (p.form!==2) return;
          pulse(p,64*areaScale(),12,22,null,150);
          shake=Math.max(shake,5);
          earlyField('hornQuake',5,null,p,128*areaScale(),0.36,null,{
            lineTrait:true,startHit:Infinity,visualSeed:Math.round(clock*90),size:areaScale()*0.8,
            count:1,direction:dir,duration:0.18,up:false,paint:(g,z)=>paintRift(g,z),
          });
        },
      });
      burst(p.x,p.y,5,36,12);
    },
    note() { return 'Atravessa a horda e envenena. Nidoking provoca um terremoto ao parar.'; },
  });

  function wax(s,n) {
    if (s.full) return;
    s.light+=n;
    if (s.light<stage(100,90,80)-1e-8) return;
    s.full=stage(5,6,7);
    s.beam=0;
    s.stats.fairy=stage(0.25,0.30,0.40);
    burst(p.x,p.y-32,6,40,15);
  }
  add('cleffa','Lua cheia',{
    start(s) { s.full=s.beam=s.light=0; },
    kill(s) { wax(s,1.5); },
    tick(s,dt) {
      if (!s.full) return wax(s,2*dt);
      s.full=countdown(s.full,dt);
      if (!(s.beam=countdown(s.beam,dt))) {
        s.beam=stage(0.6,0.5,0.4);
        const targets=nearby(Infinity,p,170*unitScale);
        if (targets.length) {
          const at=movePoint(earlyAim(targets));
          const r=stage(14,16,18)*areaScale(), amount=stage(10,15,22);
          effect('ring',at,6,r*unitScale,0.3);
          later(0.3,()=> {
            pulse(at,r,18,amount,null,30);
            effect('beam',at,6,133,0.26,-Math.PI/2,12);
          },null);
        }
      }
      if (!s.full) { s.light=0; s.stats.fairy=0; }
    },
    paint(s,g) {
      if (!s.full && s.light<1) return;
      const n=s.full?4:Math.floor(s.light*4/stage(100,90,80));
      const x=Math.round(p.x+18),y=Math.round(p.y-fieldBody(p.id)[1]*unitScale-12);
      for (let j=-3;j<=3;j++) {
        const w=7-Math.round(0.35*j*j);
        rect(g,x-w-1,y+2*j-1,2*w+2,4,'#544b85');
        rect(g,x-w,y+2*j,Math.ceil(w*0.5*n),2,'#ffed93');
      }
    },
    note(s) { return s.full?'Lua cheia · +'+Math.round(s.stats.fairy*100)+'% de dano Fada. Moonlight recupera PV.':'A lua cresce com o tempo e os abates. Quando cheia, lança feixes de luz.'; },
  });

  function bubble(s,i) {
    const a=s.angle+i*TAU/s.count, r=28*unitScale*areaScale();
    return {x:p.x+Math.cos(a)*r, y:p.y-8*unitScale+Math.sin(a)*r*0.7};
  }
  add('phione','Corrente quente',{
    start(s) { s.angle=s.wait=s.still=s.drift=0; s.count=2; },
    tick(s,dt) {
      s.still=s.dx?0:s.still+dt;
      s.drift=Math.min(1,s.drift+s.dx/900);
      s.angle=(s.angle+dt*(2+3*s.drift))%TAU;
      s.count=2+Math.floor(4*s.drift+1e-8);
      if (s.still>=0.5-1e-8 && s.drift>=0.5-1e-8) {
        s.drift=0;
        s.count=2;
        pulse(p,58*areaScale(),2,22,null,70);
        heal(p.max*0.06);
        return;
      }
      if ((s.wait=countdown(s.wait,dt))) return;
      s.wait=0.4;
      for (let i=0;i<s.count;i++) {
        const o=bubble(s,i);
        for (const e of nearby(Infinity,o,6*unitScale*areaScale())) {
          hit(e,4,2,20,angle(o,e));
          if (e.hp>0) slowFoe(e,0.8,0.3);
        }
      }
    },
    paint(s,g) {
      for(let i=0;i<s.count;i++) {
        const o=bubble(s,i);
        stamp(g,'ring',2,o.x,o.y,25*areaScale(),s.angle);
        rect(g,o.x-5,o.y-6,4,3,'#e9feff');
        rect(g,o.x+3,o.y+4,3,3,'#79c5fc');
      }
    },
    note(s) { return 'Corrente · '+Math.floor(100*s.drift)+'%. Ao parar com pelo menos metade da carga, as bolhas estouram e restauram 6% de PV.'; },
  });
})();
