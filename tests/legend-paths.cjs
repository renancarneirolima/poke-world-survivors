const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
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
    const total = await page.evaluate(() => {
      function check(ok, label) { if (!ok) throw Error(label); }
      const slots = {};
      for (let i = 0; partners.valid(i); i++) {
        const key = partners.refKey(i);
        if (!partners.isLegend(i) || !legendPaths.has(key)) continue;
        check(!partners.allowed(i), 'Disponível sem atingir a meta de ' + key);
        check(legendPaths.goal(key, camp.data).includes('/'), 'Meta de ' + key);
        slots[key] = i;
      }
      function start(key, form = 0) {
        starter = slots[key];
        begin(9556);
        resume();
        check(p.pathLegend === key && abilityBook[p.passive], 'Passiva inata de ' + key);
        for (let i = 1; i <= form; i++) {
          p.form = i;
          p.lv = partners.level(starter, i);
          addFormStats();
        }
        p.id = aid();
        p.hp = p.max;
      }
      function dummy() {
        const e = spawnWild(false, 0, 1, 613, true);
        Object.assign(e, { x: p.x + 20, y: p.y, hp: 5000, max: 5000, types: [] });
        return e;
      }
      starter = 1;
      begin(9556);
      resume();
      clock = 301;
      legendPaths.advance('rifts');
      legendPaths.advance('raids');
      camp.knockout({ id: 10, uid: 1, elite: true });
      camp.knockout({ id: 377, uid: 2, big: true });
      camp.finish(true);
      camp.finish(false);
      const a = camp.load();
      for (const key of ['rifts', 'raids', 'elites', 'stars']) {
        check(a.legendGoals[key] === 1, 'Depósito único de ' + key);
      }
      check(!a.legendGoals.nuts, 'Porcas só com Meltan');
      check(!partners.allowed(slots.nihilego) && !partners.allowed(slots.buzzwole), 'A fenda comum não captura Ultra Beasts');
      check(!partners.allowed(slots.ogerpon) && !partners.allowed(slots.terapagos), 'Raid comum sem máscara nem estrela');
      for (const flag of ['watching', 'training', 'rush']) {
        p[flag] = true;
        legendPaths.advance('rifts');
        p[flag] = false;
      }
      camp.finish(false);
      check(camp.load().legendGoals.rifts === 1, 'Fendas fora da partida normal');
      const seen = Object.fromEntries(Object.keys(wildProfiles).map(id => [id, 5]));
      const legendGoals = { ultraversion:1, festivalrev:1, maskraid:1, stellar:1, stormwin:1, seaegg:2, questsrev:1,
        quests: 5, raids: 3, rifts: 10, elites: 50, stars: 8, nuts: 400, box: 1, diamond: 1,
        giant: 4, cells: 95, cores: 5, solgaleo: 1, lunala: 1 };
      localStorage.setItem('pws.camp.v1', JSON.stringify({ ...camp.data, legendGoals,
        seen: { ...seen, 793:1,794:1,795:1,796:1,797:1,798:1,799:1,804:1,805:1,806:1,
          377: 3, 378: 3, 379: 3, 491:2,646:2,488:1,486:1,894:1,895:1 } }));
      camp.load();
      for (const [key, index] of Object.entries(slots)) {
        check(partners.allowed(index), 'Desbloqueio de ' + key);
        start(key, 2);
        check(p.max > 0 && p.id === partners.dex(index, 2), 'Forma final de ' + key);
        if (p.passive !== 'beastBoost') continue;
        const base = p.max;
        for (let i = 0; i < 60; i++) passiveKill({});
        check(p.perkStacks === 5, 'Cinco cargas de ' + key);
        if (key === 'kartana') check(passiveStat('might') === 0.25, 'Lâmina');
        if (key === 'guzzlord') check(p.max === base + 40 && p.hp === p.max, 'Fome');
        rifts.visit({ i: 0 });
        tickPassive(4);
        rifts.leave(false);
        check(p.perkStacks === 4, 'Decaimento na sala de ' + key);
        tickPassive(16);
        check(!p.perkStacks && p.max === base && p.hp <= p.max, 'Retorno de ' + key);
      }
      start('regigigas');
      check(passiveStat('speed') === -8, 'Slow Start inicial');
      tickPassive(72);
      check(passiveStat('speed') === 4 && passiveStat('might') > 0.29, 'Slow Start máximo');
      camp.knockout({ id: 377, uid: 3, big: true });
      check(p.expedition.legendGoals.giant === 1, 'Chefe derrotado com Regigigas');
      start('darkrai');
      const asleep = dummy(), awake = dummy();
      asleep.sleepUntil = 2;
      tickPassive(0.5);
      check(asleep.hp < 5000 && asleep.sleepUntil === 2 && awake.hp === 5000, 'Bad Dreams mantém o sono');
      start('zygarde', 2);
      p.hp = p.max * 0.5;
      check(passiveDefense() === 1, 'Power Construct aguarda menos da metade');
      p.hp -= 1;
      check(p.id === 4718 && passiveDefense() === 0.75 && passiveStat('regen') === 0.8, 'Power Construct');
      check(formBonus().maxHp === (partners.stats(starter)[1][2].maxHp || 0) + 45, 'Zygarde Completo');
      start('lunala');
      p.hp = p.max * 0.995;
      check(passiveDefense() === 0.55, 'Shadow Shield a 99,5%');
      p.hp -= 1;
      check(passiveDefense() === 1, 'Shadow Shield desativado');
      start('regidrago');
      p.hp = p.max * 0.995;
      check(passiveStat('might') === 0.15 && passiveDamage(3) === 1.3, 'Dragon’s Maw a 99,5%');
      p.hp -= 1;
      check(!passiveStat('might') && passiveDamage(3) === 1.3, 'Bônus de Dragão permanece');
      start('meltan', 2);
      check(p.id === 809 && formBonus().armor === (partners.stats(starter)[1][2].armor || 0) + 2, 'Melmetal');
      start('ogerpon', 2);
      const cudgel = 'dex_ivyCudgel';
      const surface = document.createElement('canvas').getContext('2d');
      const icons = { 0: 'leaf', 1: 'flame', 2: 'drop', 17: 'gem' };
      for (const [type, id] of [[2, 3017], [1, 5017], [17, 7017], [0, 1017]]) {
        const { max, pace, power, armor } = p;
        battleForms.tera(type);
        battleForms.tera(8);
        check(p.types.includes(type) && battleForms.sprite(p.id) === id, 'Máscara ' + type);
        for (let uid = 1; uid <= 16; uid++) {
          battleForms.shards({ x: p.x, y: p.y, uid, types: [type] });
          const pair = p.apex.gems.pop();
          check(pair?.length === 2 && pair[0].tag !== pair[1].tag &&
            pair.every(g => g.tag !== type && legendPaths.masks.includes(g.tag)), 'Fragmentos alternativos de ' + type);
        }
        const foe = dummy();
        act(cudgel, foe);
        check(p.moveFields.length === 2, 'Clava sem Terastalização');
        p.moveFields = [];
        check(battleForms.activate(1), 'Tera em ' + type);
        check(type === 2 ? p.max === max + 20 : type === 1 ? p.power > power :
          type === 17 ? p.armor === armor + 2 : p.pace === pace + 8, 'Embody Aspect de ' + type);
        act(cudgel, foe);
        const bursts = p.moveFields.filter(z => z.icon === icons[type]);
        check(bursts.length === 6 && bursts.every((z, i) => z.k === paintType[type] &&
          Math.abs(z.born - clock - 0.22 - 0.03 * i) < 1e-8 && Math.abs(z.endHit - z.born - 0.1) < 1e-8),
          'Seis explosões em sequência de ' + type);
        const first = bursts[0];
        Object.assign(foe, { x: first.x, y: first.y, r: 1 });
        const hp = foe.hp;
        clock = first.born - 0.001;
        tickEarlyMoves();
        check(foe.hp === hp, 'Sem dano antes da primeira explosão');
        clock = first.born + 0.01;
        tickEarlyMoves();
        check(foe.hp < hp && first.hits.has(foe), 'Acerto do anel de ' + type);
        surface.save();
        surface.translate(80 - first.x, 75 - first.y);
        first.paint(surface, first);
        surface.restore();
        const late = dummy();
        Object.assign(late, { x: first.x, y: first.y, r: 1 });
        clock = first.endHit + 0.01;
        tickEarlyMoves();
        check(!first.hits.has(late), 'Fim da janela de dano do anel');
        en = [];
        p.moveFields = [];
        battleForms.tick(20);
        check(p.max === max && Math.abs(p.power - power) < 1e-8 && p.armor === armor && p.pace === pace,
          'Fim de Embody Aspect de ' + type);
      }
      start('terapagos', 2);
      battleForms.tera(2);
      check(!battleForms.activate(1) && battleForms.power(2) === 3, 'Estelar permanente');
      const e = dummy();
      damage(e, 10, 2, false, false, 2);
      check(battleForms.power(2) === 1.15 && battleForms.power(1) === 3, 'Consumo por tipo');
      tickPassive(20);
      check(battleForms.power(2) === 3, 'Renovação estelar');
      battleForms.paint(document.createElement('canvas').getContext('2d'), 32, 32);
      return Object.keys(slots).length;
    });
    assert.equal(total, 26);
    assert.deepEqual(errors, []);
    console.log('OK · 26 metas locais, despertares, máscaras, Estelar e Beast Boost');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
