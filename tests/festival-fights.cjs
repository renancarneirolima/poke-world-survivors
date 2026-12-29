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
      const f=festivalFights;
      const cases = [[491,'darkrai',2],[646,'kyurem',2],[488,'cresselia',1],[486,'regigigas',1],
        [894,'regieleki',1],[895,'regidrago',1]];
      const old = {seen:{377:3,378:3,379:3},legendGoals:{giant:4,quests:5}};
      for(const type of [7,9]) {
        const id = Object.keys(wildProfiles).find(id=>wildProfiles[id][6]?.includes(type));
        old.seen[id] = 160;
      }
      f.migrate(old);
      check(old.legendGoals.festivalrev===1 && cases.every(([,key])=>f.allowed(key,old)),'Migração de seis metas');
      check(f.gate(-1)===null && f.gate(150)===null && !f.has('mewtwo') && !f.needed(150),'Sem afetar lendários antigos');
      const fresh = f.migrate({seen:{},legendGoals:{}});
      Object.assign(fresh.seen,{377:3,378:3,379:3,491:1});
      f.migrate(fresh);
      check(!f.allowed('regigigas',fresh) && !f.allowed('darkrai',fresh),'Migração única');
      starter=1;
      begin(7318);resume();
      const base = {seen:{491:2,646:2,488:1}};
      for (let i=0;i<50;i++) {
        mapSeed=i;
        check([491,646,488].includes(f.plan(base)), 'Regis bloqueados');
        const trio={...base.seen,377:3,378:3,379:3};
        check(f.plan({seen:trio})===486,'Templo');
        check([894,895].includes(f.plan({seen:{...trio,486:1}})), 'Ruínas');
        p.id=894;
        check(f.plan({seen:{...trio,486:1}})===895,'Evita o jogador');
        p.id=4;
      }
      for (const [id,key,need] of cases) {
        check(f.has(key) && f.needed(id)===need && f.needed(String(id))===need, 'Meta '+key);
        check(!f.allowed(key,{seen:{[id]:need-1}}) && f.allowed(key,{seen:{[id]:need}}),'Vitórias '+key);
        check(f.goal(key,fresh).includes('/'),'Contagem '+key);
        const entry=f.gate(id);
        check(entry.spec.festival && !entry.spec.domain && entry.spec.gift===(id===488),'Portal '+key);
        check(entry.spec.colors.length===5 && legends[id].moves.length===3 && legendKits[id], 'Arte e fases '+key);
        check(!domains.roster.some(s=>s.id===id),'Sorteio clássico '+key);
        begin(9425);
        resume();
        boss=spawnChief(entry.spec,7,-Math.PI/2,182);
        const e=boss;
        p.inv=99;
        for (const stage of [1,2]) {
          openLegendPhase(e,stage);
          const fsm=e.legend;
          fsm.nextSpecial=Infinity;
          clock=fsm.opens;
          const move=fsm.moves[stage];
          const hold=f.special(e,move,angle(e,p));
          check(hold>1 && Number.isFinite(hold),'Duração '+move);
          let attacks=0;
          for(let i=0;i<90;i++) {
            clock+=.05;
            stepLegend(e);
            attacks=Math.max(attacks,shots.length+traps.length+fsm.zones.length);
            if(i%15===0)playfield(ctx);
            for(const z of fsm.zones) check(Number.isFinite(z.at+z.until),'Zona '+move);
          }
          check(attacks && !fsm.queue.length,'Execução '+move);
          check(shots.every(s=>s.bossUid===e.uid && Number.isFinite(s.x+s.y+s.vx+s.vy)),'Tiros '+move);
          check(traps.every(s=>s.bossUid===e.uid && Number.isFinite(s.x+s.y)),'Marcas '+move);
          clearBossAttacks(e);
          check(!traps.length && shots.every(b=>b.len<=0),'Fim da fase '+move);
          shots=[];
        }
      }
    });
    assert.deepEqual(errors,[]);
    console.log('OK · 6 portais, 12 especiais, migração, bloqueios dos Regis, paletas e sorteio');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
