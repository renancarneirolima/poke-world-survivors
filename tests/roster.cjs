const fs = require('fs'),
  vm = require('vm'),
  assert = require('node:assert/strict');
process.chdir(require('node:path').join(__dirname, '..'));
const src = (f) => fs.readFileSync('src/' + f + '.js', 'utf8');
const code =
  ['sprites', 'tuning', 'balance', 'hordes', 'tension', 'encounters'].map(src).join('\n') +
  '\n' +
  src('world').match(/function seed\([\s\S]*?function rng\([\s\S]*?\n\}/)[0] +
  '\n' +
  src('deck').match(/function weightedDraw\([\s\S]*?\n\}/)[0];

const atlas = { ...require('../assets/atlas.json'), ...require('../assets/visitors.json') };
vm.runInNewContext(
  code +
    '\n(' +
    function () {
      const IDs = Object.keys(library);
      assert.equal(IDs.length, 1029);
      // Cada Mega usa sua própria animação nas oito direções.
      const megas = IDs.filter((key) => +key >= 70000 || +key === 10006 || +key === 10254);
      assert.equal(megas.length, 34);
      for (const key of megas) {
        const form = motion(+key);
        for (const clip of [form.walk, form.idle, form.attack, form.melee, form.hurt]) {
          assert.equal(clip.rows, 8, key);
          assert(clip.d.every((t) => t > 0) && clip.hit >= 0 && clip.hit < clip.d.length, key);
        }
      }
      let alt = 0;
      for (const k of IDs) {
        const m = motion(+k);
        assert(m.walk && m.idle && m.attack && m.hurt, k);
        if (!m.clips.Shoot) alt++;
        assert(bodyMetrics[k] && bodyMetrics[k].slice(0, 2).every((n) => n > 0), k);
        for (const [name, a] of Object.entries(m.clips))
          assert(
            a && a.total > 0 && a.src.startsWith('data:image/png;base64,') && [1, 8].includes(a.rows),
            k + name,
          );
      }
      console.log('animations and body metrics', IDs.length, 'Attack instead of Shoot', alt);
      for (const [boss, group] of [
        [false, wildProfiles],
        [false, summonProfiles],
        [true, bossProfiles],
      ]) {
        for (const id of Object.keys(group)) {
          assert(library[id], id);
          const stat = statsAt(+id, 0, boss, { life: 1, ramp: 1, speed: 1 }, 0.5);
          assert(stat.max > 0 && stat.contact > 0 && stat.s > 0 && Number.isFinite(stat.xp), id);
        }
      }
      const seen = new Set();
      for (let i = 0; i < 5000; i++) {
        const plan = planEncounters(i);
        for (const [idx, r] of plan.rounds.entries()) {
          assert.equal(r.ids.filter((id) => specialWild.has(id)).length <= Number(idx > 0), true);
          assert.deepEqual(r.ids.map(wildTier).sort(), stageGrades[idx].slice().sort());
          assert(r.pool.length && r.plain.length);
          if (r.spitter) assert(!r.ids.includes(r.spitter) && ordinary(r.spitter));
          for (const id of r.ids) seen.add(id);
        }
        for (const id of plan.events) assert(library[id], String(id));
      }
      console.log('5000 seeds reached', seen.size, 'of', Object.keys(wildProfiles).length);
      assert.equal(seen.size, 752);
    } +
    ')()',
  { console, assert, PWS_ATLAS: atlas, PWS_CREDITS: '' },
);
