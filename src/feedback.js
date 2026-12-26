// Duas faixas independentes. Um aviso de perigo não apaga a recompensa da exploração.
let urgent = null,
  messages = [];
function resetFeedback() {
  urgent = null;
  messages = [];
  msg = '';
  msgUntil = -1;
}
function warn(text, seconds = 1.4) {
  urgent = { text, until: clock + seconds };
}
function tickMessages() {
  if (urgent && clock >= urgent.until) urgent = null;
  if (clock >= msgUntil && messages.length) {
    const next = messages.shift();
    msg = next.text;
    msgUntil = clock + next.seconds;
  }
}
function say(text, seconds = 2) {
  if (msg === text && clock < msgUntil) {
    msgUntil = Math.max(msgUntil, clock + seconds);
    return;
  }
  if (!messages.some((m) => m.text === text)) {
    if (messages.length === 5) messages.shift();
    messages.push({ text, seconds });
  }
  tickMessages();
}
function paintMessages(g, sm, span = W, radarSpace = 0) {
  const y = boss ? (sm ? 104 : 91) : sm ? 81 : 70;
  const line = (text, py, ink) => {
    const letter = sm ? 16 : 18;
    g.font = letter + 'px pixel,monospace';
    const width = g.measureText(text).width,
      margin = Math.max(radarSpace + 16, touchSkill ? 131 + touchSkill.left / touchSkill.hudScale : sm ? 95 : 120),
      max = Math.max(170, span - 2 * margin);
    const size = Math.max(11, Math.min(letter, Math.floor((letter * max) / Math.max(1, width))));
    const w = Math.round((width * size) / letter) + 19;
    hudBox(g, span / 2 - w / 2, py - 11, w, 23, 6, '#151a33eb');
    label(g, text, span / 2, py, ink, size, 1);
  };
  if (urgent) line(urgent.text, y, '#ffab91');
  if (clock < msgUntil) line(msg, y + (urgent ? 26 : 0), '#ffecb3');
}
function popNumber(o, category, amount, color, prefix = '', suffix = '', big = false) {
  const list = (o.popups = (o.popups || []).filter((n) => n.age < n.len));
  let n = list.find((v) => v.category === category && v.age < 0.3);
  if (!n) {
    if (list.length >= 3) {
      const old = list.shift();
      old.age = old.len;
    }
    n = { category, amount: 0, age: 0, len: 0.63, c: color, big, dx: fxRandom() * 16 - 8 };
    list.push(n);
    numbers.push(n);
  }
  n.amount += amount;
  n.text = prefix + n.amount + suffix;
  n.x = o.x;
  n.y = o.y - (o.r || 12) - 6 - 11 * list.indexOf(n);
}
function hitSource(foe, what) {
  const who =
    foe.name || (typeof journalName === 'function' && journalName(foe.id)) || (foe.id ? 'Nº ' + foe.id : '');
  const label = [who, what].filter(Boolean).join(' · ');
  // O disparo pode acertar mesmo depois que o atacante saiu do campo.
  return foe.types?.length ? { label, types: foe.types, boss: !!(foe.big || foe.elite), kind: what } : label;
}

function projectileSource(source) {
  if (!source) return 'Disparo';
  return typeof source === 'string' ? { label: source, projectile: true } : { ...source, projectile: true };
}
