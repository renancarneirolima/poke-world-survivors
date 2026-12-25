// A forma orienta o desenho e o som. Cada técnica controla as colisões do próprio lançamento.
const moveGroups = {
  tutor: 'Tutor de golpes', boss: 'MTs de chefes', family: 'Famílias e ovos',
  event: 'Famílias e eventos', legend: 'Lendários', ultra: 'Ultra', regional: 'Regionais', winter: 'Inverno',
};
const catalogShapes = {
  shot: ['zip', 'guide split rear bounce', [
    '        aaa','      acedca','   a acedccba','    acddcccba',' a accccccba','  accbbbba',' abbbbaa','  aaa',
  ]],
  beam: ['beam', 'rear echo split cruel', [
    '           a','        a aca','         acea','       acdea','  a  accdea a','   accdeca','  acddea',' accdea','acdea  a','aea',' a',
  ]],
  slash: ['swipe', 'trail arc burst execute', [
    '            a','         a ac','       a  ace','     aa  aced','   aa   acedb','  a    acedb',' a    acedb',' a  aceedb','  acceedb','aceeedba','adcbaa','aaa',
  ]],
  wave: ['brine', 'arc cruel echo drain', [
    '      aaa','    acddcca','   aceddddca','  acedcbbcca',' acedca   aa',' aceda   a',' acedca  aca','abceddcaccdca','abbcccedeecca',' aabbbbbbaaa','   aaaaaa',
  ]],
  field: ['stealthRock', 'vortex drain burst hunter', [
    '     aaa','   acdedca','  acda aadca','  ada     ada','  aca     aca','   aba   aba','    a eba a',' aa  aca   aa','abdca   acdba',' abcceeeccba','    aaaaa',
  ]],
  guard: ['roll', 'echo drain hunter arc', [
    '     aaa',' aaacdedcaaa','acdcccecccdca','acbbcadacbbca',' acbcadacbca',' acbbadabbca','  acbadabca','  acbbebbca','   acbbbca','    acdca','     aaa',
  ]],
  dash: ['whoosh', 'burst hunter arc drain', [
    '  aa   aa','   aca  aca','   acda acda','    acda acda','aaa  acda acda','  abcceda acda','  aaccca acca','   acda acda','  acda acda','  aa   aa',
  ]],
  strike: ['uppercut', 'hunter burst drain echo', [
    ' a   a    a',' ac aea  ac','  caced ace',' a ceeeedca','aaccddddccaa',' aceecbceecca','  acdbbbdca',' aceecbceeda','acba cee acca','a   acda   aa','    aca',
  ]],
  orb: ['electroBall', 'cruel arc echo execute', [
    '     aaa','   acdedca','  acea acda',' acda   acda',' acea  a acda','acda  aea aca',' aca   a acda',' acda   acda','  abccaccba','   aabbbaa','      a',
  ]],
  storm: ['whirl', 'arc hunter echo burst', [
    '    aaaaa','  aacdddeca',' acecaaaadcba','acda     acca','acaaaaa  aba',' aceddccca','  abbbaddea','  aacccbbca',' acedbaaaa','  abbcca','    aaa',
  ]],
  fang: ['suckerPunch', 'cruel drain burst execute', [
    '  aaaaaaaaa',' acdccdccdca','  aedadadea','  acda adca','   aa   aa',' a   ccc   a',' acaa   aaca',' acda   adca','  aedaaadea','   abcddba','    aaaaa',
  ]],
  star: ['crit', 'burst arc echo hunter', [
    '      a','     aca','     ada','    aceda','aaaacdedcaaaa',' accdeeedcca','  abceedcba','   acdddcaa','  acdcabcdca','  acba  abca','  aa      aa',
  ]],
};

function catalogMove(group, id, name, type, shape, damage, cooldown, text, cast, options = {}) {
  const key = 'dex_' + id;
  if (!Object.hasOwn(moveGroups, group) || !/^[a-z][a-zA-Z0-9]*$/.test(id) ||
      !catalogShapes[shape] || !name || !text || typeof cast !== 'function' || !(damage > 0 && cooldown > 0))
    throw Error('Dados do catálogo inválidos para ' + key);
  const [cue, paths, pixels] = catalogShapes[shape];
  const icon = 'dex_' + shape;
  extraIcons[icon] = pixels;
  castCues[key] = [cue, 155];
  // As opções da direita trocam potência por frequência ou alcance.
  const boost = Math.max(1, Math.round(damage * 0.24));
  const stats = {
    damage: [damage, [2, boost], [4, boost, 0], [5, boost], [7, 0, boost], [8, boost]],
    area: [1, [3, 0.12], [7, 0.15, 0]],
    cooldown: [cooldown, [4, 0, -0.1 * cooldown], [6, -0.12 * cooldown]],
    knockback: 18,
    ...options.stats,
  };
  extraMove({
    key, name, type, icon, text, stats, paths: options.paths || paths, reach: options.reach,
    tags: options.tags || (shape === 'slash' ? ['slice'] : shape === 'fang' ? ['bite'] : []),
  }, cast);
  Object.assign(extraMoves[key], { group, id, shape });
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
