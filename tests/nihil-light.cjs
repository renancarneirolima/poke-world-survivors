// O feixe acerta só uma vez por alvo, mesmo durante toda a duração da luz.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel:process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport:{ width:844, height:390 }, isMobile:true, hasTouch:true,
    });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname,'..','Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const result = await page.evaluate(() => {
      starter = 0;
      while (partners.valid(starter) && partners.refKey() !== 'zygarde') starter++;
      begin(556,true);
      if (p.cubePath) p.cubePath.maxForm=2;
      for (let i=1;i<=2;i++) { p.form=i; addFormStats(); }
      const key='dex_coreEnforcer';
      Object.assign(p,{id:aid(),x:0,y:16,lv:28,angle:0,moves:{[key]:1},mods:{},evolved:{}});
      const id=battleForms.trainingOptions().find(([,s])=>s==='Mega Zygarde')[0];
      battleForms.lab(id);
      const label=info(key).name;
      en=[];
      const foe=(x,y=0)=>Object.assign(spawnWild(false,0,42,613,true),{x,y,hp:10000,max:10000,
        ward:10000,wardUntil:99,types:[],r:12});
      const a=foe(76), b=foe(245), off=foe(30,250);
      act(key,a);
      const count=p.moveFields.length;
      const tick=t=>{ clock=t;tickEarlyMoves();paintEarlyMoves(ctx); };
      tick(.12);
      const amounts=[a.hp,b.hp];
      const late=foe(120);
      tick(.26);
      const last=foe(120);
      tick(.50);
      tick(.68);
      battleForms.tick(20);
      return {label,count, both:amounts.every(h=>h<10000),untouched:off.hp===10000,
        single:a.hp===amounts[0] && b.hp===amounts[1],window:late.hp<10000 && last.hp===10000,
        ward:a.ward===10000 && !a.ignoreWard,after:info(key).name,cleared:p.moveFields.length===0};
    });
    assert.deepEqual(result,{label:'Nihil Light',count:1,both:true,untouched:true,single:true,window:true,
      ward:true,after:'Core Enforcer',cleared:true});
    assert.deepEqual(errors,[]);
    console.log('OK · Mega Zygarde, Nihil Light, penetração, duração, alvo único e reversão');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
