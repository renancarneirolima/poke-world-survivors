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
    const result = await page.evaluate(async () => {
      const unique = new Set(), dt = 1 / 90;
      const c=cv(844,390),g=c.getContext('2d');
      starter=1; difficulty=1;
      for(let s=1; s<50 && unique.size<4; s++) {
        begin(s);resume();clock=130;nextBoss=Infinity;
        const outside=p, wave=spawnWild(false,0,120,613,true);
        expeditions.tick(dt);
        const [door,card] = expeditions.marks();
        if (!door || unique.has(door.i))continue;
        if(card) {
          p.x=door.x;p.y=door.y;
          expeditions.tick(1);
          if(rifts.active)throw Error('Porta sem passe');
          p.x=card.x; p.y=card.y; expeditions.tick(dt);
        }
        p.x=door.x;p.y=door.y;
        expeditions.tick(0.4);
        if(!rifts.active||en.length||p===outside)throw Error('Entrada');
        for(let i=0;i<4;i++)step(dt);
        playfield(g);
        for(let i=0;i<40&&rifts.active;i++){
          if(door.i===3&&i<4) {
            const a=-1.57+i*2.4;
            p.x=Math.round(Math.cos(a)*138);p.y=Math.round(Math.sin(a)*138);
          }
          for(const e of en) damage(e,1e7,1,false,false,null);
          step(dt);
          if(rifts.active)playfield(g);
        }
        if(rifts.active || p!==outside || !en.includes(wave) || clock!==130 ||
            !p.prizes || (door.i===2&&!p.shadowPrize))throw Error('Retorno de '+door.eventLabel);
        unique.add(door.i);
      }
      return [...unique];
    });
    assert.deepEqual(errors, []);
    assert.equal(result.length,4);
    console.log('OK · quatro interiores, passe, alas, ondas, recompensa e volta ao mesmo mapa');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
