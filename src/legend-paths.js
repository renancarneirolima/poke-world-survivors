// Metas locais das novas lendas da Beta. Nenhuma depende de conta, calendário
// ou serviço externo. O andamento fica no mesmo inventário da Base.
const legendPaths = (() => {
  const ultra = ['nihilego', 'buzzwole', 'pheromosa', 'xurkitree', 'celesteela',
    'kartana', 'guzzlord', 'stakataka', 'blacephalon', 'naganadel'];
  const best = {
    nihilego: ['armor', 0.4], buzzwole: ['might', 0.04], pheromosa: ['speed', 2.5],
    xurkitree: ['might', 0.04], celesteela: ['might', 0.035], kartana: ['might', 0.05],
    guzzlord: ['max', 8], stakataka: ['armor', 0.5], blacephalon: ['might', 0.04],
    naganadel: ['might', 0.035], poipole: ['speed', 2],
  };
  const rules = {
    darkrai: ['Fantasma', 120, a => species(a, 7)],
    kyurem: ['Gelo', 140, a => species(a, 9)],
    cresselia: ['Missões', 5, a => value(a, 'quests')],
    poipole: ['Fendas vencidas', 10, a => value(a, 'rifts')],
    zygarde: ['Cubo', 10, pieces],
    solgaleo: ['Cosmog', 1, a => value(a, 'solgaleo')],
    lunala: ['Cosmog', 1, a => value(a, 'lunala')],
    meltan: ['Caixa misteriosa', 1, a => value(a, 'box')],
    regigigas: ['Regis capturados', 3, trio],
    diancie: ['Diamante rosa', 1, a => value(a, 'diamond')],
    regieleki: ['Chefes com Regigigas', 2, a => value(a, 'giant')],
    regidrago: ['Chefes com Regigigas', 4, a => value(a, 'giant')],
  };
  ultra.forEach((key, i) => { rules[key] = ['Fendas vencidas', i + 1, a => value(a, 'rifts')]; });
  const route = key => legendQuests.has(key) ? legendQuests : null;
  const has = key => Object.hasOwn(rules, key) || !!route(key);
  function migrate(a) {
    legendQuests.migrate(a);
  }
  function value(a, key) {
    const n = a?.legendGoals?.[key];
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  }
  const byType = new Map();
  function species(a, type, distinct = false) {
    if (!byType.has(type)) byType.set(type, Object.keys(wildProfiles).filter(id => wildProfiles[id][6]?.includes(type)));
    let count = 0;
    for (const id of byType.get(type)) {
      const n = a?.seen?.[id];
      if (n > 0) count += distinct ? 1 : n;
    }
    return count;
  }
  function trio(a) {
    return [377, 378, 379].filter(id => a?.shiny?.[id] || a?.seen?.[id] >= camp.needed(id)).length;
  }
  function allowed(key, a) {
    const entry = route(key);
    return entry ? entry.allowed(key,a) : Object.hasOwn(rules,key) && rules[key][2](a) >= rules[key][1];
  }
  function goal(key, a) {
    const entry = route(key);
    if (entry) return entry.goal(key,a);
    if (!has(key)) return '';
    if (key === 'zygarde') return cubeStatus(a);
    if (skies.includes(key)) return research(a);
    const [label, need, count] = rules[key];
    if (key === 'meltan' || key === 'diancie') {
      const limit = key === 'meltan' ? 12 : 45;
      return label + ' · Escave ' + (value(a,'walls') % limit) + '/' + limit;
    }
    return label + ' · ' + Math.min(need, count(a)) + '/' + need;
  }
  function advance(key, n = 1) {
    if (!p?.expedition || !progressAllowed()) return;
    const pending = p.expedition.legendGoals ??= {};
    pending[key] = (pending[key] || 0) + n;
  }
  // Um cristal do Subterrâneo ou o tesouro da Caverna vale uma parede de escavação.
  // O resultado não consome o sorteio de inimigos, golpes ou escolhas.
  const treasures = [
    { key:'diamond', id:719, name:'Diancie', every:45, chance:.015, coins:3000 },
    { key:'box', id:808, name:'Meltan', every:12, chance:.06, coins:1500 },
  ];
  function dig() {
    if (!p?.expedition || !progressAllowed()) return '';
    const a = camp.data;
    advance('walls');
    const pending = k => value(a,k) + (p.expedition.legendGoals[k] || 0);
    const wall = pending('walls');
    // Em uma colisão o novo parceiro tem prioridade sobre uma variante.
    const pool = treasures.filter(t => !pending(t.key+'shiny') && !a.shiny[t.id] &&
      (wall % t.every === 0 || seed(mapSeed ^ t.id,wall) < t.chance));
    const t = pool.find(t => !pending(t.key)) || pool[0];
    if (!t) return '';
    const shiny = seed(mapSeed ^ (t.id + 80081),wall) < legendShinyChance;
    const owned = pending(t.key);
    if (!owned) advance(t.key);
    if (shiny) advance(t.key+'shiny');
    if (!owned || shiny) return t.name + (shiny ? ' shiny!' : '!');
    p.expedition.coins += t.coins;
    return t.name + ' · +' + t.coins + ' moedas';
  }
  // O horário local só entra na liquidação da partida. A gravação já guarda as formas abertas.
  const skies = ['solgaleo', 'lunala'];
  const skyId = { solgaleo:791, lunala:792 };
  function celestial(a, r) {
    if (r.cosmogBanked) return;
    r.cosmogBanked = true;
    const goals = a.legendGoals;
    const hour = new Date().getHours(), day = hour >= 6 && hour < 18;
    const period = day ? 'day' : 'night';
    if (!goals.day || !goals.night || !goals.rift) {
      if (r.won && !goals[period]) goals[period] = 1;
      else if (r.legendGoals?.rifts) goals.rift = 1;
      return;
    }
    if (clock < 300 || skies.every(key => a.shiny[skyId[key]])) return;
    const mark = day ? 'sun' : 'moon';
    goals[mark] = value(a, mark) + 1;
    const sun = value(a, 'sun'), moon = value(a, 'moon');
    if (sun + moon < 24) return;
    const missing = skies.filter(key => !goals[key]);
    const pool = missing.length ? missing : skies.filter(key => !a.shiny[skyId[key]]);
    const key = pool.length === 1 ? pool[0] : sun > moon || (day && sun === moon) ? 'solgaleo' : 'lunala';
    const id = skyId[key];
    if (goals[key] && seed(mapSeed, 58031) < legendShinyChance) {
      a.shiny[id] = 1;
      a.looks[id] ||= 1;
    }
    a.seen[id] ||= 1;
    goals[key] = 1;
    goals.sun = goals.moon = 0;
  }
  function research(a) {
    const steps = [['day','Vença de dia'], ['night','Vença à noite'], ['rift','Vença uma fenda']];
    const pending = steps.filter(([k]) => !value(a,k));
    if (pending.length) return pending[0][1] + ' · ' + (3 - pending.length) + '/3';
    const n = value(a,'sun') + value(a,'moon');
    return (n < 8 ? 'Cosmog' : 'Cosmoem') + ' · 5 min · ' + n + '/24';
  }
  function pieces(a) {
    return Math.min(95, value(a,'cells')) + Math.min(5, value(a,'cores'));
  }
  function cubeStatus(a) {
    const n = pieces(a);
    return 'Cubo · ' + n + '/' + (n < 10 ? 10 : n < 50 ? 50 : 100) + (n < 50 ? '' : ' · ' + Math.min(5,value(a,'cores')) + '/5 núcleos');
  }
  function collectPiece(core, shiny) {
    const c = p.cubePath;
    if (core && c.cores < 5) {
      c.cores++;
      advance('cores');
    } else {
      const gain = Math.min(95 - c.cells, core ? 10 : 1);
      if (gain > 0) {
        c.cells += gain;
        advance('cells',gain);
      }
    }
    if (core && shiny) advance('brightcore');
    return c.cells + c.cores;
  }
  function bank(a, r) {
    if (!r || !progressAllowed()) return;
    if (!r.creditedStar && clock >= 300) {
      advance('stars');
      r.creditedStar = true;
    }
    a.legendGoals ??= {};
    celestial(a, r);
    for (const [key, n] of Object.entries(r.legendGoals || {})) {
      if (Number.isSafeInteger(n) && n > 0) a.legendGoals[key] = Math.min(1e8, value(a, key) + n);
    }
    legendQuests.bank(a,r);
    if (pieces(a) >= 10) {
      a.seen[2718] ||= 1;
      if (value(a,'brightcore')) {
        a.shiny[2718] = 1;
        a.looks[2718] ||= 1;
      }
    }
    for (const t of treasures) {
      if (!value(a,t.key)) continue;
      a.seen[t.id] ||= 1;
      if (value(a,t.key+'shiny')) {
        a.shiny[t.id] = 1;
        a.looks[t.id] ||= 1;
      }
    }
    // No modo sem fim a vitória já efetuou um depósito. Só o saldo novo entra no segundo.
    r.legendGoals = {};
  }
  function knockout(e) {
    if (!p?.expedition || !progressAllowed()) return;
    if (e.elite || e.alpha) advance('elites');
    if (e.big || e.mythical) {
      if (p.pathLegend === 'regigigas') advance('giant');
    }
    if (p.pathLegend !== 'meltan' || !p.baseOnly) return;
    if (e.big || e.mythical) advance('nuts', 6);
    else if (seed(mapSeed ^ 39485, e.uid) < (e.types?.includes(15) ? 0.15 : 0.02)) advance('nuts');
  }

  // As outras oito habilidades das lendas são compartilhadas com as famílias de ovos.
  Object.assign(abilityBook, {
    badDreams: { name: 'Bad Dreams', symbol: 'crescent', k: 3, badge: '0,5s',
      note: 'Atinge os inimigos adormecidos ao redor a cada meio segundo sem acordá-los.' },
    beastBoost: { name: 'Beast Boost', symbol: 'gem', k: 3, stacked: true,
      note: 'A cada 12 nocautes, fortalece o melhor atributo. Acumula até 5 vezes e perde uma carga após 4 s sem derrotas.' },
    powerConstruct: { name: 'Power Construct', symbol: 'gem', k: 0, guard: 0.75, regen: 0.8,
      when: () => p.hp > 0 && p.hp < p.max * 0.5,
      note: 'Abaixo da metade dos PV, recebe 25% menos dano e recupera 0,8 PV por segundo.' },
    fullMetalBody: { name: 'Full Metal Body', symbol: 'star', k: 6, guard: 0.88,
      note: 'Reduz o dano em 12% e ignora penalidades de movimento do terreno.' },
    shadowShield: { name: 'Shadow Shield', symbol: 'crescent', k: 3, guard: 0.55, when: () => p.hp >= p.max * 0.995,
      note: 'Com ao menos 99,5% dos PV, recebe 45% menos dano.' },
    slowStart: { name: 'Slow Start', symbol: 'ring', k: 4, stacked: true,
      note: 'Começa com −30% de poder e −8 de velocidade. A cada 12 s ganha +10% e +2, até 6 vezes.' },
    transistor: { name: 'Transistor', symbol: 'star', k: 6, tag: 8, boost: 1.3, speed: 6,
      note: 'Concede +30% aos golpes elétricos e +6 de velocidade.' },
    dragonsMaw: { name: "Dragon’s Maw", symbol: 'orb', k: 3, tag: 3, boost: 1.3,
      note: 'Concede +30% aos golpes de Dragão e +15% de poder com ao menos 99,5% dos PV.' },
  });
  function boost(n) {
    const count = clamp(n, 0, 5);
    const changes = count - (p.perkStacks || 0);
    if (p.pathLegend === 'guzzlord') {
      p.max += changes * 8;
      p.hp = Math.min(p.max, p.hp + Math.max(0, changes * 8));
    }
    p.perkStacks = count;
  }
  function chain() {
    p.boostLeft = 4;
    p.boostKills = (p.boostKills || 0) + 1;
    if (p.boostKills >= 12) {
      p.boostKills = 0;
      boost((p.perkStacks || 0) + 1);
    }
  }
  function stat(name) {
    if (p.passive === 'beastBoost') {
      const pair = best[p.pathLegend];
      if (pair?.[0] === name) return pair[1] * (p.perkStacks || 0);
    }
    if (p.passive === 'slowStart') {
      if (name === 'speed') return -8 + 2 * (p.perkStacks || 0);
      if (name === 'might') return -0.3 + 0.1 * (p.perkStacks || 0);
    }
    if (name === 'might' && p.passive === 'dragonsMaw' && p.hp >= p.max * 0.995) return 0.15;
    return 0;
  }
  function tick(dt) {
    if (p.passive === 'slowStart') {
      p.activeSeconds = (p.activeSeconds || 0) + dt;
      p.perkStacks = Math.min(6, Math.floor((p.activeSeconds + 1e-8) / 12));
    }
    if (p.passive === 'beastBoost' && p.perkStacks > 0) {
      p.boostLeft -= dt;
      while (p.boostLeft < 1e-8 && p.perkStacks > 0) {
        p.boostLeft += 4;
        boost(p.perkStacks - 1);
      }
    }
    if (p.passive === 'badDreams') {
      p.dreams = (p.dreams || 0) + dt;
      if (p.dreams >= 0.5) {
        p.dreams -= 0.5;
        for (const e of en) {
          if (e.hp <= 0 || !(e.sleepUntil > clock) || dist(p, e) > 120 * unitScale || mazeBlocks(e)) continue;
          damage(e, 10 * attackPower() * (1 + 0.04 * (p.lv - 1)), 3, false, false, null);
          burst(e.x, e.y - e.r, 3, 15, 3);
        }
      }
    }
    if (p.stellar && !p.stellar.temporary && (p.stellar.left -= dt) <= 1e-8) {
      p.stellar.left += 20;
      p.stellar.spent = 0;
    }
  }


  // As mudanças de forma se somam ao despertar comum. A mesma soma alimenta
  // a tela de evolução e o cálculo usado no treino e na simulação.
  const upgrades = {
    zygarde: [{ speed: 6 }, { maxHp: 25, armor: 1 }, { maxHp: 45, might: 0.1, area: 0.05 }],
    meltan: [null, null, { maxHp: 55, armor: 2, speed: -3 }],
  };
  function bonus(base, key, form) {
    if (key === 'meltan' && p.baseOnly) return base;
    if (key === 'zygarde' && p.cubePath?.maxForm < form) return base;
    const delta = upgrades[key]?.[form];
    if (!delta) return base;
    const gains = { ...base };
    for (const [name, n] of Object.entries(delta)) gains[name] = (base[name] || 0) + n;
    return gains;
  }

  // Cada fragmento utilizável por Ogerpon corresponde a uma máscara.
  // Apenas o bônus de Embody Aspect termina com a Terastalização.
  const masks = [0, 1, 2, 17];
  const sprites = { 0: 1017, 1: 5017, 2: 3017, 17: 7017 };
  function mask(tag) {
    p.maskType = masks.includes(tag) ? tag : p.maskType ?? 0;
    p.types = p.maskType ? [0, p.maskType] : [0];
    const id = sprites[p.maskType];
    if (typeof library !== 'undefined' && library[id]) preload(id);
    return p.maskType;
  }
  function sprite(id) {
    const face = sprites[p.maskType];
    return id === sprites[0] && typeof library !== 'undefined' && library[face] ? face : id;
  }
  function embody(type) {
    if (type === 1) return { power: 0.18 };
    if (type === 2) return { recovery: 0.8, max: 20 };
    if (type === 17) return { armor: 2, max: 15 };
    return { pace: 8, cooldown: -0.06 };
  }
  function stage() {
    const key = partners.refKey();
    if (!has(key)) return;
    p.pathLegend = key;
    // A inata entra sem passar pela tela de escolha que concede o bônus de coleta.
    if (key === 'meltan' && !p.form && (!playback || playback.run?.speciesRevision))
      p.magnetBonus += abilityBook.magnetPull.collect;
    if (key === 'ogerpon') mask(p.maskType);
    if (key === 'terapagos' && p.form === 2 && (!p.stellar || p.stellar.temporary)) {
      p.stellar = { left: 20, spent: 0 };
      if (p.apex) {
        p.apex.gems = [];
        p.apex.active = null;
        p.apex.tag = -1;
        p.apex.orb = 0;
      }
    }
  }
  function power(tag) {
    if (!Number.isInteger(tag) || tag === 6 || tag < 0 || tag > 18) return 1;
    return p.stellar.spent & (1 << tag) ? 1.15 : 3;
  }
  // Só gasta uma carga ao causar dano. A prévia e a imunidade não a consomem.
  function strike(e, tag) {
    if (power(tag) !== 3) return;
    p.stellar.spent |= 1 << tag;
    burst(e.x, e.y - (e.r || 0), paintType[tag], 23, 8);
  }
  function crown(g, height, width) {
    const x = Math.round(p.x), y = Math.round(p.y - height), s = clamp(Math.round(width / 26), 1, 2);
    const colors = ['#fb6963', '#ffb34a', '#f6ff8b', '#50edba', '#4bc5fc', '#b586ff', '#ff90d2'];
    rect(g, x - 7*s, y - 2*s, 14*s, 2*s, '#f9ce64');
    for (let i = -3; i <= 3; i++) {
      const px = x + i * 3 * s, py = y - (10 - Math.abs(i) * 2) * s;
      rect(g, px - 2*s, py - s, 4*s, 3*s, '#343259');
      rect(g, px - s, py - 2*s, 2*s, 5*s, colors[i + 3]);
      rect(g, px - s, py - s, s, s, '#fff');
    }
    stamp(g, 'star', 6, x, y - 10*s, 10*s, 0);
  }
  function restore(fighter) {
    if (!p.pathLegend) return;
    if (p.pathLegend === 'terapagos') p.stellar = fighter.stellar;
    if (p.pathLegend === 'ogerpon') mask(fighter.maskType);
    if (p.passive === 'beastBoost') {
      boost(fighter.perkStacks || 0);
      p.boostLeft = fighter.boostLeft;
      p.boostKills = fighter.boostKills;
    } else if (p.passive === 'slowStart') {
      p.activeSeconds = fighter.activeSeconds;
      p.perkStacks = fighter.perkStacks;
    } else if (p.passive === 'badDreams') p.dreams = fighter.dreams;
  }
  return { has, goal, allowed, migrate, advance, dig, bank, knockout, bonus, stage, tick, chain, stat, masks, mask,
    pieces, collectPiece,
    embody, sprite, power, strike, crown, restore };
})();
