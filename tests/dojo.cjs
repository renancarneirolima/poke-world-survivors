const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const game = path.resolve(process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html'));
    const open = async () => {
      await page.locator('.card').first().waitFor();
      await page.evaluate(() => { starter = 1; openTraining(); });
      await page.locator('[data-tab=tower]').tap();
    };
    await page.goto(pathToFileURL(game).href);
    await open();
    assert.equal(await page.locator('[data-floor]:disabled').count(), 4);
    await page.locator('#labReset').tap();
    await page.evaluate(() => {
      for (let i = 0; i < 179; i++) dojo.frame(1 / 90);
      if (clock || lab.frames || lab.trial.ready !== 1) throw Error('Contagem regressiva');
      dojo.frame(16);
      if (!lab.trial.done || lab.trial.won || lab.frames !== 1350) throw Error('Prova deve expirar sem movimento');
    });
    await page.locator('#labReset').tap();
    await page.keyboard.down('d');
    await page.evaluate(() => {
      dojo.frame(3.8);
      if (!p.moving || p.x < 60) throw Error('Movimento pelo teclado');
    });
    await page.keyboard.up('d');
    await page.evaluate(() => {
      dojo.frame(14);
      if (!lab.trial.won || !p.training || p.id !== 66) throw Error('Primeira prova');
    });
    await page.locator('[data-floor="1"]').tap();
    const b = await page.locator('#labArena').boundingBox();
    await page.touchscreen.tap(b.x + b.width * 181 / 420, b.y + b.height * 100 / 174);
    await page.evaluate(() => {
      if (!lab.trial.aim || !lab.trial.started) throw Error('Movimento por toque');
      dojo.frame(18);
      if (!lab.trial.won) throw Error('Prova de dano em área ' + lab.trial.progress);
      for (let i = 2; i <= 4; i++) {
        if (camp.data.partners[891] !== (i === 2 ? undefined : true)) throw Error('Desbloqueio de Kubfu');
        ui.querySelector('[data-floor="' + i + '"]').click();
        $('#labReset').click();
        const t = lab.trial;
        if (t.i !== i || p.id !== (i === 2 ? 66 : 891)) throw Error('Participante da prova ' + i);
        dojo.frame(2);
        while (!t.done) {
          if (i === 4) {
            const e = nearest(p), a = angle(e, p);
            t.aim = { x: e.x + Math.cos(a) * 40, y: e.y + Math.sin(a) * 40 };
          } else t.aim = { x: i === 2 ? 71 : 50, y: 4 };
          dojo.frame(1/30);
        }
        if (!t.won) throw Error('Prova ' + i + ' · ' + t.progress);
        if (dojo.hasStyle('dark') !== (i >= 3) || dojo.hasStyle('water') !== (i === 4)) throw Error('Estilo');
        if (kills || p.xp || loot.length || !p.training || tape) throw Error('Vazamento de progresso');
      }
      if (!camp.data.partners[892]) throw Error('Urshifu');
      const draw = Math.random;
      try {
        for (const lucky of [false,true]) {
          ui.querySelector('[data-floor="2"]').click();
          $('#labReset').click();
          Math.random = () => lucky ? .09999 : .10;
          const t = lab.trial;
          t.hits = t.def.target;
          dojo.resolve();
          if (!!camp.load().shiny[891] !== lucky) throw Error('Shiny de Kubfu ao repetir o 3º andar');
        }
      } finally { Math.random = draw; }
    });
    await page.reload();
    await open();
    assert.equal(await page.locator('[data-floor]:disabled').count(), 0);
    assert.equal(await page.evaluate(() => dojo.hasStyle('dark') && dojo.hasStyle('water')), true);
    await page.locator('[data-tab=build]').tap();
    assert.equal(await page.evaluate(() => !lab.trial && starter === 1 && p.training && !$('#labShift').hidden), true);
    await page.locator('[data-tab=solo]').tap();
    assert.equal(await page.evaluate(() => p.id === 4 && lab.frames === 0), true);
    assert.deepEqual(errors, []);
    console.log('OK · Torre, toque, teclado, contagem, derrota, cinco vitórias, Kubfu e os estilos de Urshifu');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
