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
    await page.addStyleTag({content:'* { animation:none!important; transition:none!important }'});
    for (const [width,height] of [[480,270],[568,320],[667,320],[740,360],[844,390],[932,430],[1080,600],[1280,720],[1440,810]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(async()=>{
        await document.fonts.ready;
        menu();
        const header=[...ui.querySelectorAll('header button,.brand')].map(b=>b.getBoundingClientRect()).filter(b=>b.width).sort((a,b)=>a.x-b.x);
        const check=(ok,s)=>{if(!ok)throw Error(innerWidth + '×' + innerHeight + ' · ' + s);};
        for(let i=1;i<header.length;i++)check(header[i].left>=header[i-1].right-1,'cabeçalho');
        const shortcut = $('.modes-entry');
        if(innerHeight <= 560 || innerWidth > 1120) check(shortcut.offsetWidth>0,'atalho Modos');
        if(shortcut.offsetWidth) shortcut.click(); else openCamp(4);
        lobby();
        const bottom = $('.camp-list').getBoundingClientRect().bottom;
        for(const el of ui.querySelectorAll('.mode-grid button, #dailyRun button, #roomOpen')) {
          const r=el.getBoundingClientRect();
          check(r.width>=28 && r.height>=28 && r.right<=innerWidth && r.bottom<=bottom+1,el.innerText+' em '+Math.round(r.bottom)+'/'+Math.round(bottom));
          check(el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),el.innerText+' bloqueado');
        }
      });
      if(width===844 && process.env.MODES_PREVIEW) {
        await page.evaluate(()=>lobby());
        await page.screenshot({path: process.env.MODES_PREVIEW});
      }
    }
    await page.evaluate(()=>{
      for (const [index,expected] of ['Arena offline','Anéis de Hoopa','Punho certeiro','Campo de treino'].entries()) {
        openCamp(4);
        ui.querySelectorAll('.mode-grid button')[index].click();
        if (!ui.innerText.includes(expected))throw Error('Atalho ' + expected+' '+ui.innerText.slice(0,130));
        menu();
      }
    });
    assert.deepEqual(errors,[]);
    console.log('OK · quatro atalhos, desafio, quarto e menu em nove tamanhos');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
