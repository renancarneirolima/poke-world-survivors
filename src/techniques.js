// O tempo de ataque e o alvo são independentes da direção de caminhada.
function nearby(count = 1, o = p, reach = 440) {
  return en
    .filter((e) => e.hp > 0 && dist(o, e) < reach + e.r)
    .sort((l, r) => dist(l, o) - dist(r, o))
    .slice(0, count);
}
function heal(amount) {
  let hp = Math.min(p.max, p.hp + amount);
  if (hp === p.hp) return;
  numbers.push({ x: p.x, y: p.y - 22, age: 0, len: 0.58, c: '#abff7c', text: '+' + (hp - p.hp), dx: 0 });
  p.hp = hp;
}
function multiple(count, spacing, fn) {
  fn(0);
  for (let i = 1; i < count; i++) later(i * spacing, () => fn(i));
}
function act(key, target, echo = false) {
  let rank = levelOf(key);
  if (!rank) return;
  const skill = techniques[key],
    k = skill.k,
    up = !!p.evolved[key];
  let paired = recipeItems[key];
  let boost = trinkets[paired] ? 1 + 0.12 * p[paired] : 1;
  let size = areaScale() * (up ? 1.22 : 1),
    a = angle(p, target),
    one = true;
  const force = (21 + rank * 5 + p.lv * 0.9) * boostHit(key) * boost * (up ? 1.62 : 1) * (echo ? 0.5 : 1);
  function hit(e, mul = 1, crit = false) {
    if (!e || e.hp <= 0) return;
    damage(e, force * mul, k, crit, false, skill.tag);
    if (one && hasPath(key, 'surge')) explode(e.x, e.y, 48, force * 0.48, k, skill.tag);
    one = false;
    if (skill.tag <= 2) inflict(e, skill.tag);
    if (skill.tag === 4) inflict(e, 0, true);
    if (skill.tag === 9) e.chill = clock + 1.3;
  }
  function fire(dir = a, mul = 1, speed = 300, count = 1, r = 6, after = null, origin = p) {
    shoot(origin, dir, k, force * mul, speed, r * size, count);
    let b = shots.at(-1);
    b.icon = skill.icon;
    b.impact = (e) => {
      hit(e, mul, Math.random() < 0.1 + 0.05 * p.lens);
      if (after) after(e, b);
    };
    return b;
  }
  function circle(o, r, mul = 1, style = 'ring', after = null) {
    r *= size;
    effect(style, o, k, r, 0.37);
    for (let e of nearby(Infinity, o, r)) {
      hit(e, mul);
      if (after) after(e);
    }
  }
  function cut(dir = a, reach = 105, arc = 0.98, mul = 1, after = null) {
    const r = reach * size;
    effect('cut', p, k, r * 0.71, 0.26, dir, 19);
    for (let e of nearby(Infinity, p, r)) {
      let diff = dir - angle(p, e);
      if (Math.cos(diff) >= Math.cos(arc) || dist(p, e) < 29) {
        hit(e, mul);
        if (after) after(e);
      }
    }
  }
  function line(dir = a, len = 320, width = 12, mul = 1, after = null) {
    lineAttack(p, dir, len, width * size, k, (e) => {
      hit(e, mul);
      if (after) after(e);
    });
  }
  function mine(o, r, delay, mul = 1, style = 'ring', after = null) {
    let where = { x: o.x, y: o.y };
    effect('mark', where, k, r * size, delay);
    later(delay, () => circle(where, r, mul, style, after));
  }
  skill.cast({ key, rank, k, up, size, hit, fire, circle, cut, line, mine, target, a, echo });
  if (!echo && hasPath(key, 'echo'))
    later(0.28, () => {
      let t = nearest(p);
      if (t) act(key, t, true);
    });
}
function runTechniques(target) {
  if (!target) return;
  for (let key of Object.keys(p.moves)) {
    const move = techniques[key];
    if (!move || p.cooldowns[key] > clock) continue;
    const isFirst = key === opening();
    const delay =
      ((move.seconds * paceOf(key)) / (1 + 0.033 * (p.moves[key] - 1) + 0.007 * p.lv)) * (isFirst ? 0.84 : 1);
    p.cooldowns[key] = clock + delay;
    const cast = () => {
      let t = target.hp > 0 ? target : nearest(p);
      if (t && p.moves[key]) act(key, t);
    };
    if (!p.cast && (isFirst || !p.moves.basic)) attack(p, angle(p, target), delay, cast);
    else cast();
  }
}
function seedFoe(e, strong = false) {
  if (e.hp <= 0) return;
  e.bud = { until: clock + 2.65, next: e.bud?.next ?? clock + 0.48, strong };
}
function tickFoe(e) {
  const bud = e.bud;
  if (!bud) return;
  if (bud.until <= clock) {
    e.bud = null;
    return;
  }
  if (bud.next > clock) return;
  bud.next = clock + 0.55;
  damage(e, 7 + Math.floor(p.lv * 0.35), 0);
  if ((p.drain || 0) <= clock) {
    heal(1);
    p.drain = clock + 0.9;
  }
  if (bud.strong) {
    const other = nearby(5, e, 76).find((t) => t !== e && !t.bud);
    if (other) seedFoe(other);
  }
}
