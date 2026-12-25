// Run after build.cjs with playwright-core and Edge/Chrome.
const { chromium } = require('playwright-core'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict');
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
      const start = AudioScheduledSourceNode.prototype.start;
      window.tones = [];
      AudioScheduledSourceNode.prototype.start = function (t) {
        if (this instanceof OscillatorNode || this instanceof AudioBufferSourceNode)
          tones.push(this.constructor.name);
        return start.apply(this, arguments);
      };
      const bufferStart = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function () {
        tones.push(this.constructor.name);
        return bufferStart.apply(this, arguments);
      };
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (out) {
        if (out instanceof AudioDestinationNode) window.bus = this;
        return connect.apply(this, arguments);
      };
    });
    await page.goto(
      pathToFileURL(path.resolve(__dirname, '..', process.env.GAME || 'Poke World Survivors.html')).href,
    );
    await page.touchscreen.tap(3, 3);
    await page.waitForFunction(() => window.bus?.context.state === 'running', undefined, {
      polling: 50,
      timeout: 3000,
    });
    const result = await page.evaluate(() => {
      choose(1);
      begin(1928);
      take(0);
      tones.length = 0;
      for (let i = 0; i < 40; i++) sfx('hit', 60);
      const impacts = tones.length;
      tones.length = 0;
      superMove();
      const launch = tones.length;
      stepMotion(1);
      const dash = tones.slice(launch);
      tones.length = 0;
      const volt = { id: 100, hp: 25, x: p.x + 35, y: p.y, r: 11, contact: 12, flash: 0 };
      // A simulação avança sem esperar pelo relógio real do navegador.
      const audio = window.bus.context;
      let now = audio.currentTime;
      Object.defineProperty(audio, 'currentTime', { configurable: true, get: () => now });
      try {
        for (let i = 0; i < 98; i++) {
          voltStep(volt, 1 / 90);
          now += 1 / 90;
        }
      } finally {
        delete audio.currentTime;
      }
      if (tones.length !== 6 || !volt.hp) throw Error('Faltaram bipes antes da explosão');
      tones.length = 0;
      voltStep(volt, 1 / 90);
      if (!tones.length || volt.hp) throw Error('Explosão sem som');
      const cues = ['coin', 'beamCharge', 'enemyPulse', 'spit', 'open'];
      for (const [name, gap] of [...Object.values(castCues), ...cues.map((name) => [name, 40])]) {
        const count = tones.length;
        sfx(name, 0);
        if (tones.length === count || !(gap > 0)) throw Error(name);
      }
      hold();
      return { impacts, launch, dash };
    });
    assert.equal(result.impacts, 1);
    assert.equal(result.launch, 2);
    assert.deepEqual(result.dash, ['AudioBufferSourceNode', 'OscillatorNode', 'OscillatorNode']);
    const bar = page.locator('.sound-bar');
    await bar.getByRole('slider').fill('45');
    await bar.getByRole('button').tap();
    await page.waitForTimeout(120);
    assert(
      await page.evaluate(() => {
        const n = tones.length;
        sfx('kill', 0);
        return n === tones.length && bus.gain.value < 0.0001;
      }),
    );
    await page.reload();
    await page.evaluate(() => {
      choose(1);
      begin(1928);
      take(0);
      hold();
    });
    assert.equal(await bar.getByRole('slider').inputValue(), '45');
    await bar.getByRole('button', { name: 'Ativar som' }).tap();
    await page.waitForTimeout(150);
    assert(await page.evaluate(() => Math.abs(bus.gain.value - 0.35 * 0.45 ** 2) < 0.001));
    assert.deepEqual(errors, []);
    console.log('OK · Web Audio no toque, impactos, golpes, dash, seis bipes do Voltorb e explosão, volume e silêncio persistentes');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
