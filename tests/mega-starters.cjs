const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname,'..','Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const count = await page.evaluate(() => {
      function check(ok, label) { if (!ok) throw Error(label); }
      function start(who, key) {
        starter=who;
        begin(95731);
        resume();
        for (let f=1; f<=2; f++) { p.form=f; addFormStats(); }
        p.id=aid();
        p.lv=28;
        grantPassive(key);
        p.hp=p.max;
        check(tape.megaRevision===1,'Versão da fita');
        battleForms.mega();
      }
      function advance(t) {
        clock+=t;
        battleForms.tick(t);
        tickPassive(t);
      }
      let n=0;
      for(let i=0;i<27;i++) {
        starter=i;
        for(const [,name,{stone}] of battleForms.trainingOptions()) {
          if(!stone) continue;
          for(const key of passiveOptions()) {
            start(i,key);
            const armor=p.armor||0, power=p.power;
            check(battleForms.activate(stone==='CharizardY'?2:0),name+' ativação');
            check(!p.passive && p.apex.active.suspended===key,name+' suspende '+key);
            check(passiveRow().includes('Suspensa') && runSnapshot({}).passive===key,'Escolha preservada');
            if (stone==='Feraligatr') {
              check(p.armor===armor+1 && Math.abs(p.power-power-.25)<1e-6,'Atributos de Feraligatr');
              check(moveAffinity('crunch',{},false)===1,'Strong Jaw suspenso');
            }
            if (key==='battleBond') {
              p.bondKills=199;
              passiveKill({});
              check(p.bondKills===199,'Elo suspenso');
            }
            if (key==='flashFire') check(passiveDefense([1])===1 && damageBonus(1)===0,'Fogo sem bônus');
            if (key==='damp') check(!passiveImmune('Explosão'),'Explosão sem imunidade');
            if (key==='shell') check(passiveStat('armor')===0,'Shell Armor sem acúmulo');
            advance(19.99);
            check(!p.passive,'Suspensa até o fim');
            advance(.01);
            check(p.passive===key && !passiveRow().includes('Suspensa'),'Restaura '+key);
            check((p.armor||0)===armor && Math.abs(p.power-power)<1e-6,'Bônus removidos '+name);
            if (key==='speedBoost') {
              check(!p.perkStacks,'Tempo de Mega não carrega Speed Boost');
              advance(20);
              check(p.perkStacks===1,'Retoma Speed Boost');
            }
            if (key==='battleBond') {
              passiveKill({});
              check(p.perkStacks===1 && p.bondKills===200,'Retoma elo');
            }
            if (key==='shell') check(passiveStat('armor')===2,'Shell Armor voltou');
            if (key==='strongJaw') check(moveAffinity('crunch',{},false)===1.4,'Strong Jaw voltou');
            if (key==='flashFire') check(passiveDefense([1])===.4,'Flash Fire voltou');
            if (key==='damp') check(passiveImmune('Explosão'),'Damp voltou');
            n++;
          }
        }
      }
      start(2,'shell');
      battleForms.tera(2);
      check(battleForms.activate(1) && passiveStat('armor')===2,'Tera mantém habilidade');
      advance(20);
      const armor=p.armor||0;
      rifts.visit({i:0});
      check(battleForms.activate(0),'Mega na sala');
      advance(1);
      rifts.leave(false);
      check(!p.passive && p.armor===armor+2,'Retorno com Mega');
      rifts.visit({i:0});
      advance(19);
      rifts.leave(false);
      check(p.passive==='shell' && passiveStat('armor')===2 && p.armor===armor,'Retorno sem Mega');
      for(const modern of [false,true]) {
        start(5,'strongJaw');
        const before=p.armor||0;
        playback={run:modern?tape:{speciesRevision:1}};
        check(battleForms.activate(0),'Mega no replay');
        check((p.armor||0)===before+Number(modern) && !!p.passive===!modern,'Compatibilidade do replay');
        advance(20);
        check(p.passive==='strongJaw' && (p.armor||0)===before,'Fim da Mega no replay');
        playback=null;
      }
      return n;
    });
    assert.equal(count,39);
    assert.deepEqual(errors,[]);
    console.log('OK · 13 Megas × 3 habilidades, Tera, fendas, defesa de Feraligatr e replays');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
