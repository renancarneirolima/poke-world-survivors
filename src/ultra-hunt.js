// Uma fenda própria. A ordem também representa as recompensas dos saves antigos.
const ultraHunt = (() => {
  const roster = [
    [793,'Nihilego',2000,44,26,[17,4],3,'Power Gem','Head Smash','201845 333b74 51569c 99d9fb fefbff'],
    [794,'Buzzwole',2200,50,30,[16,11],1,'Power-Up Punch','Superpower','2a1021 6d1e35 9e2938 ff5c46 ffd992'],
    [795,'Pheromosa',1700,76,26,[16,11],5,'Lunge','High Jump Kick','21173c 493d68 866ba0 debce3 fffacc'],
    [796,'Xurkitree',1900,44,26,[8],6,'Discharge','Zap Cannon','181732 52405a 896b4b ecb644 fff9a2'],
    [797,'Celesteela',2300,48,28,[15,5],0,'Heavy Slam','Autotomize','152b38 23505a 37766b a2d496 effdc7'],
    [798,'Kartana',1700,70,30,[0,15],0,'Sacred Sword','Leaf Blade','162337 324b45 62704a e9b752 fffae6'],
    [799,'Guzzlord',2600,36,30,[14,3],3,'Stockpile','Hyper Beam','17112e 422151 773574 ee8c54 ffe37e'],
    [805,'Stakataka',2400,30,28,[17,15],4,'Rock Slide','Trick Room','1a192d 413450 634a68 b0959d f8cb89'],
    [806,'Blacephalon',1800,56,28,[1,7],1,'Mind Blown','Mind Blown','2d1135 702c60 a84080 ff73a2 aaf4ff'],
    [804,'Naganadel',2000,64,28,[4,3],3,'Dragon Pulse','Toxic','251337 462263 764092 d984f4 abf2fe'],
  ].map(([id,name,hp,speed,hit,types,hue,move,last,palette]) => {
    bossProfiles[id] = [0,hp,hit,speed,0,1,types];
    legends[id] = {gates:[50], hue, moves:[move,last]};
    legendKits[id] = {
      ring:[speed > 60 ? 8 : 12,hit-8,122+speed],
      marks:[speed > 60 ? 3 : 4,hit-5,30,114],
      slam:[hp >= 2200 ? 98 : 78, hit-3],
      ringWait:3.5, marksWait:3.8, jump:speed > 55 ? [52,hit-5,7] : null,
    };
    return { id, name, key:name.toLowerCase(), move, mass:40, ultra:true,
      domainCapture:true, colors:palette.split(' ').map(hex=>'#'+hex) };
  });
  const byKey = new Map(roster.map(spec => [spec.key,spec]));
  const has = key => key === 'poipole' || byKey.has(key);
  const caught = (a,id) => !!(a?.seen?.[id] || a?.shiny?.[id]);
  const count = a => roster.filter(s => caught(a,s.id)).length;
  function allowed(key,a) {
    return key === 'poipole' ? count(a) === roster.length : byKey.has(key) && caught(a,byKey.get(key).id);
  }
  function goal(key,a) {
    if (key === 'poipole') return 'Ultra Beasts · ' + count(a) + '/' + roster.length;
    return has(key) ? 'Fenda Ultra · ' + Number(allowed(key,a)) + '/1' : '';
  }
  function complete(a) {
    if (count(a) < roster.length) return;
    a.seen[803] ||= 1;
    if (roster.filter(s => a.shiny[s.id]).length >= 3) {
      a.shiny[803] = 1;
      a.looks[803] ||= 1;
    }
  }
  function migrate(a) {
    const g = a.legendGoals ??= {};
    if (!g.ultraversion) {
      const n = Number.isSafeInteger(g.rifts) ? Math.min(g.rifts,roster.length) : 0;
      for (let i=0; i<n; i++) a.seen[roster[i].id] ||= 1;
      g.ultraversion = 1;
    }
    complete(a);
    return a;
  }
  // Semana de Brasília a partir de segunda-feira, 05/01/1970. O replay
  // guarda a escolha final, sem consultar de novo o calendário do aparelho.
  function plan(a) {
    const week = Math.floor(((Date.now()-10800000)/86400000-4)/7);
    const pick = roster[((week%roster.length)+roster.length)%roster.length];
    const pool = roster.filter(s => s.id !== p.id && s.key !== partners.refKey());
    if (pool.includes(pick)) pool.push(pick,pick,pick);
    return pool[Math.floor(seed(mapSeed,58058)*pool.length)].id;
  }
  function gate(id) {
    const spec = roster.find(s => s.id === id);
    return spec ? { spec, eventLabel:'Fenda Ultra' } : null;
  }
  function win(g) {
    if (!g?.spec?.ultra || g.claimed || !p?.expedition || !progressAllowed()) return;
    const {key,id} = g.spec;
    g.claimed = true;
    legendPaths.advance('ultra'+key);
    if (legendShiny(id,endless?.defeats)) legendPaths.advance(key+'shiny');
  }
  function bank(a,r) {
    a.legendGoals.ultraversion = 1;
    for (const {id,key} of roster) {
      if (!(r.legendGoals?.['ultra'+key] > 0)) continue;
      a.seen[id] ||= 1;
      if (r.legendGoals[key+'shiny']) {
        a.shiny[id] = 1;
        a.looks[id] ||= 1;
      }
    }
    complete(a);
  }

  // As sequências pertencem à fase atual. A transição limpa os saltos,
  // investidas, áreas de dano e ações pendentes junto com os outros chefes.
  function special(e,move,a) {
    const last = e.legend.stage === 1;
    const ring = (n,power,speed) => legendRing(e,angle(e,p),n,power,speed,move);
    function rushes(n,gap,life) {
      for (let i=0; i<n; i++) afterLegend(e,i*gap,() => {
        e.dash = { a:angle(e,p), delay:gap-life-.08, life };
      });
      return n*gap;
    }
    function hops(n,radius,power,blink) {
      for (let i=0; i<n; i++) afterLegend(e,i*1.25,() => {
        e.brace = legendMark(e,p,radius,.93,power,move);
        e.leap = {x:e.x,y:e.y,teleport:blink};
      });
      return n*1.25;
    }
    switch (e.id) {
      case 793:
        if (last) {
          const t = rushes(3,1,.42);
          afterLegend(e,t,() => ring(16,20,158));
          return t+.3;
        }
        legendLanes(e,move,a,1.25,24);
        legendLanes(e,move,a+Math.PI/2,1.85,24);
        return 2.3;
      case 794:
        if (!last) return hops(3,62,24,false);
        legendBlast(e,move,32,1.75,'far');
        afterLegend(e,2,() => rushes(2,1,.42));
        return 4;
      case 795:
        if (!last) return rushes(4,.84,.43);
        afterLegend(e,3.7,() => ring(12,20,192));
        return hops(3,54,26,true);
      case 796:
        if (last) {
          legendBlast(e,move,34,2.1);
          return 2.4;
        }
        for (let i=0; i<3; i++) legendLanes(e,move,a+Math.PI*i/3,1.1+i*.84,21);
        return 3.3;
      case 797:
        if (last) return rushes(3,1.2,.62);
        afterLegend(e,2.45,() => ring(16,20,140));
        return hops(2,90,27,false);
      case 798:
        if (last) {
          closingShots(e,move,18,22,1.1);
          afterLegend(e,1.3,() => legendLanes(e,move,angle(e,p),1,24));
          return 2.8;
        }
        for (const tilt of [-.8,0,.8]) {
          const dir = a + tilt;
          legendBeam(e,{x:p.x-440*Math.cos(dir),y:p.y-440*Math.sin(dir)},dir,move,26,1.25,.36,24,880);
        }
        return 1.7;
      case 799:
        if (last) {
          legendBeam(e,e,a,move,34,1.3,2.4,58,730,1.6);
          return 3.8;
        }
        for (let i=1; i<=14; i++) afterLegend(e,.09*i,() => {
          if (p.hidden || p.inv > 0 || dist(e,p)<55) return;
          const dir = angle(p,e);
          p.x += 8*Math.cos(dir);
          p.y += 8*Math.sin(dir);
          rifts.bound(p);
        });
        legendMark(e,e,132,1.7,28,move);
        afterLegend(e,1.8,() => ring(18,21,155));
        return 2;
      case 805:
        if (last) {
          e.legend.freezeShots = clock+2.6;
          closingShots(e,move,20,22,1.25);
          afterLegend(e,1.3,() => closingShots(e,move,16,22,1.2));
          return 2.8;
        }
        for (let i=0; i<5; i++) afterLegend(e,i*.42,() => legendMark(e,p,42,.9,23,move));
        afterLegend(e,2,() => ring(14,20,142));
        return 2.7;
      case 806:
        for (let i=0; i<(last ? 6 : 3); i++)
          afterLegend(e,i*.4,() => legendMark(e,p,48,.95,25,move));
        legendBlast(e,move,33,last ? 3 : 2.2,'far');
        return last ? 3.4 : 2.6;
      case 804:
        if (last) {
          for (let i=0; i<4; i++) afterLegend(e,i*.55,() => {
            legendZone(e,'trail',move,16,.65,3,{x:p.x,y:p.y,radius:43});
            legendFan(e,move,5,18,182,1.7,.7);
          });
          return 2.6;
        }
        legendFan(e,move,7,21,186,1.6,.8);
        afterLegend(e,1,() => legendBeam(e,e,angle(e,p),move,26,.9,.7,40,730));
        return 2.7;
    }
  }
  return {has, allowed, goal, plan, gate, win, bank, migrate, special};
})();
