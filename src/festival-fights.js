// Portais da campanha solo. Não alteram a ordem das ondas nem o sorteio das fendas comuns.
const festivalFights = (() => {
  const fights = [
    {
      id:491, name:'Darkrai', place:'Noite das Bruxas', wins:2,
      stats:[3400,30,58,0,40,[14]], colors:'150f30 321942 623170 b775cf ffd6ee',
      hue:3, moves:['Dark Pulse','Hypnosis','Dark Void'],
      kit:{ring:[10,18,144],ringWait:3.2,marks:[4,20,26,115],marksWait:3.8,jump:[46,21,7]},
    },
    {
      id:646, name:'Kyurem', place:'Catedral de Gelo', wins:2,
      stats:[3600,30,52,0,44,[3,9]], colors:'0f1b3c 214768 367abe 7fd7ff e3fcff',
      hue:2, moves:['Glaciate','Ice Burn','Freeze Shock'],
      kit:{ring:[10,19,136],ringWait:4,marks:[4,21,28,124],marksWait:3.6,slam:[94,22]},
    },
    {
      id:488, name:'Cresselia', place:'Festival das Lanternas', wins:1, gift:true,
      stats:[3100,22,54,0,36,[13]], colors:'261632 71355d a75b80 f5aa87 fffbb5',
      hue:3, moves:['Psybeam','Moonblast','Lunar Blessing'],
      kit:{ring:[8,14,112],ringWait:3.8,marks:[2,16,22,86],marksWait:4.2,jump:[43,16,7]},
    },
    {
      id:486, name:'Regigigas', place:'Templo dos Regis', wins:1,
      stats:[13000,34,44,300,60,[10]], colors:'1f2528 403b35 786743 d8ac64 ffffce',
      hue:4, moves:['Stomp','Giga Impact','Crush Grip'],
      kit:{marks:[4,23,34,126],marksWait:4.4,slam:[108,24],jump:[60,24,8.2]},
    },
    {
      id:894, name:'Regieleki', place:'Ruínas do Trovão', wins:1,
      stats:[10000,30,74,300,50,[8]], colors:'211539 392775 5166ac ffb52f fffac4',
      hue:6, moves:['Thunderbolt','Electro Drift','Thunder Cage'],
      kit:{ring:[9,18,156],ringWait:3.4,marks:[4,18,28,120],marksWait:4.6,slam:[92,22]},
    },
    {
      id:895, name:'Regidrago', place:'Ruínas do Dragão', wins:1,
      stats:[14500,36,36,300,60,[3]], colors:'1b1029 371c41 842d4d f25562 ffc7ac',
      hue:1, moves:['Dragon Pulse',"Dragon's Maw",'Dragon Energy'],
      kit:{ring:[12,22,128],ringWait:4.2,marks:[5,24,32,140],marksWait:5.2,slam:[90,25]},
    },
  ];
  const byId = new Map(), byKey = new Map();
  for (const f of fights) {
    const {id,name,hue,moves,kit} = f;
    const [hp,damage,speed,xp,mass,types] = f.stats;
    const key = name.toLowerCase();
    byId.set(id,f);
    byKey.set(key,f);
    f.key = key;
    f.spec = {id,name,mass,move:moves[0],festival:true,gift:!!f.gift,
      colors:f.colors.split(' ').map(code=>'#'+code)};
    bossProfiles[id] = [0,hp,damage,speed,xp,1,types];
    legends[id] = {gates:[66,33],hue,moves};
    legendKits[id] = kit;
  }
  const has = key => byKey.has(key);
  const needed = id => byId.get(+id)?.wins || 0;
  const wins = (a,id) => a?.seen?.[id] || 0;
  const trio = a => [377,378,379].filter(id=>wins(a,id)>=3 || a?.shiny?.[id]).length;
  const allowed = (key,a) => {
    const f = byKey.get(key);
    return !!f && wins(a,f.id)>=f.wins;
  };
  function ready(f,a) {
    if (f.id===486) return trio(a)===3;
    if (f.id===894 || f.id===895) return allowed('regigigas',a);
    return true;
  }
  function plan(a) {
    const eligible = fights.filter(f => f.id!==p?.id && f.key!==p?.pathLegend && ready(f,a));
    const fresh = eligible.filter(f => !allowed(f.key,a));
    const colors = eligible.filter(f => !a?.shiny?.[f.id]);
    const pool = fresh.length ? fresh : colors.length ? colors : eligible;
    return pool[Math.floor(seed(mapSeed,58480)*pool.length)]?.id;
  }
  function gate(id) {
    const f = byId.get(id);
    return f ? {spec:f.spec,eventLabel:f.place+' · '+f.name} : null;
  }
  function goal(key,a) {
    const f = byKey.get(key);
    if (!f) return '';
    if (!ready(f,a) && !allowed(key,a)) return f.id===486 ?
      'Capture o trio · '+trio(a)+'/3' : 'Capture Regigigas · 0/1';
    return (f.gift?'Participe do festival':f.place)+' · '+Math.min(f.wins,wins(a,f.id))+'/'+f.wins;
  }

  // Converte apenas o que a versão anterior já tinha liberado. Nunca refaz a conversão.
  function migrate(a) {
    const progress = a.legendGoals ??= {};
    if (progress.festivalrev) return a;
    a.seen ??= {};
    const count = tag => Object.keys(a.seen).reduce((n,id)=>
      n+(wildProfiles[id]?.[6]?.includes(tag)?wins(a,id):0),0);
    const grant = id => { a.seen[id] = Math.max(wins(a,id),needed(id)); };
    if (count(7)>=120) grant(491);
    if (count(9)>=140) grant(646);
    if (progress.quests>=5) grant(488);
    if (trio(a)===3) grant(486);
    if (progress.giant>=2) grant(894);
    if (progress.giant>=4) grant(895);
    progress.festivalrev = 1;
    return a;
  }

  function special(e,move,a) {
    const last = e.legend.stage===2;
    const center = {x:p.x,y:p.y};
    const ray = (at,dir,hit,delay,width,sweep=0) =>
      legendBeam(e,at,dir,move,hit,delay,sweep ? 1.15 : .42,width,710,sweep);
    switch(e.id) {
      case 491: {
        // Os vultos guardam a posição de mira. Sair pelo vão evita a convergência.
        closingShots(e,move,last?16:10,last?21:17,last?1.5:2);
        if (last) {
          for (const side of [-1,1]) {
            const shadow=offsetAt(center,a+side*Math.PI/2,160);
            legendMark(e,shadow,31,.8,19,move);
            ray(shadow,angle(shadow,center),22,1.8,25);
          }
        } else legendFan(e,move,5,17,165,1.4,.85);
        return last?2.6:1.8;
      }
      case 646: {
        // Estilhaços de gelo com pontos de impacto conhecidos antes da detonação.
        const n=last?6:4;
        for(let j=0;j<n;j++) {
          const at=offsetAt(center,a+TAU*j/n,last?120:96);
          legendMark(e,at,33,.85+.09*j,20,move).frost=true;
        }
        if(last) legendLanes(e,move,a+Math.PI/2,1.7,24);
        else ray(e,a,23,1.15,32,1.1);
        return 2.5;
      }
      case 488: {
        // Duas luas em arcos espelhados. A bênção final protege a margem interna.
        if(last) legendBlast(e,move,18,2.25,'near');
        else for(const side of [-1,1]) ray(e,a+side*.62,15,.9,22,-side*.96);
        afterLegend(e, last?2.35:1.6,()=>legendRing(e,a+.23,8,14,115,move));
        return last?2.7:2.1;
      }
      case 486: {
        if(last) {
          for(let j=0;j<8;j++) {
            const dir=a+j*TAU/8;
            if(j===0 || j===4) continue;
            legendMark(e,offsetAt(center,dir,128),40,1,24,move);
            legendMark(e,offsetAt(center,dir,61),31,1.65,26,move);
          }
          legendMark(e,center,51,2.15,32,move);
        } else {
          for(let j=0;j<5;j++) legendMark(e,offsetAt(e,a,60*j),56,.95+.16*j,26,move);
          afterLegend(e,1.6,()=>legendRing(e,a,10,19,152,move));
        }
        return last?2.55:1.9;
      }
      case 894: {
        if(last) {
          // As grades cruzam em tempos distintos, deixando vãos de uma largura de esquiva.
          legendLanes(e,move,a,1,20);
          legendLanes(e,move,a+Math.PI/2,1.8,20);
          afterLegend(e,2.25,()=>legendFan(e,move,5,18,188,1.18,.68));
          return 3;
        }
        for(let j=0;j<3;j++) afterLegend(e,.54*j,()=>ray(e,angle(e,p),21,.78,29));
        return 2.4;
      }
      case 895: {
        if(last) {
          ray(e,a,32,1.3,56);
          afterLegend(e,1.55,()=>legendFan(e,move,9,22,178,1.9,.7));
        } else {
          // As duas mandíbulas se encontram na mira inicial.
          for(const side of [-1,1]) ray(e,a+side*.42,26,1.05,37,-side*.84);
        }
        return 2.5;
      }
      default:return 0;
    }
  }
  return {plan,gate,has,allowed,goal,migrate,special,needed};
})();
