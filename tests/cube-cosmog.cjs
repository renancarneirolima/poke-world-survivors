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
      function evolve(key,stage) {
        play(slots[key]);
        for (let i=1;i<=stage;i++) { p.form=i;addFormStats();p.id=aid(); }
      }
      save({legendGoals:{elites:50,stars:8}});
      check(partners.allowed(slots.zygarde) && partners.allowed(slots.solgaleo) && partners.allowed(slots.lunala),'Desbloqueios antigos');
      evolve('zygarde',2);
      check(p.id===4718,'Forma completa já conquistada');
      save({pathVersion:2,legendGoals:{cells:9}});
      check(!partners.allowed(slots.zygarde),'Nove peças');
      let chosen=0;
      for(let k=1;k<50;k++) if(seed(k,58041)>.8 && seed(k,58042)>1/7) { chosen=k; break; }
      check(chosen>0,'Semente com células');
      play(1,chosen);
      const g=cv(844,390).getContext('2d');
      let last=-120, picks=0;
      for(let i=0;i<=810;i++) {
        clock=i;
        expeditions.tick(1/90);
        const z=expeditions.cube();
        if(!z) continue;
        check(clock>=75 && clock-last>=119 && z.until===clock+40,'Cronograma');
        check(!z.core && eventSites().includes(z),'Célula no mapa');
        expeditions.draw(g);drawRadar(g,true);playfield(g);
        p.x=z.x;p.y=z.y;waypoint=z;
        expeditions.tick(.01);
        check(!expeditions.cube() && !waypoint,'Coleta e marcador');
        last=clock;picks++;
      }
      check(picks===3 && p.expedition.legendGoals.cells===3,'Três coletas');
      camp.finish(false);
      check(partners.allowed(slots.zygarde),'Primeira forma');
      evolve('zygarde',2);
      check(p.id===2718 && !formBonus().area,'Sem bônus completo');
      save({pathVersion:2,legendGoals:{cells:48,cores:2}});
      evolve('zygarde',2);
      check(p.id===718 && !formBonus().area,'50%');
      save({pathVersion:2,legendGoals:{cells:95,cores:4}});
      evolve('zygarde',2);
      check(p.id===718,'Precisa de cinco núcleos');
      legendPaths.collectPiece(false,false);
      check(legendPaths.collectPiece(true,true)===100,'Quinto núcleo');
      camp.finish(false);
      evolve('zygarde',2);
      check(p.id===4718 && p.shiny,'Forma completa shiny');
      save({pathVersion:2,legendGoals:{cells:20,cores:5}});
      play();
      check(legendPaths.collectPiece(true,false)===35,'Conversão de núcleo repetido');
      const getHour=Date.prototype.getHours;
      let hour=6;
      try {
        Date.prototype.getHours=()=>hour;
        save({pathVersion:2});
        function end(won,rift=false,n=301) {
          play();
          clock=n;
          if(rift)legendPaths.advance('rifts');
          camp.finish(won);
          camp.finish(won);
          return camp.data.legendGoals;
        }
        let a=end(true,true);
        check(a.day===1 && !a.rift,'Uma etapa por partida');
        hour=18; a=end(true);
        check(a.night===1,'Vitória à noite');
        a=end(false,true);
        check(a.rift===1 && !a.moon,'Concluir pesquisa');
        a=end(true,false,299);
        check(!a.moon,'Mínimo de cinco minutos');
        save({...camp.data,legendGoals:{...a,sun:7}});
        a=end(false);
        check(a.moon===1 && legendPaths.goal('lunala',camp.data).includes('Cosmoem'),'Cosmoem');
        save({...camp.data,legendGoals:{...a,sun:12,moon:11}});
        a=end(false);
        check(a.lunala===1 && !a.solgaleo && !a.sun && !a.moon,'Primeira evolução no desempate da noite');
        save({...camp.data,legendGoals:{...a,moon:23}});
        a=end(false);
        check(a.solgaleo===1 && a.lunala===1,'Segunda evolução sem duplicata');
      } finally { Date.prototype.getHours=getHour; }
    });
    assert.deepEqual(errors,[]);
    console.log('OK · Cubo, 10/50/100, migração, cinco núcleos, mapa, relógio, Cosmoem e as duas evoluções');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
