// A forma orienta o desenho e o som. Cada técnica controla as colisões do próprio lançamento.
const moveGroups = {
  tutor: 'Tutor de golpes', boss: 'MTs de chefes', family: 'Famílias e ovos',
  event: 'Famílias e eventos', legend: 'Lendários', ultra: 'Ultra', regional: 'Regionais', winter: 'Inverno',
};
const catalogShapes = {
  shot: ['zip', [
    '        aaa','      acedca','   a acedccba','    acddcccba',' a accccccba','  accbbbba',' abbbbaa','  aaa',
  ]],
  beam: ['beam', [
    '           a','        a aca','         acea','       acdea','  a  accdea a','   accdeca','  acddea',' accdea','acdea  a','aea',' a',
  ]],
  slash: ['swipe', [
    '            a','         a ac','       a  ace','     aa  aced','   aa   acedb','  a    acedb',' a    acedb',' a  aceedb','  acceedb','aceeedba','adcbaa','aaa',
  ]],
  wave: ['brine', [
    '      aaa','    acddcca','   aceddddca','  acedcbbcca',' acedca   aa',' aceda   a',' acedca  aca','abceddcaccdca','abbcccedeecca',' aabbbbbbaaa','   aaaaaa',
  ]],
  field: ['stealthRock', [
    '     aaa','   acdedca','  acda aadca','  ada     ada','  aca     aca','   aba   aba','    a eba a',' aa  aca   aa','abdca   acdba',' abcceeeccba','    aaaaa',
  ]],
  guard: ['roll', [
    '     aaa',' aaacdedcaaa','acdcccecccdca','acbbcadacbbca',' acbcadacbca',' acbbadabbca','  acbadabca','  acbbebbca','   acbbbca','    acdca','     aaa',
  ]],
  dash: ['whoosh', [
    '  aa   aa','   aca  aca','   acda acda','    acda acda','aaa  acda acda','  abcceda acda','  aaccca acca','   acda acda','  acda acda','  aa   aa',
  ]],
  strike: ['uppercut', [
    ' a   a    a',' ac aea  ac','  caced ace',' a ceeeedca','aaccddddccaa',' aceecbceecca','  acdbbbdca',' aceecbceeda','acba cee acca','a   acda   aa','    aca',
  ]],
  orb: ['electroBall', [
    '     aaa','   acdedca','  acea acda',' acda   acda',' acea  a acda','acda  aea aca',' aca   a acda',' acda   acda','  abccaccba','   aabbbaa','      a',
  ]],
  storm: ['whirl', [
    '    aaaaa','  aacdddeca',' acecaaaadcba','acda     acca','acaaaaa  aba',' aceddccca','  abbbaddea','  aacccbbca',' acedbaaaa','  abbcca','    aaa',
  ]],
  fang: ['suckerPunch', [
    '  aaaaaaaaa',' acdccdccdca','  aedadadea','  acda adca','   aa   aa',' a   ccc   a',' acaa   aaca',' acda   adca','  aedaaadea','   abcddba','    aaaaa',
  ]],
  star: ['crit', [
    '      a','     aca','     ada','    aceda','aaaacdedcaaaa',' accdeeedcca','  abceedcba','   acdddcaa','  acdcabcdca','  acba  abca','  aa      aa',
  ]],
};

function catalogMove(group, id, name, type, shape, text, cast, reach) {
  const key = 'dex_' + id;
  if (!Object.hasOwn(moveGroups, group) || !/^[a-z][a-zA-Z0-9]*$/.test(id) ||
      !catalogShapes[shape] || !name || !text || typeof cast !== 'function')
    throw Error('Dados do catálogo inválidos para ' + key);
  const [cue, pixels] = catalogShapes[shape];
  const icon = 'dex_' + shape;
  extraIcons[icon] = pixels;
  castCues[key] = [cue, 155];
  const profile = catalogBalance[id];
  if (!profile) throw Error('Golpe sem parâmetros ' + id);
  const { stats, paths, tags = [], labels, min } = profile;
  const base = (value) => Array.isArray(value) ? value[0] : value;
  if (!(base(stats.damage) > 0 && base(stats.cooldown) > 0)) throw Error('Atributos inválidos em ' + id);
  extraMove({ key, name, type, icon, text, stats, paths, tags, reach }, cast);
  if (labels) {
    for (const choice of pathsByMove[key][0]) {
      if (labels[choice[0]]) choice[1] = labels[choice[0]];
    }
  }
  Object.assign(extraMoves[key], { group, id, shape, minCooldown: min });
}
function moveGroup(key) {
  return extraMoves[key].group || (extraMoves[key].boss ? 'boss' : 'tutor');
}
function groupedMoves(keys) {
  const buckets = Object.fromEntries(Object.keys(moveGroups).map(id => [id, []]));
  for (const key of keys) buckets[moveGroup(key)].push(key);
  return Object.entries(buckets).filter(([, rows]) => rows.length > 0).map(([id, rows]) =>
    [id, rows.sort((a, b) => techniques[a].name.localeCompare(techniques[b].name, 'en'))]);
}
