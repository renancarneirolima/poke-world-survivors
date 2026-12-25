// O companheiro da coleção é visual e não ocupa uma vaga na horda.
function followPartner(dt) {
  const b = p.buddy;
  const dx = p.x - b.x,
    dy = p.y - b.y,
    d = Math.hypot(dx, dy);
  if (d > 280) {
    b.x = p.x - 42;
    b.y = p.y + 12;
    b.moving = false;
    settleTerrain(b, dt);
    return;
  }
  b.moving = d > 42;
  if (b.moving) {
    const step = Math.min(d - 40, (120 + (d - 40) * 6) * dt);
    b.angle = Math.atan2(dy, dx);
    b.walk = (b.walk || 0) + dt;
    b.x += (step * dx) / d;
    b.y += (step * dy) / d;
  }
  settleTerrain(b, dt);
}
const campTabs = ['Missões', 'Melhorias', 'Loja', 'Capturas', 'Opções'];
let campTab = 0,
  capturePage = 0;
function campAction(action, ...args) {
  if (mode !== 'camp') return;
  const top = $('.camp-list').scrollTop;
  const ok = camp[action](...args);
  sfx(ok ? 'coin' : 'move');
  openCamp(campTab);
  $('.camp-list').scrollTop = top;
}
function campMoney(value) {
  return '₽ ' + value.toLocaleString('pt-BR');
}
function campPrice(action, i, price, full = false) {
  return `<button class="cash" onclick="campAction('${action}',${i})" ${full || camp.data.money < price ? 'disabled' : ''}>${full ? 'Máximo' : campMoney(price)}</button>`;
}
function campMissions() {
  const day = camp.periods(),
    done = camp.data.gift === day;
  let result = `<div class="camp-gift">${icon('star', 6)}<div><b>Presente diário</b><small>Ganhe ₽ 250 ao visitar a Base.</small></div><button class="cash" onclick="campAction('gift')" ${done ? 'disabled' : ''}>${done ? 'Recebido' : 'Receber'}</button></div>`;
  camp.missions().forEach((q, i) => {
    if (i === 0 || i === 3)
      result += `<h3>${i ? 'Semanais <small>Renovam na segunda-feira</small>' : 'Diárias <small>Renovam à meia-noite</small>'}</h3>`;
    result += `<article class="quest"><div><b>${q.name}</b> <small>${q.value} / ${q.goal}</small>
   <div class="gauge"><i style="width:${(100 * q.value) / q.goal}%"></i></div></div>
   <button class="cash" onclick="campAction('claim',${i},${q.period})" ${q.paid || q.value < q.goal ? 'disabled' : ''}>${q.paid ? 'Recebido' : (q.goal === q.value ? 'Receber ' : '') + campMoney(q.pay)}</button></article>`;
  });
  return result;
}
function campUpgrades() {
  const icons = [
    'heart',
    'flame',
    'gem',
    'wing',
    'orb',
    'ring',
    'star',
    'gem',
    'star',
    'leaf',
    'ring',
    'star',
  ];
  return (
    '<p>Melhorias permanentes para todos os parceiros.</p><div class="camp-grid">' +
    camp.upgrades
      .map(([name, description, max], i) => {
        const rank = camp.data.ranks[i];
        return `<article>${icon(icons[i], [4, 1, 2, 5, 3, 2, 6, 0, 6, 0, 1, 6][i])}<div><b>${name} <em>${rank}/${max}</em></b><small>${description}</small></div>${campPrice('buy', "'rank'," + i, camp.price(i), rank >= max)}</article>`;
      })
      .join('') +
    '</div>'
  );
}
function campShop() {
  const a = camp.data,
    used = a.armed.filter(Boolean).length;
  const rows = camp.products
    .map(([name, desc, cost], i) => {
      const on = a.armed[i];
      return `<article class="product ${on ? 'packed' : ''}"><div><b>${name} <em>×${a.stock[i]}</em></b><small>${desc}</small></div><div class="pack-actions">
   ${campPrice('buy', "'item'," + i, cost, a.stock[i] >= 99)}
   <button aria-pressed="${on}" onclick="campAction('arm',${i})" ${!a.stock[i] || (!on && used >= camp.slots()) ? 'disabled' : ''}>${on ? '✓ Retirar' : 'Equipar'}</button></div></article>`;
    })
    .join('');
  const next = a.shop + 1;
  return `<h3>Bolsa · ${used}/${camp.slots()} <small>Os itens equipados valem por uma partida.</small></h3><div class="camp-grid">${rows}</div>
 <article class="camp-expansion"><div><b>Loja · Nv. ${next}</b><small>${next < 4 ? 'A bolsa aumenta nos níveis 2 e 4.' : 'Bolsa completa · 4 espaços'}</small></div>${next < 4 ? campPrice('buy', "'shop'," + next, camp.costs[next]) : ''}</article>`;
}
function campCaptures() {
  const a = camp.data;
  const list = Object.keys(a.seen)
    .map(Number)
    .filter((id) => library[id] && journalName(id))
    .sort((i, j) => Number(camp.caught(j)) - Number(camp.caught(i)) || i - j);
  const size = 12,
    pages = Math.max(1, Math.ceil(list.length / size));
  capturePage = clamp(capturePage, 0, pages - 1);
  const picked = a.buddy && journalName(a.buddy);
  const nav = `<div class="capture-nav"><b>${list.filter(camp.caught).length} capturas</b><span>${picked ? '♥ ' + picked : 'Sem acompanhante'}</span>
 <button onclick="capturePage--;openCamp(3)" ${capturePage ? '' : 'disabled'}>◀</button>${capturePage + 1}/${pages}<button onclick="capturePage++;openCamp(3)" ${capturePage + 1 < pages ? '' : 'disabled'}>▶</button></div>`;
  return (
    nav +
    '<p>Derrote cada espécie de 1 a 3 vezes ou encontre e derrote um shiny. Escolha quem vai seguir você sem entrar no combate.</p><div class="capture-grid">' +
    list
      .slice(capturePage * size, (capturePage + 1) * size)
      .map((id) => {
        const active = a.buddy === id,
          ok = camp.caught(id);
        return `<button class="${active ? 'packed' : ''}" aria-pressed="${active}" onclick="campAction('buddy',${active ? 0 : id})" ${ok ? '' : 'disabled'}><canvas width="108" height="98" data-buddy="${id}"></canvas><b>${a.shiny[id] ? '★ ' : ''}${journalName(id)}</b><small>${active ? '♥ Retirar' : ok ? 'Acompanhar' : a.seen[id] + ' / ' + camp.needed(id)}</small></button>`;
      })
      .join('') +
    '</div>'
  );
}
function campOptions() {
  return `<div class="camp-grid camp-tools">
 <button onclick="mobileSettings()">${icon('ring', 2)}Controles e minimapa</button>
 <button onclick="openTraining()">${icon('flame', 1)}Treinar golpes</button>
 <button onclick="startPlayback()" ${savedRun ? '' : 'disabled'}>${icon('star', 6)}${savedRun ? 'Último replay' : 'Sem replay salvo'}</button>
 <button onclick="demoForm=0;demoAction='Walk';demo()">${icon('leaf', 0)}Animações</button>
 <button onclick="openJournal()">${icon('gem', 3)}Diário</button>
 <button onclick="imports()">${icon('orb', 5)}Importar e créditos</button></div>
 <p>As partidas e a coleção ficam salvas neste navegador. Treinos e replays não consomem itens nem rendem moedas.</p>`;
}
function openCamp(tab = 0) {
  if (playback) return;
  mode = 'camp';
  campTab = tab;
  const a = camp.load(),
    pages = [campMissions, campUpgrades, campShop, campCaptures, campOptions];
  const tabs = campTabs
    .map((title, i) => `<button aria-pressed="${tab === i}" onclick="openCamp(${i})">${title}</button>`)
    .join('');
  panel(
    `<div class="camp-top"><button onclick="menu()">‹ Voltar</button><span>Base</span><strong>${campMoney(a.money)}</strong></div>`,
    `<nav>${tabs}</nav>${camp.offline ? '<small>Armazenamento indisponível. Progresso só nesta aba.</small>' : ''}<section class="camp-list">${pages[tab]()}</section>`,
    'camp-panel',
  );
}
