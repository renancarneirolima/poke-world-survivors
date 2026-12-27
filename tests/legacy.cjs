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
      const start = (id, seed) => {
        starter = Array.from({ length: 120 }, (_, i) => i).find(i => partners.valid(i) && partners.dex(i) === id);
        begin(seed); resume();
      };
      difficulty = 1;
      const key = 'pws.camp.v1';
      localStorage.setItem(key, JSON.stringify({ shadow: true, dry: 20, seen:{151:1,251:1}, ranks: Array(11).fill(0).concat(1) }));
      start(150, 199);
      check(threatFor(5).name.includes('Clone'), 'clone');
      check(rules().rate === difficultySettings[1].rate * 1.2, 'pressão');
      check(p.shadow && p.shinyCards && tape.camp.shadow === 1, 'Shadow e Charm');
      check(mythicalGuest()?.id === 385, 'garantia de Jirachi');
      const old = { hp:p.max, power:p.power };
      clock=900; nextBoss=900; beginBoss();
      const guest = en.find(o=>o.mythical);
      check(guest?.id===385, 'visitante');
      camp.knockout(guest);
      p.expedition.distance = 17999 * 16 * unitScale;
      camp.finish(true); camp.finish(true);
      check(camp.load().dry===0 && camp.data.shadowSteps===17999 && !camp.purify(), 'vitória e passos');
      p.expedition.distance += 16 * unitScale;
      camp.finish(true);
      check(camp.purify() && !camp.purify(), 'purificar uma vez');
      start(150,199);
      check(!p.shadow && Math.abs(old.power - p.power - .2) < 1e-6 && p.max === old.hp + 10, 'purificado');
      start(144,44);
      for(let i=2;i<=4;i++) check(threatFor(i).id !== 144, 'trio exclui parceiro');
      clock=900; nextBoss=900; beginBoss(); camp.finish(false); camp.finish(false);
      check(camp.load().dry===1,'contagem única de final');
      let s = 1; while(seed(1762,s) >= 1/64) s++;
      start(4,s);
      check(p.shiny && camp.load().looks[4] === 1 && !p.pressure, 'desbloqueio permanente');
      start(4,s+1); check(p.shiny, 'shiny persiste');
      check(camp.toggleShiny(4), 'opção');
      start(4,s+1); check(!p.shiny && tape.camp.partnerShiny===false, 'desligar e gravar');
      openCamp(4);
      check(ui.textContent.includes('Mewtwo purificado') && ui.textContent.includes('Charmander'), 'Base');
    });
    assert.deepEqual(errors, []);
    console.log('OK · pressão, clone, míticos, Shiny Charm, parceiro shiny e 18 mil passos do Mewtwo');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
