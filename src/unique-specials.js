// Especiais de tipos adicionais. As cargas e impactos pertencem ao parceiro,
// independentemente dos seis golpes automáticos escolhidos.
const uniqueSpecials = (() => {
  // Tipo, nomes antes/depois da última forma, padrão, recarga, preparo,
  // potência, quantidade, escala final, nome curto e descrição da pausa.
  const book = new Map([
    [3,'Dragon Pulse','Draco Meteor','rain',11,0.45,30,52,10,16,1.30,'METEORO','Meteoros caem sobre a horda e podem queimar.'],
    [4,'Toxic Spikes','Malignant Chain','trail',11,0.20,30,50,18,26,1.25,'VENENO','Acelera e planta espinhos venenosos por onde passa.'],
    [5,'Air Cutter','Aeroblast','fan',9,0.30,30,50,5,7,1.30,'VENTO','Espalha lâminas de ar na direção do movimento.'],
    [7,'Shadow Ball','Astral Barrage','ring',9,0.30,30,50,10,16,1.25,'SOMBRAS','Dispara esferas sombrias em todas as direções. Pode paralisar.'],
    [8,'Thunderbolt','Bolt Strike','bolt',9,0.35,34,58,5,8,1.25,'RAIOS','Atinge vários alvos em sequência com raios paralisantes.'],
    [9,'Icicle Crash','Blizzard','rain',10,0.40,26,42,11,18,1.25,'NEVE','Uma tempestade de gelo reduz a velocidade dos alvos.'],
    [10,'Hyper Voice','Boomburst','nova',9,0.25,28,48,1,2,1.30,'SOM','Uma onda sonora que acompanha o parceiro e afasta inimigos.'],
    [11,'Vacuum Wave','Aura Sphere','ring',9,0.30,32,54,10,16,1.25,'AURA','Esferas de aura irradiam ao redor do parceiro.'],
    [12,'Bulldoze','Precipice Blades','fan',10,0.35,32,54,5,7,1.30,'TERRA','Abre fendas em leque, fazendo a horda perder velocidade.'],
    [13,'Psychic','Expanding Force','nova',9,0.30,30,50,1,2,1.35,'MENTE','Expande uma onda psíquica capaz de desacelerar.'],
    [14,'Dark Pulse','Night Daze','nova',9,0.30,28,48,1,2,1.30,'NOITE','Emite pulsos que podem adormecer os alvos.'],
    [15,'Magnet Bomb','Doom Desire','bolt',10,0.40,40,68,4,6,1.45,'METAL','Bombardeia alvos com projéteis de metal.'],
    [16,'Pin Missile','Attack Order','ring',9,0.30,24,40,12,20,1.20,'ENXAME','Um enxame parte em todas as direções e pode envenenar.'],
    [17,'Rock Slide','Stone Edge','rain',10,0.40,32,52,10,16,1.25,'ROCHAS','Provoca uma chuva de rochas ao redor do parceiro.'],
    [18,'Dazzling Gleam','Light of Ruin','bolt',9,0.35,30,52,6,9,1.20,'LUZ','Fachos de luz atingem a horda e podem fazê-la dormir.'],
  ].map(([tag, base, last, shape, cd, prep, a, b, n, m, area, short, text]) =>
    [tag, { tag, base, last, shape, cd, prep, a, b, n, m, area, short, text }]));
  const symbols = ['leaf', 'flame', 'drop', 'orb', 'barb', 'wing', 'star', 'orb', 'star',
    'iceLance', 'ring', 'orb', 'quake', 'ring', 'crescent', 'gem', 'wing', 'coal', 'star'];
  const ailments = {
    3: ['burn', 0.3, 2, 0.3], 4: ['poison', 1, 3, 0.3], 7: ['paralysis', 0.3, 1.2, 0],
    8: ['paralysis', 0.6, 1.6, 0], 9: ['slow', 1, 1.5, 0.6], 12: ['slow', 1, 1, 0.5],
    13: ['slow', 0.6, 1.2, 0.5], 14: ['sleep', 0.35, 1.5, 0], 16: ['poison', 0.4, 3, 0.25],
    18: ['sleep', 0.35, 1.5, 0],
  };
  const weatherTags = { rain: 2, sun: 1, snow: 9 };
  const appliance = [1, 2, 9, 5, 0];
  const modesRotom = ['Calor', 'Lavagem', 'Frio', 'Ventilador', 'Corte'];
  function applianceReady(i = starter) {
    if (mode === 'guide' || i !== starter) return partners.dex(i) === 479;
    return p?.rotom && battleForms.element() < 0;
  }
  function rotate() {
    if (!applianceReady()) return false;
    p.appliance = (p.appliance + 1) % appliance.length;
    p.ult = p.ultDuration = 3;
    journalMission('special');
    burst(p.x, p.y - 12, paintType[appliance[p.appliance]], 48, 18);
    sfx('select');
    say('Rotom · ' + modesRotom[p.appliance], 1.1);
    return true;
  }
  // As ramificações têm prioridade sobre o primeiro tipo da família, exceto
  // enquanto uma forma de batalha estiver ativa. Os valores usam unidades do mapa.
  const routes = new Map();
  function variant(id, tag, changes) {
    routes.set(id, { ...book.get(tag), id, ...changes });
  }
  variant('astralBarrage', 7, { symbol:'orb' });
  variant('diamondStorm', 17, { symbol:'gem' });
  variant('expandingForce', 13, { symbol:'ring' });
  variant('dracoMeteor', 3, { symbol:'coal' });
  variant('heavySlam', 15, {
    base:'Heavy Slam', last:'Heavy Slam', symbol:'gem', short:'IMPACTO',
    cd:7, prep:0.35, a:78, b:78, n:8, m:8, area:1.5, text:'Oito impactos de aço esmagam os alvos mais próximos.',
  });
  variant('focusBlast', 11, {
    base:'Focus Blast', last:'Focus Blast', symbol:'auraPalm', short:'AURA', shape:'bolt',
    cd:7, prep:0.3, a:70, b:70, n:10, m:10, area:1.4, text:'Dez explosões de aura atingem os inimigos em sequência.',
  });
  function chain(id, name, tag, symbol, short, damage, orbs, first = 'Force Palm', start = 24, area = 1.2) {
    const close = !orbs;
    variant(id, tag, {
      shape:'chain', symbol, short, orbs, base:close ? first : name, last:name,
      a:close ? start : damage, b:damage, n:close ? 3 : 6, m:close ? 4 : 6, cd:close ? 8 : 7,
      area:close ? area : 1.3, prep:0,
      text:'Avança até o inimigo próximo. Aperte de novo em até 0,5 s para encadear até ' +
        (close ? 4 : 6) + ' ataques.' + (orbs ? ' Cada impacto lança ' + orbs + ' esferas.' : ''),
    });
  }
  chain('closeCombat','Close Combat',11,'auraPalm','COMBATE',40,0);
  chain('dragonClaw','Dragon Claw',3,'crescent','GARRAS',54,8);
  chain('nightSlash','Night Slash',14,'crescent','CORTE',56,6);
  chain('phantomForce','Phantom Force',7,'orb','ESPECTRO',58,6);

  chain('dragonRush','Dragon Rush',3,'crescent','DRAGÃO',44,0,'Dual Chop',26,1.25);
  chain('braveBird','Brave Bird',5,'wing','VOO',38,0,'Aerial Ace',22);
  chain('ironHead','Iron Head',15,'gem','AÇO',40,0,'Smart Strike');

  function activeStage(i = starter) {
    return mode === 'guide' || mode === 'menu' || i !== starter ? 0 : p?.form || 0;
  }
  function variantOf(i = starter, stage = activeStage(i)) {
    const mega = megaSpecials.current(i);
    if (mega) return mega;
    if (i < 27 || typeof partners === 'undefined') return;
    if (i === starter && mode !== 'guide' && mode !== 'menu' && battleForms.element() >= 0) return;
    const branch = partners.branchSpecial(i, stage);
    if (branch) return routes.get(branch);
    switch (partners.refKey(i)) {
      case 'gible': return routes.get('dragonRush');
      case 'starly': return routes.get('braveBird');
      case 'honedge': return stage < 2 ? routes.get('ironHead') : undefined;
      case 'pidgey': return book.get(5);
      case 'fletchling': return book.get(10);
      case 'onix': return book.get(17);
      case 'mimeJr': return book.get(13);
      case 'gimmighoul': return book.get(7);
    }
  }
  function resolved(i = starter, stage = activeStage(i)) {
    return variantOf(i, stage) || book.get(tag(i, stage));
  }

  // A investida passa pela mesma colisão das investidas comuns. Só o percurso
  // efetivamente percorrido pode acertar um alvo ou quebrar uma caixa.
  function jump(s) {
    if (p.lunge || p.bladeChain?.jumping) {
      p.specialBuffered = clock + 0.25;
      return;
    }
    if (!p.bladeChain) {
      p.bladeChain = { branchSpec:s, left:partners.finalForm() ? s.m : s.n, cut:0 };
      journalMission('special');
      say(title(p.form), 1.05);
    }
    const c = p.bladeChain;
    const target = nearby(Infinity, p, 170 * unitScale).find(e =>
      e !== c.last && dist(e,p) <= 170 * unitScale && (!W || !H || inFieldView(e, -8 * unitScale)));
    const dir = target ? angle(p,target) : p.angle;
    const distance = target ? dist(p,target) + 10 * unitScale : 70 * unitScale;
    const scale = specialScale(s.area), power = specialPower(s.a, s.b), k = paintType[s.tag];
    const origin = { x:p.x, y:p.y };
    c.jumping = true;
    c.last = target;
    c.left--;
    p.skillPose = { kind:3, at:clock, dir, origin, branchSpec:s };
    sfx('specialCharge');
    moveLunge(dir, distance, {
      time:0.1, inv:0.3, radius:11 * scale,
      hit(e) {
        if (mazeBlocks(e)) return;
        damage(e, power * 0.6, k, false, true, s.tag);
        if (s.statusSpec) attackStatus(e,s.statusSpec,power * .6);
        knockBack(e,dir,90);
      },
      done() {
        const {x,y} = p, r = 22 * scale;
        sliceProps(origin.x,origin.y,x,y,11 * scale);
        hitProps(x,y,r);
        const pulses = p.specialPulses ??= [];
        const base = { id:s.id, x, y, dir, tag:s.tag, k, power, age:0, mega:s.mega, statusSpec:s.statusSpec };
        pulses.push({ ...base, shape:'slash', r, force:220, life:0.3, hits:new Set() });
        for (let j = 0; j < s.orbs; j++) {
          const a = dir + TAU * j / s.orbs, speed = 210 * unitScale;
          pulses.push({ ...base, shape:'ring', r:6*scale, force:150, life:0.595, power:power/2,
            dir:a, dx:Math.cos(a)*speed, dy:Math.sin(a)*speed, hits:new Set() });
        }
        burst(x,y,k,r,target ? 16 : 8);
        sfx('specialBlast');
        c.jumping = false;
        if (!target || !c.left) endBladeChain();
        else c.until = clock + 0.5;
        comboMove(0,p.bladeChain ? 1 : Infinity);
      },
    });
  }

  function tag(i = starter, stage = activeStage(i)) {
    const play = mode !== 'guide' && mode !== 'menu' && i === starter;
    const tera = play ? battleForms.element() : -1;
    if (tera >= 0) return tera;
    if (play && p?.apex?.active?.special) return megaSpecials.current(i).tag;
    if (i < 27) return i % 3;
    const spec = variantOf(i, stage);
    if (spec) return spec.tag;
    if (play && p?.id === 351) return weatherTags[sky?.id] ?? 10;
    if (play && p?.id === 479) return p.rotom ? 8 : appliance[p.appliance] ?? 8;
    const initial = !play && typeof partners !== 'undefined' && partners.stats(i)?.[0]?.[stage]?.[0];
    const selected = play ? p?.types?.[0] : initial;
    return Number.isInteger(selected) && selected !== 6 ? selected : 10;
  }
  function kind(i = starter, stage = activeStage(i)) {
    if (megaSpecials.current(i)) return 4;
    if ((i === 6 || i === 24) && (i !== starter || mode === 'guide' || battleForms.element() < 0)) return 3;
    const t = tag(i, stage);
    return t < 3 ? t : 4;
  }
  function title(stage, i = starter) {
    const spec = resolved(i, stage);
    if (spec) return stage >= partners.maxForm(i) ? spec.last : spec.base;
    return '';
  }
  function hint() {
    const spec = resolved();
    if (!spec) return '';
    return title(mode === 'guide' ? 0 : p?.form) + ' · ' + spec.text + ' Recarga de ' + prettyStat(rechargeTime()) + ' s.';
  }
  function short() {
    if (applianceReady()) return 'TROCAR';
    return resolved()?.short || '';
  }
  function recharge() { return resolved()?.cd || 0; }
  function icon(g, x, y, w) {
    const t = tag();
    stamp(g, variantOf()?.symbol || symbols[t], paintType[t], x, y, w);
  }
  function cast(s = resolved()) {
    if (!s) return false;
    if (s.shape === 'chain') {
      jump(s);
      return true;
    }
    journalMission('special');
    const at = clock;
    p.ult = p.ultDuration = rechargeTime();
    p.specialCharge = { kind: 4, at, time: s.prep, spec: s };
    say(title(p.form), 1.1);
    sfx('specialCharge');
    return true;
  }
  function release(s) {
    p.specialCharge = null;
    p.skillPose = { kind: 0, at: clock };
    if (s.shape === 'dash') return megaSpecials.dash(s);
    comboMove(0);
    sfx('specialBlast');
    const final = partners.finalForm(), n = final ? s.m : s.n;
    const size = (final || s.mega ? s.area : s.tag === 15 ? 1.15 : 1) * unitScale * areaScale();
    const { tag, shape } = s;
    const power = specialPower(s.a, s.b);
    const status = ailments[tag];
    const statusSpec = s.mega ? s.statusSpec : status && { status: status[0], chance: status[1], time: status[2], power: status[3] };
    const targets = shape === 'bolt' || shape === 'rain'
      ? s.id ? nearby(Infinity, p, shape === 'rain' ? 105 * unitScale : Infinity)
        .filter(e => inFieldView(e) && (shape === 'bolt' || dist(e,p) <= unitScale * 105))
      : nearby(n, p, shape === 'rain' ? 210 : 420) : [];
    const rot = p.angle;
    const pulses = p.specialPulses ??= [];
    for (let j = 0; j < n; j++) {
      const v = { shape, tag, power, statusSpec, mega:s.mega, k: paintType[tag], age: 0, life: 0.45, size,
        x: p.x, y: p.y, dir: rot, r: 18 * size, hits: new Set() };
      if (s.id) {
        v.id = s.id;
        v.force = { bolt:120, rain:160, nova:240, ring:150 }[shape];
      }
      if (s.id && (shape === 'bolt' || shape === 'rain')) {
        const bolt = shape === 'bolt';
        const spot = bolt ? targets[j] : targets.length && ((!s.mega && j === 0) || runRandom() < 0.6)
          ? targets[Math.floor(runRandom() * targets.length)] : null;
        const a = runRandom()*TAU, radius = (bolt ? 30+60*runRandom() : 105*Math.sqrt(runRandom())) * unitScale;
        v.x = spot ? spot.x : p.x+Math.cos(a)*radius;
        v.y = spot ? spot.y : p.y+Math.sin(a)*radius*0.8;
        v.age = -(bolt ? 0.14+0.07*j : 0.15+j/n);
        v.r = 14*size;
        v.life = bolt ? 0.4 : 0.35;
      } else if (shape === 'bolt' || shape === 'rain') {
        const bolt = shape === 'bolt';
        const focus = (bolt || j < n * 0.6) && targets[j];
        const q = rot + 2.4 * j, d = (bolt ? 180 : 210) * Math.sqrt((j + 0.5) / n);
        v.x = focus ? focus.x : p.x + d * Math.cos(q);
        v.y = focus ? focus.y : p.y + d * Math.sin(q);
        v.age = -(bolt ? 0.14 + 0.07 * j : 0.1 + 0.9 * j / n);
        v.r = (bolt ? 32 : 26) * size;
        v.life = 0.28;
      } else if (shape === 'wave') {
        megaSpecials.wave(v,j,n);
      } else if (shape === 'nova') {
        v.age = -0.18 * j;
      } else if (shape === 'trail') {
        v.age = -j * 0.09;
        v.life = 1.6;
        v.r = 21 * size;
        p.toxicSteps = n * 0.09;
      } else {
        const fan = shape === 'fan';
        v.dir += fan ? (j - (n - 1) / 2) * 0.21 : TAU * j / n;
        v.life = fan ? 0.9 : 0.85;
        v.r = (s.id ? 6 : fan ? 18 : 12) * size;
        v.dx = (fan ? 350 : 420) * Math.cos(v.dir);
        v.dy = (fan ? 350 : 420) * Math.sin(v.dir);
      }
      pulses.push(v);
    }
  }
  function tick(dt) {
    if (!p.specialPulses?.length) return;
    p.toxicSteps = Math.max(0, (p.toxicSteps || 0) - dt);
    let n = 0;
    for (const v of p.specialPulses) {
      v.age += dt;
      if (v.age >= v.life) continue;
      p.specialPulses[n++] = v;
      if (v.age < 0) continue;
      if (v.shape === 'nova') {
        v.r = 12 + (v.id ? 95 : 190) * v.size * v.age / v.life;
        v.x = p.x;
        v.y = p.y;
      } else if (v.shape === 'trail') {
        if (v.age <= dt && !v.laid) {
          v.x = p.x; v.y = p.y;
          if (v.mega) { megaSpecials.trail(v); v.laid = true; }
        }
      } else if (v.shape === 'blast') {
        if (v.age > .25) continue;
        v.r = 8 * unitScale + (52 * v.size - 8 * unitScale) * (v.age / .25);
      } else if (v.dx != null) {
        v.x += v.dx * dt;
        v.y += v.dy * dt;
      } else if (v.shape !== 'flare' && v.age > (v.shape === 'slash' ? 0.07 : 0.1)) continue;
      if (v.age <= dt || v.dx != null) hitProps(v.x, v.y, v.r);
      for (const e of en) {
        if (e.hp <= 0 || v.hits.has(e) || dist(e, v) > e.r + v.r || mazeBlocks(e)) continue;
        v.hits.add(e);
        damage(e, v.power, v.k, false, true, v.tag);
        if (v.statusSpec) attackStatus(e, v.statusSpec, v.power);
        knockBack(e, v.shape === 'slash' ? v.dir : angle(p, e), v.force ?? (v.shape === 'nova' ? 240 : 82));
        if (!v.mega && v.shape === 'ring') { v.age = v.life; break; }
      }
    }
    p.specialPulses.length = n;
  }
  function charge(g, s, t) {
    const k = paintType[s.tag];
    for (let i = 0; i < 9; i++) {
      const dir = i * TAU / 9 + t * 4;
      const dist = 48 - 34 * t;
      const x = p.x + Math.cos(dir) * dist, y = p.y - 14 + Math.sin(dir) * dist;
      rect(g, x - 3, y - 3, 6, 6, tones[k][i % 2 + 2]);
      rect(g, x - 1, y - 1, 3, 3, '#fff');
    }
  }
  // Traços em blocos, sem interpolação nem ruído aleatório na pintura. O brilho
  // e a posição das partículas dependem só da fase do golpe.
  const dyes = {
    closeCombat:['#932339','#ff6725','#ffe872'],
    dragonRush:['#351b63','#6d5aea','#8ffeff'],
    braveBird:['#253f74','#76beda','#fbffd5'],
    ironHead:['#283449','#93a7bd','#edfbff'],
    dragonClaw:['#331c70','#9351fa','#66f3ff'],
    nightSlash:['#170f32','#9e165b','#ff4068'],
    phantomForce:['#381053','#864bcf','#f394ff'],
    astralBarrage:['#230f62','#8735d2','#ef61fc'],
    diamondStorm:['#582a21','#bb7336','#fee8b1'],
    dracoMeteor:['#492066','#c14569','#ffbc43'],
    heavySlam:['#28304c','#8891bd','#c5f5ff'],
    focusBlast:['#542349','#e53634','#fff77d'],
    expandingForce:['#581951','#d32f90','#ff94da'],
  };
  const block = (g,x,y,w,color) => rect(g,2*Math.round(x/2),2*Math.round(y/2),w,w,color);

  function chainFx(g) {
    const pose = p.skillPose, c = p.bladeChain;
    if (pose?.branchSpec && clock - pose.at < 0.21) {
      const { origin, dir } = pose, d = dist(p,origin), ink=pose.branchSpec.ink || dyes[pose.branchSpec.id];
      g.save();
      g.translate(origin.x,origin.y-9);
      g.rotate(dir);
      g.globalAlpha *= 1-(clock-pose.at)/0.21;
      for (let j=0; j<d; j+=6) {
        const gap = Math.sin(j*0.22)*4;
        rect(g,j,-6+gap,7,13,ink[0]);
        rect(g,j,-3+gap,7,7,ink[1]);
        rect(g,j,-1+gap,7,3,ink[2]);
      }
      g.restore();
    }
    if (!c?.branchSpec || c.jumping) return;
    const s = c.branchSpec, ink=s.ink || dyes[s.id];
    for (let j=0; j<c.left; j++)
      stamp(g,s.symbol,paintType[s.tag],p.x+(j-(c.left-1)/2)*15,p.y-43,15);
    rect(g,p.x-22,p.y-32,44,6,ink[0]);
    rect(g,p.x-21,p.y-31,42*clamp((c.until-clock)*2,0,1),4,ink[2]);
  }

  function routeFx(g,v,t) {
    const ink=dyes[v.id], r=v.r, age=v.age;
    if (v.shape === 'slash') {
      g.rotate(v.dir);
      if (v.id === 'closeCombat') {
        stamp(g,'auraPalm',1,0,0,r*(0.62+t));
        for (let j=0; j<8; j++) {
          const a=j*TAU/8;
          block(g,r*t*Math.cos(a),r*t*Math.sin(a),7,ink[2]);
        }
      } else {
        const count = ['dragonClaw', 'braveBird'].includes(v.id) ? 3 : ['nightSlash', 'dragonRush'].includes(v.id) ? 2 : 1;
        for (let j=0; j<count; j++) {
          g.save();
          if (v.id === 'nightSlash') g.rotate((j? -1:1)*0.72);
          else g.translate((j-(count-1)/2)*10,0);
          for (let i=-12; i<=12; i++) {
            const frac = i/12;
            const x = r*(0.42-0.6*frac*frac+0.22*t), y = frac*r;
            const w = Math.round((1-Math.abs(frac))*9)+3;
            block(g,x-2,y,w+3,ink[0]);
            block(g,x,y,w,ink[1]);
            block(g,x+3,y,w/2,ink[2]);
          }
          g.restore();
        }
        if (v.id === 'phantomForce') stamp(g,'orb',3,0,0,r*(1.1-t));
      }
      return;
    }
    if (v.shape === 'ring') {
      g.rotate(v.dir);
      for (let j=0; j<6; j++)
        block(g,-j*6,Math.sin(age*25-j)*4-3,10-j,ink[j%2]);
      const pulse = r*(0.9+0.2*Math.cos(age*30));
      pixoval(g,0,0,pulse,pulse,ink[0]);
      pixoval(g,1,-1,pulse*0.73,pulse*0.73,ink[1]);
      pixoval(g,2,-3,pulse*0.42,pulse*0.42,ink[2]);
      block(g,2,-6,4,'#fff');
      return;
    }
    if (v.shape === 'nova') {
      const n = Math.ceil(r/7)+32;
      for (let j=0;j<n;j++) {
        const a=j*TAU/n+t;
        const x=r*Math.cos(a), y=r*Math.sin(a);
        block(g,x-5,y-4,10,ink[0]);
        block(g,x-3,y-2,7,ink[1]);
        block(g,x-1,y,4,ink[2]);
        if (j%5===0) stamp(g,'star',4,x,y,15);
      }
      return;
    }
    if (age<0) {
      const offset = 870*age, x = v.shape==='rain' ? offset*0.51 : 0;
      for (let j=0; j<6; j++) block(g,x-4-j*3,offset-j*7,13-j,ink[j%3]);
      if (v.id === 'heavySlam') {
        rect(g,x-18,offset-12,36,24,ink[0]);
        rect(g,x-15,offset-10,30,17,ink[1]);
        rect(g,x-15,offset-8,30,4,ink[2]);
      } else if (v.id==='focusBlast') pixelFx.aura(g,(0.15+age)*36,x,offset,37);
      else stamp(g,v.id==='diamondStorm'?'gem':'coal',v.id==='diamondStorm'?6:1,x,offset,34,offset*0.025);
      return;
    }
    if (v.id==='focusBlast') pixelFx.aura(g,age*27,0,0,r*(1.6-t));
    const ground = v.id==='heavySlam';
    for (let j=0;j<16;j++) {
      const a=j*TAU/16, d=r*(0.25+0.9*t);
      const x=d*Math.cos(a), y=d*Math.sin(a)*(ground ? 0.45:1);
      block(g,x-4,y-3,9,ink[0]);
      block(g,x-3,y-2,7,ink[1]);
      block(g,x-2,y-1,4,ink[2]);
      if (j%2) continue;
      const h = Math.sin(Math.PI*t)*r*(0.28+0.13*(j%3));
      if (ground) block(g,x-4,y-h,8,ink[2]);
      else stamp(g,v.id==='diamondStorm'?'gem':v.id==='dracoMeteor'?'flame':'star',v.k,x,y-h,18-10*t,a);
    }
  }
  function field(g) {
    chainFx(g);
    if (!p.specialPulses?.length) return;
    for (const v of p.specialPulses) {
      const { x, y, tag, shape, k, r, age } = v;
      if (age < -0.14 || (age < 0 && shape !== 'bolt' && shape !== 'rain')) continue;
      const t = Math.max(0, age / v.life);
      g.save();
      g.translate(x, y - 8);
      g.globalAlpha *= 1 - t ** 3;
      if (v.mega) megaSpecials.paint(g,v,t);
      else if (v.id) routeFx(g,v,t);
      else if (age < 0) {
        const z = age * 610;
        stamp(g, symbols[tag], k, z * 0.4, z, 38, z * 0.04);
        rect(g, -8, 6, 16, 3, tones[k][3]);
      } else if (shape === 'bolt' || shape === 'rain') {
        if (tag === 8) {
          for (let i = 0; i <= 15; i++) {
            const dx = Math.round(Math.cos(1.3 * i + age * 28) * 5);
            rect(g, dx - 4, -8 * i, 12, 10, '#f9d453');
            rect(g, dx - 2, -8 * i, 7, 10, '#fff');
          }
        }
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6 + t, d = t * r;
          stamp(g, symbols[tag], k, d * Math.cos(a), d * Math.sin(a), 16 - 9 * t, a);
        }
      } else if (shape === 'nova') {
        for (let i = 0; i < 9; i++) {
          const dir = i * TAU / 9 + t;
          pulseArc(g, 0, 0, r, dir, dir + 0.57, tones[k][2], 7);
          pulseArc(g, 0, 0, r - 3, dir, dir + 0.39, tones[k][4], 3);
          if (tag === 10) rect(g, r * Math.cos(dir), r * Math.sin(dir), 5, 10, '#fff6ba');
          if (tag === 14) stamp(g, 'crescent', 5, r * Math.cos(dir), r * Math.sin(dir), 22, dir + 1.5);
        }
      } else if (shape === 'trail') {
        const h = (1 - t) * r;
        for (let i = -1; i <= 1; i++) stamp(g, 'barb', 3, i * h * 0.52, 0, h * 1.25, i * 0.8);
      } else {
        g.rotate(v.dir);
        if (tag === 11) pixelFx.aura(g, age * 21, 0, 0, 2.8 * r);
        else {
          for (let i = 1; i <= 5; i++)
            rect(g, -i * r * 0.44, Math.sin(age * 23 - i) * 6, 8 - i, 8 - i, tones[k][i < 3 ? 3 : 2]);
          stamp(g, symbols[tag], k, 0, 0, 2.5 * r, tag === 12 ? age * 9 : 0);
        }
      }
      g.restore();
    }
  }

  const enabled = () => !!(p?.moves?.quick || p?.moves?.turn);
  const manual = () => !!p?.manualLunges && enabled();
  function toggleLabel() {
    const moves = [p.moves.quick && 'Quick Attack', p.moves.turn && 'U-turn'].filter(Boolean);
    return moves.join(' / ') + ' · ' + (manual() ? 'Manual' : 'Automático');
  }
  function manualRow() {
    return enabled()
      ? '<button id="manualLunges" onclick="uniqueSpecials.toggle()">' + toggleLabel() + '</button><br>'
      : '';
  }
  function toggle() {
    if (mode !== 'pause' || !enabled()) return;
    recordAction('toggleLunges');
    p.manualLunges = !p.manualLunges;
    const button = $('#manualLunges');
    if (button) button.textContent = toggleLabel();
  }
  function next() {
    if (!manual()) return;
    if (!p.moves.quick) return 'turn';
    if (!p.moves.turn || !(p.cooldowns.quick > clock)) return 'quick';
    return (p.cooldowns.turn || 0) < p.cooldowns.quick ? 'turn' : 'quick';
  }
  function trigger(dir = heading()) {
    const key = next();
    if (!key || mode !== 'play' || p.lunge || p.dash || p.specialCharge || p.bladeChain ||
        transit || p.cooldowns[key] > clock || p.nextLunges?.length) return false;
    const stats = attackStats(key);
    const target = key === 'quick' ? offsetAt(p, dir ?? p.angle, 218) : nearby(1, p, moveReach(key, stats))[0];
    if (!target) return false;
    recordAction('lunge', dir);
    p.cooldowns[key] = clock + stats.cooldown;
    act(key, target);
    return true;
  }
  function control(add) {
    const key = next();
    if (!key) return;
    const wait = Math.max(0, (p.cooldowns[key] || 0) - clock);
    const name = key === 'quick' ? 'Quick' : 'U-turn';
    add(3, name, key === 'quick' ? 10 : 16, wait ? Math.ceil(wait) + 's' : '»', wait ? 0 : 1);
  }
  return { tag, kind, title, hint, short, recharge, icon, cast, release, tick, charge, field,
    manual, manualRow, toggle, trigger, control, applianceReady, rotate };
})();
