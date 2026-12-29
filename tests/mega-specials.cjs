// Exercita os especiais no HTML distribuído, incluindo o desenho em modo paisagem.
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
      function check(ok,msg) { if (!ok) throw Error(msg); }
      const close = (a,b) => Math.abs(a-b)<1e-5;
      const moves = new Map(), shapes = {};
      for (const mega of Object.values(megaDex.stones)) {
        const s = megaSpecials.spec(mega.special);
        check(s && s.tag === mega.tag && s.last === mega.attack, mega.name + ' · ficha');
        moves.set(s.id,mega);
      }
      // Mesmo parceiro e alvos para isolar os parâmetros de cada especial dos
      // modificadores individuais de atributos e das passivas de cada família.
      starter = 1;
      begin(9555);
      resume();
      p.form = 2;
      p.id = aid();
      p.lv = 28;
      const actor = { ...p };
      const dt = 1/90;
      function tick(paint) {
        clock += dt;
        p.ult -= dt;
        if (!p.lunge || p.dash) stepMotion(dt);
        tickActions(dt);
        if (paint) {
          paintSpecialMoves(ctx);
          uniqueSpecials.icon(ctx,20,20,32);
        }
      }
      for (const [key, mega] of moves) {
        p = { ...actor, angle:0, ult:0, apex:{ gems:[], active:{...mega,left:20} } };
        en = [];
        clock = 0;
        const s = megaSpecials.spec(key);
        shapes[s.shape] = 1+(shapes[s.shape] || 0);
        const place = dx => {
          const target = spawnWild(false,0,50,613,true);
          return Object.assign(target,{ x:p.x+dx, y:p.y, hp:1e6, max:1e6, types:[], r:14 });
        };
        const foe = place(s.shape === 'trail' ? 4 : 50);
        const second = place(119);
        const cd = Math.max(4,s.cd * paceOf());
        check(close(rechargeTime(),cd),key + ' · recarga da forma');
        check(specialName(2) === s.last && specialHint().includes(s.text), key + ' · descrição');
        superMove();
        if (s.shape === 'chain') {
          check(p.bladeChain?.left === 5 && p.lunge, key + ' · começo da corrente');
          for (let i=0;i<11;i++) tick(i%3===0);
          check(p.bladeChain?.until > clock && !p.lunge,key + ' · janela');
          const hits = p.specialPulses;
          check(hits.length === 1+s.orbs && hits[0].shape === 'slash',key + ' · esferas');
          if (s.orbs) check(close(hits[1].power,hits[0].power/2),key + ' · dano das esferas');
          for (let i=1;i<6;i++) {
            superMove();
            check(p.bladeChain?.left === 5-i,key + ' · salto ' + i);
            for (let j=0;j<11;j++) tick(j===8);
          }
          check(!p.bladeChain && close(p.ultDuration,cd),key + ' · fim da corrente');
        } else {
          check(close(p.specialCharge?.time,s.prep) && close(p.ultDuration,cd),key + ' · preparo');
          let steps = 0;
          while (p.specialCharge && steps++ < 56) tick(steps === 2);
          if (s.shape === 'dash') {
            check(p.dash && p.inv>0,key + ' · início da corrida');
            for(let i=0;i<28;i++) tick(i%3===0);
            check(!p.dash && p.specialPulses.some(v=>v.shape==='blast') &&
              p.specialPulses.some(v=>v.shape==='flare'),key + ' · trilha e explosão');
          } else {
            const pulses=p.specialPulses;
            check(pulses?.length === s.n,key+' · quantidade');
            const v=pulses[0];
            check(close(v.power,s.a*(1+.04*(p.lv-1))) && v.tag===s.tag,key+' · potência');
            check(v.statusSpec?.status === s.statusSpec?.status,key + ' · efeito secundário');
            if (s.shape === 'bolt') check(close(v.x,foe.x) && close(pulses[1].x,second.x),key+' · mira');
            if (s.shape === 'wave') check(pulses.every(x=>close(x.dx,175*unitScale)) &&
              pulses[0].x < pulses[4].x && pulses[0].y < pulses[8].y,key+' · onda');
            if (s.shape === 'ring') check(close(pulses[0].dx,210*unitScale) &&
              close(pulses[s.n/2].dx,-210*unitScale),key+' · leque radial');
          }
        }
        const frames = s.shape === 'trail' ? 550 : 170;
        for (let i=0; i<frames; i++) tick(i<84 && i%11===0);
        check(foe.hp < 1e6 && Number.isFinite(foe.hp),key + ' · dano');
        check(!p.specialPulses.length && !p.specialCharge && !p.dash && !p.bladeChain,key+' · limpeza');
        p.apex.active=null;
        check(!megaSpecials.current() && specialName(2)==='Blast Burn',key+' · retorno ao especial normal');
      }
      return { attacks:moves.size, shapes };
    });
    assert.deepEqual(errors,[]);
    assert.equal(result.attacks,52);
    assert.deepEqual(result.shapes,{ nova:12, dash:1, ring:5, chain:11, bolt:9, wave:5, rain:7, trail:2 });
    console.log(result);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
