const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
  try {
    const page = await browser.newPage({ viewport:{width:844,height:390}, isMobile:true, hasTouch:true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname,'..','Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(path.resolve(file)).href, {timeout:90000});
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      const check = (ok,s) => { if (!ok) throw Error(s); };
      const ids = [793,794,795,796,797,798,799,805,806,804];
      const names = ids.map(id => ultraHunt.gate(id).spec.name.toLowerCase());
      const fresh = n => ({legendGoals:{rifts:n},seen:{},shiny:{},looks:{}});
      const old = fresh(8);
      ultraHunt.migrate(old);
      check(names.every((key,i) => legendPaths.allowed(key,old)===(i<8)), 'ordem dos desbloqueios anteriores');
      old.legendGoals.rifts=10;
      ultraHunt.migrate(old);
      check(!legendPaths.allowed('poipole',old) && !old.seen[806], 'migração só uma vez');
      const legacy = fresh(10);
      ultraHunt.migrate(legacy);
      check(legacy.seen[803] && legendPaths.allowed('poipole',legacy), 'coleção antiga');
      check(!ultraHunt.gate(803) && !ultraHunt.gate(150) && !ultraHunt.has('mew'), 'fora da coleção');

      starter=1;
      difficulty=1;
      begin(8354); resume();
      const a = structuredClone(camp.data);
      const seeds = new Map(), shiny = new Map(), rolls = {};
      const before = JSON.stringify(streams);
      for (mapSeed=1; mapSeed<=24000; mapSeed++) {
        const id = ultraHunt.plan(a);
        rolls[id]=(rolls[id]||0)+1;
        const picks = legendShiny(id) ? shiny : seeds;
        if (!picks.has(id)) picks.set(id,mapSeed);
      }
      check(seeds.size===10 && shiny.size===10, 'dez espécies nas duas aparências');
      const counts = Object.values(rolls).sort((x,y)=>x-y);
      check(counts[9] > counts[8]*3.35 && counts[9] < counts[0]*4.8,'peso semanal');
      for (const id of ids) {
        p.id=id; mapSeed=seeds.get(id);
        check(ultraHunt.plan(a)!==id, 'espécie do parceiro excluída');
      }
      check(before===JSON.stringify(streams),'preservar sorteios da partida');
      const colors = new Set();
      for (const [i,id] of ids.entries()) {
        begin((i<3 ? shiny : seeds).get(id)); resume();
        nextBoss=Infinity;
        clock=251; rifts.tick(1/90);
        check(rifts.marks()[0]?.spec.domain, 'primeira fenda mantida');
        clock=362; rifts.tick(1/90);
        const g = rifts.marks()[0];
        check(g?.kind==='rift' && g.spec.ultra && g.spec.id===id,'Fenda Ultra '+id);
        p.x=g.x; p.y=g.y; p.moving=false;
        for (let j=0; j<30; j++) rifts.tick(1/90);
        const e = boss;
        check(rifts.active && e?.id===id && e.ultra && e.domainCapture && e.hp>0, 'entrada '+id);
        check(!!e.shiny===(i<3),'variante '+id);
        p.inv=999;
        colors.add(e.colors.join(','));
        for (const stage of [0,1]) {
          check(e.legend.stage===stage && Number.isFinite(e.legend.nextSpecial), 'início da fase '+id);
          clock=e.legend.nextSpecial;
          for (let f=0;f<128;f++) {
            clock+=1/30;
            opponents(1/30);
            if (!f && id===805 && stage) {
              shoot(p,0,1,2,165,5,1);
              const shot=shots.at(-1);
              project(1/30);
              check(shot.age===0,'Trick Room segura o disparo do parceiro');
            }
            project(1/30);
            rifts.fight();
            check(Number.isFinite(e.x+e.y+e.cd+e.legend.lockUntil) &&
              e.legend.zones.every(z=>Number.isFinite(z.power)), 'especial '+id+' fase '+stage);
            if (f===12 || f===62) playfield(ctx);
          }
          damage(e,1e8,0,false,false,null);
          if (!stage) {
            check(e.hp===Math.ceil(e.max/2) && e.legend.stage===1, 'mudança em 50% '+id);
            damage(e,1e8,0,false,false,null);
            check(e.hp===Math.ceil(e.max/2) && !e.legend.queue.length,'pausa '+id);
          }
        }
        check(e.hp<=0, 'derrota '+id);
        rifts.fight();
        check(!rifts.active && clock===362 && !p.expedition.foes[id], 'retorno sem captura comum');
        ultraHunt.win(g);
        const key = names[i];
        check(p.expedition.legendGoals['ultra'+key]===1, 'uma vitória por fenda '+id);
        legendPaths.bank(a,p.expedition);
        check(a.seen[id]===1 && legendPaths.allowed(key,a) && !!a.shiny[id]===(i<3), 'desbloqueio '+key);
        check(!!a.shiny[803]===(i===9) && legendPaths.allowed('poipole',a)===(i===9),
          'Poipole exige a coleção completa '+id);
        clock=501; rifts.tick(1/90);
        check(rifts.marks()[0]?.kind==='raid','raid mantida '+id);
      }
      check(colors.size===10 && a.looks[803]===1,'paletas e Poipole shiny');
      const oldGate = ultraHunt.gate(793);
      p.watching=true;
      ultraHunt.win(oldGate);
      check(!oldGate.claimed && !p.expedition.legendGoals.ultranihilego,'replay sem crédito');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · Fenda Ultra, dez chefes e vinte especiais, rotação, migração e Poipole shiny');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
