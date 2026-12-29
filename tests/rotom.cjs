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
    const done = await page.evaluate(() => {
      const check = (ok, name) => { if(!ok) throw Error(name); };
      starter = 42;
      begin(52);
      resume();
      check(p.rotom && p.id === 479 && p.appliance === 0 && tape.speciesRevision === 1, 'Rotom');
      const e = spawnWild(false,0,50,613,true);
      en = [e];
      e.hp = e.max = 100000;
      const speed = walkSpeed();
      for (let f = 0; f < 5; f++) {
        check(p.appliance===f && specialName(0)==='Forme Change' && rechargeTime()===3, 'Aparelho '+f);
        const id = battleForms.sprite(p.id);
        check(id===20479+10000*f && motion(id).attack, 'Animação '+f);
        for(let n=0;n<2;n++) act('dex_rotomDischarge',e);
        check(p.appliance===f && walkSpeed()===speed*[1,1,.95,1.1,1][f], 'Discharge '+f);
        playfield(ctx);
        superMove();
        check(p.appliance===(f+1)%5 && p.ult===3, 'Troca '+f);
        p.ult = 0;
      }
      battleForms.tera(13);
      check(battleForms.activate(1) && specialName(0)!=='Forme Change', 'Tera');
      return true;
    });
    assert.ok(done);
    assert.deepEqual(errors, []);
    console.log('OK · cinco aparelhos, troca manual, disparos, atributos e Tera');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
