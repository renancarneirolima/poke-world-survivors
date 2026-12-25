// Ajustes da partida. Salve o arquivo, rode node build.cjs e reabra o HTML.
// Atributos individuais de parceiros, selvagens e chefes ficam em balance.js.

// Antes dos bônus da família. Distâncias em pixels do mapa e tempo em segundos.
const baseHp = 100;
const baseWalk = 68;
const basePickup = 30;

// Níveis das três formas. Mantenha o primeiro em 1 e os demais em ordem crescente.
const formLevels = [1, 12, 28];
// Custo do primeiro nível e aumentos por nível até o 20, até o 40 e a partir do 41.
const xpCurve = { start: 5, early: 9, middle: 15, late: 25 };

// As cartas shiny dão uma escolha extra. As raras podem dar dois níveis.
const shinyCardOdds = 1 / 64;
const rareCardOdds = 0.1;

// Dash de fogo. O motor usa duas unidades internas por pixel do mapa.
const DASH_TIME = 0.3;
const DASH_LENGTH = 148;
const DASH_RADIUS = 93;
const DASH_CD = 10;
