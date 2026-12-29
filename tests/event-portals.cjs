const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width:844, height:390 }, isMobile:true, hasTouch:true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname,'..','Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      const check = (ok, label) => { if (!ok) throw Error(label); };
      const mark=t=>{
        clock=t;
        nextBoss=Infinity;
        rifts.tick(.02);
        return rifts.marks()[0];
      };
      const enter=(gate,win)=>{
        const before=clock, original=p;
        Object.assign(p,{x:gate.x,y:gate.y,moving:false});
        refreshField();
        rifts.tick(.4);
        check(rifts.active && boss.id===gate.spec.id,'Portal '+gate.spec.id);
        p.inv=999;
        for(let j=0;j<16;j++)step(.02);
        playfield(ctx);
        if(win) {
          for (let n=0;n<3 && boss.hp>0;n++) {
            boss.legend.opens=-1;
            damage(boss,1e8,1);
          }
          check(boss.hp<=0,'Vitória');
        } else clock+=160;
        rifts.fight();
        check(!rifts.active && clock===before && p===original && !boss,'Preserva mundo');
      };
      starter=1;
      const state='pws.camp.v1';
      function meet(id,win,seen) {
        localStorage.setItem(state,JSON.stringify({legendGoals:{festivalrev:1},seen}));
        begin(8123);resume();
        check(tape.camp.festival===p.festival && p.festival>0,'Fita');
        p.festival=id;
        rifts.reset();
        for(const t of [251,501,631]) check(!mark(t).bonus,'Fenda e raid clássicas');
        const gate=mark(694);
        check(gate.bonus && gate.spec.festival && gate.spec.id===id,'Encontro do festival');
        enter(gate,win);
        check(mark(801)?.daily,'Raid diária ainda disponível');
        camp.finish(false);
        const a=camp.load();
        check(!a.legendGoals.rifts,'Não soma fenda comum');
        return a;
      }
      for(const id of [491,646,486,894,895]) {
        const a=meet(id,true,{377:3,378:3,379:3});
        const key=festivalFights.gate(id).spec.name.toLowerCase();
        check(a.seen[id]===1 && festivalFights.allowed(key,a)===(camp.needed(id)===1),'Uma vitória de '+key);
        if(camp.needed(id)===2) check(festivalFights.allowed(key,meet(id,true,{[id]:1})),'Duas vitórias de '+key);
      }
      check(!meet(491,false,{}).seen[491],'Perdeu o desafio');
      check(meet(488,false,{}).seen[488]===1,'Participou do festival');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · seis eventos em arena, vitórias, derrota, presente e retorno ao mapa');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
