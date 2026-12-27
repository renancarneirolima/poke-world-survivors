const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    await page.evaluate(async () => {
      function ok(condition, description) { if (!condition) throw Error(description); }
      function start(key) {
        starter = 1;
        begin(key);
        take(0);
        nextEncounter = missionDue = Infinity;
        p.inv = 0;
        p.hp = p.max = 1000;
        fieldDrops = [];
      }
      function make(kind) {
        ok(newEncounter(kind), kind + ' sem posição');
        return fieldEvents.at(-1);
      }
      start(177);
      const walk = [52, 351].map(n => motion(n)?.walk);
      ok(walk.every(Boolean), 'Faltou incorporar os visitantes ao jogo');
      await Promise.all(walk.map(c => loadClip(c).decode()));
      const sheet = cv(400), g = sheet.getContext('2d');
      g.imageSmoothingEnabled = false;
      const frames = new Set();
      function paint(o) {
        g.clearRect(0, 0, sheet.width, sheet.height);
        g.save();
        g.translate(200 - o.x, 200 - o.y);
        oddities.paint(g, o);
        g.restore();
        frames.add(sheet.toDataURL());
      }
      clock = 22;
      const early = [];
      oddities.choices(early);
      ok(!early.length, 'Primeiro evento mudou');
      clock = 49;
      const cat = make('meowth');
      const initial = { ...cat };
      tickEncounter(cat, 0.1);
      ok(dist(cat, initial) > 0 && cat.moving, 'Meowth não se moveu');
      paint(cat);
      for (let i = 0; i < 10; i++) {
        sliceProps(cat.x - 25, cat.y, cat.x + 25, cat.y, 3);
        hitProps(cat.x, cat.y, 5);
        ok(cat.hp === 9 - i, 'Meowth foi acertado duas vezes de uma vez');
        clock += 0.2;
      }
      ok(fieldDrops.filter(o => o.kind === 17).reduce((n, o) => n + o.value, 0) === 300, 'Pay Day');
      tickEvents(1/90);
      ok(!fieldEvents.includes(cat), 'Meowth continuou após o prêmio');
      const bomb = make('bomb');
      paint(bomb);
      const wild = spawnWild(false, 0, 1, 613, true);
      Object.assign(wild, { x: bomb.x, y: bomb.y, hp: 1000, max: 1000 });
      tickEncounter(bomb, 0.01);
      ok(bomb.lit, 'Selvagem não acendeu o pavio');
      Object.assign(p, { x: bomb.x, y: bomb.y });
      ok(tickEncounter(bomb, 1.59) && p.hp === 1000, 'Bomba antecipada');
      ok(!tickEncounter(bomb, 0.01) && p.hp < 1000 && wild.hp < 1000, 'Bomba sem dano aos dois lados');

      start(8871);
      clock = 200;
      const first = make('tutor');
      paint(first);
      p.x = first.x; p.y = first.y;
      tickEvents(0.61);
      collect(0.01);
      ok(mode === 'pick' && offer.cards.length === 2 && offer.tuition === 0, 'Aula gratuita');
      const key = offer.cards[0].key;
      take(0);
      ok(p.moves[key] === 1 && !p.lessons, 'Aula gastou a vaga de evolução');
      clock = 360;
      const second = make('tutor');
      p.x = second.x; p.y = second.y;
      tickEvents(0.61);
      ok(!p.tutorOffer && fieldEvents.includes(second), 'Aula sem saldo');
      gift(17, 300);
      tickEvents(0.61);
      collect(0.01);
      ok(offer.tuition === 300 && !p.expedition.tuition, 'Preço do tutor');
      take(1);
      ok(p.expedition.tuition === 300 && p.tutorTaken, 'Preço da segunda aula não registrado');

      let n = 0;
      while (seed(n, 87531) >= 0.2 || seed(n, 35613) >= 0.2) n++;
      start(n);
      clock = 160;
      beginWeather('rain', 45);
      clock += 16;
      tickEvents(1/90);
      const water = fieldEvents.find(o => o.kind === 'castform');
      ok(water, 'Castform não chegou na chuva');
      paint(water);
      hitProps(water.x, water.y, 3);
      ok(p.newPartners[351], 'Castform não liberado');
      const h = fieldPoints.find(o => o.site === 'cottage' && !o.clinic);
      ok(h, 'Faltou casa');
      p.x = h.x; p.y = h.y - 74;
      tickEvents(1.59);
      ok(!p.newPartners[479], 'TV antecipada');
      tickEvents(0.01);
      ok(p.newPartners[479], 'Rotom não liberado');
      ok(frames.size === 4, 'Aparência dos visitantes repetida');

      for (const [i, time] of [540, 420, 300, 240].entries()) {
        difficulty = i;
        start(991 + i);
        const foe = spawnWild(false, 0, 1, 613, true);
        Object.assign(foe, { x: p.x, y: p.y, hp: 2000, max: 2000 });
        p.moving = false;
        clock = time - 1;
        oddities.tick(0.01);
        g.clearRect(0, 0, sheet.width, sheet.height);
        const blank = sheet.toDataURL();
        g.save();
        g.translate(200, 200);
        oddities.paintHazards(g);
        ok(blank === sheet.toDataURL(), 'Perigo antes do minuto previsto');
        clock = time;
        oddities.tick(1/90);
        oddities.paintHazards(g);
        ok(blank !== sheet.toDataURL() && p.hp === 1000, 'Ataque ambiental sem animação prévia');
        for (let j = 0; j < 180; j++) {
          clock += 1/90;
          oddities.tick(1/90);
        }
        g.restore();
        ok(p.hp < 1000 && foe.hp < 2000, 'Perigo ambiental não acertou ambos em ' + i);
      }
    });
    assert.deepEqual(errors, []);
    console.log('OK · Meowth, bomba, tutor, TV, Castform e ataques ambientais nas quatro dificuldades');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
