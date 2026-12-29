// Diário local. Somente estatísticas e identificadores conhecidos são persistidos.
// A simulação não lê os bônus visuais nem usa seu gerador de números aleatórios aqui.
const fieldJournal = (() => {
  const storageKey = 'pws.diario.v1',
    backupKey = storageKey + '.anterior';
  const creatureNames = {
    10: 'Caterpie',
    16: 'Pidgey',
    23: 'Ekans',
    25: 'Pikachu',
    26: 'Raichu',
    27: 'Sandshrew',
    34: 'Nidoking',
    35: 'Clefairy',
    37: 'Vulpix',
    41: 'Zubat',
    43: 'Oddish',
    45: 'Vileplume',
    46: 'Paras',
    50: 'Diglett',
    54: 'Psyduck',
    58: 'Growlithe',
    59: 'Arcanine',
    63: 'Abra',
    65: 'Alakazam',
    66: 'Machop',
    69: 'Bellsprout',
    72: 'Tentacool',
    74: 'Geodude',
    77: 'Ponyta',
    81: 'Magnemite',
    86: 'Seel',
    88: 'Grimer',
    90: 'Shellder',
    92: 'Gastly',
    94: 'Gengar',
    95: 'Onix',
    98: 'Krabby',
    100: 'Voltorb',
    102: 'Exeggcute',
    104: 'Cubone',
    109: 'Koffing',
    111: 'Rhyhorn',
    114: 'Tangela',
    116: 'Horsea',
    120: 'Staryu',
    121: 'Starmie',
    126: 'Magmar',
    167: 'Spinarak',
    170: 'Chinchou',
    177: 'Natu',
    179: 'Mareep',
    187: 'Hoppip',
    200: 'Misdreavus',
    215: 'Sneasel',
    218: 'Slugma',
    220: 'Swinub',
    228: 'Houndour',
    231: 'Phanpy',
    239: 'Elekid',
    240: 'Magby',
    246: 'Larvitar',
    278: 'Wingull',
    309: 'Electrike',
    322: 'Numel',
    337: 'Lunatone',
    355: 'Duskull',
    360: 'Wynaut',
    361: 'Snorunt',
    363: 'Spheal',
    403: 'Shinx',
    420: 'Cherubi',
    436: 'Bronzor',
    459: 'Snover',
    595: 'Joltik',
    613: 'Cubchoo',
    712: 'Bergmite',
  };
  Object.assign(creatureNames, wildNames);
  const partnerForms = new Map();
  for (let i = 0; i < ids.length; i++) {
    [names, second, third].forEach((list, stage) => {
      const id = ids[i] + stage;
      creatureNames[id] = list[i];
      partnerForms.set(id, { i, stage });
    });
  }
  partners.register(creatureNames, partnerForms);
  for (const b of bossRoster) creatureNames[b.id] = b.name;
  const all = Object.keys(creatureNames).map(Number);
  const eventList =
    'beacon cottage maze camp ruins tunnel clinic prop supply special dash weather event quest defense escort collect runs wins level seconds bosses nightmare'.split(
      ' ',
    );
  const fusionList = () => (typeof fusionCatalog === 'function' ? fusionCatalog() : []);
  const baseMoves = {
    basic: base,
    orbit: ['Leaf Tornado', 'Fire Spin', 'Whirlpool'],
    ball: ['Seed Bomb', 'Pyro Ball', 'Water Pulse'],
    trail: ['Trailblaze', 'Flame Wheel', 'Aqua Ring'],
  };
  const results = {
    basic: finals,
    orbit: ['Petal Blizzard', 'Fire Blast', 'Surf'],
    ball: ['Bullet Seed', 'Searing Shot', 'Aqua Jet'],
    trail: ['Grass Pledge', 'Raging Fury', 'Water Pledge'],
  };
  const shared = {
    wisp: ['Will-O-Wisp', 'Inferno'],
    dragon: ['Dragon Breath', 'Outrage'],
    bolt: ['Shock Wave', 'Thunderbolt'],
    ice: ['Ice Shard', 'Blizzard'],
  };
  function recipeKey(key, kind) {
    return baseMoves[key] ? key + kind : key;
  }
  function cookbook() {
    const list = [];
    for (const key of Object.keys(recipeItems)) {
      const held = recipeItems[key];
      // Só aparecem receitas realmente alcançáveis por alguma família ou pelo tutor.
      const kinds = baseMoves[key]
        ? new Set(Object.keys(families).filter((i) => families[i].sets.flat().includes(key)).map((i) => i % 3))
        : [techniques[key]?.tag ?? 1];
      for (const k of kinds) {
        const id = recipeKey(key, k);
        const name = baseMoves[key]?.[k] || shared[key]?.[0] || techniques[key]?.name;
        const result = results[key]?.[k] || shared[key]?.[1] || techniques[key]?.result;
        const item =
          held === 'item'
            ? items[k]
            : trinkets[held]?.[0] ||
              {
                band: 'Muscle Band',
                pull: 'Dowsing Machine',
                clay: 'Light Clay',
                speed: 'Quick Claw',
                egg: 'Lucky Egg',
              }[held];
        if (name && result && item)
          list.push({
            id,
            name,
            result,
            detail: name + ' Nv. 8 + ' + item + (key === 'basic' ? ' + forma final' : ''),
          });
      }
    }
    return list;
  }
  const tasks = [
    ['start', 'Primeiros passos', 1, 'Inicie uma partida.', 'Treinador', 'leaf', 0],
    ['dex', 'Olhar atento', 15, 'Registre 15 espécies e formas.', 'Observador', 'ring', 2],
    ['props', 'Caça ao tesouro', 15, 'Quebre 15 objetos com seus golpes.', 'Garimpeiro', 'gem', 6],
    ['kills', 'Sem recuar', 250, 'Derrote 250 oponentes.', 'Valente', 'flame', 1],
    ['places', 'Pé na estrada', 4, 'Explore 4 biomas diferentes.', 'Viajante', 'wing', 5],
    ['partners', 'Laços de amizade', 6, 'Jogue com 6 parceiros iniciais.', 'Companheiro', 'heart', 4],
    ['tasks', 'Missão cumprida', 3, 'Conclua 3 missões de campo.', 'Guardião', 'star', 2],
    ['beam', 'Luz na neblina', 2, 'Acenda 2 faróis.', 'Faroleiro', 'beam', 6],
    ['boss', 'De frente com o gigante', 1, 'Vença seu primeiro chefe.', 'Desafiante', 'orb', 1],
    ['recipes', 'Segredos do combate', 3, 'Evolua 3 golpes diferentes.', 'Estrategista', 'coal', 3],
    ['final', 'Laço perfeito', 3, 'Alcance 3 formas finais diferentes.', 'Evolucionista', 'seed', 0],
    ['shiny', 'Um brilho raro', 1, 'Registre um Pokémon shiny.', 'Cintilante', 'star', 6],
    [
      'routes',
      'Nos quatro cantos',
      5,
      'Visite 5 tipos de marco e use seus recursos.',
      'Desbravador',
      'wing',
      0,
    ],
    ['world', 'Sem fronteiras', 8, 'Explore os 8 biomas.', 'Cartógrafo', 'drop', 2],
    ['fusion', 'Combinação perfeita', 1, 'Descubra uma fusão.', 'Alquimista', 'ring', 3],
    ['weather', 'Vento a favor', 8, 'Presencie 8 mudanças de clima.', 'Meteorologista', 'drop', 5],
    ['pack', 'Sempre preparado', 40, 'Recolha 40 consumíveis.', 'Colecionador', 'orb', 6],
    ['night', 'Sem medo', 300, 'Sobreviva 5 min no Difícil ou no Pesadelo.', 'Destemido', 'flame', 3],
    ['win', 'Batalha decisiva', 1, 'Vença Mewtwo.', 'Campeão', 'star', 4],
    ['dexall', 'Coleção completa', all.length, 'Registre todos os Pokémon disponíveis.', 'Mestre', 'gem', 6],
  ];
  function empty() {
    return {
      format: 'pws.diario',
      version: 1,
      title: '',
      dex: {},
      biomes: Array(biomes.length).fill(0),
      recipes: [],
      fusions: [],
      counts: Object.fromEntries(eventList.map((key) => [key, 0])),
      records: Array(modes.length).fill(0),
    };
  }
  // Cada entrada contém avistamentos, vitórias, shinies vistos, shinies vencidos,
  // vezes como parceiro e nível máximo nessa forma, sempre nessa ordem.
  const row = () => [0, 0, 0, 0, 0, 0];
  const integer = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1e12;
  function metrics(data) {
    const entries = Object.entries(data.dex);
    return {
      start: data.counts.runs,
      dex: entries.length,
      dexall: entries.length,
      props: data.counts.prop,
      kills: entries.reduce((total, [id, r]) => total + r[1], 0),
      places: data.biomes.filter(Boolean).length,
      world: data.biomes.filter(Boolean).length,
      partners: entries.filter(([id, r]) => r[4] && partnerForms.get(+id)?.stage === 0).length,
      final: entries.filter(([id, r]) => r[4] && partnerForms.get(+id)?.stage === 2).length,
      tasks: data.counts.collect + data.counts.escort + data.counts.defense + data.counts.quest,
      beam: data.counts.beacon,
      boss: data.counts.bosses,
      recipes: data.recipes.length,
      shiny: entries.filter(([, r]) => r[2]).length,
      routes: ['cottage', 'clinic', 'maze', 'ruins', 'tunnel', 'camp'].filter((key) => data.counts[key])
        .length,
      fusion: data.fusions.length,
      weather: data.counts.weather,
      pack: data.counts.supply,
      night: Math.max(data.records[2], data.records[3]),
      win: data.counts.wins,
    };
  }
  function check(ok) {
    if (!ok) throw Error('Arquivo de diário inválido ou incompatível.');
  }
  function plain(o) {
    return !!o && typeof o === 'object' && !Array.isArray(o);
  }
  function tuple(v, n) {
    check(Array.isArray(v) && v.length === n && v.every(integer));
    return v.slice();
  }
  function strictKeys(given, expected) {
    check(
      plain(given) &&
        Object.keys(given).length === Object.keys(expected).length &&
        Object.keys(expected).every((k) => Object.hasOwn(given, k)),
    );
  }
  function checkedList(ids, allowed) {
    check(
      Array.isArray(ids) &&
        ids.length <= allowed.length &&
        ids.every((id) => allowed.includes(id)) &&
        new Set(ids).size === ids.length,
    );
    return ids.slice();
  }
  function validate(raw) {
    check(typeof raw === 'string' && raw.length <= 196608);
    const source = JSON.parse(raw),
      result = empty();
    strictKeys(source, result);
    check(source.format === result.format && source.version === result.version && plain(source.dex));
    strictKeys(source.counts, result.counts);
    for (const key of eventList) {
      check(integer(source.counts[key]));
      result.counts[key] = source.counts[key];
    }
    for (const [id, arr] of Object.entries(source.dex)) {
      check(Object.hasOwn(creatureNames, id));
      const r = tuple(arr, 6);
      check(r[0] > 0 && r[1] <= r[0] && r[2] <= r[0] && r[3] <= Math.min(r[1], r[2]) && r[4] <= r[0]);
      result.dex[id] = r;
    }
    result.biomes = tuple(source.biomes, biomes.length);
    // Os diários antigos guardam as três dificuldades originais, na mesma ordem.
    const records = tuple(source.records, source.records?.length === 3 ? 3 : modes.length);
    result.records.splice(0, records.length, ...records);
    result.recipes = checkedList(
      source.recipes,
      cookbook().map((o) => o.id),
    );
    result.fusions = checkedList(
      source.fusions,
      fusionList().map((o) => o.id),
    );
    const m = metrics(result);
    check(source.title === '' || tasks.some(([key, label, goal]) => source.title === key && m[key] >= goal));
    result.title = source.title;
    return result;
  }
  function combine(a, b) {
    const result = empty();
    for (const id of all) {
      if (a.dex[id] || b.dex[id])
        result.dex[id] = row().map((_, i) => Math.max(a.dex[id]?.[i] || 0, b.dex[id]?.[i] || 0));
    }
    for (const key of eventList) result.counts[key] = Math.max(a.counts[key], b.counts[key]);
    for (const key of ['recipes', 'fusions']) result[key] = [...new Set([...a[key], ...b[key]])];
    for (const key of ['biomes', 'records']) result[key] = a[key].map((v, i) => Math.max(v, b[key][i]));
    result.title = a.title || b.title;
    return result;
  }
  let data,
    session,
    warning = '',
    blocked = false,
    dirty = false;
  function load() {
    if (data) return data;
    data = empty();
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw !== null) {
        try {
          data = validate(raw);
        } catch {
          blocked = true;
          warning = 'Arquivo local incompatível. Exporte o diário desta sessão antes de fechar.';
          const copy = localStorage.getItem(backupKey);
          if (copy) {
            data = validate(copy);
            warning = 'Cópia anterior carregada. Exporte o diário para guardar as novidades.';
          }
        }
      }
    } catch {
      warning = 'Armazenamento indisponível. Exporte uma cópia para não perder seu progresso.';
    }
    return data;
  }
  function write(next, importing = false) {
    if (blocked && !importing) return false;
    try {
      const before = localStorage.getItem(storageKey);
      if (importing) {
        if (before && !blocked) next = combine(next, validate(before));
        // A cópia sempre conserva o último diário válido, mesmo se a chave
        // principal estiver corrompida ou a aba tiver ficado aberta por um tempo.
        const previous = blocked || !before ? data : combine(data, validate(before));
        localStorage.setItem(backupKey, JSON.stringify(previous));
      } else if (before) {
        const other = validate(before);
        const selected = next.title;
        next = combine(next, other);
        next.title = selected;
      }
      localStorage.setItem(storageKey, JSON.stringify(next));
      data = next;
      dirty = false;
      warning = '';
      blocked = false;
      return true;
    } catch {
      warning = 'Não foi possível salvar neste navegador. Faça uma cópia em Arquivo.';
      return false;
    }
  }
  function save() {
    if (!data || !dirty || blocked) return;
    write(data);
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('pagehide', save);
    if (typeof document !== 'undefined')
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) save();
      });
  }
  function eligible() {
    return typeof progressAllowed !== 'function' || progressAllowed();
  }
  function event(kind, n = 1) {
    if (!eligible() || !session || !eventList.includes(kind) || !integer(n)) return;
    data.counts[kind] = Math.min(1e12, data.counts[kind] + n);
    dirty = true;
  }
  function fusion(id) {
    if (!eligible() || !session || data.fusions.includes(id) || !fusionList().some((v) => v.id === id))
      return;
    data.fusions.push(id);
    dirty = true;
  }
  function register(e, ko = false) {
    if (!session || !Object.hasOwn(creatureNames, e.id)) return;
    const r = (data.dex[e.id] ??= row());
    if (!session.seen.has(e)) {
      session.seen.add(e);
      r[0]++;
      if (e.shiny) r[2]++;
      dirty = true;
    }
    if (ko && !session.defeated.has(e)) {
      session.defeated.add(e);
      r[1]++;
      if (e.shiny) r[3]++;
      if (e.big && !e.alpha) data.counts.bosses++;
      dirty = true;
    }
  }
  function partner() {
    if (!Object.hasOwn(creatureNames, p.id)) return;
    const r = (data.dex[p.id] ??= row());
    if (session.lastForm !== p.id) {
      session.lastForm = p.id;
      r[0]++;
      r[4]++;
      if (p.shiny) r[2]++;
    }
    r[5] = Math.max(r[5], p.lv || 1);
  }
  function awards() {
    const m = metrics(data);
    for (const [key, , goal, , title] of tasks)
      if (m[key] >= goal && !session.earned.has(key)) {
        session.earned.add(key);
        session.notices.push(title);
      }
  }
  function scan() {
    partner();
    if (biome && session.region !== biome.id) {
      data.biomes[biome.id]++;
      session.region = biome.id;
    }
    for (const e of en)
      if (e.hp > 0 && !session.seen.has(e) && Math.abs(e.x - p.x) <= W / 2 && Math.abs(e.y - p.y) <= H / 2)
        register(e);
    for (const key of Object.keys(p.evolved || {})) {
      if (!p.evolved[key]) continue;
      const id = recipeKey(key, partners.element(key));
      if (!data.recipes.includes(id) && cookbook().some((r) => r.id === id)) data.recipes.push(id);
    }
    const t = Math.floor(clock);
    data.records[difficulty] = Math.max(data.records[difficulty], t);
    data.counts.level = Math.max(data.counts.level, p.lv || 1);
    data.counts.seconds += Math.max(0, t - session.seconds);
    session.seconds = t;
    dirty = true;
  }
  function start() {
    session = null;
    if (!eligible()) return;
    load();
    const before = metrics(data);
    session = {
      seen: new WeakSet(),
      defeated: new WeakSet(),
      seconds: 0,
      earned: new Set(tasks.filter(([key, , goal]) => before[key] >= goal).map((a) => a[0])),
      notices: [],
      toast: '',
      until: 0,
      next: 0,
      persist: 4,
    };
    event('runs');
    scan();
    awards();
    save();
  }
  function tick() {
    if (!session || clock < session.next || !eligible()) return;
    session.next = clock + 0.2;
    scan();
    awards();
    if (clock >= session.until && session.notices.length) {
      session.toast = session.notices.shift();
      session.until = clock + 3;
    }
    if (clock >= session.persist) {
      save();
      session.persist = clock + 4;
    }
  }
  function end(won) {
    if (!session || !eligible()) return;
    if (won && !session.won) {
      session.won = true;
      event('wins');
    }
    scan();
    awards();
    save();
    if (!won) session = null;
  }
  function hud(g) {
    if (!session || !data || !eligible()) return;
    const title = tasks.find((t) => t[0] === data.title);
    let y = W < 545 ? 75 : 81;
    if (title) {
      hudBox(g, 9, y - 10, 133, 20, 5);
      stamp(g, title[5], title[6], 22, y, 16);
      label(g, title[4], 35, y, '#ffdf86', 16, 1, 'left');
      y += 24;
    }
    if (session.toast && session.until > clock) {
      hudBox(g, 9, y - 10, 166, 20, 5, '#3b3553');
      label(g, '★ ' + session.toast + ' liberado', 92, y, '#ffe692', 14, 1);
    }
  }

  // Toda informação visível é construída com nós DOM e texto.
  function el(parent, kind, cls = '', text) {
    const node = document.createElement(kind);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }
  function action(parent, label, perform, cls = '') {
    const b = el(parent, 'button', cls, label);
    b.type = 'button';
    b.onclick = perform;
    return b;
  }
  function mark(parent, symbol, color) {
    const img = el(parent, 'img', 'ico');
    img.src = art(symbol, color).toDataURL();
    img.alt = '';
  }
  function chips(parent, types) {
    const badges = el(parent, 'div', 'jr-badges');
    for (const i of types) el(badges, 'em', 'badge b' + i, tags[i]);
  }
  function creature(parent, id, hidden) {
    const c = el(parent, 'canvas', hidden ? 'jr-shadow' : '');
    c.width = 108;
    c.height = 98;
    if (typeof IntersectionObserver === 'undefined') return paintCreature(c, id);
    dexObserver ??= new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          dexObserver.unobserve(target);
          paintCreature(target, +target.dataset.species);
        }
      },
      { rootMargin: '90px' },
    );
    c.dataset.species = id;
    dexObserver.observe(c);
  }
  let dexObserver;
  function paintCreature(c, id) {
    const m = motion(id),
      clip = m?.idle || m?.walk;
    if (!clip) return;
    const img = loadClip(clip);
    const paint = () => {
      if (!c.isConnected || !good(img)) return;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      const fit = frontSize(clip);
      const w = clip.w * fit.scale,
        h = clip.h * fit.scale;
      g.drawImage(
        img,
        0,
        0,
        clip.w,
        clip.h,
        Math.round(54 - fit.x * fit.scale - w / 2),
        Math.round(87 - fit.feet[0] * fit.scale - h / 2),
        Math.round(w),
        Math.round(h),
      );
    };
    if (good(img)) paint();
    else img.addEventListener('load', paint, { once: true });
  }
  function summary(parent, pairs) {
    const line = el(parent, 'div', 'jr-summary');
    for (const [text, value] of pairs) {
      const slot = el(line, 'span');
      el(slot, 'b', '', value);
      el(slot, 'small', '', text);
    }
  }
  function pill(container, text, on) {
    const node = el(container, 'span', 'jr-status' + (on ? ' jr-found' : ''), text);
    return node;
  }
  function subnav(parent, options, select) {
    const bar = el(parent, 'div', 'jr-bar');
    const buttons = options.map((text, i) =>
      action(bar, text, () => {
        for (const b of buttons) b.setAttribute('aria-pressed', String(b === buttons[i]));
        select(i);
      }),
    );
    buttons[0].setAttribute('aria-pressed', 'true');
    return bar;
  }
  function dexPage(parent) {
    const partnerIds = all.filter((id) => partnerForms.has(id)),
      bossIds = bossRoster.map((o) => o.id);
    const groups = [
      partnerIds,
      all.filter((id) => !partnerForms.has(id) && !bossIds.includes(id)),
      bossIds,
      all.filter((id) => data.dex[id]?.[2]),
    ];
    let group = 0;
    const top = el(parent, 'div', 'jr-tools');
    subnav(top, ['Parceiros', 'Selvagens', 'Chefes', 'Shiny'], (i) => {
      group = i;
      search.value = '';
      refresh();
    });
    const search = el(top, 'input', 'jr-search');
    search.type = 'search';
    search.autocomplete = 'off';
    search.maxLength = 32;
    search.placeholder = 'Nome ou número';
    search.setAttribute('aria-label', 'Buscar espécie');
    search.oninput = refresh;
    const hint = el(parent, 'p', 'jr-hint'),
      grid = el(parent, 'div', 'jr-grid');
    function refresh() {
      const groupIds = groups[group],
        query = search.value.trim().toLowerCase().replace(/^#/, '');
      dexObserver?.disconnect();
      grid.replaceChildren();
      hint.textContent =
        groupIds.filter((id) => data.dex[id]).length +
        ' / ' +
        groupIds.length +
        ' registrados · ' +
        [
          'Escolha um parceiro e evolua nas partidas.',
          'Aproxime-se para registrar. Vença para contar os abates.',
          'Encontre os chefes nas ondas especiais.',
          'Encontros raros com brilho dourado.',
        ][group];
      for (const id of groupIds) {
        const number = String(id).padStart(4, '0');
        if (!creatureNames[id].toLowerCase().includes(query) && !number.includes(query)) continue;
        const r = data.dex[id],
          partner = partnerForms.get(id);
        const tile = el(
          grid,
          'article',
          'jr-species' + (r ? '' : ' jr-unknown') + (r?.[2] ? ' jr-shiny' : ''),
        );
        el(tile, 'small', 'jr-number', '#' + number);
        if (r?.[2]) el(tile, 'span', 'jr-spark', '★ ' + r[2]);
        creature(tile, id, !r);
        el(tile, 'b', '', creatureNames[id]);
        if (partner) {
          chips(tile, partners.stats(partner.i)[0][partner.stage]);
          el(
            tile,
            'small',
            '',
            r
              ? 'Nv. ' + r[5] + ' · ' + r[4] + '×'
              : partner.stage
                ? 'Evolução · ' + partners.requirement(partner.i, partner.stage)
                : 'Jogue com ele',
          );
        } else if (r) {
          chips(tile, (wildProfiles[id] || bossProfiles[id])[6]);
          el(tile, 'small', '', r[0] + ' vistos · ' + r[1] + ' KO');
          if (r[2]) el(tile, 'small', 'jr-glint', r[3] + ' KO shiny');
        } else el(tile, 'small', '', bossIds.includes(id) ? 'Chefe desconhecido' : 'Ainda não visto');
      }
      if (!grid.childElementCount)
        el(
          grid,
          'p',
          'jr-empty',
          !groupIds.length ? 'Seus encontros shiny aparecerão aqui.' : 'Nenhuma espécie encontrada.',
        );
    }
    refresh();
  }
  function awardsPage(parent) {
    const m = metrics(data);
    const top = el(parent, 'div', 'jr-tools');
    const current = el(top, 'span', 'jr-hint');
    const clear = action(top, 'Ocultar título', () => choose(''));
    const grid = el(parent, 'div', 'jr-challenges');
    const rows = [];
    function repaint() {
      clear.disabled = !data.title;
      current.textContent = data.title
        ? 'Título equipado · ' + tasks.find((t) => t[0] === data.title)[4]
        : 'Complete uma missão para equipar o título em jogo.';
      for (const [key, b] of rows) {
        const selected = key === data.title;
        b.setAttribute('aria-pressed', String(selected));
        b.textContent = selected ? 'Equipado ✓' : 'Equipar';
      }
    }
    function choose(key) {
      data.title = key;
      ui.querySelector('.jr-brand small').textContent = key
        ? '★ ' + tasks.find((t) => t[0] === key)[4]
        : 'Poké World Survivors';
      dirty = true;
      save();
      repaint();
    }
    const ordered = [...tasks].sort(
      ([a, , goalA], [b, , goalB]) => Number(m[b] >= goalB) - Number(m[a] >= goalA),
    );
    for (const [key, name, goal, detail, title, symbol, color] of ordered) {
      const value = Math.min(m[key], goal),
        done = value === goal;
      const tile = el(grid, 'article', 'jr-quest' + (done ? ' jr-won' : ''));
      const medallion = el(tile, 'div', 'jr-medal');
      mark(medallion, symbol, color);
      const inner = el(tile, 'div', 'jr-info');
      el(inner, 'b', '', name);
      el(inner, 'small', '', detail);
      const stats = el(inner, 'div', 'jr-goal');
      const bar = el(stats, 'progress');
      bar.max = goal;
      bar.value = value;
      bar.setAttribute('aria-label', name);
      el(stats, 'span', '', key === 'night' ? fmt(value) + ' / ' + fmt(goal) : value + ' / ' + goal);
      const footer = el(inner, 'div', 'jr-get');
      el(footer, 'strong', '', title);
      if (done) rows.push([key, action(footer, 'Equipar', () => choose(key))]);
      else pill(footer, 'Bloqueado', false);
    }
    repaint();
  }
  function placesPage(parent) {
    const c = data.counts;
    summary(parent, [
      ['Faróis', c.beacon],
      ['Tesouros', c.cottage + c.ruins + c.camp + c.maze],
      ['Túneis', c.tunnel],
      ['Missões', metrics(data).tasks],
    ]);
    const grid = el(parent, 'div', 'jr-challenges');
    for (const b of biomes) {
      const tile = el(grid, 'article', 'jr-biome');
      const box = el(tile, 'div', 'jr-terrain');
      box.style.background =
        'linear-gradient(135deg,' + b.g[2] + ' 40%,' + b.p[1] + ' 40% 60%,' + b.g[1] + ' 60%)';
      const locals = wilds[b.id],
        found = locals.filter((id) => data.dex[id]);
      creature(box, found[0] || locals[0], !found.length);
      const text = el(tile, 'div', 'jr-info');
      el(text, 'b', '', b.name);
      el(text, 'small', '', found.length + ' / ' + locals.length + ' espécies locais vistas');
      if (data.biomes[b.id]) pill(text, data.biomes[b.id] + ' visitas', true);
      else pill(text, 'Não explorado', false);
    }
  }
  function recipesPage(parent) {
    const recipes = cookbook(),
      fusions = fusionList();
    function display(tab) {
      const list = tab ? fusions : recipes,
        known = tab ? data.fusions : data.recipes;
      hint.textContent =
        known.length +
        ' / ' +
        list.length +
        (tab ? ' fusões dominadas' : ' receitas realizadas') +
        ' · Vale em qualquer partida.';
      grid.replaceChildren();
      const sorted = list.slice().sort((a, b) => Number(known.includes(b.id)) - Number(known.includes(a.id)));
      for (const item of sorted) {
        const done = known.includes(item.id),
          tile = el(grid, 'article', 'jr-move' + (done ? ' jr-won' : ''));
        const markBox = el(tile, 'div', 'jr-medal');
        mark(markBox, tab ? 'ring' : 'star', tab ? 3 : 6);
        const inner = el(tile, 'div', 'jr-info');
        el(inner, 'b', '', item.result || item.name);
        if (tab && item.types) chips(inner, item.types);
        el(inner, 'small', '', item.detail || item.description);
        pill(inner, done ? 'Dominado ✓' : 'A descobrir', done);
      }
    }
    subnav(parent, ['Golpes evoluídos', 'Fusões'], display);
    const hint = el(parent, 'p', 'jr-hint'),
      grid = el(parent, 'div', 'jr-challenges');
    display(0);
  }
  function archivePage(parent) {
    const stats = data.counts;
    summary(parent, [
      ['Partidas', stats.runs],
      ['Vitórias', stats.wins],
      ['Nível máximo', stats.level],
      ['Tempo total', fmt(stats.seconds)],
    ]);
    const wrap = el(parent, 'div', 'jr-archive');
    el(wrap, 'b', '', 'Recordes de sobrevivência');
    const scores = el(wrap, 'div', 'jr-scores');
    data.records.forEach((s, i) => pill(scores, modes[i] + ' · ' + fmt(s), s > 0));
    el(wrap, 'b', '', 'Cópia do diário');
    el(
      wrap,
      'p',
      'jr-hint',
      'Este diário fica neste navegador. Exporte um arquivo JSON antes de mudar de navegador, atualizar o jogo ou limpar seus dados.',
    );
    el(
      wrap,
      'p',
      'jr-hint',
      'A importação reúne os registros e conserva a maior contagem de cada categoria. Não altera partidas em andamento, controles ou configurações.',
    );
    const controls = el(wrap, 'div', 'jr-controls');
    const input = el(wrap, 'input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.hidden = true;
    const preview = el(wrap, 'div', 'jr-preview');
    preview.setAttribute('role', 'status');
    action(controls, 'Exportar JSON', () => {
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
      );
      const a = el(wrap, 'a');
      a.href = url;
      a.download = 'poke-world-diario-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    });
    action(controls, 'Importar JSON', () => {
      input.value = '';
      input.click();
    });
    function inspect(raw) {
      preview.replaceChildren();
      try {
        const imported = validate(raw),
          m = metrics(imported);
        el(
          preview,
          'b',
          '',
          'Arquivo verificado · ' +
            m.dex +
            ' registros · ' +
            m.kills +
            ' abates · ' +
            m.recipes +
            ' receitas',
        );
        el(preview, 'small', '', 'Se confirmar, a versão anterior do diário fica guardada neste navegador.');
        const actions = el(preview, 'div', 'jr-controls');
        action(actions, 'Confirmar união', () => {
          if (!preview.isConnected) return;
          const merged = combine(data, imported);
          if (write(merged, true)) open(4, 'Diários reunidos. O progresso anterior foi preservado.');
          else preview.textContent = 'Não foi possível salvar. O diário atual foi mantido.';
        });
        action(actions, 'Cancelar', () => preview.replaceChildren());
      } catch {
        preview.textContent = 'Arquivo inválido ou versão não suportada. Seu diário continua intacto.';
      }
    }
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      if (file.size > 196608) return inspect('');
      try {
        inspect(await file.text());
      } catch {
        inspect('');
      }
    };
    try {
      const backup = localStorage.getItem(backupKey);
      if (backup) action(controls, 'Ver cópia anterior', () => inspect(backup));
    } catch {}
    el(wrap, 'small', 'jr-muted', 'Poké World Survivors · Formato do diário v1');
  }
  function open(tab = 0, note = '') {
    load();
    save();
    mode = 'journal';
    pause.hidden = true;
    keys = {};
    stick = null;
    ui.className = 'overlay jr-overlay';
    ui.replaceChildren();
    const root = el(ui, 'section', 'jr-book');
    const top = el(root, 'div', 'jr-head');
    const logo = el(top, 'div', 'jr-brand');
    mark(logo, 'gem', 6);
    const name = el(logo, 'div');
    el(name, 'h2', '', 'Diário de campo');
    el(
      name,
      'small',
      '',
      data.title ? '★ ' + tasks.find((t) => t[0] === data.title)[4] : 'Poké World Survivors',
    );
    action(top, 'Voltar', () => menu(), 'jr-back');
    const m = metrics(data),
      n = tasks.filter(([key, , goal]) => m[key] >= goal).length;
    summary(root, [
      ['Pokédex', m.dex + ' / ' + all.length],
      ['Abates', m.kills],
      ['Biomas', m.places + ' / ' + biomes.length],
      ['Medalhas', n + ' / ' + tasks.length],
    ]);
    const nav = el(root, 'nav', 'jr-tabs');
    nav.setAttribute('aria-label', 'Seções do diário');
    if (warning || note) el(root, 'div', 'jr-alert', warning || note);
    const main = el(root, 'div', 'jr-scroll');
    const pages = [dexPage, awardsPage, placesPage, recipesPage, archivePage];
    const tabs = ['Pokédex', 'Missões', 'Biomas', 'Receitas', 'Arquivo'].map((text, i) =>
      action(nav, text, () => show(i)),
    );
    function show(i) {
      main.replaceChildren();
      tabs.forEach((b, n) => b.setAttribute('aria-pressed', String(i === n)));
      pages[i](main);
      main.scrollTop = 0;
    }
    show(tab);
  }
  return {
    start,
    tick,
    ko: (e) => {
      if (session && eligible()) register(e, true);
    },
    end,
    event,
    hud,
    open,
    fusion,
    nameFor: (id) => (Object.hasOwn(creatureNames, id) ? creatureNames[id] : undefined),
    hasFusion: (id) => load().fusions.includes(id),
  };
})();
function journalStart() {
  fieldJournal.start();
}
function journalTick() {
  fieldJournal.tick();
}
function journalKO(o) {
  fieldJournal.ko(o);
}
function journalEnd(won) {
  fieldJournal.end(won);
}
function journalHud(g) {
  fieldJournal.hud(g);
}
function journalMission(kind, amount = 1) {
  fieldJournal.event(kind, amount);
}
function journalFusion(id) {
  fieldJournal.fusion(id);
}
function journalHasFusion(id) {
  return fieldJournal.hasFusion(id);
}
function openJournal() {
  fieldJournal.open();
}

function journalName(id) {
  if (duels.owns(+id)) return duels.roster.find(o => o.id === +id).name;
  return +id === 720 ? 'Hoopa' : fieldJournal.nameFor(id);
}
