const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'msedge'});
  try {
    const page = await browser.newPage({viewport:{width:844,height:390}, isMobile:true, hasTouch:true});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = path.resolve(process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html'));
    await page.goto(pathToFileURL(file).href);
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      const check = (ok, why) => { if (!ok) throw Error(why); };
      const near = (a,b) => Math.abs(a-b) < 1e-6;
      starter = 1;
      difficulty = 0;
      begin(68374);
      take(0);
      const blank = p;
      function choose(id, health=100) {
        p = { ...blank, hp:health, max:100, armor:0, iv:0, power:1, pace:0, area:0, cooldown:0, x:0,y:0,
          moves:{basic:1},types:[1],inv:0,shiny:false,form:1,passive:null,magnetBonus:0, lv:1,mods:{},cooldowns:{} };
        clock = 0;
        en = [];
        fieldDrops = [];
        resetClimate();
        if (id) grantPassive(id);
      }
      const getHit = (n=20,types=[],kind='Contato',attacker) => damage(p,n,4,false,false,{types,kind},attacker);
      const foe = () => Object.assign(spawnWild(false,0,1,613,true), {x:0, y:0, hp:500, max:500, types:[]});
      const added = Object.keys(abilityBook).filter(key => abilityBook[key].family);
      check(added.length >= 63,'Catálogo incompleto');
      for (const id of added) {
        choose(id);
        const e = foe();
        const a = abilityBook[id];
        check(a.name && a.note && icon(a.symbol,a.k), 'Ficha de ' + id);
        tickPassive(1/90);
        getHit(3,[2],'Contato',e);
        check([p.hp,p.max,attackPower(),areaScale(),paceOf(),walkSpeed(),attackStats('basic').damage].every(Number.isFinite), 'Atributos de ' + id);
      }
      choose('adaptability');
      check(passiveDamage(1) === 1.25 && passiveDamage(2) === 1,'Adaptability');
      choose('swarm',33);
      check(passiveDamage(16) === 1.5 && passiveDamage(1) === 1,'Swarm');
      choose('quickFeet',50);
      check(passiveStat('speed') === 0,'Metade dos PV');
      p.hp--;
      check(passiveStat('speed') === 16 && near(paceOf(),0.9),'Quick Feet');
      choose('lightMetal');
      check(afterDefense(10) === 11 && passiveStat('speed') === 10,'Light Metal');
      choose('hugePower');
      check(p.hp === 90 && p.max === 90 && near(attackPower(),1.3),'Huge Power');
      choose('gluttony');
      check(p.max === 120 && p.hp === 120,'Gluttony');
      choose('noGuard');
      check(near(areaScale(),1.2) && near(passiveDefense(),1.1),'No Guard');
      choose('magnetPull');
      check(near(damageBonus(15),0.1) && pickupRadius() === unitScale*(basePickup+45),'Magnet Pull');
      choose('pixilate');
      check(near(damageBonus(18),0.15) && near(damageBonus(10),0.3),'Pixilate');
      choose('galvanize');
      check(near(damageBonus(8),0.2) && near(damageBonus(10),0.25),'Galvanize');
      choose('punkRock');
      check(near(moveAffinity('voice',{},false),1.35) && near(passiveDefense(),0.95),'Punk Rock');
      choose('multiscale');
      getHit();
      check(p.hp === 90,'Multiscale');
      choose('sturdy');
      p.revive=true;
      getHit(200);
      check(p.hp === 1 && p.inv === 1.5 && p.revive,'Sturdy não deve consumir Revive');
      p.inv=0;
      getHit(200);
      check(!p.revive && p.hp>1,'Revive após Sturdy');
      for (const id of ['voltAbsorb','lightningRod','waterAbsorb']) {
        choose(id,50);
        getHit(20,[id==='waterAbsorb'?2:8]);
        check(p.hp === 60 && p.inv === 0.6,id);
      }
      choose('magicBounce');
      const opponent=foe();
      getHit(20,[],'Contato',opponent);
      check(p.hp === 100 && opponent.hp === 450 && p.guardAt === 12,'Magic Bounce');
      clock=6;p.inv=0;
      getHit();
      check(p.hp === 80,'Proteção antes da hora');
      choose('levitate');
      getHit(30,[],'Poça de veneno');
      damage(p,10,4,false,false,'Espinhos');
      check(p.hp === 100 && !p.inv,'Levitate');
      choose('magicGuard');
      damage(p,20,4,false,false,'Neve');
      damage(p,20,4,false,false,'Bomba');
      check(p.hp === 90,'Magic Guard');
      choose('moldBreaker');
      const protectedFoe=foe();
      protectedFoe.ward=20; protectedFoe.wardUntil=2;
      damage(protectedFoe,15,4,false,false,null);
      check(protectedFoe.ward === 20 && protectedFoe.hp === 485 && passiveDamage(1,{elite:true}) === 1.15,'Mold Breaker');
      choose('weakArmor');
      getHit();
      check(passiveStat('speed') === 12 && near(paceOf(),0.9),'Weak Armor');
      clock=3;
      check(passiveStat('speed') === 0,'Fim de Weak Armor');
      choose('regenerator',40);
      clock=7.99; tickPassive(1/90);
      check(p.hp === 40,'Regenerator antecipado');
      clock=8; tickPassive(1/90);
      check(p.hp === 45,'Regenerator');
      choose('moody');
      let prev='';
      for (let i=0;i<20;i++) {
        clock=i*15;tickPassive(1/90);
        const next=Object.keys(p.mood)[0];
        check(next !== prev,'Moody repetiu bônus');prev=next;
      }
      for (const [id,weather] of [['snowWarning','snow'],['sandStream','sand'],['drought','sun']]) {
        choose(id);
        tickPassive(1/90);
        check(sky.id === weather && nextWeather >= 50 && nextWeather <= 85,id+' não invocou o clima');
        const prev=nextWeather;
        clock=3;tickPassive(1/90);
        check(nextWeather === prev,'Repetição de clima');
      }
      choose('cloudNine');
      beginWeather('sun',60);
      check(climateFactor(1) === 1 && climateFactor(2) === 1,'Cloud Nine');
      choose('pressure');
      const nearFoe=foe();
      const farFoe=foe(); farFoe.x=600;
      tickPassive(1/90);
      check(near(outgoingFactor(nearFoe),0.7) && !farFoe.weaken,'Alcance de Pressure');
      for (const [id,field] of [['static','paralyzedUntil'],['poisonTouch','poison'],['perishBody','mark'],['tanglingHair','slowPower']]) {
        choose(id);
        const e=foe();
        for (let i=0;i<50 && !e[field];i++) { clock+=0.5;tickPassive(1/90); }
        check(!!e[field],id);
      }
      for (const [id,kind] of [['pickup',13],['frisk',17]]) {
        choose(id);
        passiveKill({x:0,y:0,weight:100});
        check(fieldDrops[0]?.kind===kind && (kind===13 || fieldDrops[0]?.value===10),id);
      }
      choose('innerFocus');
      p.ult=p.ultDuration=10;
      p.specialRecharge=0.1;
      reduceSpecialTime();
      check(near(p.ult,9.65),'Recarga por nocaute');
      choose('sereneGrace');
      const reference=attackStats('basic');
      p.statusChance=0.05;p.statusDamage=0.2;
      const boosted=attackStats('basic');
      check(near(boosted.chance, reference.chance+0.05) && near(boosted.power,reference.power*1.2),'Efeitos da família');
      choose('stanceChange');
      p.form=2; p.id=681; mode='play';
      check(near(passiveDefense(),0.7) && near(attackPower(),0.7),'Escudo de Aegislash');
      superMove();
      check(p.bladeForm && p.ult===2 && near(attackPower(),1.3) && near(passiveDefense(),1.1),'Lâmina de Aegislash');
      superMove();
      check(p.bladeForm,'Postura sem recarga');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · 63 talentos de famílias, combate, climas, imunidades, espólios e postura de Aegislash');
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
