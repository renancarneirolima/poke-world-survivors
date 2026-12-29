const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(path.resolve(file)).href, {timeout:90000});
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      const check = (ok, why) => { if (!ok) throw Error(why); };
      const storage = 'pws.camp.v1';
      starter = 1;
      begin(2301); resume();
      p.inv = 0;
      const before = p.hp;
      damage(p, 8, 1);
      check(Number.isFinite(p.hp) && p.hp < before, 'dano do parceiro separado dos PV de errantes');
      check(Number.isFinite(tape.hpLost) && tape.hpLost > 0, 'perda de PV gravada no replay');
      const seeds = {};
      for(let i = 1; i <= 3000; i++) {
        mapSeed = i;
        for (const seen of [{}, { 641: 1, 642: 1 }, { 641: 1, 642: 1, 645: 1 }]) {
          const entry = roamers.plan({ ...camp.data, seen });
          if (!entry) continue;
          check(entry.id !== 645 || (seen[641] && seen[642]), 'Landorus exige Tornadus e Thundurus');
          check(entry.id !== 905 || seen[645], 'Enamorus exige Landorus');
          if (!seen[entry.id]) seeds[entry.id] ??= { seed: i, seen };
        }
        if (Object.keys(seeds).length === 7) break;
      }
      check(Object.keys(seeds).length === 7, 'sete espécies');
      for (const [key, { seed: s, seen }] of Object.entries(seeds)) {
        const id = +key;
        localStorage.setItem(storage, JSON.stringify({ seen, roamers:{[id]:{left:.86, shiny:true}} }));
        begin(s); resume();
        const h = p.roam;
        check(h?.id === id && h.shiny && h.left === .86, 'sorteio e variante ' + key);
        check(tape.camp.roaming.left === .86, 'replay');
        clock = h.at;
        roamers.tick();
        let e = h.body;
        check(e?.id === id && en.includes(e), 'chegada ' + key);
        if(h.force) check(sky.id===roamers.species[id][6], 'clima');
        e.cd = 0; opponents(1/90);
        check(Number.isFinite(e.x + e.y) && e.hp > 0, 'movimento');
        if(id===480) {
          damage(e,5,0,false,false,null);
          check(e.forget > clock, 'Uxie');
        }
        damage(e,999999,0,false,false,null);
        const expected=.86-(h.force?.2:.16);
        check(!h.body && Math.abs(h.left - expected)<1e-7 && !kills, 'limite por visita ' + key);
        camp.finish(false);
        begin(s); resume();
        check(Math.abs(p.roam.left - expected)<1e-7 && p.roam.shiny, 'persistência ' + key);
        for(let j=0;j<3 && !camp.caught(id);j++) {
          if(j) { begin(s); resume(); }
          let r = p.roam;
          for(let k=0;k<(r.force?3:4) && r.left;k++) {
            clock = r.at; roamers.tick();
            check(r.body, 'nova visita ' + id);
            damage(r.body,999999,0,false,false,null);
          }
          camp.finish(false);
        }
        check(camp.caught(id) && !camp.data.roamers[id] && camp.data.shiny[id], 'captura ' + key);
        check(roamers.plan(camp.data)?.id !== id, 'shiny concluído');
      }
      partners.open(-1);
      check(ui.textContent.includes('Tornadus') && ui.textContent.includes('Mesprit'), 'seleção');
    });
    assert.deepEqual(errors, []);
    console.log('OK · sete errantes, clima, fuga, PV entre partidas, variante shiny e captura');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
