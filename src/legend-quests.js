// A Enseada usa as famílias conquistadas no aparelho. A tempestade e as
// raids usam a semente da partida e o dia que já faz parte do replay.
const legendQuests = (() => {
  const access = { manaphy:'seaegg', zeraora:'stormwin', ogerpon:'maskraid', terapagos:'stellar' };
  const dex = { manaphy:490, zeraora:807, ogerpon:1017, terapagos:1024 };
  const has = key => Object.hasOwn(access,key);
  const count = (a,k) => a?.legendGoals?.[k] || 0;
  const allowed = (key,a) => has(key) && count(a,access[key]) >= (key==='manaphy' ? 2 : 1);
  const current = () => !playback || !!playback.run?.questRevision;
  // Famílias de Água/Gelo dos ovos comum, raro e ultra, as quatro
  // exclusivas da Enseada e os dois visitantes noturnos. Phione vem depois.
  const cove = [363,60,220,361,129,116,349,872,996,963,767,692,459,751,215,131,613,974,712,41,353];
  const missing = a => cove.filter(id=>!a.partners?.[id]);
  const ready = a => count(a,'seaegg') === 1 || !missing(a).length;
  function migrate(a) {
    const g=a.legendGoals ??= {};
    if (!g.questsrev) {
      let water=0, electric=0;
      for (const [id,n] of Object.entries(a.seen || {})) {
        const types=wildProfiles[id]?.[6];
        if (n>0 && types?.includes(2)) water++;
        if (n>0 && types?.includes(8)) electric+=n;
      }
      if (water>=20) g.seaegg=2;
      if (electric>=180) g.stormwin=1;
      if (g.raids>=1) g.maskraid=1;
      if (g.raids>=3) g.stellar=1;
      g.questsrev=1;
    }
    if (!g.seaegg && ready(a)) g.seaegg=1;
    return a;
  }
  function goal(key,a) {
    const status = allowed(key,a) ? ' · 1/1' : ' · 0/1';
    if (key==='manaphy') {
      if (ready(a)) return 'Abra o Ovo de Manaphy nas Incubadoras' + status;
      return 'Enseada · '+(cove.length-missing(a).length)+'/'+cove.length+' famílias nas Incubadoras';
    }
    if (key==='zeraora') return 'Vale do Trovão · 5 s na chuva entre 1:50 e 13:00. Vença a tempestade'+status;
    if (key==='ogerpon') return 'Vença Ogerpon na primeira raid, perto de 8:10 (30%)'+status;
    if (key==='terapagos') return 'Vença a raid de 7★ no sábado ou domingo, perto de 13:10'+status;
    return '';
  }
  function bank(a,r) {
    const g=a.legendGoals ??= {};
    if (!g.seaegg && ready(a)) g.seaegg=1;
    if (r.phioneShiny && allowed('manaphy',a)) a.shiny[490]=1;
    for (const [key,id] of Object.entries(dex)) {
      if (!allowed(key,a)) continue;
      a.seen[id] ||= 1;
      if (a.shiny[id]) a.looks[id] ||= 1;
    }
  }
  function incubator(a) {
    if (allowed('manaphy',a)) return '';
    if (ready(a)) return '<article><div><b>Ovo de Manaphy</b><small>Enseada completa</small></div>' +
      '<button class="cash" onclick="campAction(\'hatchSea\')">Chocar</button></article>';
    const left=missing(a);
    return '<details><summary>Ovo de Manaphy · Enseada · '+(cove.length-left.length)+'/'+cove.length+'</summary>'+
      '<p>Desbloqueie as famílias restantes em ovos e na Clareira secreta.</p><p>'+left.map(id=>partners.name(id)).join(' · ')+'</p></details>';
  }
  function hatch(a) {
    if (playback || allowed('manaphy',a) || !ready(a)) return false;
    a.legendGoals.seaegg=2;
    a.lastHatch=490;
    a.lastDuplicate=0;
    a.hatched++;
    a.seen[490]=1;
    a.shiny[131]=1;
    a.looks[131] ||= 1;
    return true;
  }
  // Depois de completar a coleção, novas visitas permitem procurar
  // Phione de novo pela variante de Manaphy. Não bloqueia famílias inéditas.
  function phione(r) {
    if (!progressAllowed() || !allowed('manaphy',camp.data) || camp.data.shiny[490]) return;
    if (seed(mapSeed,490489)<legendShinyChance) {
      r.phioneShiny=true;
      say('Manaphy shiny!',2);
    }
  }
  const entries={
    807: { name:'Zeraora', type:8, hp:4000, hit:28, speed:64, hue:6,
      moves:['Plasma Fists','Volt Switch','Thunder'], jump:[56,22,6.2], marks:[3,18,28,92], slam:[88,22], ring:[12,16,208] },
    1017: { name:'Ogerpon', type:0, hp:14000, hit:26, speed:42, hue:0,
      moves:['Ivy Cudgel','Horn Leech','Spiky Shield'], jump:[60,24,6], marks:[3,22,38,100], slam:[86,24], ring:[14,18,198] },
    1024: { name:'Terapagos', type:10, hp:16000, hit:30, speed:36, hue:2,
      moves:['Tera Starstorm','Dazzling Gleam','Tera Starstorm'], marks:[6,22,30,156], slam:[94,26], ring:[18,20,180] },
  };
  function profile(id,look) {
    const m=entries[id];
    bossProfiles[id]=[0,m.hp,m.hit,m.speed,0,1,[m.type]];
    legends[id]={gates:[66,33],moves:m.moves,hue:m.hue};
    legendKits[id]=m;
    if (look) preload(look);
    return {id,name:m.name,move:m.moves[0],mass:id===807?30:45,questLook:look};
  }
  function raid(index,day,stars) {
    if (!current()) return {stars};
    if (index===3) {
      const dailyStars=[3,4,5,4,6,7,7][(day+3)%7];
      if (dailyStars===7) return {stars:7,spec:profile(1024,3024),type:10,label:'Terapagos · Raid Estelar 7★'};
      return {stars:dailyStars};
    }
    stars=Math.min(6,stars);
    if (index!==1 || p.pathLegend==='ogerpon' || seed(mapSeed,41017)>=.3) return {stars};
    const tag=p.apex?.tag;
    const type=[1,2,17].includes(tag)?tag:0;
    const look=({0:1017,1:5017,2:3017,17:7017})[type];
    const mask=({0:'Turquesa',1:'Fogo',2:'Água',17:'Pedra'})[type];
    return {stars,type,spec:profile(1017,look),label:'Ogerpon · Máscara de '+mask+' · '+stars+'★'};
  }
  function raidWon(gate) {
    if (gate.kind==='raid' && gate.spec?.id===1017) legendPaths.advance('maskraid');
  }
  function special(e,move,a) {
    const last=e.legend.stage===2;
    if (e.id===807) {
      legendLanes(e,move,a,.95,18);
      afterLegend(e,1.2,()=>legendMarks(e,last?5:3,22,28,150));
      if (last) afterLegend(e,2.4,()=>legendLanes(e,move,a+Math.PI/2,.9,20));
      return last?3.7:2.4;
    }
    if (e.id===1017) {
      legendMarks(e,3,24,38,122);
      afterLegend(e,1.3,()=>legendRing(e,a,last?18:12,19,212,move));
      return 2;
    }
    if (e.id===1024) {
      legendLanes(e,move,a,1,22);
      afterLegend(e,1.3,()=>legendLanes(e,move,a+Math.PI/2,1,22));
      afterLegend(e,2.6,()=>legendRing(e,a,18,20,198,move));
      return 3;
    }
  }
  function thunder(s) {
    const e=s.body;
    for(let i=0;i<2;i++) {
      const j=++s.strikes;
      const dir=TAU*seed(mapSeed^48311,j);
      const d=(18+62*seed(mapSeed^1137,j))*unitScale;
      legendMark(e,{x:p.x+(p.glideX||0)*.57+Math.cos(dir)*d,
        y:p.y+(p.glideY||0)*.57+Math.sin(dir)*d*.8},14*unitScale,.95,12,'Thunder');
    }
  }
  function storm(dt) {
    if (!current() || p.training || p.rush || p.pathLegend==='zeraora' || rifts.active || clock<110) return;
    const s=p.legendStorm ??= {off:seed(mapSeed,44215)>=.45,t:0};
    if (s.off) return;
    if (s.body) {
      if (s.body!==boss || s.body.hp<=0) { s.off=true; s.body=null; return; }
      if (sky?.id!=='rain' || nextWeather-clock<8) setClimate('rain',20);
      if ((s.next-=dt)<=0) { s.next+=1.5; thunder(s); }
      return;
    }
    if (!s.spot) {
      if (clock>780) { s.off=true; return; }
      s.t=biome.id===2 && sky?.id==='rain' && !boss && !transit && !p.roam?.body ? s.t+dt : 0;
      if (s.t<5-1e-7 || nextBoss-clock<=50) return;
      const point=offsetAt(p,p.angle,110*unitScale);
      clearTerrainDrop(point);
      collideLandmark(point);
      s.spot=point;
      s.t=0;
      setClimate('rain',20);
      say('Tempestade de Zeraora!',2);
      return;
    }
    if (boss) { s.off=true; return; }
    const before=s.t;
    s.t+=dt;
    if (Math.floor(before/.8)!==Math.floor(s.t/.8)) {
      burst(s.spot.x,s.spot.y,6,72,20);
      sfx('thunder');
    }
    if (s.t<3.2-1e-7) return;
    const e=spawnChief(profile(807),7,angle(p,s.spot),dist(p,s.spot));
    const scale=1+Math.max(0,(clock-240)/60)*.75;
    e.hp=e.max=Math.round(4000*.85*scale*[.85,1,1.25,1.45][difficulty]);
    Object.assign(e,s.spot,{storm:true,xp:0});
    boss=s.body=e;
    s.next=1.5;
    s.strikes=0;
    shake=8;
  }
  return { has, allowed, goal, migrate, bank, raid, raidWon, special, storm, incubator, hatch, phione };
})();
