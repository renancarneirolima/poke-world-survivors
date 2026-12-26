// Teste do menu de verdade e do treino com um alvo na distância padrão e nível inicial.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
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
    const file = path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(file).href, {
      waitUntil: 'domcontentloaded',
      timeout: 100000,
    });
    await page.locator('.card').first().waitFor();
    const result = await page.evaluate(async () => {
      starter = 1;
      difficulty = 0;
      await document.fonts.ready;
      learnGuide();
      const all = extraKeys().filter((key) => extraMoves[key].group);
      const filter = ui.querySelector('.move-list select');
      const counts = {};
      for (const { value } of filter.options) {
        if (!value) continue;
        filter.value = value;
        filter.dispatchEvent(new Event('change'));
        counts[value] = ui.querySelectorAll('[data-move]:not([hidden])').length;
      }
      filter.value = 'legend';
      const search = ui.querySelector('.move-list input');
      search.value = 'roar of time';
      search.dispatchEvent(new Event('input'));
      const found = ui.querySelectorAll('[data-move]:not([hidden])');
      if (found.length !== 1 || !found[0].textContent.includes('Roar of Time')) throw Error('Busca no guia');
      openTraining();
      const select = document.getElementById('labMove');
      const misses = [];
      for (const key of all) {
        select.value = key;
        resetTraining('labMove');
        if (!p.moves[key]) throw Error('Seleção de ' + key);
        let putToSleep = false;
        for (let f = 0; f < 450; f++) {
          trainingStep();
          if (key === 'dex_spore' && en.some(e => e.sleepUntil > clock)) putToSleep = true;
          if (f === 30 || f === 85 || f === 170) playfield(lab.context);
          if (!Number.isFinite(lab.total + p.x + p.y + p.hp)) throw Error('Valor inválido em ' + key);
        }
        if (key === 'dex_spore' ? !putToSleep : !(lab.total > 0)) misses.push(key);
      }
      return { misses, counts, total: all.length };
    });
    console.log(result);
    assert.deepEqual(result.counts, {
      natural: 10,
      tutor: 29,
      boss: 12,
      family: 59,
      event: 72,
      legend: 48,
      ultra: 11,
      regional: 9,
      winter: 10,
    });
    assert.equal(result.total, 209);
    assert.deepEqual(result.misses, []);
    assert.deepEqual(errors, []);
    console.log('OK · 209 golpes, seleção no treino, filtro por grupo e busca combinada no guia');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
