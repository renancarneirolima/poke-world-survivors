// Renderiza só o golpe. Trocar a carta do menu não pode mudar nenhum desses pixels.
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
      window.AudioContext = undefined;
    });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const count = await page.evaluate(() => {
      starter = 0;
      mode = 'menu';
      openTraining();
      resetTraining('open', { move: 'solar*' });
      const canvas = cv(180);
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingEnabled = false;
      moveIconCanvas = key => { throw Error(key + ' reutilizou a carta no combate'); };
      const points = [
        ['solar', 'action', 'mark'], ['bounce', 'fall'], ['dragon', 'action', 'roar'],
        ['tail', 'action', 'cut'], ['roost', 'paint'], ['blade', 'paint'],
        ['quick', 'action', 'beam'], ['focus', 'paint'], ['mach', 'paint'],
        ['stones', 'fall'], ['turn', 'action', 'ring'], ['sucker', 'action', 'cut'],
        ['psyshock', 'action', 'roar'], ['future', 'action', 'roar'],
        ['shackle', 'action', 'ring'], ['hex', 'draw'],
      ];
      for (const quality of [1, 2]) {
        mobilePrefs.effects = quality;
        const first = new Set();
        for (const [key, kind, style] of points) {
          p.evolved[key] = true;
          const variants = new Set();
          for (let i = 0; i < 8; i++) {
            clock = 2 + i / 16;
            // Fixa a posição e a fração de vida, variando o relógio dos desenhos.
            const data = {
              key, style, moveKey: key, k: 3, x: 90, y: 90, a: 0, angle: 0, pool: true,
              r: key === 'solar' ? 21 : 36, start: clock - 0.5, time: 1,
              born: clock + (kind === 'fall' ? 0.05 : -0.5), until: clock + 0.5,
              span: key === 'blade' ? 30 : 0,
            };
            g.clearRect(0, 0, 180, 180);
            if (!upgradeFx[kind](g, data)) throw Error(key + ' sem efeito');
            const pixels = new Uint32Array(g.getImageData(0, 0, 180, 180).data.buffer);
            if (!pixels.some(Boolean)) throw Error(key + ' invisível');
            let hash = 0;
            for (const px of pixels) hash = Math.imul(hash ^ px, 16777619);
            if (!i) first.add(hash);
            variants.add(hash);
          }
          if (variants.size < 2) throw Error(key + ' sem animação');
        }
        if (first.size !== points.length) throw Error('Evoluções com efeito idêntico');
      }
      return points.length;
    });
    console.log(count + ' evoluções animadas e independentes das cartas nas duas qualidades.');
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
