// Isola as colisões de variação aleatória, afinidades e passivos.
module.exports = (run) => run(`
function hitProps() {}
function sliceProps() {}
function burst() {}
function popNumber() {}
function damage(e, d, k, crit, special, tag = k) {
  assert(Number.isFinite(d) && d > 0, 'Potência inválida em ' + current);
  e.hits.push({ d, tag, at: clock });
  e.hp -= d;
}
let current;
function setup(id, rank = 1, path = 0) {
  const key = current = 'dex_' + id;
  clock = 0; W = 940; H = 460; starter = 1; difficulty = 0; sky = null;
  shots = []; delayed = []; effects = []; links = []; wisps = [];
  resetStreams(3671);
  p = { x:0, y:0, r:12, angle:Math.PI, form:2, id:6, lv:28, pace:0, power:1, hp:66, max:100,
    moves:{ [key]:rank }, mods:{}, cooldowns:{}, evolved:{}, buffs:{}, training:true };
  if (rank >= 4) p.mods[key] = [pathsByMove[key][0][path][0]];
  if (rank >= 7) p.mods[key].push(pathsByMove[key][1][path][0]);
  en = Array.from({ length:6 }, (_, i) => ({ uid:i+1, hp:1e6, max:1e6, r:12, x:58+i*55, y:0, types:[], hits:[] }));
  return key;
}
function step(n) {
  for (let i = 0; i < n; i++) {
    clock += 1/90;
    tickActions(1/90);
    project(1/90);
  }
}
function castNow() { act(current, en[0]); }
const idsToTest = extraKeys().filter(k => ['legend', 'winter'].includes(extraMoves[k].group));
assert.equal(idsToTest.length,58);
for (const key of idsToTest) {
  for (const side of [0,1]) {
    setup(extraMoves[key].id, extraMoves[key].maxLevel, side);
    castNow();
    step(35);
    forget(key);
    assert(!p.legendBuffs?.[key] && !p.legendShield && !p.lunge, key);
    for (const items of [shots, delayed, p.moveFields, p.ongoingMoves, p.patches, p.nextLunges])
      assert(!items?.length, key);
    const before = en.map(e => e.hits.length);
    step(45);
    assert.deepEqual(en.map(e => e.hits.length), before, key);
  }
}
setup('hail');
castNow(); step(30);
assert(!en[0].hits.length);
step(51);
assert.deepEqual(en.map(e => e.hits.length), [1,1,0,0,0,0]);
setup('bodyPress');
castNow(); step(8);
assert(p.lift > 0 && !en[0].hits.length);
forget(current);
assert.equal(p.lift,0);
setup('telekinesis');
en[1].big = true;
castNow(); step(28);
assert(en[0].flyLift > 0 && !en[1].flyLift);
forget(current);
assert.equal(en[0].flyLift,0);
setup('chillingWater');
castNow(); step(12);
assert.equal(shots.length, 4);
assert(shots.every((b,i) => i === 0 || Math.hypot(b.vx,b.vy) > Math.hypot(shots[i-1].vx,shots[i-1].vy)));
assert(p.x < 0 && !p.inv);
step(8);
assert(Math.abs(p.x + 60) < 1e-7);
setup('mirrorShot');
en[0].chill = 1;
castNow(); step(52);
assert.deepEqual(en.map(e => e.hits.length), [1,1,1,0,0,0]);
assert(Math.abs(en[0].hits[0].d / en[1].hits[0].d - 1.3) < 1e-6);
setup('psyshieldBash');
en[0].sleepUntil = 1;
castNow(); step(29);
assert(Math.abs(en[0].hits[0].d / en[1].hits[0].d - 1.6) < 1e-6);
setup('rockThrow', 8);
castNow(); step(91);
assert.deepEqual(en.map(e => e.hits.length), [1,1,0,0,0,0]);
setup('roarOfTime');
castNow(); step(105);
assert.equal(en[0].hits.length,1);
step(68);
assert.equal(en[0].hits.length,2);
assert(en[0].frozen < clock);
setup('darkVoid');
castNow(); step(162);
assert(en[0].sleepUntil > clock);
assert.equal(en[0].hits.length,1);
setup('lunarBlessing', 4, 0);
castNow(); assert.equal(p.hp,66);
castNow(); assert.equal(p.hp,72);
setup('snowscape');
castNow(); assert.equal(p.moveFields.length,12);
setup('metalBurst',4,0);
p.receivedHits = 8;
castNow();
assert.equal(shots.length,attackStats(current).amount + 6);
assert.equal(legendBonus('armor'),4);
const first = en[0].hits[0].d;
castNow();
assert(Math.abs(first / en[0].hits[1].d - 3.1) < 1e-6);
forget(current);
assert.equal(p.receivedHits,0);
assert.equal(legendBonus('armor'),0);
setup('present');
resetStreams(8);
castNow(); step(48);
const giftAt = p.moveFields.find(z => z.gift);
assert(giftAt);
assert.equal(p.hp,66);
p.x = giftAt.x; p.y = giftAt.y;
step(4);
assert.equal(p.hp,74);
assert(!p.moveFields.find(z => z.gift));
setup('crushGrip');
en[0].max = 3e6;
en[1].hp = 2e6;
en[1].max = 2e6;
en[1].elite = true;
castNow(); step(110);
assert.equal(en[0].hits.length,0);
assert.equal(en[1].hits.length,5);
assert.equal(en[1].hits[0].d,1.6 * attackStats(current).damage);
setup('spacialRend',4,0);
castNow(); step(30);
assert.equal(p.moveFields.length,2 * attackStats(current).amount);
step(21);
assert.equal(p.moveFields.length,0);
setup('spacialRend',4,1);
castNow(); step(51);
assert.equal(p.moveFields.length,attackStats(current).amount);
setup('hyperspaceFury',4,0);
castNow();
assert.equal(delayed.length,Math.round(attackStats(current).duration) * attackStats(current).amount);
setup('heartSwap',4,0);
castNow(); step(81);
assert(en.some(e => e.confusedUntil > clock));
assert.equal(legendBonus('might'),0.12);
setup('heartSwap',4,1);
castNow(); step(81);
assert(p.hp > 66 && en.every(e => !e.confusedUntil));
setup('thunderCage',4,1);
castNow(); p.trainingWalked = 27; step(1);
assert(!p.moveFields.some(z => z.icon === 'star'));
p.trainingWalked++; step(1);
assert(p.moveFields.some(z => z.icon === 'star'));
setup('dragonEnergy',4,1);
en[5].x = 420 * attackStats(current).area;
p.hp = 50;
castNow(); step(25);
assert(!en[0].hits.length);
step(32);
assert.equal(en[5].hits.length,2);
assert(Math.abs(en[0].hits[0].d - attackStats(current).damage * 0.7) < 1e-6);
setup('bleakwindStorm');
castNow();
assert.equal(legendBonus('speed'),14);
assert(activeStats().includes('Bleakwind Storm'));
assert.equal(legendBonus('cooldown'),-0.06);
step(280);
assert.equal(legendBonus('speed'),0);
assert(!activeStats().includes('Bleakwind Storm'));
for (const rain of [false,true]) {
  setup('nastyPlot',4,0);
  if (rain) sky = { id: 'rain' };
  castNow();
  assert.equal(delayed.length, (rain ? 2 : 1) * Math.round(attackStats(current).duration) * attackStats(current).amount);
}
for (const side of [0,1]) {
  setup('sandsearStorm',4,side);
  castNow(); step(59);
  assert.equal(shots.length,(side ? 9 : 6)*attackStats(current).amount);
  setup('springtideStorm',4,side);
  for (let i = 0; i < 10; i++) castNow();
  assert.equal(legendBonus('might'),0.03 * (side ? 8 : 5));
  clock = 10; castNow();
  assert.equal(legendBonus('might'),0.03);
  setup('iceBurn',4,side);
  castNow();
  const cones = side ? 2 : 1;
  assert.equal(p.moveFields.length,10 * cones);
  step(36);
  assert(!en.some(e => e.hits.length));
  step(50);
  assert.equal(p.moveFields.length,3 * cones);
}
console.log('OK · 48 lendários e 10 de inverno, dois caminhos, colisões, temporização e limpeza');
`);
