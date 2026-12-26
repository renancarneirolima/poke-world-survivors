// Verifica a área visível e o toque em painéis curtos e listas com rolagem própria.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = process.env.PWS_URL || pathToFileURL(path.resolve(__dirname, '../Poke World Survivors.html')).href;
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 480, height: 270 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    page.on('pageerror', e => {
      console.error(e.message);
      process.exitCode = 1;
    });
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.locator('.card').first().waitFor();
    await page.addStyleTag({ content: '* { animation: none !important; transition: none !important }' });
    for (const [width, height] of [[480,270], [568,320], [667,320], [740,360], [844,390], [932,430]]) {
      await page.setViewportSize({ width, height });
      console.log(await page.evaluate(async () => {
        await document.fonts.ready;
        const check = (ok, what) => {
          if (!ok) throw Error(innerWidth + ' × ' + innerHeight + ' · ' + mode + ' · ' + what);
        };
        function fit(...selectors) {
          check(ui.scrollWidth <= ui.clientWidth + 1 && ui.scrollHeight <= ui.clientHeight + 1, 'painel fora da tela');
          for (const selector of selectors) {
            const nodes = ui.querySelectorAll(selector);
            check(nodes.length, selector);
            for (const el of nodes) {
              if (el.hidden) continue;
              const { x, y, width, height, right, bottom } = el.getBoundingClientRect();
              check(x >= -1 && y >= -1 && right <= innerWidth + 1 && bottom <= innerHeight + 1, selector);
              check(width >= 28 && height >= 28, selector + ' pequeno');
              check(el.contains(document.elementFromPoint(x + width / 2, y + height / 2)), selector + ' coberto');
            }
          }
        }
        Math.random = rng(1920);
        resize();
        starter = 1;
        menu();
        fit('#confirm', '.difficulty button', 'aside button');
        const scroll = $('.scroll').getBoundingClientRect();
        for (const card of ui.querySelectorAll('.card')) {
          card.scrollIntoView({ block: 'nearest' });
          const bounds = card.getBoundingClientRect();
          check(bounds.top >= scroll.top - 1 && bounds.bottom <= scroll.bottom + 1, card.innerText);
        }
        guide(); fit('.guide-panel .row button');
        learnGuide(); fit('.learn-panel > button');
        openTraining(); fit('.lab-actions button', '#labArena');
        menu();
        for (let i = 0; i <= 5; i++) { openCamp(i); fit('nav button', '.camp-top button'); }
        mobileSettings(); fit('.control-buttons button');
        for (let i = 0; i < 5; i++) { fieldJournal.open(i); fit('.jr-tabs button', '.jr-back'); }
        menu(); begin(1); fit('.pick');
        take(0); openMap(); fit('#atlasView', '#erasePin', '.map-panel .go');
        resume();
        p.lv = 12; p.form = 1; addFormStats(); evolution();
        fit('.go', '#evolving');
        afterEvolution(); fit('.pick');
        choosePassive(0);
        p.banishes = p.rerolls = p.skips = 2;
        draft();
        offer.cards.push({ ...offer.cards[0], free: true });
        renderOffer();
        fit('.offer-actions button');
        p.lv = 28; p.form = 2; addFormStats(); evolution();
        fit('.go', '#evolving');
        resume(); hold();
        fit('.build-panel > .row button');
        check($('.panel-scroll').getBoundingClientRect().bottom <= $('.build-panel > .row').getBoundingClientRect().top + 1, 'rodapé da pausa');
        resume(); end(false); fit('.result-actions button');
        begin(123); take(0); end(true); fit('.result-actions button');
        return 'OK · ' + innerWidth + ' × ' + innerHeight + ' · seleção, guias, treino, Base, Diário, partida e resultados';
      }));
    }
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
