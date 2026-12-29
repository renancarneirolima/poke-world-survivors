// Só a família escolhida recebe estado. O registro fica fora do save e dos
// snapshots de sala, que mantêm apenas os contadores da partida.
const familyKits = (() => {
  const registry = new Map();
  function add(key, name, events) {
    if (registry.has(key)) throw Error('Mecânica duplicada em ' + key);
    registry.set(key, { ...events, name });
  }
  function start() {
    if (playback && !playback.run?.speciesRevision) return;
    const key = partners.refKey() || ({ 138:'omanyte', 142:'aerodactyl' })[p.id];
    if (!registry.has(key)) return;
    const s = p.talent = { key, stats:{}, dx:0, x:p.x, y:p.y };
    registry.get(key).start?.(s);
  }
  function tick(dt) {
    const s = p.talent;
    // Teleportes e trocas de sala não rendem distância para carregar golpes.
    const delta = Math.hypot(p.x-s.x,p.y-s.y) / unitScale;
    s.dx = delta <= 1200 * dt ? delta : 0;
    s.x = p.x;
    s.y = p.y;
    if (!transit && p.hp > 0) registry.get(s.key).tick?.(s,dt);
  }
  function event(type, ...args) {
    const s = p.talent;
    return s && registry.get(s.key)[type]?.(s,...args);
  }
  function guard(d, attacker, source) {
    const amount = event('guard',d,attacker,source) ?? d;
    return amount * (p.talent.stats.guard ?? 1);
  }
  function summary() {
    const s = p.talent;
    if (!s) return '';
    const entry = registry.get(s.key);
    return '<div class="perk-summary"><span><b>' + entry.name + '</b> ' +
      (entry.note?.(s) || '') + '</span></div>';
  }
  // Proporções em unidades de campo, como nas fichas de dano. Os efeitos
  // não reutilizam pathHit, evitando realimentar o golpe que os disparou.
  const power = (n) => n * (1 + 0.04 * (p.lv - 1));
  function pulse(at, radius, tag, amount, after, push = 0) {
    const r = radius * unitScale;
    effect('ring', at, paintType[tag], r, .32);
    burst(at.x, at.y, paintType[tag], r, 10);
    for (const e of en) {
      if (e.hp <= 0 || dist(at,e) > r + e.r || mazeBlocks(e)) continue;
      if (amount) damage(e,power(amount),paintType[tag],false,false,tag);
      if (e.hp > 0) {
        if (push) knockBack(e, angle(at,e), push);
        after?.(e);
      }
    }
  }
  function shards(count,tag,amount,speed) {
    for (let i=0;i<count;i++) {
      const dir = p.angle + i * TAU / count, k = paintType[tag];
      shoot(p, dir, k, power(amount), speed*unitScale, 5*unitScale, 1);
      const b = shots.at(-1);
      b.len = .95;
      b.element = tag;
      b.icon = 'gem';
      b.impact = (e) => damage(e,b.d,k,false,false,tag);
      b.drawMachine = (g,v) => stamp(g,'gem',k,v.x,v.y,16,v.age*6);
    }
  }
  return { add, start, tick, event, guard, summary, pulse, shards, power, keys: () => [...registry.keys()] };
})();
