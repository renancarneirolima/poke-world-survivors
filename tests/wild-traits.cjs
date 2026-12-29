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
      let s=choose('onix');
      let e=foe(-60);
      tick(.01);
      check(e.hp<1000 && s.segs.length===3,'Cauda');
      p.form=1;tick(.71);
      check(s.coil===1 && s.segs.length===5,'Steelix enrolado');
      event('room',true);
      check(s.segs.length===0,'Sem cauda atravessando a fenda');
      s=choose('happiny');
      p.hp=60;tick(11.01);
      check(s.eggs.length===1,'Ovo de cura');
      p.x=s.eggs[0].x; p.y=s.eggs[0].y;
      tick(.1);
      check(s.eggs.length===0 && p.hp===67,'Cura');
      s=choose('clauncher'); e=foe(64);
      for(let i=0;i<4;i++)act('auraSphere',e);
      const first=shots[0], last=shots[3];
      check(s.n===0 && last.pierce===first.pierce+6 && near(last.d,2.2*first.d) && near(last.r,1.8*first.r),'Esfera');
      s=choose('fletchling');p.hp=99;tick(.01);
      check(s.stats.speed===5 && s.stats.cooldown===-.04,'Gale Wings');
      p.hp=98;tick(.01);check(s.stats.speed===0,'Perdeu asas');
      s=choose('golett');e=foe();tick(7.55);tick(.25);
      check(s.lift>35 && p.inv>.5,'Impulso');
      tick(.26);
      check(e.hp<1000 && s.wait===15 && !s.lift,'Pouso');
      s=choose('nacli');
      for(let i=0;i<5;i++) {
        e=foe();e.hp=1;pathHit(i===0?'rock':opening(),e,60,6,17);
        check(s.n===Math.min(i,3),'Salt Cure '+i);
      }
      tick(.1);
      check(s.stats.armor===1.5 && near(s.stats.guard,.94),'Camadas de sal');
      tick(5); check(s.n===2,'Perda de sal');
      s=choose('inkay');e=foe();tick(6.01);
      check(e.hp<1000 && e.confusedUntil>clock,'Inversão');
      s=choose('skorupi');e=foe();tick(2.01);
      check(e.heldUntil>clock && e.poison.until>clock && e.push.x<0,'Pinça');
      s=choose('snover');e=foe();tick(.01);
      check(e.slowUntil>clock && near(damageBonus(9),.1),'Neve');
      const edge=foe(135);
      tick(.61);
      check(edge.hp===1000,'Fora do alcance');
      p.area=.5;tick(.61);
      check(edge.hp<1000,'A neve acompanha o bônus de área');
      s=choose('dewpider');e=foe();
      damage(p,20,4,false,false,'Contato',e);
      check(p.hp===100 && e.hp<1000 && p.inv===.8 && near(damageBonus(2),.15),'Bolha');
      p.inv=0;
      damage(p,20,4,false,false,'Contato',e);
      check(p.hp<100,'Bolha não reutilizada');
      s=choose('duraludon');
      for(let i=0;i<6;i++)event('hurt',1);
      tick(.1);
      check(s.n===3 && near(s.stats.might,.06),'Resistência');
      tick(4);check(s.n===2,'Perdeu uma carga');
      s=choose('bounsweet');
      const shot=bad=>({x:8,y:8,bad,len:1,r:5});
      shots=[shot(false),shot(true),shot(true)];
      tick(.1);
      check(shots[0].len===1 && !shots[1].len && shots[2].len===1,'Bloqueou um inimigo');
      tick(1.41);check(!shots[2].len,'Segundo bloqueio');
      s=choose('sandile');e=foe();
      for(let i=0;i<8;i++)event('kill',{});
      tick(.1);check(s.n===5 && near(s.stats.might,.125),'Moxie');
      tick(3.91);check(s.under && p.inv>.8 && s.stats.speed===12,'Esconderijo');
      tick(.85);check(!s.under && e.hp<1000 && s.wait===8,'Emboscada');
      s=choose('stufful');e=foe();e.hp=1300;
      const other=foe(69), boss=foe(-55);boss.big=true;boss.hp=2000;
      tick(2.99);tick(.02);
      check(s.held===e && e.heldUntil>clock,'Seleciona o mais forte, sem pegar o chefe');
      for(let i=0;i<98;i++)tick(.012);
      check(!s.held && e.hp<1300 && other.hp<1000 && !e.flyLift,'Arremesso '+[!!s.held,e.hp,other.hp,e.x,e.y,e.flyLift]);
    });
    assert.deepEqual(errors,[]);
    console.log('OK · 14 famílias, dano e bônus por tipo, cura, invulnerabilidade, saltos e arremessos');
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
