function info(key) {
  if (key === 'fusion') return fusionInfo();
  let k = partners.element(key),
    l = mode === 'guide' ? 0 : p?.moves[key] || 0,
    boost = mode !== 'guide' && p?.evolved[key];
  let list = {
    basic: [
      mode !== 'guide' && p ? skill() : base[k],
      ['leaf', 'flame', 'drop'][k],
      k,
      !l
        ? [
            'Lança uma folha cortante que volta atravessando a horda.',
            'Lança uma brasa que pode incendiar o alvo.',
            'Um jato rápido atravessa os inimigos e pode empurrá-los.',
          ][k]
        : l === 1 || l === 4 || l === 7
          ? 'Dispara mais um projétil por ataque.'
          : 'Aumenta o dano e a velocidade de disparo.',
    ],
    orbit: [
      ['Leaf Tornado', 'Fire Spin', 'Whirlpool'][k],
      k === 1 ? 'star' : 'ring',
      k,
      l
        ? k === 2
          ? 'Melhora o redemoinho que desacelera os inimigos.'
          : 'Melhora as chamas que giram ao seu redor.'
        : [
            'Duas folhas afiadas giram ao seu redor.',
            'Duas chamas giram ao seu redor e atingem quem se aproxima.',
            'Um redemoinho causa dano e desacelera os inimigos ao seu redor.',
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
          ' ao andar. ' +
          ['Pode envenenar.', 'Pode queimar.', 'Pode empurrar e desacelerar.'][k],
    ],
    wisp: [
      'Will-O-Wisp',
      'flame',
      5,
      l
        ? 'As chamas ficam mais tempo no chão e os disparos causam mais dano.'
        : 'Deixa um fogo-fátuo que atira sozinho no inimigo mais próximo. Pode queimar.',
    ],
    bolt: [
      'Shock Wave',
      'star',
      6,
      l
        ? 'O raio salta mais uma vez e causa mais dano.'
        : 'Uma descarga salta entre até três alvos. A cada salto, perde 15% do dano.',
    ],
    ice: [
      'Ice Shard',
      'wing',
      2,
      l
        ? 'Mais cristais de gelo, com mais dano e menos tempo de recarga.'
        : 'Dispara cristais que perdem velocidade e ficam no chão. Eles podem desacelerar os inimigos.',
    ],
    dragon: [
      'Dragon Breath',
      'beam',
      3,
      l ? 'Fortalece o sopro de dragão.' : 'Um sopro curto se abre em leque e atravessa os inimigos.',
    ],
    item: [
      items[k],
      ['seed', 'coal', 'drop'][k],
      k,
      '+10% de dano do seu tipo. Permite evoluir ' + base[k] + '.',
    ],
    pull: ['Dowsing Machine', 'gem', 2, '+12 de alcance para atrair doces de XP e itens.'],
    band: ['Muscle Band', 'ring', 6, '+10% de dano em todos os golpes.'],
    speed: [
      'Quick Claw',
      'wing',
      5,
      specialKind() === 1
        ? '−8 p.p. na recarga dos golpes e −0,6 s no dash por nível. Dash máximo a cada 7 s.'
        : 'Reduz a recarga em 8 pontos percentuais. Abaixo de 70%, o bônus cai pela metade.',
    ],
    clay: ['Light Clay', 'coal', 5, '+12% na duração dos golpes.'],
    egg: ['Lucky Egg', 'seed', 6, '+10% de experiência por doce.'],
    hp: ['Oran Berry', 'heart', 4, 'Recupera 40 PV.'],
  };
  const custom = techniques[key];
  if (custom) list[key] = [custom.name, custom.icon, custom.k, custom.text];
  let [name, symbol, type, description] = list[key] || trinkets[key],
    passive = gear.includes(key) || key === 'hp';

  if (boost) {
    name = resultName(key);
    description = technique(key);
  }
  if (!passive && typeof moveIcons !== 'undefined') symbol = moveIcons.symbol(key, boost, type, symbol);
  if (key === 'dex_coreEnforcer' && mode !== 'guide' && p?.apex?.active?.id === 'zygarde') {
    name = 'Nihil Light';
    description = 'Um feixe de luz por grupo atravessa barreiras e desacelera os inimigos. Cada feixe acerta uma vez por alvo.';
  }
  return { name, symbol, type, description, passive, lv: passive ? (key === 'hp' ? 0 : p?.[key] || 0) : l };
}
function tag(k) {
  return '<em class="badge b' + k + '">' + tags[k] + '</em>';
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
function evolutionIcon(key) {
  const a = info(key);
  const symbol = moveIcons.symbol(key, true, a.type, a.symbol);
  return icon(symbol, a.type);
}
function evolutionSlot(key) {
  return '<span class="slot" title="' + resultName(key) + '">' + evolutionIcon(key) + '</span>';
}
function openBall() {
  sfx('open', 120);
  const card = ballCard();
  const item = info(card.key);
  if (card.key !== 'hp' && !levelOf(card.key)) {
    offer = { cards: [card], prize: true, ball: true, title: 'Poké Ball · Aceitar ' + item.name + '?' };
    renderOffer();
    return;
  }
  applyCard(card);
  const title = card.evolve ? resultName(card.key) : item.name;
  say('Poké Ball · ' + title + (card.key === 'hp' || card.evolve ? '' : ' Nv. ' + levelOf(card.key)), 1.7);
  burst(p.x, p.y, 6, 29, 14);
}
function passBall() {
  if (mode === 'pick' && offer.ball) {
    recordAction('passBall');
    const key = offer.cards[0].key;
    if (gear.includes(key) && canReplace(key)) restItem(key);
    if (offer.lesson) {
      const search = offer.search;
      mode = 'play';
      hold();
      const list = ui.querySelector('.lessons');
      if (list) {
        list.open = true;
        if (search) {
          list.querySelector('input').value = search[0];
          list.querySelector('select').value = search[1];
          filterMoves(list);
        }
        list.scrollIntoView({ block: 'nearest' });
      }
      return;
    }
    resume();
  }
}
function draft(initial = false, prize = false, previous = []) {
  offer = rollOffer(initial, prize, previous);
  if (prize) offer.title = p.prizeTitles?.shift();
  if (offer.cards.length === 1 && offer.cards[0].key === 'hp') {
    applyCard(offer.cards[0]);
    say('Oran Berry · Cura');
    if (mode !== 'play') resume();
    return;
  }
  renderOffer();
}
function rankText(card) {
  let { key, gain, free } = card;
  if (card.evolve) return 'EVOLUÇÃO';
  if (canReplace(card.key)) return 'TROCAR';
  if (key === 'hp') return '+ PV';
  if (free) return '✦ SHINY · GRÁTIS';
  if (unlockAt(card)) return (gain === 2 ? 'RARA +2 · ' : '') + 'NV. ' + unlockAt(card) + ' · ESCOLHA';
  if (gain === 2) return 'RARA · +2 NV.';
  return levelOf(key) ? 'Nv. ' + (levelOf(key) + gain) + ' / ' + capFor(key) : 'NOVO!';
}
function skipChoice() {
  if (mode !== 'pick' || !p.skips || offer.branch || offer.initial || offer.prize) return;
  recordAction('skipChoice');
  p.skips--;
  resume();
  advanceLevel();
}
function canRemoveMove(key) {
  return (
    rifts.time >= 600 && key !== opening() && key !== 'fusion' && p.moves[key] && Object.keys(p.moves).length > 1
  );
}
function removeMove(key) {
  if (mode !== 'pause' || !canRemoveMove(key)) return;
  recordAction('removeMove', key);
  forget(key);
  resume();
  hold();
}
function renderOffer() {
  mode = 'pick';
  chosen = 0;
  opts = offer.cards.map((c) => c.key);
  let m = p.moves;
  let s = offer.initial
    ? monName() + ' · Escolha o 2º golpe'
    : offer.prize
      ? offer.title || 'Carta de recompensa'
      : monName() + ' chegou ao nível ' + p.lv + '!';

  panel(
    s,
    '<div class="picks">' +
      opts
        .map((key, i) => {
          let card = offer.cards[i],
            a = info(key),
            sub = card.evolve ? '' : recipeLine(key);
          if (card.evolve) {
            a.name += ' → ' + resultName(key);
            a.description = technique(key) + '<small class="delta">' + cardChange(card) + '</small>';
            if (p.mods[key]?.length)
              sub = '<small class="delta">' +
                (moveDrain(key) ? 'Só a drenagem é mantida.' : 'Substitui as especializações.') + '</small>';
          }

          if (!card.evolve && unlockAt(card)) {
            const names = forkChoices(key, unlockAt(card));
            a.description = 'Escolha entre ' + names[0][1] + ' e ' + names[1][1] + '.';
          } else if (!card.evolve && p.evolved[key]) {
            a.description = 'Aprimora ' + a.name + '. ' + a.description;
          }
          if (!a.passive && !card.evolve && !unlockAt(card) && a.lv) {
            a.description = cardChange(card) || a.description;
          }
          return (
            '<button class="pick ' +
            (card.evolve ? 'upgrade' : card.free ? 'shiny' : card.gain === 2 ? 'rare' : '') +
            '" onpointerenter="highlight(' +
            i +
            ')" onclick="take(' +
            i +
            ')"><span class="index">' +
            (i + 1) +
            '</span>' +
            (card.evolve ? evolutionSlot(key) : slot(key)) +
            '<span class="desc"><strong>' +
            plans.card(card) + a.name +
            ' <small>' +
            rankText(card) +
            '</small></strong>' +
            a.description +
            sub +
            '</span>' +
            tag(a.passive ? 6 : (techniques[key]?.tag ?? { bolt: 8, ice: 9, wisp: 1 }[key] ?? a.type)) +
            '</button>'
          );
        })
        .join('') +
      '</div><div class="moves">Seus golpes ' +
      Object.keys(m).map(slot).join('') +
      '</div>' +
      '<div class="offer-actions">' + fusionButton() +
      (offer.ball ? '<button onclick="passBall()"><span class="key-tip">Esc · </span>' + (offer.lesson ? 'Voltar ao tutor' : 'Deixar passar') + '</button>' : '') +
      (p.banishes && !offer.initial && !offer.prize
        ? '<button class="redraw" id="banish" onclick="banishCard()"></button>'
        : '') +
      (p.skips && !offer.initial && !offer.prize
        ? '<button class="redraw" onclick="skipChoice()">Pular (' + p.skips + ')</button>'
        : '') +
      (p.rerolls && !offer.initial && !offer.prize
        ? '<button class="redraw" onclick="reroll()"><span class="key-tip">R · </span>Trocar cartas (' + p.rerolls + ')</button>'
        : '') +
      '</div><div class="help">↑ ↓ escolher　 Enter confirmar　 1 – 3 atalho</div>',
    'offer level-panel',
  );
  highlight(0);
}
function highlight(i) {
  if (i !== chosen) sfx('move', 70);
  chosen = i;
  const forgetBtn = ui.querySelector('#banish');
  if (forgetBtn) {
    const c = offer.cards[i];
    forgetBtn.hidden = !c || c.evolve || c.key === 'hp';
    if (!forgetBtn.hidden)
      forgetBtn.innerHTML = '<span class="key-tip">F · </span>Esquecer ' + info(c.key).name +
        '<span class="key-tip"> nesta partida</span> (' + p.banishes + ')';
  }
  ui.querySelectorAll('.pick').forEach((b, j) => b.classList.toggle('highlight', j === i));
}
function take(i, fromTrade = false) {
  if (mode !== 'pick' || !opts[i]) return;
  if (!fromTrade) {
    sfx('select');
    recordAction('take', i);
  }
  if (!offer.branch && canReplace(offer.cards[i].key)) return swapPrompt(i);
  let choice;
  if (offer.branch) {
    choice = offer.branch.options[i][0];
    i = offer.branch.i;
    delete offer.branch;
  } else if (unlockAt(offer.cards[i])) return selectPath(i);
  let card = offer.cards[i],
    key = card.key,
    a = info(key);
  if (!card.free)
    for (const c of offer.cards) if (c !== card && gear.includes(c.key) && canReplace(c.key)) restItem(c.key);
  applyCard(card, choice);
  if (offer.tuition != null) oddities.enroll(offer.tuition);
  if (offer.lesson) p.lessons = (p.lessons || 0) + 1;
  if (card.free) {
    offer.cards = remainingChoices(offer.cards, i);
    renderOffer();
    return;
  }
  resume();
  if (advanceLevel()) return;
  if (card.evolve) {
    say(resultName(key) + ' aprendido!', 2);
    burst(p.x, p.y, a.type, 86, 35);
    return;
  }
  say(key === 'hp' ? 'Oran Berry · Cura' : a.name + ' · Nv. ' + levelOf(key), 1.15);
  burst(p.x, p.y, a.type, 24, 10);
}
let evolutionTime = 0;

function evolution() {
  evolutionTime = wall;
  mode = 'evo';
  panel(
    partners.awake(starter, p.form) ? 'Despertar!' : 'Evolução!',
    '<canvas id="evolving" width="240" height="130"></canvas><h3>' +
      monName() +
      ' · Nv. ' +
      p.lv +
      '</h3><p>' +
      formSummary() +
      '<br>' +
      newlyLearned() +
      '<br>Tutor de golpes · +1 aula na pausa' +
      (partners.finalForm() ? '<br>Especial · ' + specialName(p.form) : '') +
      '</p><button class="go" onclick="afterEvolution()">Continuar ▶</button>',
    'evolution-panel',
  );
}
function panel(title, body, cls = '') {
  ui.className = 'overlay';
  ui.innerHTML = '<section class="panel ' + cls + '"><h2>' + title + '</h2>' + body + '</section>';
  // Um toque que terminou o movimento não deve aceitar uma carta recém-aberta.
  if (mode === 'passive' || (mode === 'pick' && offer.ball)) {
    const releasedAt = performance.now() + 650;
    ui.firstElementChild.addEventListener(
      'click',
      (event) => {
        if (event.pointerType === 'touch' && performance.now() < releasedAt) event.stopPropagation();
      },
      true,
    );
  }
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
function buildRow(key) {
  if (key === 'fusion') return fusionRow();
  const a = info(key),
    evo = p.evolved[key],
    item = recipeItems[key];
  const choices = (p.mods[key] || [])
    .map((id, i) => forkChoices(key, i === 0 ? 4 : 7).find((f) => f[0] === id)?.[1])
    .filter(Boolean);
  if (evo && moveDrain(key)) choices.push('Drenagem de ' + Math.round(100 * moveDrain(key)) + '%');
  let detail = !item
    ? (key === opening() ? 'Assinatura · ' : '') + a.lv + '/' + capFor(key) +
      (capFor(key) === 5 ? ' · Especialização no Nv. 4' : ' · Especializações')
    : evo
      ? '★ Evoluído · ' + (a.lv - 7) + '/5'
      : readyFor(key)
        ? 'Evolução pronta'
        : a.lv +
          '/8 + ' +
          info(item).name +
          (p[item] ? ' ✓' : '') +
          (key === 'basic' && !partners.finalForm() ? ' + ' + partners.stage(starter, 2) : '') +
          ' → ' +
          resultName(key);
  return (
    '<div class="build-row">' +
    slot(key) +
    '<div><b>' +
    a.name +
    '</b><small class="' +
    (readyFor(key) || evo ? 'owned' : '') +
    '">' +
    detail +
    '</small>' +
    (choices.length ? '<small>' + choices.join(' · ') + '</small>' : '') +
    '</div>' +
    (canRemoveMove(key)
      ? `<button class="move-out" onclick="if(this.dataset.armed)removeMove('${key}');else{this.dataset.armed=1;this.innerText='Confirmar'}">Esquecer</button>`
      : '') +
    '</div>'
  );
}
function hold() {
  if (mode === 'pause') return resume();
  if (mode !== 'play') return;
  mode = 'pause';
  const gearList = gear.filter((k) => p[k]);
  const progress = p.everstone
    ? 'Everstone · forma inicial mantida'
    : partners.finalForm()
      ? 'Forma final'
      : 'Próxima forma · ' + partners.stage(starter, p.form + 1) + ' · ' + partners.requirement(starter, p.form + 1);
  panel(
    (rush.active ? 'Anéis de Hoopa · ' : daily.badge()) + 'Pausa · ' + fmt(rifts.time),
    '<div class="panel-scroll"><h3>' +
      monName() +
      ' · Nv. ' +
      p.lv +
      ' · ' +
      Math.floor(p.xp) +
      ' / ' +
      needXP() +
      ' XP</h3><div class="next">' +
      progress +
      ' · Semente ' +
      mapSeed +
      '</div>' +
      '<p>' +
      biome.name +
      ' · ' +
      kills +
      ' derrotados · ' +
      modes[difficulty] +
      '</p>' +
      '<div class="next">PV ' +
      Math.max(Math.ceil(p.hp), 0) +
      ' / ' +
      p.max +
      ' · Defesa ' +
      (p.armor + p.vest) +
      (p.left || p.recovery
        ? ' · Cura ' + ((p.recovery + 0.3 * p.left) * rules().heal).toFixed(1).replace('.', ',') + ' PV/s'
        : '') +
      '</div>' +
      (p.outbreak
        ? '<div class="next">Surto de ' + journalName(p.outbreak) + (p.honey ? ' · Honey' : '') + '</div>'
        : '') +
      (p.expedition
        ? '<div class="next">Ovos encontrados · ' +
          p.expedition.found +
          '/2 · Passos ' +
          Math.floor(p.expedition.distance / (16 * unitScale)) +
          '</div>'
        : '') +
      curses.summary() +
      familyKits.summary() +
      lessonMenu() +
      gameSound.controls() +
      activeStats() +
      passiveRow() +
      speciesTraits.summary() +
      lineTraits.summary() +
      fusionButton() +
      '<div class="build-grid">' +
      Object.keys(p.moves).map(buildRow).join('') +
      '</div>' +
      (gearList.length
        ? '<div class="held">' +
          gearList.map((k) => '<span>' + slot(k) + info(k).name + '</span>').join('') +
          '</div>'
        : '') +
      '<p>' +
      uniqueSpecials.manualRow() + battleForms.summary() + specialHint() +
      (sky ? '<br>' + sky.tip : '') +
      '</p></div><div class="row mid"><button onclick="confirmExit()">Sair</button><button class="expand-game">Tela cheia</button><button class="go" onclick="resume()">Continuar ▶</button></div>',
    'build-panel',
  );
}
function confirmExit() {
  mode = 'leave';
  panel(
    'Encerrar a partida?',
    '<p>' + (rush.active ? 'O progresso dos anéis será perdido.' : daily.notice()) + ' Ao sair você perde os golpes e itens desta partida.</p><button onclick="resume()">Continuar</button> <button onclick="saveBest();finishTape(false);journalEnd(false);camp.finish(false);daily.finish(false, true);menu()">Encerrar</button>',
  );
}
function saveBest() {
  if (daily.active || !progressAllowed()) return;
  if (clock > record) {
    record = Math.floor(clock);
    try {
      localStorage['bestSurvival' + difficulty] = record;
    } catch {}
  }
}
function end(won) {
  mode = won ? 'win' : 'lose';
  finishTape(won);
  journalEnd(won);
  const deposit = camp.finish(won);
  daily.finish(won);
  const cause = !won && p.recentHits?.at(-1)?.source;
  saveBest();
  panel(
    won ? 'Mewtwo foi derrotado!' : monName() + ' desmaiou',
    '<div class="result-info"><div class="score">' +
      icon(won ? 'star' : 'heart', won ? 6 : 4) +
      '<h3>' +
      daily.badge() + modes[difficulty] +
      ' · ' +
      biome.name +
      '</h3></div>' +
      (cause ? '<div class="next">Último acerto · <strong class="last-hit" style="color:#ffad87"></strong></div>' : '') +
      '<div class="stats"><span>Tempo<b>' +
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
      (deposit
        ? '<p>Base · +₽ ' +
          deposit.pay +
          (deposit.eggs ? ' · Ovos +' + deposit.eggs : '') +
          ' · ' +
          deposit.captures +
          ' novas capturas · ' +
          deposit.ready +
          ' missões prontas</p>'
        : '') +
      (won
        ? '<p>Continue com seus golpes e itens. Arceus chega a partir de 20:00.</p>'
        : daily.active ? '' : '<p>Melhor tempo · ' + fmt(record) + '</p>') +
      daily.summary() +
      '</div><div class="result-actions">' +
      (won
        ? '<button class="go" onclick="continueEndless()">Modo sem fim ▶</button>'
        : daily.active ? daily.retry() : '<button class="go" onclick="begin()">Tentar de novo ▶</button>') +
      '<p><button onclick="openCamp()">Base</button> <button onclick="startPlayback()">Assistir replay</button> <button onclick="menu()">Escolher parceiro</button></p></div>',
    'result-panel',
  );
  if (cause) ui.querySelector('.last-hit').textContent = cause;
}
function menu() {
  rush.leave();
  daily.restore();
  lab = null;
  mode = 'menu';
  pause.hidden = true;
  stick = null;
  keys = {};
  ui.className = 'menu';
  ui.innerHTML =
    '<header><div class="brand">POKÉ WORLD<span>S U R V I V O R S</span></div><h1>Escolha seu parceiro</h1><aside><button class="reel journal-menu" title="Diário e Pokédex (J)" onclick="openJournal()">Diário</button><button class="reel learn" title="Golpes e evoluções" aria-label="Golpes e evoluções" onclick="learnGuide()">Golpes</button><button class="reel modes-entry" title="Desafio, Arena, Anéis e treino" onclick="openCamp(4)">Modos</button><button class="reel camp-entry" title="Base e melhorias (B)" onclick="openCamp()">Base</button><button title="Animações e créditos" aria-label="Animações e créditos" onclick="imports()">⚙</button><button aria-label="Como jogar" title="Como jogar" onclick="guide()">?</button></aside></header><section class="scroll"><div class="regions">' +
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
    modes
      .map((n, i) => '<button onclick="setDifficulty(' + i + ');this.blur()">' + n + '</button>')
      .join('') +
    '</div></footer>';
  setDifficulty(difficulty);
  partners.mount();
  choose(starter, true);
}
function choose(i, scroll = false) {
  if (!partners.allowed(i)) return;
  partners.highlight(i);
  if (starter !== i) sfx('move', 70);
  starter = i;
  ui.querySelectorAll('.card').forEach((el, n) => {
    el.classList.toggle('active', n === i);
    el.setAttribute('aria-pressed', n === i);
  });
  $('.learn').title = 'Golpes de ' + partners.title(i) + ' (G)';
  $('#confirm').textContent = 'Ir com ' + partners.title(i) + (camp.data.looks[partners.dex(i)] === 1 ? ' ★' : '') + '  ▶';
  if (scroll) ui.querySelectorAll('.card')[i]?.scrollIntoView({ block: 'nearest' });
}

function learnGuide() {
  mode = 'guide';
  const rows = partners.family().sets
    .map((set, i) => {
      const id = partners.dex(starter, i);
      return (
        '<section class="form-block" data-group="natural"><h3><canvas width="48" height="48" data-dex="' +
        id +
        '"></canvas>' +
        partners.stage(starter, i) +
        '<small>' +
        partners.requirement(starter, i) +
        '</small></h3><div class="learnset">' +
        (!set.length ? '<small>Despertar · mantém os golpes e fortalece os atributos.</small>' : '') +
        set
          .map((key) => {
            let a = info(key),
              held = recipeItems[key];
            let detail = held
              ? info(held).name + (key === 'basic' ? ' + forma final' : '') + ' → ' + evolutionIcon(key) + ' ' + resultName(key)
              : 'Especializações nos níveis 4 e 7';
            return (
              '<details data-move="' + a.name + ' ' + tags[moveType(key)] + ' ' +
              (held ? resultName(key) : '') + '"><summary>' +
              icon(a.symbol, a.type) +
              '<span>' +
              (key === opening() ? '★ ' : '') +
              a.name +
              '</span></summary><div>' +
              a.description +
              '<br><strong>' +
              detail +
              '</strong></div></details>'
            );
          })
          .join('') +
        '</div></section>'
      );
    })
    .join('');
  panel(
    'Golpes de ' + partners.title(starter),
    '<button onclick="openTraining()" class="lab-launch">T · Treinar golpes por 10 s</button><div class="panel-scroll"><div class="guide-tip">PV ' +
      (100 + partners.family().health) +
      ' · Ataque ' +
      (100 + partners.family().power) +
      '% · Velocidade ' +
      (68 + partners.family().speed) +
      '<br>' + (partners.isLegend() ? 'Inata' : 'Habilidades') + ' · ' +
      passiveOptions().map(id => abilityBook[id].name).join(' / ') +
      '<br>★ Golpe inicial · Abra um golpe para ver sua receita.</div>' +
      '<div class="move-list">' + moveFilters(groupedMoves(partners.otherMoves()), partners.otherMoves().length + partners.family().sets.flat().length, true) +
      rows + extraGuide() + '</div>' +
      '<p>Especial · ' +
      [...new Set(Array.from({ length: partners.maxForm() + 1 }, (_, f) => specialName(f)))].join(' → ') +
      '<br><small>' +
      (specialHint().split(' · ')[1] || specialHint()) +
      '</small>' +
      '</p></div><button class="go" onclick="menu()">Voltar</button>',
    'learn-panel',
  );
  for (const c of ui.querySelectorAll('[data-dex]')) preload(+c.dataset.dex);
}
function guide() {
  mode = 'guide';
  panel(
    'Guia do treinador',
    '<div class="panel-scroll"><p>Ande com WASD, setas ou arrastando a tela. A mira é automática, mesmo quando você corre para longe. Use Espaço ou toque no ícone dourado para o especial. Esc ou P pausa.</p><p>Use M ou toque no minimapa para marcar um destino. Entre nas casas e fique meio segundo perto do baú ou do kit médico. Cada casa dá uma recompensa por partida. Defenda um farol por 7 s para ganhar uma carta e mais uma troca.</p><p>' +
      specialHint() +
      '</p><p>Chuva favorece Água e sol forte favorece Fogo. Neve e areia podem tirar PV até restarem 30%. O clima muda conforme o bioma. Altares dão bônus prolongados. Fontes curam. Defenda a arca por 3 s para ganhar uma Poké Ball. Entre chefes, procure as missões no mapa.</p><p>Recolha doces de XP, desvie das áreas vermelhas e explore oito biomas. O primeiro chefe aparece aos 2 min e 30 s. Derrote Mewtwo aos 15 min para liberar o modo sem fim.</p><p>' +
      Array.from({ length: partners.maxForm() + 1 }, (_, f) =>
        partners.stage(starter, f) + (f ? ' (' + partners.requirement(starter, f) + ')' : '')
      ).join(' → ') +
      '</p><p>Lendários e Ultra vão até o nível 5 e ganham uma especialização no 4. Os demais golpes básicos oferecem escolhas nos níveis 4 e 7. Cartas raras dão dois níveis. Cartas shiny permitem uma escolha extra. Use R para trocar as cartas. Para evoluir um golpe, chegue ao nível 8 e equipe o item indicado.</p><p>' +
      (partners.isLegend() ? 'Habilidade inata desde o começo.' : 'No nível ' + firstEvolution() + ', escolha uma habilidade.') +
      ' Com dois golpes compatíveis no nível 8 ou evoluídos, use U ou a pausa para conferir a fusão. Você só pode confirmar uma por partida.</p><p>Na seleção, T abre o treino de 10 s e J abre o diário. Depois da partida, assista ao replay ou repita a semente.</p></div><div class="row mid"><button onclick="learnGuide()">Golpes e receitas</button> <button class="go" onclick="menu()">Voltar</button></div>',
    'guide-panel',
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
  if (mode === 'camp' && $('#roomScene')) return room.input(e);
  if (e.target.type === 'search' || e.target.closest?.('.move-filters')) {
    if (e.key === 'Escape') e.target.blur();
    return;
  }
  if (e.target.type === 'range' && e.key !== 'Escape') return;
  if (mode === 'training') {
    if (lab.trial && dojo.keydown(e)) return;
    if (e.key === 'Escape') menu();
    return;
  }
  if (mode === 'mobile' || mode === 'camp') {
    if (e.key === 'Escape') mode === 'mobile' ? openCamp(4) : menu();
    return;
  }
  if (mode === 'journal') {
    if (e.key === 'Escape') menu();
    return;
  }
  if (playback) return filmKey(e);
  if (e.target === files || e.target === zip || e.ctrlKey || e.metaKey || e.altKey) return;
  let k = e.key.toLowerCase();
  keys[k] = true;
  if (e.repeat) {
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
    return;
  }
  if (k === 'enter' && e.target.tagName === 'BUTTON' && !e.target.matches('.card,.pick,#pause')) return;
  if (k === ' ' && e.target.tagName === 'BUTTON' && mode !== 'play') return;
  if (curses.key(k)) {
    e.preventDefault();
    return;
  }
  if (perkKeys(k)) {
    e.preventDefault();
    return;
  }
  let cols = innerWidth <= 640 ? 3 : innerWidth <= 920 ? 6 : 9;
  if (mode === 'menu') {
    if (k === 'b') openCamp();
    if (k === 'j') openJournal();
    if (k === 't') openTraining();
    if (k === 'v') demo();
    if (k === 'g') learnGuide();
    let d = { arrowleft: -1, arrowright: 1, arrowup: -cols, arrowdown: cols }[k];
    if (d) choose((starter + d + 27) % 27, true);
    if (k === 'enter') begin();
  } else if (mode === 'pick') {
    if (k === 'escape' && offer.ball && !offer.branch) passBall();
    else if (k === 'f') banishCard();
    else if (k === 'escape' && offer.branch) backToCards();
    else if (k === 'r' && !offer.branch) reroll();
    else if (['1', '2', '3'].includes(k)) take(+k - 1);
    else if (k === 'enter') take(chosen);
    else if (k === 'arrowup' || k === 'arrowdown')
      highlight((chosen + (k === 'arrowup' ? opts.length - 1 : 1)) % opts.length);
  } else if (mode === 'play' || mode === 'pause') {
    if (k === 'p' || k === 'escape' || (k === 'enter' && mode === 'pause')) hold();
    if (k === 'm') openMap();
    if (k === ' ') superMove();
    if (mode === 'play' && k === 'shift') uniqueSpecials.trigger();
    if (mode === 'play' && (k === 'e' || k === 't' || k === 'q')) battleForms.activate(k === 'e' ? 0 : k === 't' ? 1 : 2);
  } else if (mode === 'map') {
    if (['m', 'escape', 'enter'].includes(k)) resume();
  } else if (k === 'escape') {
    if (mode === 'evo') afterEvolution();
    else if (mode === 'swap') cancelSwap();
    else if (mode === 'leave') resume();
    else menu();
  } else if (k === 'enter') ui.querySelector('.go')?.click();
  if (k === 'enter' || k === ' ' || k.startsWith('arrow')) e.preventDefault();
}
window.addEventListener('keydown', keydown);
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
onblur = () => {
  if (playback) {
    if (!playback.paused) toggleFilm();
    return;
  }
  keys = {};
  if (mode === 'play') hold();
};
// Distâncias em pixels CSS para manter a mesma resposta em qualquer densidade.
const stickDeadZone = 5,
  stickReach = 31;
world.onpointerdown = (e) => {
  if (playback) return;
  if (mode !== 'play') return;
  const bounds = world.getBoundingClientRect();
  let x = ((e.clientX - bounds.left) * W) / bounds.width,
    y = ((e.clientY - bounds.top) * H) / bounds.height;
  const scale = touchSkill?.hudScale || 1;
  const fx = (x - (touchSkill?.panelX || 0)) / scale,
    fy = (y + (touchSkill?.bottom || 0) - H) / scale;
  if (p.fusionAvailable && !p.fusion && fx >= 121 && fx <= 190 && fy >= -95 && fy <= -67)
    return openFusions();
  if (radarHit(x, y)) return openMap();
  if (battleForms.tap(x, y)) return;
  if (
    touchSkill
      ? Math.hypot(x - touchSkill.x, y - touchSkill.y) <= touchSkill.r * 1.22
      : Math.hypot(x - specialX(), y - 37) < 24
  )
    return superMove();
  if (stick?.id != null) return;
  const anchor = e.pointerType === 'touch' && touchSkill?.anchor;
  if (anchor && x > W / 2 !== touchSkill.stickRight) return;
  world.setPointerCapture(e.pointerId);
  stick = { x, y, dx: 0, dy: 0, id: e.pointerId };
  if (touchSkill && e.pointerType === 'touch') {
    stick.unit = W / bounds.width;
    stick.strength = 0;
    if (anchor) {
      stick.x = anchor.x;
      stick.y = anchor.y;
      world.onpointermove(e);
    }
  }
};
world.onpointermove = (e) => {
  if (stick && e.pointerId === stick.id) {
    const bounds = world.getBoundingClientRect();
    stick.dx = ((e.clientX - bounds.left) * W) / bounds.width - stick.x;
    stick.dy = ((e.clientY - bounds.top) * H) / bounds.height - stick.y;
    if (stick.unit) {
      const distance = Math.hypot(stick.dx, stick.dy) / stick.unit;
      stick.strength = clamp((distance - stickDeadZone) / (stickReach - stickDeadZone), 0, 1);
    }
  }
};
world.onpointerup =
  world.onpointercancel =
  world.onlostpointercapture =
    (e) => {
      if (stick?.id === e.pointerId) stick = null;
    };
