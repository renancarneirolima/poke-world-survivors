// Especiais temporários. A transformação escolhe o golpe pelo identificador,
// enquanto a carga, a corrente de saltos e cada impacto guardam a sua ficha.
const megaSpecials = (() => {
  const book = new Map();
  const colors = [
    '194937 70c646 dcff97', '932039 ff6725 ffe874', '15419f 34bdf6 b2ffff',
    '36186e a14ef6 69f4ff', '', '344188 7cbbff f3fffe', '', '301252 8037ba f59aff',
    '914102 ffad13 fff774', '2765af 74dcff e9ffff', '', '86203a f23b34 fff77d',
    '543534 bc7132 fcd07b', '581756 c32693 ffb8ff', '1d1334 982452 ff5888',
    '313f5b 99aaca eafaff', '325421 84bc32 f6ff85', '572f24 bc8350 ffe1ab',
    '683060 f664a1 ffe2ff',
  ];
  function move(shape, id, last, tag, short, symbol, cd, prep, damage, count, area, text, status, orbs = 0) {
    const ink = (id === 'muddyWater' ? '573530 a46937 f8c369' :
      id === 'fieryWrath' ? '301545 b02743 ff9a35' :
      id === 'dracoMeteor' ? '492066 c14569 ffbc43' : colors[tag]).split(' ').map(hex => '#' + hex);
    const desc = shape === 'chain' ? text + ' Repita em até 0,5 s para encadear seis saltos.' : text;
    const statusSpec = status && { status:status[0], chance:status[1], time:status[2], power:status[3] || 0 };
    book.set(id, { id, mega:true, base:last, last, tag, short, symbol, cd, prep, shape, ink,
      a:damage, b:damage, n:count, m:count, area, statusSpec, orbs, text:desc });
  }
  // Golpes que se expandem a partir de quem usou o especial.
  const nova = (...args) => move('nova', ...args);
  nova('petalBlizzard','Petal Blizzard',0,'PÉTALAS','leaf',7,.25,64,3,1.6,'Três anéis de pétalas reduzem a velocidade dos alvos.',['slow',1,.8,.6]);
  nova('heatWave','Heat Wave',1,'CALOR','flame',7,.2,68,2,1.7,'Duas ondas de calor se expandem e podem queimar.',['burn',.6,2,.35]);
  nova('waterPulse','Water Pulse',2,'PULSO','drop',7,.2,60,4,1.5,'Quatro pulsos de água podem desacelerar os alvos.',['slow',.6,1.2,.5]);
  nova('psystrike','Psystrike',13,'MENTE','orb',7,.2,64,3,1.6,'Três pulsos psíquicos podem desacelerar a horda.',['slow',.8,1.5,.5]);
  nova('zapCannon','Zap Cannon',8,'RAIO','star',7,.3,66,3,1.6,'Emite três descargas com alta chance de paralisar.',['paralysis',.8,1.6]);
  nova('muddyWater','Muddy Water',2,'LAMA','mud',7,.25,64,3,1.6,'Três ondas de lama deixam os alvos lentos.',['slow',1,1,.5]);
  nova('hyperVoice','Hyper Voice',18,'VOZ','ring',7,.25,64,3,1.6,'O canto se espalha em três ondas e pode adormecer a horda.',['sleep',.35,1.5]);
  nova('sheerCold','Sheer Cold',9,'GELO','iceLance',7,.3,64,3,1.6,'Espalha três ondas geladas que retardam o avanço dos inimigos.',['slow',1,1.5,.7]);
  nova('earthPower','Earth Power',12,'TERRA','quake',7,.25,70,3,1.6,'Três tremores no chão reduzem a velocidade da horda.',['slow',1,1,.5]);
  nova('spikyShield','Spiky Shield',0,'ESPINHO','barb',7,.2,62,2,1.4,'Repele os inimigos com dois círculos de espinhos.');
  nova('mysticalFire','Mystical Fire',1,'CHAMAS','flame',7,.25,66,3,1.6,'Três círculos de fogo místico podem queimar.',['burn',.5,2,.3]);
  nova('highJumpKick','High Jump Kick',11,'CHUTE','auraPalm',7,.3,74,2,1.55,'O impacto do chute se espalha em duas ondas que podem enfraquecer.',['weaken',.8,2,.3]);

  // Cada salto acertado abre uma janela para a próxima investida.
  function leap(id, name, tag, short, symbol, damage, orbs, text, status) {
    move('chain',id,name,tag,short,symbol,id === 'bulletPunch' ? 6 : 7,0,damage,6,1.3,text,status,orbs);
  }
  leap('voltTackle','Volt Tackle',8,'CHOQUE','star',62,6,'Avança no alvo e lança seis faíscas ao pousar.');
  leap('waveCrash','Wave Crash',2,'ONDA','drop',58,0,'Acerta o alvo mais próximo com uma investida de água.');
  leap('bulletPunch','Bullet Punch',15,'SOCO','auraPalm',54,6,'Um soco veloz dispara seis esferas metálicas.');
  leap('dragonClaw','Dragon Claw',3,'GARRAS','crescent',54,8,'Rasga o alvo e espalha oito esferas de dragão.');
  leap('blazeKick','Blaze Kick',1,'CHUTE','flame',64,0,'Salta com um chute que pode queimar.',['burn',.5,2,.3]);
  leap('auraStorm','Aura Sphere',11,'AURA','orb',56,8,'Cada investida lança oito esferas de aura.');
  leap('phantomForce','Phantom Force',7,'SOMBRAS','orb',58,6,'Atinge o alvo e libera seis esferas fantasmagóricas.');
  leap('nightSlash','Night Slash',14,'CORTE','crescent',56,6,'Corta o alvo e lança seis esferas sombrias.');
  leap('skyAttack','Sky Attack',5,'VOO','wing',56,6,'Mergulha no alvo e espalha seis rajadas de ar.');
  leap('psychoCut','Psycho Cut',13,'LÂMINA','crescent',60,8,'Cada corte psíquico espalha oito esferas.');
  leap('firstImpression','First Impression',16,'BOTE','barb',62,6,'Salta sobre o inimigo e solta seis projéteis.');

  // Disparos radiais e frentes de onda na direção do movimento.
  const ring = (...args) => move('ring', ...args);
  ring('airSlash','Air Slash',5,'VENTO','wing',7,.2,62,24,1.3,'Dispara 24 lâminas de ar em todas as direções.');
  ring('poltergeist','Poltergeist',7,'ESPECTRO','orb',7,.2,66,24,1.35,'Lança 24 orbes espectrais que podem paralisar.',['paralysis',.4,1.2]);
  ring('scaleShot','Scale Shot',3,'ESCAMAS','gem',7,.2,64,24,1.3,'Espalha 24 escamas afiadas ao redor do parceiro.');
  ring('kowtowCleave','Kowtow Cleave',14,'CORTE','crescent',7,.2,66,20,1.4,'Lança 20 lâminas sombrias em todas as direções.');
  ring('chillingWater','Chilling Water',2,'GOTAS','drop',7,.2,62,22,1.35,'Lança 22 gotas geladas que podem enfraquecer.',['weaken',.6,2,.25]);
  const front = (...args) => move('wave', ...args);
  front('waterfall','Waterfall',2,'CASCATA','drop',7,.25,72,9,1.5,'Empurra a horda com uma ampla parede de água.');
  front('hurricane','Hurricane',5,'FURACÃO','wing',7,.25,70,9,1.5,'Envia uma frente de vento que empurra os alvos.');
  front('avalanche','Avalanche',9,'NEVE','iceLance',7,.3,72,9,1.5,'Uma avalanche avança e desacelera os alvos.',['slow',1,1.2,.6]);
  front('foulPlay','Foul Play',14,'SOMBRA','crescent',7,.25,68,9,1.5,'Uma onda sombria pode confundir os alvos.',['confuse',.5,1.5]);
  front('glaiveRush','Glaive Rush',3,'GUME','drillCone',7,.25,76,9,1.5,'Projeta uma fileira de lâminas de dragão à frente.');

  // Impactos que miram os alvos em sequência e chuvas sobre a área próxima.
  const bolt = (...args) => move('bolt', ...args);
  bolt('risingVoltage','Rising Voltage',8,'RAIOS','star',7,.25,66,14,1.3,'Quatorze raios atingem alvos em sequência e podem paralisar.',['paralysis',.6,1.6]);
  bolt('solarBeam','Solar Beam',0,'SOL','beam',7,.3,68,12,1.35,'Doze feixes de luz solar atingem a horda em sequência.');
  bolt('moonblast','Moonblast',18,'LUA','star',7,.25,66,12,1.3,'Doze clarões lunares podem fazer os inimigos dormirem.',['sleep',.35,1.5]);
  bolt('heavySlam','Heavy Slam',15,'IMPACTO','gem',7,.35,78,8,1.5,'Oito impactos de aço esmagam os alvos mais próximos.');
  bolt('doubleEdge','Double-Edge',5,'ATAQUE','wing',7,.25,72,12,1.4,'Doze mergulhos atingem inimigos em sequência.');
  bolt('focusBlast','Focus Blast',11,'AURA','auraPalm',7,.3,70,10,1.4,'Dez explosões de aura atingem alvos em sequência.');
  bolt('heatCrash','Heat Crash',1,'IMPACTO','flame',7,.3,74,8,1.45,'Oito impactos de fogo atingem os inimigos e podem queimar.',['burn',.5,2,.3]);
  bolt('megahorn','Megahorn',16,'CHIFRE','drillCone',7,.3,66,16,1.35,'Dezesseis perfurações atingem os inimigos mais próximos.');
  bolt('shadowPunch','Shadow Punch',7,'PUNHO','auraPalm',7,.35,80,8,1.55,'Oito punhos espectrais golpeiam os alvos em sequência.');
  const rain = (...args) => move('rain', ...args);
  rain('fieryWrath','Fiery Wrath',14,'FÚRIA','flame',7,.3,66,20,1.4,'Uma chuva de 20 chamas sombrias pode queimar.',['burn',.5,2,.3]);
  rain('stoneEdge','Stone Edge',17,'ROCHAS','coal',8,.3,70,22,1.4,'Uma chuva de 22 rochas pontiagudas atinge a área próxima.');
  rain('meteorMash','Meteor Mash',15,'METEORO','gem',7,.3,70,20,1.4,'Vinte meteoros metálicos atingem a horda.');
  rain('inferno','Inferno',1,'INFERNO','flame',7,.3,62,18,1.4,'Uma chuva de 18 labaredas incendeia os alvos.',['burn',1,2.5,.35]);
  rain('thousandArrows','Thousand Arrows',12,'FLECHAS','barb',7,.3,72,24,1.45,'Faz chover 24 flechas que desaceleram os alvos.',['slow',1,1,.5]);
  rain('dracoMeteor','Draco Meteor',3,'METEORO','coal',11,.45,52,16,1.3,'Dezesseis meteoros caem sobre a horda e podem queimar.',['burn',.3,2,.3]);
  rain('eruption','Eruption',1,'ERUPÇÃO','coal',11,.5,66,16,1.4,'Dezesseis rochas vulcânicas podem queimar os alvos.',['burn',.5,2.5,.4]);

  move('dash','dragonFlare','Dragon Flare',3,'DASH','flame',8,.2,84,1,1.6,'Dispare à frente deixando um rastro de fogo dracônico e exploda na chegada.');
  move('trail','wildCharge','Wild Charge',8,'CARGA','star',9,.1,62,30,1.3,'Acelere e deixe uma trilha de descargas que podem paralisar.',['paralysis',.5,1.2]);
  move('trail','icyWind','Icy Wind',9,'GELO','iceLance',8,.1,58,32,1.3,'Acelere e deixe uma trilha gelada que pode congelar.',['freeze',.3,1.2]);

  const spec = id => book.get(id);
  function current(i = starter) {
    if (i !== starter || mode === 'guide' || mode === 'menu' || !p?.apex?.active) return;
    return spec(p.apex.active.special);
  }
  const hint = id => spec(id).last + ' · ' + spec(id).text + ' Recarga de ' + prettyStat(rechargeTime()) + ' s.';
  const cast = id => uniqueSpecials.cast(spec(id));

  // A frente da onda mantém as pontas recuadas enquanto todos os segmentos
  // avançam em paralelo. As trilhas são posicionadas só na hora de pisar.
  function wave(v, j, count) {
    const side = (j - (count - 1) / 2) * 12 * v.size;
    const reach = 10 * unitScale - Math.abs(side) * .35;
    const dx = Math.cos(v.dir), dy = Math.sin(v.dir);
    v.x += reach * dx - side * dy;
    v.y += reach * dy + side * dx;
    v.r = 9 * v.size;
    v.life = .9;
    v.dx = dx * 175 * unitScale;
    v.dy = dy * 175 * unitScale;
    v.force = 200;
  }
  function trail(v) {
    v.x += (runRandom() * 6 - 3) * unitScale;
    v.y += (runRandom() * 4 - 2) * unitScale;
    v.r = 10 * v.size;
    v.life = 2 + .6 * runRandom();
    v.power *= .3;
    v.force = 0;
    repeatHits(v, .4);
  }
  function repeatHits(v, interval) {
    // A idade de contato pertence a cada alvo. Quem acabou de entrar na trilha
    // sofre o primeiro acerto sem esperar o intervalo do inimigo anterior.
    const next = new Map();
    v.hits = {
      has: e => next.get(e) > v.age,
      add: e => next.set(e, v.age + interval),
    };
  }

  function dash(s) {
    journalMission('dash');
    p.angle = heading() ?? p.angle;
    p.inv = Math.max(p.inv, DASH_TIME + .25);
    p.moving = true;
    p.dash = { mega:s, t:0, a:p.angle, x:p.x, y:p.y, size:unitScale * s.area * areaScale(),
      distance:130 * unitScale * s.area, trail:0, power:specialPower(s.a,s.b), touched:new Set() };
  }
  // Dragon Flare usa as colisões da movimentação normal. O rastro acompanha
  // a distância realmente percorrida, inclusive quando um obstáculo o interrompe.
  function dashStep(z, dt) {
    const s = z.mega, c = Math.cos(z.a), d = Math.sin(z.a), k = paintType[s.tag];
    z.t = Math.min(DASH_TIME, z.t + dt);
    const step = z.distance * z.t / DASH_TIME, size = z.size;
    p.angle = z.a;
    const x = z.x + c * step, y = z.y + d * step;
    let stopped = false;
    if (p.training) Object.assign(p,{ x,y });
    else stopped = rushTo({ x,y });
    const pulses = p.specialPulses ??= [];
    const base = { id:s.id, mega:true, dir:z.a, age:0, size, tag:s.tag, k };
    const reach = Math.hypot(p.x - z.x, p.y - z.y);
    for (; z.trail <= reach; z.trail += 9 * unitScale) {
      const fire = { ...base, shape:'flare', x:z.x + c * z.trail, y:z.y + d * z.trail,
        r:8 * size, power:z.power * .3, force:10, life:1.3 + runRandom() * .4 };
      repeatHits(fire, .3);
      pulses.push(fire);
    }
    for (const e of en) {
      if (e.hp <= 0 || z.touched.has(e) || dist(p,e) > 14 * size + e.r || mazeBlocks(e)) continue;
      z.touched.add(e);
      damage(e,z.power,k,false,true,s.tag);
      knockBack(e,z.a,260);
    }
    if (stopped || z.t === DASH_TIME) {
      p.dash = null;
      if (!p.training) settleTerrain(p);
      const hit = { ...base, shape:'blast', x:p.x + c * 10 * unitScale, y:p.y + d * 10 * unitScale,
        r:8 * unitScale, force:240, power:z.power * 1.2, life:.4, hits:new Set() };
      pulses.push(hit);
      hitProps(hit.x,hit.y,52 * size);
      burst(hit.x,hit.y,k,52 * size,40,'evolved');
      sfx('specialBlast');
      shake = 5;
      comboMove(0);
    }
  }

  // O desenho nunca chama o gerador aleatório da partida. Os elementos
  // são alinhados ao pixel da superfície de golpes, inclusive em movimento.
  function paint(g, v, t) {
    const { shape, age, id, r, dir, k } = v;
    const { ink, symbol } = spec(id);
    const dot = (x,y,w,color) => rect(g,2*Math.round((x-w/2)/2),2*Math.round((y-w/2)/2),w,w,color);
    function bead(x,y,w) {
      dot(x,y,w,ink[0]);
      dot(x,y,w-2,ink[1]);
      dot(x+1,y-1,Math.max(2,w/2),ink[2]);
    }
    const icon = (x,y,w,a=0) => stamp(g,symbol,k,x,y,w,a);
    if (shape === 'slash') {
      g.rotate(dir);
      if (id === 'auraStorm') pixelFx.aura(g,age*24,0,0,r*(1+t));
      else if (id === 'bulletPunch' || id === 'blazeKick' || id === 'voltTackle') {
        for (let j=0;j<12;j++) {
          const a=j*TAU/12, dist=r*(.18+t*(j%2?1:.7));
          bead(dist*Math.cos(a),dist*Math.sin(a),12-6*t);
        }
        icon(r*t*.35,0,r*(1.5-t),-dir);
      } else {
        const count = id === 'dragonClaw' ? 3 : id === 'nightSlash' || id === 'psychoCut' ? 2 : 1;
        for (let j=0;j<count;j++) {
          g.save();
          if (count === 2) g.rotate((j ? -1 : 1) * .72);
          else g.translate((j-(count-1)/2)*11,0);
          for (let n=-13;n<=13;n++) {
            const f=n/13;
            bead(r*(.4+.28*t-.6*f*f),f*r,5+9*(1-Math.abs(f)));
          }
          g.restore();
        }
        if (count === 1) icon(-r*.13,0,r*(1.3-t*.6),-dir);
      }
      return;
    }
    if (shape === 'ring' || shape === 'wave') {
      g.rotate(dir);
      const front = shape === 'wave';
      for (let j=0;j<6;j++) dot(-6*j,Math.sin(age*25-j)*r*.28,12-j,ink[j%3]);
      if (front) {
        for (let j=-5;j<=5;j++) bead(r*(.38-.02*j*j),r*j/5,10);
        icon(0,0,r*1.8,Math.sin(age*18)*.24);
      } else if (id === 'auraStorm') pixelFx.aura(g,age*24,0,0,2.5*r);
      else {
        const pulse = r*(.9+.2*Math.cos(age*30));
        pixoval(g,0,0,pulse,pulse,ink[0]);
        pixoval(g,1,-1,pulse*.73,pulse*.73,ink[1]);
        icon(2,-2,2.1*r,id === 'scaleShot' ? age * 18 : 0);
      }
      return;
    }
    if (shape === 'trail' || shape === 'flare') {
      const h = r*(1-t*.6);
      pixoval(g,0,5,h,h*.42,ink[0]);
      pixoval(g,0,3,h*.77,h*.3,ink[1]);
      for (let j=-1;j<=1;j++) {
        const speed = 1+.18*Math.cos(age*21+j);
        icon(j*h*.51,3-h*speed*.36,h*speed*1.32,j*.5);
      }
      return;
    }
    if (shape === 'nova' || shape === 'blast') {
      const n=16+Math.ceil(r/10), spin=id === 'earthPower' ? 0 : t;
      for (let j=0;j<n;j++) {
        const a=j*TAU/n+spin;
        const jitter = id === 'zapCannon' || id === 'earthPower' ? (j%3-1)*6 : 0;
        const x=(r+jitter)*Math.cos(a), y=(r+jitter)*Math.sin(a);
        bead(x,y,10);
        if (!(j % 3)) icon(x,y,18+9*(1-t),a + Math.PI/2);
        if (shape === 'blast') bead(x*.74,y*.74,9);
      }
      if (shape === 'blast') icon(0,-18,96*(1-t));
      return;
    }
    const lightning=id === 'risingVoltage', sun=id === 'solarBeam';
    if (age < 0) {
      const z=age*900, x=shape === 'rain' ? z*.47 : 0;
      for (let j=0;j<6;j++) bead(x-j*2,z-j*8,12-j);
      if (id === 'focusBlast') pixelFx.aura(g,(.14+age)*36,x,z,37);
      else icon(x,z,40,symbol === 'drillCone' || id === 'thousandArrows' ? 1.32 : z*.018);
      return;
    }
    if (lightning || sun) {
      for (let j=0;j<22;j++) {
        const zig = lightning ? Math.cos(1.6*j + Math.floor(age*24))*5 : 0;
        bead(zig,-j*7,16-8*t);
      }
    } else if (id === 'focusBlast') pixelFx.aura(g,age*27,0,0,r*(1.6-t));
    else if (id === 'shadowPunch' || id === 'heavySlam') icon(0,-r*.35,r*(1.5-t));
    for (let j=0;j<12;j++) {
      const a=j*TAU/12, d=r*(.25+.9*t), x=d*Math.cos(a), y=d*Math.sin(a)*.62;
      bead(x,y,9);
      if (j%2) continue;
      const h=Math.sin(Math.PI*t)*r*(.28+.13*(j%3));
      icon(x,y-h,18-10*t,a);
    }
  }

  return { spec,current,hint,cast,wave,trail,dash,dashStep,paint };
})();
