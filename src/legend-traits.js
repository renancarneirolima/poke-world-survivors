// Linhas lendárias dos primeiros slots. A tabela de cada parceiro descreve
// espécie, inata, tipos, assinatura e demais golpes, bônus por estágio e cores.
// Os slots e os números da Pokédex continuam servindo de chaves de persistência.
const legendTraits = (() => {
  const data = {
    144: ["articuno","snowCloak",[9,5],"dex_snowscape ice gust cold roost dex_frostBreath swift future",[{"maxHp":35,"might":0.18,"area":0.1,"speed":4},{"maxHp":25,"might":0.12,"area":0.05},{"maxHp":40,"might":0.22,"area":0.1,"cooldown":-0.05}]],
    145: ["zapdos","static",[8,5],"dex_electricTerrain thunder bolt electro drill gust roost turn",[{"maxHp":30,"might":0.22,"speed":6,"cooldown":-0.04},{"maxHp":25,"might":0.12,"speed":3},{"maxHp":35,"might":0.24,"cooldown":-0.05}]],
    146: ["moltres","flameBody",[1,5],"dex_overheat basic orbit trail gust roost wisp solar",[{"maxHp":30,"might":0.25,"area":0.1,"speed":3},{"maxHp":25,"might":0.12,"area":0.05},{"maxHp":35,"might":0.25,"area":0.1}],{"basic":1,"orbit":1,"trail":1}],
    243: ["raikou","innerFocus",[8],"dex_thunderclap thunder bolt electro crunch quick dex_wildCharge future",[{"maxHp":30,"might":0.2,"speed":10,"cooldown":-0.05},{"maxHp":25,"might":0.12,"speed":3},{"maxHp":35,"might":0.22,"cooldown":-0.05}]],
    244: ["entei","pressure",[1],"dex_burningBulwark basic orbit trail ball crunch stones quake",[{"maxHp":45,"might":0.25,"speed":6,"area":0.05},{"maxHp":25,"might":0.12,"armor":1},{"maxHp":40,"might":0.22,"area":0.1}],{"basic":1,"orbit":1,"trail":1,"ball":1}],
    245: ["suicune","innerFocus",[2],"dex_aquaRing basic orbit brine ice cold gust bubbleBeam",[{"maxHp":40,"might":0.18,"speed":8,"regen":0.3},{"maxHp":25,"might":0.1,"regen":0.3},{"maxHp":40,"might":0.22,"armor":1}],{"basic":2,"orbit":2}],
    377: ["regirock","clearBody",[17],"dex_rockWrecker rock stones quake focus mach cannon dex_rockBlast",[{"maxHp":60,"armor":2,"might":0.15,"speed":-4},{"maxHp":35,"armor":1,"might":0.1},{"maxHp":50,"armor":1,"might":0.22,"area":0.1}]],
    378: ["regice","clearBody",[9],"dex_glaciate ice cold focus thunder cannon dex_avalanche rock",[{"maxHp":50,"armor":1,"might":0.18,"area":0.1,"speed":-4},{"maxHp":30,"armor":1,"might":0.1},{"maxHp":45,"might":0.24,"area":0.1}]],
    379: ["registeel","clearBody",[15],"dex_metalBurst cannon gyro focus mach stones dex_heavySlam quake",[{"maxHp":55,"armor":3,"might":0.15,"speed":-5},{"maxHp":35,"armor":1,"might":0.1},{"maxHp":50,"armor":1,"might":0.22,"regen":0.4}]],
    151: ["mew","synchronize",[13],"dex_ancientPower psyshock future swift dex_metronome bolt trail orbit",[{"maxHp":30,"might":0.15,"growth":0.1,"cooldown":-0.05,"speed":4},{"maxHp":25,"might":0.12,"growth":0.05},{"maxHp":35,"might":0.22,"cooldown":-0.05}],{"trail":1,"orbit":2}],
    251: ["celebi","naturalCure",[13,0],"dex_magicalLeaf basic blade psyshock future solar leech drum",[{"maxHp":35,"might":0.15,"regen":0.4,"duration":0.1},{"maxHp":25,"might":0.12,"regen":0.3},{"maxHp":35,"might":0.22,"area":0.1}],{"basic":0}],
    385: ["jirachi","sereneGrace",[15,13],"dex_wish cannon psyshock future swift dex_meteorMash gyro voice",[{"maxHp":35,"might":0.15,"greed":0.15,"magnet":10},{"maxHp":25,"might":0.12,"armor":1},{"maxHp":35,"might":0.22,"area":0.1}]],
    150: ["mewtwo","pressure",[13],"dex_telekinesis psyshock future psybeam bolt focus ice trail",[{"maxHp":30,"might":0.3,"area":0.1,"cooldown":-0.04},{"maxHp":25,"might":0.15,"area":0.05},{"maxHp":35,"might":0.25,"cooldown":-0.06}],{"trail":1}],
    249: ["lugia","multiscale",[13,5],"dex_whirlwind gust roost psyshock future orbit basic tail",[{"maxHp":55,"might":0.15,"armor":1,"area":0.1},{"maxHp":30,"might":0.12,"armor":1},{"maxHp":45,"might":0.22,"area":0.1}],{"orbit":2,"basic":2}],
    250: ["hoOh","regenerator",[1,5],"dex_sacredFire basic orbit trail gust roost solar dex_braveBird",[{"maxHp":45,"might":0.22,"regen":0.3},{"maxHp":30,"might":0.12,"regen":0.2},{"maxHp":40,"might":0.22,"area":0.1}],{"basic":1,"orbit":1,"trail":1}],
    382: ["kyogre","drizzle",[2],"dex_originPulse basic orbit brine thunder cold shuriken shell",[{"maxHp":50,"might":0.22,"area":0.1,"armor":1,"speed":-2},{"maxHp":25,"might":0.12,"area":0.05},{"maxHp":40,"might":0.25,"area":0.1,"armor":1}],{"basic":2,"orbit":2}],
    383: ["groudon","drought",[12],"dex_scorchingSands quake rock stones basic orbit solar focus",[{"maxHp":55,"might":0.22,"armor":1,"speed":-3},{"maxHp":30,"might":0.12,"armor":1},{"maxHp":40,"might":0.25,"area":0.1}],{"basic":1,"orbit":1}],
    384: ["rayquaza","airLock",[3,5],"dex_dragonAscent dragon tail dex_twister gust crunch quake thunder",[{"maxHp":35,"might":0.25,"speed":6,"projectileSpeed":0.1},{"maxHp":25,"might":0.15,"speed":3},{"maxHp":40,"might":0.25,"cooldown":-0.05}]],
    483: ["dialga","pressure",[15,3],"dex_roarOfTime cannon dragon tail gyro future quake stones",[{"maxHp":50,"armor":2,"might":0.18,"duration":0.1,"speed":-3},{"maxHp":30,"armor":1,"might":0.12},{"maxHp":45,"might":0.22,"cooldown":-0.05}]],
    380: ["latias","levitate",[3,13],"dex_mistBall dragon psyshock future tail roost voice swift",[{"maxHp":40,"might":0.15,"speed":8,"regen":0.3,"cooldown":-0.04},{"maxHp":25,"might":0.12,"regen":0.2},{"maxHp":35,"might":0.22,"cooldown":-0.05}]],
    381: ["latios","levitate",[3,13],"dex_lusterPurge dragon psyshock tail future roost bolt ice",[{"maxHp":30,"might":0.22,"speed":10,"cooldown":-0.04},{"maxHp":25,"might":0.12,"speed":3},{"maxHp":35,"might":0.25,"projectileSpeed":0.1}]],
    386: ["deoxys","pressure",[13],"dex_psychoBoost psyshock future psybeam mach bolt swift turn",[{"maxHp":30,"might":0.22,"speed":6,"cooldown":-0.04},{"maxHp":25,"might":0.12,"speed":3},{"maxHp":35,"might":0.24,"cooldown":-0.05}]],
    493: ["arceus","multitype",[10],"dex_judgment swift dex_gigaImpact quake future cannon bolt roost",[{"maxHp":50,"might":0.25,"armor":1,"speed":4},{"maxHp":30,"might":0.15,"armor":1},{"maxHp":45,"might":0.25,"area":0.1,"cooldown":-0.05}]],
    484: ["palkia","pressure",[2,3],"dex_spacialRend basic orbit brine dragon tail future shuriken",[{"maxHp":45,"might":0.22,"area":0.12,"speed":-1},{"maxHp":30,"might":0.12,"area":0.05},{"maxHp":40,"might":0.24,"area":0.1,"cooldown":-0.04}],{"basic":2,"orbit":2}],
    480: ["uxie","levitate",[13],"dex_mysticalPower psyshock future psybeam swift bolt ice voice",[{"maxHp":35,"might":0.16,"cooldown":-0.05,"growth":0.1},{"maxHp":25,"might":0.12,"growth":0.05},{"maxHp":35,"might":0.22,"cooldown":-0.05}]],
    481: ["mesprit","levitate",[13],"dex_mysticalPower psyshock future psybeam voice swift trail roost",[{"maxHp":40,"might":0.16,"regen":0.4,"speed":3},{"maxHp":25,"might":0.12,"regen":0.3},{"maxHp":40,"might":0.22,"area":0.1}],{"trail":1}],
    482: ["azelf","levitate",[13],"dex_mysticalPower psyshock future psybeam turn sucker trail bolt",[{"maxHp":30,"might":0.24,"speed":6},{"maxHp":25,"might":0.14,"speed":3},{"maxHp":35,"might":0.26,"cooldown":-0.05}],{"trail":1}],
    638: ["cobalion","justified",[15,11],"dex_retaliate cannon gyro mach focus stones dex_heavySlam swift",[{"maxHp":55,"armor":2,"might":0.16,"speed":-1},{"maxHp":35,"armor":1,"might":0.1},{"maxHp":45,"might":0.22,"regen":0.3}]],
    639: ["terrakion","justified",[17,11],"dex_retaliate rock stones quake mach focus dex_rockBlast crunch",[{"maxHp":45,"might":0.26,"armor":1,"speed":-2},{"maxHp":30,"might":0.14,"armor":1},{"maxHp":40,"might":0.26,"area":0.1}]],
    640: ["virizion","justified",[0,11],"dex_retaliate basic blade mach quick solar leech turn",[{"maxHp":35,"might":0.18,"speed":9,"cooldown":-0.05},{"maxHp":25,"might":0.12,"speed":3},{"maxHp":35,"might":0.24,"cooldown":-0.05}],{"basic":0}],
    647: ["keldeo","justified",[2,11],"dex_secretSword basic orbit brine mach focus swift shell",[{"maxHp":35,"might":0.22,"speed":7,"cooldown":-0.03},{"maxHp":25,"might":0.14,"speed":3},{"maxHp":40,"might":0.26,"area":0.1}],{"basic":2,"orbit":2}],
    720: ["hoopa","magician",[13,7],"dex_hyperspaceFury psyshock future psybeam sucker crunch hex dex_snarl",[{"maxHp":30,"might":0.2,"area":0.1,"cooldown":-0.04},{"maxHp":30,"might":0.12,"area":0.05},{"maxHp":45,"might":0.28,"cooldown":-0.05}]],
    891: ["kubfu","innerFocus",[11],"dex_wickedBlow mach focus dex_dynamicPunch sucker turn shuriken crunch",[{"maxHp":30,"might":0.2,"speed":6,"specialRecharge":0.1},{"maxHp":25,"might":0.12,"speed":2},{"maxHp":35,"might":0.22,"cooldown":-0.04}]],
    641: ["tornadus","prankster",[5],"dex_bleakwindStorm gust dex_aerialAce dex_twister turn crunch ice roost",[{"maxHp":30,"might":0.18,"speed":10,"cooldown":-0.05},{"maxHp":25,"might":0.12,"speed":3},{"maxHp":35,"might":0.24,"cooldown":-0.05}]],
    642: ["thundurus","prankster",[8,5],"dex_nastyPlot thunder bolt electro discharge thunderWave crunch gust",[{"maxHp":30,"might":0.22,"area":0.08,"cooldown":-0.03},{"maxHp":25,"might":0.12,"area":0.05},{"maxHp":35,"might":0.24,"cooldown":-0.05}]],
    645: ["landorus","sandForce",[12,5],"dex_sandsearStorm quake rock stones rockSlide gust focus crunch",[{"maxHp":45,"might":0.22,"armor":1},{"maxHp":30,"might":0.12,"armor":1},{"maxHp":40,"might":0.26,"area":0.1}]],
    905: ["enamorus","contrary",[18,5],"dex_springtideStorm dex_moonblast voice dex_dazzlingGleam psyshock gust swift dex_playRough",[{"maxHp":35,"might":0.18,"regen":0.3,"speed":4},{"maxHp":25,"might":0.12,"regen":0.2},{"maxHp":40,"might":0.22,"area":0.1}]],
  };
  const last = {
    382: ['Kyogre Primal', 20382], 383: ['Groudon Primal', 20383, [12, 1]],
    384: ['Mega Rayquaza', 20384], 483: ['Dialga Primal', 20483],
    484: ['Palkia Origem', 20484], 720: ['Hoopa Livre', 20720, [13, 14]],
    645: ['Landorus Therian', 20645], 905: ['Enamorus Therian', 20905],
  };
  function revise(row) {
    const id = row.numbers[0];
    if (!data[id] || (row.tier !== -1 && id !== 891)) return;
    const [key, skill, base, deck, stats, color] = data[id];
    const numbers = row.numbers.slice(), titles = row.titles.slice(), types = [base, base, base];
    const [start, first, second] = stats;
    const bonus = [start, first, second];
    if (last[id]) {
      titles[2] = last[id][0];
      types[2] = last[id][2] || base;
    }
    if (id === 891) {
      const water = row.stats[0][1].includes(2);
      numbers[1] = 891;
      titles[1] = 'Kubfu';
      titles[2] = water ? 'Urshifu Fluxo Contínuo' : 'Urshifu Golpe Decisivo';
      types[2] = [11, water ? 2 : 14];
      const extra = water ? { maxHp: 15, speed: 4, cooldown: -0.06 } : { maxHp: 15, might: 0.15 };
      bonus[2] = { ...second };
      for (const [k, delta] of Object.entries(extra)) bonus[2][k] = (second[k] || 0) + delta;
    }
    const moves = deck.split(' ');
    const untrained = id === 891 ? { numbers: [891,891,891], titles: ['Kubfu','Kubfu','Kubfu'],
      stats: [[base,base,base], [start,first,second]] } : null;
    return { ...row, key, numbers, titles, untrained, abilities: [skill], stats: [types, bonus], levels: [1, 12, 28], color,
      family: { sets: [moves], signature: moves[0], health: start.maxHp || 0,
        speed: start.speed || 0, power: Math.round(100 * (start.might || 0)) } };
  }

  Object.assign(abilityBook, {
    drizzle: perk('Drizzle', 'drop', 2, 'Chuva', 'Chame chuva ao entrar em cada bioma.',
      { family: true, summon: 'rain' }),
    airLock: perk('Air Lock', 'wing', 0, 'Clima', 'Neutralize multiplicadores, dano do clima e perigos ambientais.',
      { chip: true }),
    multitype: perk('Multitype', 'gem', 6, '+20%', 'Assuma o tipo do bioma e ganhe 20% de dano com golpes desse tipo.'),
    justified: perk('Justified', 'star', 1, 'ATQ',
      'Ao sofrer dano, ganhe 8% de ataque por 5 s. Acumula até 3 vezes.', { stacked: true, might: 0.08 }),
    prankster: perk('Prankster', 'crescent', 3, '−8%',
      'Reduza a recarga em 8 p.p. e cause +15% de dano com golpes de status.', { cooldown: -0.08 }),
    sandForce: perk('Sand Force', 'ring', 6, 'Areia',
      'Chame areia ao entrar em cada bioma. Nela, ganhe 30% de dano de Terra, Pedra e Aço. Imune ao dano do clima.',
      { family: true, chip: true, summon: 'sand' }),
  });
  const notes = {
    articuno: 'Uma aura desacelera os inimigos próximos em 30%.',
    jirachi: '+10 p.p. de chance de cartas raras e dobro de chance de cartas shiny.',
    uxie: '+8% de XP.', mesprit: 'Recupere 4% dos PV a cada 10 s.',
    azelf: '+25% de ataque com menos da metade dos PV.',
    tornadus: 'Imune ao dano do clima. Na neve, ganhe 10 de velocidade e −5 p.p. de recarga.',
    thundurus: 'Chame chuva ao entrar em cada bioma. Na chuva, ganhe 12% de ataque e 8% de área.',
    enamorus: 'Ao encostar, há 30% de chance de adormecer o inimigo por 2 s.',
  };
  // O efeito secundário acompanha a espécie. Outras famílias que usam a
  // mesma habilidade, como Levitate, conservam a sua própria ficha.
  function note(i = starter) {
    const extra = notes[partners.refKey(i)];
    return extra ? ' ' + extra : '';
  }
  const stances = [
    { name: 'Normal', sprite: 386, power: 1, guard: 1, speed: 1 },
    { name: 'Ataque', sprite: 20386, power: 1.35, guard: 1.25, speed: 1 },
    { name: 'Defesa', sprite: 30386, power: 0.75, guard: 0.6, speed: 0.9 },
    { name: 'Velocidade', sprite: 40386, power: 0.9, guard: 1.05, speed: 1.35 },
  ];
  function changeLook(id) {
    p.legendSprite = id;
    if (id && typeof library !== 'undefined' && library[id]) preload(id);
  }
  function deoxys(i = starter) {
    return partners.refKey(i) === 'deoxys' &&
      (i !== starter || mode === 'guide' || mode === 'menu' || battleForms.element() < 0);
  }
  function cycle() {
    p.deoxys = (p.deoxys + 1) % stances.length;
    const shape = stances[p.deoxys];
    changeLook(shape.sprite);
    p.ult = p.ultDuration = 2;
    journalMission('special');
    say('Deoxys · ' + shape.name, 1.2);
    burst(p.x, p.y - p.r, [6, 1, 2, 3][p.deoxys], 36, 18);
    sfx('specialCharge');
  }
  function hint() {
    const next = stances[((p?.deoxys || 0) + 1) % stances.length].name;
    return 'Forme Change · Próxima forma · ' + next + '. Alterne entre Normal, Ataque, Defesa e Velocidade a cada 2 s.';
  }

  function stage() {
    const id = partners.dex();
    if (!data[id] || !partners.refKey()) return;
    p.legendKey = data[id][0];
    if (id === 386) p.deoxys ??= 0;
    if (id === 493) adaptType();
    if (id === 480 && !p.form) p.growth = (p.growth || 0) + 0.08;
    if (p.form === 2) {
      if (last[id]) changeLook(last[id][1]);
      if (id === 891 && p.types.includes(2)) changeLook(20892);
    }
  }
  function territory() {
    return homeTypes[biome?.id]?.[0] ?? 10;
  }
  function adaptType() {
    const tag = territory();
    if (p.types[0] !== tag) p.types = [tag];
  }
  function stat(key) {
    switch (p.legendKey) {
      case 'azelf': return key === 'might' && p.hp < p.max * 0.5 ? 0.25 : 0;
      case 'tornadus':
        if (sky?.id === 'snow') return key === 'speed' ? 10 : key === 'cooldown' ? -0.05 : 0;
        break;
      case 'thundurus':
        if (sky?.id === 'rain') return key === 'might' ? 0.12 : key === 'area' ? 0.08 : 0;
        break;
    }
    return 0;
  }
  function hurt() {
    if (p.passive === 'justified') {
      p.justiceBuff = 5;
      p.perkStacks = Math.min(3, (p.perkStacks || 0) + 1);
    }
  }
  const rain = { summon: 'rain' };
  function tick(dt) {
    if (p.justiceBuff > 0 && (p.justiceBuff -= dt) <= 1e-8) p.perkStacks = p.justiceBuff = 0;
    switch (p.legendKey) {
      case 'arceus': adaptType(); break;
      case 'mesprit':
        p.lakeHeal = (p.lakeHeal ?? 10) - dt;
        if (p.lakeHeal <= 1e-8) {
          p.lakeHeal += 10;
          heal(p.max * 0.04);
        }
        break;
      case 'thundurus': familyAbilities.tick(rain); break;
      case 'enamorus':
      case 'articuno': {
        const ice = p.legendKey === 'articuno';
        p.auraLeft = (p.auraLeft || 0) - dt;
        if (p.auraLeft > 1e-8) break;
        p.auraLeft += ice ? 1 : 0.5;
        for (const e of en) {
          if (e.hp <= 0 || dist(e, p) > (ice ? 56 * unitScale : e.r + p.r + 4 * unitScale) || mazeBlocks(e)) continue;
          if (ice) slowFoe(e, 1.2, 0.3);
          else if (runRandom() < 0.3) e.sleepUntil = Math.max(e.sleepUntil || 0, clock + (e.big ? 0.7 : 2));
        }
        break;
      }
    }
  }
  function restore(fighter) {
    if (!p.legendKey) return;
    for (const key of ['justiceBuff', 'perkStacks', 'lakeHeal', 'auraLeft', 'legendSprite', 'deoxys']) {
      if (fighter[key] !== undefined) p[key] = fighter[key];
    }
  }
  function requires(id, a) {
    if (id !== 645 && id !== 905) return [];
    const all = id === 645 ? [641, 642] : [641, 642, 645];
    return all.filter(k => !a?.shiny?.[k] && !a?.seen?.[k]);
  }
  function canRoam(id, a) {
    return !!a?.roamers?.[id] || !!a?.seen?.[id] || !requires(id, a).length;
  }
  function goal(id, a) {
    const missing = !a.roamers?.[id] && requires(id, a);
    if (missing?.length) return 'Antes · ' + missing.map(k => roamers.species[k][0]).join(', ');
    if (id === 720) return 'Vença os Anéis de Hoopa';
    if (id === 647) return 'Vença os três duelos';
    if (id >= 638 && id <= 640) return 'Vença o duelo';
    if (id === 493) {
      const missing = camp.missingForArceus(a);
      return missing.length ? 'Lendas · ' + (22 - missing.length) + '/22' : 'Vença no modo sem fim';
    }
    if (id === 891) return 'Vença as três provas';
    if (roamers.has(id)) return 'Errante · ' + Math.ceil(100 * (a.roamers[id]?.left ?? 1)) + '% PV';
    const source = id === 150 ? 'Final' : [151,251,385].includes(id) ? 'Mítico' :
      [144,145,146,243,244,245,377,378,379].includes(id) ? 'Trio' : 'Fenda';
    return source + ' · ' + (a.seen?.[id] || 0) + '/' + camp.needed(id);
  }
  return { revise, stage, tick, hurt, note, stat, stances, cycle, deoxys, hint, territory, restore, canRoam, goal };
})();
