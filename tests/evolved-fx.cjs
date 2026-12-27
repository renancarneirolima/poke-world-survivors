// Desenha os golpes nas duas qualidades sem alterar a simulação, inclusive na troca de fase.
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    await page.evaluate(() => {
      const canvas = cv(820, 340);
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingEnabled = false;
      g.translate(210, 170);
      function read(paint) {
        const before = JSON.stringify(streams);
        g.clearRect(-210, -170, 820, 340);
        g.save();
        paint(g);
        g.restore();
        if (JSON.stringify(streams) !== before) throw Error('Desenho alterou sorteios');
        const data = g.getImageData(0, 0, 820, 340).data;
        let red = 0, blue = 0, green = 0, pixels = 0, hash = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 48) continue;
          const r = data[i], v = data[i + 1], b = data[i + 2];
          red += r > b + 45;
          blue += b > r + 45;
          green += v > r + 25 && v > b + 25;
          pixels++;
          hash = (Math.imul(hash, 31) + i + b + v * 17 + r * 127) | 0;
        }
        return { red, blue, green, pixels, hash };
      }
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        function start(n, key, up = true) {
          starter = n;
          begin(284, true);
          p.moves = { [key]: 8 };
          p.evolved = { [key]: up };
          p.angle = 0;
          en = [];
          clock = 0;
        }
        function expectPaint(label, color, paint, a, b) {
          clock = a;
          const first = read(paint);
          if (first[color] < 10 || first.hash !== read(paint).hash) throw Error(label + ' vazio ou instável');
          clock = b;
          const second = read(paint);
          if (second[color] < 10 || first.hash === second.hash) throw Error(label + ' sem animação');
        }
        start(1, 'basic');
        igniteJet(0, null);
        const z = p.moveFields[0];
        z.motion(z, 0.2);
        expectPaint('Flamethrower', 'red', (ctx) => z.paint(ctx, z), 0.1, 0.24);
        const hot = read((ctx) => z.paint(ctx, z));
        clock = 0.66;
        const cool = read((ctx) => z.paint(ctx, z));
        if (!cool.pixels || cool.red >= hot.red) throw Error('Chama sem fumaça');
        updateFire(0.66);
        expectPaint('Chão em chamas', 'red', paintFire, 0.68, 0.81);

        for (const evolved of [false, true]) {
          start(1, 'wisp', evolved);
          extraAttacks(0, null);
          const name = evolved ? 'Inferno' : 'Will-O-Wisp', color = evolved ? 'red' : 'blue';
          expectPaint(name, color, paintExtras, 0.2, 0.4);
          en = [{ x: 120, y: 0, hp: 1000, r: 10 }];
          fireWisp(wisps[0]);
          expectPaint(name + ' tiro', color, (ctx) => paintBullet(ctx, shots[0]), 0.4, 0.48);
        }
        start(1, 'orbit', false);
        orbitHits(1);
        expectPaint('Fire Spin', 'red', paintOrbit, 0.1, 0.2);
        start(1, 'orbit');
        fireBlastStar(attackStats('orbit'));
        expectPaint('Arremesso de Fire Blast', 'red', paintEarlyMoves, 0.13, 0.32);
        if (effects.some(v => v.style === 'mark')) throw Error('Mira genérica sob Fire Blast');
        expectPaint('Fire Blast', 'red', paintEarlyMoves, 0.52, 0.6);
        start(1, 'basic');
        launchDash();
        stepMotion(0.1);
        expectPaint('Dash', 'red', paintDash, 0.01, 0.09);
        stepMotion(DASH_TIME);
        expectPaint('Explosão', 'red', paintDash, 0.12, 0.42);

        start(2, 'basic');
        const foe = { x: 120, y: 0, hp: 1000 };
        basicVolley(2, foe, attackStats('basic'), true);
        const beam = p.moveFields.find((o) => o.paint === paintBeamFront);
        const splash = p.moveFields.find((o) => o.paint === paintPumpSplash);
        if (read((ctx) => beam.paint(ctx, beam)).pixels) throw Error('Jato apareceu antes do disparo');
        expectPaint('Hydro Pump', 'blue', (ctx) => beam.paint(ctx, beam), 0.12, 0.2);
        expectPaint('Impacto', 'blue', (ctx) => splash.paint(ctx, splash), splash.born + 0.04, splash.born + 0.2);
        start(2, 'basic');
        releaseSpecial(2);
        expectPaint('Especial de água', 'blue', paintSpecialMoves, 0.17, 0.6);
        start(2, 'orbit');
        surfWaves(attackStats('orbit'));
        const fronts = p.moveFields.filter(z => z.surfPart === 0);
        if (!fronts.length || p.moveFields.length !== 7 * fronts.length)
          throw Error('Surf precisa de uma crista para cada sete áreas de colisão');
        clock = 0.2;
        tickEarlyMoves();
        expectPaint('Surf', 'blue', paintEarlyMoves, 0.2, 0.35);
        start(0, 'basic');
        basicVolley(0, foe, attackStats('basic'), true);
        clock = 0.2;
        tickEarlyMoves();
        expectPaint('Leaf Storm', 'green', paintEarlyMoves, 0.2, 0.3);
      }
    });
    assert.deepEqual(errors, []);
    console.log('OK · fogo, jatos, ondas, folhas e especiais nos dois perfis de efeitos, sem alterar sorteios');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
