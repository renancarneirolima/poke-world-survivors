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
      const check = (ok,s) => { if(!ok) throw Error(s); };
      starter=1;difficulty=1;
      const idsFound=new Set(), looks=new Set();
      for (let n=1;n<200 && idsFound.size<10;n++) {
        begin(n); resume();
        clock=251; nextBoss=Infinity; rifts.tick(1/90);
        const gate = rifts.marks()[0];
        check(gate?.spec?.domain && gate.spec.id!==381,'sorteio de fenda');
        if(idsFound.has(gate.spec.id)) continue;
        p.x=gate.x;p.y=gate.y;p.moving=false;
        for(let i=0;i<30;i++)rifts.tick(1/90);
        check(rifts.active && boss===en[0], 'entrada '+gate.spec.name);
        const guardians=en.slice();
        p.inv=999;
        looks.add(gate.spec.colors.join(','));
        check(guardians.length===(gate.spec.id===380?2:1),'dupla');
        if (guardians.length===2) {
          check(!!rifts.pair,'HUD da dupla');
          const [a,b] = guardians;
          a.x=b.x=288;a.y=b.y=0;
          rifts.fight();
          check(dist(a,b)>135 && Math.hypot(a.x,a.y)<324 && Math.hypot(b.x,b.y)<324,'espaço na borda');
        }
        for(const e of guardians) {
          idsFound.add(e.id);
          check(e.domainCapture && e.legend && e.legend.stage===0 && e.hp>0,'chefe');
          for (const phase of [1,2]) {
            e.legend.opens = 0;
            damage(e,1e8,0,false,false,null);
            check(e.legend.stage===phase && e.hp>=1, 'transição '+e.id);
            clock=e.legend.opens;
            legendSpecial(e);
            for (let i=0;i<6;i++) {
              clock+=.5;
              stepLegend(e);
              check(Number.isFinite(e.cd) && e.legend.zones.every(z=>Number.isFinite(z.power)), 'especial '+e.id);
              if(i===0 || i===3) playfield(ctx);
            }
          }
          damage(e,1e8,0,false,false,null);
          check(e.hp<=0,'derrubar '+e.id);
          en=en.filter(o=>o.hp>0);
          rifts.fight();
          if(e.id===380)check(!rifts.pair && rifts.active && boss.id===381 && !p.expedition.foes[380], 'dupla incompleta');
        }
        check(!rifts.active && clock===251,'volta ao mapa');
        for(const e of guardians)check(p.expedition.foes[e.id]===1, 'contagem '+e.id);
      }
      check(idsFound.size===10 && looks.size===9, 'elenco e cores');
      for(const id of idsFound) {
        p.id=id;
        check(!domains.draws().some(o=>o.id===id || (id===381 && o.id===380)), 'autoconfronto');
      }
      begin(1234,true); check(!p.roam,'treino');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · dez guardiões, nove paletas, duas fases de especiais e vitória conjunta sobre Latias e Latios');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
