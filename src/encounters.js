// O elenco é sorteado uma vez por semente. Sorteios de combate, de cartas e de
// itens não mudam as espécies de um estágio futuro.
// Cada etapa admite uma única espécie com comportamento especial.
const specialWild = new Set([31, 81, 100, 101, 106, 113, 425, 436, 437, 738, 920]);
const homeTypes = [
  [9, 2, 5],
  [2, 5, 10],
  [8, 15, 4],
  [0, 16, 4, 18],
  [7, 13, 14, 4],
  [17, 12, 11, 4],
  [1, 17, 12],
  [12, 17, 3],
];
let wildPlan;
const ordinary = (id) => !specialWild.has(id);
const wildTier = (id) => wildProfiles[id][0];
const canFly = (id) => wildProfiles[id][6].includes(5);
function planEncounters(key) {
  const rand = rng(key ^ 0x76529);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const seen = new Set();
  function draw(pool, bonus = () => 1) {
    const unused = pool.filter((id) => !seen.has(id));
    const choices = unused.length ? unused : pool;
    if (!choices.length) return null;
    const id = weightedDraw(
      choices.map((id) => [id, wildProfiles[id][5] * bonus(id)]),
      1,
      rand,
    )[0];
    seen.add(id);
    return id;
  }
  const rounds = [];
  for (const [i, grades] of stageGrades.entries()) {
    const keep = [],
      slots = grades.slice();
    const last = rounds.at(-1)?.ids || [];
    // A espécie que entrou mais recentemente tem prioridade na próxima vaga compatível.
    for (let j = last.length - 1; j >= 0 && slots.length > newSlots[i]; j--) {
      const pos = slots.indexOf(wildTier(last[j]));
      if (pos < 0) continue;
      keep.unshift(last[j]);
      slots.splice(pos, 1);
    }
    const ids = keep.slice();
    for (const grade of slots) {
      const plainOnly = i === 0 || ids.some((id) => !ordinary(id));
      const pool = encounters[grade].filter((id) => !ids.includes(id) && (!plainOnly || ordinary(id)));
      ids.push(draw(pool, (id) => (ordinary(id) ? 1 : 6)));
    }
    rounds.push({ ids, keep: keep.length });
  }
  const events = waveEvents.map(([at, kind, , grade, forced]) => {
    if (forced) return forced;
    const met = [...new Set(rounds.slice(0, stageIndex(at) + 1).flatMap((r) => r.ids))].filter(
      (id) => ordinary(id) && wildTier(id) === grade,
    );
    const pool = encounters[grade].filter(ordinary);
    if (kind === 'ring') return met.length ? pick(met) : draw(pool);
    const birds = met.filter(canFly);
    if (birds.length) return pick(birds);
    return (
      draw(pool.filter(canFly)) ??
      met.sort((a, b) => wildProfiles[b][3] - wildProfiles[a][3])[0] ??
      draw(pool)
    );
  });
  for (const [i, round] of rounds.entries()) {
    const fresh = round.ids.slice(round.keep).filter(ordinary);
    round.runner = i && fresh.length ? pick(fresh) : null;
    round.pool = round.ids.map((id, j) => [
      id,
      !ordinary(id) ? 1 : j < round.keep ? 3 : id === round.runner ? 2 : 4,
    ]);
    round.plain = round.pool.filter(([id]) => ordinary(id));
  }
  // O sorteio de atiradores não deve alterar os corredores das próximas etapas.
  const firstSpitter = stageIndex(Math.min(...spitDifficulty.map((d) => d.from)));
  for (const [i, round] of rounds.entries()) {
    round.spitter = null;
    if (i >= firstSpitter) {
      const allowed = encounters[Math.min(...stageGrades[i])].filter(
        (id) => ordinary(id) && !round.ids.includes(id),
      );
      round.spitter = draw(allowed, (id) => {
        const type = wildProfiles[id][6][0];
        return type === 16 || spitTypes[type] ? 3 : 1;
      });
    }
  }
  return { key, rounds, events };
}
function stageIndex(t = clock) {
  return stages.indexOf(wildStage(t));
}
function encounterPlan() {
  if (!wildPlan || wildPlan.key !== mapSeed) wildPlan = planEncounters(mapSeed);
  return wildPlan;
}
function currentRound() {
  const round = encounterPlan().rounds[stageIndex()];
  if (!p?.outbreak) return round;
  const id = p.outbreak;
  const weight = Math.max(...round.pool.map((entry) => entry[1])) * (p.honey ? 2 : 1);
  const pool = round.pool.filter((entry) => entry[0] !== id);
  pool.push([id, weight]);
  return {
    ...round,
    pool,
    plain: pool.filter(([n]) => ordinary(n)),
    runner: round.runner === id ? null : round.runner,
    spitter: round.spitter === id ? null : round.spitter,
  };
}
function encounterWeights(round, home, traits) {
  const affinity = homeTypes[home] || [];
  return (traits >= 6 ? round.plain : round.pool).map(([id, w]) => [
    id,
    w * (wildProfiles[id][6].some((t) => affinity.includes(t)) ? 3 : 1),
  ]);
}
function traitCount() {
  let n = 0;
  for (const e of en) if (!e.big && e.hp > 0 && !ordinary(e.id)) n++;
  return n;
}
function habitat(x, y, traits = traitCount()) {
  const home = x === p.x && y === p.y && biome ? biome.id : biomeAt(x, y).id;
  return weightedDraw(encounterWeights(currentRound(), home, traits), 1, wildRandom)[0];
}
function runnerStats(e) {
  e.runner = true;
  e.flank = 0;
  e.hp = e.max = Math.max(1, Math.round(e.max * 0.7));
  e.s = Math.min(e.s * 1.6, 62 * unitScale);
}
function intercept(e, d, speed) {
  const delay = speed > 0 ? Math.min(1, d / speed) : 0;
  return Math.atan2(p.y - e.y + (p.glideY || 0) * delay, p.x - e.x + (p.glideX || 0) * delay);
}
