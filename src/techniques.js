// O tempo de ataque e o alvo são independentes da direção de caminhada.
function nearby(count = 1, o = p, reach = 440) {
  return en
    .filter((e) => e.hp > 0 && dist(o, e) < reach + e.r && !mazeBlocks(e))
    .sort((l, r) => dist(l, o) - dist(r, o))
    .slice(0, count);
}
function heal(amount) {
  if (p.hp >= p.max || p.hp <= 0) return;
  p.pendingHeal = (p.pendingHeal || 0) + amount * rules().heal;
  amount = Math.floor(p.pendingHeal);
  p.pendingHeal -= amount;
  let hp = Math.min(p.max, p.hp + amount);
  if (hp === p.hp) return;
  popNumber(p, 'heal', hp - p.hp, '#abff7c', '+');
  p.hp = hp;
}
function multiple(count, spacing, fn) {
  if (!spacing) {
    for (let i = 0; i < count; i++) fn(i);
    return;
  }
  fn(0);
  for (let i = 1; i < count; i++) later(i * spacing, () => fn(i));
}
function act(key, target, echo = false) {
  return castAs(key, () => performTechnique(key, target, echo));
}
function performTechnique(key, target, echo, invoked) {
  const rank = invoked?.rank ?? levelOf(key);
  if (!rank) return;
  if (!invoked && !echo && key !== 'focus' && castCues[key]) sfx(...castCues[key]);
  // Um sorteio de Metronome usa o golpe escolhido sem alterar o inventário ou o dono das colisões.
  const source = invoked?.skill ?? techniques[key];
  const skill = key === 'dex_ivyCudgel' && p.pathLegend === 'ogerpon' ?
    { ...source, tag: p.maskType, k: paintType[p.maskType] } : source,
    k = skill.k,
    up = invoked?.up ?? !!p.evolved[key];
  const stats = invoked?.stats ?? attackStats(key, rank, up);
  if (p.talent && !echo && !invoked) familyKits.event('cast',key,stats,target);
  const size = stats.area,
    a = angle(p, target),
    force = stats.damage * (echo ? 0.5 : 1);
  function hit(e, mul = 1, crit = false, center = p, projectile = false, options = {}) {
    if (!e || e.hp <= 0) return;
    const d = force * mul;
    const color = options.k ?? k, tag = options.tag ?? skill.tag;
    if (!projectile && hasPath(key, 'trail')) pathPatch(key, e, d, color, tag, stats);
    pathHit(key, e, d, color, tag, crit, center, stats);
    if (options.status !== false) attackStatus(e, stats, d);
    const direction = projectile && Number.isFinite(center.angle) ? center.angle : angle(center, e);
    knockBack(e, direction, options.knockback ?? stats.knockback);
  }

  let shotIndex = 0;
  function fire(dir = a, mul = 1, speed = 300, count = 1, r = 6, after = null, origin = p, mirror = false) {
    if (!mirror && hasPath(key, 'rear')) fire(dir + Math.PI, mul, speed, count, r, after, origin, true);
    if (stats.speed > 30) speed = stats.speed * shotScale;
    if (Number.isFinite(stats.pierce)) count = stats.pierce;
    shoot(origin, dir, k, force * mul, speed, r * size, count);
    let b = shots.at(-1);
    b.icon = skill.icon;
    b.impact = (e) => {
      hit(e, mul, false, b, true);
      if (after) after(e, b);
    };
    return prepareShot(b, key, skill.tag, stats, shotIndex++, echo);
  }
  function circle(o, r, mul = 1, style = 'ring', after = null) {
    r *= size;
    hitProps(o.x, o.y, r);
    // A colisão de um projétil pode ocorrer depois do fim de castAs.
    effect(style, o, k, r, 0.37, 0, 6, key);
    if (hasPath(key, 'trail')) pathPatch(key, o, force, k, skill.tag, stats);
    for (let e of nearby(Infinity, o, r)) {
      hit(e, typeof mul === 'function' ? mul(e) : mul, false, o);
      if (after) after(e);
    }
  }
  function cut(dir = a, reach = 105, arc = 0.98, mul = 1, after = null, outer = false) {
    if (!outer && hasPath(key, 'twin')) cut(Math.PI - dir * 0.8, reach * 1.65, arc, mul, after, true);
    const r = reach * size;
    for (let i = -1; i <= 1; i++) {
      const dirHit = dir + i * arc * 0.68;
      sliceProps(p.x, p.y, p.x + Math.cos(dirHit) * r, p.y + Math.sin(dirHit) * r, r * 0.24);
    }
    effect('cut', p, k, r * 0.71, 0.26, dir, 19);
    for (let e of nearby(Infinity, p, r)) {
      if (outer && dist(p, e) < r * 0.55) continue;
      let diff = dir - angle(p, e);
      if (Math.cos(diff) >= Math.cos(arc) || dist(p, e) < 29) {
        hit(e, mul);
        if (after) after(e);
      }
    }
  }
  function line(dir = a, len = 320, width = 12, mul = 1, after = null, repeat = false) {
    if (!repeat) {
      if (hasPath(key, 'halo')) return fire(dir, mul, 220, 1, width, after);
      if (hasPath(key, 'rear')) line(dir + Math.PI, len, width, mul, after, true);
      if (hasPath(key, 'boomerang')) later(0.5, () => line(dir, len, width, mul, after, true));
    }
    let split = hasPath(key, 'split');
    sliceProps(p.x, p.y, p.x + len * Math.cos(dir), p.y + len * Math.sin(dir), width * size);
    lineAttack(p, dir, len, width * size, k, (e) => {
      if (split) {
        split = false;
        splitOnHit(
          {
            x: e.x,
            y: e.y,
            angle: dir,
            k,
            d: force * mul,
            element: skill.tag,
            spec: stats,
            icon: skill.icon,
          },
          e,
        );
      }
      hit(e, mul);
      if (after) after(e);
    });
  }

  function mine(o, r, delay, mul = 1, style = 'ring', after = null) {
    const dir = angle(p, o);
    if (hasPath(key, 'halo')) return fire(dir, mul, 210, 1, r * 0.35, after);
    if (hasPath(key, 'split')) {
      const first = after;
      let divided = false;
      after = (e) => {
        if (!divided)
          splitOnHit(
            {
              x: e.x,
              y: e.y,
              angle: dir,
              k,
              d: force * mul,
              element: skill.tag,
              spec: stats,
              icon: skill.icon,
            },
            e,
          );
        divided = true;
        first?.(e);
      };
    }
    let where = { x: o.x, y: o.y };
    effect('mark', where, k, r * size, delay);
    later(delay, () => circle(where, r, mul, style, after));
  }
  if (!invoked && !echo) curses.cast();
  skill.cast({
    key,
    rank,
    stats,
    amount: stats.amount,
    duration: stats.duration,
    k,
    up,
    size,
    hit,
    fire,
    circle,
    cut,
    line,
    mine,
    target,
    a,
    echo,
  });
  if (!invoked && !echo)
    echoCast(key, () => {
      let t = nearest(p);
      if (t) act(key, t, true);
    });
}
// A distância que libera o golpe também define a área de impacto.
// Projéteis e golpes de preparação (como Focus Punch) mantêm a mira geral.
const meleeReach = {
  vine: 152,
  drum: 136,
  tail: 96,
  spin: 34,
  shell: 76,
  thrash: 96,
  blade: 66,
  kick: 64,
  lariat: 86,
};
const fixedReach = { quick: 218, crunch: 186, mach: 212, charge: 300, liquidation: 285 };
function moveReach(key, stats) {
  const custom = extraMoves[key]?.reach;
  if (custom != null) return typeof custom === 'function' ? custom(stats, !!p.evolved[key]) : custom;
  if (key === 'sniper') return 280 * unitScale;
  if (key === 'sucker') return ((p.evolved.sucker ? 36 : 22) * unitScale + (p.r || 0)) * stats.area;
  if (key === 'self') return (p.evolved.self ? 164 : 128) * stats.area;
  if (key === 'lariat' && hasPath(key, 'twin')) return 86 * 1.65 * stats.area;
  if (key === 'turn') return unitScale * (Math.min(84, stats.speed * 0.14) + 24);
  if (key === 'tail' && p.evolved.tail) return 108 * stats.area;
  if (key === 'blade' && p.evolved.blade) return 76 * stats.area;
  if (key === 'shell' && p.evolved.shell) return fixedReach.liquidation;
  if (fixedReach[key]) return fixedReach[key];
  let reach = meleeReach[key];
  if (!reach) return Infinity;
  if (key === 'drum' && !p.evolved.drum && p.drumBeat === 2) reach *= 1.35;
  return reach * stats.area;
}
function closeTarget(preferred, range) {
  if (preferred?.hp > 0 && dist(preferred, p) < range + preferred.r) return preferred;
  // A prioridade de um chefe distante não pode impedir os golpes de defesa.
  if (range === Infinity) return nearest(p);
  let best = null,
    shortest = Infinity;
  for (const foe of en) {
    if (foe.hp <= 0) continue;
    const d = dist(foe, p);
    if (d < range + foe.r && d < shortest) {
      shortest = d;
      best = foe;
    }
  }
  return best;
}
function runTechniques(target) {
  if (p.moving || p.standingSince === undefined) p.standingSince = clock;
  for (let key of Object.keys(p.moves)) {
    const move = techniques[key];
    if (!move || p.cooldowns[key] > clock) continue;
    if (p.manualLunges && (key === 'quick' || key === 'turn')) continue;
    if (!target && key !== 'sniper' && extraMoves[key]?.reach == null) {
      if (key === 'morningSun' || (key === 'roost' && !p.evolved[key] && !p.moving)) {
        p.cooldowns[key] = clock + attackStats(key).cooldown;
        act(key, p);
      }
      continue;
    }
    const stats = attackStats(key),
      range = moveReach(key, stats);
    const selected = range === Infinity ? target : closeTarget(target, range);
    if (!selected) continue;
    const isFirst = key === opening();
    const delay = stats.cooldown * (key === 'mach' && p.moving && !p.evolved[key] ? 0.7 : 1);
    p.cooldowns[key] = clock + delay;
    const cast = () => {
      if (!p.moves[key]) return;
      const t = closeTarget(selected, range);
      if (t) act(key, t);
      else p.cooldowns[key] = clock;
    };
    if (!p.cast && (isFirst || !p.moves.basic)) attack(p, angle(p, selected), delay, cast, key);
    else cast();
  }
}
function seedFoe(e, strong = false) {
  if (e.hp <= 0) return;
  const s = attackStats('leech');
  e.bud = {
    until: clock + s.time,
    next: e.bud?.next ?? clock + 0.5,
    power: s.damage * s.power * 0.5,
    strong,
  };
}
function tickFoe(e) {
  const bud = e.bud;
  if (!bud) return;
  if (bud.until <= clock) {
    e.bud = null;
    return;
  }
  if (bud.next > clock) return;
  bud.next += 0.5;
  const before = e.hp;
  e.draining = true;
  damage(e, bud.power, 0);
  e.draining = false;
  healFromHit('leech', before - Math.max(0, e.hp), 0.5);
  if (bud.strong) {
    const other = nearby(5, e, 76).find((t) => t !== e && !t.bud);
    if (other) seedFoe(other);
  }
}
