// Famílias que acumulam recursos por movimento, sequência de golpes ou coletas.
(() => {
  const { add, pulse, shards, power } = familyKits;
  const time = n => Math.ceil(Math.max(0, n)) + ' s';
  const flash = k => burst(p.x,p.y-10,k,47,14);
  function meter(g, fill, color) {
    rect(g,p.x-15,p.y+16,30,5,'#152038');
    rect(g,p.x-14,p.y+17,Math.round(28*clamp(fill,0,1)),3,color);
  }
  add('jangmoo','Clangorous Soul',{
    start(s) { s.wait = s.left = 0; },
    tick(s,dt) {
      s.wait -= dt;
      s.left -= dt;
      const activate = s.wait <= 0 && p.hp >= p.max*.7;
      if (activate) {
        p.hp -= p.max*.18;
        s.left = 10;
        s.wait = 26;
        flash(3);
      }
      const n = p.form;
      s.stats.might = s.left > 0 ? .15 + .1*n : 0;
      s.stats.area = s.left > 0 ? .05*(n+1) : 0;
      s.stats.speed = s.left > 0 ? 4+2*n : 0;
      s.stats.cooldown = s.left > 0 ? -.04-.02*n : 0;
      if (activate) pulse(p,62*areaScale(),3,12,null,120);
    },
    paint(s,g) { if (s.left>0) meter(g,s.left/10,'#d6a5ff'); },
    note:s => 'Com pelo menos 70% de PV, gasta 18% dos PV máximos para reforçar dano, área, velocidade e recarga. ' +
      (s.left>0 ? 'Ativo por '+time(s.left) : 'Espera de '+time(s.wait)),
  });
  add('axew','Dragon Dance',{
    start(s) { s.n = s.calm = 0; },
    tick(s,dt) {
      s.calm += dt;
      if (s.calm >= 3.5) {
        s.calm -= 3.5;
        s.n = Math.min(3+p.form,s.n+1);
      }
      s.stats.might = .05*s.n;
      s.stats.speed = 1.5*s.n;
    },
    hurt(s) { s.n = Math.floor(s.n/2); s.calm = 0; },
    paint(s,g) { meter(g,s.n/(3+p.form),'#e4bd6e'); },
    note:s => s.n+'/'+(3+p.form)+' cargas. Ganha força e velocidade a cada 3,5 s sem dano. Perde metade das cargas ao ser atingido.',
  });
  add('lapras','Travessia',{
    tick(s) {
      const afloat = !p.training && !rifts.active && ['water','ice'].includes(terrainSurface(p.x,p.y));
      s.stats.regen = afloat ? 1.5 : 0;
      s.stats.speed = afloat ? 8 : 0;
    },
    note:() => 'Sobre água ou gelo, recupera 1,5 PV/s, ganha 8 de velocidade e Sing alcança 35% mais longe.',
  });
  add('sneasel','Caçada',{
    start(s) { s.streak = s.left = 0; },
    tick(s,dt) {
      if ((s.left-=dt)<=0) s.streak = 0;
      s.stats.speed = s.streak;
      s.stats.might = .02*s.streak;
    },
    kill(s) { s.streak = Math.min(p.form ? 10 : 6, s.streak+1); s.left = 2.2; },
    note:s => s.streak+' nocautes em sequência. Cada um dá +2% de dano e +1 de velocidade por 2,2 s.',
  });
  add('heracross','Seiva',{
    start(s) { s.n = s.left = 0; },
    collect(s,kind) { if (kind==='berry' && s.left<=0) s.n=14; },
    hit(s,key) { if (key==='dex_hornAttack' && s.left<=0) s.n++; },
    tick(s,dt) {
      s.left -= dt;
      if (s.n>=14) { s.n=0; s.left=8; flash(0); }
      s.stats.might = s.left>0 ? .25 : 0;
      s.stats.speed = s.left>0 ? 6 : 0;
    },
    paint(s,g) { meter(g,s.left>0 ? s.left/8 : s.n/14,'#92db52'); },
    note:s => s.left>0 ? 'Seiva ativa por '+time(s.left) : s.n+'/14 acertos com Horn Attack ou uma fruta ativam 8 s de força e velocidade.',
  });
  add('sableye','Reserva de gemas',{
    start(s) { s.n = s.wait = 0; },
    collect(s,kind) { if (kind==='xp') s.n = Math.min(25,s.n+1); },
    tick(s,dt) {
      if ((s.wait-=dt)>0 || s.n<25) return;
      s.n=0; s.wait=2;
      shards(10,17,16,170);
    },
    note:s => s.n+'/25 doces de XP. Ao completar a reserva, dispara dez fragmentos em círculo.',
  });
  const wisps = s => Math.floor(s.n/12);
  const ghost = (i,n) => {
    const a = clock*2.4+i*TAU/n;
    return {x:p.x+60*Math.cos(a),y:p.y-14+60*Math.sin(a)};
  };
  add('spiritomb','Espíritos',{
    start(s) { s.n=s.next=0; },
    kill(s) { s.n=Math.min(108,s.n+(sky?.id==='fog'||rifts.active ? 2 : 1)); },
    hurt(s) { s.n=Math.max(0,s.n-3); },
    tick(s,dt) {
      const n=wisps(s);
      s.stats.might = .02*n;
      if (!n || (s.next-=dt)>0) return;
      s.next=.5;
      for (let i=0;i<n;i++) {
        const pt=ghost(i,n);
        for(const e of en) if(e.hp>0 && dist(pt,e)<12+e.r) damage(e,power(5),3,false,false,7);
      }
    },
    paint(s,g) {
      const n=wisps(s);
      for (let i=0;i<n;i++) {
        const pt=ghost(i,n);
        stamp(g,'flame',3,pt.x,pt.y,18);
      }
    },
    note:s => s.n+'/108 espíritos. A cada 12, uma chama orbita e o dano aumenta 2%. Um golpe recebido dispersa três.',
  });
  add('croagunk','Bolsas de veneno',{
    note:() => (p.poisonSacs||0)+'/5 consumos de veneno com Poison Jab para liberar uma onda tóxica.',
  });
  add('sinistea','Chá derramado',{
    start(s) { s.gap=0; },
    tick(s,dt) { s.gap-=dt; },
    hurt(s) {
      if (s.gap>0 || p.hp<=0) return;
      s.gap=2;
      const rare = p.form && partners.branch()==='polteageistAntique';
      const amount = attackStats('dex_teatime',p.moves.dex_teatime||1).damage;
      earlyField('dex_teatime',3,null,{x:p.x,y:p.y},26*areaScale(),rare?4.8:3.2,
        e=>damage(e,amount*.65,3,false,false,7),{
          interval:.5, pool:true, motion(z) {
            const elapsed = clock-(z.sipAt??clock);
            z.sipAt=clock;
            if (dist(z,p)<=z.r && p.teaSip!==clock) {
              p.teaSip=clock;
              heal(elapsed*p.max*(rare ? .024 : .012));
            }
          },
          paint(g,z) {
            oval(g,z.x,z.y,z.r,z.r*.8,'#633457bb');
            oval(g,z.x,z.y,z.r*.84,z.r*.65,rare?'#f4c262bf':'#b38056be');
          },
        });
    },
    note:() => 'Ao sofrer dano, derrama chá que cura ao pisar nele. A forma antiga dobra a cura e estende a poça para 4,8 s.',
  });
  add('impidimp','Travessura',{
    start(s) { s.meter=s.next=s.until=0; },
    tick(s) {
      if (clock>=s.next) {
        s.next=clock+.5;
        let n=0;
        for(const e of en) if(e.hp>0 && (e.confusedUntil>clock||e.weaken?.until>clock) && dist(e,p)<=260 && !mazeBlocks(e) && ++n===4) break;
        s.meter+=n;
        if(s.meter>=30) { s.until=clock+8; s.next=s.until+10; s.meter=0; flash(3); }
      }
      s.stats.might = s.until>clock ? [.15,.25,.4][p.form] : 0;
      s.stats.armor = s.until>clock ? [1,1,2][p.form] : 0;
    },
    note:s => s.until>clock ? 'Força e armadura por '+time(s.until-clock) : s.meter+'/30 de energia de inimigos confusos ou enfraquecidos.',
  });
  add('pawmi','Pelo eletrizado',{
    start(s) { s.charge=0; },
    hit(s,key) { if (key==='dex_nuzzle' || /punch/i.test(key)) s.charge=Math.min(1,s.charge+.06); },
    tick(s) {
      s.charge=Math.min(1,s.charge+s.dx/1000);
      s.stats.might=0;
      if (s.charge<1-1e-9) return;
      s.charge=1;
      if (p.form===2&&!s.used) s.stats.might=.15;
      else { s.charge=0; pulse(p,56*areaScale(),8,18,e=>paralyzeFoe(e,1)); }
    },
    hurt(s) {
      if (p.hp>0 || p.form!==2 || s.used || s.charge<.5) return;
      p.hp=p.max*(.25+.5*s.charge); p.inv=2; s.used=true; s.charge=0;
      flash(6); say('Revival Blessing',1);
    },
    paint(s,g) { meter(g,s.charge,'#ffde5d'); },
    note:s => Math.floor(100*s.charge)+'% de carga. Caminhe ou acerte socos. Pawmot pode reviver uma vez com pelo menos 50% de carga.',
  });
  add('rookidee','Placas de aço',{
    start(s) { s.n=1; s.left=7; },
    tick(s,dt) {
      if (s.n<p.form+1 && (s.left-=dt)<=0) { s.n++; s.left=7; }
    },
    guard(s,d) {
      if (!s.n) return d;
      s.n--;
      shards(6,15,10,160);
      return d*.4;
    },
    note:s => s.n+'/'+(p.form+1)+' placas. Cada uma absorve 60% de um golpe e solta seis fragmentos. Recupera uma a cada 7 s.',
  });
  add('elekid','Cabos elétricos',{
    start(s) { s.targets=[]; s.next=s.zap=0; },
    room(s) { s.targets=[]; s.next=0; },
    tick(s,dt) {
      if ((s.next-=dt)<=0) {
        s.next=.6;
        const n=p.form===2?2:1;
        s.targets=s.targets.filter(e=>e.hp>0 && dist(p,e)<=220 && !mazeBlocks(e));
        if(s.targets.length<n) for(const e of nearby(n,p,152)) {
          if(!s.targets.includes(e)) s.targets.push(e);
          if(s.targets.length>=n) break;
        }
      }
      if ((s.zap-=dt)>0) return;
      s.zap=.45;
      for(const e of s.targets) if(e.hp>0 && dist(p,e)<=220) damage(e,power(6),6,false,false,8);
    },
    paint(s,g) {
      for (const e of s.targets) if(e.hp>0 && dist(p,e)<=220 && !mazeBlocks(e)) {
        for(let i=1;i<=24;i++) {
          const x=p.x+(e.x-p.x)*i/24;
          const y=p.y+(e.y-p.y)*i/24-12+Math.sin(i+clock*24)*3;
          rect(g,Math.round(x),Math.round(y),4,4,i%3?'#ffde62':'#fffad7');
        }
      }
    },
    note:() => 'Mantém '+(p.form===2?'dois cabos ligados':'um cabo ligado')+' aos alvos próximos. Aplica choques a cada 0,45 s.',
  });
  add('magby','Calor acumulado',{
    start(s) { s.n=s.wait=0; },
    cast(s) {
      if(s.wait>0) return;
      if(++s.n>=16+p.form*4) {
        s.wait=3; s.n=0;
        pulse(p,70*areaScale(),1,26,e=>inflict(e,1,true));
      }
    },
    tick(s,dt) {
      s.wait-=dt;
      s.stats.might=.012*s.n;
      s.stats.cooldown=s.wait>0 ? .35 : 0;
    },
    note:s => s.wait>0?'Resfriamento por '+time(s.wait):s.n+'/'+(16+4*p.form)+' golpes. Cada carga aumenta o dano até a explosão.',
  });
  add('nincada','Casca vazia',{
    start(s) { s.wait=.5; },
    room(s) { s.shell=null; },
    guard(s,d,e,source) {
      const types=source?.types||e?.types;
      return p.id===292 && types?.length && !types.some(t=>[1,5,7,14,17].includes(t))?d*.15:d;
    },
    tick(s,dt) {
      if(p.id!==291) return;
      const x=p.x-44*Math.cos(p.angle),y=p.y-20-22*Math.sin(p.angle);
      const shell = s.shell ??= {x,y};
      shell.x+=(x-shell.x)*Math.min(1,dt*9);
      shell.y+=(y-shell.y)*Math.min(1,dt*9);
      if ((s.wait-=dt)>0) return;
      s.wait=.9;
      const enemy=nearby(1,shell,128)[0];
      if (enemy) {
        effect('cut',enemy,3,18,.2);
        damage(enemy,power(8),3,false,false,7);
      }
    },
    paint(s,g) { if(s.shell) draw(g,292,s.shell.x,s.shell.y,30,{moving:p.moving, walk:p.walk}); },
    note:() => p.id===292?'Wonder Guard reduz em 85% os golpes com tipo sem vantagem.':'Ninjask leva Shedinja ao lado para atacar a cada 0,9 s.',
  });
})();
