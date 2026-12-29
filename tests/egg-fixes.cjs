const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      const check = (ok, why) => { if (!ok) throw Error(why); };
      partners.open();
      const cards = Array.from(document.querySelectorAll('[data-partner]'));
      for (const [id, clue] of [[442,'Cemitério'],[351,'clima'],[479,'1,6 s'],[991,'Delibird'],[137,'Kecleon'],[132,'fichas']]) {
        const card = cards.find(b => partners.dex(+b.dataset.partner) === id);
        check(card?.disabled && card.textContent.includes(clue),'Dica de '+id);
      }
      const ids = camp.eggTiers.flatMap(t=>partners.eggIds(t));
      check(ids.length===177 && new Set(ids).size===177,'177 famílias de ovos');
      const sources = [];
      const roll = camp.rollEgg;
      camp.rollEgg = source => { sources.push(source); roll(source); };
      const start = key => {
        starter=1; difficulty=0; begin(key); take(0); sources.length=0;
        nextEncounter=missionDue=Infinity;
      };
      const fell = data => {
        const e = Object.assign(spawnWild(false,0,42,613,true), {hp:1,max:1}, data);
        damage(e, 50, 1, false, false, null);
        check(e.hp<=0,'Nocaute de '+e.id);
      };
      start(315);
      fell({big:true,alpha:{}});
      for(const id of [208,442,10150,149]) fell({id,mythical:true,chamber:true});
      check(!sources.length && !p.expedition.found,'Alfas e excursões não dão ovo final');
      fell({id:144,big:true,legend:{stage:2}});
      fell({id:249,big:true,domain:true,legend:{stage:2}});
      for(const id of [150,151,251,385]) fell({id,big:true,legend:{stage:2}});
      fell({id:493,big:true});
      check(sources.join()==='boss,legend,final,final,final,final,endless','Origem por chefe '+sources);
      check(p.expedition.found<=2,'Limite da partida');
      start(316);
      tickEncounter({kind:'chest',x:p.x,y:p.y,time:2.9,ambushed:true,until:10},.11);
      openSite({site:'maze',key:'test',x:p.x,y:p.y});
      check(sources.join()==='chest,chest' && p.expedition.found>0,'Arca e labirinto');
      let tested=false;
      for (let i=1;i<80 && !tested;i++) {
        if(!Number.isFinite(secretArea.due(i))) continue;
        start(i); clock=secretArea.due(i); secretArea.tick(.01);
        const gate=secretArea.marks()[0];
        if(!gate) continue;
        p.x=gate.x; p.y=gate.y;
        secretArea.tick(.61);
        if(!gate.inside) continue;
        gate.wild.push({hp:0,sparkle:true,x:p.x,y:p.y});
        secretArea.tick(.1); secretArea.tick(.1);
        check(sources.join()==='place','Brilho na área secreta');
        tested=true;
      }
      check(tested,'Área secreta');
      let key=1;
      while(seed(key^32391,1)<.25) key++;
      start(key);
      camp.rollEgg('defense');
      check(!p.expedition.found,'Primeira defesa ainda respeita a chance de dificuldade');
      camp.rollEgg('amber');
      check(p.expedition.eggs[0].tier===3,'Âmbar antigo');
      camp.rollEgg('final'); camp.rollEgg('endless');
      check(p.expedition.eggs.length===2,'Até dois ovos por partida');
      start(18);
      p.watching=true;
      camp.rollEgg('final');
      check(!p.expedition.found && !camp.discover(746) && !camp.finish(false),'Replay sem progresso');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · 177 famílias, dicas da seleção, fontes de ovos, chefes, segredos e replays');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
