// As maldições duram só até o fim da partida. Nunca ocupam vagas do inventário normal.
const curses = (() => {
  const book = {
    lifeOrb: {
      name: 'Life Orb', color: ['#541e74', '#9945d6', '#fa89ee'],
      good: '+30% de poder',
      cost: 'Cada ataque consome 1% dos PV máximos, no máximo uma vez por segundo.',
      power: 0.30,
    },
    choiceBand: {
      name: 'Choice Band', color: ['#882045', '#ef3656', '#ff9659'],
      good: '+40% de poder',
      cost: 'Ao subir de nível, só aparecem melhorias para golpes conhecidos e cartas de itens.',
      power: 0.40,
    },
    flameOrb: {
      name: 'Flame Orb', color: ['#aa2536', '#fa6519', '#ffdb5c'],
      good: '+25% de poder e +10 pontos percentuais na chance de aplicar efeitos',
      cost: 'Você perde 0,7% dos PV máximos por segundo.',
      power: 0.25,
    },
    ironBall: {
      name: 'Iron Ball', color: ['#313445', '#67799c', '#bfd8e2'],
      good: '+30% de poder e +1 de defesa',
      cost: 'Sua velocidade diminui em 13 pontos.',
      power: 0.30,
    },
  };

  // A sequência pertence às arcas. Não consome sorteios das cartas ou dos espólios.
  function find(chest) {
    if (clock < 90 || p.training || p.curseOffer || p.curses?.length >= 2) return;
    const salt = Math.imul(chest.x, 7919) ^ Math.imul(chest.y, 9973) ^ mapSeed;
    if (seed(salt, 95303) >= 0.5) return;
    const choices = Object.keys(book).filter(id => !p.curses?.includes(id));
    p.curseOffer = choices[Math.floor(seed(salt, 95317) * choices.length)];
    burst(chest.x, chest.y - 12, 3, 42, 17);
  }

  // Não causa nocaute nem consome invencibilidade. Só exibe um número quando muda o PV visível.
  function drain(share) {
    if (p.hp <= 1 || p.passive === 'magicGuard') return;
    const before = Math.ceil(p.hp);
    p.hp = Math.max(1, Math.round((p.hp - p.max * share) * 1e6) / 1e6);
    const loss = before - Math.ceil(p.hp);
    if (loss > 0) popNumber(p, 'curse', loss, '#f594ff', '−');
  }
  function cast() {
    if (!p.curses?.includes('lifeOrb') || p.recoilAt > clock + 1e-8) return;
    p.recoilAt = clock + 1;
    drain(0.01);
  }
  function tick(dt) {
    if (!p.curses?.includes('flameOrb')) return;
    p.curseBurn += dt;
    while (p.curseBurn + 1e-8 >= 0.5) {
      p.curseBurn -= 0.5;
      drain(0.0035);
    }
  }

  function decide(index) {
    const id = p.curseOffer;
    if (mode !== 'curseOffer' || !book[id] || (index !== 0 && index !== 1)) return;
    recordAction('chooseCurse', index);
    delete p.curseOffer;
    const held = (p.curses ??= []);
    if (index === 0 && held.length < 2 && !held.includes(id)) {
      held.push(id);
      p.power += book[id].power;
      if (id === 'ironBall') {
        p.armor = (p.armor || 0) + 1;
        p.pace -= 13;
      }
      if (id === 'flameOrb') p.curseBurn = 0;
      sfx('select');
      burst(p.x, p.y - 12, 3, 45, 23);
      say(book[id].name + ' · ' + held.length + '/2', 1.2);
    }
    resume();
  }

  const orb = [
    '     00000     ', '   002223300   ', '  02233333320  ', ' 0233443332220 ',
    ' 0234443322220 ', '012344332222210', '012233322222210', '012222222222210',
    '011222222222110', '011122222223110', ' 0111111123310 ', ' 0111111121110 ',
    '  01111111110  ', '   001111100   ', '     00000     ',
  ];
  const band = [
    '               ', '    0000000    ', '  00344433300  ', ' 0333000003320 ',
    ' 0320     0120 ', ' 0230000000320 ', ' 0233344443220 ', ' 0122233322210 ',
    ' 0112222221110 ', '  001111100210 ', '    0000012310 ', '        012210 ',
    '       0122010 ', '       010  0  ', '        0      ',
  ];
  function paint(canvas, id) {
    const g = canvas.getContext('2d');
    const ink = ['#1e132e', ...book[id].color, '#fffbe7'];
    const pixels = id === 'choiceBand' ? band : orb;
    pixels.forEach((row, y) => {
      for (let x = 0; x < row.length; x++)
        if (row[x] !== ' ') rect(g, x, y, 1, 1, ink[row[x]]);
    });
    if (id === 'flameOrb') {
      for (let i = 0; i < 5; i++) rect(g, 5 + i, 11 - [3,4,7,5,3][i], 1, [3,4,7,5,3][i], ink[3]);
      rect(g, 7, 8, 2, 3, ink[4]);
    } else if (id === 'ironBall') {
      for (let y = 5; y <= 9; y += 2) rect(g, 3, y, 9, 1, ink[1]);
      for (let x = 4; x <= 10; x += 3) rect(g, x, 5, 1, 5, ink[3]);
    }
  }
  function prompt() {
    const id = p.curseOffer;
    if (!id || mode !== 'play' || p.dash || transit || p.hp <= 0) return false;
    const item = book[id];
    mode = 'curseOffer';
    sfx('open', 120);
    panel('Item amaldiçoado · ' + ((p.curses?.length || 0) + 1) + '/2',
      '<div class="curse-body"><canvas width="15" height="15"></canvas><div>' +
      '<strong>' + item.name + '</strong><div>' + item.good + '</div>' +
      '<div class="curse-cost">' + item.cost + '</div></div></div>' +
      '<div class="row mid"><button>1 · Aceitar</button><button>2 · Recusar</button></div>',
      'curse-panel');
    paint(ui.querySelector('canvas'), id);
    const released = performance.now() + 420;
    ui.querySelectorAll('button').forEach((button, index) => {
      button.onclick = e => {
        if (playback || (e.pointerType === 'touch' && performance.now() < released)) return;
        decide(index);
      };
    });
    return true;
  }
  function key(k) {
    if (mode !== 'curseOffer') return false;
    if (k === '1') decide(0);
    else if (k === '2' || k === 'escape') decide(1);
    else if (k.startsWith('arrow')) {
      const buttons = ui.querySelectorAll('button');
      buttons[k === 'arrowright' || k === 'arrowdown' ? 1 : 0].focus();
    }
    return true;
  }
  function summary() {
    if (!p.curses?.length) return '';
    return '<div class="next">Maldições · ' + p.curses.length + '/2</div>' +
      p.curses.map(id => {
        const item = book[id];
        return '<div class="next"><b>' + item.name + '</b> · ' + item.good + ' · ' + item.cost + '</div>';
      }).join('');
  }
  return { find, cast, tick, decide, prompt, key, summary };
})();
