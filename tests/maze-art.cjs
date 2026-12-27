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
      const source=cv(196,208),ctx=source.getContext('2d');
      const output=cv(1176, 624),g=output.getContext('2d');
      g.imageSmoothingEnabled=false;
      const styles=new Set(), walls=new Set();
      const anchor={x:0,y:0,site:'maze',key:'lab'};
      for(let s=0;s<100;s++){
        mapSeed=s; anchor.walls=null;
        if(mazeWalls(anchor).some(([x,y])=>!x&&y===16))break;
      }
      p.x=420;p.y=400;
      const saved = biomeAt;
      try {
        for(let i=0;i<8;i++) {
          const id=[0,3,6,4,1,2,5,7][i];
          const m=biomes[id];
          biomeAt=()=>m;
          ctx.fillStyle=m.g[2];ctx.fillRect(0,0,196,208);
          ctx.save();ctx.translate(98,111);
          const actors=[];
          drawSite(ctx,anchor,actors);
          if(actors.length!==6)throw Error('Fileiras');
          for(const e of actors)mazeArt.wall(ctx,e);
          ctx.restore();
          styles.add(source.toDataURL());
          if(i<2)g.drawImage(source,588*i,0,588,624);
        }
        for(let x=0;x<120;x++) {
          const h={...anchor,x,walls:null};
          const before=JSON.stringify(mazeWalls(h));
          mazeArt.draw(ctx,h,[],0);
          if(before!==JSON.stringify(mazeWalls(h)))throw Error('A arte mudou a colisão');
          walls.add(before);
        }
      } finally {biomeAt=saved;}
      if(styles.size!==8||walls.size!==6)throw Error('Variação por bioma ou traçado ausente');
      return output.toDataURL();
    });
    if(process.env.MAZE_PREVIEW)require('node:fs').writeFileSync(process.env.MAZE_PREVIEW,Buffer.from(image.split(',')[1],'base64'));
    assert.deepEqual(errors, []);
    console.log('OK · 8 biomas, seis plantas, paredes por profundidade e colisões preservadas');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
