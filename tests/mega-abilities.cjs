const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width:844, height:390 }, isMobile:true, hasTouch:true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const count = await page.evaluate(() => {
      const check = (ok, label) => { if (!ok) throw Error(label); };
      const near = (a,b) => Math.abs(a-b) < 1e-6;
      const forms = new Set();
      const foe = (dx = 8, data) => {
        const e = { x:p.x+dx, y:p.y, max:5000, hp:5000, r:8, types:[], contact:20, ...data };
        en.push(e);
        return e;
      };
      const step = (dt=0.01) => { clock += dt; battleForms.tick(dt); };
      function start(dex, name, setup) {
        starter=0;
        while (partners.valid(starter) && (partners.dex(starter)!==dex ||
          dex===361 && partners.dex(starter,1)!==478)) starter++;
        check(partners.valid(starter), 'Família '+name);
        begin(8711,true);
        resetClimate();
        if (p.cubePath) p.cubePath.maxForm=2;
        for (let i=1; i<=partners.maxForm(); i++) { p.form=i; addFormStats(); }
        Object.assign(p, {id:aid(), lv:28, hp:1000, max:1000, inv:0, buffs:{}, passive:null});
        en=[];
        const option=battleForms.trainingOptions().find(([,label]) => label==='Mega '+name);
        check(option,'Treino de '+name);
        if (setup) setup();
        battleForms.lab(option[0]);
        check(p.apex?.active?.effect, 'Forma ausente '+name);
        forms.add(name);
        return p.apex.active;
      }
      for (const [dex,name,weather] of [[4,'Charizard Y','sun'],[258,'Swampert','rain'],
        [246,'Tyranitar','sand'],[459,'Abomasnow','snow'],[361,'Froslass','snow']]) {
        start(dex,name);
        check(sky?.id===weather && nextWeather-clock>=50 && nextWeather-clock<=85, 'Clima de '+name);
      }
      start(246,'Tyranitar',()=>rifts.visit({i:0}));
      check(!sky,'Clima da fenda preservado');
      rifts.leave(false);
      check(!sky,'Clima externo preservado');
      start(459,'Abomasnow');
      check(p.apex.active.immune.includes('terrain'),'Terreno de Abomasnow');
      start(172,'Raichu X');
      const close=foe(139), far=foe(140), dead=foe(12,{hp:0});
      step();
      check(near(close.paralyzedUntil,clock+0.8) && !far.stunUntil && !dead.stunUntil, 'Raio de Electric Surge');
      step(0.2);
      check(near(close.paralyzedUntil,0.81),'Intervalo de Electric Surge');
      step(0.3);
      check(near(close.paralyzedUntil,clock+0.8),'Novo pulso de Electric Surge');
      for (const [dex,name,power,secs] of [[92,'Gengar',0.45,0.4],[309,'Manectric',0.3,0.6]]) {
        start(dex,name);
        const enemy=foe();
        step();
        check(near(enemy.slowPower,power) && near(enemy.slowUntil,clock+secs),'Lentidão de '+name);
      }
      start(361,'Froslass');
      const prey=foe(), chief=foe(3,{big:true});
      step();
      check(near(prey.frozen,clock+1) && near(chief.frozen,clock+0.25),'Gelo de Froslass');
      start(559,'Scrafty');
      const weakened=foe();
      step();
      check(near(bodyDamage(weakened),14) && near(passiveDefense([],{kind:'Contato'},weakened),0.7) &&
        passiveDefense([],{projectile:true},weakened)===1, 'Intimidate, contato e projéteis');
      start(607,'Chandelure');
      const burnt=foe();
      step();
      check(burnt.burning?.until>clock && near(bodyDamage(burnt),10),'Chama de Infiltrator');
      for (const [dex,name] of [[607,'Chandelure'],[622,'Golurk']]) {
        start(dex,name);
        const target=foe(12,{ward:5000,wardUntil:clock+10});
        damage(target,10,1,false,false,1);
        check(target.hp<5000 && target.ward===5000,'Atravessa barreira '+name);
      }
      check(moveAffinity('mach',moveTuning.mach,false)===1.4 &&
        moveAffinity('dex_dynamicPunch',moveTuning.dex_dynamicPunch,false)===1.4 &&
        moveAffinity('blade',moveTuning.blade,false)===1,'Punhos de Golurk');
      start(359,'Absol Z');
      check(moveAffinity('sucker',moveTuning.sucker,false)===1 &&
        moveAffinity('sucker',moveTuning.supersucker,true)===1.5 &&
        moveAffinity('dex_nightSlash',moveTuning.dex_nightSlash,false)===1.5,'Sharpness de Absol Z');
      step(20);
      check(moveAffinity('dex_nightSlash',moveTuning.dex_nightSlash,false)===1,'Fim de Sharpness');
      start(214,'Heracross');
      check(moveAffinity('mach',moveTuning.mach,false)===1.4 &&
        moveAffinity('leaf',moveTuning.leaf,false)===1,'Golpes fracos de Heracross');
      for (const [dex,name,limit,might,speed] of [[150,'Mewtwo X',3,0.06,8],[686,'Malamar',10,0.04,0]]) {
        start(dex,name);
        const enemy=foe();
        step();
        if (name==='Malamar') check(enemy.confusedUntil>clock,'Confusão de Malamar');
        const dmg=passiveStat('might'), pace=passiveStat('speed');
        for (let i=0;i<limit+2;i++) { p.inv=0; damage(p,10,4,false,false,'Contato'); }
        check(near(passiveStat('might'),dmg+limit*might) && near(passiveStat('speed'),pace+limit*speed),
          'Acúmulos de '+name);
        step(4.1);
        check(near(passiveStat('might'),dmg+(speed?0:limit*might)),'Tempo dos bônus de '+name);
        step(16);
        check(!p.apex.active && near(passiveStat('might'),dmg),'Fim dos bônus de '+name);
      }
      start(996,'Baxcalibur');
      const hp=p.hp;
      damage(p,20,1,false,false,'Lava');
      check(hp===p.hp && passiveDefense([1])===0.5 && passiveDefense([2])===1,'Thermal Exchange');
      start(2718,'Zygarde');
      check(passiveDefense([14,18])===0.5 && passiveDefense([18])===0.5 && passiveDefense([2])===1 &&
        passiveDamage(1,{big:true})===1.2 && passiveDamage(1,{elite:true})===1.2 && passiveDamage(1,{})===1,
        'Aura Break e chefes');
      start(978,'Tatsugiri');
      lineTraits.tick(0.01);
      check(p.lineTrait.active && p.lineTrait.timer===6,'Chama Dondozo');
      start(978,'Tatsugiri',()=>{p.lineTrait.rest=3;});
      lineTraits.tick(3.1);
      check(!p.lineTrait.active && !p.lineTrait.stacks,'Respeita a espera de Dondozo');
      return forms.size;
    });
    assert.equal(count,18);
    assert.deepEqual(errors,[]);
    console.log('OK · 18 habilidades de Mega com clima, auras, afinidades, resistência, acúmulos e Dondozo');
  } finally { await browser.close(); }
})().catch(e => {console.error(e); process.exitCode=1;});
