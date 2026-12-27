// Verifica o catálogo usando as mesmas miniaturas que chegam ao HUD e aos cartões.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(file).href, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.locator('.card').first().waitFor();
    const result = await page.evaluate(() => {
      starter = 1;
      begin(284);
      take(0);
      const seen = new Set(), silhouettes = new Set(), pixels = new Map(), duplicates = [];
      let upgrades = 0;
      function inspect(key, evolved = false) {
        const entry = info(key);
        if (seen.has(entry.name)) return;
        seen.add(entry.name);
        const sprite = moveIconCanvas(key, evolved);
        if (!sprite || sprite !== art(entry.symbol, entry.type) || sprite !== moveIconCanvas(key, evolved))
          throw Error('Ícone ou cache indisponível em ' + entry.name);
        if (sprite.width !== 16 || sprite.height !== 16) throw Error('Tamanho de ' + entry.name);
        const rgba = sprite.getContext('2d').getImageData(0, 0, 16, 16).data;
        const mask = rgba.filter((_, i) => i % 4 === 3);
        if (!mask.includes(0) || !mask.includes(255)) throw Error('Transparência de ' + entry.name);
        silhouettes.add(mask.join(''));
        const png = sprite.toDataURL();
        if (!slot(key).includes(png)) throw Error('Cartão de ' + entry.name);
        if (pixels.has(png)) duplicates.push(entry.name + ' = ' + pixels.get(png));
        pixels.set(png, entry.name);
        if (evolved) upgrades++;
      }
      for (let i = 0; i < ids.length; i++) {
        starter = i;
        for (const key of [...families[i].sets.flat(), ...(i === 0 ? extraKeys() : [])]) {
          p.evolved = {};
          inspect(key);
          if (recipeItems[key]) {
            const preview = evolutionSlot(key);
            p.evolved[key] = true;
            inspect(key, true);
            if (!preview.includes(moveIconCanvas(key, true).toDataURL())) throw Error('Prévia de ' + key);
          }
        }
      }
      for (const fusion of fusionList) {
        p.fusion = fusion;
        inspect('fusion');
        if (!fusionMiniature(fusion).includes(moveIconCanvas('fusion').toDataURL())) throw Error(fusion.name);
      }
      if (moveIconCanvas('unknown') !== null || info('item').symbol.startsWith('move:'))
        throw Error('A arte de itens deve permanecer independente.');
      return { total: seen.size, images: pixels.size, silhouettes: silhouettes.size, upgrades, duplicates };
    });
    console.log(result);
    assert.deepEqual(errors, []);
    assert.equal(result.upgrades, 53);
    assert.equal(result.total, 376);
    assert.deepEqual(result.duplicates, []);
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
