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
  const daily = camp.today();
  result += `<article class="daily-event"><canvas data-buddy="${daily}" width="108" height="98"></canvas><div><b>Surto de ${journalName(daily)}</b><small>Encontre esta espécie com mais frequência hoje.</small></div><button class="${camp.data.outbreak ? 'packed' : ''}" onclick="campAction('outbreak')">${camp.data.outbreak ? '✓ Ativo' : 'Ativar'}</button></article>`;
  camp.missions().forEach((q, i) => {
    if (i === 0 || i === 3)
      result += `<h3>${i ? 'Semanais <small>Renovam na segunda-feira</small>' : 'Diárias <small>Renovam à meia-noite</small>'}</h3>`;
    result += `<article class="quest"><div><b>${q.name}</b> <small>${q.value} / ${q.goal}</small>
   <div class="gauge"><i style="width:${(100 * q.value) / q.goal}%"></i></div></div>
   <button class="cash" onclick="campAction('claim',${i},${q.period})" ${q.paid || q.value < q.goal ? 'disabled' : ''}>${q.paid ? 'Recebido' : (q.goal === q.value ? 'Receber ' : '') + campMoney(q.pay)}</button></article>`;
  });
  return result + duels.notes();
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
      if (i === 8 && a.shop < 2)
        return '<article class="product"><div><b>Everstone</b><small>Disponível na loja de nível 3.</small></div></article>';
      const on = a.armed[i];
      return `<article class="product ${on ? 'packed' : ''}"><div><b>${name} <em>×${a.stock[i]}</em></b><small>${desc}</small></div><div class="pack-actions">
   ${campPrice('buy', "'item'," + i, cost, a.stock[i] >= 99)}
   <button aria-pressed="${on}" onclick="campAction('arm',${i})" ${!a.stock[i] || (!on && used >= camp.slots()) ? 'disabled' : ''}>${on ? '✓ Retirar' : 'Equipar'}</button></div></article>`;
    })
    .join('');
  const next = a.shop + 1;
  return `<h3>Bolsa · ${used}/${camp.slots()} <small>Os itens equipados valem por uma partida.</small></h3><div class="camp-grid">${rows}</div>
 <article class="camp-expansion"><div><b>Loja · Nv. ${next}</b><small>${['Próximo nível · 3 itens na bolsa', 'Próximo nível · +1 incubadora, Everstone e itens de evolução', 'Próximo nível · 4 itens na bolsa', 'Próximo nível · +1 incubadora', 'Loja completa'][a.shop]}</small></div>${next < 5 ? campPrice('buy', "'shop'," + next, camp.costs[next]) : ''}</article>
 ${evolutionItems.shop(a)}`;
}
function campNursery() {
  const a = camp.data,
    slots = camp.incubators();
  const rows = Array.from({ length: slots }, (_, i) => {
    const e = a.eggs[i];
    if (!e) return '<article><div><b>Incubadora ' + (i + 1) + '</b><small>Livre</small></div></article>';
    const target = camp.eggSteps[e.tier];
    const refund = camp.eggRefund(e);
    if (refund) return `<article><div><b>Ovo ${camp.eggNames[e.tier]}</b><small>Coleção completa</small></div>
      <button class="cash" onclick="campAction('hatch',${i})">Recuperar ${campMoney(refund)}</button></article>`;
    return `<article class="quest"><div><b>Ovo ${camp.eggNames[e.tier]}</b> <small>${e.steps} / ${target}</small><div class="gauge"><i style="width:${(e.steps / target) * 100}%"></i></div></div>
      <button class="cash" onclick="campAction('hatch',${i})" ${e.steps < target ? 'disabled' : ''}>Chocar</button></article>`;
  });
  const unlocked = (a.partners[a.lastHatch] || a.lastHatch===490) && partners.name(a.lastHatch);
  const last = unlocked || journalName(a.lastHatch);
  const queue = a.eggs.slice(slots).map((e) => camp.eggNames[e.tier]).join(' · ');
  const n = a.nursery;
  const full = a.eggs.length >= slots + 6;
  const shop = camp.eggTiers.map((tier) => {
    const { known, total, available } = camp.eggStock(tier);
    const ids = partners.eggIds?.(tier) || [];
    const { cost, note } = camp.offer(tier);
    const direct = tier === 5 || tier === 10;
    const missing = ids.filter(id => !a.partners[id]);
    const groups = new Map();
    for (const id of missing) {
      const hint = tier === 10 ? camp.familyHint(tier, id) : '';
      if (!groups.has(hint)) groups.set(hint, []);
      groups.get(hint).push(partners.name(id));
    }
    const info = Array.from(groups, ([hint, names]) =>
      `<div>${names.join(' · ')}${hint ? '<small>' + hint + '</small>' : ''}</div>`).join('');
    const summary = known + '/' + total + ' famílias';
    let buy = '';
    if (available && cost != null) {
      const alt = tier === 7 ? ['candy', 1000, 'doces'] : tier === 14 ? ['gifts', 500, 'presentes'] : null;
      const button = `<button class="cash" onclick="campAction('buyEgg',${tier},${cost})" ${full || a.money < cost ? 'disabled' : ''}>${full ? 'Fila cheia' : cost ? campMoney(cost) : 'Receber'}</button>`;
      buy = cost >= 80000 ? `<details><summary>${campMoney(cost)}</summary>Confirmar compra?${button}</details>` : button;
      if (alt) buy = `<div>${button}<button onclick="campAction('buyEgg',${tier},0,'${alt[0]}')" ${full || n[alt[0]] < alt[1] ? 'disabled' : ''}>${alt[1]} ${alt[2]}</button></div>`;
    } else if (!available) buy = '<button disabled>' + (known === total ? 'Completo' : 'Em espera') + '</button>';
    return `<article><div><b>${direct ? tier === 5 ? 'Escavação' : 'Exploração' : 'Ovo ' + camp.eggNames[tier]}</b>
      <small>${note}${direct ? '' : ' · ' + camp.eggSteps[tier] + ' passos'}</small>
      <div style="color:#8edcd4;font-size:.85em">${info ? '<details><summary>' + summary + '</summary>' + info + '</details>' : summary}</div></div>${buy}</article>`;
  }).join('');
  const counter = Object.entries(camp.rocket).filter(([id]) => !a.partners[id]).map(([id, cost]) =>
    `<button onclick="campAction('redeem',${id})" ${n.tokens < cost ? 'disabled' : ''}>${partners.name(+id)} · ${cost}</button>`).join('');
  const bonus = (i, at, label, claimed) => claimed ? '' :
    `<button onclick="campAction('stampGift',${i})" ${full || n.stamps < at ? 'disabled' : ''}>${label} · ${at} selos</button>`;
  return `<div class="capture-nav"><button onclick="openCamp(3)">‹ Capturas</button><b>Incubadoras</b><span>Na fila · ${Math.max(0, a.eggs.length - slots)}/6</span></div>
    <p>Caminhe durante as partidas para chocar os ovos. Os passos ficam salvos ao encerrar a partida.</p>
    ${last ? `<article class="daily-event"><canvas data-buddy="${a.lastHatch}" width="108" height="98"></canvas><div><b>Nasceu ${last}!</b><small>${a.lastDuplicate ? 'Repetido · +' + campMoney(a.lastDuplicate) : unlocked ? 'Parceiro jogável' : 'Na sua coleção'} · ${a.hatched} ovos chocados</small></div></article>` : ''}
    ${rows.join('')}${queue ? `<p>Fila · ${queue}</p>` : ''}
    ${typeof legendQuests === 'undefined' ? '' : legendQuests.incubator(a)}
    <h3>Vitrine e descobertas</h3>
    <p>Um selo por dia na Loja ou nas Incubadoras · ${n.stamps} selos</p>
    ${bonus(1, 7, 'Ovo Raro', n.rareGift)} ${bonus(8, 100, 'Ovo de Kecleon ★', n.shinyGift)}
    <p>Um presente, dois doces e duas fichas a cada 10 derrotados. Chefes valem dez vezes mais.</p>
    <div class="camp-grid">${shop}</div>
    ${counter ? `<h3>Rocket · ${n.tokens} fichas</h3>${campPrice('tradeTokens', 0, 2000).replace('₽ ', '+100 fichas · ₽ ')}<div>${counter}</div>` : ''}`;
}
function campCaptures() {
  const a = camp.data;
  const list = Object.keys(a.seen)
    .map(Number)
    .filter((id) => (library[id] || partners.name(id)) && (journalName(id) || partners.name(id)))
    .sort((i, j) => Number(camp.caught(j)) - Number(camp.caught(i)) || i - j);
  const size = 12,
    pages = Math.max(1, Math.ceil(list.length / size));
  capturePage = clamp(capturePage, 0, pages - 1);
  const picked = a.buddy && (partners.name(a.buddy) || journalName(a.buddy));
  const nav = `<div class="capture-nav"><b>${list.filter(camp.caught).length} capturas</b><span>${picked ? '♥ ' + picked : 'Sem acompanhante'}</span>
 <button onclick="capturePage--;openCamp(3)" ${capturePage ? '' : 'disabled'}>◀</button>${capturePage + 1}/${pages}<button onclick="capturePage++;openCamp(3)" ${capturePage + 1 < pages ? '' : 'disabled'}>▶</button></div>`;
  return (
    `<button class="nursery-launch" onclick="openCamp(5)">Incubadoras · ${a.eggs.length} ovos ${a.eggs.some((e) => e.steps >= camp.eggSteps[e.tier]) ? '· Chocar!' : '›'}</button>` +
    nav +
    '<p>Derrote cada espécie de 1 a 3 vezes ou encontre e derrote um shiny. Escolha quem vai seguir você sem entrar no combate.</p><div class="capture-grid">' +
    list
      .slice(capturePage * size, (capturePage + 1) * size)
      .map((id) => {
        const active = a.buddy === id,
          ok = camp.caught(id);
        return `<button class="${active ? 'packed' : ''}" aria-pressed="${active}" onclick="campAction('buddy',${active ? 0 : id})" ${ok ? '' : 'disabled'}><canvas width="108" height="98" data-buddy="${id}"></canvas><b>${a.shiny[id] ? '★ ' : ''}${partners.name(id) || journalName(id)}</b><small>${active ? '♥ Retirar' : ok ? 'Acompanhar' : a.seen[id] + ' / ' + camp.needed(id)}</small></button>`;
      })
      .join('') +
    '</div>'
  );
}
function campOptions() {
  const id = partners.dex(starter), a = camp.data;
  const tile = (go, dex, name, sub) =>
    `<button onclick="${go}"><canvas width="108" height="98" data-buddy="${dex}"></canvas><span>${name}<small>${sub}</small></span></button>`;
  return `<div class="camp-games" aria-label="Modos de jogo">${daily.card()}<div class="mode-grid">
 ${tile('arena.open()',145,'Arena offline','3×3 ou 4×4')}
 ${tile('rush.open()',720,'Anéis de Hoopa','Sequência de chefes')}
 ${tile("openTraining();document.querySelector('[data-tab=tower]').click()",891,'Torre de Kubfu','5 provas')}
 ${tile('openTraining()',id,'Campo de treino','Golpes e builds')}
 </div></div>
 <div class="camp-grid camp-tools">
 <button onclick="mobileSettings()">${icon('ring', 2)}Controles e minimapa</button>
 <button onclick="startPlayback()" ${savedRun ? '' : 'disabled'}>${icon('star', 6)}${savedRun ? 'Último replay' : 'Sem replay salvo'}</button>
 <button onclick="demoForm=0;demoAction='Walk';demo()">${icon('leaf', 0)}Animações</button>
 <button onclick="openJournal()">${icon('gem', 3)}Diário</button>
 ${a.looks[id] ? `<button onclick="camp.toggleShiny(${id});openCamp(4)">★ ${partners.title(starter)} · ${a.looks[id] === 1 ? 'Shiny' : 'Normal'}</button>` : ''}
 ${a.shadow ? `<button onclick="camp.purify();openCamp(4)" ${a.purified || a.shadowSteps < 18000 ? 'disabled' : ''}>${a.purified ? 'Mewtwo purificado · +10 PV' : a.shadowSteps >= 18000 ? 'Purificar Mewtwo · +10 PV' : 'Mewtwo Shadow · ' + a.shadowSteps + '/18000 passos'}</button>` : ''}
 <button onclick="imports()">${icon('orb', 5)}Importar e créditos</button></div>
 <p>As partidas e a coleção ficam salvas neste navegador. Treinos e replays não consomem itens nem rendem moedas.</p>`;
}
function openCamp(tab = 0) {
  if (playback) return;
  daily.restore();
  mode = 'camp';
  campTab = tab;
  const a = camp.load(),
    pages = [campMissions, campUpgrades, campShop, campCaptures, campOptions, campNursery];
  if (tab === 2 || tab === 5) camp.stamp();
  const tabs = campTabs
    .map(
      (title, i) =>
        `<button aria-pressed="${(tab === 5 ? 3 : tab) === i}" onclick="openCamp(${i})">${title}</button>`,
    )
    .join('');
  panel(
    `<div class="camp-top"><button onclick="menu()">‹ Voltar</button><span>Base</span><button id="roomOpen" onclick="room.open()">Quarto</button><strong>${campMoney(a.money)}</strong></div>`,
    `<nav>${tabs}</nav>${camp.offline ? '<small>Armazenamento indisponível. Progresso só nesta aba.</small>' : ''}<section class="camp-list">${pages[tab]()}</section>`,
    'camp-panel',
  );
}
