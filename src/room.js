// Editor local. Cada posição usa o canto superior esquerdo da peça, em blocos de 24 px.
const room = (() => {
  const tile = 24, cols = 12, rows = 9, trim = 8;
  const box = (name, kind, w, h, price, free = 0) => ({ name, kind, w, h, price, free });
  const book = {
    fern: box('Samambaia', 'floor', 1, 1, 80, 2),
    chair: box('Banqueta', 'floor', 1, 1, 80, 1),
    desk: box('Mesa de cedro', 'floor', 3, 1, 160, 1),
    bed: box('Cama de viagem', 'floor', 2, 3, 350, 1),
    shelf: box('Estante', 'floor', 2, 2, 200, 1),
    sofa: box('Sofá de veludo', 'floor', 3, 2, 280),
    tv: box('Televisão', 'floor', 2, 2, 250),
    tank: box('Aquário', 'floor', 2, 2, 240),
    cup: box('Caneca', 'top', 1, 1, 40, 1),
    lamp: box('Abajur', 'top', 1, 1, 75, 1),
    clock: box('Relógio', 'wall', 1, 1, 85, 1),
    window: box('Janela', 'wall', 3, 2, 180, 1),
    poster: box('Pôr do sol', 'wall', 2, 2, 110, 1),
    rug: box('Tapete de lã', 'rug', 4, 3, 150, 1),
    sea: box('Tapete marinho', 'rug', 3, 2, 120),
    egg: box('Ovo dourado', 'top', 1, 1, 0),
    trophy: box('Troféu do dojo', 'top', 1, 1, 0),
  };
  const papers = [
    ['Brisa', '#669899', '#71a6a2', '#addaad'],
    ['Amora', '#785775', '#8b6384', '#d9a9a4'],
    ['Safira', '#39587c', '#44698a', '#90c4ca'],
    ['Mel', '#bc7953', '#cb9265', '#ffe1a4'],
  ];
  const floors = [
    ['Pinho', '#b46b47', '#d58c58', '#e5a267', '#f2b16b'],
    ['Nogueira', '#663e3e', '#905348', '#995e4e', '#b7755b'],
    ['Mosaico', '#455673', '#697b99', '#93a8b8', '#a9c8ce'],
    ['Bambu', '#5b7455', '#89a276', '#a4b579', '#c3d58c'],
  ];
  const item = (key, x, y, turned = false) => ({ key, x, y, turned });
  const starterRoom = () => ({
    wall: 0, floor: 0,
    items: [
      item('window', 4, 0), item('poster', 9, 0), item('clock', 2, 0),
      item('rug', 4, 4), item('bed', 0, 2), item('shelf', 10, 2),
      item('desk', 4, 2), item('chair', 5, 3), item('fern', 2, 2),
      item('lamp', 4, 2), item('cup', 6, 2),
    ],
  });
  let scene, selected, tab, drag, undo, page, refreshed = -1;
  const copy = o => JSON.parse(JSON.stringify(o));
  function def(key) {
    if (Object.hasOwn(book, key)) return book[key];
    if (!/^doll\d{1,4}$/.test(key)) return;
    const id = Number(key.slice(4));
    if (!camp.caught(id) || (!wildProfiles[id] && !bossProfiles[id] && !roamers.has(id))) return;
    return { ...box(journalName(id), 'top', 1, 1, 0, 1), id };
  }
  function stash(key) {
    if (key === 'egg') return Number(camp.data.hatched > 0);
    if (key === 'trophy') return Number(!!camp.data.partners[891]);
    const d = def(key);
    const n = camp.data.room?.stock?.[key];
    return d.free + (d.price && Number.isInteger(n) ? clamp(n, 0, 60) : 0);
  }
  function bounds(o) {
    const {w, h} = def(o.key);
    return o.turned ? { ...o, w: h, h: w } : { ...o, w, h };
  }
  const covers = (b, x, y) => x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h;
  const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const used = (s, key) => s.items.filter(o => o.key === key).length;
  const kind = o => def(o.key).kind;
  const valid = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
  function invalid(s) {
    if (!s || !valid(s.floor, floors.length) || !valid(s.wall, papers.length) || !Array.isArray(s.items) ||
      s.items.length > 60 || s.items.some(o => !o || typeof o.key !== 'string' || !def(o.key))) return 'Quarto inválido';
    const boxes = s.items.map(bounds), solids = boxes.filter(b => kind(b) === 'floor');
    for (const [i, b] of boxes.entries()) {
      if (!valid(b.x, cols) || !valid(b.y, rows) || b.x + b.w > cols || b.y + b.h > rows)
        return 'Fora do quarto';
      if (kind(b) === 'wall' ? b.y + b.h > 2 : b.y < 2) return 'Posição inválida';
      if (used(s, b.key) > stash(b.key)) return 'Sem unidades livres';
      if (boxes.some((a, j) => j < i && kind(b) === kind(a) && overlaps(a, b))) return 'Espaço ocupado';
      if (kind(b) === 'top' && !solids.some(a => a.key === 'desk' && covers(a, b.x, b.y))) return 'Coloque em uma mesa';
    }
    const blocked = ([x,y]) => solids.some(a => covers(a, x, y));
    if (blocked([6,7]) || blocked([6,8]) || [[5,8],[7,8],[5,7],[7,7],[6,6]].every(blocked)) return 'Entrada bloqueada';
    return '';
  }
  // A compra e a mudança de saldo compartilham a mesma gravação da Base.
  function apply(account, s, buy) {
    if (buy) {
      const price = Object.hasOwn(book, buy) && book[buy].price;
      if (!price || account.money < price || stash(buy) >= 60) return false;
      const stock = {};
      for (const [key, d] of Object.entries(book)) if (d.price) stock[key] = stash(key) - d.free;
      stock[buy]++;
      account.room = { stock, layout: read() };
      account.money -= price;
    } else {
      if (invalid(s)) return false;
      account.room = { stock: account.room?.stock || {}, layout: copy(s) };
    }
    return true;
  }
  function read() {
    const current = camp.data.room?.layout;
    return invalid(current) ? starterRoom() : copy(current);
  }
  function commit(s, index, msg) {
    const error = invalid(s);
    if (error || !camp.decorate(s)) return refresh(error || 'Não foi possível salvar');
    undo = scene;
    scene = s;
    selected = index;
    refresh(msg);
  }
  function add(key) {
    if (!def(key) || used(scene, key) >= stash(key)) return;
    if (scene.items.length >= 60) return refresh('Limite de 60 peças');
    const s = copy(scene), i = s.items.push(item(key, 0, 0)) - 1;
    const points = Array.from({length: cols * rows}, (_, n) => [n % cols, Math.floor(n / cols)]);
    const d = ([x,y]) => Math.abs(x - 5) + Math.abs(y - 5);
    points.sort((a,b) => d(a) - d(b));
    for (const [x, y] of points) {
      s.items[i] = item(key, x, y);
      if (!invalid(s)) return commit(s, i, def(key).name + ' · Toque para mover');
    }
    refresh(def(key).kind === 'top' ? 'Falta espaço na mesa' : 'Sem espaço livre');
  }
  function move(x, y, rotate = false) {
    if (!scene.items[selected]) return;
    const s = copy(scene), o = s.items[selected], old = bounds(o);
    if (rotate) o.turned = !o.turned;
    const b = bounds(o), wall = kind(o) === 'wall';
    o.x = clamp(x, 0, cols - b.w);
    o.y = clamp(y, wall ? 0 : 2, (wall ? 2 : rows) - b.h);
    // Tudo que está em cima acompanha a mesa, até ao girar.
    if (o.key === 'desk') for (const a of s.items) {
      if (kind(a) !== 'top' || !covers(old, a.x, a.y)) continue;
      const offset = old.turned ? a.y - old.y : a.x - old.x;
      a.x = o.x + (o.turned ? 0 : offset);
      a.y = o.y + (o.turned ? offset : 0);
    }
    return s;
  }
  function remove() {
    const o = scene.items[selected];
    if (!o) return;
    const b = bounds(o), s = copy(scene);
    s.items = s.items.filter((a, i) => i !== selected && !(o.key === 'desk' && kind(a) === 'top' && covers(b, a.x, a.y)));
    commit(s, -1, 'Guardado');
  }
  function open() {
    if (mode !== 'camp' || playback) return;
    camp.load();
    scene = read();
    selected = -1;
    drag = undo = null;
    tab = page = 0;
    panel(`<div class="room-title"><button onclick="openCamp(campTab)">‹ Base</button>
      <span>Meu quarto</span><strong id="roomMoney"></strong></div>`,
      `<div class="room-board">
        <canvas id="roomScene" width="304" height="232" aria-label="Quarto" tabindex="0"></canvas>
        <output id="roomInfo" role="status"></output>
        <div class="room-actions">
          <button id="roomCycle" title="Selecionar o próximo móvel">Selecionar</button>
          <button id="roomRotate">Girar</button><button id="roomStore">Guardar</button>
          <button id="roomUndo">Desfazer</button>
        </div>
      </div>
      <div class="room-shelves"><nav id="roomTabs"><button>Móveis</button><button>Estilo</button><button>Coleção</button></nav>
      <div id="roomInventory"></div></div>`, 'room-panel');
    [...$('#roomTabs').children].forEach((el, i) => el.onclick = () => {
      page = 0;
      tab = i;
      refresh();
      $('#roomInventory').scrollTop = 0;
    });
    $('#roomInventory').onclick = e => {
      const btn = e.target.closest('button');
      if (!btn || btn.disabled) return;
      const data = btn.dataset;
      if (data.page != null) {
        page = +data.page;
        refresh();
      } else if (data.style) {
        const s = copy(scene);
        s[data.style] = Number(data.n);
        commit(s, selected);
      } else if (data.add) add(data.add);
      else if (data.buy) {
        const bought = camp.decorate(null, data.buy);
        if (bought) sfx('coin');
        refresh(bought ? def(data.buy).name + ' · Comprado' : 'Saldo insuficiente');
      } else if (data.gift) {
        const got = camp.gift();
        if (got) sfx('coin');
        refresh(got ? 'Presente diário · +₽ 250' : 'Presente já recebido');
      }
    };
    $('#roomCycle').onclick = () => {
      selected = scene.items.length ? (selected + 1) % scene.items.length : -1;
      refresh();
    };
    $('#roomRotate').onclick = () => {
      const o = scene.items[selected];
      if (o) commit(move(o.x, o.y, true), selected);
    };
    $('#roomStore').onclick = remove;
    $('#roomUndo').onclick = () => { if (undo) commit(undo, -1); };
    const c = $('#roomScene');
    c.onpointerdown = e => {
      if (drag || e.button !== 0) return;
      const {x,y} = at(e);
      const hit = order(scene).reverse().find(i => covers(bounds(scene.items[i]), x, y));
      const o = scene.items[selected];
      const under = hit != null && kind(scene.items[hit]) === 'rug' && o && kind(o) !== 'rug';
      const land = hit != null && scene.items[hit].key === 'desk' && o && kind(o) === 'top';
      const choose = hit != null && !under && !land;
      if (choose) selected = hit;
      if (!scene.items[selected]) return;
      const target = scene.items[selected];
      c.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, dx: choose ? x - target.x : 0, dy: choose ? y - target.y : 0 };
      if (!choose) drag.preview = move(x, y);
      refresh();
    };
    c.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      const {x,y} = at(e);
      drag.preview = move(x - drag.dx, y - drag.dy);
      paint(true);
    };
    c.onpointerup = e => {
      if (drag?.id !== e.pointerId) return;
      const s = drag.preview;
      drag = null;
      if (s && JSON.stringify(s) !== JSON.stringify(scene)) commit(s, selected);
      else refresh();
    };
    c.onpointercancel = () => { drag = null; refresh(); };
    refresh('Toque em um móvel para mover');
  }
  function at(e) {
    const c = $('#roomScene'), b = c.getBoundingClientRect();
    return { x: Math.floor(((e.clientX - b.left) * c.width / b.width - trim) / tile),
      y: Math.floor(((e.clientY - b.top) * c.height / b.height - trim) / tile) };
  }
  function input(e) {
    const k = e.key.toLowerCase();
    if (k === 'escape') return openCamp(campTab);
    if (k === 'delete') return remove();
    if (k === 'r') return $('#roomRotate').click();
    const step = {arrowleft:[-1,0], arrowright:[1,0], arrowup:[0,-1], arrowdown:[0,1]}[k];
    if (!step) return;
    e.preventDefault();
    const o = scene.items[selected];
    if (o) commit(move(o.x + step[0], o.y + step[1]), selected);
    else $('#roomCycle').click();
  }
  function inventory() {
    if (tab === 1) {
      return [['wall', 'Parede', papers], ['floor', 'Piso', floors]].map(([key, name, list]) =>
        '<h3>' + name + '</h3><div class="room-swatches">' + list.map(([name, ...pal], i) =>
          `<button data-style="${key}" data-n="${i}" aria-pressed="${scene[key] === i}">
          <i style="background:repeating-linear-gradient(90deg,${pal[1]} 0 6px,${pal[2]} 6px 10px)"></i>${name}</button>`
        ).join('') + '</div>').join('');
    }
    let keys = Object.keys(book).filter(k => book[k].price);
    const gifted = camp.data.gift === camp.periods();
    let title = `<button class="room-gift" data-gift="1" ${gifted ? 'disabled' : ''}>
      ${gifted ? 'Presente diário recebido' : 'Receber ₽ 250 · Presente diário'}</button>`;
    if (tab === 2) {
      const caught = [...new Set([...Object.keys(camp.data.seen), ...Object.keys(camp.data.shiny)])]
        .map(Number).filter(id => camp.caught(id) && (bossProfiles[id] || wildProfiles[id] || roamers.has(id)))
        .sort((a,b) => Number(!!bossProfiles[b] || roamers.has(b)) - Number(!!bossProfiles[a] || roamers.has(a)) || a - b);
      const pages = Math.max(1, Math.ceil(caught.length / 12));
      title = `<div class="room-pages"><button data-page="${page-1}" ${page ? '' : 'disabled'}>‹</button>
        ${caught.length} miniaturas · ${page+1}/${pages}
        <button data-page="${page+1}" ${page+1 < pages ? '' : 'disabled'}>›</button></div>`;
      keys = ['egg', 'trophy', ...caught.slice(page*12, page*12+12).map(id => 'doll'+id)];
      if (!caught.length) title += '<p>Capture uma espécie para ganhar a miniatura.</p>';
    }
    return title + keys.map(key => {
      const d = def(key), left = stash(key) - used(scene, key);
      const note = !stash(key) && !d.price ? (key === 'egg' ? 'Choque um ovo' : 'Libere Kubfu') :
        'Livre ' + left + '/' + stash(key) + (d.kind === 'top' ? ' · Mesa' : '');
      return `<article><canvas data-art="${key}" width="44" height="40"></canvas>
        <div><b>${d.name}</b><small>${note}</small></div>
        ${d.price ? `<button data-buy="${key}" ${camp.data.money < d.price || stash(key) === 60 ? 'disabled' : ''}>${campMoney(d.price)}</button>` : ''}
        <button data-add="${key}" aria-label="Colocar ${d.name}" ${left > 0 ? '' : 'disabled'}>+</button></article>`;
    }).join('');
  }
  function refresh(msg) {
    $('#roomMoney').textContent = campMoney(camp.data.money);
    const o = scene.items[selected];
    $('#roomCycle').disabled = !scene.items.length;
    $('#roomRotate').disabled = !o || !['desk','bed','rug','sea','sofa'].includes(o.key);
    $('#roomStore').disabled = !o;
    $('#roomUndo').disabled = !undo;
    $('#roomInfo').textContent = (camp.offline ? 'Só nesta sessão · ' : '') +
      (msg || (o ? def(o.key).name + ' · ' : '') + scene.items.length + '/60');
    [...$('#roomTabs').children].forEach((el, i) => el.setAttribute('aria-pressed', i === tab));
    const inv = $('#roomInventory'), top = inv.scrollTop;
    inv.innerHTML = inventory();
    inv.scrollTop = top;
    paint(true);
  }
  function order(s) {
    const depth = o => ({ rug:-20, wall:-10, floor:0, top:0.1 }[kind(o)]) + o.y + bounds(o).h;
    return s.items.map((_,i) => i).sort((i,j) => depth(s.items[i]) - depth(s.items[j]));
  }

  const ink = '#35223a', wood = '#aa5c3b', edge = '#e9a461', umber = '#67323a', cream = '#ffe4a1';
  function paint(force = false) {
    const c = $('#roomScene');
    if (!c || !force && wall - refreshed < 1/12) return;
    refreshed = wall;
    const s = drag?.preview || scene, g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.save();
    rect(g, 0, 0, 304, 232, '#281f39');
    rect(g, 3, 3, 298, 226, '#75433f');
    rect(g, 6, 6, 292, 220, ink);
    g.translate(trim, trim);
    const w = papers[s.wall], f = floors[s.floor];
    rect(g, 0, 0, 288, 48, w[1]);
    for (let x = 0; x < 288; x += 12) {
      rect(g, x, 0, 9, 48, w[2]);
      for (let y = 8; y < 42; y += 14) {
        rect(g, x+4, y, 1, 5, w[3]);
        rect(g, x+2, y+2, 5, 1, w[3]);
      }
    }
    rect(g, 0, 0, 288, 3, umber);
    rect(g, 0, 3, 288, 2, edge);
    rect(g, 0, 41, 288, 7, umber);
    rect(g, 0, 42, 288, 3, edge);
    rect(g, 0, 48, 288, 168, f[1]);
    for (let j = 0; j < 14; j++) for (let i = 0; i < 12; i++) {
      const mosaic = s.floor === 2;
      const x = mosaic ? i*24 : i*36-(j%2)*18, y = 48+j*12;
      if (x >= 288 || (mosaic && j%2)) continue;
      const width = Math.min(288,x+(mosaic?24:36))-Math.max(0,x);
      const start = Math.max(0,x);
      const tone = mosaic ? (i+j/2)%2 : +(seed(i, j) < 0.4);
      rect(g, start, y, width-1, mosaic?23:11, f[2+tone]);
      rect(g, start, y, width-1, 1, f[4]);
      if (!mosaic) {
        rect(g, start+3, y+4, Math.floor(seed(j, i)*8)+1, 1, f[1]);
        rect(g, start+width-8, y+8, 4, 1, f[4]);
      }
    }
    rect(g, 0, 48, 288, 4, '#301f4244');
    rect(g, 0, 48, 4, 168, '#301f4230');
    rect(g, 142, 207, 28, 17, umber);
    rect(g, 144, 208, 24, 16, f[2]);
    for (let i=0;i<3;i++) rect(g, 144, 210+i*5, 24, 2, f[4]);
    for (const i of order(s)) {
      const o = s.items[i], b = bounds(o), x = o.x * tile, y = o.y * tile;
      if (kind(o) === 'floor') rect(g, x+1, y+4, b.w*tile-2, b.h*tile-2, '#351f3944');
      g.save();
      g.translate(x, y - (kind(o) === 'top' ? 7 : 0));
      sprite(g, o);
      g.restore();
    }
    const buddy = camp.data.buddy || partners.dex(starter);
    draw(g, buddy, 156, 202, 24, {});
    if (s.items[selected]) {
      const b = bounds(s.items[selected]);
      const color = drag?.preview && invalid(s) ? '#ffad66' : '#fffca2';
      for (const x of [0,1]) for (const y of [0,1]) {
        const a = (b.x + b.w*x)*tile, z = (b.y + b.h*y)*tile;
        rect(g, a-x*8, z-y*2, 8, 2, color);
        rect(g, a-x*2, z-y*8, 2, 8, color);
      }
    }
    g.restore();
    for (const c of ui.querySelectorAll('[data-art]')) {
      const key = c.dataset.art, d = def(key);
      if (c.dataset.ready && !d.id && key !== 'tank') continue;
      const g = c.getContext('2d'), k = Math.min(1.4, 40/(d.w*tile), 34/(d.h*tile));
      g.clearRect(0, 0, 44, 40);
      g.save();
      g.imageSmoothingEnabled = false;
      g.translate((44 - d.w*tile*k)/2, (40 - d.h*tile*k)/2);
      g.scale(k,k);
      sprite(g,item(key,0,0));
      g.restore();
      c.dataset.ready = '1';
    }
  }
  function sprite(g, o) {
    const b = bounds(o), w = b.w * tile, h = b.h * tile;
    const r = (x,y,a,b,c) => rect(g,x,y,a,b,c);
    const frame = (x,y,a,b,c,light) => {
      r(x+1,y,a-2,b,ink); r(x,y+1,a,b-2,ink);
      r(x+2,y+2,a-4,b-4,c);
      if (light) r(x+2,y+2,a-4,2,light);
    };
    const turn = () => { if (o.turned) {g.translate(w, 0); g.rotate(Math.PI/2);} };
    switch (o.key) {
      case 'fern':
        frame(5,12,14,12,'#aa4b37','#ffbb73'); r(9,16,3,5,'#f3824b');
        for (let j=0;j<9;j++) {
          const x = 9+Math.round(Math.sin(5*j)*7), y = 6+Math.round(Math.cos(5*j)*5);
          r(x-1,y,8,6,'#2c5046');r(x,y-1,6,6,j%2?'#56aa5d':'#82c252');r(x+1,y,3,2,'#d6e774');
        }
        break;
      case 'chair':
        frame(4,8,16,15,wood,edge);r(8,18,8,5,umber);
        frame(2,3,20,15,'#a44340','#ff8d6c');r(6,6,12,5,'#e26a52');
        break;
      case 'desk':
        turn();frame(2,8,68,16,wood,edge);r(11,16,50,8,'#5f3443');
        frame(0,0,72,17,edge,cream);
        for (const x of [8,20,53]) r(x,8+(x%3),9,1,'#bc7144');
        break;
      case 'shelf':
        frame(0,1,48,47,wood,edge);
        for (let row=0;row<2;row++) {
          frame(4,6+row*15,40,13,umber);
          for(let j=0;j<8;j++) {
            const x=7+j*4, h=6+(j+row*3)%4;
            r(x,17+row*15-h,3,h,['#69acaa','#ed7862','#f9c66b','#9e84c2'][(j+row)%4]);
            r(x,14+row*15,3,1,cream);
          }
        }
        frame(4,35,40,10,'#b9724e',edge);r(19,39,10,2,cream);
        break;
      case 'rug': case 'sea': {
        const red = o.key === 'rug';
        const base = red ? '#e76447' : '#4099ab';
        frame(2,2,w-4,h-4,base,'#ffa872');
        for(let j=6;j<h-6;j+=5) {r(0,j,2,2,cream);r(w-2,j,2,2,cream);}
        frame(8,8,w-16,h-16,red?'#ba3845':'#47569b',cream);
        for(let x=13;x<w-12;x+=6) {r(x,13,3,2,cream);r(x,h-15,3,2,cream);}
        const k = Math.floor(h/6);
        for(let y=-k;y<=k;y++) {
          const dx=2*(k-Math.abs(y));
          r(w/2-dx,h/2+y,2*dx+1,1,cream);
          if(dx>6) r(w/2-dx+6,h/2+y,2*dx-11,1,base);
        }
        break;
      }
      case 'bed':
        turn();frame(1,0,46,72,wood,edge);frame(4,7,40,58,'#f5dcbc','#fff9cb');
        frame(9,10,30,15,'#f4e8d0','#fffde5');r(12,21,24,2,'#cdb4a5');
        frame(3,26,42,36,'#43688d','#78d0c1');r(5,32,38,22,'#54a4ae');
        r(6,32,36,4,'#a4e6cc'); r(10,36,3,18,'#6dc1b9'); r(36,36,2,18,'#346785');
        r(5,66,38,2,edge); break;
      case 'sofa':
        turn();frame(2,2,68,45,'#733c5f','#d5758f');
        for(let i=0;i<2;i++) {
          frame(7+29*i,5,29,21,'#b9536f','#ec8e8e');
          frame(8+28*i,25,28,15,'#d86678','#ffaf96');
        }
        for (const x of [0,62]) frame(x,17,10,25,'#af4f6e','#eb8b89');
        break;
      case 'window':
        frame(2,2,68,42,wood,edge);frame(6,6,60,33,'#83d5ed','#58a4d4');
        r(10,14,19,4,'#fff6de');r(15,11,9,4,'#fff6de');
        r(48,10,8,8,'#ffe198');r(46,12,12,4,'#ffe198');
        for(let j=0;j<14;j++) {
          const base=22+Math.round(Math.sin(j*.56)*4);
          r(8+j*4,base,4,36-base,'#56889a');r(8+j*4,base+5,4,32-base,'#62bc89');
        }
        r(34,6,4,33,wood);r(7,20,58,3,wood);r(0,40,72,4,edge);
        for (const x of [4,59]) {
          r(x,5,9,32,'#aa4055');r(x+2,5,3,32,'#ed6662');r(x,22,9,3,cream);
        }
        break;
      case 'poster':
        frame(5,4,38,37,edge,cream);frame(9,8,30,29,'#c06581','#8f557b');
        r(11,17,26,10,'#ffa066');r(19,14,10,12,cream);r(18,17,12,6,cream);
        for(let i=0;i<13;i++) {
          const y=21+Math.round(Math.sin(i*.87)*2);
          r(11+i*2,y,2,35-y,'#774370');
          r(11+i*2,y+5,2,30-y,'#413462');
        }
        break;
      case 'clock':
        frame(3,3,18,18,cream,'#fff9e7'); r(11,7,2,6,umber);r(11,11,5,2,umber);break;
      case 'tv': case 'tank':
        frame(1,30,46,18,wood,edge);r(6,38,36,6,umber);
        frame(2,3,44,32,'#434159','#726986');
        frame(6,7,36,23,o.key==='tv'?'#427a93':'#56b7ba','#8fdbd0');
        if(o.key==='tv') {
          for(let j=0;j<6;j++) r(8,10+j*3,32,1,'#66a0be');
          stamp(g,'star',6,24,19,15);r(34,31,3,1,'#91de73');
        } else {
          const x=19+Math.round(Math.sin(wall*1.5)*8);
          r(8,25,32,3,cream);r(10,17,2,9,'#59834a');r(13,21,2,5,'#86bd5f');
          r(x,14,8,5,'#ff7344');r(x+8,13,3,7,edge);r(x+1,15,1,2,ink);
          for(let j=0;j<3;j++) r(36-j,24-Math.floor((wall*6+j*4)%12),2,2,'#c6eff3');
        }
        break;
      case 'cup':
        frame(13,10,8,8,cream);frame(4,8,13,13,'#73abc3','#d0fbef');r(6,11,9,2,umber);break;
      case 'lamp':
        frame(6,17,12,6,wood,edge);r(10,9,4,10,umber);frame(5,3,14,10,'#f0a23e',cream);
        r(3,9,18,4,'#ffcf53');r(5,10,12,2,'#fff8bd');break;
      case 'egg': case 'trophy':
        frame(4,16,16,7,wood,cream);stamp(g,o.key==='egg'?'orb':'star',6,12,11,18);break;
      default: {
        const id = def(o.key).id;
        frame(2,17,20,6,(bossProfiles[id] || roamers.has(id))?'#c97b38':'#54829a',cream);
        draw(g,id,12,15,19,{});
      }
    }
  }
  return { open, input, paint, apply };
})();
