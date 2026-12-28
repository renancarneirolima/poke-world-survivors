const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({ viewport:{width:844, height:390}, isMobile:true, hasTouch:true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const game = path.resolve(process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html'));
    const start = async () => {
      await page.locator('.card').first().waitFor();
      await page.evaluate(async () => { await document.fonts.ready;openCamp(); });
      await page.locator('#roomOpen').tap();
    };
    const point = async (x,y) => {
      const b = await page.locator('#roomScene').boundingBox();
      return [b.x + (20 + 24 * x) * b.width / 304, b.y + (20 + 24 * y) * b.height / 232];
    };
    const tap = async (x,y) => page.touchscreen.tap(...await point(x,y));
    const roomState = () => page.evaluate(() => camp.data.room);
    await page.goto(pathToFileURL(game).href);
    await start();
    await page.locator('[data-gift]').tap();
    assert.equal(await page.evaluate(() => camp.data.money), 250);
    await page.locator('[data-buy="chair"]').tap();
    assert.equal(await page.evaluate(() => camp.data.money), 170);
    assert.equal(await page.evaluate(() => camp.gift()), false);
    assert.equal(await page.evaluate(() => camp.decorate(null, 'tv')), false);
    assert.equal(await page.evaluate(() => camp.data.money), 170);
    await page.locator('[data-add="chair"]').tap();
    const owned = await roomState();
    assert.equal(owned.layout.items.at(-1).key, 'chair');
    assert.equal(owned.stock.chair, 1);
    await tap(10,6);
    const moved = (await roomState()).layout.items.at(-1);
    assert.deepEqual([moved.x,moved.y],[10,6]);
    await page.keyboard.press('ArrowRight');
    assert.equal((await roomState()).layout.items.at(-1).x,11);
    await tap(6,8);
    assert.equal((await roomState()).layout.items.at(-1).x,11);
    assert.match(await page.locator('#roomInfo').innerText(), /Entrada/);
    await page.locator('#roomStore').tap();
    assert.equal((await roomState()).layout.items.length,owned.layout.items.length - 1);
    await page.locator('#roomUndo').tap();
    assert.equal((await roomState()).layout.items.length,owned.layout.items.length);
    // Mover a mesa arrasta os objetos que ela suporta, sem deslocar o tapete.
    await page.mouse.move(...await point(5,2));
    await page.mouse.down();
    await page.mouse.move(...await point(2,6), {steps:10});
    await page.mouse.up();
    const layout = (await roomState()).layout;
    const find = (s,key) => s.items.find(o => o.key === key);
    assert.equal(find(layout,'desk').x,1);
    assert.equal(find(layout,'cup').x,3);
    assert.equal(find(layout,'lamp').x,1);
    assert.equal(find(layout,'rug').x,4);
    await page.locator('#roomRotate').tap();
    assert.equal(find((await roomState()).layout,'cup').y,8);
    const checks = await page.evaluate(() => {
      const base = camp.data.room.layout;
      return [
        [...base.items, {key:'cup',x:7,y:6}],
        [...base.items, {key:'sofa',x:6,y:7}],
        [...base.items, {key:'wallpaper',x:0,y:0}],
        base.items.filter(o => o.key !== 'desk'),
        base.items.map(o => o.key === 'bed' ? {...o,x:6,y:6} : o),
        base.items.map(o => o.key === 'bed' ? {...o,x:10,y:2} : o),
      ].map(items => camp.decorate({...base,items}));
    });
    assert.equal(checks.some(Boolean),false);
    await page.locator('#roomTabs button').nth(1).tap();
    await page.locator('[data-style="wall"][data-n="2"]').tap();
    await page.locator('[data-style="floor"][data-n="1"]').tap();
    const saved = await roomState();
    assert.equal(saved.layout.wall,2);
    assert.equal(saved.layout.floor,1);
    await page.reload();
    await start();
    assert.deepEqual(await roomState(),saved);
    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      const k='pws.camp.v1', save=JSON.parse(localStorage.getItem(k));
      save.seen[144] = 3;
      save.hatched=1;
      save.partners[891]=true;
      localStorage.setItem(k,JSON.stringify(save));
    });
    await page.locator('#roomOpen').tap();
    await page.locator('#roomTabs button').nth(2).tap();
    assert.equal(await page.locator('[data-add="egg"]').isEnabled(),true);
    assert.equal(await page.locator('[data-add="trophy"]').isEnabled(),true);
    await page.locator('[data-add="doll144"]').tap();
    assert.equal((await roomState()).layout.items.at(-1).key,'doll144');
    assert.equal(await page.locator('[data-add="doll144"]').isEnabled(),false);
    await page.locator('[data-add="trophy"]').tap();
    assert.match(await page.locator('#roomInfo').innerText(), /mesa/);
    for (const [width,height] of [[568,320],[844,390],[1280,800]]) {
      await page.setViewportSize({width,height});
      const bad = await page.evaluate(() => {
        const board = $('#roomScene').getBoundingClientRect(), inventory = $('#roomInventory').getBoundingClientRect();
        return [board.right > inventory.left, inventory.bottom > innerHeight, $('.room-panel').scrollWidth > $('.room-panel').clientWidth + 2,
          $('#roomTabs').getBoundingClientRect().top < $('.room-title').getBoundingClientRect().bottom];
      });
      assert.equal(bad.some(Boolean),false, 'Sobreposição ' + width + 'x' + height + ' ' + bad);
    }
    assert.deepEqual(errors,[]);
    console.log('OK · quarto, presente, moedas, inventário, bloqueios, toque, mouse, teclado, miniaturas e persistência');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
