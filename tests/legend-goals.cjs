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
      const save = a => { localStorage.setItem('pws.camp.v1',JSON.stringify(a)); camp.load(); };
      const play = (i=1, seed=42891) => { starter=i; begin(seed); resume(); };
      const slots = {}, bears = [];
      for(let i=27; partners.valid(i); i++) {
        const key = partners.refKey(i);
        if (key==='kubfu') bears.push(i);
        else slots[key]=i;
      }
      const won = () => { camp.knockout({id:493,big:true,uid:4}); camp.finish(false); };
      save({legacyMewtwo:false});
      const ids = camp.missingForArceus();
      check(ids.length===22 && !ids.includes(484) && ids.includes(385), 'Lista de Arceus');
      play();
      endless={defeats:1};
      won();
      check(!partners.allowed(slots.arceus) && !camp.data.seen[493], 'Ainda faltam as 22');
      const seen = Object.fromEntries(ids.map(id=>[id,camp.needed(id)]));
      save({seen:{...seen, 385:0, 484:5},legacyMewtwo:false});
      check(camp.missingForArceus().join()==='385','Palkia não substitui Jirachi');
      play();
      endless={defeats:1};
      won();
      check(!partners.allowed(slots.arceus),'Falta Jirachi');
      save({seen,legacyMewtwo:false});
      play();
      won();
      check(!partners.allowed(slots.arceus),'Fora do modo sem fim');
      endless={defeats:1};
      won();
      check(partners.allowed(slots.arceus),'Captura de Arceus');
      save({seen:{493:1},shiny:{144:1},legendGoals:{stones:3,nuts:400}});
      check(partners.allowed(slots.arceus) && partners.allowed(slots.articuno) &&
        partners.allowed(slots.meltan) && partners.allowed(slots.diancie), 'Migração dos desbloqueios');
      save({legendGoals:{walls:11},pathVersion:1,shiny:{719:1}});
      play();
      check(legendPaths.dig().startsWith('Meltan'), 'Caixa na parede 12');
      camp.finish(true);camp.finish(false);
      check(camp.data.legendGoals.walls===12 && partners.allowed(slots.meltan),'Uma parede, dois depósitos');
      save({legendGoals:{walls:44,box:1,nuts:394},pathVersion:1});
      play(slots.meltan);
      check(legendPaths.dig().startsWith('Diancie'), 'Diamante na parede 45');
      check(p.baseOnly && partners.dex(starter,2)===808,'Meltan sem 400 porcas');
      const original = tape;
      camp.knockout({id:144,big:true,uid:4});
      camp.finish(false);
      check(camp.data.legendGoals.nuts===400 && partners.allowed(slots.diancie),'Porcas com Meltan');
      play(slots.meltan);
      check(!p.baseOnly && partners.dex(starter,2)===809, 'Melmetal na próxima partida');
      playback={run:original};
      play(slots.meltan);
      check(p.baseOnly && partners.dex(starter,2)===808 && !legendPaths.dig(),'Fita anterior à metamorfose');
      playback=null;
      save({partners:{891:true}});
      check(partners.allowed(bears[0]) && !partners.allowed(bears[1]),'Kubfu jogável sem torre');
      play(bears[0]);
      p.form=1; addFormStats(); p.id=aid();
      p.form=2; addFormStats(); p.id=aid();
      check(p.id===891 && p.types.join()==='11' && partners.title(starter,2)==='Kubfu','Terceiro despertar sem estilo');
      check(Math.abs(p.power-1.54)<1e-8,'Sem bônus de Trevas');
      check(!p.shiny, 'Kubfu não nasce shiny');
      menu();
      partners.open(891);
      const buttons = [...ui.querySelectorAll('[data-partner]')];
      check(buttons[0].querySelector('b').textContent==='Kubfu' && !buttons[0].disabled &&
        buttons[1].disabled, 'Seletor de Kubfu sem estilo');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · 22 lendas, Arceus, escavação, Melmetal, Kubfu sem estilo, fitas e migração');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
