// Cada forma alternativa é exercitada na simulação real, com um alvo ao alcance.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const count = await page.evaluate(() => {
      const specs = {
        closeCombat: ['Close Combat',11,8,4,0,40],
        astralBarrage: ['Astral Barrage',7,9,16,null,50],
        diamondStorm: ['Stone Edge',17,10,16,null,52],
        dragonClaw: ['Dragon Claw',3,7,6,8,54],
        expandingForce: ['Expanding Force',13,9,2,null,50],
        phantomForce: ['Phantom Force',7,7,6,6,58],
        dracoMeteor: ['Draco Meteor',3,11,16,null,52],
        nightSlash: ['Night Slash',14,7,6,6,56],
        focusBlast: ['Focus Blast',11,7,10,null,70],
        heavySlam: ['Heavy Slam',15,7,8,null,78],
      };
      const check = (ok, msg) => { if (!ok) throw Error(msg); };
      const run = ticks => {
        for (let j=0; j<ticks; j++) {
          clock += 1/90;
          tickActions(1/90);
        }
      };
      const visited = new Set();
      let rows = 0;
      for (let i=27; partners.valid(i); i++) {
        const stage = partners.maxForm(i);
        const key = partners.branchSpecial(i,stage);
        if (!key) continue;
        check(!partners.branchSpecial(i,0),'Antes de evoluir: '+key);
        check(specs[key], 'Especial sem teste: '+key);
        visited.add(key);
        rows++;
        const [name, type, cd, count, orbs, basePower] = specs[key];
        starter = i;
        mode = 'guide';
        check(specialName(stage)===name,'Guia de '+partners.title(i,stage)+' · '+specialName(stage));
        begin(55661);
        resume();
        for(let f=1; f<=stage; f++) {
          p.form=f;
          addFormStats();
        }
        p.id=aid();
        p.lv=partners.level(i,stage);
        p.hp=p.max;
        p.angle=0;
        check(specialName(stage)===name && specialHint().includes(name), 'Pausa · '+name);
        check(uniqueSpecials.tag()===type && uniqueSpecials.recharge()===cd, 'Tipo e recarga · '+name);
        const e=spawnWild(false,0,65,613,true);
        e.x=p.x+65;e.y=p.y;
        e.hp=e.max=1e6;
        en=[e];
        superMove();
        const power=basePower*(1+0.04*(p.lv-1));
        if(orbs!==null){
          check(p.bladeChain?.jumping && p.bladeChain.left===count-1 && !!p.lunge,'Investida · '+name);
          run(4);
          playfield(ctx);
          for (let j=0; j<8 && p.bladeChain?.jumping; j++) run(1);
          check(p.bladeChain && !p.bladeChain.jumping && p.inv>0,'Janela entre ataques · '+name);
          const hits=p.specialPulses;
          check(hits[0].shape==='slash' && hits[0].power===power,'Golpe final · '+name);
          check(hits.filter(v=>v.shape==='ring' && v.power===power/2).length===orbs,'Esferas · '+name);
          playfield(ctx);
          run(49);
          check(!p.bladeChain && p.ult>0, 'Fim da sequência · '+name);
        } else {
          check(p.ult>0 && p.specialCharge?.spec?.id===key, 'Preparo · '+name);
          playfield(ctx);
          run(Math.ceil(p.specialCharge.time*90)+1);
          check(p.specialPulses.length===count,'Quantidade · '+name);
          check(p.specialPulses.every(v=>v.power===power && v.tag===type),'Dano · '+name);
          playfield(ctx);
          run(19);
          playfield(ctx);
        }
        run(200);
        check(e.hp<e.max && !p.specialPulses?.length,'Dano e limpeza · '+name);
        const teraType=type===8?13:8;
        battleForms.tera(teraType);
        check(battleForms.activate(1),'Ativação Tera · '+name);
        check(uniqueSpecials.tag()===teraType && specialName(p.form)!==name,'Prioridade Tera · '+name);
        battleForms.tick(21);
        check(specialName(p.form)===name,'Retorno da forma · '+name);
      }
      check(visited.size===Object.keys(specs).length,'Faltam especiais das rotas, testados '+visited.size);
      return rows;
    });
    assert.equal(count,13);
    assert.deepEqual(errors,[]);
    console.log('OK · 13 rotas, 10 especiais, tipo, recarga, dano, quantidade, animação e prioridade Tera');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
