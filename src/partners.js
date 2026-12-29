// Índices no replay são permanentes. Acrescente rotas no fim, sem renumerar as anteriores.
const partners = (() => {
  const offset = ids.length, rows = [], bases = [];
  // A primeira versão destas linhas ainda é usada pelas fitas antigas.
  const updated = [];
  const row = (i) => (!playback || playback.run?.speciesRevision ? updated[i - offset] : null) ?? rows[i - offset];
  const valid = (i) => Number.isInteger(i) && i >= 0 && i < offset + rows.length;
  const isLegend = (i = starter) => row(i)?.tier === -1 || row(i)?.key === 'kubfu';
  const family = (i = starter) => row(i)?.family ?? families[i];
  // A terceira forma de Kubfu e de Meltan depende da conquista no início da partida.
  // O índice da rota se mantém mesmo durante um despertar sem mudança de espécie.
  function profile(i) {
    const r = row(i);
    if (r?.untrained && i === starter && p?.baseOnly && r.key === p.legendKey) return r.untrained;
    if (i === starter && p?.baseOnly && r?.key === 'meltan' && p.pathLegend === 'meltan') return dormantMeltan;
    if (i === starter && r?.key === 'zygarde' && p?.pathLegend === 'zygarde')
      return cubeStages[p.cubePath?.maxForm] || r;
    return r;
  }
  const dormantMeltan = { numbers: [808,808,808], titles: ['Meltan','Meltan','Meltan'] };
  const cubeStages = [
    { numbers: [2718,2718,2718], titles: Array(3).fill('Zygarde 10%') },
    { numbers: [2718,718,718], titles: ['Zygarde 10%','Zygarde 50%','Zygarde 50%'] },
  ];
  const dex = (i = starter, form = 0) => profile(i)?.numbers[form] ?? ids[i] + form;
  const title = (i = starter, form = 0) => profile(i)?.titles[form] ?? [names, second, third][form][i];
  const stats = (i = starter) => profile(i)?.stats ?? row(i)?.stats ?? partnerStats[ids[i]];
  const awake = (i, f) => f > 0 && dex(i, f) === dex(i, f - 1);
  const stage = (i, f) => title(i, f) + (awake(i, f) ? (f === 1 ? ' II' : ' III') : '');
  const refKey = (i = starter) => row(i)?.key;
  const maxForm = (i = starter) => (row(i)?.levels?.length ?? 3) - 1;
  const level = (i, f) => row(i)?.levels ? row(i).levels[f]
    : f === 1 && dex(i) !== dex(i, 1) && awake(i, 2) ? 20 : formLevels[f];
  const finalForm = () => p.form >= maxForm();
  const branchSpecial = (i = starter, stage = p?.form || 0) =>
    stage >= row(i)?.branchAt ? row(i).special || '' : '';
  const requirement = (i, f) => refKey(i) === 'gimmighoul' && f ? '999 moedas' :
    'Nv. ' + level(i, f) + (refKey(i) === 'stantler' && f ? ' ou 45 KOs com Psyshield Bash' : '');
  const element = (key, i = starter) => {
    const colors = row(i)?.color;
    if (key === 'item') return colors?.basic ?? colors?.orbit ?? colors?.ball ?? colors?.trail ?? i % 3;
    return colors?.[key] ?? i % 3;
  };
  const perks = (i) => row(i).abilities;
  const name = (id) => {
    for (const r of rows) {
      const f = r.numbers.indexOf(+id);
      if (f >= 0) return r.titles[f];
    }
    return '';
  };
  const otherMoves = () => {
    const own = new Set(family().sets.flat());
    return extraKeys().filter((key) => !own.has(key));
  };

  // Os dados de atributos seguem os arquétipos dos iniciais. O ID de cada forma
  // vem do atlas, inclusive quando as evoluções estão em gerações diferentes.
  function line(tier, numbers, label, types, model, passives, moves) {
    const i = offset + rows.length;
    if (!bases.some((k) => dex(k) === numbers[0])) bases.push(i);
    const fill = (list) => [0, 1, 2].map((f) => list[Math.min(list.length - 1, f)]);
    const stages = tier < 0 ? [bossProfiles[numbers[0]]?.[6] ?? roamers.species[numbers[0]][1]] :
      types.split(' ').map((part) => part.split('/').map(Number));
    const bonuses = partnerStats[model][1];
    const { maxHp = 0, speed = 0, might = 0 } = bonuses[0];
    const deck = moves.split(' ');
    const sets = [deck.slice(0, 6), deck.slice(6, 8), deck.slice(8)];
    rows.push({
      tier, numbers: fill(numbers), titles: fill(label.split(' ')), abilities: passives.split(' '),
      stats: [fill(stages), bonuses], family: { sets, health: maxHp, speed, power: Math.round(100 * might) },
    });
  }

  line(0, [172, 25, 26], 'Pichu Pikachu Raichu', '8', 252, 'speedBoost technician keenEye',
    'bolt dex_nuzzle quick thunderWave dex_spark swift dex_ironTail discharge thunder dex_voltSwitch');
  line(1, [92, 93, 94], 'Gastly Haunter Gengar', '7/4', 155, 'cursedBody magician synchronize',
    'shadowBall hex dex_ominousWind sludge dex_curse wisp dex_dreamEater sucker dex_shadowPunch venom');
  line(0, [66, 67, 68], 'Machop Machoke Machamp', '11', 158, 'ironFist vitalSpirit steadfast',
    'mach drainPunch lowKick dex_crossChop dex_rockThrow focus dex_furyAttack dex_dynamicPunch quake dex_hammerArm');
  line(0, [41, 42, 169], 'Zubat Golbat Crobat', '4/5', 252, 'speedBoost strongJaw keenEye',
    'gust dex_bite dex_poisonFang dex_leechLife dex_wingAttack swift dex_airCutter venom dex_crossPoison dex_braveBird');

  // A eclosão libera Eevee uma vez. A rota escolhida antes da partida fica gravada no replay.
  function eevee(id, evolution, type, model, passives, moves) {
    line(0, [133, id], 'Eevee ' + evolution, '10 ' + type, model, passives,
      'swift quick dex_bite dex_bodySlam dex_lastResort dex_sing ' + moves);
  }
  eevee(134, 'Vaporeon', 2, 7, 'torrent current rain', 'waterPulse dex_aquaRing iceBeam dex_dive');
  eevee(135, 'Jolteon', 8, 252, 'speedBoost keenEye technician', 'bolt dex_voltSwitch thunder pins');
  eevee(136, 'Flareon', 1, 4, 'flashFire blaze flameBody', 'fireFang dex_flameBurst heatWave dex_flareBlitz');
  eevee(196, 'Espeon', 13, 155, 'synchronize competitive magician', 'psybeam psyshock future morningSun');
  eevee(197, 'Umbreon', 14, 158, 'synchronize intimidate thickFat', 'dex_snarl sucker dex_foulPlay dex_moonlight');
  eevee(470, 'Leafeon', 0, 1, 'leafGuard chlorophyll sharpness', 'blade dex_magicalLeaf solar swordsDance');
  eevee(471, 'Glaceon', 9, 7, 'thickFat shell bulletproof', 'icyWind iceBeam dex_icicleSpear dex_frostBreath');
  eevee(700, 'Sylveon', 18, 152, 'cuteCharm liquidVoice naturalCure', 'dex_fairyWind dex_dazzlingGleam dex_hyperVoice dex_moonblast');
  line(1, [63, 64, 65], 'Abra Kadabra Alakazam', '13', 155, 'synchronize magician competitive',
    'psybeam dex_telekinesis dex_magicCoat shadowBall dex_dreamEater dex_zenHeadbutt psyshock future dex_psychoCut auraSphere');
  line(10, [351], 'Castform', '10', 1, 'protean rain solar',
    'dex_forecast dex_weatherBall sunnyDay rainDance snow icyWind heatWave waterPulse thunder dex_hail');
  line(1, [447, 448], 'Riolu Lucario', '11 11/15', 4, 'steadfast ironFist vitalSpirit',
    'auraSphere mach quick dex_forcePalm drainPunch dex_metalClaw ironHead dragonPulse dex_meteorMash dex_boneRush');
  line(10, [479], 'Rotom', '8/7', 155, 'cursedBody magician unburden',
    'dex_rotomDischarge shadowBall dex_eerieImpulse dex_chargeBeam hex wisp dex_voltSwitch thunder dex_overheat dex_electroweb');
  line(2, [147, 148, 149], 'Dratini Dragonair Dragonite', '3 3 3/5', 158, 'strongJaw rain thickFat',
    'dragonPulse dex_twister thunderWave tail dex_dualChop swift dragonDarts auraSphere dex_dualWingbeat fly');
  line(2, [246, 247, 248], 'Larvitar Pupitar Tyranitar', '17/12 17/12 17/14', 7, 'intimidate strongJaw heavyMetal',
    'rock dex_bite rockSlide dex_dig dex_sandTomb dex_rockThrow crunch sandstorm quake dex_headSmash');
  line(1, [280, 281, 282], 'Ralts Kirlia Gardevoir', '13/18', 1, 'synchronize cuteCharm naturalCure',
    'psybeam dex_fairyWind dex_telekinesis dex_sing dex_dazzlingGleam shadowBall psyshock dex_magicCoat future dex_moonblast');
  line(8, [137, 233, 474], 'Porygon Porygon2 Porygon-Z', '10', 155, 'technician competitive protean',
    'psybeam swift dex_chargeBeam dex_electroweb dex_magicCoat dex_zapCannon iceBeam thunder dex_nastyPlot hyperBeam');
  line(5, [138, 139], 'Omanyte Omastar', '17/2', 7, 'shell rain current',
    'waterPulse bubbleBeam rock dex_rockBlast dex_rollout dex_ancientPower brine dex_spikeCannon iceBeam dex_dive');
  line(5, [140, 141], 'Kabuto Kabutops', '17/2', 158, 'sharpness rain strongJaw',
    'dex_rockThrow leech dex_metalClaw rockSlide dex_ancientPower waterPulse dex_xScissor dex_nightSlash dex_waterfall swordsDance');
  line(3, [142], 'Aerodactyl', '17/5', 252, 'strongJaw intimidate reckless',
    'dex_ancientPower dex_bite gust dex_rockThrow dex_wingAttack fireFang fly thunderFang rockSlide dex_headSmash');

  function legend(id, label, model, ability, moves) {
    line(-1, [id], label, '', model, ability, moves);
  }
  legend(144, 'Articuno', 7, 'thickFat',
    'iceBeam gust icyWind dex_powderSnow dex_auroraVeil roost auroraBeam dex_hail dex_glaciate fly');
  legend(145, 'Zapdos', 252, 'speedBoost',
    'bolt gust dex_chargeBeam thunderWave dex_wingAttack roost discharge fly thunder dex_thunderclap');
  legend(146, 'Moltres', 4, 'flameBody',
    'heatWave gust wisp dex_flameBurst dex_wingAttack roost lavaPlume fly dex_sacredFire dex_overheat');
  legend(243, 'Raikou', 252, 'strongJaw',
    'thunderFang bolt quick dex_bite thunderWave dex_spark discharge dex_voltSwitch thunder dex_wildCharge');
  legend(244, 'Entei', 158, 'flashFire',
    'fireFang dex_bite quick dex_flameBurst rockSlide wisp lavaPlume heatWave dex_sacredFire eruption');
  legend(245, 'Suicune', 7, 'rain',
    'waterPulse rainDance gust icyWind auroraBeam quick dex_dive iceBeam dex_waterfall brine');
  legend(377, 'Regirock', 7, 'bulletproof',
    'rockSlide rock dex_rockBlast dex_ancientPower dex_rollout dex_ironDefense quake dex_hammerArm dex_rockWrecker hyperBeam');
  legend(378, 'Regice', 7, 'thickFat',
    'iceBeam icyWind dex_ancientPower dex_icePunch dex_hail dex_icicleSpear auroraBeam dex_avalanche dex_glaciate hyperBeam');
  legend(379, 'Registeel', 7, 'heavyMetal',
    'ironHead dex_metalClaw dex_ancientPower dex_ironDefense dex_mirrorShot dex_bodyPress dex_meteorMash dex_heavySlam dex_zapCannon hyperBeam');
  legend(151, 'Mew', 152, 'synchronize',
    'psybeam dex_metronome swift dex_transform dex_magicCoat auraSphere psyshock dex_playRough future dex_mysticalPower');
  legend(251, 'Celebi', 1, 'naturalCure',
    'dex_magicalLeaf psybeam leech energyBall dex_ancientPower dex_wish future sunnyDay solar petals');
  legend(385, 'Jirachi', 1, 'technician',
    'psybeam dex_wish swift dex_metalClaw dex_ancientPower dex_magicCoat ironHead dex_zenHeadbutt dex_meteorMash future');
  legend(150, 'Mewtwo', 4, 'competitive',
    'psystrike shadowBall auraSphere psybeam dex_psychoCut dex_telekinesis dex_nastyPlot psyshock future dex_psychoBoost');
  legend(493, 'Arceus', 152, 'protean',
    'dex_judgment swift dex_ancientPower dex_wish quake dex_zenHeadbutt hyperBeam dex_magicCoat dex_gigaImpact dex_teraStarstorm');
  line(4, [891, 892], 'Kubfu Urshifu', '11 11/14', 158, 'ironFist steadfast vitalSpirit',
    'mach focus lowKick dex_forcePalm dex_rockThrow dex_powerUpPunch dex_wickedBlow sucker dex_dynamicPunch lariat');
  line(4, [891, 892], 'Kubfu Urshifu', '11 11/2', 158, 'ironFist steadfast vitalSpirit',
    'mach focus lowKick dex_forcePalm dex_rockThrow dex_powerUpPunch dex_jetPunch waterPulse dex_tripleKick dex_waterfall');

  legend(480, 'Uxie', 7, 'synchronize',
    'psybeam dex_telekinesis dex_magicCoat swift dex_dreamEater dex_ancientPower psyshock future dex_mysticalPower dex_zenHeadbutt');
  legend(481, 'Mesprit', 152, 'naturalCure',
    'psybeam swift dex_wish icyWind dex_dazzlingGleam thunderWave future psyshock dex_mysticalPower dex_moonblast');
  legend(482, 'Azelf', 4, 'competitive',
    'psybeam quick dex_nastyPlot dex_flameBurst shadowBall dex_zenHeadbutt psyshock future dex_mysticalPower hyperBeam');
  legend(641, 'Tornadus', 252, 'speedBoost',
    'gust dex_twister dex_wingAttack dex_airCutter rainDance icyWind fly dex_dualWingbeat dex_braveBird dex_weatherBall');
  legend(642, 'Thundurus', 252, 'rain',
    'bolt thunderWave dex_spark gust rainDance dex_chargeBeam discharge dex_voltSwitch thunder dex_electroweb');
  legend(645, 'Landorus', 158, 'intimidate',
    'rock dex_sandTomb dex_dig dex_rockThrow sandstorm dex_hammerArm rockSlide fly quake dex_headSmash');
  legend(905, 'Enamorus', 152, 'contrary',
    'dex_fairyWind gust dex_wish dex_playRough dex_airCutter dex_dazzlingGleam fly dex_moonblast dex_hyperVoice dex_mysticalPower');
  legend(720, 'Hoopa', 155, 'magician',
    'shadowBall psybeam dex_telekinesis dex_magicCoat hex dex_nastyPlot psyshock dex_shadowPunch future dex_ominousWind');
  legend(638, 'Cobalion', 7, 'steadfast',
    'dex_sacredSword dex_metalClaw quick dex_ironDefense dex_forcePalm swordsDance ironHead dex_bodyPress dex_meteorMash auraSphere');
  legend(639, 'Terrakion', 158, 'reckless',
    'dex_sacredSword rockSlide dex_rockThrow dex_rockBlast lowKick dex_rollout dex_hammerArm quake dex_headSmash dex_rockWrecker');
  legend(640, 'Virizion', 1, 'sharpness',
    'dex_sacredSword blade quick dex_magicalLeaf leech swordsDance energyBall drainPunch petals solar');
  legend(647, 'Keldeo', 7, 'steadfast',
    'dex_secretSword waterPulse bubbleBeam swift icyWind dex_jetPunch auraSphere dex_waterfall dex_sacredSword brine');
  legend(249, 'Lugia', 7, 'thickFat',
    'dex_whirlwind gust psybeam roost waterPulse dex_ancientPower psyshock fly future dex_airCutter');
  legend(250, 'Ho-Oh', 4, 'flameBody',
    'dex_sacredFire gust sunnyDay roost dex_ancientPower wisp heatWave fly dex_braveBird dex_overheat');
  legend(382, 'Kyogre', 7, 'rain',
    'dex_originPulse waterPulse rainDance thunderWave dex_dive icyWind thunder iceBeam dex_waterfall brine');
  legend(383, 'Groudon', 158, 'heavyMetal',
    'dex_scorchingSands sunnyDay dex_sandTomb rockSlide dex_ancientPower lavaPlume quake dex_hammerArm eruption solar');
  legend(384, 'Rayquaza', 252, 'speedBoost',
    'dex_dragonAscent dragonPulse gust quick dex_twister dex_ancientPower dex_dualWingbeat fly dragonDarts hyperBeam');
  legend(483, 'Dialga', 7, 'heavyMetal',
    'dex_roarOfTime dex_metalClaw dragonPulse dex_ancientPower dex_ironDefense dex_rockThrow ironHead auraSphere dex_meteorMash hyperBeam');
  legend(380, 'Latias', 152, 'naturalCure',
    'dex_mistBall psybeam dragonPulse dex_wish swift roost psyshock dex_magicCoat fly future');
  legend(381, 'Latios', 155, 'competitive',
    'dex_lusterPurge psybeam dragonPulse quick swift dex_telekinesis psyshock fly future auraSphere');
  legend(386, 'Deoxys', 252, 'protean',
    'dex_psychoBoost psybeam quick swift dex_telekinesis dex_nastyPlot psyshock dex_zenHeadbutt future hyperBeam');
  legend(484, 'Palkia', 7, 'sharpness',
    'dex_spacialRend dragonPulse waterPulse dex_ancientPower dex_dive icyWind auraSphere iceBeam dex_waterfall brine');

  function makeRow(spec) {
    const { key, tier, levels, signature, sets, abilities, color, branch, branchAt, special } = spec;
    const { maxHp = 0, speed = 0, might = 0 } = spec.bonus[0];
    const pad = (list) => [0, 1, 2].map((f) => list[f] ?? list.at(-1));
    const numbers = pad(spec.numbers);
    return {
      key, tier, numbers, levels, titles: pad(spec.titles), abilities, color, branch, branchAt, special,
      stats: [pad(spec.types), [0, 1, 2].map((f) => spec.bonus[f] ?? {})],
      family: { sets, signature, health: maxHp, speed, power: Math.round(100 * might) },
    };
  }
  updated.push(...rows.map(legendTraits.revise));
  for (const spec of revisedEggLines) {
    const at = rows.findIndex(r => spec.numbers.every((id, f) => r.numbers[f] === id));
    if (at < 0 || updated[at]) throw Error('Rota antiga inválida ' + spec.key);
    updated[at] = makeRow(spec);
  }
  for (const spec of partnerLines) {
    if (!bases.some((i) => dex(i) === spec.numbers[0])) bases.push(offset + rows.length);
    rows.push(makeRow(spec));
  }

  function eggIds(tier) {
    if (!Number.isInteger(tier) || tier < 0 || tier === 4) return [];
    return bases.filter((i) => row(i).tier === tier).map((i) => dex(i));
  }
  function egg(tier, rng, owned = {}) {
    const choices = eggIds(tier).filter((id) => !owned[id]);
    return choices.length ? choices[Math.floor(rng() * choices.length)] : 0;
  }
  function register(creatures, forms) {
    rows.forEach((r, k) => {
      if (r.tier === -1) { r.numbers.forEach((id, f) => { creatures[id] ??= r.titles[f]; }); return; }
      r.numbers.forEach((id, stage) => {
        if (!forms.has(id)) forms.set(id, { i: k + offset, stage });
        if (!r.key || !creatures[id]) creatures[id] = r.titles[stage];
      });
    });
  }
  function start() {
    if (p.id === 479 && (!playback || playback.run?.speciesRevision)) {
      p.rotom = true;
      p.appliance = 0;
    }
    if (isLegend()) {
      // Na Beta o modo Fácil continua com os multiplicadores básicos.
      const [rate, life, hit, speed] = [
        [1, 1, 1, 1], [1.2, 1.2, 1.05, 1.08], [1.25, 1.3, 1.15, 1.1], [1.3, 1.45, 1.25, 1.12]
      ][difficulty];
      const base = difficultySettings[difficulty];
      p.pressure = { ...base, rate: base.rate * rate, life: base.life * life,
        hit: base.hit * hit, speed: base.speed * speed };
      p.passive = perks(starter)[0];
      p.perkStarted = 0;
    }
  }
  function style(i) {
    return dex(i) === 891 ? (row(i).stats[0][2][1] === 2 ? 'water' : 'dark') : '';
  }
  function hasTower(i) {
    return typeof dojo !== 'undefined' && dojo.hasStyle(style(i));
  }
  function tower(i) {
    return style(i) === 'water' ? 'Água' : 'Trevas';
  }
  function unlocked(i) {
    if (!valid(i)) return false;
    if (i < offset || row(i).tier === -2) return true;
    const id = dex(i);
    if (isLegend(i) && legendPaths.has(refKey(i))) return legendPaths.allowed(refKey(i), camp.data);
    if (isLegend(i) && id !== 891) return camp.caught(id) || (id === 150 && camp.data.shadow);
    if (!camp.data.partners?.[id]) return false;
    // Ao terminar as provas já é possível jogar, mesmo antes da primeira torre.
    if (id !== 891) return true;
    return hasTower(i) || (style(i) === 'dark' && !variants(891).some(hasTower));
  }
  function allowed(i) {
    return unlocked(i) && !evolutionItems.missing(row(i)?.branch);
  }
  function selectable(i) {
    return unlocked(i) || (style(i) && variants(891).some(allowed));
  }
  const routesById = new Map();
  rows.forEach((r, n) => {
    const id = r.numbers[0];
    if (!routesById.has(id)) routesById.set(id, []);
    routesById.get(id).push(n + offset);
  });
  function variants(id) {
    return routesById.get(id) || [];
  }
  function mount() {
    observer?.disconnect();
    observer = null;
    practice = false;
    if (beforePractice != null) starter = beforePractice;
    beforePractice = null;
    camp.load();
    if (!allowed(starter)) starter = 1;
    const button = document.createElement('button');
    button.id = 'otherPartners';
    button.onclick = () => open(row(starter)?.tier === -1 ? -1 : 0);
    button.title = 'Ovos, dojo e lendários';
    button.textContent = 'Mais parceiros ▾';
    ui.querySelector('h1').replaceChildren(button);
  }
  function highlight(i) {
    const button = $('#otherPartners');
    if (!button) return;
    button.setAttribute('aria-pressed', i >= offset);
    button.textContent = i >= offset && (variants(dex(i)).length > 1 || row(i).tier === -2) && !style(i)
      ? title(i) + ' → ' + title(i, maxForm(i)) + ' ▾'
      : style(i) ? 'Kubfu' + (hasTower(i) ? ' · ' + tower(i) : '') + ' ▾' : 'Mais parceiros ▾';
  }

  // Desenhe apenas os retratos visíveis, inclusive após uma busca na grade.
  let observer, beforePractice, practice = false;
  const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’.-]/g, '').trim();

  function open(page = 0, trial = false) {
    if (playback) return;
    observer?.disconnect();
    practice = trial;
    mode = 'camp';
    const legends = page === -1, route = page > 0;
    const playable = (i) => practice || (route ? allowed(i) : variants(dex(i)).some(allowed));
    const view = (route ? variants(page).slice() : bases.filter((i) => (row(i).tier === -1) === legends))
      .sort((a, b) => Number(playable(b)) - Number(playable(a)) || Number(selectable(b)) - Number(selectable(a)));
    const search = new Map();
    const list = view.map((i) => {
      const id = dex(i), tier = row(i).tier, others = variants(id);
      const f = route || tier === -2 ? maxForm(i) : 0;
      const baseBear = id === 891 && route && !practice && allowed(i) && !hasTower(i);
      const iconId = baseBear ? id : row(i).numbers[f];
      const enabled = route ? allowed(i) : selectable(i);
      const offer = !practice && (route || others.length === 1) && unlocked(i) &&
        evolutionItems.missing(row(i).branch);
      let label = baseBear ? 'Kubfu' : row(i).titles[f];
      if (style(i) && route && !baseBear) label += ' · ' + tower(i);
      let detail;
      if (offer) detail = '<em>' + evolutionItems.name(offer) + ' ›</em>';
      else if (baseBear) detail = 'Sem estilo · Torre de Trevas';
      else if (route) detail = enabled || practice ? tags[row(i).stats[0][f].at(-1)] : 'Torre de ' + tower(i);
      else if (id === 2718 && enabled && !practice) detail = legendPaths.goal('zygarde', camp.data);
      else if (id === 808 && enabled && !practice) detail = 'Porcas · ' + Math.min(400, camp.data.legendGoals.nuts || 0) + '/400';
      else if (tier === -2) detail = title(i) + ' · Hisui';
      else if (legends) detail = enabled || practice ? abilityBook[perks(i)[0]].name :
        legendPaths.has(refKey(i)) ? legendPaths.goal(refKey(i), camp.data) : legendTraits.goal(id, camp.data);
      else if (enabled || practice) detail = others.length > 1 ? 'Escolher evolução' :
        title(i, 2) !== label ? '→ ' + title(i, 2) : abilityBook[perks(i)[0]].name;
      else detail = tier === 4 ? 'Provas do dojo' : camp.familyHint(tier, id);
      search.set(i, fold([id, ...others.flatMap(j => row(j).titles), camp.eggNames[tier] || '',
        ...others.flatMap(j => stats(j)[0].flat().map(t => tags[t]))].join(' ')));
      return '<button data-partner="' + i + '" aria-pressed="' + (route ? starter === i : dex(starter) === id) +
        '" onclick="partners.pick(' + i + ',' + route + ')"' + (enabled || practice || offer ? '' : ' disabled') +
        '><canvas width="108" height="98" data-portrait="' + iconId + '"></canvas><b>' + label +
        '</b><small>' + detail + '</small></button>';
    }).join('');
    const header = route ? name(page) + ' · Evolução' : practice ? 'Treino livre' : 'Parceiros';
    const nav = route ? '' : '<nav><button aria-pressed="' + !legends + '" onclick="partners.open(0,' + practice +
      ')">Ovos e dojo</button><button aria-pressed="' + legends + '" onclick="partners.open(-1,' + practice +
      ')">Lendários</button><button aria-pressed="' + practice + '" onclick="partners.open(' + page + ',' + !practice +
      ')">' + (practice ? 'Sair do treino' : 'Treinar') + '</button>' +
      '<input id="partnerSearch" type="search" autocomplete="off" aria-label="Buscar parceiro ou evolução" placeholder="Buscar Pokémon"></nav>';
    panel(
      '<div class="camp-top"><button onclick="' + (route ? 'partners.open(0,' + practice + ')' : 'menu()') + '">‹ Voltar</button><span>' +
        header + '</span><strong>' + view.filter(playable).length + '/' + view.length + '</strong></div>',
      nav + '<section class="camp-list"><div class="capture-grid">' + list + '</div><p hidden id="noPartner">Nenhum parceiro encontrado.</p></section>',
      'camp-panel partner-list',
    );
    const container = ui.querySelector('.camp-list');
    observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.dataset.buddy = target.dataset.portrait;
          const pose = motion(+target.dataset.buddy);
          if (pose) loadClip(pose.walk);
        } else delete target.dataset.buddy;
      }
    }, { root: container, rootMargin: '36px' });
    for (const c of container.querySelectorAll('canvas')) observer.observe(c);
    if (route) return;
    const buttons = [...container.querySelectorAll('[data-partner]')];
    $('#partnerSearch').oninput = (e) => {
      const q = fold(e.target.value);
      let count = 0;
      for (const b of buttons) {
        b.hidden = !search.get(+b.dataset.partner).includes(q);
        if (!b.hidden) count++;
      }
      $('#noPartner').hidden = !!count;
      container.scrollTop = 0;
    };
  }
  function pick(i, route = false) {
    if (!valid(i) || i < offset || mode !== 'camp') return;
    const id = dex(i);
    if (!route && variants(id).length > 1 && (practice || selectable(i))) return open(id, practice);
    if (!practice && !allowed(i)) {
      if (!unlocked(i)) return;
      observer?.disconnect();
      return evolutionItems.request(i, evolutionItems.missing(row(i).branch), route);
    }
    observer?.disconnect();
    sfx('select');
    if (practice) {
      beforePractice = starter;
      starter = i;
      openTraining();
      return;
    }
    starter = i;
    menu();
  }

  return {
    valid, dex, title, stats, family, perks, level, stage, awake, otherMoves, hasTower,
    refKey, maxForm, finalForm, branchSpecial, requirement, element, eggIds,
    branch: (i = starter) => row(i)?.branch,
    isLegend, name, egg, register, start, mount, highlight, allowed, open, pick,
  };
})();
