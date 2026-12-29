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
      const check = (ok,why) => { if (!ok) throw Error(why); };
      const near = (a,b) => Math.abs(a-b)<1e-6;
      const g = cv(256,256).getContext('2d');
      function choose(key) {
        starter = 88;
        while (partners.valid(starter) && partners.refKey(starter)!==key) starter++;
        check(partners.valid(starter),'Família '+key);
        begin(8411);
        take(0);
        resetClimate();
        Object.assign(p,{x:0,y:0,max:100,hp:100,power:1,area:0,armor:0,angle:0,inv:0,shiny:false,
          buffs:{},moves:{[opening()]:1},passive:null});
        check(p.talent?.key===key && familyKits.summary().length,'Mecânica de '+key);
        p.talent.x=p.talent.y=0;
        en=[];
        return p.talent;
      }
      function tick(t) {
        clock+=t;
        familyKits.tick(t);
        tickEarlyMoves();
        familyKits.event('paint',g);
        paintEarlyMoves(g);
        check(!/NaN|undefined/.test(familyKits.summary()),'Descrição incompleta de '+p.talent.key);
      }
      const foe = (x=16) => Object.assign(spawnWild(false,0,45,613,true),
        {x,y:0,hp:1000,max:1000,types:[],s:80,big:false,r:9});
      const event = familyKits.event;
      difficulty=0;
      let s=choose('delibird');
      for(let i=0;i<18;i++) event('kill',{});
      check(s.boxes===9 && !s.kos,'Presente por nocaute');
      tick(.1);
      for(let i=0;i<18;i++) tick(.1);
      const treat=p.moveFields.find(z=>z.gift);
      check(treat && !s.boxes,'Chuva de presentes');
      Object.assign(p,{x:treat.x,y:treat.y,hp:50});
      tick(.05);
      check(p.hp>50,'Coletar presente');
      s=choose('stantler');
      const bash='dex_psyshieldBash';
      event('cast',bash,{},null);
      tick(.1);
      check(s.stats.armor===2 && near(familyKits.guard(10),9.4),'Escudo psíquico');
      const target=foe();
      target.hp=1;
      pathHit(bash,target,250,3,13);
      check(s.kos===1,'Abate por Psyshield Bash');
      s.kos=44;
      check(!advanceLevel(),'Aguarda 45 nocautes');
      const last=foe(); last.hp=1;
      pathHit(bash,last,250,3,13);
      p.everstone=true;
      check(!advanceLevel(),'Everstone impede a evolução antecipada');
      p.everstone=false;
      check(advanceLevel() && p.form===1 && p.lv===1 && p.id===899,'Wyrdeer sem gastar XP');
      p.x+=12*unitScale;
      const asleep=foe(p.x);
      tick(.1);
      check(asleep.sleepUntil>clock,'Rastro de Wyrdeer');
      tick(2.55);
      check(!s.stats.armor,'Fim do escudo');

      s=choose('vanillite');
      const cold=foe();
      p.form=2;
      s.cold=99.9;
      tick(.05);
      tick(.17);
      check(cold.frozen>clock && s.next>0,'Pulso congelante');
      tick(.25);
      check(!s.next && p.moveFields.length===1,'Pulso duplo');
      // O eco da forma final e a especialização compartilham a mesma repetição.
      p.mods={ [opening()]:['echo'] };
      act(opening(),cold);
      check(delayed.filter(task=>task.key===opening() && near(task.at,clock+.24)).length===1,'Eco de Vanilluxe');
      check(!delayed.some(task=>task.key===opening() && near(task.at,clock+.30)),'Sem terceiro disparo');
      tick(.25);tickActions();
      p.moves={ice:1,basic:1};
      shots=[];delayed=[];
      extraAttacks(.01,cold);
      const first=shots.length;
      check(first>0 && delayed.length===1,'Gelo com eco');
      tick(.25);tickActions();
      check(shots.length===first*2 && near(shots[0].d*.5,shots[first].d),'Gelo com dano pela metade');
      basicVolley(2,cold,attackStats('basic'),false);
      check(delayed.filter(q=>q.key==='basic' && near(q.at,clock+.24)).length===1,'Jato de água com eco');

      s=choose('chingling');
      const bell=foe();
      p.moves.bolt=1;
      extraAttacks(.01,bell);
      check(s.bells.length===1,'Shock Wave ativa o sino');
      s.wait=0;event('room',true);
      event('cast','dex_uproar',{damage:10},bell);
      tick(.02);
      check(s.bells.length===1 && bell.hp<995,'Uproar ecoa no sino');
      tick(1.2);
      p.x+=30*unitScale;
      event('cast','dex_uproar',{damage:10},bell);
      tick(.1);
      check(s.bells.length===2,'Ressonância de sinos');
      event('room',true);
      check(!s.bells.length,'Não levar sinos para a sala');

      s=choose('cubchoo');
      p.form=1;
      const nose=foe(46);
      s.fill=.999;
      tick(.1);
      tick(.08);
      check(nose.frozen>clock,'Espirro congelante');
      for(let j=0;j<15;j++){p.x+=9;tick(.1);}
      check(s.stats.speed===12 && p.moveFields.some(z=>z.key==='skate'),'Patinação');
      tick(.26);
      check(!s.stats.speed,'Patinação interrompida');

      s=choose('cetoddle');
      sky=fronts.find(f=>f.id==='snow');
      for(let j=0;j<12;j++){p.x+=10*unitScale;tick(.1);}
      check(s.snow===1 && s.stats.might===.12,'Carga acelerada');
      const spin={damage:10,area:1};
      event('cast','dex_iceSpinner',spin);
      check(near(spin.damage,22) && spin.area===1.5 && !s.snow,'Consumo da neve');
      tick(.21);
      check(p.moveFields.some(z=>z.key==='winterWave'),'Impacto da neve');

      s=choose('bergmite');
      p.form=1;
      for(let j=0;j<5;j++)tick(4);
      check(s.plates===5 && s.stats.armor===3,'Placas de gelo');
      const press={damage:10};
      event('cast','dex_bodyPress',press);
      check(press.damage===16,'Body Press com placas');
      event('hurt',5,null);
      event('hurt',5,null);
      check(s.plates===4 && p.moveFields.filter(z=>z.key==='bergWall').length===5,'Parede e recarga');
      shots=[{bad:true,x:p.moveFields[2].x,y:p.moveFields[2].y,r:4}];
      tick(.1);
      check(!shots.length,'Parede para disparo');

      s=choose('ironBundle');
      p.power=1.5;
      for(let j=0;j<14;j++)event('collect','xp');
      check(s.on===7 && s.stats.might===.30,'Motor pelo maior atributo');
      for(let j=0;j<20;j++)event('collect','berry');
      check(near(s.on,10),'Prorroga no máximo 3 s');
      tick(.18);
      tick(10);
      event('collect','xp');
      check(!s.charge && s.rest===10 && !s.stats.might,'Resfriamento');

      s=choose('bonsly');
      const fooled=foe();
      tick(.47);
      tick(.2);
      check(near(incomingFactor(fooled),1.2),'Lágrimas falsas');
      p.form=1; s.rest=0; sky=fronts.find(f=>f.id==='rain');
      tick(.6);
      check(s.posing && familyKits.guard(10)===0,'Camuflagem');
      check(flyWander(fooled,.01) && Number.isFinite(fooled.x),'Perdeu o alvo');
      tick(1.21);
      tick(.08);
      check(!s.posing && s.rest>8 && fooled.hp<970,'Contra-ataque de Sudowoodo');
      starter=1;begin(351);
      check(!p.talent,'Reinício');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · 9 famílias de inverno, campos, dano, duração, escudos e formas');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
