// Exercita a Arena pelo menu da Base sem iniciar partidas da campanha.
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const open = async (standard) =>
      page.evaluate((standard) => {
        openCamp(4);
        document.querySelector('[onclick="arena.open()"]').click();
        if (standard) arena.open(true, 1);
        lobby();
        return {
          account: localStorage.getItem('pws.camp.v1'),
          run: localStorage.getItem('pws.lastReplay'),
          starter,
          difficulty,
        };
      }, standard);
    const routes = await page.evaluate(() => {
      openCamp(4);
      Math.random = rng(5516);
      const prev = starter;
      let i = 0;
      for (; partners.valid(i); i++) {
        starter = i;
        arena.open();
        if (ui.textContent.includes('undefined')) throw Error('Seleção da Arena, rota ' + i);
      }
      starter = prev;
      return i;
    });
    assert.ok(routes >= 27);
    for (const standard of [false, true]) {
      const before = await open(standard);
      await page.locator('[onclick="arena.start()"]').tap();
      await page.waitForFunction(() => mode === 'arena', null, { polling: 40 });
      // O toque deve continuar funcionando ao mesmo tempo que o segundo
      // dedo pressiona um golpe. A pausa é acessível sem teclado.
      const touch = await page.context().newCDPSession(page);
      const point = (x, y, id = 0) => ({ x, y, id, force: 1 });
      const press = (type, touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints });
      await press('touchStart', [point(81, 311)]);
      await press('touchMove', [point(120, 311)]);
      await press('touchStart', [point(120, 311), point(710, 344, 1)]);
      await press('touchMove', [point(120, 311), point(660, 309, 1)]);
      await press('touchEnd', []);
      await page.touchscreen.tap(811, 31);
      await page.locator('[onclick="arena.back()"]').waitFor({ timeout: 2500 });
      assert.match(await page.locator('#ui').textContent(), /Pausa/);
      await page.locator('[onclick="arena.back()"]').tap();
      await page.locator('[onclick="arena.back()"]').waitFor({ state: 'detached', timeout: 2500 });
      await page.keyboard.down('d');
      await page.evaluate(() => arena.frame(2));
      await page.keyboard.up('d');
      await page.keyboard.press('q');
      await page.keyboard.press('p');
      assert.match(await page.locator('#ui').textContent(), /Pausa/);
      await page.keyboard.press('p');
      const result = await page.evaluate((standard) => {
        let choices = 0;
        for (let i = 0; i < (standard ? 460 : 220); i++) {
          arena.frame(1);
          if (document.querySelector('.arena-choice')) {
            choices++;
            arena.choose(choices % 3);
          }
          if ($('#ui .camp-top')) break;
        }
        const title = $('#ui .camp-top')?.textContent || '';
        const players = [...ui.querySelectorAll('article')].map((el) => el.textContent);
        const after = {
          account: localStorage.getItem('pws.camp.v1'),
          run: localStorage.getItem('pws.lastReplay'),
          starter,
          difficulty,
        };
        arena.leave();
        return { title, choices, players, after, mode };
      }, standard);
      assert.match(result.title, /Empate|Vitória|Derrota/);
      assert.equal(result.mode, 'camp');
      assert.ok(result.players.some((line) => !line.endsWith(' 0 pts') && /[1-9]\d* pts/.test(line)));
      assert.equal(result.players.length, standard ? 8 : 6);
      assert.ok(result.choices > 0);
      assert.deepEqual(before, result.after);
      console.log(
        'OK · ' +
          result.players.length +
          ' participantes · ' +
          result.title +
          ' · ' +
          result.choices +
          ' escolhas',
      );
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
