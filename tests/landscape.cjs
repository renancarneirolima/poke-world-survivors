// Celular em paisagem. Usa entradas de toque reais do mecanismo Chromium.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    for (const [width, height, dpr] of [
      [844, 390, 3],
      [740, 360, 2],
      [667, 320, 2],
      [568, 320, 2],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: dpr,
        isMobile: true,
        hasTouch: true,
      });
      page.on('pageerror', (e) => {
        console.error(e.message);
        process.exitCode = 1;
      });
      await page.addInitScript(() => {
        window.requestAnimationFrame = (f) => {
          window.paint = f;
          return 1;
        };
      });
      await page.goto(pathToFileURL(path.resolve(__dirname, '../Poke World Survivors.html')).href);
      await page.evaluate(async () => {
        await document.fonts.ready;
        Math.random = rng(1920);
        paint(1000);
      });
      const tap = async (sel, fractionX = 0.5) => {
        const b = await page.locator(sel).first().boundingBox();
        assert(
          b && b.y >= 0 && b.y + b.height <= height + 1 && b.x >= 0 && b.x + b.width <= width + 1,
          sel + ' ' + JSON.stringify(b),
        );
        await page.touchscreen.tap(b.x + b.width * fractionX, b.y + b.height / 2);
      };
      const settle = async () => {
        await page.evaluate(async () => {
          await Promise.all(
            document
              .getAnimations()
              .filter((a) => a.effect.getTiming().iterations === 1)
              .map((a) => a.finished.catch(() => {})),
          );
        });
      };
      const inspect = async (name) => {
        if (process.env.SHOTS)
          await page.screenshot({
            path: path.join(process.env.SHOTS, 'touch' + width + name + '.png'),
            scale: 'css',
          });
      };
      await settle();
      await inspect('Menu');
      assert(
        await page.evaluate(() => {
          let btn = $('.journal-menu');
          return (
            getComputedStyle(btn).fontSize !== '0px' &&
            $('.menu header h1').getBoundingClientRect().right <= $('.menu aside').getBoundingClientRect().left + 1
          );
        }),
        'cabeçalho ' + width,
      );
      for (const i of [1, 2, 3, 0]) {
        await tap('.difficulty button:nth-child(' + (i + 1) + ')');
        assert.equal(await page.evaluate(() => difficulty), i);
      }
      await tap('.card.type1');
      await tap('#confirm');
      await settle();
      await inspect('Pick');
      const cards = await page
        .locator('.pick')
        .evaluateAll((nodes) => nodes.map((a) => a.getBoundingClientRect().bottom));
      assert.equal(cards.length, 3);
      assert(Math.max(...cards) <= height, 'cartas fora da tela ' + width);
      await tap('.pick');
      const skill = await page.evaluate(() => {
        if (mode !== 'play' || !touchSkill || en.length) throw Error('abertura');
        const b = world.getBoundingClientRect();
        return [(touchSkill.x * b.width) / W, (touchSkill.y * b.height) / H];
      });
      const input = await page.context().newCDPSession(page);
      const touch = (type, ...touchPoints) => input.send('Input.dispatchTouchEvent', { type, touchPoints });
      const left = { id: 1, x: 112, y: height - 85 },
        moving = { ...left, x: 168 };
      const walk = async (point, steps) => {
        await touch('touchMove', point);
        // O Chromium pode agrupar eventos de toque antes do próximo quadro.
        await page.waitForFunction(
          (x) => Math.abs(stick.dx / stick.unit - x) < 0.1,
          point.x - left.x,
          { polling: 10, timeout: 3000 },
        );
        return page.evaluate((steps) => {
          const x = p.x;
          for (let i = 0; i < steps; i++) step(1 / 90);
          return p.x - x;
        }, steps);
      };
      await touch('touchStart', left);
      assert.equal(await walk({ ...left, x: left.x + 3 }, 9), 0, 'zona morta ' + width);
      const slow = await walk({ ...left, x: left.x + 18 }, 9);
      assert(Math.abs(slow - 6.8) < 0.001, 'meia velocidade ' + width + ' ' + slow);
      assert(Math.abs((await walk(moving, 45)) - 68) < 0.001, 'velocidade máxima ' + width);
      await touch('touchStart', moving, { x: skill[0], y: skill[1], id: 2 });
      assert(
        await page.evaluate(() => p.dash?.a === 0 && stick.dx > 0),
        'andar e dar dash ' + width,
      );
      await touch('touchEnd', { x: skill[0], y: skill[1], id: 2 });
      assert(await page.evaluate(() => stick?.dx > 0), 'segundo dedo soltou o controle');
      await touch('touchEnd');
      await page.evaluate(() => {
        for (let i = 0; i < 90; i++) step(1 / 90);
        playfield(ctx);
      });
      assert(await page.evaluate(() => stick === null && p.x > 205 && p.ult > 0), 'fim do gesto');
      await inspect('Game');
      const radar = await page.evaluate(() => {
        const { X, Y } = radarBounds();
        const b = world.getBoundingClientRect();
        return [(X * b.width) / W, (Y * b.height) / H];
      });
      await page.touchscreen.tap(...radar);
      await settle();
      await inspect('Map');
      await tap('#atlasView', 0.75);
      await tap('.map-panel .go');
      assert(
        await page.evaluate(() => {
          if (mode !== 'play' || !waypoint) return false;
          const pin = waypoint;
          step(1 / 90);
          playfield(ctx);
          const map = radarBounds(true);
          return waypoint === pin && mapCoord(map, pin).x > map.X;
        }),
        'destino à direita após voltar ao jogo ' + width,
      );
      await tap('#pause');
      await settle();
      await tap('.build-panel .go');
      assert(await page.evaluate(() => mode === 'play' && !p.dash));
      assert(
        await page.evaluate(() => {
          finishTape(false);
          startPlayback();
          replayFrame(3);
          return mode === 'filmEnd' && ui.innerText.includes('repetiu');
        }),
        'replay do movimento analógico ' + width,
      );
      await page.close();
      console.log('OK · ' + width + ' × ' + height + ' · toque analógico, dois dedos, especial, mapa, pausa e replay');
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
