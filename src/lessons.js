// Estes golpes não mudam a assinatura nem as dez opções naturais de cada família.
const extraIcons = {};
const extraMoves = Object.create(null);
function extraMove(config, cast) {
  const { key, name, type, icon, text, paths, stats, recipe, upgrade, reach, tags, upTags } = config;
  if (moveTuning[key] || gear.includes(key) || !!recipe !== !!upgrade)
    throw Error('Cadastro de golpe inválido para ' + key);
  const chips = paths.split(' ');
  if (chips.length !== 4 || new Set(chips).size !== 4 || chips.some((id) => !pathEffects[id]))
    throw Error('Especializações inválidas para ' + key);
  specializations[key] = paths;
  pathsByMove[key] = movePaths(paths);
  moveTuning[key] = stats;
  if (upgrade) moveTuning['super' + key] = upgrade;
  defineMove(key, name, type, icon, stats.cooldown[0] ?? stats.cooldown, text, recipe, cast);
  extraMoves[key] = { reach, tags: tags || [], upTags: upTags ?? tags ?? [] };
}
function extraKeys() {
  return Object.keys(extraMoves);
}
// Uma aula por evolução de parceiro. Recusar ou voltar da troca mantém a vaga.
function lessonCredits() {
  return Math.max(0, p.form - (p.lessons || 0));
}
function lessonOptions() {
  return extraKeys().filter((key) => !extraMoves[key].boss && !p.moves[key] && !p.banished?.has(key));
}
function lessonMenu() {
  const count = lessonCredits();
  if (!count) return '';
  const list = lessonOptions();
  if (!list.length) return '';
  const entries = list.map((key) => {
    const a = info(key);
    return `<button onclick="chooseLesson('${key}')">${icon(a.symbol, a.type)}
      <span>${a.name}<small>${recipeItems[key] ? '→ ' + resultName(key) : tags[moveType(key)]}</small></span></button>`;
  });
  return `<details class="lessons"><summary>Tutor de golpes · ${count === 1 ? '1 aula disponível' : count + ' aulas disponíveis'}</summary>
    <p>Escolha um golpe para ver os detalhes. Só conta como aula se você aceitar.</p>
    <div>${entries.join('')}</div></details>`;
}
function chooseLesson(key) {
  if (mode !== 'pause' || !lessonCredits() || !lessonOptions().includes(key)) return;
  recordAction('chooseLesson', key);
  offer = {
    cards: [{ key, gain: 1 }],
    prize: true,
    lesson: true,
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
  return ['Tutor de golpes', 'MTs de chefes']
    .map((title, i) => {
      const keys = extraKeys().filter((k) => !!extraMoves[k].boss === !!i);
      if (!keys.length) return '';
      const note = i ? 'Pegue o disco do chefe derrotado.' : 'Uma aula na pausa a cada evolução do parceiro.';
      return `<section class="form-block"><h3>${title}</h3><p>${note}</p><div class="learnset">${keys
        .map((key) => {
          const skill = info(key);
          const recipe = recipeItems[key];
          const detail = recipe
            ? 'Nv. 8 + ' + info(recipe).name + ' → ' + resultName(key)
            : 'Especializações nos níveis 4 e 7';
          const bossId = extraMoves[key].boss;
          return `<details><summary>${icon(skill.symbol, skill.type)}<span>${skill.name}</span></summary><div>
        ${bossId ? '<strong>' + journalName(bossId) + '</strong><br>' : ''}${skill.description}<br><strong>${detail}</strong>
        ${recipe ? '<br>' + technique(key) : ''}</div></details>`;
        })
        .join('')}</div></section>`;
    })
    .join('');
}
