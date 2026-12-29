// Talentos de inverno. Os efeitos locais usam os campos da sala atual, sem
// transportar os sinos, as paredes ou os presentes ao trocar de ambiente.
;(() => {
  const { add, pulse, power } = familyKits;
  const countdown = (t, dt) => t <= dt + 1e-8 ? 0 : t - dt;
  const phase = (a, b) => p.form ? b : a;
  const meter = (g, amount, ink) => {
    rect(g, p.x - 15, p.y + 16, 30, 5, '#112039');
    rect(g, p.x - 14, p.y + 17, Math.round(28 * clamp(amount, 0, 1)), 3, ink);
  };
  const icicle = (g, x, y, size = 1) => {
    rect(g, x - 5 * size, y - 8 * size, 10 * size, 10 * size, '#437ebd');
    rect(g, x - 4 * size, y - 9 * size, 8 * size, 8 * size, '#91dbff');
    rect(g, x - 3 * size, y - 9 * size, 5 * size, 2 * size, '#f1fcff');
    rect(g, x - 3 * size, y - 6 * size, 2 * size, 2 * size, '#fff');
  };
  function put(key, at, radius, life, strike, opts) {
    return earlyField(key, 5, null, at, radius * unitScale, life, strike, {
      lineTrait: true, sweep: true, ...opts,
    });
  }
  function strike(e, strength, type, center, push = 0) {
    if (e.hp <= 0 || mazeBlocks(e)) return false;
    damage(e, attackPower() * power(strength), paintType[type], false, false, type);
    if (push) knockBack(e, angle(center, e), push);
    return e.hp > 0;
  }
  function splash(at, reach, type, amount, callback, push = 0, grow = .28) {
    const r = reach * areaScale();
    put('winterWave', at, r, grow + .05, (e, z) => {
      if (strike(e, amount, type, z, push)) callback?.(e);
    }, {
      motion(z, t) { z.r = z.radius * Math.min(1, t / grow); },
      paint(g, z) {
        const drift = (clock - z.born) * 2;
        const n = lightEffects() ? 12 : 22;
        for (let j = 0; j < n; j++) {
          const a = drift + TAU * j / n, x = z.x + z.r * Math.cos(a), y = z.y + z.r * Math.sin(a);
          if (type === 9) icicle(g, x, y);
          else stamp(g, type === 17 ? 'gem' : 'star', paintType[type], x, y, j % 2 ? 9 : 14);
        }
      },
    });
    burst(at.x, at.y, paintType[type], r * unitScale, 9);
  }

  function sackSize() { return Math.min(80, 16 + p.lv * 2); }
  function present(s) {
    const healBox = s.presents > 0 && (p.moveFields || []).filter(z => z.gift && !z.dead && clock < z.until).length < 3;
    if (s.presents) s.presents--;
    const enemies = healBox ? [] : earlyTargets(12, 150 * unitScale);
    const at = enemies.length ? { ...movePoint(earlyAim(enemies)) }
      : offsetAt(p, TAU * runRandom(), (healBox ? 18 + 16 * runRandom() : 28 + 122 * runRandom()) * unitScale);
    const d = runRandom();
    const radius = d < .45 ? 17 : d < .88 ? 23 : 33;
    const powerBox = d < .45 ? .8 : d < .88 ? 1.3 : 2.2;
    const flight = healBox ? .5 : .75;
    put('winterTreat', at, 12, flight + (healBox ? 14 : .1), null, {
      gift: healBox, startHit: Infinity,
      motion(z, t) {
        if (t < flight) return;
        if (!healBox) {
          z.dead = true;
          pulse(z, radius * areaScale(), 10, attackPower() * powerBox * 13);
        } else if (p.hp > 0 && p.hp < p.max && dist(p, z) <= z.r + p.r) {
          z.dead = true;
          heal(.08 * p.max);
          burst(z.x, z.y, 0, 44, 10);
        }
      },
      paint(g, z) {
        const lift = Math.max(0, 1 - (clock - z.born) / flight);
        rect(g, z.x - 8, z.y, 16, 4, '#17183377');
        stamp(g, 'winterGift', healBox ? 0 : 1, z.x, z.y - 7 - 110 * lift, healBox ? 24 : radius);
        if (healBox) stamp(g, 'heart', 1, z.x, z.y - 24 - 110 * lift, 12);
      },
    });
  }
  add('delibird', 'Saco de presentes', {
    start(s) { s.kos = s.boxes = s.wait = 0; },
    kill(s) {
      if (s.boxes || ++s.kos < sackSize()) return;
      s.boxes = Math.min(20, Math.floor(9 + (p.lv - 1) * .3));
      s.presents = p.lv >= 20 ? 2 : 1;
      s.kos = s.wait = 0;
    },
    tick(s, dt) {
      if (!s.boxes) return;
      s.wait -= dt;
      while (s.wait <= 0 && s.boxes > 0) {
        present(s);
        s.boxes--;
        s.wait += .13;
      }
    },
    paint(s, g) { meter(g, s.boxes ? 1 : s.kos / sackSize(), '#fb756a'); },
    note(s) { return s.boxes ? s.boxes + ' presentes a caminho' : s.kos + '/' + sackSize() + ' nocautes'; },
  });

  function trail(s, gap, draw) {
    if (!s.dx || s.dx > 80) return;
    const a = Math.atan2(s.py - p.y, s.px - p.x);
    s.distance += s.dx;
    while (s.distance >= gap) {
      s.distance -= gap;
      draw(offsetAt(p, a, s.distance * unitScale));
    }
  }
  function starTrack(at) {
    put('antlerStar', at, 9, 2.4, (e, z) => {
      if (e.antlerSleep > clock || mazeBlocks(e)) return;
      e.antlerSleep = clock + 1.1;
      if (strike(e, 2.5, 13, z) && !e.big) e.sleepUntil = Math.max(e.sleepUntil || 0, clock + 1.5);
    }, {
      interval: 1.1,
      paint(g, z) { stamp(g, 'star', 3, z.x, z.y, 6 + 7 * Math.min(1, z.until - clock)); },
    });
  }
  add('stantler', 'Galhadas psíquicas', {
    start(s) { s.kos = s.ward = s.distance = 0; s.px = p.x; s.py = p.y; },
    cast(s, key) { if (key === 'dex_psyshieldBash') s.ward = 2.6; },
    hit(s, key, e) { s.bash = key === 'dex_psyshieldBash' ? e : null; s.at = clock; },
    kill(s, e, type) {
      if (!p.form && type === 13 && s.bash === e && s.at === clock && s.kos < 45) s.kos++;
      s.bash = null;
    },
    tick(s, dt) {
      s.ward = countdown(s.ward, dt);
      s.stats.guard = s.ward ? phase(.94, .9) : 1;
      s.stats.armor = s.ward ? phase(2, 3) : 0;
      if (p.form && !p.hidden) trail(s, 10, starTrack);
      s.px = p.x;
      s.py = p.y;
    },
    paint(s, g) {
      if (s.ward) stamp(g, 'shield', 3, p.x + 17, p.y - 10, 17);
    },
    note(s) { return p.form ? 'Rastro de sono' : s.kos + '/45 nocautes com Psyshield Bash'; },
  });

  function frost(share) {
    const f = p.form;
    splash(p, [66, 80, 96][f], 9, [9, 15, 22][f] * share,
      e => freezeFoe(e, [1.2, 1.5, 1.8][f]));
  }
  add('vanillite', 'Geada', {
    start(s) { s.cold = s.scan = s.near = s.next = 0; s.echoes = []; },
    room(s) { s.echoes = []; s.next = s.scan = 0; },
    cast(s, key, stats, target) {
      if (p.form === 2) s.echoes.push({ key, target, delay: .24 });
    },
    tick(s, dt) {
      for (let i = s.echoes.length - 1; i >= 0; i--) {
        const q = s.echoes[i];
        if ((q.delay -= dt) > 0) continue;
        s.echoes.splice(i, 1);
        if (p.moves[q.key]) act(q.key, q.target?.hp > 0 ? q.target : nearest(p) || q.target, true);
      }
      if (s.next && !(s.next = countdown(s.next, dt))) frost(.6);
      if ((s.scan -= dt) <= 0) {
        s.near = 0;
        s.scan += .25;
        const r = [50, 58, 68][p.form] * unitScale * areaScale();
        for (const e of en) {
          if (e.hp > 0 && dist(e, p) <= r && !mazeBlocks(e) && ++s.near >= 4 + p.form) break;
        }
      }
      s.cold += (4 + 3.2 * s.near) * dt;
      if (s.cold >= 100) {
        s.cold = 0;
        frost(1);
        if (p.form === 2) s.next = .4;
      }
    },
    paint(s, g) { meter(g, s.cold / 100, '#a5ecff'); },
    note(s) { return 'Frio ' + Math.floor(s.cold) + '% · ' + (p.form === 2 ? 'Eco duplo' : 'Congela ao encher'); },
  });
  function toll(bells, bell, raw) {
    const links = bells.filter(z => z !== bell && dist(z, bell) <= phase(84, 96) * unitScale).length;
    const radius = phase(26, 32) * (1 + .12 * links) * areaScale();
    const strength = (raw ? raw * .6 / power(1) : attackPower() * phase(3, 4.5)) * (1 + links * .4);
    pulse(bell, radius, raw ? 10 : 13, strength);
    bell.tone = .32;
  }
  add('chingling', 'Coro de sinos', {
    start(s) { s.bells = []; s.wait = 0; },
    room(s) { s.bells = []; s.wait = 0; },
    cast(s, key, stats) {
      const bells = s.bells;
      if (!s.wait && !p.hidden) {
        s.wait = 1.2;
        let b = bells.find(z => dist(z, p) < 24 * unitScale);
        if (!b) {
          if (bells.length >= phase(3, 4)) bells.shift();
          b = { x: p.x, y: p.y };
          bells.push(b);
        }
        b.ttl = phase(8, 10);
        b.next = 1;
        toll(bells, b);
      }
      if (key === 'dex_uproar') for (const b of bells) toll(bells, b, stats.damage);
    },
    tick(s, dt) {
      s.wait = countdown(s.wait, dt);
      for (let i = s.bells.length - 1; i >= 0; i--) {
        const b = s.bells[i];
        b.tone -= dt;
        if ((b.ttl -= dt) <= 0) s.bells.splice(i, 1);
        else if ((b.next -= dt) <= 0) {
          toll(s.bells, b);
          b.next += 1;
        }
      }
    },
    paint(s, g) {
      for (const [i, b] of s.bells.entries()) {
        for (let j = 0; j < i; j++) {
          const q = s.bells[j];
          if (dist(b, q) > phase(84, 96) * unitScale) continue;
          for (let t = 1; t < 16; t++)
            rect(g, b.x + (q.x - b.x) * t / 16, b.y + (q.y - b.y) * t / 16 - 8, 3, 3, '#fff4b688');
        }
        const x = Math.round(b.x), y = Math.round(b.y - 11 - Math.max(0, b.tone) * 16);
        rect(g, x - 5, y - 5, 10, 11, '#733b45');
        rect(g, x - 3, y - 7, 6, 11, '#f6b941');
        rect(g, x - 7, y + 2, 14, 3, '#ffe479');
        rect(g, x - 3, y - 5, 2, 4, '#fff2c6');
        rect(g, x - 2, y + 5, 4, 4, '#c05149');
      }
    },
    note(s) { return s.bells.length + '/' + phase(3, 4) + ' sinos · Uproar ressoa em todos'; },
  });

  function iceTrack(at) {
    put('skate', at, 13, 5, (e, z) => {
      if (e.skatingUntil > clock || mazeBlocks(e)) return;
      e.skatingUntil = clock + .5;
      if (strike(e, 2.5, 9, z)) slowFoe(e, 1, .35);
    }, {
      interval: .5,
      paint(g, z) {
        rect(g, z.x - 12, z.y - 4, 24, 9, '#6fbdea77');
        rect(g, z.x - 8, z.y - 7, 16, 13, '#bceafd70');
        rect(g, z.x - 4, z.y - 4, 9, 3, '#fff9');
      },
    });
  }
  function sneeze() {
    const foe = nearest(p);
    const dir = foe ? angle(p, foe) : p.angle;
    const scale = areaScale(), reach = phase(72, 96) * scale, width = phase(15, 19) * scale;
    const hit = new WeakSet();
    for (let j = 1; j <= 6; j++) {
      const point = offsetAt(p, dir, unitScale * reach * j / 6);
      if (p.form) iceTrack(point);
      put('sneeze', point, width * (.65 + j * .10), .35, (e, z) => {
        if (hit.has(e)) return;
        hit.add(e);
        if (strike(e, phase(14, 26), 9, p, 40)) freezeFoe(e, phase(1.6, 2.2));
      }, {
        delay: .016 * j, endHit: clock + .14,
        paint(g, z) {
          for (const side of [-1, 0, 1]) {
            const at = offsetAt(z, dir + side * Math.PI / 2, (clock - z.born) * z.r * 2);
            icicle(g, at.x, at.y, .7 + .11 * j);
          }
        },
      });
    }
  }
  add('cubchoo', 'Espirro gelado', {
    start(s) { s.fill = .4; s.distance = s.skate = s.stop = 0; s.px = p.x; s.py = p.y; },
    tick(s, dt) {
      s.fill += dt * (sky?.id === 'snow' ? 1.5 : 1) / phase(9, 7);
      if (s.fill >= 1) {
        s.fill -= 1;
        sneeze();
      }
      if (!p.form) return;
      if (s.dx > 0) {
        s.stop = 0;
        s.skate += dt;
        trail(s, 16, iceTrack);
      } else if ((s.stop += dt) >= .25) s.skate = 0;
      s.stats.speed = 4 * Math.min(3, Math.floor(s.skate / .45));
      s.px = p.x;
      s.py = p.y;
    },
    paint(s, g) { meter(g, s.fill, '#93cef9'); },
    note(s) { return 'Espirro ' + Math.floor(s.fill * 100) + '%' + (p.form ? ' · Patinação +' + (s.stats.speed || 0) : ''); },
  });

  add('cetoddle', 'Bola de neve', {
    start(s) { s.snow = s.burst = 0; },
    cast(s, key, stats) {
      if (key !== 'dex_iceSpinner') return;
      stats.damage *= 1 + s.snow * phase(1.2, 1.6);
      stats.area *= 1 + .5 * s.snow;
      if (s.snow >= 1) {
        s.burst = .2;
        s.blast = stats.damage * .6 / (power(1) * Math.max(.01, attackPower()));
      }
      s.snow = 0;
    },
    tick(s, dt) {
      const snowing = sky?.id === 'snow';
      s.snow = Math.min(1, s.snow + s.dx * (snowing ? 2 : 1) / phase(230, 260));
      s.stats.might = snowing ? phase(.12, .2) : 0;
      if (s.burst && !(s.burst = countdown(s.burst, dt)))
        splash(p, phase(38, 52), 9, s.blast, null, 130, .15);
    },
    paint(s, g) {
      if (s.snow > .08) {
        const at = offsetAt(p, p.angle + Math.PI, p.r + 11);
        const r = 3 + Math.round(10 * s.snow);
        rect(g, at.x - r, at.y - r - 2, r * 2, r * 1.5, '#61aee5');
        rect(g, at.x - r * .65, at.y - r * 1.4, r * 1.3, r * 2, '#e9fbff');
        rect(g, at.x - r, at.y - r * .9, r * 2, r, '#c2ebff');
      }
      meter(g, s.snow, '#a2f4ff');
    },
    note(s) { return 'Ice Spinner · ' + Math.round(s.snow * 100) + '% de neve'; },
  });

  function iceWall(source) {
    const foe = source?.x != null ? source : nearest(p);
    const dir = foe && dist(foe, p) < 150 * unitScale ? angle(p, foe) : p.angle;
    const point = offsetAt(p, dir, phase(30, 40) * unitScale);
    const half = phase(1, 2);
    for (let j = -half; j <= half; j++) {
      const block = offsetAt(point, dir + Math.PI / 2, 13 * j * unitScale);
      put('bergWall', block, 9, phase(6, 8), (e, z) => {
        if (e.iceWallHit > clock || mazeBlocks(e)) return;
        e.iceWallHit = clock + .5;
        if (strike(e, phase(2, 3.5), 9, p, 80)) slowFoe(e, .8, .5);
      }, {
        interval: .5,
        motion(z) {
          for (let i = shots.length - 1; i >= 0; i--) {
            const b = shots[i];
            if (b.bad && dist(z, b) <= z.r + b.r) shots.splice(i, 1);
          }
        },
        paint(g, z) { icicle(g, z.x, z.y, 2.4); icicle(g, z.x + 5, z.y - 15, 1.4); },
      });
    }
  }
  add('bergmite', 'Fortaleza de gelo', {
    start(s) { s.plates = s.grow = s.shed = 0; },
    cast(s, key, stats) { if (key === 'dex_bodyPress') stats.damage *= 1 + .12 * s.plates; },
    hurt(s, d, attacker) {
      if (!s.plates || s.shed || p.hp <= 0) return;
      s.plates--;
      s.shed = 1.5;
      iceWall(attacker);
    },
    tick(s, dt) {
      s.shed = countdown(s.shed, dt);
      s.grow += dt;
      if (s.grow >= phase(5, 4)) {
        s.grow -= phase(5, 4);
        if (s.plates < phase(3, 5)) s.plates++;
        else iceWall();
      }
      s.stats.armor = .6 * s.plates;
      s.stats.guard = 1 - .03 * s.plates;
    },
    paint(s, g) {
      for (let j = 0; j < s.plates; j++) {
        const at = offsetAt(p, clock + TAU * j / s.plates, p.r + 9);
        icicle(g, at.x, at.y - 6, .9);
      }
    },
    note(s) { return s.plates + '/' + phase(3, 5) + ' placas · +' + 12 * s.plates + '% em Body Press'; },
  });
  function quarkLimit() { return Math.min(60, 14 + 1.5 * (p.lv - 1)); }
  function quarkStat() {
    const stats = [
      ['speed', 20, 'Velocidade', (p.pace + passiveStat('speed') + legendBonus('speed')) / 5.5 + (p.scarf || 0)],
      ['might', .30, 'Dano', (attackPower() - 1) / .10],
      ['cooldown', -.18, 'Recarga', (1 - paceOf()) / .08],
      ['area', .30, 'Área', (areaScale() - 1) / .10],
    ];
    return stats.reduce((best, c) => c[3] > best[3] + 1e-9 ? c : best);
  }
  add('ironBundle', 'Motor quântico', {
    start(s) { s.charge = s.on = s.rest = 0; },
    collect(s, kind) {
      if (s.rest) return;
      const gain = kind === 'xp' ? 1 : 4;
      if (s.on) {
        const extra = Math.min(gain * .08, 3 - s.extension);
        s.extension += extra;
        s.on += extra;
        return;
      }
      s.charge += gain;
      if (s.charge < quarkLimit()) return;
      const [key, value, label] = quarkStat();
      s.stats[key] = value;
      s.boost = label;
      s.charge = s.extension = 0;
      s.on = 7;
      splash(p, 60, 9, 14, e => slowFoe(e, 2, .4), 160, .22);
    },
    tick(s, dt) {
      s.rest = countdown(s.rest, dt);
      if (s.on && !(s.on = countdown(s.on, dt))) {
        s.rest = 10;
        s.stats = {};
      }
    },
    paint(s, g) {
      meter(g, s.rest ? 1 - s.rest / 10 : s.on ? s.on / (7 + s.extension) : s.charge / quarkLimit(),
        s.rest ? '#939aae' : s.on ? '#f9ec51' : '#66efff');
      if (s.on) for (let i = -1; i <= 1; i += 2)
        stamp(g, 'spark', 2, p.x + 18 * i, p.y - 5 + Math.sin(clock * 17) * 5, 16);
    },
    note(s) {
      return s.on ? s.boost + ' · ' + Math.ceil(s.on) + ' s' : s.rest ? 'Resfriando · ' + Math.ceil(s.rest) + ' s'
        : s.charge + '/' + Math.ceil(quarkLimit()) + ' de carga';
    },
  });

  const trick = time => e => setModifier(e, { status: 'mark', time, power: .2 });
  add('bonsly', 'Imitação', {
    start(s) { s.still = s.rest = s.posed = 0; s.posing = false; },
    guard(s, damage) { return s.posing ? 0 : damage; },
    tick(s, dt) {
      s.rest = countdown(s.rest, dt);
      s.still = s.dx || p.moving || p.hidden || p.dash || p.lunge ? 0 : s.still + dt;
      if (s.posing) {
        if (s.still) s.posed = Math.min(2.4, s.posed + dt * (s.wet ? 2 : 1));
        if (s.still && s.posed < 2.4 - 1e-8) {
          p.inv = Math.max(p.inv || 0, .08);
          return;
        }
        s.posing = false;
        s.rest = 9;
        p.inv = Math.max(.35, p.inv || 0);
        splash(p, 52, 17, 15 * (1 + 1.6 * s.posed / 2.4), trick(5), 190, .14);
        return;
      }
      if (s.rest || s.still < phase(.45, .55)) return;
      if (!p.form) {
        splash(p, 56, 17, 3, trick(4), 0, .3);
        s.rest = 7;
      } else {
        s.wet = sky?.id === 'rain';
        s.posing = true;
        s.poseAt = clock;
        s.posed = 0;
        p.inv = Math.max(p.inv || 0, .08);
      }
    },
    paint(s, g) {
      if (s.posing) {
        meter(g, s.posed / 2.4, '#8adb6b');
        for (const side of [-1, 1]) stamp(g, 'leaf', 0, p.x + 13 * side, p.y - 14, 14, side * .65);
      } else if (s.rest) meter(g, 1 - s.rest / phase(7, 9), '#ceaa82');
    },
    note(s) {
      return s.posing ? 'Camuflado · mova-se para atacar' : s.rest ? 'Recarga · ' + Math.ceil(s.rest) + ' s' :
        p.form ? 'Fique parado para se camuflar' : 'Fique parado para usar Lágrimas Falsas';
    },
  });
})();
