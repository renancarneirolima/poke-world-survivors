// Integração opcional com o pacote local de animações.
const { chromium } = require('playwright-core');
const path = require('node:path'),
  assert = require('node:assert/strict'),
  { pathToFileURL } = require('node:url');
const archive = process.argv[2] && path.resolve(process.argv[2]);
if (!archive) {
  console.log('Passe o caminho do ZIP completo para testar a importação.');
  process.exit(0);
}
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'Poke World Survivors.html')).href);
    await page.evaluate(() => imports());
    await page.locator('#zip').setInputFiles(archive);
    for (const reload of [false, true]) {
      if (reload) await page.reload();
      await page.waitForFunction(() => /formas ·|sessão|possível|Nenhuma/.test(loaded) && !busy, null, {
        timeout: 200000,
      });
      const report = await page.evaluate(async () => {
        const ids = [4, 7, 95, 151, 493, 1018],
          count = Object.keys(library).length;
        for (const id of ids) {
          const c = custom[id];
          if (!c) throw Error('Falta ' + id + ' · ' + loaded);
          await Promise.all([c.idle, c.walk, c.attack, c.hurt].map((clip) => loadClip(clip).decode()));
          frontSize(c.walk);
          frontSize(c.idle);
        }
        menu();
        lobby();
        begin(1220);
        take(0);
        playfield(ctx);
        return { loaded, count, full: Object.values(custom).filter((c) => c.attack && c.walk).length };
      });
      console.log(reload ? 'Restaurado' : 'Importado', report);
      assert.equal(report.count, report.full);
      assert.deepEqual(errors, []);
    }
  } finally {
    await browser.close();
  }
})();
