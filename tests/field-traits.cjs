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
        familyKits.event('paint',g);
      }
      const foe = (x=16) => Object.assign(spawnWild(false,0,45,613,true),
        {x,y:0,hp:1000,max:1000,types:[],s:80,big:false,r:9});
      const event = familyKits.event;
      difficulty=0;
      let s=choose('jangmoo');
      const nearSoul=foe(60);
      tick(.02);
      check(nearSoul.hp<1000,'Pulso de Jangmo-o');
      check(p.hp===82 && s.stats.might===.15,'Preço da alma');
      tick(10.01);
      check(!s.stats.might,'Fim do reforço');
      s=choose('axew');
      tick(3.6);tick(3.6);event('hurt',10);
      check(s.n===1,'Perde meia dança');
      s=choose('lapras');tick(.01);
      check(Number.isFinite(s.stats.speed),'Terreno');
      s=choose('sneasel');
      event('kill',{});tick(1);
      check(s.stats.might===.02,'Em sequência');tick(1.3);
      check(!s.stats.might,'Caça expira');
      s=choose('heracross');event('collect','berry');tick(.01);
      check(s.left===8,'Seiva');
      s=choose('sableye');
      for(let i=0;i<25;i++)event('collect','xp');
      tick(.1);
      check(shots.length===10 && !s.n,'Despedaça gemas');
      s=choose('spiritomb');
      for(let i=0;i<12;i++)event('kill',{});
      tick(.1);check(s.stats.might===.02,'Chama');event('hurt',3);tick(.1);
      check(!s.stats.might,'Dissipou');
      choose('croagunk');check(opening()==='dex_poisonJab','Sapos');
      s=choose('sinistea');p.hp=30;event('hurt',10);tick(.1);
      tickEarlyMoves();for(let i=0;i<30;i++){tick(.05);tickEarlyMoves();}
      check(p.hp>30,'Poça curativa');
      s=choose('impidimp');
      for(let i=0;i<5;i++)foe().confusedUntil=9;
      for(let i=0;i<8;i++)tick(.51);
      check(s.until>clock,'Travessura');
      s=choose('pawmi');p.form=2;
      for(let i=0;i<10;i++){p.x+=100*unitScale;tick(.1);}
      check(s.stats.might===.15,'Pelo carregado');
      p.hp=-4;event('hurt',104);
      check(s.used && p.hp===75,'Reviver');
      p.hp=-1;event('hurt',76);check(p.hp<0,'Sem segunda vida extra');
      s=choose('rookidee');
      check(familyKits.guard(10)===4 && familyKits.guard(10)===10,'Placa');
      tick(7.01);check(s.n===1,'Renovação');
      s=choose('elekid');let e=foe();tick(.1);
      check(e.hp<1000 && s.targets[0]===e,'Cabo elétrico');
      event('room',true);check(!s.targets.length,'Desligou');
      s=choose('magby');e=foe();
      Object.assign(p.moves,{basic:1,trail:1,orbit:1,wisp:1,ball:1});
      basicVolley(1,e,attackStats('basic'),false);
      p.moving=true;
      wheelTrail(1,.01);
      orbitHits(1);
      extraAttacks(.01,e);
      check(s.n===4,'Ember, Flame Wheel, Fire Spin e Will-O-Wisp geram calor');
      for(let i=0;i<12;i++)event('cast',opening());
      tick(.01);check(e.hp<1000 && s.wait>0,'Calor');
      s=choose('nincada');p.id=291;p.form=1;e=foe();tick(.51);
      check(s.shell && e.hp<1000,'Casca ataca');
      p.id=292;
      check(near(familyKits.guard(10,null,{types:[2]}),1.5) && familyKits.guard(10,null,{types:[1]})===10,'Wonder Guard');
      starter=1;begin(351);
      check(!p.talent,'Reinício');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · 15 famílias, reservas, placas, casca, poças, sobrevivência e dano');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
