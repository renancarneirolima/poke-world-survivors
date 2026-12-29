// Uma build guia as escolhas. Só no campo de treino ela equipa o parceiro.
const plans = (() => {
  const limit = 5, maxSlots = 6;
  const cache = new Map();
  let tab, index, drafts, shelves;
  const family = () => families[starter] || partners.family(starter);
  const signature = () => family().sets.flat();
  const tag = () => 'pws.plans.v1.' + (ids[starter] ?? 'extra-' + starter);
  const titleOf = () => names[starter] ?? partners.title(starter);
  const badge = '<span class="build-mark" title="Na sua build de treino">★ Build</span> ';
  const title = name => typeof name === 'string' ? name.trim().slice(0, 24) : '';
  const copy = o => JSON.parse(JSON.stringify(o));
  const evolved = key => recipeItems[key] && resultName(key);
  const maxRank = key => extraMoves[key]?.maxLevel || moveLimit;
  const validRank = (n, max) => Number.isInteger(n) ? Math.max(1, Math.min(max, n)) : 1;

  // Mesmo um arquivo local antigo ou malformado não pode introduzir golpes, caminhos ou itens inválidos.
  function parse(value) {
    if (!Array.isArray(value?.moves)) return null;
    const form = Number.isInteger(value.form) && value.form >= 0 &&
      (value.form <= partners.maxForm() || (value.form >= 3 && value.form < 3 + battleForms.trainingOptions().length))
      ? value.form : partners.maxForm();
    const moves = [], items = [], keys = new Set(signature());
    for (const row of value.moves) {
      const key = row?.key;
      if (typeof key !== 'string' || (!keys.has(key) && !extraMoves[key]) || moves.some(m => m.key === key)) continue;
      const star = !!(row.star && evolved(key));
      const rank = validRank(row.rank, star ? 5 : maxRank(key));
      const paths = {};
      for (const at of [4, 7]) {
        const options = forkChoices(key, at);
        if (!options?.length || (!star && rank < at)) continue;
        paths[at] = options.some(([id]) => id === row.paths?.[at]) ? row.paths[at] : options[0][0];
      }
      moves.push({ key, star, rank, paths });
      if (moves.length === maxSlots) break;
    }
    if (!moves.length) return null;
    for (const row of Array.isArray(value.items) ? value.items : []) {
      const key = row?.key;
      if (!gear.includes(key) || items.some(m => m.key === key)) continue;
      items.push({ key, rank: validRank(row.rank, ranks[key]) });
      if (items.length === maxSlots) break;
    }
    const options = passiveOptions();
    const ability = options.length === 1 ? options[0] : options.includes(value.ability) ? value.ability : '';
    return { name: title(value.name), form, count: value.count === 3 ? 3 : 1, ability, moves, items };
  }
  function book() {
    const id = tag();
    if (!cache.has(id)) {
      let decoded;
      try { decoded = JSON.parse(localStorage.getItem(id)); } catch {}
      const slots = Array.from({ length: limit }, (_, n) => parse(decoded?.slots?.[n]));
      const active = Number.isInteger(decoded?.active) && slots[decoded.active] ? decoded.active : -1;
      cache.set(id, { slots, active });
    }
    return cache.get(id);
  }
  function write() {
    try {
      localStorage.setItem(tag(), JSON.stringify(book()));
      return true;
    } catch {
      return false;
    }
  }
  function selected() {
    if (playback || p?.training) return;
    const b = book();
    return b.slots[b.active];
  }
  function card({ key, gain, evolve }) {
    const build = selected();
    if (!build) return '';
    if (gear.includes(key)) {
      const level = build.items.find(it => it.key === key)?.rank || 0;
      const needed = build.moves.some(m => m.star && recipeItems[m.key] === key && !p.evolved[m.key]);
      return levelOf(key) + gain <= level || (needed && !levelOf(key)) ? badge : '';
    }
    const move = build.moves.find(m => m.key === key);
    if (!move) return '';
    if (evolve) return move.star ? badge : '';
    if (p.evolved[key] && !move.star) return '';
    const goal = move.star ? (p.evolved[key] ? 7 + move.rank : moveLimit) : move.rank;
    return levelOf(key) + gain <= goal ? badge : '';
  }
  function branch(key, rank, id) {
    return selected()?.moves.find(m => m.key === key)?.paths[rank] === id ? badge : '';
  }
  function ability(id) {
    return selected()?.ability === id ? badge : '';
  }

  // Os seletores do treino individual conservam suas escolhas ao mudar de aba.
  function attach() {
    tab = 'solo';
    const saved = book();
    index = Math.max(0, saved.active);
    drafts = saved.slots.map(b => b ? copy(b) : fresh());
    const keys = signature();
    shelves = [['Da família', keys], ...groupedMoves(extraKeys().filter(k => !keys.includes(k))).map(([k, rows]) => [moveGroups[k], rows])];
    $('#labTabs').innerHTML = '<button data-tab="solo" aria-pressed="true">Um golpe</button>' +
      '<button data-tab="build" aria-pressed="false">Builds</button>' +
      '<button data-tab="tower" aria-pressed="false">Torre</button>';
    $('#labTabs').onclick = e => {
      const next = e.target.dataset.tab;
      if (!next || next === tab) return;
      tab = next;
      for (const b of $('#labTabs').children) b.setAttribute('aria-pressed', b.dataset.tab === tab);
      $('#labSingle').hidden = tab !== 'solo';
      $('#labPlan').hidden = tab === 'solo';
      if (tab === 'tower') return dojo.open();
      if (lab.trial) dojo.leave();
      resetTraining();
      if (tab === 'build') draw();
    };
  }
  function fresh() {
    return parse({ form: partners.maxForm(), moves: [{ key: opening() }] });
  }
  function active() {
    return tab === 'build' ? drafts[index] : null;
  }
  function equip(setup) {
    for (const {key, rank} of setup.items) equipmentRank(key, rank);
    if (setup.ability && !p.passive) grantPassive(setup.ability);
    for (const { key, rank, star, paths } of setup.moves) {
      p.moves[key] = star ? 7 + rank : rank;
      p.mods[key] = Object.values(paths);
      if (star) evolveTechnique(key);
    }
    const key = Object.keys(p.moves).find(trainingRoute) || setup.moves[0].key;
    return { key, evolved: !!p.evolved[key] };
  }
  function selector(id, label, rows, value, attrs = '') {
    return `<select id="${id}" aria-label="${label}" ${attrs}>${labOptions(rows, value)}</select>`;
  }
  function list(b, type) {
    const entries = b[type], moves = type === 'moves';
    const heading = moves ? 'Golpes' : 'Itens';
    let html = `<h4>${heading} <span>${entries.length}/${maxSlots}</span></h4>`;
    for (const [n, row] of entries.entries()) {
      const key = row.key, a = info(key), id = type + n, level = moves ? maxRank(key) : ranks[key];
      const opts = Array.from({ length: level }, (_, i) => [i + 1, 'Nv. ' + (i + 1)]);
      const canEvolve = moves && evolved(key);
      if (canEvolve) for (let i = 1; i <= 5; i++) opts.push([i + '*', '★ ' + i]);
      const label = row.star ? resultName(key) : (techniques[key]?.name || (key === 'basic' ? base[partners.element(key)] : a.name));
      html += `<div class="plan-entry" data-grouping="${type}" data-index="${n}">
        <div class="plan-line">${icon(a.symbol, a.type)}<b>${label}</b>
        ${selector(id, 'Nível de ' + label, opts, String(row.rank) + (row.star ? '*' : ''), 'data-edit="rank"')}
        <button aria-label="Remover ${label}" data-remove="${id}" ${moves && entries.length === 1 ? 'disabled' : ''}>×</button></div>`;
      if (moves && Object.keys(row.paths).length) {
        html += '<div class="plan-forks">';
        for (const [at, selected] of Object.entries(row.paths)) {
          const opts = forkChoices(key, +at).map(([k, name]) => [k, at + ' · ' + name]);
          html += selector(id + 'p' + at, label + ' · Nv. ' + at, opts, selected, 'data-edit="' + at + '"');
        }
        html += '</div>';
      }
      if (canEvolve) html += `<small>${row.star ? '★' : '→ ' + canEvolve + ' ·'} ${info(recipeItems[key]).name}${row.star ? ' · Só a drenagem é herdada' : ''}</small>`;
      html += '</div>';
    }
    if (entries.length < maxSlots) {
      const add = moves ? 'Adicionar golpe' : 'Adicionar item';
      html += `<select id="add${type}" aria-label="${add}"><option value="">+ ${add}</option>`;
      for (const [label, keys] of moves ? shelves : [['Itens', gear]]) {
        const options = keys.filter(k => !entries.some(row => row.key === k))
          .map(k => [k, techniques[k]?.name || info(k).name]);
        if (options.length) html += `<optgroup label="${label}">${labOptions(options)}</optgroup>`;
      }
      html += '</select>';
    }
    return html;
  }
  function draw(message = '') {
    const b = active(), saved = book(), pane = $('#labPlan');
    const forms = Array.from($('#labForm').options, o => [o.value, o.text]);
    const abilities = passiveOptions().map(k => [k, abilityBook[k].name]);
    if (abilities.length > 1) abilities.unshift(['', 'Sem habilidade']);
    const current = saved.active === index;
    pane.innerHTML = `<div class="plan-header">
      <select id="planSlot" aria-label="Build de ${titleOf()}"></select>
      <input id="planName" type="text" maxlength="24" aria-label="Nome da build" placeholder="Nome da build">
      <button id="planSave">Salvar e usar</button><button id="planDisable" ${saved.active === -1 ? 'disabled' : ''}>Sem marcas</button>
      <button id="planDelete" ${!saved.slots[index] ? 'disabled' : ''}>Apagar</button>
      <output id="planStatus" role="status"></output></div>
      <div class="plan-setup">${selector('planForm', 'Forma', forms, b.form)}
      ${selector('planCount', 'Alvos', [[1, '1 alvo'], [3, '3 alvos']], b.count)}
      ${selector('planAbility', 'Habilidade', abilities, b.ability)}
      ${b.ability ? '<small>' + abilityBook[b.ability].note + '</small>' : ''}</div>
      ${list(b, 'moves')}${list(b, 'items')}`;
    for (const [i, slot] of saved.slots.entries()) {
      const text = (i === saved.active ? '★ ' : '') + (i + 1) + ' · ' + (slot ? slot.name || 'Build' : 'Vazia');
      $('#planSlot').add(new Option(text, i, false, i === index));
    }
    $('#planName').value = b.name;
    $('#planStatus').textContent = message || (current ? '★ Build ativa nas cartas' : 'Teste livre · ' + titleOf());
    $('#planName').oninput = e => { b.name = e.target.value; };
    pane.onchange = e => {
      const el = e.target, v = el.value;
      switch (el.id) {
        case 'planName': return;
        case 'planSlot': index = +v; break;
        case 'planForm': b.form = +v; break;
        case 'planCount': b.count = +v; break;
        case 'planAbility': b.ability = v; break;
        case 'addmoves': if (v) b.moves.push({key:v}); break;
        case 'additems': if (v) b.items.push({key:v}); break;
        default: {
          const { grouping, index: n } = el.closest('.plan-entry').dataset;
          const row = b[grouping][n], field = el.dataset.edit;
          if (field === 'rank') {
            row.rank = parseInt(v, 10);
            row.star = v.endsWith('*');
            const key = recipeItems[row.key];
            if (row.star && !b.items.some(x => x.key === key) && b.items.length < maxSlots) b.items.push({ key });
            if (row.star && row.key === 'basic' && b.form < partners.maxForm()) b.form = partners.maxForm();
          } else row.paths[field] = v;
        }
      }
      refresh(el.id);
    };
    pane.onclick = e => {
      const el = e.target;
      if (el.dataset.remove) {
        const { grouping, index: n } = el.closest('.plan-entry').dataset;
        b[grouping].splice(+n, 1);
        return refresh('add' + grouping);
      }
      let message;
      if (el.id === 'planSave') {
        saved.slots[index] = parse(b);
        saved.active = index;
        message = '★ Salva · Cartas da build marcadas';
      } else if (el.id === 'planDisable') {
        saved.active = -1;
        message = 'Marcas desativadas';
      } else if (el.id === 'planDelete') {
        if (!el.dataset.confirm) {
          el.dataset.confirm = 'yes';
          el.textContent = 'Confirmar';
          return;
        }
        if (current) saved.active = -1;
        saved.slots[index] = null;
        drafts[index] = fresh();
        message = 'Build apagada';
        resetTraining();
      } else return;
      draw(write() ? message : 'Sem armazenamento · Alteração válida só nesta sessão');
    };
  }
  function refresh(id) {
    drafts[index] = parse(active()) || fresh();
    resetTraining();
    draw(id === 'planSlot' ? '' : 'Teste livre · Alterações não salvas');
    $('#' + id)?.focus({ preventScroll: true });
  }
  return { attach, active, equip, ability, card, branch, chosen: () => book().slots[book().active] };
})();
