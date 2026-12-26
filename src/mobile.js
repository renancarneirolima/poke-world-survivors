// O Chrome exige um gesto para ocultar as barras e só aceita a rotação após entrar em tela cheia.
function setupPhoneDisplay() {
  const phone = navigator.userAgentData?.mobile ||
    (matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600);
  if (!phone) return;

  const root = document.documentElement;
  const installed = navigator.standalone || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  const active = () => document.fullscreenElement || document.webkitFullscreenElement;
  const supported = request && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true);
  const orientation = window.screen.orientation;
  function rotationHint() {
    if (innerWidth >= innerHeight || document.getElementById('rotationHint')) return;
    const hint = document.createElement('div');
    hint.id = 'rotationHint';
    hint.setAttribute('role', 'status');
    hint.textContent = 'Gire o celular para jogar na horizontal';
    document.body.appendChild(hint);
    setTimeout(() => hint.remove(), 3600);
  }
  async function landscape() {
    if (!orientation?.lock) return rotationHint();
    try {
      await orientation.lock('landscape');
    } catch {
      rotationHint();
    }
  }
  if (installed) {
    landscape();
    return;
  }
  if (!supported) {
    rotationHint();
    return;
  }

  root.classList.add('can-expand');
  document.addEventListener(root.requestFullscreen ? 'fullscreenchange' : 'webkitfullscreenchange', () => {
    root.classList.toggle('can-expand', !active());
    if (active()) landscape();
    else orientation?.unlock?.();
    resize();
  });
  // Depois de sair pelo sistema, só o botão da pausa volta a pedir tela cheia.
  let firstTap = true;
  document.addEventListener('click', async (event) => {
    if (!event.isTrusted || active() || (!firstTap && !event.target.closest('.expand-game'))) return;
    firstTap = false;
    try {
      await request.call(root, { navigationUI: 'hide' });
    } catch {
      rotationHint();
    }
  }, true);
}

// A preferência muda só a apresentação e a origem do gesto, nunca a simulação.
const controlOptions = {
  hand: ['Mão do direcional', 'Esquerda', 'Direita'],
  stick: ['Direcional', 'Flutuante', 'Fixo'],
  skill: ['Posição do especial', 'Padrão', 'Mais alto', 'Para dentro'],
  radar: ['Minimapa', 'Normal', 'Pequeno', 'Só botão'],
  effects: ['Partículas e números', 'Auto', 'Completos', 'Reduzidos'],
};
const mobilePrefs = (() => {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem('pws.controls.v1'));
  } catch {}
  const result = {};
  for (const [key, variants] of Object.entries(controlOptions)) {
    const value = saved?.[key];
    result[key] = Number.isInteger(value) && value >= 0 && value < variants.length - 1 ? value : 0;
  }
  return result;
})();
function lightEffects() {
  return mobilePrefs.effects === 2 || (mobilePrefs.effects === 0 && !!touchSkill);
}
function mobileSettings() {
  mode = 'mobile';
  const choices = Object.entries(controlOptions)
    .map(
      ([key, [title, ...variants]]) =>
        '<div class="control-set" role="group" aria-label="' +
        title +
        '"><b>' +
        title +
        '</b><div>' +
        variants
          .map(
            (label, i) =>
              '<button data-setting="' +
              key +
              '" data-option="' +
              i +
              '" aria-pressed="' +
              (mobilePrefs[key] === i) +
              '">' +
              label +
              '</button>',
          )
          .join('') +
        '</div></div>',
    )
    .join('');
  panel(
    'Controles e desempenho',
    '<div class="control-grid">' +
      choices +
      '<div class="control-note" role="status">Use o celular deitado. No modo Auto, os efeitos são reduzidos no celular.</div></div>' +
      '<div class="control-buttons"><button id="controlReset">Restaurar padrão</button> <button class="go" onclick="openCamp(4)">Voltar à Base</button></div>',
    'control-panel',
  );
  const change = () => {
    for (const btn of ui.querySelectorAll('button[data-setting]')) {
      btn.setAttribute(
        'aria-pressed',
        String(mobilePrefs[btn.dataset.setting] === Number(btn.dataset.option)),
      );
    }
    try {
      localStorage.setItem('pws.controls.v1', JSON.stringify(mobilePrefs));
    } catch {
      $('.control-note').textContent = 'As opções só valem até fechar esta aba.';
    }
    resize();
  };
  for (const btn of ui.querySelectorAll('button[data-setting]')) {
    btn.onclick = () => {
      mobilePrefs[btn.dataset.setting] = Number(btn.dataset.option);
      change();
    };
  }
  $('#controlReset').onclick = () => {
    for (const key of Object.keys(controlOptions)) mobilePrefs[key] = 0;
    change();
  };
}
