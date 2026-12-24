// Cada rodada usa o passo de combate de 1/90 s. Não gera XP, loot nem gravação.
let lab = null;
const labSteps = 900;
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
  if (playback || !['guide', 'menu'].includes(mode)) return;
  panel(
    'Campo de treino',
    '<div class="lab-controls"><label>Forma<select id="labForm">' +
      labOptions(
        [names, second, third].map((list, i) => [i, list[starter]]),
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
      '<div class="lab-stage"><canvas id="labArena" width="420" height="174" aria-label="Combate de treino"></canvas><div id="labTime"></div><div id="labBar"></div></div>' +
      '<div class="lab-score"><div><b id="labDps">0</b>Dano/s</div><div><b id="labTotal">0</b>Total</div><div><b id="labDirect">0</b>Direto</div><div><b id="labStatus">0</b>Estados</div></div>' +
      '<div id="labTargets"></div><div class="help" id="labTip"></div>' +
      '<div class="lab-actions"><button onclick="menu()">Sair</button><button id="labShift">Reposicionar</button><button class="go" id="labReset">Reiniciar</button></div>',
    'lab',
  );
  for (const input of ui.querySelectorAll('select')) input.onchange = () => resetTraining(input.id);
  $('#labReset').onclick = () => resetTraining();
  $('#labShift').onclick = () => resetTraining('shift');
  resetTraining('open');
}
function resetTraining(field = '') {
  const form = +$('#labForm').value;
  const wanted = $('#labMove').value;
  const count = +$('#labCount').value;
  const oldGear = $('#labGear').value;
  const layout = field === 'open' ? 0 : ((lab?.layout || 0) + (field === 'shift' ? 1 : 0)) % 3;
  begin(40152, true);
  for (let i = 1; i <= form; i++) {
    p.form = i;
    addFormStats();
  }
  p.id = aid();
  p.hp = p.max;
  p.lv = [1, 12, 28][form];
  p.moves = {};
  p.inv = 0;
  p.angle = 0;
  p.shiny = false;
  preload(p.id);
  resetProps();
  const choices = [];
  for (const key of learnableMoves()) {
    choices.push([key, info(key).name]);
    if (recipeItems[key] && (key !== 'basic' || form === 2)) choices.push([key + '*', '★ ' + resultName(key)]);
  }
  $('#labMove').innerHTML = labOptions(choices, wanted);
  const selected = $('#labMove').value;
  const key = selected.replace('*', ''),
    evolved = selected.endsWith('*');
  const rankSel = $('#labRank');
  rankSel.innerHTML = labOptions(
    Array.from({ length: evolved ? 5 : 8 }, (_, i) => [i + 1, i + 1]),
    wanted !== selected || field === 'labMove' ? 1 : rankSel.value,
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
    sel.parentElement.hidden = rank < level;
    sel.innerHTML = labOptions(forkChoices(key, level), sel.value);
    if (rank >= level) (p.mods[key] ??= []).push(sel.value);
  }
  ui.querySelector('.lab-paths').hidden = rank < 4;
  lab = { key, layout, frames: 0, bank: 0, total: 0, status: 0, context: $('#labArena').getContext('2d') };
  lab.context.imageSmoothingEnabled = false;
  const baseRadius =
    key === 'orbit'
      ? Math.round(57 * attackStats(key).area) + (hasPath('orbit', 'reach') ? 21 : 0) + (evolved ? 20 : 0)
      : key === 'spin'
        ? 32
        : 58;
  const radius = [baseRadius, 28, 112][layout];
  for (let i = 0; i < count; i++) {
    const target = spawnWild(false, 0, 1, 613, true);
    const x = key === 'trail' ? [0, -46, 46][i] : radius + (i && layout === 2 ? i * 33 : 0);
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
    (key === 'trail' ? 'Percurso automático' : ['Distância padrão', 'Curta distância', 'Em linha'][layout]) +
    ' · ' +
    (evolved
      ? 'Item da receita equipado'
      : key === 'basic' && form < 2
        ? 'Escolha a forma final para testar ' + resultName(key)
        : 'Sem clima ou bônus temporários');
  updateTrainingScore();
  playfield(lab.context);
}
function trainingHit(target, amount, status) {
  if (!target.practice) return;
  lab.total += amount;
  target.practice.damage += amount;
  if (status) lab.status += amount;
}
function trainingStep() {
  const dt = 1 / 90;
  clock = ++lab.frames / 90;
  tickFX(dt);
  for (const key of ['inv', 'cd', 'ult', 'dragon', 'ball', 'trail']) p[key] -= dt;
  if (lab.key === 'trail') {
    p.moving = true;
    p.walk += dt;
    p.x = Math.sin(clock * 1.7) * 85;
    p.angle = Math.cos(clock * 1.7) < 0 ? Math.PI : 0;
  }
  tickActions();
  tickPose(p, dt);
  for (const e of en) {
    tickPose(e, dt);
    tickFoe(e);
    updateAilment(e);
  }
  auto(nearest(p), dt);
  project(dt);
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
