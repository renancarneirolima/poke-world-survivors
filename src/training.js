// Cada rodada usa o passo de combate de 1/90 s. Não gera XP, loot nem gravação.
let lab = null;
const labSteps = 900;
// As três vagas pertencem ao parceiro atual. Testar uma opção não altera os favoritos.
function setupTrainingFavorites() {
  const key = 'pws.train.v1.' + (starter < ids.length ? ids[starter] : 'extra-' + starter),
    select = $('#labFavorite'),
    save = $('#labSave'),
    load = $('#labLoad');
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(key));
  } catch {}
  const favorites = Array.from({ length: 3 }, (_, i) => {
    const choice = stored?.[i];
    if (
      !choice ||
      (![0, 1, 2].includes(choice.form) || choice.form > partners.maxForm()) ||
      ![0, 1, 2].includes(choice.layout) ||
      ![1, 3].includes(choice.count) ||
      typeof choice.move !== 'string' ||
      typeof choice.title !== 'string'
    )
      return null;
    const move = choice.move.replace(/\*$/, ''),
      evolved = choice.move.endsWith('*');
    if (
      !(extraMoves[move] || partners.family().sets.slice(0, choice.form + 1).flat().includes(move)) ||
      (evolved && (!recipeItems[move] || (move === 'basic' && choice.form !== partners.maxForm()))) ||
      !Number.isInteger(choice.rank) ||
      choice.rank < 1 ||
      choice.rank > (evolved ? 5 : 8) ||
      (choice.gear !== '' && !gear.includes(choice.gear))
    )
      return null;
    // Os favoritos da versão anterior podiam guardar lendários no nível 8.
    if (!evolved && extraMoves[move]) choice.rank = Math.min(choice.rank, extraMoves[move].maxLevel);
    return choice;
  });
  function refresh(i) {
    select.replaceChildren(
      ...favorites.map(
        (item, n) =>
          new Option(n + 1 + ' · ' + (item ? item.title.slice(0, 45) + ' · Nv. ' + item.rank : 'Vazio'), n),
      ),
    );
    select.value = i;
    load.disabled = !favorites[i];
  }
  refresh(0);
  select.onchange = () => {
    load.disabled = !favorites[+select.value];
  };
  save.onclick = () => {
    const slot = +select.value,
      move = $('#labMove');
    favorites[slot] = {
      title: move.selectedOptions[0].textContent,
      move: move.value,
      layout: lab.layout,
      form: p.form,
      boost: +$('#labForm').value,
      rank: +$('#labRank').value,
      gear: $('#labGear').value,
      count: +$('#labCount').value,
      labFour: $('#labFour').value,
      labSeven: $('#labSeven').value,
    };
    refresh(slot);
    try {
      localStorage.setItem(key, JSON.stringify(favorites));
      $('#labTip').textContent = 'Treino salvo na vaga ' + (slot + 1) + ' de ' + partners.title(starter) + '.';
    } catch {
      $('#labTip').textContent = 'Sem acesso ao armazenamento. O treino só vale nesta tela.';
    }
  };
  load.onclick = () => {
    const cfg = favorites[+select.value];
    if (!cfg) return;
    const selectForm = $('#labForm');
    selectForm.value = Number.isInteger(cfg.boost) && cfg.boost >= 3 && cfg.boost < selectForm.options.length ? cfg.boost : cfg.form;
    $('#labCount').value = cfg.count;
    resetTraining('load', cfg);
  };
}
function labOptions(list, value) {
  return list
    .map(
      ([id, name]) =>
        '<option value="' +
        id +
        '"' +
        (String(value) === String(id) ? ' selected' : '') +
        '>' +
        name +
        '</option>',
    )
    .join('');
}
function openTraining() {
  if (playback || !['guide', 'menu', 'camp'].includes(mode)) return;
  panel(
    'Campo de treino',
    '<div class="lab-settings"><div id="labTabs"></div><div id="labPlan" hidden></div><div id="labSingle"><div class="lab-controls"><label>Forma<select id="labForm">' +
      labOptions(
        [0, 1, 2].slice(0, partners.maxForm() + 1).map((i) => [i, partners.stage(starter, i)]).concat(battleForms.trainingOptions()),
        0,
      ) +
      '</select></label>' +
      '<label>Golpe<select id="labMove"></select></label><label>Nível<select id="labRank"></select></label>' +
      '<label>Item · Nv. 1<select id="labGear"></select></label><label>Alvos<select id="labCount">' +
      labOptions(
        [
          [1, '1'],
          [3, '3'],
        ],
        1,
      ) +
      '</select></label></div>' +
      '<div class="lab-paths"><label>Nv. 4<select id="labFour"></select></label><label>Nv. 7<select id="labSeven"></select></label></div>' +
      '<div class="lab-favorites"><label for="labFavorite">Favoritos</label><select id="labFavorite"></select><button id="labLoad">Carregar</button><button id="labSave">Salvar</button></div>' +
      '</div></div><div class="lab-play"><div class="lab-stage"><canvas id="labArena" width="420" height="174" aria-label="Combate de treino"></canvas><div id="labTime"></div><div id="labBar"></div></div>' +
      '<div class="lab-score"><div><b id="labDps">0</b>Dano/s</div><div><b id="labTotal">0</b>Total</div><div><b id="labDirect">0</b>Direto</div><div><b id="labStatus">0</b>Estados</div></div>' +
      '<div id="labTargets"></div><div class="help" id="labTip" role="status"></div></div>' +
      '<div class="lab-actions"><button onclick="menu()">Sair</button><button id="labShift">Reposicionar</button><button class="go" id="labReset">Reiniciar</button></div>',
    'lab',
  );
  for (const input of ui.querySelectorAll('.lab-controls select,.lab-paths select'))
    input.onchange = () => resetTraining(input.id);
  setupTrainingFavorites();
  $('#labReset').onclick = () => resetTraining();
  $('#labShift').onclick = () => resetTraining('shift');
  resetTraining('open');
  plans.attach();
}
function trainingRoute(key) {
  return ['trail', 'highHorsepower', 'dex_powderSnow', 'dex_flareBlitz'].includes(key);
}
function resetTraining(field = '', favorite = null) {
  const setup = field === 'open' ? null : plans.active();
  const formId = setup?.form ?? +$('#labForm').value;
  const form = Math.min(partners.maxForm(), formId);
  const wanted = favorite?.move ?? (field === 'open' ? opening() : $('#labMove').value);
  const count = setup?.count ?? +$('#labCount').value;
  const oldGear = favorite?.gear ?? $('#labGear').value;
  const layout =
    favorite?.layout ?? (field === 'open' ? 0 : ((lab?.layout || 0) + (field === 'shift' ? 1 : 0)) % 3);
  begin(40152, true);
  for (let i = 1; i <= form; i++) {
    p.form = i;
    addFormStats();
  }
  p.id = aid();
  p.hp = p.max;
  p.lv = partners.refKey() === 'gimmighoul' && form ? 20 : partners.level(starter, form);
  p.moves = {};
  p.inv = 0;
  p.angle = 0;
  p.shiny = false;
  preload(p.id);
  resetProps();
  const { key, evolved } = setup ? plans.equip(setup) : equipSingle(form, field, wanted, oldGear, favorite);
  lab = { key, layout, frames: 0, bank: 0, total: 0, status: 0, context: $('#labArena').getContext('2d') };
  lab.context.imageSmoothingEnabled = false;
  battleForms.lab(formId);
  const baseRadius =
    key === 'gust' && evolved ? Math.round(hurricaneRadius(attackStats(key).area)) :
    key === 'orbit' ? Math.round(57 * attackStats(key).area) + (evolved ? 20 : 0) : key === 'spin' ? 32 : 58;
  // Alinhe o alvo inicial ao centro da trajetória das pétalas.
  const closeRange = { ironHead: 26, rockSlide: 52, dex_rollout: 26, dex_wildCharge: 26, dex_ironDefense: 26 };
  const initial = key === 'dex_springtideStorm' ? Math.round(88 * attackStats(key).area) : closeRange[key] ?? baseRadius;
  const radius = [initial, 28, 112][layout];
  for (let i = 0; i < count; i++) {
    const target = spawnWild(false, 0, 1, 613, true);
    // Vise Grip cobre a retaguarda. A forma final ganha a segunda mordida à frente.
    const side = key === 'dex_viseGrip' && (form < 2 || !i) ? -1 : 1;
    const x = key === 'trail' ? [0, -46, 46][i] : side * (radius + (i && layout === 2 ? i * 33 : 0));
    const y = key === 'trail' ? layout * 10 : layout === 2 ? 0 : [0, -37, 37][i];
    Object.assign(target, {
      hp: 1e6,
      max: 1e6,
      x,
      y,
      angle: Math.PI,
      types: [],
      s: 0,
      moving: false,
      practice: { x, y, damage: 0, index: i + 1 },
    });
  }
  $('#labTip').textContent =
    'Alvos neutros · ' +
    (trainingRoute(key) ? 'Percurso automático' : ['Distância padrão', 'Curta distância', 'Em linha'][layout]) +
    ' · ' +
    (setup ? 'Teste de build' : evolved
      ? 'Item da receita equipado'
      : key === 'basic' && form < partners.maxForm()
        ? 'Escolha a forma final para testar ' + resultName(key)
        : 'Sem clima ou bônus temporários');
  updateTrainingScore();
  playfield(lab.context);
}
function equipSingle(form, field, wanted, oldGear, favorite) {
  const choices = [];
  for (const key of learnableMoves()) {
    choices.push([key, info(key).name]);
    if (recipeItems[key] && (key !== 'basic' || form === partners.maxForm()))
      choices.push([key + '*', '★ ' + resultName(key)]);
  }
  $('#labMove').innerHTML = labOptions(choices, wanted) + groupedMoves(partners.otherMoves()).map(([id, rows]) => {
    const list = [];
    for (const key of rows) {
      list.push([key, info(key).name]);
      if (recipeItems[key]) list.push([key + '*', '★ ' + resultName(key)]);
    }
    return '<optgroup label="' + moveGroups[id] + '">' + labOptions(list, wanted) + '</optgroup>';
  }).join('');
  const selected = $('#labMove').value;
  const key = selected.replace('*', ''),
    evolved = selected.endsWith('*');
  const rankSel = $('#labRank');
  rankSel.innerHTML = labOptions(
    Array.from({ length: evolved ? 5 : capFor(key) }, (_, i) => [i + 1, i + 1]),
    wanted !== selected || field === 'labMove' ? 1 : (favorite?.rank ?? rankSel.value),
  );
  const rank = +rankSel.value + (evolved ? 7 : 0);
  p.moves[key] = rank;
  if (evolved) p.evolved[key] = true;
  const gearSel = $('#labGear');
  gearSel.innerHTML = labOptions(
    [['', 'Nenhum'], ...gear.map((k) => [k, info(k).name])],
    evolved ? recipeItems[key] : oldGear,
  );
  gearSel.disabled = evolved;
  if (gearSel.value) equipmentRank(gearSel.value, 1);
  for (const [sel, level] of [
    [$('#labFour'), 4],
    [$('#labSeven'), 7],
  ]) {
    const choices = forkChoices(key, level);
    const canDrain = choices.some(([id]) => id === 'drain');
    sel.parentElement.hidden = !choices.length || rank < level || (evolved && !canDrain);
    const options =
      evolved && canDrain
        ? [
            ['none', 'Sem drenagem'],
            ['drain', 'Herdar drenagem'],
          ]
        : choices;
    sel.innerHTML = labOptions(options, favorite?.[sel.id] ?? sel.value);
    if (rank >= level && !evolved) (p.mods[key] ??= []).push(sel.value);
    if (evolved && sel.value === 'drain') (p.inherited ??= {})[key] = 0.2;
  }
  ui.querySelector('.lab-paths').hidden =
    rank < 4 || (evolved && ![4, 7].some((l) => forkChoices(key, l).some(([id]) => id === 'drain')));
  return { key, evolved };
}
function trainingHit(target, amount, status) {
  if (!target.practice) return;
  if (lab.trial) lab.trial.hits++;
  lab.total += amount;
  target.practice.damage += amount;
  if (status) lab.status += amount;
}
function trainingStep() {
  const dt = 1 / 90;
  clock = ++lab.frames / 90;
  if (lab.trial) dojo.step(dt);
  battleForms.tick(dt);
  if (p.species) speciesTraits.tick(dt);
  if (p.lineTrait) lineTraits.tick(dt);
  if (p.passive) tickPassive(dt);
  if (p.talent) familyKits.tick(dt);
  tickFX(dt);
  for (const key of ['inv', 'cd', 'ult', 'dragon', 'ball', 'trail']) p[key] -= dt;
  if (trainingRoute(lab.key)) {
    const x = p.x;
    p.moving = true;
    p.walk += dt;
    p.x = Math.sin(clock * 1.7) * 85;
    p.trainingWalked = (p.trainingWalked || 0) + Math.abs(p.x - x);
    p.angle = Math.cos(clock * 1.7) < 0 ? Math.PI : 0;
  }
  tickActions(dt);
  tickPose(p, dt);
  for (const e of en) {
    tickPose(e, dt);
    tickFoe(e);
    updateAilment(e, dt);
  }
  auto(nearest(p), dt);
  project(dt);
  if (lab.trial) return dojo.resolve();
  for (const e of en) {
    e.hp = e.max;
    e.x = e.practice.x;
    e.y = e.practice.y;
  }
}
function updateTrainingScore() {
  $('#labTime').textContent =
    lab.frames >= labSteps ? 'Concluído · 10 s' : clock.toFixed(1).replace('.', ',') + ' / 10 s';
  $('#labBar').style.width = clock * 10 + '%';
  $('#labDps').textContent = clock ? (lab.total / clock).toFixed(1).replace('.', ',') : '0';
  $('#labTotal').textContent = lab.total;
  $('#labStatus').textContent = lab.status;
  $('#labDirect').textContent = lab.total - lab.status;
  $('#labTargets').textContent = en
    .map((e) => 'Alvo ' + e.practice.index + ' · ' + e.practice.damage)
    .join('　　 ');
}
function trainFrame(dt) {
  if (lab.trial) return dojo.frame(dt);
  if (lab.frames >= labSteps) return;
  lab.bank += dt;
  while (lab.frames < labSteps && lab.bank + 1e-9 >= 1 / 90) {
    trainingStep();
    lab.bank -= 1 / 90;
  }
  playfield(lab.context);
  updateTrainingScore();
}
function paintTraining(g) {
  if (lab.trial) return dojo.paint(g);
  rect(g, -160, -96, 420, 174, '#579276');
  for (let i = 0; i < 12; i++) rect(g, -160 + i * 36, -96, 18, 174, '#72ac851f');
  for (let i = 0; i < 174; i++) {
    const x = Math.floor(seed(i, 27) * 420) - 160,
      y = Math.floor(seed(141, i) * 174) - 96;
    rect(g, x, y, 3, 2, '#255e563d');
    rect(g, x + 2, y - 1, 2, 1, '#aee99975');
  }
  g.strokeStyle = '#daf1ba94';
  g.lineWidth = 2;
  g.strokeRect(-130, -72, 360, 130);
  g.beginPath();
  g.moveTo(50, -72);
  g.lineTo(50, 58);
  g.stroke();
  g.beginPath();
  g.arc(50, -7, 43, 0, TAU);
  g.stroke();
  disk(g, 50, -7, 10, '#c2dfae');
  disk(g, 50, -7, 7, '#559470');
  for (const e of en) {
    const { x, y, index } = e.practice;
    oval(g, x, y + 10, 17, 7, '#eaf9c7aa');
    label(g, String(index), x + 17, y + 8, '#ffea85', 14, 2);
  }
}
