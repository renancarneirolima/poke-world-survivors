// Estes golpes não mudam a assinatura nem as dez opções naturais de cada família.
const extraIcons = {};
const extraMoves = Object.create(null);
function extraMove(config, cast) {
  const { key, name, type, icon, text, paths, stats, recipe, upgrade, reach, tags, upTags } = config;
  if (moveTuning[key] || gear.includes(key) || !!recipe !== !!upgrade)
    throw Error('Cadastro de golpe inválido para ' + key);
  const chips = paths.split(' ');
  if (![2, 4].includes(chips.length) || new Set(chips).size !== chips.length || chips.some((id) => !pathEffects[id]))
    throw Error('Especializações inválidas para ' + key);
  specializations[key] = paths;
  pathsByMove[key] = movePaths(paths);
  moveTuning[key] = stats;
  if (upgrade) moveTuning['super' + key] = upgrade;
  defineMove(key, name, type, icon, stats.cooldown[0] ?? stats.cooldown, text, recipe, cast);
  extraMoves[key] = { reach, maxLevel: chips.length === 2 ? 5 : 8, tags: tags || [], upTags: upTags ?? tags ?? [] };
}
function extraKeys() {
  return Object.keys(extraMoves);
}
// Uma aula por evolução de parceiro. Recusar ou voltar da troca mantém a vaga.
function lessonCredits() {
  return Math.max(0, p.form - (p.lessons || 0));
}
function lessonOptions() {
  return partners.otherMoves().filter((key) => !extraMoves[key].boss && !p.moves[key] && !p.banished?.has(key));
}
function moveFilters(groups, total, natural = false) {
  return `<header class="move-filters">
    <input type="search" placeholder="Buscar golpe ou tipo" aria-label="Buscar golpe ou tipo" oninput="filterMoves(this)">
    <select aria-label="Filtrar por grupo" onchange="filterMoves(this)">
      <option value="">Todos os grupos</option>${natural ? '<option value="natural">Do parceiro</option>' : ''}
      ${groups.map(([id, rows]) => '<option value="' + id + '">' + moveGroups[id] + ' (' + rows.length + ')</option>').join('')}
    </select><output aria-live="polite">${total} golpes</output>
    </header>`;
}
function filterMoves(ctrl) {
  const root = ctrl.closest('.move-list');
  const normalize = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const q = normalize(root.querySelector('input').value), group = root.querySelector('select').value;
  let total = 0;
  for (const section of root.querySelectorAll('[data-group]')) {
    const skip = group && section.dataset.group !== group;
    let count = 0;
    for (const entry of section.querySelectorAll('[data-move]')) {
      entry.hidden = !!skip || !normalize(entry.dataset.move).includes(q);
      if (!entry.hidden) count++;
    }
    section.hidden = !count;
    total += count;
  }
  root.querySelector('output').textContent = total ? total + (total === 1 ? ' golpe' : ' golpes') : 'Nenhum golpe';
}
function lessonMenu() {
  const count = lessonCredits();
  if (!count) return '';
  const list = lessonOptions();
  if (!list.length) return '';
  const groups = groupedMoves(list);
  const entries = groups.map(([id, keys]) =>
    `<section data-group="${id}"><h4>${moveGroups[id]}</h4><div class="lesson-grid">${keys.map((key) => {
      const a = info(key), type = tags[moveType(key)], result = recipeItems[key] ? resultName(key) : '';
      return `<button onclick="chooseLesson('${key}')" data-move="${a.name} ${type} ${result}">${icon(a.symbol, a.type)}
        <span>${plans.card({ key, gain: 1 })}${a.name}<small>${result ? '→ ' + result : type}</small></span></button>`;
    }).join('')}</div></section>`
  ).join('');
  return `<details class="lessons move-list"><summary>Tutor de golpes · ${count === 1 ? '1 aula disponível' : count + ' aulas disponíveis'}</summary>
    <p>Escolha um golpe para ver os detalhes. Só conta como aula se você aceitar.</p>
    ${moveFilters(groups, list.length)}${entries}</details>`;
}
function chooseLesson(key) {
  if (mode !== 'pause' || !lessonCredits() || !lessonOptions().includes(key)) return;
  recordAction('chooseLesson', key);
  offer = {
    cards: [{ key, gain: 1 }],
    prize: true,
    lesson: true,
    search: typeof ui === 'undefined' ? [] : [...ui.querySelectorAll('.move-filters input, .move-filters select')].map((el) => el.value),
    ball: true,
    title: 'Tutor · Aprender ' + techniques[key].name + '?',
  };
  renderOffer();
}
function openMachine(key) {
  if (!extraMoves[key]?.boss) return;
  if (p.banished?.has(key) || levelOf(key) >= capFor(key)) return gift(17, 250);
  offer = {
    cards: [{ key, gain: 1 }], prize: true, ball: true, disc: true,
    title: 'MT de ' + journalName(extraMoves[key].boss) + ' · ' + techniques[key].name,
  };
  renderOffer();
}
function extraGuide() {
  return groupedMoves(partners.otherMoves())
    .map(([id, keys]) => {
      const title = moveGroups[id];
      const note = id === 'boss' ? 'Pegue o disco do chefe derrotado.' : 'Uma aula na pausa a cada evolução do parceiro.';
      return `<section class="form-block" data-group="${id}"><h3>${title}</h3><p>${note}</p><div class="learnset">${keys
        .map((key) => {
          const skill = info(key);
          const recipe = recipeItems[key];
          const detail = recipe
            ? 'Nv. 8 + ' + info(recipe).name + ' → ' + evolutionIcon(key) + ' ' + resultName(key)
            : extraMoves[key].maxLevel === 5
              ? 'Máximo Nv. 5 · Especialização no nível 4'
              : 'Máximo Nv. 8 · Especializações nos níveis 4 e 7';
          const bossId = extraMoves[key].boss;
          return `<details data-move="${skill.name} ${tags[moveType(key)]} ${recipe ? resultName(key) : ''}"><summary>${icon(skill.symbol, skill.type)}<span>${skill.name}</span></summary><div>
        ${bossId ? '<strong>' + journalName(bossId) + '</strong><br>' : ''}${tags[moveType(key)]} · ${skill.description}<br><strong>${detail}</strong>
        ${recipe ? '<br>' + technique(key) : ''}</div></details>`;
        })
        .join('')}</div></section>`;
    })
    .join('');
}
