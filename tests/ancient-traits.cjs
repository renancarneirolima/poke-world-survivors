const { chromium }=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
  try {
    const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{window.requestAnimationFrame=()=>1;});
    const file=process.env.GAME||path.join(__dirname,'..','Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    await page.evaluate(()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg);};
      const close=(x,y)=>Math.abs(x-y)<1e-6;
      const g=document.createElement('canvas').getContext('2d');
      const foe=(x=40,y=0)=>Object.assign(spawnWild(false,0,38,613,true),{
        x:p.x+x,y:p.y+y,s:70,hp:1000,max:1000,types:[],r:10,big:false,elite:false,
      });
      function choose(id,form=0) {
        starter=ids.length;
        while(partners.valid(starter)&&partners.dex(starter)!==id) starter++;
        check(partners.valid(starter),'Inicial '+id);
        begin(3534);take(0);resetClimate();
        Object.assign(p,{form,id:partners.dex(starter,form),power:1,area:0,armor:0,hp:100,max:100,inv:0,moves:{[opening()]:1},
          x:0,y:0,angle:0,shiny:false,passive:null,mods:{},cooldowns:{},buffs:{},speed:0,cooldown:0});
        check(p.talent&&familyKits.summary().length,'Cadastro '+id);
        p.talent.x=p.x;
        p.talent.y=p.y;
        en=[];
        return p.talent;
      }
      function tick(dt) {
        clock+=dt;
        familyKits.tick(dt);
        tickActions(dt);
        familyKits.event('paint',g);
        for(const z of p.moveFields||[]) if(z.lineTrait && z.paint) {
          g.save();z.paint(g,z);g.restore();
        }
      }
      function frames(n) { for(let i=0;i<n;i++)tick(1/90); }
      difficulty=0;
      let s=choose(142);
      foe(0,10);
      const elite=foe(72);
      elite.elite=true;
      tick(2.99);frames(2);
      check(p.lunge && close(p.lunge.dir,0),'Mergulho prioriza elite');
      frames(13);
      check(elite.hp<1000 && p.inv>0,'Mergulho atinge o alvo');
      s=choose(138,1);
      foe(-44);foe(42);foe(30,22);
      tick(0.01);
      check(!s.shell,'Três não disparam Quebra de concha');
      const foe4=foe(20,-20);
      tick(0.01);
      check(s.shell===8&&shots.length===12&&close(attackPower(),1.4),'Quebra de concha');
      shots[0].drawMachine(g,shots[0]);
      p.moves.dex_spikeCannon=1;
      const amount=attackStats('dex_spikeCannon').amount;
      shots=[];
      act('dex_spikeCannon',foe4);
      frames(45);
      check(shots.length===amount+2,'Dois tiros adicionais');
      tick(8);
      check(s.rest===14&&!s.shell&&close(attackPower(),1),'Concha em regeneração');
      s=choose(345,1);
      const one=foe(),two=foe(55),boss=foe(10);
      boss.big=true;
      p.hp=30;
      tick(0.72);
      check(s.roots&&passiveStat('armor')===2&&s.stats.regen===2,'Cradily cria raízes');
      check(one.hp<1000&&two.hp<1000&&boss.hp===1000&&p.hp>30,'Drenagem dupla ignora chefes');
      p.x+=4;tick(0.05);
      check(!s.roots&&!passiveStat('armor'),'Andar desfaz as raízes');
      s=choose(347,1);
      const opponent=foe(26);
      p.crushChain={links:5,until:clock+2};
      check(familyKits.summary().includes('5/5'),'Indicador de garras');
      act('dex_crushClaw',opponent);
      frames(12);
      check(!p.crushChain&&opponent.hp<1000,'Corte em cruz');
      s=choose(880);
      const near=foe();
      for(let i=0;i<5;i++) pathHit('dex_boltBeak',foe(58),5,6,8);
      check(s.charge===5,'Cinco acertos iniciais');
      pathHit('dex_boltBeak',foe(58),5,6,8);
      tick(0.01);
      check(!s.charge&&near.hp<1000,'Descarga de Dracozolt');
      s=choose(881);
      sky={id:'snow'};
      const frozen=foe();
      tick(2.41);
      check(close(s.wait,1.44)&&frozen.slowUntil>clock,'Calafrio na neve');
      s=choose(882);
      const wounded=foe();
      wounded.hp--;
      pathHit('dex_fishiousRend',wounded,5,2,2);
      check(!s.fury,'Frenesi ignora inimigo ferido');
      for(let i=0;i<6;i++) pathHit('dex_fishiousRend',foe(),5,2,2);
      check(close(attackPower(),1.25)&&s.fury===5,'Cinco cargas de Frenesi');
      tick(3.8);
      check(s.fury===4,'Decaimento de Frenesi');
      s=choose(29,2);
      for(let j=0;j<6;j++) foe(50).poison={until:clock+5};
      tick(1.65);
      check(s.stats.armor===2&&!shots.length,'Defesa de Nidoqueen');
      damage(p,5,4,false,false,'Contato');
      check(shots.length===12&&!s.fill,'Anel antecipado');
      shots[0].drawMachine(g,shots[0]);
      const poisoned=foe();
      shots[0].impact(poisoned);
      check(poisoned.poison.until>clock,'Espinho venenoso');
      s=choose(32,2);
      const prey=foe(55);
      tick(2.99);frames(34);
      check(prey.poison && p.moveFields?.some(z=>z.key==='hornQuake'),'Nidoking investe e racha o chão');
      s=choose(173,2);
      const inView=foe();
      for(let i=0;i<53;i++) familyKits.event('kill',inView);
      check(!s.full,'Lua crescente');
      tick(0.25);
      check(s.full===7 && close(damageBonus(18),0.4),'Lua cheia');
      tick(0.01);tick(0.31);
      check(inView.hp<1000,'Feixe de luar');
      p.hp=45;
      act('dex_moonlight',inView);frames(56);
      check(p.hp>45,'Moonlight cura sob a lua cheia');
      tick(7);check(!s.full&&!damageBonus(18),'Fim da lua cheia');
      s=choose(489);
      p.hp=60;
      for(let i=0;i<10;i++){p.x+=180;tick(0.1);}
      check(s.count===6&&s.drift>=0.99,'Seis bolhas de Phione');
      const current=foe();
      tick(0.5);
      check(!s.drift&&s.count===2&&p.hp===66&&current.hp<1000,'Explosão e cura');
    });
    assert.deepEqual(errors,[]);
    console.log('OK · sete famílias fósseis, dois Nidoran, Cleffa e Phione com seus golpes e traços');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
