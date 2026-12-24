function info(key) {
  let k = starter % 3,
    l = p?.moves[key] || 0,
    boost = p?.item && p.form === 2;
  let list = {
    basic: [
      p ? skill() : base[k],
      ['leaf', 'flame', 'drop'][k],
      k,
      'Mais dano e disparos mais rápidos. No nível 4, lança um projétil extra.',
    ],
    orbit: [
      ['Leaf Tornado', 'Fire Spin', 'Whirlpool'][k],
      k === 1 ? 'star' : 'ring',
      k,
      l
        ? 'Adiciona um projétil à órbita e aumenta o dano.'
        : [
            'Duas folhas afiadas giram ao seu redor.',
            'Duas chamas giram ao seu redor e atingem quem se aproxima.',
            'Um redemoinho protege você com duas esferas de água.',
          ][k],
    ],
    ball: [
      ['Seed Bomb', 'Pyro Ball', 'Water Pulse'][k],
      'orb',
      k,
      l
        ? l < 3
          ? 'Mais uma esfera por lançamento e explosões mais fortes.'
          : 'Aumenta o dano das duas explosões.'
        : 'Lança uma esfera em arco. Ela explode no chão e quica até o próximo alvo.',
    ],
    trail: [
      ['Trailblaze', 'Flame Wheel', 'Aqua Ring'][k],
      ['leaf', 'ring', 'drop'][k],
      k,
      l
        ? 'O rastro dura mais e causa mais dano.'
        : 'Deixa um rastro de ' +
          ['espinhos', 'chamas', 'espuma'][k] +
          ' que fere os inimigos. Mantenha-se em movimento.',
    ],
    wisp: [
      'Will-O-Wisp',
      'flame',
      5,
      l
        ? 'As chamas ficam mais tempo no chão e os disparos causam mais dano.'
        : 'Deixa um fogo-fátuo que dispara sozinho contra inimigos próximos.',
    ],
    bolt: [
      'Thunderbolt',
      'star',
      6,
      l
        ? 'O raio salta mais uma vez e causa mais dano.'
        : 'Uma descarga elétrica salta entre três inimigos próximos.',
    ],
    ice: [
      'Icy Wind',
      'wing',
      2,
      l
        ? 'Mais cristais de gelo, com mais dano e menos tempo de recarga.'
        : 'Dispara cristais em todas as direções e reduz a velocidade dos inimigos atingidos.',
    ],
    dragon: [
      'Dragon Pulse',
      'beam',
      3,
      l ? 'Aumenta o dano do pulso em 13.' : 'Um pulso violeta atravessa até 12 inimigos em linha reta.',
    ],
    item: [
      items[k],
      ['seed', 'coal', 'drop'][k],
      k,
      'Na forma final, ' + base[k] + ' evolui para ' + finals[k] + '.',
    ],
    pull: ['Ímã de cristais', 'gem', 2, 'Atrai cristais e corações de mais longe.'],
    band: ['Muscle Band', 'ring', 6, 'Aumenta em 14% o dano de todos os golpes.'],
    speed: ['Passos leves', 'wing', 5, 'Aumenta a velocidade de movimento.'],
    guard: ['Casca dura', 'seed', 0, 'Aumenta a vida máxima e recupera 25 PV.'],
    hp: ['Vitalidade', 'heart', 4, 'Recupera 55 PV e aumenta a vida máxima em 15.'],
  };
  let [name, symbol, type, description] = list[key],
    passive = ['item', 'pull', 'band', 'speed', 'hp', 'guard'].includes(key);
  return { name, symbol, type, description, passive, lv: passive ? (key === 'hp' ? 0 : p[key] || 0) : l };
}
function tag(k) {
  return (
    '<em class="badge b' +
    k +
    '">' +
    ['GRASS', 'FIRE', 'WATER', 'DRAGON', 'POISON', 'FLYING', 'ITEM', 'GHOST', 'ELECTRIC', 'ICE'][k] +
    '</em>'
  );
}
function slot(key) {
  let a = info(key);
  return (
    '<span class="slot" title="' +
    a.name +
    '">' +
    icon(a.symbol, a.type) +
    (a.lv ? '<small>' + a.lv + '</small>' : '') +
    '</span>'
  );
}
function draft(initial) {
  mode = 'pick';
  chosen = 0;
  let m = p.moves,
    alts = ['ball', 'orbit', 'trail', 'dragon', 'wisp', 'bolt', 'ice'],
    fresh = Object.keys(m).length < 6 ? alts.filter((i) => !m[i]) : [],
    others = alts.filter((i) => m[i] && m[i] < 5),
    offerItem = p.lv >= 8 && !p.item;
  if (initial) opts = starter === 1 ? ['wisp', 'ball', 'trail'] : ['ball', 'orbit', 'trail'];
  else {
    let pool = ['band', 'pull', 'speed'].filter((i) => p[i] < 4);
    let support = offerItem ? 'item' : p.hp < p.max * 0.6 ? 'hp' : pickRandom([...pool, 'hp']);
    let main = p.lv % 3 === 1 && others.length ? pickRandom(others) : 'basic';
    let option = pickRandom(fresh);
    if (p.lv === 3 && fresh.includes('orbit')) option = 'orbit';
    if (p.lv === 5 && fresh.includes('dragon')) option = 'dragon';
    if (!option)
      option =
        pickRandom(others.filter((i) => i !== main)) ||
        (main !== 'basic' ? 'basic' : pickRandom(pool.filter((i) => i !== support)));
    if (!option) {
      option = 'hp';
      if (support === 'hp') support = 'guard';
    }
    opts = [main, option, support];
  }
  let s = initial ? monName() + ' · Escolha o 2º golpe' : monName() + ' chegou ao nível ' + p.lv + '!';
  panel(
    s,
    '<div class="picks">' +
      opts
        .map((key, i) => {
          let a = info(key),
            sub =
              key === 'item' || (key === 'basic' && !p.item)
                ? '<span class="recipe">' +
                  slot('basic') +
                  ' + ' +
                  slot('item') +
                  ' → ' +
                  finals[starter % 3] +
                  '</span>'
                : '';
          return (
            '<button class="pick" onpointerenter="highlight(' +
            i +
            ')" onclick="take(' +
            i +
            ')"><span class="index">' +
            (i + 1) +
            '</span>' +
            slot(key) +
            '<span class="desc"><strong>' +
            a.name +
            ' <small>' +
            (a.lv ? 'Nv. ' + (a.lv + 1) : key === 'hp' ? '+ PV' : 'NOVO!') +
            '</small></strong>' +
            a.description +
            sub +
            '</span>' +
            tag(a.passive ? 6 : ({ bolt: 8, ice: 9, wisp: 7 }[key] ?? a.type)) +
            '</button>'
          );
        })
        .join('') +
      '</div><div class="moves">Seus golpes ' +
      Object.keys(m).map(slot).join('') +
      '</div><div class="help">↑ ↓ escolher　 Enter confirmar　 1 – 3 atalho</div>',
    'offer',
  );
  highlight(0);
}
function highlight(i) {
  chosen = i;
  ui.querySelectorAll('.pick').forEach((b, j) => b.classList.toggle('highlight', j === i));
}
function take(i) {
  if (mode !== 'pick' || !opts[i]) return;
  let key = opts[i],
    a = info(key);
  if (key === 'guard') {
    p.max += 25;
    p.hp += 25;
  } else if (key === 'hp') {
    p.max += 15;
    p.hp = Math.min(p.hp + 55, p.max);
  } else if (key === 'item') p.item = 1;
  else if (a.passive) p[key]++;
  else p.moves[key] = (p.moves[key] || 0) + 1;
  resume();
  say(a.name + '  ·  ' + (a.passive ? 'Equipado' : 'Nv. ' + p.moves[key]), 1.15);
  burst(p.x, p.y, a.type, 24, 10);
}
let evolutionTime = 0;
function evolution() {
  evolutionTime = wall;
  mode = 'evo';
  panel(
    'Evolução!',
    '<canvas id="evolving" width="240" height="130"></canvas><h3>' +
      monName() +
      ' · Nv. ' +
      p.lv +
      '</h3><p>' +
      (p.item && p.form === 2
        ? base[starter % 3] + ' evoluiu para ' + skill() + '!'
        : 'Vida restaurada e um projétil extra por disparo.') +
      '</p><button class="go" onclick="resume()">Continuar ▶</button>',
  );
}
function panel(title, body, cls = '') {
  ui.className = 'overlay';
  ui.innerHTML = '<section class="panel ' + cls + '"><h2>' + title + '</h2>' + body + '</section>';
  pause.hidden = true;
  stick = null;
  ui.scrollTop = 0;
}
function resume() {
  mode = 'play';
  ui.innerHTML = '';
  ui.className = '';
  pause.hidden = false;
  stick = null;
  keys = {};
}
function hold() {
  if (mode === 'pause') return resume();
  if (mode !== 'play') return;
  mode = 'pause';
  panel(
    'Pausa',
    '<h3>' +
      monName() +
      ' · Nv. ' +
      p.lv +
      '　' +
      fmt(clock) +
      '</h3><p>' +
      biome.name +
      ' · ' +
      kills +
      ' derrotados · ' +
      modes[difficulty] +
      '</p><p>' +
      specialHint() +
      '</p><div class="moves">' +
      Object.keys(p.moves).map(slot).join('') +
      '</div><p>' +
      skill() +
      '　·　' +
      (p.item ? items[starter % 3] : 'Sem item evolutivo') +
      '</p><button class="go" onclick="resume()">Continuar ▶</button><p><button onclick="confirmExit()">Sair da partida</button></p>',
  );
}
function confirmExit() {
  mode = 'leave';
  panel(
    'Encerrar a partida?',
    '<p>O recorde de tempo fica salvo. Ao sair você perde os golpes e itens desta partida.</p><button onclick="resume()">Continuar</button> <button onclick="saveBest();menu()">Encerrar</button>',
  );
}
function saveBest() {
  if (clock > record) {
    record = Math.floor(clock);
    try {
      localStorage['bestSurvival' + difficulty] = record;
    } catch {}
  }
}
function end(won) {
  mode = won ? 'win' : 'lose';
  saveBest();
  panel(
    won ? 'Mewtwo foi derrotado!' : monName() + ' desmaiou',
    '<div class="score">' +
      icon(won ? 'star' : 'heart', won ? 6 : 4) +
      '<h3>' +
      modes[difficulty] +
      ' · ' +
      biome.name +
      '</h3></div><div class="stats"><span>Tempo<b>' +
      fmt(clock) +
      '</b></span><span>Nível<b>' +
      p.lv +
      '</b></span><span>Derrotados<b>' +
      kills +
      '</b></span><span>Chefes<b>' +
      defeated +
      '</b></span></div><div class="moves">' +
      Object.keys(p.moves).map(slot).join('') +
      '</div>' +
      (won
        ? '<p>Continue com seus golpes e itens. Arceus chega aos 20:00.</p><button class="go" onclick="continueEndless()">Modo sem fim ▶</button>'
        : '<p>Melhor tempo · ' +
          fmt(record) +
          '</p><button class="go" onclick="begin()">Tentar de novo ▶</button>') +
      '<p><button onclick="menu()">Escolher parceiro</button></p>',
  );
}
function menu() {
  mode = 'menu';
  pause.hidden = true;
  stick = null;
  keys = {};
  ui.className = 'menu';
  ui.innerHTML =
    '<header><div class="brand">POKÉ WORLD<span>S U R V I V O R S</span></div><h1>Escolha seu parceiro</h1><aside><button class="reel" title="Ver animações do parceiro" onclick="demoForm=0;demoAction=&quot;Walk&quot;;demo()">Animações</button><button title="Animações e créditos" aria-label="Animações e créditos" onclick="imports()">⚙</button><button aria-label="Como jogar" title="Como jogar" onclick="guide()">?</button></aside></header><section class="scroll"><div class="regions">' +
    regions
      .map(
        (name, j) =>
          '<div class="group"><div class="region"><span>' +
          (j + 1) +
          '</span> ' +
          name +
          '</div><div class="row">' +
          [0, 1, 2]
            .map((k) => {
              let i = j * 3 + k;
              return (
                '<button class="card type' +
                k +
                '" onclick="choose(' +
                i +
                ')" ondblclick="begin()"><canvas width=112 height=110></canvas><strong>' +
                names[i] +
                '</strong><div>' +
                tag(k) +
                (i === 0 ? tag(4) : i === 18 ? tag(5) : '') +
                '</div></button>'
              );
            })
            .join('') +
          '</div></div>',
      )
      .join('') +
    '</div></section><footer><div class="tally"></div><button id="confirm" class="go" onclick="begin()"></button><div class="difficulty" role="group" aria-label="Dificuldade">' +
    modes.map((n, i) => '<button onclick="setDifficulty(' + i + ');this.blur()">' + n + '</button>').join('') +
    '</div></footer>';
  setDifficulty(difficulty);
  choose(starter, true);
}
function choose(i, scroll = false) {
  starter = i;
  ui.querySelectorAll('.card').forEach((el, n) => {
    el.classList.toggle('active', n === i);
    el.setAttribute('aria-pressed', n === i);
  });
  $('#confirm').textContent = 'Ir com ' + names[i] + '  ▶';
  if (scroll) ui.querySelectorAll('.card')[i].scrollIntoView({ block: 'nearest' });
}
function specialHint() {
  return starter === 1
    ? 'Flare Blitz · Avance na direção do movimento e exploda na chegada. Recarga de 8 s.'
    : specials[starter % 3] + ' · Rajada em todas as direções. Recarga de 18 s.';
}
function guide() {
  mode = 'guide';
  panel(
    'Guia do treinador',
    '<p>Ande com WASD, setas ou arrastando a tela. A mira é automática, mesmo quando você corre para longe. Use Espaço ou toque no ícone dourado para o especial. Esc ou P pausa.</p><p>' +
      specialHint() +
      '</p><p>Recolha cristais, desvie das áreas vermelhas e explore oito biomas. Um chefe aparece a cada 2 min e 30 s. Derrote Mewtwo aos 15 min para liberar o modo sem fim.</p><p>' +
      names[starter] +
      ' → ' +
      second[starter] +
      ' (Nv. 14) → ' +
      third[starter] +
      ' (Nv. 28)</p><h3>' +
      base[starter % 3] +
      ' + ' +
      items[starter % 3] +
      ' na forma final → ' +
      finals[starter % 3] +
      '</h3><button class="go" onclick="menu()">Voltar</button>',
  );
}
function imports() {
  mode = 'import';
  panel(
    'Animações e créditos',
    '<p id="status">' +
      (loaded || creditLine) +
      '</p><p>Para trocar as animações, escolha um ZIP ou uma pasta com os diretórios numerados de SpriteCollab. O jogo lê os arquivos localmente.</p><div class="row mid"><button onclick="zip.click()">Abrir ZIP</button><button onclick="files.click()">Abrir pasta</button></div><p class="help">Poké World Survivors · Projeto fã gratuito e não oficial.<br>Fonte Jersey 10 · Soft Type. Descompactação com fflate.</p><button onclick="credits()">Créditos de arte</button> <button onclick="menu()">Voltar</button>',
  );
}
function credits() {
  mode = 'credits';
  panel('Créditos de arte', '<div class="creditList"></div><button onclick="imports()">Voltar</button>');
  $('.creditList').textContent = artistText;
}
function keydown(e) {
  if (e.target === files || e.target === zip || e.ctrlKey || e.metaKey || e.altKey) return;
  let k = e.key.toLowerCase();
  keys[k] = true;
  if (e.repeat) {
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
    return;
  }
  if (k === 'enter' && e.target.tagName === 'BUTTON' && !e.target.matches('.card,.pick,#pause')) return;
  if (k === ' ' && e.target.tagName === 'BUTTON' && mode !== 'play') return;
  let cols = innerWidth <= 640 ? 3 : innerWidth <= 920 ? 6 : 9;
  if (mode === 'menu') {
    if (k === 'v') demo();
    let d = { arrowleft: -1, arrowright: 1, arrowup: -cols, arrowdown: cols }[k];
    if (d) choose((starter + d + 27) % 27, true);
    if (k === 'enter') begin();
  } else if (mode === 'pick') {
    if (['1', '2', '3'].includes(k)) take(+k - 1);
    else if (k === 'enter') take(chosen);
    else if (k === 'arrowup' || k === 'arrowdown') highlight((chosen + (k === 'arrowup' ? 2 : 1)) % 3);
  } else if (mode === 'play' || mode === 'pause') {
    if (k === 'p' || k === 'escape' || (k === 'enter' && mode === 'pause')) hold();
    if (k === ' ') superMove();
  } else if (k === 'escape') {
    if (mode === 'evo' || mode === 'leave') resume();
    else menu();
  } else if (k === 'enter') ui.querySelector('.go')?.click();
  if (k === 'enter' || k === ' ' || k.startsWith('arrow')) e.preventDefault();
}
window.addEventListener('keydown', keydown);
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
onblur = () => {
  keys = {};
  if (mode === 'play') hold();
};
world.onpointerdown = (e) => {
  if (mode !== 'play') return;
  let x = (e.clientX * W) / innerWidth,
    y = (e.clientY * H) / innerHeight;
  if (Math.hypot(x - specialX(), y - 37) < 24) return superMove();
  world.setPointerCapture(e.pointerId);
  stick = { x, y, dx: 0, dy: 0, id: e.pointerId };
};
world.onpointermove = (e) => {
  if (stick && e.pointerId === stick.id) {
    stick.dx = (e.clientX * W) / innerWidth - stick.x;
    stick.dy = (e.clientY * H) / innerHeight - stick.y;
  }
};
world.onlostpointercapture = (e) => {
  if (stick?.id === e.pointerId) stick = null;
};
