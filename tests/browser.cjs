// Teste opcional do HTML compilado com playwright-core e Edge ou Chrome.
const pw = require('playwright-core'),
  { pathToFileURL } = require('url'),
  path = require('path');
(async () => {
  const browser = await pw.chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const a = await browser.newPage({ viewport: { width: 1440, height: 810 } });
    a.on('pageerror', (e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
    await a.addInitScript(() => {
      window.requestAnimationFrame = (f) => {
        window.renderFrame = f;
        return 1;
      };
    });
    await a.goto(
      pathToFileURL(path.resolve(__dirname, '..', process.env.GAME || 'Poke World Survivors.html')).href,
    );
    await a.evaluate(async () => {
      await document.fonts.ready;
      Math.random = rng(1920);
      window.tStamp = 1000;
      window.anim = () => {
        tStamp += 1000 / 24;
        renderFrame(tStamp);
      };
      anim();
    });

    await a.evaluate(async () => {
      const areas = [];
      const canvas = cv(112, 110),
        g = canvas.getContext('2d', { willReadFrequently: true });
      for (const id of ids) {
        const m = motion(id);
        for (const c of [m.idle, m.walk]) {
          await c.b.decode();
          const fit = frontSize(c);
          let area = 0;
          for (let i = 0; i < c.d.length; i++) {
            g.clearRect(0, 0, 112, 110);
            const w = Math.round(c.w * fit.scale),
              h = Math.round(c.h * fit.scale);
            g.imageSmoothingEnabled = false;
            g.drawImage(
              c.b,
              i * c.w,
              0,
              c.w,
              c.h,
              Math.round(56 - fit.x * fit.scale - w / 2),
              Math.round(90 - fit.feet[i] * fit.scale - h / 2),
              w,
              h,
            );
            const px = g.getImageData(0, 0, 112, 110).data;
            for (let j = 3; j < px.length; j += 4)
              if (px[j] >= 96) {
                let x = (j >> 2) % 112,
                  y = Math.floor((j >> 2) / 112);
                if (x < 2 || x > 109 || y < 2 || y > 107) throw Error('Sprite cortado ' + id);
                area++;
              }
          }
          areas.push(area / c.d.length);
        }
      }
      if (Math.max(...areas) / Math.min(...areas) > 1.32)
        throw Error('Desproporção nos cartões ' + [Math.max(...areas), Math.min(...areas)]);
    });
    console.log('OK · escala das 27 silhuetas em repouso e caminhada');
    await a.evaluate(() => {
      const g = cv(30).getContext('2d', { willReadFrequently: true });
      const colors = new Set();
      for (const [value, tier] of [[1, 0], [2, 0], [3, 1], [9, 1], [10, 2], [39, 2], [40, 3], [250, 3]]) {
        const drop = { x: 15, y: 15, value, pull: true };
        g.clearRect(0, 0, 30, 30);
        paintXp(g, drop);
        const pixels = g.getImageData(0, 0, 30, 30).data;
        const data = (x, y) => pixels.slice(4 * (30 * y + x), 4 * (30 * y + x + 1));
        const center = data(15, 15).join();
        colors.add(center);
        if (colors.size !== tier + 1 || data(6, 13)[3] !== 255 || data(23, 13)[3] !== 255)
          throw Error('Cor ou largura do doce de ' + value + ' XP');
        if (data(15, 8)[3] !== 255 || data(15, 21)[3] !== 255 || data(15, 23)[3] !== 0)
          throw Error('Altura ou sombra durante a coleta');
      }
    });
    console.log('OK · quatro cores de XP, contorno de 18 × 14 e coleta sem sombra');
    const ok = (value, msg) => {
      if (!value) throw Error(msg);
    };
    await a.evaluate(() => {
      begin();
      take(0);
      for (let j = 0; j < 72; j++) step(0.024);
    });
    await a.keyboard.press('m');
    const t = await a.evaluate(() => clock);
    const map = a.locator('#atlasView');
    await map.waitFor({ timeout: 2500 });
    let b = await map.boundingBox();
    const cabin = await a.evaluate(() => mapCoord(radarBounds(true), fieldPoints.find(o => o.tutorial)));
    await a.mouse.click(b.x + b.width * cabin.x / 580, b.y + b.height * cabin.y / 396);
    await a.evaluate(() => anim());
    ok((await a.evaluate(() => clock)) === t, 'O mapa precisa pausar a partida.');
    ok(await a.evaluate(() => waypoint?.kind === -1), 'pin');
    await a.keyboard.press('Escape');
    await a.evaluate(() => anim());
    await a.evaluate(() => {
      p.x = waypoint.x;
      p.y = waypoint.y - 37;
      for (let i = 0; i < 25 && mode === 'play'; i++) step(0.025);
    });
    ok(
      await a.evaluate(
        () => !waypoint && mode === 'pick' && spent.has('0,0/cabin') && offer.title.startsWith('Baú'),
      ),
      'chest',
    );
    await a.evaluate(() => {
      take(0);
      if (mode === 'pick') take(0);
    });
    await a.setViewportSize({ width: 393, height: 852 });
    await a.waitForFunction(() => W === 396 && H === 852 && innerWidth === 393, null, {
      polling: 50,
      timeout: 3000,
    });
    await a.evaluate(() => anim());
    let point = await a.evaluate(() => {
      let b = radarBounds();
      return [(b.X * innerWidth) / W, (b.Y * innerHeight) / H];
    });
    await a.mouse.click(...point);
    await a.evaluate(() => anim());
    ok(await a.evaluate(() => mode === 'map' && ui.scrollWidth <= innerWidth + 1), 'mobile');
    await a.locator('#atlasView').click({ position: { x: 34, y: 56 } });
    await a.locator('#erasePin').click();
    await a.locator('.go').click();
    ok(await a.evaluate(() => !waypoint && mode === 'play'), 'resume');
    console.log('OK · mapa, jogo pausado, pin, baú e painel móvel');

    await a.setViewportSize({ width: 1440, height: 810 });
    await a.evaluate(() => {
      resize();
      anim();
      menu();
      for (let i = 0; i < names.length; i++) {
        starter = i;
        learnGuide();
        const sections = [...ui.querySelectorAll('.form-block')];
        const entries = sections.map((node) => node.querySelectorAll('details').length);
        const expected = [6,2,2,29,12,...groupedMoves(extraKeys()).slice(2).map(([, keys]) => keys.length)];
        if (ui.textContent.includes('undefined') || entries.join(',') !== expected.join(','))
          throw Error(names[starter] + ' · golpes por forma, tutor e chefes ' + entries);
      }
      menu();
    });
    // Exercita cada golpe separadamente para identificar problemas numéricos e de renderização.
    console.log(
      await a.evaluate(() => {
        let qty = 0;
        for (let i = 0; i < Object.keys(families).length; i++) {
          starter = i;
          begin();
          if (opts.length !== 3 || opts.includes(opening())) throw Error('abertura de ' + names[i]);
          take(0);
          for (let form = 0; form < 3; form++) {
            p.form = form;
            p.id = aid();
            p.lv = [1, 12, 28][form];
            p.ult = 0;
            superMove();
            for (let j = 0; j < 45; j++) {
              p.inv = 3;
              step(0.025);
              if (mode === 'pick') take(0);
            }
            playfield(ctx);
            for (let key of freshMoves()) {
              qty++;
              if (!info(key).name) throw Error(key);
              for (let up of [false, true]) {
                p.moves = { [key]: up ? 8 : 1 };
                p.evolved = { [key]: up && !!recipeItems[key] };
                p.cooldowns = {};
                p.mods[key] = [];
                delayed = [];
                en = [];
                shots = [];
                zones = [];
                wisps = [];
                traps = [];
                loot = [];
                p.cast = p.jet = null;
                p.fires = [];
                p.cd = 0;
                keys.d = true;
                for (let j = 0; j < 6; j++) {
                  let e = spawnWild(false, (j * Math.PI) / 3, 55);
                  e.hp = e.max = 800;
                  e.s = 1;
                }
                for (let z = 0; z < 43; z++) {
                  clock += 0.025;
                  stepMotion(0.025);
                  tickActions();
                  tickPose(p, 0.025);
                  auto(nearest(p), 0.025);
                  project(0.025);
                  if (z === 14 && up) playfield(ctx);
                }
                if (
                  !isFinite(p.hp + p.x) ||
                  shots.some((s) => !isFinite(s.x + s.d)) ||
                  en.some((e) => !isFinite(e.x + e.y + e.hp))
                )
                  throw Error('NaN ' + key + ' ' + [i, up, p.x, p.hp, en[0].hp, shots[0]?.d]);
              }
            }
          }
        }
        if (qty !== 270) throw Error('Quantidade de combinações: ' + qty);
        return {
          families: Object.keys(families).length,
          slots: qty,
          unique: new Set(Object.values(families).flatMap((f) => f.sets.flat())).size,
        };
      }),
    );
    await a.evaluate(() => {
      const check = (ok, step) => {
        if (!ok) throw Error('Teste de integração · ' + step);
      };
      keys = {};
      stick = null;
      starter = 1;
      difficulty = 0;
      begin();
      take(0);
      p.banishes = 1;
      draft(false);
      const previous = opts[0];
      banishCard();
      check(!opts.includes(previous) && p.banished.has(previous) && p.banishes === 0, 'Esquecer');
      resume();
      const random = sampleRun;
      sampleRun = (key, salt) => (key === 'cards' ? 0.99 : random(key, salt));
      openBall();
      check(mode === 'pick' && offer.ball && opts.length === 1, 'bola com item novo');
      const received = opts[0];
      passBall();
      check(mode === 'play' && !levelOf(received), 'recusa de item');
      sampleRun = (key, salt) => (key === 'cards' ? 0 : random(key, salt));
      const lv = p.moves.basic;
      openBall();
      check(mode === 'play' && p.moves.basic === lv + 1, 'melhoria automática');
      sampleRun = random;
      for (const next of [12, 28]) {
        p.lv = next - 1;
        p.xp = needXP();
        advanceLevel();
        check(mode === 'evo' && p.lv === next, 'evolução de forma');
        afterEvolution();
        if (next === 12) {
          check(mode === 'passive', 'habilidade da família');
          choosePassive(0);
        }
        check(p.passive === 'blaze' && mode === 'pick', 'habilidade preservada');
        resume();
      }
      p.moves.basic = 8;
      p.item = 1;
      openBall();
      check(skill() === 'Flamethrower', 'receita na coleta');
      for (const [i, t] of bossTimes.entries()) {
        clock = t;
        schedule(0.025);
        check(boss?.index === i && boss.hp === [1100,2800,4420,6800,9775,18700][i], 'chefe aos ' + t + ' s');
        playfield(ctx);
        if (boss.legend) {
          for (let stage = 1; stage <= 2; stage++) {
            damage(boss, boss.hp, 6, false, false, null);
            check(boss.hp > 0 && boss.legend.stage === stage, 'transição do lendário');
            playfield(ctx);
            clock = boss.legend.opens;
          }
        }
        damage(boss, boss.hp, 6, false, false, null);
        check(boss.hp === 0, 'dano bruto');
        finishBoss();
        en = [];
        shots = [];
        traps = [];
        fieldDrops = [];
      }
      check(mode === 'win' && defeated === 6, 'vitória contra Mewtwo');
      check(!ui.innerText.includes('semente') && !ui.querySelector('.last-hit'), 'resultado da vitória');
      continueEndless();
      clock = 1200;
      schedule(0.025);
      check(boss?.id === 493 && endless, 'modo sem fim');
      p.hp = 10;
      p.inv = 0;
      p.revive = true;
      damage(p, 15, 4, false, false, 'Espinhos');
      check(p.hp === Math.round(p.max / 2) && !p.revive, 'Revive');
      p.inv = 0;
      damage(p, 500, 4, false, false, hitSource(boss, 'Investida'));
      step(0.01);
      check(mode === 'lose' && ui.querySelector('.last-hit')?.textContent === boss.name + ' · Investida', 'causa da derrota');
      check(!/Espinhos|semente|Últimos acertos/.test(ui.innerText), 'apenas o último acerto');
      check(ui.innerText.includes('Assistir replay') && ui.innerText.includes('Tentar de novo'), 'ações de partida');
    });
    console.log('OK · Esquecer, Poké Ball, evolução, sete chefes, vitória, Revive e derrota');
    console.log(
      await a.evaluate(() => {
        const check = (ok, name) => {
          if (!ok) throw Error(name);
        };
        difficulty = 0;
        starter = 1;
        function timeline(lv) {
          begin(1928);
          take(0);
          p.lv = lv;
          check(en.length === 0, 'começo vazio');
          const ids = [];
          for (let i = 1; i <= 90 * 120; i++) {
            clock = i / 90;
            schedule(1 / 90);
            for (const e of en) {
              if (e.flyby) continue;
              check(!e.big && currentRound().ids.includes(e.id), 'selvagem fora do elenco');
              check(e.shiny || !inFieldView(e, 0), 'aparição visível');
              ids.push(e.id);
            }
            en = [];
            if (i === 90 * 60) check(ids.length === 84, 'primeiro minuto ' + ids.length);
          }
          check(ids.length === 216, 'segundo minuto ' + ids.length);
          return ids.join(',');
        }
        check(timeline(1) === timeline(28), 'o nível alterou o sorteio da horda');
        clock = 240;
        nextBoss = 300;
        schedule(1 / 90);
        const alpha = en.find((e) => e.alpha);
        check(alpha && alpha.hp > 0 && !boss, 'Alfa aos 04:00');
        alpha.x = p.x + 130;
        alpha.y = p.y;
        alpha.alpha.wait = 0;
        step(1 / 90);
        playfield(ctx);
        check(alpha.dash?.delay > 0, 'aviso da investida');
        damage(alpha, alpha.hp, 4, false, false, null);
        check(fieldDrops.some((o) => o.kind === 18) && !p.banishes, 'prêmio fora do ciclo de chefes');
        const before = nextBoss;
        gift(18);
        check(p.prizes === 1 && nextBoss === before, 'carta Alfa');
        begin(19);
        take(0);
        clock = 1180;
        continueEndless();
        check(nextBoss === 1240, 'início tardio do modo sem fim');
        clock = 1240;
        schedule(0.01);
        const first = boss;
        check(first?.hp === 255000, 'primeiro Arceus');
        clock = 1400;
        schedule(0.01);
        check(boss === first, 'Arceus substituído em combate');
        first.hp = 0;
        finishBoss();
        check(nextBoss === 1520, 'espera entre Arceus');
        clock = 1520;
        schedule(0.01);
        check(boss?.hp === 382500, 'PV do segundo Arceus');
        return 'OK · 84 + 132 selvagens em dois níveis, Alfa, prêmio e segundo Arceus';
      }),
    );
    console.log(
      await a.evaluate(() => {
        const check = (ok, name) => {
          if (!ok) throw Error(name);
        };
        begin(1928);
        take(0);
        fieldPoints = [];
        fieldDrops = [];
        const real = terrainRadar,
          width = W,
          seed = mapSeed;
        let count = 0;
        terrainRadar = (x, y) => {
          count++;
          return real(x, y);
        };
        radarLayers.fill(null);
        try {
          // O mesmo chão deve sumir debaixo do inimigo e voltar intacto quando ele sai.
          const b = radarBounds();
          const g = cv(W, H).getContext('2d', { willReadFrequently: true });
          const pixels = () => {
            drawRadar(g);
            return [-19, 19].map((dx) =>
              g.getImageData(Math.round(b.X + dx) - 2, Math.round(b.Y) - 2, 5, 5).data.join(','),
            );
          };
          const bg = pixels(),
            samples = count;
          en = [{ x: -19 * b.scale, y: 0 }];
          const left = pixels();
          en[0].x *= -1;
          const right = pixels();
          check(
            left[0] !== bg[0] && left[1] === bg[1] && right[0] === bg[0] && right[1] !== bg[1],
            'rastro de inimigo',
          );
          const elite = { ...en[0], elite: true };
          en = [elite];
          const star = pixels()[1];
          en.push({ x: elite.x, y: elite.y });
          check(star !== right[1] && pixels()[1] === star, 'estrela da elite sob um selvagem');
          const edge = () => {
            drawRadar(g);
            return g.getImageData(Math.round(b.x + b.w - 10), Math.round(b.Y) - 2, 4, 4).data.join(',');
          };
          en = [];
          const clear = edge();
          en = [{ x: 9000, y: 0 }];
          check(edge() === clear, 'selvagem fora da janela');
          en[0].big = true;
          check(edge() !== clear, 'chefe não sinalizado na borda');
          check(samples > 0 && count === samples, 'minimapa parado');
          const ground = (large = false) => {
            const bounds = radarBounds(large);
            const { w, h, x, y } = bounds;
            const layer = cv(w, h).getContext('2d', { willReadFrequently: true });
            layer.translate(-x, -y);
            radarGround(layer, bounds, large);
            return layer;
          };
          ground(true);
          const atlas = count;
          ground(true);
          p.x = b.scale;
          ground();
          check(count === atlas && atlas > samples, 'alternar mapas e rolar um pixel');
          p.x = 3 * b.scale;
          ground();
          check(count - atlas === b.h / 3 + 1, 'apenas uma coluna nova');
          // A cópia sobreposta do canvas deve dar os mesmos pixels que uma reconstrução completa.
          function compare(large = false) {
            const { w, h } = radarBounds(large);
            const read = () => ground(large).getImageData(0, 0, w, h).data;
            const warm = read();
            radarLayers[large ? 1 : 0] = null;
            const cold = read();
            check(
              warm.every((v, i) => v === cold[i]),
              'terreno em ' + [p.x, p.y, w, h],
            );
          }
          for (const [x, y] of [
            [175, 92],
            [-43, -107],
            [-125, 160],
            [92, -45],
            [14000, -14000],
          ]) {
            p.x = x;
            p.y = y;
            compare();
          }
          p.x = 73;
          p.y = -112;
          compare(true);
          compare();
          mapSeed++;
          compare();
          W = 2048;
          compare();
          W = 500;
          compare();
          return 'OK · minimapa sem rastros, faixas, diagonais, saltos, semente, escala e tamanho';
        } finally {
          W = width;
          mapSeed = seed;
          terrainRadar = real;
        }
      }),
    );
    const previous = await a.evaluate(() => {
      menu();
      lobby();
      const first = menuBiome;
      if (skyCache.walkers !== villageStyles[first.id].walkers) throw Error('Dupla do menu');
      resize();
      guide();
      lobby();
      menu();
      lobby();
      if (first !== menuBiome) throw Error('A vila mudou fora de uma partida');
      begin(123);
      take(0);
      const counters = JSON.stringify(streams);
      menu();
      lobby();
      if (first === menuBiome || counters !== JSON.stringify(streams)) throw Error('Vila após partida');
      return menuBiome.id;
    });
    await a.reload();
    await a.evaluate(last => {
      lobby();
      if (menuBiome.id === last) throw Error('Vila repetida na abertura');
      for (const m of biomes) {
        const scene = village(640, 360, m);
        if (!scene.walkers.every(id => motion(id)?.walk)) throw Error(m.name);
        const lane = scene.front.getContext('2d').getImageData(0, scene.road - 22, 640, 27);
        if (lane.data.some((v, i) => i % 4 === 3 && v)) throw Error('Caminho coberto em ' + m.name);
        paintVillage(ctx, scene, 0.5);
      }
    }, previous);
    console.log('OK · vila dos oito biomas, navegação, troca por partida e recarga');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
