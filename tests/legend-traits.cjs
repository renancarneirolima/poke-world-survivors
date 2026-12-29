const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const result = await page.evaluate(() => {
      function check(ok, label) { if (!ok) throw Error(label); }
      const near = (v, w) => Math.abs(v - w) < 1e-7;
      const all = [], slots = new Map();
      for (let i = 0; partners.valid(i); i++) {
        if (!partners.isLegend(i)) continue;
        const key = partners.refKey(i);
        check(key && (!slots.has(key) || key === 'kubfu'), 'ID único de ' + i);
        slots.set(key, i);
        all.push(i);
      }
      function start(key, form = 0) {
        starter = typeof key === 'number' ? key : slots.get(key);
        begin(9557);
        resume();
        for (let i = 1; i <= form; i++) {
          p.form = i;
          p.lv = partners.level(starter, i);
          addFormStats();
        }
        p.id = aid();
        p.hp = p.max;
      }
      difficulty = 0;
      const account = 'pws.camp.v1';
      const mewtwo = slots.get('mewtwo');
      localStorage.setItem(account, JSON.stringify({seen:{150:1}}));
      camp.load();
      check(partners.allowed(mewtwo), 'Mewtwo de save antigo');
      localStorage.setItem(account, JSON.stringify({seen:{150:4}, legacyMewtwo:false}));
      camp.load();
      check(!partners.allowed(mewtwo), 'Quatro vitórias no save novo');
      start('zapdos');
      camp.knockout({id:150, uid:123, big:true});
      camp.finish(false);
      camp.load();
      check(partners.allowed(mewtwo), 'Quinta vitória em Mewtwo');
      check(!legendTraits.canRoam(645, {}), 'Landorus requer o par');
      check(legendTraits.canRoam(645, {seen:{641:1,642:1}}), 'Par completo');
      check(!legendTraits.canRoam(905, {seen:{641:1,642:1}}), 'Enamorus requer o trio');
      check(legendTraits.canRoam(905, {roamers:{905:{left:0.21}}}), 'Caçada antiga preservada');
      starter = slots.get('articuno');
      playback = {run:{}};
      check(opening() === 'iceBeam' && passiveOptions()[0] === 'thickFat', 'Fita anterior');
      playback.run.speciesRevision = 1;
      check(opening() === 'dex_snowscape' && passiveOptions()[0] === 'snowCloak', 'Fita revisada');
      playback = null;

      const looks = {382:20382,383:20383,384:20384,483:20483,484:20484,720:20720,645:20645,905:20905};
      for (const i of all) {
        const key = partners.refKey(i);
        start(i, 2);
        const moves = partners.family().sets.flat();
        check(moves.length === (key === 'zygarde' ? 9 : 8) && opening() === moves[0] && new Set(moves).size === moves.length, 'Golpes de ' + key);
        check(p.passive && abilityBook[p.passive] && partners.level(i, 1) === 12 && partners.level(i, 2) === 28,
          'Inata e níveis de ' + key);
        if (looks[p.id]) check(battleForms.sprite(p.id) === looks[p.id], 'Aparência de ' + key);
        for (let j = 0; j < 3; j++) {
          const foe = spawnWild(false, 0, 1, 613, true);
          Object.assign(foe, { x: p.x + 50 + j * 22, y: p.y, hp: 1e4, max: 1e4 });
        }
        for (let t = 0; t < 65; t++) step(1 / 90);
        playfield(ctx);
        check([p.hp,p.max,walkSpeed(),attackPower(),...en.map(e => e.hp)].every(Number.isFinite), 'Combate ' + key);
      }
      const bears = all.filter(i => partners.refKey(i) === 'kubfu');
      const hasStyle = dojo.hasStyle;
      dojo.hasStyle = () => true;
      check(bears.length === 2, 'Dois estilos');
      for (const i of bears) {
        start(i, 1);
        check(p.id === 891 && p.passive === 'innerFocus' && opening() === 'dex_wickedBlow', 'Kubfu');
        start(i, 2);
        const water = p.types.includes(2);
        check(p.id === 892 && battleForms.sprite(p.id) === (water ? 20892 : 892), 'Estilo de Urshifu');
        check(water ? near(p.cooldown, -0.1) : near(p.power, 1.69), 'Bônus do estilo');
      }
      dojo.hasStyle = hasStyle;
      start('deoxys');
      const initial = attackPower(), speed = walkSpeed();
      for (const [shape, atk, def, pace] of [[20386,1.35,1.25,1],[30386,0.75,0.6,0.9],[40386,0.9,1.05,1.35],[386,1,1,1]]) {
        p.ult = 0;
        beginSpecial();
        check(p.ult === 2 && battleForms.sprite(p.id) === shape && near(initial * atk, attackPower()) &&
          near(speed * pace, walkSpeed()) && passiveDefense() === def, 'Deoxys ' + shape);
      }
      start('arceus');
      for (const zone of biomes) {
        biome = zone;
        tickPassive(1/90);
        check(p.types[0] === homeTypes[zone.id][0] && passiveDamage(p.types[0]) === 1.2, 'Multitype ' + zone.name);
      }
      start('cobalion');
      for (let i = 0; i < 4; i++) passiveHurt();
      check(near(passiveStat('might'), 0.24), 'Justified até três cargas');
      rifts.visit({i:0});
      tickPassive(2);
      rifts.leave(false);
      tickPassive(3);
      check(!passiveStat('might'), 'Justified expira em 5 segundos');
      start('azelf');
      p.hp = p.max / 2 - 1;
      check(passiveStat('might') === 0.25, 'Azelf');
      start('mesprit');
      p.hp = p.max / 2;
      tickPassive(10);
      check(p.hp > p.max / 2, 'Mesprit');
      start('tornadus');
      beginWeather('snow', 20);
      check(near(passiveStat('cooldown'), -0.13) && passiveStat('speed') === 10, 'Tornadus');
      start('landorus');
      tickPassive(0.1);
      check(sky?.id === 'sand' && passiveDamage(17) === 1.3, 'Landorus');
      start('thundurus');
      tickPassive(0.1);
      check(sky?.id === 'rain' && passiveStat('area') === 0.08 && passiveStat('might') === 0.12, 'Thundurus');
      start('terapagos');
      check(legendPaths.allowed('terapagos', { legendGoals: { stellar: 1 } }), 'Vitória em raid de sete estrelas');
      battleForms.tick(1);
      battleForms.tera(1);
      check(p.apex.tag === 10 && battleForms.activate(1) && battleForms.power(1) === 3, 'Estelar antes dos despertares');
      battleForms.tick(20);
      check(!p.stellar && battleForms.power(1) === 1, 'Fim do Estelar temporário');
      battleForms.tera(2);
      check(battleForms.activate(1), 'Segundo orbe');
      p.form = 2;
      addFormStats();
      battleForms.tick(20);
      check(!p.apex.active && p.stellar && !p.stellar.temporary && battleForms.power(2) === 3,
        'Segundo despertar mantém Estelar');
      start('rayquaza');
      beginWeather('rain', 20);
      check(climateFactor(1) === 1 && familyAbilities.blocks('Espinhos'), 'Air Lock');
      return [slots.size, all.length];
    });
    assert.deepEqual(result, [63,64]);
    assert.deepEqual(errors, []);
    console.log('OK · 63 linhas, 64 rotas, inatas, despertares, formas, captura e fitas antigas');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
