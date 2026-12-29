// Mecânicas das famílias de ovos. A rota e a habilidade escolhida permanecem
// independentes destes efeitos durante a partida, no treino e no replay.
const lineTraits = (() => {
  const timers = {
    mankey: 0, pawniard: 0, goomy: 0, tandemaus: 0, castform: 0, darumaka: 0,
    wimpod: 0, tatsugiri: 0, absol: 1.5, gimmighoul: 0, mawile: 0, scatterbug: 0,
    tyrogue: 0, plusle: 0, minun: 3,
  };
  const forecasts = { sun: 20351, rain: 30351, snow: 40351 };
  const themes = {
    slime: ['#745682','#b380c2','#e7badf'],
    slow: ['#628c94','#a2d9df','#d5ffff'],
    poison: ['#814578','#bf78dc','#f1a7ea'],
    paralysis: ['#c8801a','#ffe45f','#ffffba'],
    sleep: ['#417668','#77c684','#c6ffd6'],
  };
  const powders = ['poison', 'paralysis', 'sleep'];
  const status = {
    slow: { status:'slow', chance:1, time:1.2, power:0.35 },
    poison: { status:'poison', chance:1, time:3, power:0.35 },
    paralysis: { status:'paralysis', chance:0.5, time:0.9 },
    sleep: { status:'sleep', chance:0.35, time:1.4 },
  };
  function start() {
    if (playback && !playback.run?.speciesRevision) return;
    const key = p.id === 351 ? 'castform' : partners.refKey();
    if (!Object.hasOwn(timers,key)) return;
    p.lineTrait = {
      key, stats:{}, timer:timers[key], active:false, stacks:0, delay:0, carried:0, still:0,
      x:p.x, y:p.y, rest:0, budget:0, target:null, mouse:null, branch:0, mega:false,
    };
    if (typeof preload !== 'function') return;
    if (key === 'castform') Object.values(forecasts).forEach(id => preload(id));
    if (key === 'darumaka') preload(20555);
    if (key === 'tatsugiri') preload(977);
  }
  const is = key => p?.lineTrait?.key === key;
  const mega = () => !!p.apex?.active && p.apex.active.kind !== 'tera';
  const armor = () => (p.armor || 0) + (p.vest || 0) + passiveStat('armor') + legendBonus('armor');
  const power = n => n * (1 + 0.04 * (p.lv - 1));
  function sprite(id) {
    const s = p.lineTrait;
    if (s.key === 'castform') return forecasts[sky?.id] || id;
    if (s.active && s.key === 'darumaka' && id === 555) return 20555;
    if (s.active && s.key === 'tatsugiri') return 977;
    return id;
  }
  function restore(fighter) {
    p.lineTrait = fighter.lineTrait;
    p.lineTrait.x = p.x;
    p.lineTrait.y = p.y;
    p.lineTrait.target = null;
    p.lineTrait.mouse = null;
  }
  function impact(o, tag, raw, knock, target) {
    if (target.hp <= 0 || mazeBlocks(target)) return;
    damage(target, raw, paintType[tag], false, false, tag);
    knockBack(target, angle(o, target), knock);
  }
  function drawPulse(g,z) {
    const t = clamp((clock - z.born) / (z.until - z.born),0,1);
    const n = z.glyph === 'dex_fang' || z.glyph === 'auraPalm' ? 1 : 16;
    const r = n === 1 ? 0 : z.r * (z.motion ? 1 : 0.25 + 0.75 * t);
    const size = n === 1 ? z.r * (1.8 - 0.7*t) : 16 + 8*(1-t);
    for (let i=0;i<n;i++) {
      const a = i*TAU/n + t*0.3;
      const x = Math.round(z.x+Math.cos(a)*r);
      const y = Math.round(z.y-9+Math.sin(a)*r*0.78);
      stamp(g,z.glyph,z.k,x,y,size,n === 1 ? 0 : a);
      if (n > 1 && i%2 === 0) rect(g,x-3,y-3,5,5,'#fffadda0');
    }
  }
  function pulse(o,tag,r,n,knock,glyph,spread=0,effect=null) {
    const size = r*unitScale*areaScale();
    const raw = power(n);
    return earlyField('linePulse',paintType[tag],null,o,size,spread+0.24,(e,z) => {
      if (mazeBlocks(e)) return;
      impact(z,tag,raw,knock,e);
      if (e.hp > 0 && effect) effect(e);
    }, {
      lineTrait:true, glyph, endHit:clock+(spread||0.08), paint:drawPulse,
      motion:spread ? (z,t) => { z.r = 6*unitScale + (size-6*unitScale)*Math.min(1,t/spread); } : null,
    });
  }
  function ko(e) {
    const s = p.lineTrait;
    if (s.key === 'pawniard' && e.big && !e.alpha && s.stacks < 6) {
      s.stacks++;
      s.stats.might = 0.07*s.stacks;
      s.stats.area = 0.02*s.stacks;
      burst(p.x,p.y,4,36,14);
    } else if (s.key === 'tatsugiri' && !s.rest && !s.active) {
      s.stacks = Math.min(36,s.stacks+1);
    } else if (s.key === 'plusle' && ++s.stacks >= 24) {
      s.stacks = 0;
      s.timer = 4;
      s.stats = { speed:10, cooldown:-0.08 };
      pulse(p,8,64,14,70,'star',0.24,foe => {
        if (runRandom() < 0.6) paralyzeFoe(foe,0.8);
      });
      sfx('discharge',150);
    } else if (s.key === 'absol' && s.target === e) {
      s.target = null;
      s.timer = Math.min(s.timer,1);
      pulse(e,14,48,26,90,'crescent');
      shake = Math.max(shake,3);
    }
  }
  function anger(s,n) {
    s.stacks = clamp(n,0,6+3*p.form);
    s.stats.might = 0.035*s.stacks;
    s.stats.speed = 0.5*s.stacks;
  }
  function hurt(amount, attacker) {
    if (p.hp <= 0 || amount <= 0) return;
    const s = p.lineTrait;
    if (s.key === 'mankey') {
      anger(s,s.stacks+1);
      s.timer = 4.7;
    } else if (s.key === 'wimpod' && s.timer <= 0 && p.hp < p.max/2 && p.hp+amount >= p.max/2) {
      const enemy = nearby(1,p,200*unitScale)[0];
      const away = enemy ? angle(enemy,p) : p.angle+Math.PI;
      s.timer = 32;
      p.inv = Math.max(p.inv,0.55);
      moveLunge(away,118*unitScale,{ time:0.2, inv:0.55 });
      burst(p.x,p.y,2,26,9);
    } else if (s.key === 'tyrogue' && p.id === 107 && !s.timer) {
      const e = attacker?.hp > 0 ? attacker : nearby(1,p,60*unitScale)[0];
      if (!e || mazeBlocks(e)) return;
      s.timer = 2.5;
      pulse(e,11,18,14,130,'auraPalm');
    }
  }
  function cloud(g,z) {
    const t = clock-z.born, tones = themes[z.powder];
    if (z.powder === 'slime') {
      const r = Math.round(z.r*(0.87+0.05*Math.sin(t*7)));
      for (let j=-3;j<=3;j++) {
        const w = Math.round(r*(1-0.06*j*j));
        rect(g,z.x-w,z.y+j*3,2*w,4,tones[j===3?0:1]+'c9');
      }
    }
    for (let i=0;i<9;i++) {
      const a = i*2.4 + t*0.9;
      const x = Math.round(z.x+Math.cos(a)*z.r*(0.4+0.27*(i%3)));
      const y = Math.round(z.y+Math.sin(a)*z.r*0.42-((i*9+t*18)%18));
      rect(g,x-2,y-2,6,6,tones[0]);
      rect(g,x-1,y-2,4,4,tones[2]);
    }
  }
  function trail(s,dt) {
    const walked = Math.hypot(p.x-s.x,p.y-s.y);
    s.x = p.x; s.y = p.y;
    const slime = s.key === 'goomy';
    if (slime) {
      const cap = p.max*0.008;
      s.budget = Math.min(cap,s.budget+dt*cap);
    } else {
      s.still = walked ? 0 : s.still+dt;
      const hard = p.form === 1 && s.still >= 0.5;
      if (hard !== s.active) {
        s.active = hard;
        s.stats = hard ? { armor:2, guard:0.85 } : {};
        if (hard) burst(p.x,p.y,0,20,5);
      }
    }
    if (!walked || walked > 120*unitScale || transit) return;
    s.carried += walked;
    if (s.carried < (slime ? 16 : [36,42,30][p.form])*unitScale) return;
    s.carried = 0;
    const powder = slime ? 'slime' : p.form < 2 ? 'slow' : powders[s.stacks%3];
    s.stacks++;
    const tag = slime ? 3 : 16;
    const size = (slime ? 11 : [14,16,22][p.form]*areaScale())*unitScale;
    const raw = power(slime ? 1.75 : [2,3,5][p.form]);
    earlyField('lineTrail',paintType[tag],null,p,size,slime ? 3.4 : [2.2,2.6,3.2][p.form],(e,z) => {
      if (mazeBlocks(e)) return;
      impact(z,tag,raw,0,e);
      if (!slime) return attackStatus(e,status[powder],raw);
      slowFoe(e,0.9,0.35);
      const health = Math.min(s.budget,0.6);
      s.budget -= health;
      if (health) heal(health);
    }, { powder, lineTrait:true, paint:cloud, interval:slime ? 0.5 : 0.45 });
  }
  function zen(s) {
    const active = p.hp < p.max*(s.active ? 0.66 : 0.5);
    if (active !== s.active) {
      s.active = active;
      s.timer = 0;
      s.stats = active ? { speed:-18, armor:4 } : {};
      burst(p.x,p.y,active ? 3 : 1,31,10);
    }
    if (!active || s.timer) return;
    const target = nearby(1,p,210*unitScale)[0];
    if (!target) { s.timer = 0.1; return; }
    s.timer = 2.4;
    const dir = angle(p,target);
    shoot(p,dir,paintType[13],power(24),74*unitScale,9*unitScale,2);
    const shot = shots.at(-1);
    shot.len = 3.4;
    shot.element = 13;
    shot.impact = e => impact(p,13,shot.d,30,e);
    shot.drawMachine = (g,b) => {
      stamp(g,'ring',3,b.x,b.y-13,43,b.age*4);
      stamp(g,'orb',3,b.x,b.y-13,28);
      rect(g,b.x-4,b.y-18,5,5,'#fff0fb');
    };
  }
  function command(s,dt) {
    if (mega() && !s.mega && !s.active && !s.rest) s.stacks = 36;
    s.mega = mega();
    if (!s.active) {
      s.rest = Math.max(0,s.rest-dt);
      if (s.stacks < 36 || s.rest) return;
      s.active = true;
      s.stats.guard = 0.75;
      s.delay = 0;
      s.timer = 6;
      s.stacks = 0;
      burst(p.x,p.y,2,64,23);
    } else if (!s.timer) {
      s.active = false;
      s.stats = {};
      s.rest = 18;
      burst(p.x,p.y,2,37,12);
      return;
    }
    s.delay -= dt;
    if (s.delay <= 0) {
      s.delay += 0.85;
      pulse(p,3,74,30,170,'drop');
      shake = Math.max(shake,3);
    }
  }
  function omen(s) {
    if (s.target && (s.target.hp <= 0 || !en.includes(s.target))) s.target = null;
    if (s.timer) return;
    s.timer = 4.5;
    let best = 0;
    for (const e of en) {
      if (e.hp <= 0 || !inFieldView(e) || dist(p,e)>220*unitScale || mazeBlocks(e)) continue;
      const weight = e.hp*(e.big?4:e.elite?2:1);
      if (weight > best) { best = weight; s.target = e; }
    }
    if (!best) return;
    setModifier(s.target,{ status:'mark', time:7, power:0.35 });
    burst(s.target.x,s.target.y-15,3,26,10);
  }
  function jaw(s) {
    const x = Math.cos(p.angle), y = Math.sin(p.angle);
    const target = nearby(Infinity,p,38*unitScale)
      .find(e => mega() || (e.x-p.x)*x+(e.y-p.y)*y < 0);
    s.timer = target ? 1.15*paceOf() : 0.1;
    if (target) pulse(target,15,12,16,20,'dex_fang',0,e => {
      if (runRandom() < 0.5) slowFoe(e,0.8,0.4);
    });
  }
  function fighter(s) {
    s.base ??= { power:attackPower(), defense:armor() };
    if (!p.form || s.branch === p.id) return;
    s.branch = p.id;
    s.stats = p.id === 106 ? { area:0.12, speed:4 } : p.id === 237 ? { speed:2 } : {};
  }
  function affinity(id,row,tags) {
    if (p.id === 107 && (tags?.includes('punch') || id === 'mach' || id === 'focus')) return 0.2;
    return p.id === 237 && (row.damage[0] ?? row.damage) <= 10 ? 0.25 : 0;
  }
  function tick(dt) {
    const s = p.lineTrait;
    s.timer = s.timer < dt+1e-8 ? 0 : s.timer-dt;
    switch (s.key) {
      case 'mankey':
        if (s.stacks && !s.timer) { anger(s,s.stacks-1); s.timer = 1.2; }
        break;
      case 'goomy':
      case 'scatterbug': trail(s,dt); break;
      case 'darumaka': zen(s); break;
      case 'tatsugiri': command(s,dt); break;
      case 'absol': omen(s); break;
      case 'mawile': if (!s.timer) jaw(s); break;
      case 'tyrogue': fighter(s); break;
      case 'plusle': if (!s.timer && s.stats.speed) s.stats = {}; break;
      case 'minun':
        if (s.timer) break;
        s.timer = 6;
        heal(p.max*0.04);
        pulse(p,8,70,6,20,'ring',0.3,e => {
          setModifier(e,{ status:'weaken', time:3, power:0.3 });
          slowFoe(e,2,0.35);
        });
        break;
    }
  }
  // O alvo de caminhada muda, mas colisões e navegação ainda são as do mapa.
  function lure(e,dt) {
    if (e.big || e.alpha || e.dash || !p.moveFields?.length) return;
    let mouse, best = 144;
    for (const z of p.moveFields) {
      if (!z.mouse || z.dead || z.until <= clock) continue;
      const d = dist(e,z);
      if (d < best) { best = d; mouse = z; }
    }
    if (mouse && best < e.r+16) mouse.until -= dt*0.25;
    return mouse;
  }
  function paint(g) {
    const s = p.lineTrait;
    if (s.key === 'tatsugiri' && s.active) {
      draw(g,978,p.x,p.y-fieldBody(977)[1]*unitScale+10,29,null,clock);
    }
    if (s.key !== 'plusle' && s.key !== 'tatsugiri' && s.key !== 'mankey') return;
    const cap = s.key === 'plusle' ? 24 : s.key === 'mankey' ? 6+p.form*3 : 36;
    const n = s.key === 'plusle' && s.timer ? s.timer/4 : s.active ? s.timer/6 : s.stacks/cap;
    for (let i=0;i<6;i++) {
      const x=p.x-15+6*i, y=p.y+18;
      rect(g,x-1,y-1,5,5,'#1b213d');
      rect(g,x,y,3,3,i>=6*n?'#59667c':s.key === 'tatsugiri'?'#92eeff':s.key === 'mankey'?'#ff7960':'#fff188');
    }
  }
  function fighterInfo(s) {
    if (p.id === 106) return '+12% de área e +4 de velocidade.';
    if (p.id === 107) return '+20% em socos e um contra-ataque a cada 2,5 s.';
    if (p.id === 237) return '+25% em golpes de até 10 de dano base e +2 de velocidade.';
    const a = s.base ? Math.round(100*(attackPower()-s.base.power)) : 0;
    const d = s.base ? Math.round(10*(armor()-s.base.defense)) : 0;
    const route = Math.abs(a-d)<=5 ? 'Hitmontop' : a>d ? 'Hitmonlee' : 'Hitmonchan';
    return 'Ataque '+a+' · Defesa '+d+' · afinidade com '+route+'.';
  }
  function summary() {
    const s = p.lineTrait;
    if (!s) return '';
    const t = Math.ceil(s.timer)+' s';
    const [title,note] = ({
      mankey:['Fúria',s.stacks+'/'+(6+3*p.form)+' acúmulos. Cada golpe sofrido aumenta o dano e a velocidade.'],
      pawniard:['Soberania',s.stacks+'/6 chefes. Cada vitória concede +7% de dano e +2% de área.'],
      goomy:['Gosma','O rastro desacelera inimigos e recupera até 0,8% dos PV por segundo.'],
      tandemaus:['Família','Até cinco ratinhos desviam a atenção dos selvagens.'],
      castform:['Previsão','A aparência e o ataque mudam com o clima.'],
      darumaka:['Modo Zen',s.active?'Mais defesa e orbes psíquicos até recuperar 66% dos PV.':'Ativa com menos de 50% de PV.'],
      wimpod:['Fuga',s.timer?'Recarga de '+t:'Recua ao cair abaixo de 50% de PV.'],
      tatsugiri:['Comandante',s.active?'Dondozo · '+t+' · −25% de dano recebido.':s.rest?'Recarrega em '+Math.ceil(s.rest)+' s.':s.stacks+'/36 para chamar Dondozo.'],
      absol:['Presságio','Marca o alvo mais forte, que explode ao cair.'],
      gimmighoul:['Tesouro',Math.min(p.expedition?.coins || 0,3000)+' moedas. Make It Rain causa mais dano conforme a coleta.'],
      mawile:['Mandíbula','Morde por trás. A Mega também alcança a frente.'],
      scatterbug:['Escamas','Espalha pó ao andar. Spewpa se protege ao parar. Vivillon alterna três efeitos.'],
      tyrogue:['Estilo de luta',s.key === 'tyrogue' ? fighterInfo(s) : ''],
      plusle:['Carga positiva',s.timer?'Velocidade e recarga melhoradas por '+t:s.stacks+'/24 para a descarga.'],
      minun:['Carga negativa','A cada 6 s, recupera 4% dos PV e enfraquece os inimigos próximos.'],
    })[s.key];
    return '<div class="perk-summary"><span><b>'+title+'</b> '+note+'</span></div>';
  }
  return { start, tick, is, ko, hurt, paint, summary, sprite, restore, affinity, mega, lure };
})();
