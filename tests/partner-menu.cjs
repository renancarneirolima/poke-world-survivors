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
    const snapshot = await page.evaluate(() => {
      const session = [];
      const original = starter;
      const people = [];
      for (let i=0; partners.valid(i); i++) people.push(i);
      const check = (ok, text) => { if(!ok) throw Error(text); };
      const show = (name) => {
        const input = $('#partnerSearch');
        input.value = name;
        input.dispatchEvent(new Event('input'));
        return [...ui.querySelectorAll('[data-partner]:not([hidden])')];
      };
      partners.open();
      check(show('Togekiss').length === 1 && show('Togekiss')[0].disabled, 'Procura por forma bloqueada');
      partners.open(0,true);
      check(show('farfetchd').length === 1, 'Pontuação na procura');
      for(const name of ['togepi','mareep','swablu','ditto','gimmighoul','starly','mimikyu']) {
        const i = people.find(i=>partners.refKey(i)===name);
        partners.pick(i);
        check(mode==='training' && starter===i && lab.key===opening(), 'Assinatura de '+name);
        check($('#labForm').value==='0', 'Forma inicial de '+name);
        for(let j=0; j<60; j++) trainingStep();
        const flags = [...$('#labForm').options].filter(o=>+o.value<3);
        check(flags.length===partners.maxForm()+1, 'Formas de '+name);
        if(name==='ditto') {
          for(const key of ['basic','copyGun','copyGun*']) {
            $('#labMove').value=key;
            resetTraining('labMove');
            check(lab.key===key.replace('*',''), key);
            for(let j=0; j<160; j++) trainingStep();
            check(lab.total>0,'Dano '+key);
          }
        }
        session.push([name,lab.total]);
        learnGuide();
        check(!ui.textContent.includes('undefined') && ui.textContent.includes(abilityBook[passiveOptions()[0]].name), 'Guia de '+name);
        menu();
        check(starter===original && !camp.data.partners?.[partners.dex(i)], 'Treino alterou o save');
        partners.open(0,true);
      }
      return session;
    });
    for(const width of [640,844,915]) {
      await page.setViewportSize({width,height:width===640?320:390});
      await page.evaluate(()=>partners.open());
      await page.waitForFunction(()=>document.querySelectorAll('[data-buddy]').length > 0,null,{polling:80});
      const data = await page.evaluate(()=> {
        const list = document.querySelector('.partner-list .camp-list');
        return [list.scrollWidth-list.clientWidth,ui.querySelectorAll('[data-buddy]').length];
      });
      assert.equal(data[0],0);
      assert.ok(data[1]<30);
    }
    assert.equal(snapshot.length,7);
    assert.deepEqual(errors,[]);
    console.log('OK · busca, treino, guia, Ditto com dois elementos e três larguras em paisagem');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
