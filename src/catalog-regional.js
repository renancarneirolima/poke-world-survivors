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
          (42 + stacks) * c.size * (0.75 + 0.53 * t), side > 0 ? Math.PI / 2 : 0);
        if (stacks >= 3) {
          for (let i = 0; i < 3; i++) {
            const x = z.x + 14 * (i - 1), y = z.y + 12 * Math.cos(5 * t + i);
            rect(g, x - 5, y, 11, 2, '#ffdc6d');
            rect(g, x, y - 5, 2, 11, '#fffed6');
          }
        }
      },
    });
  },
  (s) => 92 * s.area,
);

function paintShellBolt(g, b) {
  g.save();
  g.translate(b.x, b.y);
  g.rotate(Math.atan2(b.vy, b.vx));
  for (let i = 4; i > 0; i--) {
    const y = 5 * Math.sin(b.age * 21 - i * 0.9);
    disk(g, -7 * i, y, 6 - i, '#b542ce');
    rect(g, -7 * i - 1, y - 2, 3, 2, '#ffbbff');
  }
  oval(g, 0, 0, 16, 9, '#662382');
  oval(g, 1, -1, 14, 7, '#c655d9');
  oval(g, 4, -3, 8, 3, '#ffe4ff');
  g.restore();
}

catalogMove(
  'regional',
  'shellSideArm',
  'Shell Side Arm',
  'POISON',
  'orb',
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
          const t = (clock - z.born) / 0.28;
          if (!drop) oval(g, z.x, z.y + 4, z.r * (0.8 + t * 0.5), z.r * 0.45, '#aa50cc52');
          g.translate(z.x, z.y - 8 - 45 * drop);
          g.rotate(drop * 1.25);
          g.scale(c.size, c.size);
          // A concha abre em leque. A parte mais estreita toca o solo.
          for (let j = -3; j <= 3; j++) {
            g.save();
            g.rotate(j * 0.34);
            oval(g, 0, -7, 8, 18, '#493660');
            oval(g, 0, -7, 6, 16, j % 2 ? '#b880ca' : '#d8a3df');
            rect(g, -2, -21, 3, 11, '#ffe6fe');
            g.restore();
          }
          oval(g, 0, 8, 12, 6, '#773769');
          oval(g, 0, 6, 10, 5, '#ffcedf');
        }
      });
      effect('ring', at, 2, 31 * c.size, 0.27);
      shake = Math.max(shake,1.5);
    } else {
      const b = c.fire(angle(p,t), 1, 380, 1, 12);
      b.len = 1.2;
      b.drawMachine = paintShellBolt;
    }
  },
  380,
);

catalogMove(
  'regional',
  'obstruct',
  'Obstruct',
  'DARK',
  'guard',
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
        const y = -47 - 2 * Math.cos(10 * clock);
        g.translate(z.x, z.y);
        oval(g, 0, 5, 25, 8, '#3619338a');
        for (let j = 0; j < 8; j++) {
          const a = j * TAU / 8 + clock * 3;
          rect(g, Math.cos(a) * 23, Math.sin(a) * 8 + 4, 5, 3, '#e53a58');
        }
        g.translate(0, y);
        g.rotate(Math.PI / 4);
        for (let i = 0; i < 2; i++) {
          rect(g, -13, -5, 26, 10, '#281732');
          rect(g, -11, -3, 22, 6, '#ec4a67');
          rect(g, -9, -2, 18, 2, '#ffb7c5');
          g.rotate(Math.PI / 2);
        }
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
            rect(g,-z.r,-8,z.r*2,16,'#291331');
            rect(g,-z.r,-5,z.r*2,10,blocked?'#e4294e':'#a32e56');
            rect(g,-z.r,-2,z.r*2,4,blocked?'#ffd1ce':'#ef7b95');
            g.rotate(Math.PI/2);
          }
        }
      });
    };
    const shield = {key:c.key,until:clock+duration,block(){castAs(c.key,()=>counter(true));return true}};
    p.legendShield = shield;
    later(duration,()=>counter(false));
  },
  (s) => 92 * s.area,
);

catalogMove(
  'regional',
  'meteorAssault',
  'Meteor Assault',
  'FIGHTING',
  'dash',
  'Busca a linha com mais adversários e investe com uma lança. Depois da arrancada você anda 45% mais devagar por meio segundo.',
  (c) => {
    const dir = regionalLane(c);
    let first = true;
    effect('beam',p,0,236,0.27,dir,14);
    earlyField(c.key,c.k,'dex_slash',p,22,0.26,null,{
      startHit:Infinity, motion(z){Object.assign(z,offsetAt(p,dir,32));},
      paint(g,z){
        g.translate(z.x,z.y-8); g.rotate(dir);
        if (!lightEffects()) for (let j = 0; j < 4; j++) {
          const trail = ((clock - z.born) * 450 + j * 22) % 49;
          rect(g, -24 - trail, j * 11 - 17, 25, 2, j % 2 ? '#eaff9e' : '#ffffff');
        }
        rect(g, -25, -5, 49, 10, '#377846');
        rect(g, -24, -3, 45, 6, '#edffdb');
        for (let j = -1; j <= 1; j++) {
          g.save();
          g.rotate(j * 0.29);
          oval(g, 29, 0, 20, 5, '#4f9d39');
          rect(g, 11, -2, 33, 3, '#aeec70');
          g.restore();
        }
      }
    });
    moveLunge(dir,236,{time:0.26,inv:0.41,radius:22*c.size,
      hit(e){c.hit(e);if(first) shake=Math.max(shake,2);first=false;},
      done(){p.lanceUntil=clock+0.5;}
    });
  },
  300,
);

catalogMove(
  'regional',
  'chloroblast',
  'Chloroblast',
  'GRASS',
  'star',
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
        if (t < 0.11) oval(g, z.x, z.y, z.r * 0.87, z.r * 0.5, '#ebffafa5');
        g.globalAlpha *= 1 - t * 1.8;
        for (let i=0;i<14;i++){
          const a = i*TAU/14+t*2;
          const q = offsetAt(z,a,z.r);
          stamp(g,i%2?'leaf':'star',i%2?0:6,q.x,q.y,23*c.size,a+0.7);
        }
        stamp(g,'ring',0,z.x,z.y,z.r*2.4);
      }
    });
  },
  (s) => 69*s.area,
);

catalogMove(
  'regional',
  'bitterMalice',
  'Bitter Malice',
  'GHOST',
  'storm',
  'Libera uma maldição que reduz o ataque e a velocidade. Alvos que já sofrem efeitos negativos recebem 40% a mais.',
  (c) => {
    const at = movePoint(denseTarget(nearby(48,p,300),60*c.size,true) || c.target);
    earlyField(c.key,c.k,'dex_orb',at,60*c.size,0.5,(e,z)=>{
      c.hit(e,afflicted(e)||e.weaken?.until>clock||e.mark?.until>clock ? 1.4 : 1,false,z);
      slowFoe(e,1.6,0.35);
    },{ startHit:clock+0.08,endHit:clock+0.16,
      paint(g,z){
        const t = (clock - z.born) / 0.5;
        const r = z.r * (1 - t * 0.78);
        const n = lightEffects() ? 4 : 7;
        oval(g, z.x, z.y + 4, r, r * 0.57, '#733f975b');
        for (let i = 0; i < n; i++) {
          const a = TAU * i / n + 4 * t;
          const x = z.x + Math.cos(a) * r;
          const y = z.y + Math.sin(a) * r * 0.57;
          rect(g, x - 3, y + 2, 7, 3, '#d6ccff');
          stamp(g, 'flame', i % 2 ? 3 : 4, x, y - 24 * t, 26, 0.32 * Math.sin(a));
        }
        stamp(g, 'dex_fang', c.k, z.x, z.y - 12, 54 - t * 18);
      }
    });
  },
  300,
);

catalogMove(
  'regional',
  'poisonSting',
  'Poison Sting',
  'POISON',
  'shot',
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
  212,
);

catalogMove(
  'regional',
  'toxic',
  'Toxic',
  'POISON',
  'field',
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
  340,
);

catalogMove(
  'regional',
  'ragingBull',
  'Raging Bull',
  'FIGHTING',
  'dash',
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
        const t = (clock - z.born) / 0.24;
        g.translate(z.x, z.y - 8);
        g.rotate(dir);
        for (const side of [-1, 1]) {
          g.save();
          g.scale(1, side);
          pulseArc(g, 13, 5, 17, 0.97, 3.44, '#572c4e', 11);
          pulseArc(g, 13, 5, 17, 0.97, 3.44, tones[color][3], 7);
          pulseArc(g, 13, 5, 17, 0.87, 2.09, '#fff9d3', 4);
          const n = lightEffects() ? 2 : 4;
          for (let i = 0; i < n; i++) {
            const f = (t * 2 + i / n) % 1;
            const x = -54 * f, y = 14 + 13 * f;
            if (tag === 11) rect(g, x, y, 14, 3, '#f8dbb6');
            else stamp(g, tag === 1 ? 'flame' : 'drop', color, x, y, 19 - f * 11, -2.2);
          }
          g.restore();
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
  280,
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
