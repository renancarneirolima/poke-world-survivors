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
      function check(ok, reason) { if (!ok) throw Error(partners.title() + ' · ' + reason); }
      for (const [line, baseName, finalName, firstPower, lastPower] of [
        ['gible','Dual Chop','Dragon Rush',26,44],
        ['starly','Aerial Ace','Brave Bird',22,38],
        ['honedge','Smart Strike','Stance Change',24,0],
        ['pidgey','Air Cutter','Aeroblast',30,50],
      ]) {
        for (let i = 0; partners.valid(i); i++) if (partners.refKey(i) === line) { starter = i; break; }
        check(partners.refKey() === line, 'família ausente');
        for (let form = 0; form <= 2; form++) {
          begin(12345);
          resume();
          for (let f = 1; f <= form; f++) { p.form = f; addFormStats(); }
          p.id = aid();
          if (form) grantPassive(passiveOptions()[0]);
          const final = form === 2;
          check(specialName(form) === (final ? finalName : baseName), specialName(form));
          en = [spawnWild(false,0,55,613,true)];
          en[0].hp = en[0].max = 100000;
          superMove();
          if (line === 'honedge' && final) {
            check(p.bladeForm && p.ult === 2 && battleForms.sprite(681) === 20681, 'Forma Lâmina');
            continue;
          }
          if (line !== 'pidgey') check(p.bladeChain?.left === (final ? 3 : 2), 'quantidade');
          const frames = line === 'pidgey' ? 30 : 14;
          for (let k = 0; k < frames; k++) { clock += 1/90; tickActions(1/90); }
          playfield(ctx);
          check(p.specialPulses?.[0]?.power === (final ? lastPower : firstPower), 'dano');
        }
      }
    });
    assert.deepEqual(errors, []);
    console.log('OK · especiais de Gible, Starly, Honedge e Pidgey nas 12 formas');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
