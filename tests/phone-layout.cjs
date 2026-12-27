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
              if (el.hidden || el.matches('html:not(.can-expand) .expand-game')) continue;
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
        resume();
        p.recentHits = [{ source: 'Espinhos' }, { source: 'Voltorb · Self-Destruct' }];
        end(false); fit('.result-actions button');
        const result = $('.result-info');
        check(result.querySelector('.last-hit')?.textContent === 'Voltorb · Self-Destruct', 'acerto fatal');
        check(result.scrollHeight <= result.clientHeight + 1, 'resultado cortado');
        begin(123); take(0); end(true); fit('.result-actions button');
        return 'OK · ' + innerWidth + ' × ' + innerHeight + ' · seleção, guias, treino, Base, Diário, partida e resultados';
      }));
      // Meça as caixas desenhadas no canvas depois das transformações. O toque
      // de teste usa o centro visível, sem reaproveitar a fórmula da entrada.
      for (const hand of [0, 1]) {
        const { button, prefs } = await page.evaluate((hand) => {
          const style = document.documentElement.style;
          style.setProperty('--safe-left', '16px');
          style.setProperty('--safe-right', '28px');
          style.setProperty('--safe-bottom', '14px');
          const prefs = { ...mobilePrefs };
          Object.assign(mobilePrefs, { hand, stick: 1, skill: 1, radar: 0 });
          resize();
          begin(42); take(0);
          p.coins = 125; p.revive = 1; p.fusionAvailable = true;
          p.buffs = { 1: 60, 2: 70, 4: 80, 9: 90 };
          const { anchor, x, y, r } = touchSkill;
          const radar = radarBounds();
          const { hudScale, radarLimit } = touchSkill;
          const base = hand || W / hudScale < 670 ? 75 : 102;
          const expected = Math.min(base * hudScale * 0.85, radarLimit);
          if (Math.abs(radar.w - expected) > 1.5 || radar.h !== radar.w)
            throw Error('tamanho do minimapa no celular');
          const canvas = world.getBoundingClientRect();
          const pauseButton = pause.getBoundingClientRect();
          const top = canvas.top + radar.y * canvas.height / H;
          if (Math.abs(top - pauseButton.top) > 2 || top > innerHeight * 0.1 ||
              canvas.left + (radar.x + radar.w) * canvas.width / W >= pauseButton.left)
            throw Error('posição do minimapa e da pausa');
          const boxes = [];
          const add = (name, x, y, w, h) => {
            const hit = boxes.find(b => x < b.right && x + w > b.x && y < b.bottom && y + h > b.y);
            if (hit) throw Error([innerWidth, hand, name, hit.name].join(' · '));
            boxes.push({ name, x, y, right: x + w, bottom: y + h });
          };
          const radius = 36 * anchor.unit;
          add('direcional', anchor.x - radius, anchor.y - radius, radius * 2, radius * 2);
          add('especial', x - r, y - r, 2 * r, 2 * r);
          add('mapa', radar.x, radar.y, radar.w, radar.h + 15 * touchSkill.hudScale);
          let point;
          const original = hudBox, originalLabel = label;
          kills = 12345;
          const stats = new Set();
          label = (g, text, x, y, ...args) => {
            if (String(text).includes('MAPA')) throw Error('legenda do minimapa');
            if (g === ctx && (text === kills || text === modes[difficulty])) {
              const at = new DOMPoint(x, y).matrixTransform(g.getTransform());
              if (at.x >= radar.x || at.y < radar.y || at.y > radar.y + radar.h)
                throw Error('abates ou dificuldade fora da lateral do minimapa');
              stats.add(text);
            }
            originalLabel(g, text, x, y, ...args);
          };
          hudBox = (g, x, y, w, h, ...rest) => {
            if (g === ctx && [54, 60, 83, 166].includes(w)) {
              const m = g.getTransform();
              const box = new DOMPoint(x, y).matrixTransform(m);
              add('painel ' + w, box.x, box.y, w * m.a, h * m.d);
              if (w === 60) {
                const rect = world.getBoundingClientRect();
                point = [rect.left + (box.x + w * m.a / 2) * rect.width / W,
                         rect.top + (box.y + h * m.d / 2) * rect.height / H];
              }
            }
            return original(g, x, y, w, h, ...rest);
          };
          try {
            waypoint = null;
            playfield(ctx);
            waypoint = { x: 600, y: 180 };
            drawRadar(ctx);
          } finally {
            hudBox = original;
            label = originalLabel;
          }
          if (stats.size !== 2) throw Error('abates ou dificuldade ausentes');
          if (!point || boxes.length < 10) throw Error('painéis de combate ausentes');
          // O primeiro toque pode ativar a tela cheia. Mantenha as margens e
          // a mão escolhida até o toque, inclusive se o Chrome chamar resize().
          return { button: point, prefs };
        }, hand);
        await page.touchscreen.tap(...button);
        if (await page.evaluate(() => mode !== 'fusions')) throw Error('toque em Fusão · ' + width + ' · ' + hand);
        await page.evaluate(prefs => {
          closeFusions();
          end(false);
          Object.assign(mobilePrefs, prefs);
          for (const side of ['left', 'right', 'bottom']) document.documentElement.style.removeProperty('--safe-' + side);
          resize();
        }, prefs);
      }
      console.log('OK · ' + width + ' · direcional nos dois lados, especial alto, mapa, bônus e toque em Fusão');
    }
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
