// Combate no laboratório, incluindo os golpes já animados por outros módulos.
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

const cases = [
  [24, 'vine', 'Power Whip'],
  [24, 'basic', 'Leaf Storm'],
  [22, 'sludge', 'Gunk Shot'],
  [25, 'solar', 'Seed Flare', true],
  [24, 'drum', 'Giga Drain', true],
  [22, 'venom', 'Sludge Wave', true],
  [17, 'spikes', 'Barb Barrage', true],
  [18, 'pins', 'Megahorn', true],
  [15, 'gyro', 'Gear Grind', true],
  [26, 'thunder', 'Wildbolt Storm'],
  [26, 'bonemerang', 'Thousand Arrows'],
  [26, 'highHorsepower', 'Headlong Rush'],
  [26, 'lowKick', 'Axe Kick', true],
  [26, 'hornDrill', 'Hyper Drill', true],
  [26, 'morningSun', 'Revival Blessing'],
  [26, 'bounce', 'Sky Drop', true],
  [25, 'basic', 'Flamethrower'],
  [25, 'orbit', 'Fire Blast'],
  [12, 'dragon', 'Outrage', true],
  [25, 'ball', 'Searing Shot', true],
  [25, 'trail', 'Raging Fury', true],
  [25, 'wisp', 'Inferno'],
  [12, 'tail', 'Breaking Swipe', true],
  [26, 'gust', 'Hurricane'],
  [26, 'roost', 'Oblivion Wing', true],
  [26, 'basic', 'Hydro Pump'],
  [26, 'shell', 'Liquidation', true],
  [23, 'ice', 'Blizzard', true],
  [20, 'orbit', 'Surf'],
  [11, 'cannon', 'Steel Beam', true],
  [17, 'brine', 'Water Spout', true],
  [23, 'cold', 'Glacial Lance', true],
  [26, 'shuriken', 'Aqua Cutter', true],
  [20, 'voice', 'Alluring Voice', true],
  [8, 'rock', 'Stone Edge', true],
  [24, 'blade', 'Trailblaze', true],
  [24, 'swift', 'Tri Attack', true],
  [26, 'quick', 'Extreme Speed', true],
  [10, 'bolt', 'Thunderbolt', true],
  [25, 'crunch', 'Jaw Lock', true],
  [26, 'focus', 'Sky Uppercut', true],
  [26, 'mach', 'Superpower', true],
  [21, 'quake', 'Fissure'],
  [15, 'stones', 'Stone Axe', true],
  [25, 'song', 'Burning Jealousy', true],
  [26, 'turn', 'First Impression', true],
  [13, 'self', 'Explosion', true],
  [24, 'sucker', 'Kowtow Cleave', true],
  [20, 'psyshock', 'Extrasensory', true],
  [17, 'future', 'Hyperspace Hole', true],
  [25, 'shackle', 'Phantom Force', true],
  [25, 'hex', 'Infernal Parade', true],
  [23, 'electro', 'Electro Drift', true],
];

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 640 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
      window.AudioContext = undefined;
    });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    await page.evaluate((cases) => {
      starter = 0;
      mode = 'menu';
      openTraining();
      let used = 0;
      for (const [kind, render] of Object.entries(upgradeFx)) {
        upgradeFx[kind] = (g, o) => {
          const ok = render(g, o);
          if (ok) used |= mobilePrefs.effects;
          return ok;
        };
      }
      for (const [n, key, name, replaced] of cases) {
        starter = n;
        $('#labForm').value = '2';
        $('#labCount').value = '3';
        resetTraining('open', { move: key + '*' });
        if (lab.key !== key || !p.evolved[key] || resultName(key) !== name)
          throw Error(name + ' não disponível no treino');
        used = 0;
        for (let frame = 0; frame < 390; frame++) {
          trainingStep();
          if (frame % 7) continue;
          const before = JSON.stringify([streams, clock, lab.total, p.hp]);
          for (const quality of [1, 2]) {
            mobilePrefs.effects = quality;
            playfield(lab.context);
          }
          if (before !== JSON.stringify([streams, clock, lab.total, p.hp]))
            throw Error(name + ' alterou a partida ao desenhar');
        }
        if (!(lab.total > 0)) throw Error(name + ' não atingiu os alvos');
        if (replaced && used !== 3) throw Error(name + ' não acionou as duas versões visuais');
        if (!replaced && used) throw Error(name + ' perdeu sua animação original');
        delete p.evolved[key];
        const shape = { key, moveKey: key, pool: true, born: clock + 0.1, style: 'ring' };
        for (const fn of Object.values(upgradeFx))
          if (fn(lab.context, shape)) throw Error(name + ' afetou o golpe básico');
      }
    }, cases);
    assert.deepEqual(errors, []);
    console.log(cases.length + ' evoluções verificadas em combate nas duas qualidades.');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
