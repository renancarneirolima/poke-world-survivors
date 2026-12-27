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
    const names = await page.evaluate(() => {
      function check(ok, label) { if (!ok) throw Error(label); }
      function reset(who, stage = 2) {
        starter = who;
        begin(9555);
        resume();
        for (let i = 1; i <= stage; i++) {
          p.form = i;
          addFormStats();
        }
        p.id = aid();
        p.lv = stage === 2 ? 28 : 1;
        p.hp = p.max;
        p.angle = 0;
      }
      const seen = new Set();
      for (let tag = 0; tag <= 18; tag++) {
        if (tag === 6) continue;
        for (const stage of [0, 2]) {
          reset(1, stage);
          const before = specialName(stage);
          battleForms.tera(tag);
          check(battleForms.activate(1), 'Ativação Tera ' + tag);
          const name = specialName(stage);
          seen.add(name);
          check(name && battleForms.title() === name && specialHint().includes(name), 'Descrição de ' + name);
          check(rechargeTime() >= 4, 'Recarga de ' + name);
          const e = spawnWild(false, 0, tag === 4 ? 12 : 52, 613, true);
          e.x = p.x + (tag === 4 ? 12 : 52);
          e.y = p.y;
          e.hp = e.max = 1e6;
          en = [e];
          superMove();
          check(p.ult > 0, 'Especial não ativado ' + name);
          for (let n = 0; n < 400; n++) {
            clock += 1 / 90;
            battleForms.tick(1 / 90);
            if (p.dash) stepMotion(1 / 90);
            tickActions(1 / 90);
            if (n === 1 || n === 40 || n === 65 || n === 110) playfield(ctx);
          }
          check(e.hp < 1e6, 'Sem dano em ' + name);
          check(!p.specialPulses?.length && !(p.toxicSteps > 0), 'Limpeza de ' + name);
          battleForms.tick(16);
          check(specialName(stage) === before, 'Volta ao especial original');
        }
      }
      for (let i = 0; i < 27; i++) {
        starter = i;
        check(specialKind() === ([6,24].includes(i) ? 3 : i % 3), 'Grupo de especiais do inicial ' + i);
      }
      reset(0);
      const initialMax = p.max;
      battleForms.mega();
      check(battleForms.activate(0), 'Mega inicial');
      const initialStats = { hp: p.max, power: p.power };
      battleForms.shards({ uid: 55, types: [3, 8], x: p.x + 100, y: p.y });
      rifts.visit({ i: 0 });
      check(p.apex.gems.length === 0, 'Fragmentos do mapa não entram na fenda');
      battleForms.tick(21);
      rifts.leave(false);
      check(!battleForms.title() && p.max === initialMax && p.apex.gems.length === 1,
        'Fim de Mega na fenda');
      battleForms.tick(65);
      rifts.visit({ i: 0 });
      check(battleForms.activate(0), 'Mega ativada na fenda');
      rifts.leave(false);
      check(p.max === initialStats.hp && p.power === initialStats.power, 'Mega continua após a fenda');
      battleForms.tick(20);
      check(p.max === initialMax, 'Mega termina sem alteração permanente');
      reset(1);
      p.moves.quick = 1;
      const t = spawnWild(false, 0, 52, 613, true);
      t.x = p.x + 52;
      t.y = p.y;
      en = [t];
      runTechniques(t);
      check(!uniqueSpecials.manual() && p.cooldowns.quick > clock, 'Quick Attack é automático por padrão');
      reset(1);
      p.moves.quick = 1;
      battleForms.mega();
      battleForms.tera(3);
      p.apex.choice = true;
      hold();
      check($('#manualLunges'), 'Alternar o controle na pausa');
      $('#manualLunges').click();
      check(uniqueSpecials.manual(), 'Investida manual');
      resume();
      runTechniques(t);
      check(!p.cooldowns.quick, 'Sem disparo automático ao usar controle manual');
      for (const hand of [0, 1]) for (const skill of [0, 1, 2]) {
        Object.assign(mobilePrefs, { hand, skill });
        resize();
        const keys = battleForms.buttons();
        const b = keys.find(k => k.code === 3);
        check(keys.length === 4 && b && b.x >= b.r && b.x + b.r < W && b.y >= b.r && b.y + b.r < H &&
          dist(b, touchSkill) > b.r + touchSkill.r * 1.22 && !keys.some(k => k !== b && dist(k, b) < k.r + b.r),
          'Investida e botões de forma juntos');
        playfield(ctx);
      }
      const manual = battleForms.buttons().find(k => k.code === 3);
      check(battleForms.tap(manual.x, manual.y) && p.lunge?.options.key === 'quick' && !p.ult, 'Investida por toque');
      check(!uniqueSpecials.trigger(), 'Respeita a recarga');
      p.lunge = null;
      p.moves.turn = 1;
      en = [spawnWild(false, 0, 28, 613, true)];
      en[0].x = p.x + 28;
      en[0].y = p.y;
      keydown({ key: 'Shift', target: document.body });
      check(p.lunge?.options.key === 'turn', 'U-turn pelo teclado');
      finishTape(false);
      check(validRecording(savedRun) && savedRun.commands.some(c => c[1] === 'toggleLunges') &&
        savedRun.commands.some(c => c[1] === 'lunge'), 'Controle manual no replay');
      if (typeof partners !== 'undefined') {
        menu();
        for (let i = 27; i < 128 && partners.valid(i); i++) {
          starter = i;
          check(specialName(0) && specialName(2), 'Nomes dos especiais de ' + partners.title(i));
        }
      }
      return seen.size;
    });
    assert.equal(names, 36);
    assert.deepEqual(errors, []);
    console.log('OK · Especiais dos 27 iniciais, 36 versões de 18 tipos, Mega, fendas e controle manual de Quick Attack e U-turn');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
