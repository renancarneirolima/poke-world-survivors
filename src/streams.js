// Cada sorteio usa seu próprio contador. Desenhar partículas nunca consome uma carta.
let streams = null;
function resetStreams(key) {
  streams = { key: key >>> 0, battle: 0, cards: 0, wild: 0, loot: 0, fx: 0 };
}
function sampleRun(channel, salt) {
  if (!streams) return Math.random();
  return seed(++streams[channel], streams.key ^ salt);
}
const runRandom = () => sampleRun('battle', 7231),
  cardRandom = () => sampleRun('cards', 70771),
  wildRandom = () => sampleRun('wild', 84292),
  lootRandom = () => sampleRun('loot', 13011),
  fxRandom = () => sampleRun('fx', 50196);
function progressAllowed() {
  return !!streams && !p?.training && !p?.watching && !p?.rush;
}
