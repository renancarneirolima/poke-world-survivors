const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(path.resolve(file)).href, {timeout:90000});
    await page.locator('.card').first().waitFor();
    const result = await page.evaluate(() => {
      starter = 1;
      begin(724, true);
      const canvas = cv(176), g = canvas.getContext('2d');
      const blank = canvas.toDataURL();
      g.imageSmoothingEnabled = false;
      const original = moveIconCanvas;
      const states = new Set();
      function frame(key, draw) {
        g.clearRect(0, 0, 176, 176);
        g.save();
        draw();
        g.restore();
        const image = canvas.toDataURL();
        if (image === blank) throw Error('Efeito vazio em ' + key);
        return image;
      }
      try {
        moveIconCanvas = key => { throw Error('Ícone do menu em combate em ' + key); };
        for (const quality of [1, 2]) {
          mobilePrefs.effects = quality;
          const before = JSON.stringify(streams);
          const unique = new Set();
          for (const [moveKey, k, icon] of [
            ['waterPulse', 2, 'waterPulse'], ['auraSphere', 2, 'auraSphere'],
            ['dragonDarts', 3, 'dragonDarts'], ['bubbleBeam', 2, 'bubbleBeam'],
            ['heatWave', 1, 'flame'], ['dex_voltSwitch', 6, 'dex_shot'],
            ['dex_forecast', 5, 'star'], ['dex_metronome', 1, 'flame'],
          ]) {
            const parent = { moveKey, k, icon, x: 88, y: 88, d: 12, r: 11, angle: 0 };
            splitOnHit(parent, { uid: 991 });
            const [a, b] = shots.splice(-2);
            const one = frame(moveKey, () => paintBullet(g, a));
            a.age = 0.19;
            const two = frame(moveKey, () => paintBullet(g, a));
            if (one === two) throw Error('Fragmento parado em ' + moveKey);
            if (!a.hit.has(991) || !b.hit.has(991) || a.d !== parent.d * 0.55)
              throw Error('Estado do fragmento alterado em ' + moveKey);
            unique.add(two);
          }
          if (unique.size !== 8) throw Error('Fragmentos repetidos');
          for (const key of Object.keys(catalogFx.styles)) {
            const shot = { moveKey: key, x: 88, y: 88, age: 0.14, r: 15, k: 2, vx: 360, vy: 0 };
            states.add(frame(key, () => catalogFx.draw(g, shot, 0, catalogFx.styles[key])));
          }
          for (const key of ['shell', 'stones', 'spikes', 'hammer', 'hex', 'dex_curse', 'dex_springtideStorm']) {
            const draw = t => frame(key, () => {
              clock = t;
              const z = { key, k: 2, r: 20, x: 88, y: 88, born: 0, until: 1, style: 'mark' };
              if (key === 'hammer' || key === 'hex') {
                g.translate(88, 88);
                partnerFx.action(g, z, t);
              } else if (key.startsWith('dex_')) catalogField.paint(g, z);
              else partnerFx.paint(g, z);
            });
            const a = draw(0.17), b = draw(0.69);
            if (a === b) throw Error('Animação parada em ' + key);
            states.add(a);
          }
          // O contato precisa aparecer sobre o alvo. O anel deve ficar no chão.
          p.evolved.focus = true;
          const hit = { x: p.x, y: p.y, r: 24, k: 6, key: 'focus', pool: true, born: clock, until: clock + 0.09 };
          const wave = { ...hit, pool: false, ring: true };
          const curse = { ...hit, key: 'dex_curse' };
          const front = [];
          paintEarlyMoves(g, [hit, wave, curse], front);
          if (front.length !== 2 || front[0] !== hit || front[1] !== curse)
            throw Error('Ordem incorreta no contato de Sky Uppercut ou Curse');
          delete p.evolved.focus;
          if (before !== JSON.stringify(streams)) throw Error('Desenho consumiu sorteios');
        }
      } finally {
        moveIconCanvas = original;
      }
      return states.size;
    });
    assert.deepEqual(errors, []);
    assert.ok(result >= 25);
    console.log('OK · oito fragmentos, dezoito projéteis e sete efeitos sem ícones de menu nas duas qualidades');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
