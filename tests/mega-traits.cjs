const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'});
  try {
    const page = await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=> { window.requestAnimationFrame=()=>1; });
    const file=process.env.GAME || path.join(__dirname,'..','Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      const check=(value,reason)=>{if(!value)throw Error(reason);};
      const close=(a,b)=>Math.abs(a-b)<1e-6;
      const g=document.createElement('canvas').getContext('2d');
      const foe=(x=30,y=0)=>Object.assign(spawnWild(false,0,32,613,true),{
        x:p.x+x,y:p.y+y,hp:1000,max:1000,r:10,big:false,elite:false,types:[],
      });
      const count=key=>p.moveFields?.filter(z=>z.key===key&&!z.dead&&z.until>clock).length||0;
      function sample(id,stage=0) {
        starter=ids.length;
        while (partners.valid(starter) && (partners.dex(starter)!==id || stage && partners.dex(starter,1)!==stage)) starter++;
        check(partners.valid(starter),'Família '+id);
        begin(71475);
        take(0);
        resetClimate();
        Object.assign(p,{power:1,area:0,armor:0,passive:null,shiny:false,hp:100,max:100,inv:0,
          buffs:{},level:1,lv:1,moves:{[opening()]:1},form:+!!stage,id:stage||id,angle:0});
        check(p.talent && familyKits.summary().length,'Cadastro '+id);
        p.talent.x=p.x;
        p.talent.y=p.y;
        en=[];
        return p.talent;
      }
      function advance(dt) {
        clock+=dt;
        familyKits.tick(dt);
        tickActions(dt);
        for(const z of p.moveFields || []) if(z.lineTrait && z.paint) {
          g.save();
          z.paint(g,z);
          g.restore();
        }
      }
      function frames(n) {for(let j=0;j<n;j++) advance(1/90);}
      function boost(on) {p.apex={active:on ? {kind:'test'}:null};}
      difficulty=0;
      let s=sample(115);
      const first=foe();
      pathHit('dex_cometPunch',first,20,6,10);
      const after=first.hp;
      familyKits.event('hit','dex_cometPunch',first,20);
      check(s.wait===0.42 && count('kitArc')===1,'Um filhote por janela');
      advance(0.05);advance(0.12);
      check(first.hp<after,'Ataque do filhote');
      s=sample(127);
      const full=foe(), low=foe(28);
      low.hp=180;
      advance(0.91);
      check(full.mark?.power===0.25 && low.hp<=0,'Pinças e finalização');
      boost(true);advance(1.81);
      check(shots.at(-1)?.pierce===6,'Lâmina da Mega');
      s=sample(227);
      for(let i=0;i<6;i++) {p.x+=61;advance(0.1);}
      check(count('kitFeather')===5,'Limite das penas');
      const f=foe(-76);
      advance(0.01);
      check(f.slowUntil>clock,'Lentidão da pena');
      s=sample(529,530);
      const target=foe(108);
      act('dex_drillRun',target);
      check(p.hidden && p.flight?.drill,'Escavação');
      frames(34);
      check(!p.hidden && !p.flight && s.tunnels===1 && count('kitHole')===2,'Saída e dois buracos');
      check(delayed.length>=6,'Desabamento');
      for(let i=1;i<6;i++) {
        familyKits.event('cast','dex_drillRun');
        familyKits.event('surfaced');
      }
      check(count('kitHole')===5 && loot.some(o=>o.value===3*p.lv),'Limite de buracos e XP do sexto túnel');
      s=sample(780);
      p.hp=45;
      const near=foe();
      advance(0.02);
      check(close(attackPower(),1.25)&&near.hp<1000&&p.inv>=1,'Fúria e rugido');
      p.hp=15; advance(0.01);
      check(close(paceOf(),0.88)&&close(areaScale(),1.15),'Fúria máxima');
      s=sample(307);
      const opponent=foe(60);
      act('dex_highJumpKick',opponent);
      frames(42);
      check(s.focus===1 && close(attackPower(),1.05),'Concentração ao acertar o salto');
      familyKits.event('judged',false);
      check(s.focus===0 && p.hp===94,'Queda');
      p.hp=4; familyKits.event('judged',false);
      check(p.hp===1,'Queda não nocauteia');
      boost(true);
      for(let i=0;i<10;i++) familyKits.event('judged',true);
      familyKits.event('judged',false);
      check(s.focus===8 && close(attackPower(),1.4),'Mega mantém a sequência');
      s=sample(322);
      const victim=foe();
      advance(9);
      check(count('kitArc')===4,'Erupção com PV cheios');
      advance(0.9);
      check(count('kitMagma')===4 && victim.hp<1000,'Poças de magma');
      s=sample(427);
      const point=foe(9);
      advance(1/90);
      check(p.lunge && s.air && p.inv>=0.34,'Salto de Buneary');
      frames(24);
      check(s.counter>0 && !p.lunge,'Contragolpe disponível');
      boost(true);
      act('dex_dizzyPunch',point);
      check(!s.counter && count('dex_dizzyPunch')===3,'Três socos da Mega');
      s=sample(669,671);
      const flowerFoe=foe(86);
      p.hp=40; advance(1.5);
      check(p.hp===41 && count('kitFlower')===1,'Jardim de Florges');
      advance(0.5);
      check(shots.at(-1)?.element===18,'Disparo da flor');
      for(let i=0;i<130;i++) advance(0.1);
      check(count('kitFlower')<=5 && p.hp>41 && flowerFoe.hp>0,'Jardim persistentemente limitado');
      s=sample(669,10061);
      advance(1.5);
      check(count('kitFlower')===1,'Flor Eterna');
      playback={run:{}};
      delete p.talent;
      familyKits.start();
      check(!p.talent,'Replay legado não adiciona os kits');
      playback=null;
    });
    assert.deepEqual(errors,[]);
    console.log('OK · nove mecânicas, duas flores, bônus de Mega e compatibilidade com replays anteriores');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
