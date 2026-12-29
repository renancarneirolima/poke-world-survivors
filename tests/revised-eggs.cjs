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
      const check = (ok,n) => { if(!ok) throw Error(n); };
      const attacks = ['electro','dex_dreamEater','dex_dynamicPunch','dex_crossPoison',...Array(8).fill('swift'),
        'future','dex_forecast','dex_forcePalm','dex_rotomDischarge','dex_twister','dex_sandTomb','dex_moonblast',
        'dex_zapCannon','dex_spikeCannon','dex_leechLife','dex_wingAttack'];
      const totals = [10,10,10,11,10,10,9,9,9,9,9,9,10,9,9,9,10,10,12,10,9,9,9];
      const choices = ['static','levitate','guts','innerFocus','waterAbsorb','voltAbsorb','flashFire','synchronize',
        'synchronize','leafGuard','snowCloak','cuteCharm','synchronize','cloudNine','steadfast','levitate','shedSkin',
        'guts','synchronize','adaptability','current','current','rockHead'];
      for (let j=0;j<attacks.length;j++) {
        starter = 27+j;
        const key = partners.refKey();
        check(opening()===attacks[j] && passiveOptions()[0]===choices[j], key+' assinatura e habilidade');
        check(partners.family().sets.flat().length===totals[j],key+' quantidade');
        if (key==='eevee') check(partners.level(starter,1)===20 && partners.maxForm()===1 && partners.branch(),key);
        if (['castform','rotom','aerodactyl'].includes(key)) check(partners.maxForm()===0,key);
      }
      playback={run:{}};
      check(opening(27)==='bolt' && passiveOptions(27)[0]==='speedBoost' && partners.maxForm(40)===2,'Replay antigo');
      playback=null;
      check(opening(27)==='electro' && partners.maxForm(40)===0,'Retorno ao menu');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · 16 famílias anteriores, 23 rotas, assinaturas, habilidades e replays');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
