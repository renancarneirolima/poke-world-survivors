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
    const stats = await page.evaluate(() => {
      const unique = new Set(), moves = new Set(), forms = new Set(), talents = new Set();
      function ok(value, error) {
        if (!value) throw Error(starter + ' · ' + monName() + ' · ' + error);
      }
      let total = 0, newLines = 0, simulated = 0;
      for (let i = 0; partners.valid(i); i++) {
        total++;
        unique.add(partners.dex(i));
        if (i >= 88) newLines++;
        starter = i;
        begin(4476, true);
        const talentsHere = [p.species,p.lineTrait,p.talent].filter(Boolean);
        ok(talentsHere.length<=1, 'talento duplicado');
        if(talentsHere.length) talents.add(talentsHere[0].key);
        const openingKeys = rollOffer(true).cards.map(c=>c.key);
        ok(new Set(openingKeys).size === 3 && !openingKeys.includes(opening()), 'escolha inicial');
        for (let f = 0; f <= partners.maxForm(); f++) {
          if (f) {
            p.form = f;
            addFormStats();
            p.id = aid();
            p.hp = p.max;
            if (!p.passive) grantPassive(passiveOptions()[0]);
          }
          const sprite = motion(aid());
          forms.add(aid());
          ok(sprite?.walk && sprite.attack && bodyMetrics[aid()], 'animações e dimensões');
          ok(Number.isFinite(p.r) && Number.isFinite(walkSpeed()) && walkSpeed() > 0, 'movimento');
          for (const key of freshMoves()) {
            moves.add(key);
            const spec = info(key), stat = attackStats(key, 1, false);
            ok(spec?.name && spec.description && Number.isFinite(stat.damage) && stat.cooldown > 0, 'golpe ' + key);
            if (recipeItems[key]) ok(resultName(key) && attackStats(key, 8, true).cooldown > 0, 'receita ' + key);
          }
          ok(learnableMoves().includes(opening()), 'assinatura ' + opening());
          ok(Number.isFinite(rechargeTime()) && specialName(f), 'especial');
          simulated++;
        }
        p.moves = {[opening()]:1};
        p.hp = p.max;
        const e = spawnWild(false,0,44,613,true);
        e.x = p.x+44; e.y = p.y; e.hp=e.max=100000;
        en = [e];
        for (let t=0;t<110;t++) {
          const dt=1/90;
          clock+=dt;
          p.cd -= dt;
          if (p.passive) tickPassive(dt);
          if (p.species) speciesTraits.tick(dt);
          if (p.lineTrait) lineTraits.tick(dt);
          if (p.talent) familyKits.tick(dt);
          tickActions(dt); tickPose(p,dt); auto(e,dt); project(dt);
        }
        ok(!p.talent || Object.values(p.talent.stats).every(Number.isFinite), 'atributos do talento');
        ok([e.hp,p.x,p.y,p.hp,p.max,p.power,walkSpeed(),attackPower(),areaScale()].every(Number.isFinite),'simulação de ' + opening());
      }
      return { total, unique:unique.size, talents:talents.size, newLines, moves:moves.size, forms:forms.size, simulated };
    });
    assert.equal(stats.unique,267);
    assert.equal(stats.total,297);
    assert.equal(stats.newLines,209);
    assert.equal(stats.talents,80);
    assert.deepEqual(errors,[]);
    console.log('OK · catálogo e simulação de combate',JSON.stringify(stats));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
