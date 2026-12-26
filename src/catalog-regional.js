// A transmissão depende da derrota, inclusive se o último dano veio de outro golpe.
function spreadToxic(foe) {
  const dot = foe.poison;
  if (!dot?.toxic || dot.stacks < 3 || dot.until <= clock || dot.power * 0.75 < 0.5) return;
  dot.toxic = false;
  const next = nearby(Infinity, foe, 144).filter((e) => e !== foe && !(e.poison?.until > clock));
  for (const e of next.slice(0, 2)) {
    addDot(e, 0, Math.max(2, dot.until - clock), dot.power * 0.75);
    e.poison.toxic = true;
    burst(e.x, e.y - e.r, 4, 15, 5);
  }
}
// Avalia o corredor inteiro, em vez de perseguir o adversário mais próximo.
function regionalLane(c) {
  const foes = nearby(Infinity, p, 300);
  let best = 0, aim = c.a;
  for (const candidate of foes) {
    const dir = angle(p, candidate), dx = Math.cos(dir), dy = Math.sin(dir);
    let count = 0;
    for (const foe of foes) {
      const x = foe.x - p.x, y = foe.y - p.y;
      const projection = x * dx + y * dy;
      if (projection > 0 && projection <= 236 && Math.abs(x * dy - y * dx) <= 44) count++;
    }
    if (count > best) { aim = dir; best = count; }
  }
  return aim;
}
catalogMove(
  'regional',
  'metalClaw',
  'Metal Claw',
  'STEEL',
  'slash',
  9,
  0.9,
  'Afia as garras a cada ataque bem-sucedido. Bônus de 8% por acerto, até seis vezes. Perde a sequência ao sofrer dano.',
  (c) => {
    const stacks = p.metalClawHits || 0;
    const spot = movePoint(nearby(1,p,92*c.size)[0] || c.target);
    let counted = false;
    earlyField(c.key, c.k, 'dex_slash', spot, 22*c.size, 0.22, (e) => {
      c.hit(e, 1+stacks*0.08);
      if (!counted && !c.echo) p.metalClawHits = Math.min(6,stacks + 1);
      counted = true;
    }, {
      startHit: clock+0.03, endHit: clock+0.09,
      paint(g,z) {
        const t = (clock-z.born) / 0.22, side = c.rank%2 ? -1 : 1;
        for (let j = -1; j <= 1; j++) stamp(g,'dex_slash',c.k,z.x + (j*10+18*t-9)*side,z.y - 18 + t*17,
          (42+stacks)*c.size, side>0 ? Math.PI/2 : 0);
      },
    });
  },
  { reach: (s) => 92 * s.area, stats: { knockback: 30 } },
);

catalogMove(
  'regional',
  'shellSideArm',
  'Shell Side Arm',
  'POISON',
  'orb',
  13,
  1.5,
  'De perto, bate com a concha e causa 35% mais dano. De longe, cospe veneno que para no primeiro alvo.',
  (c) => {
    const t = nearby(1,p,380)[0] || c.target;
    if (dist(p, t) <= 88) {
      const at = movePoint(t);
      earlyField(c.key,c.k,'dex_guard',at,28*c.size,0.28, (e) =>
        c.hit(e,1.35,false,p,false,{ status:false, knockback:c.stats.knockback*1.6 }), {
        startHit:clock+0.05, endHit:clock+0.12,
        paint(g,z) {
          const drop = Math.max(0, 1-(clock-z.born)/0.06);
          stamp(g,'dex_guard',2,z.x,z.y-9-40*drop,48*c.size,c.a);
        }
      });
      effect('ring', at, 2, 31 * c.size, 0.27);
      shake = Math.max(shake,1.5);
    } else c.fire(angle(p,t), 1, 380, 1, 12).len = 1.2;
  },
  {
    reach: 380,
    paths: 'cruel hunter arc burst',
    stats: { knockback: 60, status: 'poison', chance: 0.4, time: 4, power: 0.3 },
  },
);

catalogMove(
  'regional',
  'obstruct',
  'Obstruct',
  'DARK',
  'guard',
  18,
  4.6,
  'Bloqueia um ataque e revida em X. Cada marca aumenta o dano em 20%. Se a guarda expira, libera um contra-ataque menor.',
  (c) => {
    if (p.legendShield?.until > clock || p.flight || p.protectUntil > clock || p.thornsUntil > clock) {
      if (!c.echo) p.cooldowns[c.key] = clock + 0.3;
      return;
    }
    const duration = Math.min(c.duration,c.stats.cooldown*0.6);
    const guard = earlyField(c.key,c.k,'dex_guard',p,27,duration,null,{
      startHit:Infinity,motion(z){Object.assign(z, movePoint(p))},
      paint(g,z){
        stamp(g,'dex_guard',c.k,z.x,z.y-16,50+Math.sin(clock*12)*3);
        for (const j of [-1,1]) stamp(g,'dex_slash',c.k,z.x,z.y-16,40,j>0 ? 0 : Math.PI/2);
      }
    });
    const counter = blocked => {
      if (p.legendShield !== shield) return;
      p.legendShield = null;
      guard.dead = true;
      if (blocked) {
        p.inv = Math.max(p.inv || 0,0.3);
        shake = Math.max(3,shake);
      }
      const at = movePoint(p);
      earlyField(c.key,c.k,'dex_slash',at,46*c.size,0.4,e => c.hit(e,blocked ? 1 : 0.3,false,at),{
        endHit:clock+0.24,
        motion(z,t){z.r=(46+140*Math.min(t,0.24))*c.size;},
        paint(g,z){
          g.translate(z.x,z.y);g.rotate(Math.PI/4);
          for(let i=0;i<2;i++){
            rect(g,-z.r,-8,z.r*2,16,'#402960');
            rect(g,-z.r,-4,z.r*2,8,blocked?'#f5bcff':'#af96d4');
            g.rotate(Math.PI/2);
          }
        }
      });
    };
    const shield = {key:c.key,until:clock+duration,block(){castAs(c.key,()=>counter(true));return true}};
    p.legendShield = shield;
    later(duration,()=>counter(false));
  },
  {
    reach: (s) => 92 * s.area,
    paths: 'arc hunter burst drain',
    stats: { duration: 1.8, status: 'mark', time: 4, power: 0.2, chance: 1, knockback: 140 },
  },
);

catalogMove(
  'regional',
  'meteorAssault',
  'Meteor Assault',
  'FIGHTING',
  'dash',
  28,
  2.7,
  'Busca a linha com mais adversários e investe com uma lança. Depois da arrancada você anda 45% mais devagar por meio segundo.',
  (c) => {
    const dir = regionalLane(c);
    let first = true;
    effect('beam',p,0,236,0.27,dir,14);
    earlyField(c.key,c.k,'dex_slash',p,22,0.26,null,{
      startHit:Infinity, motion(z){Object.assign(z,offsetAt(p,dir,32));},
      paint(g,z){
        g.translate(z.x,z.y-8); g.rotate(dir);
        rect(g,-22,-4,39,8,'#d1f4a7');
        stamp(g,'leaf',0,18,0,32,0.75);
      }
    });
    moveLunge(dir,236,{time:0.26,inv:0.41,radius:22*c.size,
      hit(e){c.hit(e);if(first) shake=Math.max(shake,2);first=false;},
      done(){p.lanceUntil=clock+0.5;}
    });
  },
  { reach: 300, stats: { knockback: 120 } },
);

catalogMove(
  'regional',
  'chloroblast',
  'Chloroblast',
  'GRASS',
  'star',
  30,
  3,
  'Uma explosão de clorofila acompanha você. O primeiro acerto custa 5% dos PV máximos, preservando o último ponto.',
  (c) => {
    let paid = false;
    burst(p.x,p.y,0,88*c.size,16);
    earlyField(c.key,c.k,'leaf',p,39.6*c.size,0.42,(e,z) => {
      c.hit(e,1,false,z);
      if (paid || c.echo) return;
      const loss = Math.min(Math.floor(p.hp)-1,Math.round(p.max*0.05));
      if (loss>0) {
        p.hp -= loss;
        popNumber(p,'hurt',loss,'#ff8e96','−');
      }
      paid = true;
    },{ endHit:clock+0.24,
      motion(z,t) {
        Object.assign(z,movePoint(p));
        z.r = c.size*(39.6+123*t);
      },paint(g,z){
        const t = clock-z.born;
        for (let i=0;i<14;i++){
          const a = i*TAU/14+t*2;
          const q = offsetAt(z,a,z.r);
          stamp(g,i%2?'leaf':'star',i%2?0:6,q.x,q.y,23*c.size,a+0.7);
        }
        stamp(g,'ring',0,z.x,z.y,z.r*2.4);
      }
    });
  },
  { reach: (s) => 69*s.area, paths: 'trail hunter drain burst', stats: { knockback: 110 } },
);

catalogMove(
  'regional',
  'bitterMalice',
  'Bitter Malice',
  'GHOST',
  'storm',
  12,
  1.9,
  'Libera uma maldição que reduz o ataque e a velocidade. Alvos que já sofrem efeitos negativos recebem 40% a mais.',
  (c) => {
    const at = movePoint(denseTarget(nearby(48,p,300),60*c.size,true) || c.target);
    earlyField(c.key,c.k,'dex_orb',at,60*c.size,0.5,(e,z)=>{
      c.hit(e,afflicted(e)||e.weaken?.until>clock||e.mark?.until>clock ? 1.4 : 1,false,z);
      slowFoe(e,1.6,0.35);
    },{ startHit:clock+0.08,endHit:clock+0.16,
      paint(g,z){
        for(let i=0;i<7;i++){
          const a = TAU*i/7+8*(clock-z.born),q=offsetAt(z,a,z.r*0.74);
          stamp(g,'flame',i%2?3:4,q.x,q.y-30*(clock-z.born),26,a);
        }
        stamp(g,'dex_fang',c.k,z.x,z.y-12,54);
      }
    });
  },
  { reach: 300, stats: { knockback: 20, status: 'weaken', chance: 1, time: 3, power: 0.4 } },
);

catalogMove(
  'regional',
  'poisonSting',
  'Poison Sting',
  'POISON',
  'shot',
  6,
  1.6,
  'Lança espinhos em todas as direções. Ganha quatro espinhos após evoluir e causa 50% a mais contra alvos envenenados.',
  (c) => {
    const count = c.amount + (p.form > 0 ? 4 : 0);
    const turn = ((p.lv || 1)*0.37)%1;
    for (let i = 0; i < count; i++)
      movingShot(c.fire, [((i+turn) * TAU) / count, 1, 340, 1, 8], (b) => {
        b.len = 0.6;
        const impact = b.impact;
        b.impact = (e) => (e.poison?.until > clock ? c.hit(e, 1.5, false, b, true) : impact(e));
      });
  },
  {
    reach: 212,
    paths: 'cruel guide split burst',
    stats: { amount: [8, [6, 2]], knockback: 0, status: 'poison', chance: 0.45, time: 4, power: 0.3 },
  },
);

catalogMove(
  'regional',
  'toxic',
  'Toxic',
  'POISON',
  'field',
  5,
  2.6,
  'Arremessa veneno na multidão. Ao cair com três ou mais cargas, a vítima transmite veneno mais fraco a até dois vizinhos.',
  (c) => {
    const focus = denseTarget(nearby(48,p,340),52*c.size,true) || c.target;
    catalogLob(c, focus, 0.3, 'dex_orb', 48, (at) => {
      earlyField(
        c.key,
        c.k,
        'orb',
        at,
        52 * c.size,
        c.duration,
        (e, z) => {
          c.hit(e, 1, false, z);
          if (e.poison?.until>clock) e.poison.toxic = true;
        },
        {
          interval: 0.5,
          paint(g, z) {
            g.globalAlpha *= 0.53;
            stamp(g, 'orb', z.k, z.x, z.y, z.r * 2.2);
            for (let j = 0; j < 7; j++) {
              const q = offsetAt(z, 2.4 * j, z.r * (0.15 + 0.12 * j));
              stamp(g, 'dex_orb', z.k, q.x, q.y - ((j + clock * 12) % 10), 14);
            }
          },
        },
      );
    });
  },
  {
    reach: 340,
    paths: 'vortex cruel burst drain',
    stats: { duration: 3.4, knockback: 0, status: 'poison', chance: 1, time: 4, power: 0.3 },
  },
);

catalogMove(
  'regional',
  'ragingBull',
  'Raging Bull',
  'FIGHTING',
  'dash',
  22,
  2.2,
  'Atropela a horda e causa 30% a mais contra elites e chefes. Parceiros de fogo podem queimar e os de água podem retardar.',
  (c) => {
    const tag = [11, 1, 2][starter % 3],
      color = paintType[tag];
    const dir = angle(p,nearby(1,p,280)[0] || c.target);
    const len = 184;
    let first=true;
    effect('beam', p, color, len, 0.29, dir, 17);
    earlyField(c.key,color,'dex_fang',p,26,0.24,null,{
      startHit:Infinity,motion(z){Object.assign(z,offsetAt(p,dir,21));},
      paint(g,z){
        for(const sign of [-1,1]) {
          const horn = offsetAt(z,dir+sign*1.24,18);
          stamp(g,'dex_slash',color,horn.x,horn.y-6,37,dir+sign*0.32+0.75);
        }
      }
    });
    moveLunge(dir, len, {
      time: 0.24,
      inv: 0.39,
      radius: 26 * c.size,
      hit(e) {
        c.hit(e, e.big || e.legend || e.elite || e.alpha ? 1.3 : 1, false, p, false, { tag, k: color });
        if (first) shake=Math.max(shake,2);
        first=false;
        if (tag === 1 && runRandom() < 0.5+(c.stats.statusChance || 0)) addDot(e, 1, 3, c.stats.damage * 0.175);
        if (tag === 2 && runRandom() < 0.6+(c.stats.statusChance || 0)) slowFoe(e, 1.5, 0.4);
      },
    });
  },
  { reach: 280, stats: { knockback: 150 } },
);

extraMoves.dex_metalClaw.onForget = () => {
  p.metalClawHits = 0;
};
extraMoves.dex_obstruct.onForget = () => {
  p.obstructUntil = 0;
};
extraMoves.dex_meteorAssault.onForget = () => {
  p.lanceUntil = 0;
};
