const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(process.env.PWS_URL || pathToFileURL(path.resolve(file)).href, {timeout:90000});
    await page.locator('.card').first().waitFor();
    const image = await page.evaluate(() => {
      starter=1;begin(284,true);
      const out=cv(1296,684),g=out.getContext('2d');
      const stage=cv(216,171),c=stage.getContext('2d');
      g.imageSmoothingEnabled=false; c.imageSmoothingEnabled=false;
      const saved=biomeAt;
      try {
        p.x=p.y=400;
        for(const id of [0,3,4,6]){
          biomeAt=()=>biomes[id]; clock=1;
          for(const [i,site] of ['camp','ruins','tunnel'].entries()){
            const k=site+id;
            const actors=[];
            if(id!==0)spent.add(k);
            c.fillStyle=biomes[id].g[2];c.fillRect(0,0,216,171);
            c.save();c.translate(108,104);
            drawSite(c,{site,x:0,y:0,key:k},actors);
            if(actors.length!==[1,9,0][i])throw Error('Camadas '+site);
            actors.sort((a,b)=>a.y-b.y).forEach(e=>siteArt.front(c,e));
            c.restore();
            if(id===0||id===3)g.drawImage(stage,432*i,id===0?0:342,432,342);
            spent.delete(k);
          }
        }
      } finally {biomeAt=saved;}
      return out.toDataURL();
    });
    if(process.env.SITE_PREVIEW)require('node:fs').writeFileSync(process.env.SITE_PREVIEW,Buffer.from(image.split(',')[1],'base64'));
    assert.deepEqual(errors,[]);
    console.log('OK · quatro paletas, barraca, mochila, nove colunas em profundidade e túnel antes e depois do uso');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
