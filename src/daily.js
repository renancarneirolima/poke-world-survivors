// Calendário de Brasília. A data determina a partida sem consultar o progresso
// da Base nem avançar nenhum dos sorteios de combate, cartas ou cenário.
const daily = (() => {
  const dayLength = 86400000;
  const today = (time = Date.now()) => Math.floor((time - 10800000) / dayLength);
  const memory = new Map();
  const saveKey = day => 'pws.daily.v1.' + day;
  let run = null;
  function families() {
    const pool = new Map();
    for (let i = 0; partners.valid(i); i++) {
      const id = partners.dex(i);
      if (partners.isLegend(i) || id === 891) continue;
      if (!pool.has(id)) pool.set(id, []);
      pool.get(id).push(i);
    }
    return [...pool.values()];
  }
  function settings(day = today()) {
    const pool = families();
    const cycle = Math.floor(day / pool.length);
    // Cada família aparece uma vez por ciclo. As rotas de Eevee dividem uma vaga.
    const order = pool.map(routes => ({
      routes, rank: seed(cycle + 83291, partners.dex(routes[0])),
    })).sort((a, b) => a.rank - b.rank);
    const routes = order[day - cycle * pool.length].routes;
    return {
      day,
      key: Math.floor(seed(day, 315901) * 1e9),
      who: routes[Math.floor(seed(day, 13647) * routes.length)],
      difficulty: seed(day, 18503) < 5 / 11 ? 1 : 2,
      outbreak: camp.today(day),
    };
  }
  function result(day = today()) {
    try {
      const record = JSON.parse(localStorage.getItem(saveKey(day)));
      const ok = n => Number.isSafeInteger(n) && n >= 0;
      if (record?.day === day && ok(record.seconds) && ok(record.kills) && ok(record.level) &&
          ok(record.bosses) && typeof record.won === 'boolean') return record;
    } catch {}
    return memory.get(day);
  }
  function scoreLine(score) {
    return fmt(score.seconds) + ' · Nv. ' + score.level + ' · ' + score.kills + ' derrotados' +
      (score.won ? ' · Vitória' : '');
  }
  function card() {
    const c = settings(), previous = result(c.day);
    const stamp = new Date(c.day * dayLength);
    const label = two(stamp.getUTCDate()) + '/' + two(stamp.getUTCMonth() + 1);
    const player = partners.title(c.who);
    const path = partners.dex(c.who) === 133 ? ' → ' + partners.title(c.who, 2) : '';
    return '<article id="dailyRun" class="daily-event camp-gift"><canvas data-buddy="' +
      partners.dex(c.who) + '" width="108" height="98"></canvas><div><b>Desafio do dia · ' + label +
      '</b><small>' + player + path + ' · ' + modes[c.difficulty] + ' · Surto de ' + journalName(c.outbreak) +
      '</small><small>Sem itens ou melhorias da Base. Muda à meia-noite de Brasília.</small><small>' +
      (previous ? 'Seu resultado · ' + scoreLine(previous) : 'Só a primeira tentativa concluída vale para o resultado local.') +
      '</small></div><button class="go" onclick="daily.start(' + c.day + ')">' +
      (previous ? 'Treinar' : 'Jogar') + ' ▶</button></article>';
  }
  function start(expectedDay) {
    if (playback || !['camp', 'lose', 'win'].includes(mode)) return;
    const c = settings();
    // Se o painel ficou aberto até virar o dia, mostre o novo parceiro antes de iniciar.
    if (expectedDay !== c.day) return openCamp(4);
    begin(c.key, false, c);
  }
  function restore() {
    if (!run) return;
    ({ starter, difficulty } = run.previous);
    run = null;
  }
  function prepare(challenge) {
    restore();
    if (!challenge || playback) return;
    run = {
      challenge, previous: { starter, difficulty },
      practice: !!result(challenge.day), submitted: false, won: false,
    };
    starter = challenge.who;
    difficulty = challenge.difficulty;
  }
  function setup() {
    const { day, outbreak } = run.challenge;
    const cfg = {
      ranks: camp.upgrades.map(() => 0), items: [], buddy: 0, shiny: false, outbreak,
    };
    if (tape) {
      tape.daily = day;
      tape.camp = cfg;
    }
    return cfg;
  }
  function finish(won, quit = false) {
    if (!run || run.practice || !progressAllowed()) return;
    const day = run.challenge.day;
    const t = rifts.time;
    if (quit && t < 60) return;
    // Outra aba pode ter terminado primeiro. Só a tentativa que registrou a
    // vitória pode continuar atualizando o tempo dela no modo sem fim.
    if (!run.submitted && result(day)) {
      run.practice = true;
      return;
    }
    run.won ||= won;
    const score = { day, seconds: Math.floor(t), kills, bosses: defeated, level: p.lv, won: run.won };
    run.submitted = true;
    memory.set(day, score);
    try { localStorage.setItem(saveKey(day), JSON.stringify(score)); } catch {}
  }
  function badge() {
    if (!run) return Number.isInteger(playback?.run?.daily) ? 'Desafio · ' : '';
    return run.practice ? 'Treino do dia · ' : 'Desafio do dia · ';
  }
  function notice() {
    if (!run) return 'O recorde de tempo fica salvo.';
    if (run.practice) return 'O treino preserva seu resultado do dia.';
    return rifts.time < 60
      ? 'Você ainda pode recomeçar o desafio sem gastar a tentativa.'
      : 'O tempo atual contará como seu resultado do dia.';
  }
  function summary() {
    if (!run) return '';
    const entry = result(run.challenge.day);
    return entry ? '<p>Resultado do dia · ' + scoreLine(entry) + '</p>' : '';
  }
  function retry() {
    const d = run.challenge.day;
    return '<button class="go" onclick="daily.start(' + d + ')">' +
      (today() === d ? 'Treinar o desafio' : 'Novo desafio') + ' ▶</button>';
  }
  return {
    settings, today, families, result, card, start, restore, prepare, setup,
    finish, notice, badge, summary, retry,
    get active() { return !!run; },
    get day() { return run?.challenge.day; },
  };
})();
