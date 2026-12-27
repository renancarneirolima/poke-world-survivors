// Exercita o passo normal do jogo e a restauração dos objetos ao sair.
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    const file = process.env.GAME || path.join(__dirname, '..', 'Poke World Survivors.html');
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('.card').first().waitFor();
    const count = await page.evaluate(() => {
      function check(value, text) { if (!value) throw Error(text); }
      starter = 1;
      difficulty = 1;
      const advanceTo = (t) => {
        clock = t;
        nextBoss = Infinity;
        rifts.tick(1 / 60);
        return rifts.marks()[0];
      };
      begin(55001, true);
      check(!advanceTo(249), 'Fenda no treino');
      let daily, trials = 0;
      for (let i = 0; i < 12; i++) {
        begin(55001 + i);
        resume();
        check(!advanceTo(220), 'Fenda antecipada');
        for (const t of [251, 501, 631, 801]) {
          const o = advanceTo(t);
          check(o && !landmarkSpace(o.x, o.y) && !terrainBlocked(o.x, o.y, 36), 'Entrada bloqueada');
          check(o.kind === (t === 251 || t === 631 ? 'rift' : 'raid'), 'Evento errado');
          if (t === 801) {
            const variant = [o.spec.id, o.stars, o.type].join('/');
            daily ??= variant;
            check(variant === daily, 'Chefe diário variou');
          }
          trials++;
        }
        endless = { waves: 0, defeats: 0 };
        const gate = advanceTo(991);
        check(gate.kind === 'rift' && gate.lap > 0, 'Sem fim sem portal');
        check(advanceTo(1140).kind === 'raid', 'Sem fim sem raid');
      }
      begin(52848);
      resume();
      const primary = p;
      const outside = spawnWild(false, 0, 700, 613, true);
      const enter = t => {
        const gate = advanceTo(t);
        Object.assign(p, { x: gate.x, y: gate.y, moving: true });
        refreshField();
        rifts.tick(0.5);
        check(!rifts.active, 'Entrou só de passar');
        playfield(ctx);
        p.moving = false;
        waypoint = gate;
        for (let i = 0; i < 21; i++) rifts.tick(1 / 60);
        check(rifts.active && en.length === 1 && en[0] === boss && !waypoint, 'Arena não abriu');
        check(!fieldPoints.length && !rifts.marks().length, 'Mundo externo visível');
        check(rifts.time === t && !p.training, 'Relógio de sobrevivência incorreto');
        return gate;
      };
      const first = enter(251);
      p.inv = 999;
      const at = outside.x;
      for (let i = 0; i < 200; i++) {
        step(1 / 60);
        if (!(i % 21)) playfield(ctx);
      }
      check(rifts.time === 251 && outside.x === at && boss.hp < boss.max, 'Pausa da horda ou ataque automático');
      p.x = 700;
      step(1 / 60);
      check(Math.hypot(p.x, p.y) <= 324, 'Saiu da arena');
      for (let i = 0; i < 3; i++) {
        boss.legend.opens = -1;
        damage(boss, 1e8, 1);
      }
      step(1 / 60);
      check(!rifts.active && p === primary && en.includes(outside) && !boss, 'Mundo perdido');
      check(clock === 251 && p.x === first.x && p.prizes > 0 && fieldDrops.length, 'Retorno ou recompensa');
      check(defeated === 0 && !rifts.marks().length, 'Avançou o cronograma principal');
      const raid = enter(501);
      const a = boss.raid;
      damage(boss, 1e8, 2);
      check(a.shield > 0 && boss.hp > 0, 'Atravessou a barreira');
      playfield(ctx);
      const weak = tags.findIndex((tag, k) => typeFactor(k, [raid.type]) > 1);
      check(weak >= 0, 'Cristal sem fraqueza');
      const old = a.shield;
      rifts.guard(boss, 10, weak);
      check(a.shield === old - 20, 'Fraqueza sem bônus no escudo');
      damage(boss, 1e8, 2, false, false, weak);
      check(!a.shield && a.vulnerable > clock, 'Não quebrou');
      damage(boss, 1e8, 2);
      step(1 / 60);
      check(!rifts.active && clock === 501 && !boss, 'Raid não terminou');
      enter(631);
      p.hp = 0;
      step(1 / 60);
      check(!rifts.active && clock === 631 && p.hp === Math.round(p.max * 0.3), 'Resgate');
      enter(801);
      clock += 200;
      step(1 / 60);
      check(!rifts.active && clock === 801 && nextBoss === Infinity, 'Tempo esgotado');
      const tapeDay = tape.riftDay;
      check(Number.isInteger(tapeDay), 'Data não foi registrada');
      return trials;
    });
    assert.deepEqual(errors, []);
    console.log('OK · ' + count + ' portais, sem fim, raid diária, horda suspensa, escudos, vitória, resgate e prazo');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
