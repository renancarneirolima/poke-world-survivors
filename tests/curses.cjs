const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 640, height: 320 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const stats = await page.evaluate(() => {
      starter = 1;
      begin(527);
      take(0);
      const keys = {};
      const draws = () => [streams.loot, streams.cards, streams.battle, streams.wild].join('/');
      const initial = draws();
      for (clock = 89; clock <= 90; clock++) {
        for (let i = 0; i < 2048; i++) {
          const spot = { x: i, y: 34 };
          curses.find(spot);
          if (p.curseOffer) {
            if (clock < 90) throw Error('Arca antecipada');
            (keys[p.curseOffer] ??= []).push(i);
            delete p.curseOffer;
          }
        }
      }
      if (initial !== draws()) throw Error('A arca mudou os sorteios dos outros itens');
      clock = 90;
      const x = keys.flameOrb[0];
      p.x = x; p.y = 34;
      const opened = tickEncounter({ kind: 'chest', until: 150, x, y: 34, ambushed: true, time: 2.99 }, 0.02);
      if (opened || p.curseOffer !== 'flameOrb') throw Error('A arca não ofereceu o item esperado');
      p.balls = 1;
      collect(1/90);
      if (mode !== 'curseOffer' || p.balls !== 1) throw Error('A Poké Ball apagou a oferta');
      const rect = ui.querySelector('.curse-panel').getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > innerHeight || rect.width > innerWidth) throw Error('Painel cortado');
      return Object.values(keys).map(list => list.length);
    });
    assert.equal(stats.length, 4);
    assert.ok(stats.every(n => n > 170 && n < 350));
    await page.keyboard.press('2');
    assert.equal(await page.evaluate(() => mode === 'play' && !p.curses?.length), true);
    await page.evaluate(() => {
      p.balls = 0;
      p.curseOffer = 'choiceBand';
      curses.prompt();
    });
    await page.keyboard.press('1');
    await page.evaluate(() => {
      if (!p.curses.includes('choiceBand') || !cardPool().every(([key]) => gear.includes(key) || p.moves[key]))
        throw Error('Choice Band deixou entrar um golpe novo');
      const n = held().length;
      p.curseOffer = 'lifeOrb';
      curses.prompt();
      window.beforeCurses = [p.power, n];
    });
    await page.waitForTimeout(470);
    await page.locator('.curse-panel button').first().tap();
    await page.evaluate(() => {
      const [power, count] = window.beforeCurses;
      if (Math.abs(p.power - power - 0.30) > 1e-7 || held().length !== count) throw Error('Força ou espaço incorreto');
      p.max = p.hp = 100;
      p.inv = 0;
      const enemy = { x: 50, y: 50, hp: 100 };
      basicVolley(1, enemy, attackStats('basic'), false);
      curses.cast();
      if (p.hp !== 99 || p.inv !== 0) throw Error('Life Orb gastou mais de uma vez ou gerou invencibilidade');
      clock++;
      curses.cast();
      if (p.hp !== 98) throw Error('Life Orb não recarregou');
      for (let i = 0; i < 128; i++) curses.find({x: i, y: 32});
      if (p.curseOffer) throw Error('Terceira maldição');
      hold();
      if (!ui.textContent.includes('Life Orb')) throw Error('Maldição invisível na pausa');
      resume();
      finishTape(false);
      const action = savedRun.commands.find(c => c[1] === 'chooseCurse' && c[2][0] === 0);
      if (!action || !validRecording(savedRun)) throw Error('Gravação inválida');
      if (validRecording({ ...savedRun, commands: [[0, 'chooseCurse', [2], 'curseOffer']] }))
        throw Error('Replay aceitou decisão inexistente');
      begin(992);
      take(0);
      if (p.curses) throw Error('As maldições passaram para outra partida');
      const chance = attackStats('basic').chance;
      for (const id of ['flameOrb', 'ironBall']) {
        const pace = p.pace, armor = p.armor || 0;
        p.curseOffer = id;
        curses.prompt();
        filmCommand(action);
        if (id === 'ironBall' && (p.pace !== pace - 13 || p.armor !== armor + 1))
          throw Error('Iron Ball sem defesa ou penalidade');
      }
      if (Math.abs(attackStats('basic').chance - chance - 0.1) > 1e-7) throw Error('Chance de queimadura');
      p.max = p.hp = 100;
      for (let frame = 0; frame < 90; frame++) curses.tick(1/90);
      if (p.hp !== 99.3) throw Error('Custo do Flame Orb');
      p.hp = 1.2;
      curses.tick(0.5);
      if (p.hp !== 1) throw Error('Custo letal');
    });
    assert.deepEqual(errors, []);
    console.log('OK · quatro maldições, arca, limites, pausa, teclado, toque e reprodução');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
