// Cronometra o desenho no Chromium. Mede tempo de CPU das chamadas Canvas,
// não a apresentação pela GPU nem a taxa de quadros de um aparelho físico.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    for (const mobile of [true, false]) {
      const page = await browser.newPage({
        viewport: mobile ? { width: 844, height: 390 } : { width: 1440, height: 810 },
        isMobile: mobile,
        hasTouch: mobile,
        deviceScaleFactor: mobile ? 3 : 1,
      });
      page.on('pageerror', (e) => {
        console.error(e);
        process.exitCode = 1;
      });
      await page.addInitScript(() => {
        window.requestAnimationFrame = () => 1;
      });
      await page.goto(
        pathToFileURL(path.resolve(process.env.GAME || path.join(__dirname, '../Poke World Survivors.html'))).href,
      );
      const result = await page.evaluate(async () => {
        await document.fonts.ready;
        difficulty = 0;
        starter = 1;
        begin(1928);
        take(0);
        clock = 135;
        p.moving = true;
        for (let n = 0; n < 90; n++) {
          const e = spawnWild(false, n * 2.4, 75 + n * 4, [10, 16, 25, 41, 613][n % 5], true);
          e.moving = true;
          dropCrystal(e);
        }
        if (en.length !== 90 || loot.length !== 90) throw Error('Cenário incompleto ' + [en.length, loot.length]);
        await Promise.all(
          [...new Set([p, ...en].map((e) => e.id))].map((id) => {
            preload(id);
            return motion(id).walk.b.decode();
          }),
        );
        const raw = drawRadar,
          ground = terrainRadar;
        let ms = 0,
          calls = 0;
        drawRadar = (...args) => {
          calls++;
          const t = performance.now();
          raw(...args);
          ms += performance.now() - t;
        };
        const move = (i) => {
          clock = 135 + i / 60;
          p.x = ((136 * i) / 60) * 0.8;
          p.y = ((-136 * i) / 60) * 0.6;
          p.walk = clock;
        };
        const stepFrame = (i) => {
          move(i);
          playfield(ctx);
        };
        for (let i = -30; i < 0; i++) stepFrame(i);
        calls = 0;
        const runs = [];
        for (let n = 0; n < 6; n++) {
          ms = 0;
          const start = performance.now();
          for (let j = 0; j < 60; j++) stepFrame(60 * n + j);
          runs.push({ map: ms / 60, frame: (performance.now() - start) / 60 });
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
        const frames = runs.length * 60;
        if (calls !== frames) throw Error('Chamadas ao minimapa ' + calls + ' em ' + frames + ' quadros');
        // Contar em outra passagem evita penalizar a versão que faz mais consultas.
        let terrainSamples = 0;
        terrainRadar = (x, y) => {
          terrainSamples++;
          return ground(x, y);
        };
        move(-1);
        raw(ctx);
        terrainSamples = 0;
        for (let i = 0; i < frames; i++) {
          move(i);
          raw(ctx);
        }
        const median = (key) => {
          const a = runs.map((x) => x[key]).sort((a, b) => a - b);
          return +((a[2] + a[3]) / 2).toFixed(3);
        };
        return {
          view: [innerWidth, innerHeight],
          mapMs: median('map'),
          frameMs: median('frame'),
          terrainSamples,
          frames,
        };
      });
      console.log(JSON.stringify(result));
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
