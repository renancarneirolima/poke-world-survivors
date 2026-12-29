// Regras de partida executadas sem navegador ou dependências externas.
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
process.chdir(path.join(__dirname, '..'));
const files = [
  'tuning',
  'sound',
  'core',
  'streams',
  'roamers',
  'evolution-items', 'camp', 'room', 'daily', 'rush', 'duels',
  'replay',
  'feedback',
  'balance',
  'progression',
  'deck',
  'recipes',
  'paths',
  'status',
  'attacks',
  'fire',
  'abilities',
  'specials', 'forms', 'mega-dex', 'mega-specials', 'mega-abilities', 'unique-specials',
  'survival',
  'legends', 'domains', 'festival-fights', 'ultra-hunt',
];
files.push(
  'hordes',
  'navigation',
  'encounters',
  'alphas',
  'tension',
  'families',
  'passives', 'legend-paths', 'legend-quests', 'legend-traits', 'family-abilities', 'species-traits', 'line-traits', 'plans', 'dojo',
  'fusions',
  'techniques',
  'kanto',
  'johto-hoenn',
  'sinnoh-unova',
  'kalos-alola',
  'galar-paldea',
  'lessons',
  'tempest',
  'gallop',
  'quakes',
  'machines',
  'shop-moves',
  'climate-moves',
  'pulses',
  'catalog-balance',
  'catalog',
  'catalog-winter',
  'catalog-regional',
  'catalog-ultra',
  'catalog-legends',
  'catalog-events',
  'catalog-family',
  'family-look',
  'legend-look',
);
files.push('props', 'field', 'world', 'maze-art', 'site-art', 'cabins', 'beacons', 'map', 'climate');
files.push('events', 'oddities', 'curses', 'missions', 'secret', 'partner-lines', 'partners', 'family-kits','mega-traits', 'field-traits', 'ancient-traits', 'winter-traits', 'wild-traits', 'journal', 'mobile', 'rifts', 'expeditions');
const catalog = require('./catalog.json');
const catalogSize = Object.values(catalog).flat().length;
const source = files.map((f) => fs.readFileSync('src/' + f + '.js', 'utf8')).join('\n');
const run = (code) =>
  vm.runInNewContext(source + '\n' + code, { assert, catalog, catalogSize, world: { getContext: () => null }, console });
run(`
for(let d=0;d<modes.length;d++)for(let level=1;level<100;level++)
  assert(costFor(level+1,d)>costFor(level,d))
function burst(){}
let screen=''
function draft(){screen='card'}
function evolution(){screen='evolution'}
for(starter=0;starter<27;starter++){
 const at=12; assert.equal(firstEvolution(),at);p={lv:at-1,form:0,pace:0,power:1,hp:6,max:100,xp:0}
 p.xp=needXP()+costFor(at,difficulty)+2
 p.dash={};assert(!advanceLevel());p.dash=null
 assert(advanceLevel());assert.equal(p.id,ids[starter]+1);assert.equal(screen,'evolution')
 assert.equal(p.hp,Math.min(p.max,6+p.max-100+Math.floor(p.max*.5)));assert(p.power>=1);assert.equal(p.types,partnerStats[ids[starter]][0][1])
 assert(advanceLevel());assert.equal(p.lv,at+1);assert.equal(p.xp,2);assert.equal(screen,'card')
 if(starter===1){p.xp=needXP();assert(advanceLevel());assert.equal(p.lv,14);assert.equal(p.form,1);assert.equal(screen,"card")}
 p.lv=27;p.xp=needXP();assert(advanceLevel());assert.equal(p.id,ids[starter]+2)
}
for(let i=0;i<800;i++)dropCrystal({x:i,y:0})
dropCrystal({elite:true,x:1,y:2})
assert(loot.length<=260)
assert.equal(loot.reduce((s,l)=>s+l.value,0),807)
`);
console.log('OK · XP, cristais e evolução dos 27 parceiros');

run(`
for(starter=0;starter<27;starter++){
 p={lv:1,hp:100,max:100,moves:{[opening()]:1},evolved:{},form:0}
 for(let k of gear)p[k]=0
 let first=rollOffer(true)
 assert.equal(first.cards.length,3)
 for(let lv=1;lv<=110;lv++){
  p.lv=lv;p.form=lv>=28?2:lv>=firstEvolution()?1:0
  let offer=lv===1?first:rollOffer(false,lv%11===0)
  assert.equal(new Set(offer.cards.map(c=>c.key)).size,offer.cards.length)
  for(const c of offer.cards)if(c.key!=='hp')assert(levelOf(c.key)+c.gain<=capFor(c.key))
  let chosen=offer.cards.find(c=>!canReplace(c.key));if(chosen)applyCard(chosen)
  assert(Object.keys(p.moves).length<=6)
 }
}
`);
console.log('OK · escolha inicial, limites e cartas sem repetições');

run(`
for(starter=0;starter<3;starter++)for(let key in recipeItems){
 p={moves:{[key]:7},form:2,lv:31,hp:80,max:100,evolved:{}}
 for(let k of gear)p[k]=0
 assert(!readyFor(key))
 p.moves[key]++;assert(!readyFor(key))
 p[recipeItems[key]]=1
 if(key==='basic'){p.form=1;assert(!readyFor(key));p.form=2}
 assert(readyFor(key))
 let card=rollOffer(false).cards[0]
 assert.equal(card.key,key);assert(card.evolve)
 applyCard(card)
 assert(p.evolved[key]&&!readyFor(key))
 assert.equal(capFor(key),12);assert.equal(p.moves[key],8)
 assert.equal(p[recipeItems[key]],1)
}
`);
console.log('OK · receitas, prioridade, requisitos e itens preservados');

run(`
for(let key of ['basic','orbit','ball','trail','wisp','dragon','bolt','ice',...Object.keys(techniques)]){
 p={moves:{[key]:2},mods:{},evolved:{},form:1,lv:20,hp:100,max:100}
 let card={key,gain:2}
 assert.equal(unlockAt(card),4)
 applyCard(card,forkChoices(key,4)[0][0])
 assert.equal(levelOf(key),4)
 assert.equal(unlockAt(card),0)
 applyCard(card)
 if(['legend','ultra'].includes(extraMoves[key]?.group)) {
   assert.equal(levelOf(key),5)
   assert.equal(capFor(key),5)
   assert.equal(unlockAt(card),0)
   assert.equal(forkChoices(key,7).length,0)
   assert.equal(p.mods[key].length,1)
   assert.equal(forkChoices(key,4).length,2)
   assert.notEqual(forkChoices(key,4)[0][1],forkChoices(key,4)[1][1])
   assert(!cardPool().some(([candidate])=>candidate===key))
   continue
 }
 assert.equal(unlockAt(card),7)
 applyCard(card,forkChoices(key,7)[1][0])
 assert.equal(paceOf(key),1)
 const paths = [...forkChoices(key,4),...forkChoices(key,7)]
 assert.equal(new Set(paths.map(v=>v[0])).size,4)
 assert(paths.every(([id,name,desc])=>!!name && !!desc && !['tempo','force','surge'].includes(id)))
 assert.equal(p.mods[key].length,2)
}
`);
console.log('OK · caminhos dos golpes e saltos de nível raro');

run(`
p={x:0,y:0,lv:10,band:0,power:1,item:0}
let e={hp:100,max:100,x:5,y:0}
inflict(e,1,true);clock=.3;inflict(e,1,true)
clock=.51;updateAilment(e);assert(e.hp<100)
const h=e.hp;updateAilment(e);assert.equal(h,e.hp)
clock=4;updateAilment(e);assert.equal(e.burning,null)
inflict(e,2,true);assert(e.chill>clock&&e.x>5)
inflict(e,0,true);assert.equal(e.poison.stacks,1)
`);
console.log('OK · queimadura, veneno, lentidão e empurrão');

run(`
p={lv:12,hp:100,max:100,form:1,moves:{basic:1,orbit:1,ball:1,trail:1,wisp:1},evolved:{}}
for(let k of gear)p[k]=0
assert(freshMoves().every(k=>cardPool().some(([id,w])=>k===id&&w===2)))
applyCard({key:'dragon',gain:1})
let choices=remainingChoices([{key:'dragon'},{key:'bolt'},{key:'speed'}],0)
assert.equal(choices.length,1);assert.equal(choices[0].key,'speed')
assert.equal(remainingChoices([{key:'dragon'},{key:'bolt'}],0)[0].key,'hp')
`);
console.log('OK · sexto espaço e escolha shiny');

run(`
function burst(){}
starter=1
p={x:0,y:0,lv:28,angle:Math.PI,form:2,power:1,band:0,item:1,clay:0,mods:{},moves:{basic:8,wisp:8},evolved:{},fires:[]}
assert.equal(skill(),'Ember')
applyCard({evolve:true,key:'basic'});assert.equal(skill(),'Flamethrower')
assert.equal(resultName('wisp'),'Inferno')
en=[{x:80,y:0,hp:500,r:10},{x:-80,y:0,hp:500,r:10},{x:273,y:4,hp:500,r:10}]
resetStreams(17);igniteJet(0,en[0])
for(let i=0;i<62;i++){clock+=1/90;updateFire(1/90);tickActions()}
assert(en[0].hp<500&&en[0].burning);assert.equal(en[1].hp,500)
assert.equal(p.angle,Math.PI);assert.equal(p.jet,null);assert.equal(p.fires.length,1)
clock+=2;updateFire(.01);assert.equal(p.fires.length,0)
fireWisp({x:0,y:0,bonfire:true,s:attackStats('wisp',8,true)});assert.equal(shots.length,3)
assert(shots.every(b=>!b.bad&&b.k===1&&b.pierce===1&&b.len===1.2))
`);
console.log('OK · Flamethrower, área em chamas e três disparos de Inferno');

run(`
for(starter=0;starter<27;starter++){
 assert.notEqual(specialName(0),specialName(2));assert.equal(specialName(0),specialName(1))
}
assert.equal(specialName(2,2),'Hydro Cannon')
assert.equal(specialName(0,0),'Grass Knot')
assert.equal(specialName(2,6),'Solar Blade')
`);
console.log('OK · especiais por forma');

run(`
let signatures=new Set()
for(const id of Object.keys(families)){
 starter=+id
 let line=families[id]
 assert(!signatures.has(opening()));signatures.add(opening())
 assert.equal(line.sets.map(x=>x.length).join(','),'6,2,2')
 p={moves:{[opening()]:1},form:0,mods:{},evolved:{},lv:1,hp:100,max:100}
 familyBonus()
 assert(!rollOffer(true).cards.some(c=>c.key===opening()))
 for(const form of [0,1,2]){
   p.form=form
   p.lv=[1,12,28][form]
   assert.equal(new Set(learnableMoves()).size,6+2*form)
   for(let key of learnableMoves()){
     assert(forkChoices(key,4),names[starter]+' '+key)
     if(recipeItems[key])assert(gear.includes(recipeItems[key])&&resultName(key)&&technique(key),key)
   }
   if(form)assert(freshMoves().every(k=>cardPool().some(([id,w])=>k===id&&w===2)))
 }
}
console.log('OK · '+signatures.size+' assinaturas, estágios e receitas')
`);

run(`
for(let [w,h] of [[740,434],[500,880],[1340,440]]) {
 W=w;H=h
 for(let i=0;i<360;i++){
  let a=i*TAU/360,r=entranceDistance(a)
  assert(Math.abs(r*Math.cos(a))>W/2+34||Math.abs(r*Math.sin(a))>H/2+34)
 }
}
`);
console.log('OK · entrada das hordas fora da tela');

run(`
mapSeed=112
p={x:0,y:0,hp:15,max:100,lv:3,xp:0,ult:4,prizes:0}
clock=1
function burst(){}
resetField()
const site=fieldPoints.find(o=>o.key==='0,0/0')
p.x=site.x;p.y=site.y
updateField(.01)
assert.equal(p.buffs[1],21)
p.x+=4000;updateField(.01);clock=3;p.x-=4000;updateField(.01);assert.equal(p.buffs[1],21)
gift(0);gift(5);gift(6);gift(3)
assert.equal(p.hp,75);assert.equal(p.xp,needXP());assert.equal(p.balls,1);assert.equal(p.ult,0)
`);
console.log('OK · bônus do mapa e coleta única');

run(`
function burst(){}
mapSeed=284;clock=2;p={x:0,y:0,prizes:0,hp:4,max:100,ult:4}
resetField()
for(const h of [fieldPoints.find(o=>o.tutorial),fieldPoints.find(o=>o.clinic)]){
 assert(landmarkSpace(h.x,h.y))
 p.x=h.x;p.y=h.y-32
 p.dash={};updateField(1);assert(!spent.has(h.key))
 p.dash=null;updateField(.2);assert(!spent.has(h.key))
 p.y+=110;updateField(.5);p.y-=110;updateField(.26);assert(!spent.has(h.key))
 updateField(.36);assert(spent.has(h.key))
 updateField(1);assert.equal(p.prizes,1)
}
assert.equal(p.hp,100);assert.equal(p.ult,0)
resetField();assert.equal(spent.size,0)
`);
console.log('OK · entrada, saída, baú e cura nas casas');

run(`
W=738;H=434;p={x:0,y:0}
mapSeed=12;resetField()
for(let full of [true,false]){
 let b=radarBounds(full),z=mapCoord(b,p)
 assert(z.x===b.X&&z.y===b.Y)
 assert(mapCoord(b,{x:-8000,y:7000},true).x>=b.x)
 if(!full)assert(radarHit(b.X,b.Y))
}
const cabin=fieldPoints.find(o=>o.tutorial);pinAt({x:cabin.x+13,y:cabin.y-6});assert.equal(mapName(waypoint),'Casa do baú')
spent.add(waypoint.key);checkPin();assert.equal(waypoint,null)
pinAt({x:-170,y:91});assert.equal(mapName(waypoint),'X Attack');resetField();assert.equal(waypoint,null)
`);
console.log('OK · escalas, ícones e destino do mapa');

run(`
p={x:120,y:0,angle:Math.PI/2,moving:true}
let e={x:0,y:0,hp:30,max:80,elite:true,r:12,uid:3,home:2}
clock=141;difficulty=0;assert.equal(wildAim(e),0)
difficulty=1;assert(wildAim(e)>0)
tier=1;wildVolley(e,wildAim(e));assert.equal(shots.length,5)
assert(shots.every(b=>b.bad&&b.k===6&&b.hostileIcon==='star'))
eliteWarning(e);eliteWarning(e);assert.equal(traps.length,3)
assert.equal(bodyDamage({contact:10,burning:{until:clock+1}}),5)
`);
console.log('OK · mira antecipada, tiros do bioma e contra-ataque de elite');

run(`
function burst(){}
mode='play';clock=1
p={x:0,y:0,inv:0,lv:30,form:2,moves:{},fires:[],angle:Math.PI/2,ult:0}
starter=1;keys.d=true;superMove();keys.d=false
assert.equal(p.ult,10)
for(let i=0;i<30;i++){clock+=.01;stepMotion(.01)}
assert.equal(p.x,DASH_LENGTH); assert.equal(p.y,0);assert.equal(p.fires.length,1)
assert.equal(p.fires[0].x,p.x);updateFire(.01)
starter=2;p.x=0;p.ult=0;shots=[{x:0,y:50,bad:true},{x:0,y:-105,bad:true}]
p.angle=Math.PI/2;superMove();clock+=.55;tickActions();clock+=.07;tickActions()
assert.equal(shots.length,1);assert.equal(shots[0].y,-105)
assert.equal(p.specialField?.kind,2)
starter=6;p.ult=0;superMove();assert.equal(p.ult,0)
grantPrizeTest()
function grantPrizeTest(){p.prizes=0;grantPrize('Baú');gift(6);assert.equal(p.prizes,1);assert.equal(p.balls,1);assert.equal(p.prizeTitles[0],'Baú')}
`);
console.log('OK · direção do dash, fogo na chegada, defesa do jato e recompensa certa');

run(`
p={x:0,y:0,angle:0,moving:true,form:0}
const runner={x:0,y:190,r:12,uid:17,flank:1}
clock=1;windUpRush(runner,190);assert(!runner.dash)
clock=52;windUpRush(runner,190);assert(runner.dash.delay>=.5)
assert(runner.dash.a>-Math.PI/2&&runner.dash.a<0)
runner.dash=null;windUpRush(runner,190);assert(!runner.dash)
assert(targetInRange(runner));runner.y=330;assert.equal(targetInRange(runner),null)
p.form=2;assert(targetInRange(runner))
assert(hordeBudget(60).rate<hordeBudget(150).rate)
assert(statsAt(100,60).hp>statsAt(100,0).hp)
`);
console.log('OK · alcance de mira, investida e crescimento da horda');

run(`
p={power:1,item:0,band:0}
Math.random=()=>.5;function testHit(element){
 const e={x:1,y:1,hp:200,r:8}
 damage(e,100,2,false,false,element)
 return 200-e.hp
}
for(const [id,fire,water] of [['clear',100,100],['rain',75,150],['sun',150,75]]){
 clock=10;beginWeather(id,50)
 assert.equal(testHit(1),fire)
 assert.equal(testHit(2),water)
 assert.equal(testHit(9),100)
 assert.equal(testHit(11),100)
}
`);
console.log('OK · chuva, sol forte, duração e tipos independentes da cor');

run(`
starter=1;difficulty=1;clock=0
p={x:0,y:0,lv:1,form:0,hp:50,max:90,moves:{basic:1},evolved:{},mods:{},pace:0,power:1}
familyBonus()
const equip=(key,gain=1)=>applyCard({key,gain})
assert.equal(p.hp,90);assert.equal(p.power,1.15)
equip('vest',2);assert.equal(p.max,130);assert.equal(afterDefense(12),10);assert.equal(afterDefense(2),1)
p.hp=110;forget('vest');assert.equal(p.max,90);assert.equal(p.hp,90);assert.equal(afterDefense(12),12)
equip('scarf');assert.equal(walkSpeed(),73.5*unitScale);forget('scarf');assert.equal(walkSpeed(),68*unitScale)
p.hp=32;equip('left');tickEquipment(10);assert.equal(p.hp,35);forget('left');tickEquipment(10);assert.equal(p.hp,35)
equip('toxin')
let victim={x:5,y:0,r:10,hp:70,burning:{stacks:1,pulse:0,until:1,power:10}}
updateAilment(victim);assert.equal(victim.hp,58)
`);
console.log('OK · regeneração, defesa, velocidade, dano contínuo e troca de equipamento');

run(`
difficulty=0;mapSeed=28;clock=1;p={x:0,y:0,angle:0,prizes:0,rerolls:2,inv:0}
W=900;H=500;function burst(){};function spawnWild(){let e={s:1};en.push(e);return e}
resetField()
const tower=district(0,0).find(o=>o.kind===-2)
assert(tower&&landmarkSpace(tower.x,tower.y))
pinAt(tower);assert.equal(mapName(waypoint),'Farol')
p.x=tower.x;p.y=tower.y
chargeBeacon(.5);p.x+=190;chargeBeacon(.5);assert.equal(defense,null)
p.x=tower.x;boss={};chargeBeacon(5);assert.equal(defense,null);boss=null
for(let i=0;i<160;i++)chargeBeacon(.05)
assert.equal(p.rerolls,3);assert.equal(p.prizes,1);assert.equal(en.length,10);assert(spent.has(tower.key))
checkPin();assert.equal(waypoint,null)
chargeBeacon(8);assert.equal(p.prizes,1)
`);
console.log('OK · defesa do farol, duas ondas, recompensa única e pausa no chefe');

run(`
assert.deepEqual([...wildStage(59.99)],[60,1.4,40])
assert.equal(wildStage(60)[1],2.2)
assert.equal(wildStage(780)[1],9)
difficulty=0;clock=781;boss=null;assert.equal(hordeBudget().cap,300)
let wild={hp:10,max:10};rarityOfWild(wild,1/450);assert(!wild.shiny)
rarityOfWild(wild,0);assert(wild.shiny&&wild.hp===80)
dropCrystal(wild);assert.equal(loot[0].value,10)
let main={big:true,hp:60,max:60};rarityOfWild(main,0);assert(!main.shiny)
`);
console.log('OK · patamares da horda e probabilidades de shiny');

run(`
assert.deepEqual(modes,['Fácil','Normal','Difícil','Pesadelo'])
assert.equal(modes[difficulty],'Normal')
assert.deepEqual(difficultySettings.slice(0,3),[
 {wild:1,life:1,hit:1,rate:1,speed:1,ramp:1,heal:1,inv:.45},
 {wild:1.16,life:1.4,hit:1.45,rate:1.25,speed:1.1,ramp:1.12,heal:1,inv:.36},
 {wild:1.16,life:1.8,hit:2,rate:1.5,speed:1.2,ramp:1.25,heal:.5,inv:.27}
])
assert.deepEqual(difficultySettings.map(d=>d.inv),[.45,.36,.27,.225])
for(const table of [difficultySettings,tensionGains,finalPushResistance,alphaRules,spitDifficulty,nestRules]){
 assert.equal(table.length,modes.length)
 for(const row of table)assert((typeof row==='number'?[row]:Object.values(row)).every(Number.isFinite))
}
for(const key of ['life','hit','speed','rate','ramp'])assert(difficultySettings[3][key]>difficultySettings[2][key])
for(const key of ['heal','inv'])assert(difficultySettings[3][key]<difficultySettings[2][key])
for(const id of Object.keys(wildProfiles)){
 const r=wildProfiles[id];assert(r,id)
 for(difficulty=0;difficulty<modes.length;difficulty++)for(let t of [0,60,480,540,900,1800,1860]){
  let e=statsAt(id,t,false,rules(),.5)
  let m=t/60, extra=Math.max(0,m-8), scale=1.08**Math.max(m-30,0)
  const boost=difficulty===0 ? 1 : 1.16
  assert.equal(e.max,Math.round(r[1]*rules().life*scale*(1+(m*.24+extra*.60)*rules().ramp)*boost))
  assert(Math.abs(e.contact-r[2]*scale*(1+(m*.07+extra*.12)*rules().ramp)*boost)<1e-6)
 }
}
difficulty=0
assert.equal(statsAt(10,0).max,10)
assert.equal(statsAt(100,60).max,25)
assert.equal(statsAt(95,150,true).max,1100)
assert.equal(statsAt(150,900,true).xp,0)
assert.equal(typeFactor(1,[0,16]),2)
assert.equal(typeFactor(1,[9,2]),1)
assert.equal(typeFactor(8,[12,2]),.5)
assert.equal(typeFactor(1,[9]),1.5)
assert.equal(typeFactor(1,[2]),.75)
`);
console.log('OK · curvatura de PV e dano, tipos, tempo, dificuldades e chefes');

run(`
for(let d=0;d<modes.length;d++){
 difficulty=d
 for(let lv=1;lv<=200;lv++)assert.equal(costFor(lv),5+9*(lv-1)+6*Math.max(0,lv-20)+10*Math.max(0,lv-40))
}
for(starter=0;starter<27;starter++){
 p={form:0};familyBonus()
 const [types,bonuses]=partnerStats[ids[starter]]
 for(let step=0;step<3;step++){
  if(step){p.form=step;addFormStats()}
  const total=k=>bonuses.slice(0,step+1).reduce((n,b)=>n+(b[k]||0),0)
  assert.equal(p.types,types[step]);assert.equal(p.max,100+total('maxHp'))
  assert(Math.abs(p.power-1-total('might'))<1e-6);assert.equal(p.armor,total('armor'))
  if(starter===1)assert.equal(p.max,[90,115,155][step])
 }
}
`);
console.log('OK · 200 níveis nas quatro dificuldades e bônus das 81 formas');

run(`
mapSeed=331;p={x:0,y:0,types:[1],pace:0};
const visits=()=>Array.from({length:33},(_,i)=>biomeAt((i-16)*950,i*250).id)
const path=visits()
mapSeed=222;assert.notDeepEqual(visits(),path)
mapSeed=331;assert.deepEqual(visits(),path)
assert.equal(TILE,288)
for(let x=-280;x<=280;x+=10)assert(!terrainBlocked(x,0,8))
walkTerrain(0,1);assert.equal(p.x,68*unitScale)
`);
console.log('OK · regiões por semente e área inicial transitável');

run(`function burst(){};mapSeed=284;clock=2;W=800;H=506;p={x:0,y:0,hp:100,max:100};resetField();
let berryTree
for(let i=0;i<200&&!berryTree;i++){
 p.x=800*i;refreshProps()
 berryTree=props.find(o=>o.kind===1)
}
assert(berryTree);hitProps(berryTree.x,berryTree.y,8);hitProps(berryTree.x,berryTree.y,8);assert.equal(berryTree.hp,2)
clock+=.21;hitProps(berryTree.x,berryTree.y,8); clock+=.21;sliceProps(berryTree.x-30,berryTree.y,berryTree.x+30,berryTree.y,2);assert.equal(berryTree.hp,0);assert.equal(fieldDrops.length,1)
p.x+=10000;refreshProps();p.x-=10000;refreshProps();assert(!props.some(o=>o.key===berryTree.key))
let j=0,counters=[0,0,0],sites={}
for(let i=10;i<100010;i++){const o=propSpot(i,-2,'route');if(o){j++;counters[o.kind]++}
const h=district(i,3)[0];if(h?.site)sites[h.site]=(sites[h.site]||0)+1}
assert(Object.keys(sites).length===5)
assert(j>21000&&j<23000)
let tunnel,maze
for(let i=0;i<200&&!(tunnel&&maze);i++){
 let h=district(i,6)[0]
 if(h?.site==='maze')maze=h
 if(h?.site==='tunnel')tunnel=h
}
assert(tunnel&&maze)
p.x=tunnel.x;p.y=tunnel.y
updateField(.39);assert(!transit);updateField(.01);assert(transit)
updateField(1);assert.equal(p.x,tunnel.x+248.5)
const beforeTrip=p.hp
damage(p,90,4,false,false,'Areia');assert.equal(p.hp,beforeTrip)
const exit=fieldPoints.find(o=>o.exit&&o.x===tunnel.toX&&o.y===tunnel.y)
assert(exit&&exit.toX===tunnel.x);assert.equal(exit.x-tunnel.x,497)
updateField(.99);assert(transit);updateField(.01);assert.equal(transit,null)
assert.equal(p.x,exit.x);assert.equal(p.y,exit.y+14)
assert(spent.has(tunnel.key)&&spent.has(exit.key))
p.y=exit.y;updateField(.5);assert(!transit&&!visit)
siteCache.clear();fieldArea=''
p.x=tunnel.x;updateField(.5);assert(!transit&&!visit)
resetField()
p.x=exit.x;p.y=exit.y;updateField(.4);assert(transit)
for(let i=0;i<180;i++)visitCabin(1/90)
assert(!transit);assert.equal(p.x,tunnel.x);assert.equal(p.y,tunnel.y+14)
p.y=tunnel.y;updateField(.5);assert(!transit&&!visit)
p.x=exit.x;updateField(.5);assert(!transit&&!visit)
assert.equal(mazeWalls(maze).length,27)
assert.equal(supplyWeight(7,0,450),5.5);gift(10);p.hp=0;assert(tryRevive());assert.equal(p.hp,50);assert.equal(p.inv,2)`);
console.log('OK · objetos, probabilidades, túneis, labirintos e Revive');

run(`
starter=1;p={form:0,hp:10,lv:2,moves:{basic:2,ball:3},evolved:{},mods:{}}
familyBonus()
let weights=()=>Object.fromEntries(cardPool())
assert.equal(weights().basic,1.3);assert.equal(weights().trail,1);assert.equal(weights().speed,.8)
assert(!weights().barb);assert.equal(weights().fang,.8)
p.form=1;p.lv=12;assert.equal(weights().tail,2);p.lv=15;assert.equal(weights().tail,1)
equipmentRank('speed',5);assert(Math.abs(paceOf('basic')-.65)<1e-9);assert(!weights().speed)
forget('speed');p.lv=19;assert(!weights().speed);p.lv++;assert.equal(weights().speed,.8)
for(let t=0;t<150;t++){
 const prev=['basic','trail','speed'];const cards=rollOffer(false,false,prev).cards
 assert(cards.every(c=>!prev.includes(c.key)))
 assert(cards.every(c=>levelOf(c.key)+c.gain<=capFor(c.key)))
}
`);
run(`
starter=1;p={form:0,hp:90,lv:4,moves:{basic:3},evolved:{},mods:{}};familyBonus()
Math.random=()=>.06
const draw=()=>rollOffer(false).cards.find(c=>c.key==='basic')
for(const [rank,gain,path] of [[1,2,0],[2,1,0],[3,1,4],[4,2,0],[5,1,0],[6,1,7],[7,1,0]]){
 p.moves.basic=rank;const c=draw()
 assert.equal(c.gain,gain);assert.equal(unlockAt(c),path)
}
p.moves.basic=3;Math.random=()=>0
const shiny=draw()
assert(shiny.free&&unlockAt(shiny)===4)
applyCard(shiny,'rear');assert.equal(p.moves.basic,4);assert(hasPath('basic','rear'))
`);
console.log('OK · pesos das cartas, escolhas de caminho, trocas e bloqueio de cinco níveis');

run(`
const events=[];let at=0;mapSeed=127;clock=0;W=800;H=506;p={x:0,y:0,hp:100,max:100}
for(let i=0;i<8;i++){
 clock=at;assert.equal(activeGrades(),stageGrades[i]);for(let j=0;j<100;j++)assert(activeGrades().includes(wildProfiles[habitat(0,0)][0]))
 for(difficulty=0;difficulty<modes.length;difficulty++)assert(Math.abs(hordeBudget().cap-stages[i][2]*[1,1.45,1.74,2.03][difficulty])<1e-7)
 at=stages[i][0];
}
for(difficulty=0;difficulty<modes.length;difficulty++){
 resetTension();clock=601;tension.reach=1;p.hp=100
 for(let i=0;i<182;i++)tickTension(.5)
 assert.equal(tension.rate,[1.25,1.6,2.5,2.75][difficulty]);assert.equal(lootShare({})*tension.rate,1);assert.equal(lootShare({big:true}),1)
 p.hp=40;for(let i=0;i<62;i++)tickTension(.5)
 assert.equal(tension.level,0)
}
function tensionWave(k,n){events.push(n)}
events.length=0;waveIndex=0;clock=74;scheduledWaves();assert.equal(events.length,0)
clock=900;scheduledWaves();scheduledWaves();assert.equal(events.join(','),'16,24,28,10,36,30,40,40,60')
assert.equal(bossTimes.join(','),'150,300,420,570,720,900')
`);
console.log('OK · faixas, limites, pressão adaptativa, queda de pressão, eventos e chefes');

run(`
W=844;H=390;clock=0;mapSeed=456;p={x:0,y:0};resetStreams(mapSeed)
function spawnWild(big,a,range,id){const e={id};en.push(e);return e}
for(difficulty=0;difficulty<modes.length;difficulty++){
  const factor=difficulty===0 ? 1 : 1.16
  const prev={...rules(), wild:1}
  for(const id of Object.keys(bossProfiles)){
    assert.deepEqual(statsAt(id,900,true,rules(),.5),statsAt(id,900,true,prev,.5))
  }
  for(const kind of ['ring','swarm']){
    en=[];tensionWave(kind,25,10)
    assert.equal(en.length,Math.round(25*factor))
  }
  const first=hordeBudget(0)
  assert(Math.abs(first.rate-1.4*prev.rate*factor)<1e-8)
  assert(Math.abs(first.cap-40*prev.rate*factor)<1e-8)
  playback={classicRules:prev}
  assert.equal(hordeBudget(0).rate,1.4*prev.rate)
  en=[];tensionWave('ring',25,10);assert.equal(en.length,25)
  playback=null
}
`);
console.log('OK · +16% nas hordas e nos grupos, preservando Fácil, chefes e replays anteriores');

run(`
function motion(){return null}
clock=1;difficulty=1;resetTension()
p={x:0,y:0,hp:100,max:100,r:12,inv:0}
const e={x:18,y:0,contact:10,r:11}
basicHit(e);assert.equal(e.x,23);assert.equal(p.hp,85);assert.equal(p.inv,.36)
e.x=18;basicHit(e);assert.equal(p.hp,85)
for(let i=0;i<4;i++){p.inv=0;clock++;e.x=19;basicHit(e)}
assert.equal(p.recentHits.length,3);assert.equal(p.recentHits[0].at,3)
en=[{x:47,y:1,r:11,hp:1},{x:49,y:0,r:11,hp:1},{x:390,y:0,r:11,hp:1}];spreadHorde()
assert(en[0].x<47&&en[1].x>49&&en[2].x===390)
`);
console.log('OK · contato sem atraso, proteção entre golpes, histórico e separação da horda');

run(`
starter=1;p={form:2,moves:{basic:8,wisp:3},evolved:{},mods:{},lv:30,banished:new Set(['speed'])}
familyBonus();p.item=1
let card=ballCard();assert(card.evolve);applyCard(card);assert(p.evolved.basic)
for(let i=0;i<200;i++){
 const pick=ballCard()
 assert.equal(pick.gain,1);assert(!unlockAt(pick));assert(!['speed','wisp'].includes(pick.key))
 for(const c of rollOffer(false,true).cards)assert(!unlockAt(c))
}
`);
console.log('OK · Poké Ball, evolução automática, esquecimento e prêmio sem bifurcação');

run(`
const seen=new Set()
for(starter=0;starter<27;starter++){
 p={form:2,lv:30,moves:{},evolved:{},mods:{},buffs:{}}
 for(const key of [...learnableMoves(),...(starter ? [] : extraKeys())]){
  for(const up of [false,true]){
   if(up&&!recipeItems[key])continue
   for(let rank=up?8:1;rank<=(up?12:capFor(key));rank++){
    for(let variant=0;variant<(capFor(key)===5?2:4);variant++){
     p.mods[key]=[forkChoices(key,4)[variant%2][0],forkChoices(key,7)[variant>>1]?.[0]].filter(Boolean)
     const stats=attackStats(key,rank,up)
     for(const field of ['cooldown','damage','area','duration','amount','speed'])
       assert(Number.isFinite(stats[field])&&stats[field]>=0,[starter,key,up,rank,field].join('/'))
     if(stats.status)assert(Number.isFinite(stats.time+stats.chance+stats.power),key)
    }
   }
   seen.add((up?'super':'')+(key==='basic'?['leaf','ember','gun'][starter%3]:key==='orbit'&&starter%3===2?'whirl':key))
  }
 }
}
assert.equal(Object.keys(moveTuning).length,159 + catalogSize)
const registered = extraKeys().filter(k => extraMoves[k].group);
assert.equal(registered.length, catalogSize);
for (const [group, ids] of Object.entries(catalog)) for (const id of ids) {
 const key = 'dex_' + id;
 assert.equal(extraMoves[key]?.group,group,key);
 assert(techniques[key].text.length > 10 && extraIcons[techniques[key].icon] && castCues[key],key)
}
for(let k in moveTuning)assert(seen.has(k),'Sem teste '+k)
starter=1;p.mods={}
assert.equal(attackStats('basic',1,false).damage,10)
assert.equal(attackStats('basic',8,false).amount,4)
assert.equal(attackStats('basic',8,true).damage,18)
assert.equal(attackStats('basic',12,true).damage,23)
`);
console.log('OK · níveis e bifurcações em',159 + catalogSize,'perfis de golpe');

run(`
function sequence(extra){
 resetStreams(65726)
 return Array.from({length:80},()=>{
  if(extra){fxRandom();lootRandom();runRandom()}
  return [cardRandom(),wildRandom()]
 })
}
assert.deepEqual(sequence(false),sequence(true))
resetStreams(0);let first=cardRandom();resetStreams(1);assert.notEqual(first,cardRandom())
`);
console.log('OK · sorteios independentes de cartas, selvagens, efeitos, itens e dano');

run(`
clock=0;resetFeedback();say('Receita');say('Prêmio',1);say('Prêmio',1);warn('Chefe',.5)
assert.equal(messages.length,1);assert.equal(msg,'Receita');assert.equal(urgent.text,'Chefe')
clock=2.1;tickMessages();assert(!urgent);assert.equal(msg,'Prêmio')
const o={x:0,y:0,hp:50}
for(let i=0;i<10;i++)popNumber(o,'dano',3,'white')
assert.equal(numbers.length,1);assert.equal(numbers[0].amount,30)
for(let i=0;i<4;i++)popNumber(o,'classe'+i,4,'red')
assert.equal(o.popups.length,3);assert.equal(numbers.filter(n=>n.age<n.len).length,3)
const attacker={name:'Beartic',move:'Blizzard'}
danger(1,2,10,.4,3,hitSource(attacker,attacker.move));attacker.name='Outro'
assert.equal(traps[0].source,'Beartic · Blizzard')
`);
console.log('OK · histórico, agrupamento de dano e filas de aviso');

run(`
function burst(){}; W=860;H=540;mapSeed=284;clock=40;difficulty=2
p={x:0,y:0,hp:31,max:100,inv:0,types:[1],power:1};en=[{x:0,y:0,hp:100,max:100,types:[9]},{x:5,y:0,hp:100,max:100,types:[0]}]
beginWeather('snow',40);weatherDamage();weatherDamage()
assert.equal(p.hp,30);assert.equal(p.inv,0);assert.equal(en[0].hp,100);assert.equal(en[1].hp,92)
biome=biomes[1];updateClimate();assert.notEqual(sky?.id,'snow')
resetClimate();resetEvents();resetField();clock=1
const f=eventMarker('fountain',0,0,'Fonte de cura');Object.assign(f,{time:0,charges:6});fieldEvents.push(f)
p.hp=100;tickEncounter(f,1);assert.equal(f.charges,6);p.hp=10;pinAt(f);assert.equal(mapName(waypoint),'Fonte de cura')
for(let i=0;i<6;i++)tickEvents(.45)
assert.equal(waypoint,null);assert(p.hp>10);assert.equal(fieldEvents.length,0)
let guardas=0;function eventAmbush(o,n){guardas+=n}
const chest={x:0,y:0,kind:'chest',time:0};tickEncounter(chest,2);p.x=60;tickEncounter(chest,1);assert.equal(chest.time,1.5);assert.equal(guardas,8)
for(let t of bossTimes)for(let i=-25;i<45;i++)assert(!missionWindow(t+i))
assert(missionWindow(195));assert(!missionWindow(810))
let rewards=0;function grantPrize(){rewards++}
clock=200;assert(startMission('collect'));for(let o of [...missionMarks()]){p.x=o.x;p.y=o.y;tickMissions(.01)}
tickMissions(.01);assert.equal(rewards,1);assert(!activeMission)
`);
console.log('OK · imunidades, piso de PV, fontes, arcas e janelas das missões');

run(`
function burst(){};function terrainBlocked(){return true}
p={x:0,y:100,hp:100,max:100};clock=220;difficulty=0
spitVolley({x:0,y:0,uid:5,types:[4],r:10,contact:10,spitter:{aim:0,range:92,flavor:shotTraits(4)}})
assert(tension.puddles.length);assert(shots.every(s=>s.vx>0))
project(.01);assert.equal(tension.puddles.length,0);assert.equal(shots.length,0);assert.equal(p.hp,100)
`);
console.log('OK · direção do disparo fixada na carga e veneno bloqueado pelo terreno');

run(`
for(starter=0;starter<27;starter++){
 const choices=passiveOptions()
 assert.equal(new Set(choices).size,3);assert(choices.every(key=>abilityBook[key]))
 p={passive:choices[0],max:90,hp:29}
 assert.equal(passiveDamage(starter%3),1.5)
 assert.equal(passiveDamage((starter+1)%3),1)
 for(let life of [30,31,90]){p.hp=life;assert.equal(passiveDamage(starter%3),1)}
}
starter=2;p={moves:{ice:8,basic:8},evolved:{}}
assert.equal(availableFusions()[0].recipe.name,'Freeze-Dry')
assert.equal(fusionCatalog().length,8)
`);
console.log('OK · limiar das habilidades das 27 famílias e receitas de fusão');

run(`
for(starter=0;starter<27;starter++){
 for(const key of [...families[starter].sets.flat(),...(starter ? [] : extraKeys())])for(const rank of [4,7])for(const gain of [1,2])for(const [path] of forkChoices(key,rank)){
 p={moves:{[key]:rank-1},mods:{[key]:rank===7?[forkChoices(key,4)[0][0]]:[]},evolved:{},hp:90,max:90,form:2,power:1}
 const card={key,gain};const snapshot=JSON.stringify(p);const stats=projectedStats(card,path);cardChange(card,path)
 assert.equal(JSON.stringify(p),snapshot);applyCard(card,path);assert.deepEqual(attackStats(key),stats)
 }
}
`);
console.log('OK · prévia das duas opções em cartas normais e raras de todas as famílias');

run(`
W=800;H=500;clock=130;spawn=1;p={x:0,y:0};function tensionSpawn(){return {hp:1}}
const keep=[{cast:{}},{spitter:{charging:.5}},{dash:{}},{shiny:true},{big:true},{x:405}]
en=keep.map(o=>({hp:1,x:650,y:0,born:0,...o}));en.push({hp:1,x:650,y:0,born:100})
fillHorde(6);assert(en.slice(0,-1).every(e=>e.hp===1));assert.equal(en.at(-1).hp,0);assert.equal(loot.length,0)
`);
console.log('OK · renovação protege quem está na tela, em ação e shiny');

run(`
function motion(){return null}
clock=0;difficulty=2;resetTension()
p={x:0,y:0,hp:250,max:250,r:12,inv:0,buffs:{}}
const wild=()=>({x:18,y:0,r:11,contact:5})
const a=wild(),b=wild(),bossFoe={...wild(),big:true},elite={...wild(),elite:true}
function touch(foe,time){clock=time;foe.x=18;basicHit(foe);assert.equal(foe.x,23)}
touch(a,0);assert.equal(p.hp,240);assert.equal(p.inv,.27)
touch(b,.1);assert.equal(p.hp,240)
assert(Math.abs(a.push.x - 120/9)<1e-6);assert(!b.push)
p.inv=0;touch(a,.31);assert.equal(p.hp,230);assert.equal(p.inv,.27)
touch(b,.31);assert.equal(p.hp,230);assert(!b.push)
p.inv=0;touch(b,.62);assert.equal(p.hp,220)
assert(Math.abs(b.push.x - 120/9)<1e-6)
p.inv=0;p.buffs[4]=1.6;touch(a,1.5);assert.equal(p.hp,220)
touch(a,1.6);assert.equal(p.hp,210)
for(const foe of [bossFoe,elite]){
 const hp=p.hp;const now=clock
 p.inv=0;touch(foe,now+.31);p.inv=0;touch(foe,now+.62);assert.equal(p.hp,hp-20)
}
`);
console.log('OK · contato respeita a proteção global e só empurra o agressor em acertos efetivos');

run(`
starter=0;p={moves:{},evolved:{},mods:{}}
assert.equal(attackStats('leech').damage,attackStats('leech',1).damage)
for(let n=1;n<=30;n++){
 const axis=1.71, full=TAU/n;
 const fan=Array.from({length:n},(_,j)=>shotAngle(axis,j,n,.17))
 assert.equal(new Set(fan).size,n);assert(fan.includes(axis))
 for(let j=0;j<n;j++)assert.equal(shotAngle(axis,j,n,full),axis+(j-(n-1)/2)*full)
}
`);
console.log('OK · leques no eixo sem duplicação, círculos uniformes e Leech Seed sem nível');

run(`
clock=171
p={x:211,y:-107,r:12,angle:0,moving:true}
for(const [width,height] of [[900,506],[506,900],[500,434]]){
 W=width;H=height
 const e={big:true,x:-1200,y:-107,r:27,hp:742,cd:1.35}
 const place=()=>{e.x=p.x-1200;e.y=p.y}
 const far=()=>Math.abs(e.x-p.x)>W/2+e.r||Math.abs(e.y-p.y)>H/2+e.r
 for(let i=0;i<8;i++){
  place();p.angle=i*Math.PI/4;relocate(e)
  const expected=p.angle+(i%2?-1:1)*Math.PI/3
  assert(Math.abs(Math.cos(angle(p,e)-expected)-1)<1e-8)
  assert(far()&&dist(e,p)>p.r+e.r+34)
  assert.equal(e.hp,742);assert.equal(e.cd,1.35)
 }
 place();const cast={fire:()=>{}};e.cast=cast;relocate(e);assert.equal(e.x,p.x-1200);assert.equal(e.cast,cast)
 e.cast=null;const dash={a:0,delay:.23,life:.3};e.dash=dash;relocate(e);assert.equal(e.x,p.x-1200);assert.equal(e.dash,dash)
 e.dash=null;p.moving=false;relocate(e);assert(far()&&e.x<p.x&&Math.abs(e.y-p.y)<1e-8);p.moving=true
}
`);
console.log('OK · retorno alternado do chefe fora da câmera, sem mover ataques em curso');

run(`
function burst(){};let picks=0,forms=0;function draft(){picks++}function evolution(){forms++}
starter=1;p={lv:10,xp:costFor(10)-2,x:0,y:0,form:0,hp:90,max:90,power:1,pace:0}
gift(5);gift(5);assert.equal(p.xp,costFor(10)+costFor(11))
assert(advanceLevel());assert(advanceLevel());assert(!advanceLevel());assert.equal(p.xp,0)
assert.equal(p.lv,12);assert.equal(forms,1);assert.equal(picks,1)
p.xp=costFor(12)+3;gift(5);assert.equal(p.xp,costFor(12)+costFor(13))
`);
console.log('OK · Rare Candy completa uma barra por doce e mantém os níveis pendentes');

run(`
W=850;H=506;p={x:0,y:0};clock=12;fieldPoints=[];fieldDrops=[];props=[];resetEvents()
const pile=(x,y,n,value=1)=>Array.from({length:n},(_,i)=>({x:x+i%3-1,y:y+i%4-2,kind:0,value,pull:false}))
loot=[...pile(500,0,4,20),...pile(-300,0,10).map(c=>({...c,pull:true})),...pile(250,-200,10).map(c=>({...c,kind:1}))]
assert(!xpGroups(true).length)
loot.push(...pile(-336,-224,10))
let spot=xpGroups(true)[0];assert.equal(spot.count,10);assert.equal(xpGroups(false).length,1)
const grab=spot.xpAnchor;fieldPoints=[{x:grab.x,y:grab.y,kind:-2,key:'farol'}]
spot=xpGroups(true)[0];assert(dist(spot,grab)>0);pinAt(spot)
assert(waypoint.x===grab.x&&waypoint.y===grab.y&&mapName(waypoint).includes('10 XP'));grab.pull=true;checkPin();assert.equal(waypoint,null)
fieldPoints=[];loot=[]
for(let i=0;i<8;i++)loot.push(...pile((i%4)*360-540, i<4?370:-370, i+5))
const snapshot=JSON.stringify(loot)
assert.equal(xpGroups(false).length,3);assert.equal(xpGroups(true).length,5)
assert.equal(xpGroups(false)[0].count,12);assert.equal(JSON.stringify(loot),snapshot)
`);
console.log('OK · grupos de cristais, limites do radar, marcação e coleta intacta');

run(`
starter=2;clock=12
p={x:0,y:0,hp:100,max:100,form:0,moves:{spin:1},evolved:{},mods:{},cooldowns:{}}
let hits=[];function attack(obj,a,dt,fire){fire()}function act(key,target){hits.push(target)}
const far={hp:200,x:240,y:0,r:27,big:true},near={hp:20,x:30,y:0,r:11}
en=[far];runTechniques(far);assert(!p.cooldowns.spin);assert.equal(hits.length,0)
en.push(near);runTechniques(far);assert(p.cooldowns.spin>clock);assert.equal(hits.pop(),near)
en=[far];p.moves={shell:8};runTechniques(far);assert(!p.cooldowns.shell)
p.evolved.shell=true;runTechniques(far);assert.equal(hits.pop(),far)
for(const key of Object.keys(meleeReach)){p.evolved={};p.moves={[key]:1};p.cooldowns={};runTechniques(far);assert(!p.cooldowns[key],key)}
`);
console.log('OK · alcance corpo a corpo, proteção de perto e onda de Liquidation à distância');

run(`
starter=2;clock=1;p={power:1,form:0,moves:{shell:1,mud:1},mods:{},evolved:{}};Math.random=()=>.5
const e={x:0,y:0,uid:101,hp:900,max:900,contact:20,r:10}
const mark=attackStats('shell');attackStatus(e,mark,10);assert.equal(incomingFactor(e),1)
mark.chance=1;attackStatus(e,mark,10);attackStatus(e,mark,10)
damage(e,100,2);assert.equal(e.hp,770);assert.equal(bodyDamage(e),20)
attackStatus(e,attackStats('mud'),10);assert.equal(bodyDamage(e),15);shoot(e,0,1,20,100,5,1)
assert.equal(shots.at(-1).d,15)
attackStatus(e,attackStats('tail',8,true),10);attackStatus(e,attackStats('mud'),10);assert.equal(bodyDamage(e),14)
clock=4;assert.equal(bodyDamage(e),20);assert.equal(shots.at(-1).d,15)
assert.equal(incomingFactor(e),1.3);clock=5;assert.equal(incomingFactor(e),1)
`);
console.log('OK · marcas acumuladas e enfraquecimento, com recarga e expiração independentes');

run(`
function collideLandmark(){};let obstacle=Infinity;function terrainBlocked(x,y,r){return x+r>=obstacle}
starter=2;p={moves:{basic:8},evolved:{},mods:{}}
function push(big,up,dt){
 const e={x:0,y:0,r:11,hp:500,big,types:[0]},s=attackStats('basic',8,up),b={angle:0,wave:{}}
 waterImpact(e,b,s);tickPush(e,dt);waterImpact(e,b,s)
 for(let i=0;i<20;i++)tickPush(e,dt)
 assert.equal(e.y,0);assert.equal(e.push,null);return e.x
}
const jet=push(false,false,1/90),pump=push(false,true,1/90)
assert(jet>0&&jet<pump&&pump<=44);assert(push(true,true,1/90)<jet);assert(Math.abs(push(false,true,.025)-pump)<.001)
obstacle=25;assert(push(false,true,1/90)<17)
`);
console.log('OK · recuo dos jatos, limite de uma vez por rajada e colisão com terreno');

run(`
function burst(){};function voltorb(){return {x:50,y:0,id:100,contact:12,hp:25,r:11,flash:0}}
p={x:0,y:0,r:12,inv:0,hp:90,max:90,buffs:{}};difficulty=0;clock=72;resetFeedback()
let v=voltorb();assert(voltStep(v,.2));assert.equal(urgent,null);assert.equal(p.hp,90)
p.x=-24;voltStep(v,.9);assert.equal(v.hp,0);assert.equal(p.hp,90);assert.equal(loot.length,0)
p.x=0;v=voltorb();voltStep(v,.55);v.hp=0;assert(!voltStep(v,.56));assert.equal(p.hp,90)
v=voltorb();for(let i=1;i<99;i++)voltStep(v,1/90)
assert.equal(v.beep,6);assert.equal(urgent,null);assert.equal(p.hp,90);voltStep(v,1/90);assert.equal(p.hp,60);assert(p.recentHits[0].source.includes('Self-Destruct'))
assert(voltStep({...voltorb(),elite:true},.2))
`);
console.log('OK · Voltorb com seis bipes sem aviso visual, tempo para fugir, interrupção e explosão sem XP gratuito');

run(`
mapSeed=5;resetStreams(mapSeed);p={x:0,y:0,hp:90,max:90,lv:1,glideX:125,glideY:0};clock=0;
const counts=[3,4,4,5,5,4,5,4], replaced=[3,2,2,2,3,2,2,2]
for (let seedNo=1;seedNo<=150;seedNo++){
 const plan=planEncounters(seedNo)
 assert.deepEqual(plan,planEncounters(seedNo))
 for(const [i,r] of plan.rounds.entries()){
  assert.equal(new Set(r.ids).size,counts[i]);assert.equal(r.keep,counts[i]-replaced[i])
  assert.deepEqual(r.ids.map(wildTier).sort(),stageGrades[i].slice().sort())
  assert(r.ids.filter(k=>!ordinary(k)).length<=(i?1:0))
  assert(encounterWeights(r,2,6).every(([k])=>ordinary(k)))
  assert(r.ids.slice(0,r.keep).every(k=>plan.rounds[i-1].ids.includes(k)))
  if(i){assert(r.ids.slice(r.keep).includes(r.runner));assert(ordinary(r.runner))}
  else assert.equal(r.runner,null)
  if(i>=2){assert(!r.ids.includes(r.spitter)); assert.equal(wildTier(r.spitter),stageGrades[i][0]);assert(ordinary(r.spitter))}
  for(const [j,[id,w]] of r.pool.entries())assert.equal(w,!ordinary(id)?1:j<r.keep?3:id===r.runner?2:4)
 }
 for(const [i,id] of plan.events.entries()){
  const [,kind,,grade,forced]=waveEvents[i];if(forced)assert.equal(id,forced);else{assert.equal(wildTier(id),grade);assert(ordinary(id))}
 }
}
assert.equal(streams.wild,0)
const group={pool:[[10,4],[16,3],[100,1]],plain:[[10,4],[16,3]]}
assert.deepEqual(encounterWeights(group,0,0).map(a=>a[1]),[4,9,1])
assert.deepEqual(encounterWeights(group,2,0).map(a=>a[1]),[4,3,3])
assert.deepEqual(encounterWeights(group,2,6).map(a=>a[1]),[4,3])
const racer={x:0,y:100,max:50,s:120}
runnerStats(racer);assert.equal(racer.hp,35);assert.equal(racer.s,62*unitScale)
assert.equal(intercept(racer,100,50),Math.atan2(-100,125));assert.equal(intercept(racer,100,200),Math.atan2(-100,62.5))
clock=102;const r=currentRound();assert.deepEqual(r,planEncounters(5).rounds[1])
p.lv=75;assert.equal(r,currentRound());clock=120;assert.notEqual(currentRound(),r)
`);
console.log('OK · 150 sementes com elencos, renovação de espécies, afinidades, corredores e atiradores');

run(`
const approx=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' != '+y)
W=900;H=500;en=[];p={x:0,y:0,hp:100,max:100};boss=null
const perSecond=[1.4,2.2,3,3.6,4.2,5,7,9],limit=[40,70,100,130,160,200,250,300]
for(difficulty=0;difficulty<modes.length;difficulty++){
 const more=[1,1.45,1.74,2.03][difficulty]
 for(const [i,t] of [0,60,120,180,300,420,600,780].entries()){
  clock=t
  for(p.lv of [1,12,28,70]){
   approx(hordeBudget().rate,perSecond[i]*more);approx(hordeBudget().cap,limit[i]*more)
   if(i)approx(hordeBudget(t-.001).rate,perSecond[i-1]*more)
  }
 }
}
difficulty=0;clock=150;boss={x:150,y:0,spawned:150,index:0}
tickTension(0);approx(hordeBudget().rate,.9);assert.equal(hordeBudget().cap,100)
boss.x=1400;tickTension(0);approx(hordeBudget().rate,3)
clock=210;boss.x=140;tickTension(0);approx(hordeBudget().rate,3.6)
clock=901;boss.index=5;tickTension(0);approx(hordeBudget().rate,1.8);assert.equal(hordeBudget().cap,75)
boss=null;endless={defeats:0,waves:0,nextWave:940};tickTension(0);
clock=1200;approx(hordeBudget().rate,14.4);approx(hordeBudget().cap,420);
clock=3600;let flow=hordeBudget();approx(flow.weight,1.15);approx(flow.cap,1200);approx(flow.rate*flow.weight,57.6)
const one=weighWild({max:100,contact:20},flow.weight)
assert.equal(one.hp,115);approx(one.contact,20*1.15**.25);approx(lootShare(one),1.15)
const waves=[];function tensionWave(...values){waves.push(values)}
clock=939;overtimeWave(1);assert.equal(waves.length,0)
clock=940;overtimeWave(1);overtimeWave(1);assert.equal(waves.length,1);assert.equal(waves[0][0],'ring');assert.equal(waves[0][1],33)
clock=980;overtimeWave(1);assert.equal(waves.length,2);assert.equal(waves[1][1],35)
const far={x:-1000,y:1200};relocate(far);assert.equal(far.x,700);assert.equal(far.y,-840)
`);
console.log('OK · taxas por tempo, independência de nível, redução com chefes e escalada do modo sem fim');

run(`
const viewCases=[[1440,810,1,480,270,3],[1152,648,1,576,324,2],[1920,1080,1,480,270,4],[393,852,1,198,426,2],[393,852,3,236,512,5]]
for(const [w,h,d,x,y,k] of viewCases){
 const fit=fieldView(w,h,d);assert.equal(fit.w/unitScale,x);assert.equal(fit.h/unitScale,y);assert.equal(fit.css*unitScale*d,k)
}
assert.equal(Object.keys(bodyMetrics).length,1029)
for(const [id,[w,h,y]] of Object.entries(bodyMetrics)){
 assert(w>0&&h>0&&Number.isFinite(y));assert.equal(bodyRadius(+id),Math.max(5,Math.round(w*.32))*unitScale*(+id===493?2:1))
}
assert.deepEqual(fieldBody(4),[19,22,5]);assert.deepEqual(fieldBody(95),[24,47,4])
mapSeed=19;clock=1;starter=1;difficulty=0
function terrainSurface(){return 'ground'}function settleTerrain(){}
p={x:0,y:0,form:0,pace:0,buffs:{}};familyBonus()
for(let form=0;form<3;form++){
 if(form){p.form++;addFormStats()}
 let from=p.x;for(let i=0;i<90;i++)walkTerrain(0,1/90)
 assert(Math.abs((p.x-from)/unitScale-[68,71,77][form])<1e-7)
 assert.equal(p.r,bodyRadius(4+form,true))
}
for(const id of Object.keys(wildProfiles)){
 for(const roll of [0,.5,1]){
  const e=statsAt(id,0,false,rules(),roll)
  const expected=wildProfiles[id][3]*(.92+.16*roll)*unitScale
  assert(Math.abs(foeSpeed(e)-expected)<1e-8)
  e.flash=.1;assert(Math.abs(foeSpeed(e)-expected*.35)<1e-8)
 }
}
`);
console.log('OK · câmera, 1029 medidas, velocidades por forma e desaceleração por dano');

run(`
mapSeed=230;W=1000;H=600;p={x:0,y:0,hp:80,max:90,lv:12,r:12};en=[];clock=239;difficulty=0;
function spawnWild(big,dir,range,id){const e={id, x:range,y:0, hp:40,max:40, s:90,contact:10,r:11,flash:0};en.push(e);return e}
function journalName(){return 'Teste'}
function burst(){}function tickPose(){}function damage(){hits++}
let hits=0
scheduleAlpha();assert(!en.length);clock=240;scheduleAlpha()
const a=en[0];assert(a.alpha&&a.big&&ordinary(a.id));assert.equal(a.max,480);assert.equal(a.r,22);assert.equal(a.mass,400)
assert.equal(wildTier(a.id),Math.max(...currentRound().plain.map(([id])=>wildTier(id))))
assert(nextAlpha>=325&&nextAlpha<=340)
a.x=120;a.alpha.wait=0;alphaStep(a,.01);assert.equal(a.dash.delay,.6)
for(let n=0;n<50;n++)alphaStep(a,1/90)
assert.equal(a.x,120);assert(!hits)
for(let n=0;n<100;n++)alphaStep(a,1/90)
assert(!a.dash);assert.equal(hits,1)
clock=390;scheduleAlpha();assert.equal(en.length,1)
a.hp=0;alphaPrize(a);assert.equal(loot.length,6);assert(loot.every(g=>g.value===Math.ceil(costFor(12)/6)))
assert(fieldDrops.some(o=>o.kind===18));assert.equal(nextAlpha,415)
clock=417;boss={spawned:400};scheduleAlpha();assert.equal(en.length,1)
clock=450;scheduleAlpha();assert.equal(en.length,2)
difficulty=2;clock=610;scheduleAlpha();assert.equal(en.length,3);assert.equal(en[2].hp,896)
clock=810;scheduleAlpha();assert.equal(en.length,3)
en=[];clock=870;scheduleAlpha();assert.equal(en.length,0)
`);
console.log('OK · Alfas por etapa, limite simultâneo, espera, aviso da investida e prêmio por nível');

run(`
function damage(){}function burst(){}
starter=6;mapSeed=1928;clock=1;mode='play'
p={x:1178,y:144,inv:0,lv:1,form:0,moves:{},fires:[],angle:Math.PI/2,ult:0}
en=[{x:1263,y:144,hp:100,r:8}]
assert(terrainBlocked(1281,144,8))
superMove();for(let n=0;n<11;n++){clock+=1/90;tickActions(1/90)}
const cut=effects.find(o=>o.style==='cut')
assert(!terrainBlocked(p.x,p.y,8));assert.equal(cut.x,p.x);assert.equal(cut.y,p.y)
assert.equal(p.angle,Math.PI/2)
`);
console.log('OK · impacto de Leaf Blade fora da pedra, sem virar o parceiro');

run(`
starter=1
p={form:2,hp:155,lv:30,moves:{basic:8,dragon:3},evolved:{},mods:{}}
familyBonus()
for(const k of ['item','band','speed','egg','clay','pull'])equipmentRank(k,1)
const cards=[{key:'basic',evolve:true,gain:0},{key:'item',gain:2},{key:'fang',gain:1,free:true}]
assert(readyFor('basic'))
forget('item');applyCard(cards[2]);assert(!readyFor('basic'))
assert.equal(remainingChoices(cards,2).map(c=>c.key).join(','),'hp')
assert.equal(remainingChoices([...cards,{key:'dragon',gain:1}],2)[0].key,'dragon')
assert.equal(p.resting.item,35)
`);
console.log('OK · troca shiny revalida receitas e respeita o descanso do item descartado');

run(`
function burst(){}
mapSeed=112;clock=1;W=850;H=506;p={x:0,y:0,hp:15,max:100,lv:3,xp:0,ult:4,prizes:0}
resetField()
const item=fieldPoints.find(o=>o.kind===1)
pinAt(item)
gift(15);gift(16);assert(!spent.has(item.key))
dropSupply(0,0,14);updateField(1/90)
assert(spent.has(item.key));assert.equal(fieldDrops.length,1);assert(fieldDrops[0].pull)
assert.equal(waypoint,fieldDrops[0])
gift(14);assert.equal(fieldDrops.length,1)
p.x=4000
for(let i=0;i<360;i++)updateField(1/90)
assert.equal(p.buffs[1],21)
p.x=item.x;p.y=item.y;clock=3;updateField(.01);assert.equal(p.buffs[1],21)
assert.equal(waypoint,null);assert(!fieldDrops.length)
`);
console.log('OK · Super Rod atrai o item do bloco uma única vez e conserva o destino');

run(`
function burst(){}function draft(){}function evolution(){}
assert.deepEqual([1,2,20,21,40,41].map(costFor),[5,14,176,191,476,501])
Object.assign(xpCurve, {start:3,early:2,middle:4,late:6})
assert.deepEqual([1,2,20,21,40,41].map(costFor),[3,5,41,45,121,127])
formLevels[1]=3;formLevels[2]=5
starter=1;p={id:4,lv:1,form:0,pace:0,hp:90,max:90,power:1,xp:0}
for(const form of [0,1,1,2,2]){
 p.xp=needXP()
 assert(advanceLevel());assert.equal(p.form,form);assert.equal(p.id,4+form)
}
`);
console.log('OK · níveis de evolução e curva de XP configuráveis');

run(`
difficulty=0;endless=false
assert.equal(stages.length,stageGrades.length);assert.equal(stages.length,newSlots.length)
assert.equal(stages.at(-1)[0],Infinity)
for(const [i,[end,rate,limit]] of stages.entries()){
 assert(end>(stages[i-1]?.[0]??0)&&rate>0&&limit>0)
 assert(newSlots[i]>0&&newSlots[i]<=stageGrades[i].length)
}
stages[0][1]=2;stages[0][2]=64
assert.equal(hordeBudget(0).rate,2);assert.equal(hordeBudget(0).cap,64)
assert.equal(hordeBudget(60).rate,2.2)
const baseline=statsAt(10,0,false,rules(),0.5)
wildGrowth.life=1;wildGrowth.hit=1
const after=statsAt(10,60,false,rules(),0.5)
assert.equal(after.hp,2*baseline.hp);assert.equal(after.contact,2*baseline.contact)
`);
console.log('OK · ajustes independentes de taxa, limite, PV e dano dos selvagens');

run(`
function burst(){}
starter=1
p={x:0,y:0,lv:28,angle:Math.PI,form:2,power:1,band:0,item:1,clay:0,mods:{},moves:{basic:8},evolved:{basic:true},fires:[]}
const foe={x:80,y:0,hp:500,r:10}
const cast=attackStats('basic')
basicVolley(1,foe,cast,true)
p.x=-148
clock=.29;updateFire(.29)
assert.equal(p.fires.length,0)
clock=.3;updateFire(.01)
assert.equal(p.fires.length,1)
assert.equal(p.fires[0].x,cast.speed*shotScale*.62)
assert.equal(p.fires[0].y,0)
assert.equal(shots.length,0)
assert.equal(p.angle,Math.PI)
clock=.45;basicVolley(1,foe,cast,true)
clock=.76;updateFire(.31)
assert.equal(p.fires.length,2)
assert.equal(p.fires[1].x,p.fires[0].x-148)
clock=1.71;updateFire(.95)
assert.equal(p.fires.length,1)
clock=2.16;updateFire(.45)
assert.equal(p.fires.length,0)
`);
console.log('OK · Flamethrower mantém o ponto de ignição ao mover ou disparar de novo e substitui a Retaguarda');

run(`
function terrainBlocked(){return false}
function burst(){}
const marks=[],hits=[]
function damage(...args){hits.push(args)}
function disk(g,x,y,r){marks.push(r)}
clock=220;difficulty=0
p={x:0,y:100,r:12,hp:100,max:100}
for(const [type,radius] of [[0,3],[1,4],[2,5],[8,3],[10,4],[4,4]]) {
 shots=[];resetTension()
 spitVolley({x:0,y:0,uid:5,types:[type],r:12,contact:10,spitter:{aim:0,range:140,flavor:shotTraits(type)}})
 assert(shots.every(s=>s.r===radius*unitScale))
}
const pool=tension.puddles[0]
assert.equal(pool.x,140);assert.equal(pool.y,0)
paintVenom({});assert.equal(marks.length,0)
for(let i=0;i<90;i++) {clock+=1/90;project(1/90)}
assert(!pool.inFlight);assert.equal(pool.x,140);assert.equal(pool.y,0)
paintVenom({})
assert.equal(marks[0],11*unitScale)
p.x=pool.x;p.y=marks[0]+0.1;tickPuddles();assert.equal(hits.length,0)
p.y=marks[0]-0.1;tickPuddles();assert.equal(hits.length,1)
clock=pool.at+2.31;tickPuddles();assert.equal(hits.length,1)
clock=pool.at+2.61;tickPuddles();assert(!tension.puddles.length)
p={x:80,y:0,r:12}
spitVolley({x:0,y:0,uid:5,types:[4],r:12,contact:10,spitter:{aim:0,range:140,flavor:shotTraits(4)}})
for(let i=0;i<90;i++) {clock+=1/90;project(1/90)}
const early=tension.puddles[0]
assert(!early.inFlight);assert(early.x>59&&early.x<80);assert.equal(hits.length,2)
`);
console.log('OK · raio dos disparos e do veneno, pouso no alvo, contato antecipado e expiração');

run(`
starter=1;p={form:2,hp:155,lv:30,moves:{dragon:7},evolved:{},mods:{},banished:new Set()}
familyBonus()
for(const k of ['item','band','speed','egg','clay','pull'])equipmentRank(k,capFor(k))
const hasFang=()=>cardPool().some(([k])=>k==='fang')
assert(!hasFang());p.moves.dragon=8;assert(hasFang());p.evolved.dragon=true;assert(!hasFang());delete p.evolved.dragon
p.banished=new Set(cardPool().map(([k])=>k).filter(k=>k!=='fang'))
restItem('fang');p.lv=34;assert.equal(ballCard().key,'hp');p.lv=35
for(const prize of [false,true])assert(rollOffer(false,prize).cards.some(c=>c.key==='fang'))
const reward=ballCard();assert.equal(reward.key,'fang');assert(canReplace('fang'));forget('band');applyCard(reward)
assert(readyFor('dragon'));assert.equal(held().length,6);applyCard(ballCard());assert(p.evolved.dragon&&p.fang===1)
`);
console.log('OK · mochila cheia reserva trocas para receitas completas de golpe e respeita a espera');

run(`
function burst(){}
mapSeed=2831;clock=1;magnet=Infinity;starter=1
p={lv:20,xp:0,x:0,y:0,r:12,buffs:{},hp:90,max:90}
const advance=n=>{while(n--){clock+=1/90;collect(1/90)}}
resetStreams(883)
dropCrystal({x:240,y:0,elite:true,xp:4})
dropCrystal({x:1200,y:0,big:true,xp:50})
assert(loot.every(g=>!g.pull));assert.equal(streams.loot,0)
advance(180);assert.equal(p.xp,0);assert.equal(loot.length,2)
gift(14);advance(1);assert(loot.every(g=>g.pull))
advance(180);assert.equal(p.xp,54);assert.equal(loot.length,0)
dropCrystal({x:0,y:-66,xp:3});advance(1);assert(loot[0]?.pull)
p.buffs[2]=clock+2;advance(90);assert.equal(p.xp,60);assert.equal(loot.length,0)
dropCrystal({x:500,y:0,xp:1});advance(45);assert(!loot[0].pull)
gift(8);advance(90);assert.equal(p.xp,61);assert.equal(loot.length,0)
`);
console.log('OK · atração no corpo, XP de elite e de chefe, Super Rod, Exp. Share e Lucky Egg');

run(`
function burst(){}function motion(){return null}
mapSeed=1928;clock=151;W=1152;H=648;difficulty=0;resetFeedback()
p={x:0,y:0,r:12,glideX:100,glideY:0,moving:true,angle:0,inv:0,buffs:{},hp:90,max:90,prizes:0,banishes:0}
const e={...threats[0],x:-430,y:0,index:0,uid:77,angle:0,flash:0,walk:0,hp:1100,max:1100,cycle:1,s:76,r:16,big:true}
boss=e;en=[e];defeated=0;bossFootwork(e,430)
bossTurn(e,0)
assert(e.leap&&e.brace&&!e.brace.frost)
const landing=e.brace
assert(landing.x>0&&landing.life>1)
p.x=-100;p.glideX=0;p.moving=false
let lift=0
for(let i=0;i<120&&e.brace;i++){
 clock+=1/90;opponents(1/90)
 lift=Math.max(lift,e.lift)
}
assert(lift>50&&!e.leap&&!e.brace);assert.equal(e.lift,0)
assert.equal(e.x,landing.x);assert.equal(e.y,landing.y);assert.equal(p.hp,90)
assert(landing.landed);for(let i=0;i<15;i++){clock+=1/90;opponents(1/90)}
assert.equal(traps.length,0)
e.duel.far=true;bossTurn(e,0);assert.equal(traps.length,3);assert(traps.every(z=>!z.frost&&z.power===14))
traps=[];p.x=e.x+60;e.duel.far=false
bossTurn(e,0);assert.equal(e.brace.x,e.x);assert.equal(e.brace.power,16)
p.x+=100
for(let i=0;i<110&&e.brace;i++){clock+=1/90;opponents(1/90)}
assert.equal(p.hp,90)
e.hp=e.max/2;bossFootwork(e,160);bossTurn(e,0);tickPose(e,.4)
assert.equal(shots.length,8);assert(shots.every(b=>b.d===12&&b.bossShot))
finishBoss()
assert.equal(shots.length,8);assert.equal(p.inv,0);assert.equal(p.prizes,1)
assert.equal(shots[0].source,'Onix · Disparo')
`);
console.log('OK · salto e impacto de Onix, Rock Slide, segunda fase e estilhaços após a derrota');

run(`
function damage(){}function terrainBlocked(){return false}function collideLandmark(){}function burst(){}
starter=1;p={x:0,y:0,angle:Math.PI,moves:{basic:1,orbit:1},evolved:{},mods:{},amount:0}
function pushed(flags){
 const e={x:70,y:0,hp:99,r:12,types:[],...flags}
 const b=attackShot(p,0,1,attackStats('basic'),6)
 b.impact(e)
 knockBack(e,Math.PI,5)
 for(let i=0;i<18;i++)tickPush(e,1/90)
 assert.equal(e.y,0);return e.x-70
}
const normal=pushed({}),heavy=pushed({heavy:true}),elite=pushed({elite:true}),big=pushed({big:true})
assert(normal>heavy&&heavy>elite&&elite>big&&big>0)
assert.equal(pushed({brace:{}}),0);assert.equal(pushed({dash:{}}),0)
p.training=true;assert.equal(pushed({}),0);assert.equal(p.angle,Math.PI)
`);
console.log('OK · Ember empurra na direção do tiro, respeita o peso e preserva investidas e treino');

run(`
function burst(){} function damage(o,d){o.hp-=d}
W=1152; H=648; clock=0; p={x:80,y:0,r:10,hp:90}
const zone=bossStrike(0,0,30,.9,4,'Teste',12)
const advance=n=>{for(let i=0;i<n;i++){clock+=1/90;opponents(1/90)}}
advance(85);assert(zone.landed);assert.equal(p.hp,90)
p.x=39;advance(1);assert.equal(p.hp,90)
p.x=34;advance(4);assert.equal(p.hp,78)
advance(9);assert.equal(traps.length,0);assert.equal(p.hp,78)
danger(0,0,30,.02);advance(2);assert.equal(traps.length,0);assert.equal(p.hp,78)
`);
console.log('OK · impacto de chefe continua ativo por 150 ms, só acerta uma vez e não amplia outras armadilhas');

run(`
clock=42;difficulty=0
p={x:0,y:0,hp:100,max:100,buffs:{},inv:0}
const attacker={name:'Vulpix',types:[1]},shot=hitSource(attacker,'Disparo')
function hit(amount,source){
 p.inv=0;p.hp=p.max
 damage(p,amount,4,false,false,source)
 return p.max-p.hp
}
const wave=hitSource({name:'Psyduck',types:[2]},'Contato')
beginWeather('sun',15)
assert.equal(hit(20,shot),30);assert.equal(p.recentHits.at(-1).source,'Vulpix · Disparo')
assert.equal(hit(20,wave),15);assert.equal(hit(20,'Área de perigo'),20)
beginWeather('rain',15)
assert.equal(hit(20,shot),15);assert.equal(hit(20,wave),30)
assert.equal(hit(20,'Neve'),20)
resetClimate();assert.equal(hit(20,shot),20)
`);
console.log('OK · dano de fogo e água no sol e na chuva, identificação do atacante após o disparo');

run(`
function damage(e, value){e.hits=(e.hits||0)+1;e.lastValue=value}
function burst(){}
function hitProps(){}
function sliceProps(){}
function launch(rank,up,mods=[]){
 clock=0;starter=1;en=[];effects=[];delayed=[];shots=[];resetStreams(41)
 p={x:0,y:0,angle:Math.PI,moves:{dragon:rank},evolved:{dragon:up},mods:{dragon:mods},power:1}
 dragonBreath({x:100,y:0})
}
function advance(frames) {
 for(let i=0;i<frames;i++){
  clock+=1/90;tickActions();if(p.roar)tickDragonRoar();project(1/90)
 }
}
launch(1,false)
assert.equal(shots.length,1);const first=shots[0];assert.equal(first.len,.45)
assert.equal(first.r,6);advance(4);assert.equal(shots.length,3);assert(first.r>6)
const near={uid:1,x:60,y:-8,r:13,hp:100},far={...near,uid:2,x:242}
en=[near,far];advance(43);assert(near.hits>0);assert(!far.hits);assert.equal(shots.length,0);assert.equal(p.angle,Math.PI)
launch(4,false,['trail']);advance(2);assert(p.patches?.length>0)
launch(4,false,['rear']);advance(6);assert(shots.some(b=>b.vx<0));assert(shots.some(b=>b.vx>0))
launch(8,true)
assert.equal(shots.length,1);advance(12);assert.equal(shots.length,3);assert(shots.every(b=>b.vy<0))
advance(11);assert.equal(shots.length,8);assert(shots.slice(3).some(b=>b.vy>0))
advance(16);assert.equal(shots.length,15);assert(!p.roar)
p.x=500;const edge={uid:3,x:660,y:0,hp:99,r:10},outside={...edge,x:725,uid:4}
en=[edge,outside];advance(7);assert(p.roar);assert.equal(p.roar.ring.x,500);assert(!edge.hits)
p.x=505;advance(15);assert.equal(p.roar.ring.x,505);assert(!edge.hits)
advance(13);assert(!p.roar);assert.equal(edge.hits,1);assert.equal(edge.lastValue,attackStats('dragon').damage*1.2)
assert(edge.push.x>0);assert(!outside.hits);assert.equal(p.angle,Math.PI)
advance(10);assert(!shots.length&&!effects.length&&!delayed.length)
`);
console.log('OK · sopro crescente, rastro, leque de Outrage e rugido sem repetir dano');

run(`
clock=42;difficulty=0;resetFeedback()
const close=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' e '+b)
function hit(amount,types){
 p.inv=0;p.hp=p.max
 damage(p,amount,4,false,false,hitSource({name:'Teste',types},'Contato'))
 assert.equal(p.recentHits.at(-1).source,'Teste · Contato')
 return p.max-p.hp
}
for(const [i,set] of ['overgrow chlorophyll leafGuard','blaze flashFire solar','torrent shell rain'].entries())
 assert.equal(passiveOptions(i).join(' '),set)
p={x:0,y:0,hp:100,max:100,buffs:{},pace:0,power:1.25,band:2,item:2,mods:{},passive:'flashFire'}
starter=1
close(hitMultiplier(1),1.45*1.35);close(hitMultiplier(2),1.45)
assert.equal(hit(20,[1,5]),8);assert.equal(hit(20,[0]),20)
beginWeather('sun',20);assert.equal(hit(20,[1]),12)
p.passive='solar';close(hitMultiplier(1),1.75*1.2*1.5);close(hitMultiplier(0),1.75)
assert.equal(hit(20,[0]),22);resetClimate();assert.equal(hit(20,[0]),20)
close(hitMultiplier(1),1.45*1.2)
starter=0;p.passive='chlorophyll';close(walkSpeed()/unitScale,baseWalk);close(paceOf('basic'),1)
beginWeather('sun',20)
close(walkSpeed()/unitScale,baseWalk+18);close(paceOf('basic'),.92)
p.passive='leafGuard';assert.equal(hit(20,[0]),14)
tickPassive(2);assert.equal(p.hp,87)
resetClimate();tickPassive(2);assert.equal(p.hp,87)
starter=2;p.passive='shell';p.armor=2
assert.equal(hit(20,[0]),16);assert.equal(hit(4,[0]),2)
p.passive='rain';beginWeather('rain',20);tickPassive(2);assert.equal(p.hp,100)
p.hp=70;tickPassive(2);assert.equal(p.hp,73)
p.passive='current';close(walkSpeed()/unitScale,baseWalk+18);close(paceOf('basic'),.92)
resetClimate();close(walkSpeed()/unitScale,baseWalk);close(paceOf('basic'),1)
`);
console.log('OK · passivas de Kanto, clima, recarga, potência, resistência e armadura');

run(`
function burst(){}function motion(){return null}
function clearTerrainDrop(o){return o}function wildDrop(){}function journalKO(){}
W=800;H=460;clock=120;difficulty=0;mapSeed=99;kills=0;resetFeedback()
p={x:0,y:0,r:12,inv:0,hp:90,max:90,buffs:{},power:42}
const ball={id:100,r:10,x:51,y:0,contact:10,hp:20}
assert(!voltStep(ball,.1))
ball.x=50;assert(voltStep(ball,.1));assert.equal(blastReach(ball),62)
const target={x:121,y:0,r:10,hp:21,max:21,xp:2}
const survivor={...target},gone={...target,hp:12},out={...target,x:122},big={...target,big:true,hp:300,max:300}
en=[ball,survivor,gone,out,big];voltStep(ball,1)
assert.equal(ball.hp,0);assert.equal(gone.hp,-1);assert.equal(kills,1)
assert.equal(loot.length,1);assert.equal(loot[0].value,2)
assert.equal(survivor.hp,8);assert(survivor.push.x>0);assert.equal(out.hp,21)
assert.equal(big.hp,275);assert.equal(p.hp,65)
resetFeedback();p.hp=90;p.inv=0
const m={id:81,uid:40,r:12,x:-220,y:0,hp:26,contact:10,flash:0}
roleFor(m);assert(m.traitWait>=2&&m.traitWait<=5)
assert(!magnetStep(m,.5));m.traitWait=0;W=440;assert(!magnetStep(m,.1))
W=800;assert(magnetStep(m,.01));assert(!m.moving);assert.equal(urgent,null)
for(let i=0;i<71;i++)magnetStep(m,1/90)
assert(!m.beam.firing);assert.equal(p.hp,90)
p.y=16;m.y=18;magnetStep(m,1/90)
assert(m.beam.firing);assert.equal(p.hp,90);assert.equal(m.beam.y,-12)
p.y=15;magnetStep(m,1/90);assert.equal(p.hp,74);assert(p.recentHits.at(-1).source.includes('Raio'))
for(let i=0;i<26;i++)magnetStep(m,1/90)
assert.equal(m.beam,null);assert.equal(m.traitWait,5);assert.equal(p.hp,74)
assert(!magnetStep(m,4.99));assert(magnetStep(m,.02));m.hp=0;assert(!magnetStep(m,.8))
const bronze={x:0,y:0,id:436,uid:10,r:12,hp:30,max:30}
roleFor(bronze);assert(bronze.traitWait>=2&&bronze.traitWait<=5)
const friend={x:111,y:0,hp:50,max:50,r:12},far={...friend,x:112},ko={...friend,hp:0}
en=[bronze,far,ko,big];bronzorPulse(bronze,6)
assert.equal(bronze.traitWait,.5);assert(en.every(o=>!o.ward))
en.push(friend);bronzorPulse(bronze,.5);assert.equal(urgent,null)
assert.equal(friend.ward,20);assert.equal(friend.wardUntil,clock+6);assert.equal(bronze.traitWait,5)
damage(friend,12,1,false,false,null);assert.equal(friend.hp,50);assert.equal(friend.ward,8)
clock+=5;bronzorPulse(bronze,5);assert.equal(friend.ward,20)
damage(friend,25,1,false,false,null);assert.equal(friend.hp,45);assert.equal(friend.ward,0)
clock+=5;bronzorPulse(bronze,5);assert.equal(friend.ward,20)
clock+=6;damage(friend,10,1,false,false,null);assert.equal(friend.hp,35)
`);
console.log('OK · explosão de Voltorb na horda, raio de Magnemite e escudo de Bronzor');

run(`
function burst(){} function motion(){return null}
mapSeed=331;clock=300;W=1152;H=648;difficulty=0;resetFeedback()
p={x:0,y:0,r:12,glideX:0,glideY:0,moving:false,angle:0,inv:0,buffs:{},hp:90,max:90}
const e={...threats[1],x:80,y:0,index:1,uid:77,angle:0,hp:2800,max:2800,cd:1.45,r:16,big:true}
assert.equal(bossFootwork(e,80),1.3);assert(e.duel.change>=304&&e.duel.change<=309)
bossTurn(e,0);assert.equal(e.brace.power,22);assert.equal(e.brace.x,80);assert(!e.leap)
traps=[];e.brace=null;e.cd=0;clock=e.duel.change
assert.equal(bossFootwork(e,80),0);assert(e.cd>=.8)
assert.equal(bossFootwork(e,170),.7)
bossTurn(e,0);assert.equal(traps.length,1);assert.equal(traps[0].x,p.x)
traps=[];e.hp=900;clock=e.duel.line
assert(bossFootwork(e,170)>.7);assert(e.duel.rage)
bossTurn(e,0);assert.equal(traps.length,4);assert(traps[0].life<traps[3].life)
traps=[];e.x=1500;bossTurn(e,0);assert.equal(traps.length,0)
e.x=350;bossTurn(e,0);assert(e.leap&&e.brace.power===22)
const b={...threats[0],x:100,y:0,index:0,uid:2,hp:800,max:1100,cd:1.45,r:12,big:true}
difficulty=2;bossFootwork(b,100);b.duel.far=true;traps=[]
bossTurn(b,0);assert.equal(traps.length,4);assert(traps.every(z=>z.life>=.8))
bossTurn(b,0);tickPose(b,.7);assert(!shots.length)
tickPose(b,.3);assert.equal(shots.length,4);assert(shots.every(s=>s.bad))
`);
console.log('OK · chefes alternam aproximação e distância, furiosos aceleram e o Difícil acrescenta uma salva');

run(`
function burst(){}function journalMission(){}
let guards=0;function eventAmbush(origin,count){guards+=count}
clock=22;mapSeed=1928;W=850;H=506;difficulty=0;resetStreams(mapSeed)
p={x:0,y:0,r:12,hp:42,max:100,lv:1,prizes:0,coins:0}
resetEvents();resetField();assert(newEncounter('altar'))
assert.equal(fieldEvents.length,1)
const altar=fieldEvents[0];assert.equal(altar.kind,'altar');assert.equal(altar.until,72)
pinAt(altar);assert.equal(waypoint,altar);assert(mapName(waypoint).includes(supplies[altar.buff][0]))
clock=44;assert.equal(nextSiteKind(()=>0),'spikes')
clock=45;assert.equal(nextSiteKind(()=>0),'chest')
p.x=altar.x;p.y=altar.y;tickEvents(1/90);assert.equal(waypoint,null)
assert.equal(p.buffs[altar.buff]-clock,altar.buff===4?9:30)
for(const buff of [1,4,9]){
 p.buffs={};const site={kind:'altar',buff,x:p.x,y:p.y}
 assert(!tickEncounter(site,.01));assert.equal(p.buffs[buff]-clock,buff===4?9:30)
 tickEncounter({...site},.01);const stop=p.buffs[buff];gift(buff);assert.equal(p.buffs[buff],stop)
}
p.x=p.y=0;clock=250
const c={kind:'chest',time:0,x:0,y:0,until:250.2}
assert(tickEncounter(c,1));assert.equal(guards,12);assert.equal(c.until,254);assert.equal(fieldDrops.length,0)
p.x=60;clock=251;tickEncounter(c,1);assert.equal(c.time,.5)
p.x=0;clock=252;assert.equal(tickEncounter(c,2.5),false);assert.equal(guards,12)
assert.equal(fieldDrops.filter(o=>o.kind===17).length,3)
assert.equal(fieldDrops.filter(o=>o.kind===6).length,1);assert.equal(fieldDrops.length,5)
const f={kind:'fountain',time:0,x:0,y:0,charges:6,until:252.1}
tickEncounter(f,1/90);assert.equal(p.hp,49);assert.equal(f.charges,5);assert.equal(f.until,257)
tickEncounter(f,.2);assert.equal(f.charges,5)
clock=257;assert.equal(tickEncounter(f,.25),false)
fieldDrops=[];resetEvents();missionDue=nextEncounter=Infinity
dropSupply(900,0,18);dropSupply(900,0,7);clock+=121;updateField(1/90)
assert.equal(fieldDrops.length,1);assert.equal(fieldDrops[0].kind,18)
gift(14);for(let i=0;i<180;i++)updateField(1/90)
assert.equal(p.prizes,1);assert.equal(fieldDrops.length,0)
`);
console.log('OK · altar, emboscada ao entrar na arca, recompensa, cura imediata e persistência do Prêmio Alfa');

run(`
p={training:false}
function impulse(t,kind){
  clock=t
  const e={hp:100,...kind}
  knockBack(e,0,100)
  return e.push.x
}
for(difficulty=0;difficulty<modes.length;difficulty++){
  assert.equal(impulse(0),22);assert.equal(impulse(300),22)
  const limit=[2.5,3,3.5,4][difficulty]
  assert.equal(impulse(600),44/(1+limit))
  assert.equal(impulse(900),22/limit)
  assert.equal(impulse(1500),impulse(900))
  assert.equal(impulse(300,{big:true}),impulse(900,{big:true}))
  assert(impulse(900,{elite:true})<impulse(900))
}
`);
console.log('OK · resistência ao recuo cresce entre 05:00 e 15:00 sem mudar o início nem os chefes');

run(`
p={training:false}
const mass=[20,30,30,30,30,50,999]
const expected=[[1100,18,50],[2800,24,90],[5200,26,150],[8000,30,200],[11500,34,250],[22000,45,0],[300000,90,0]]
for(difficulty=0;difficulty<modes.length;difficulty++)for(const [i,spec] of threats.entries()){
  clock=bossTimes[i]||1200
  const o={...spec,...statsAt(spec.id,clock,true,rules(),.5),big:true}
  const [hp,hit,xp]=expected[i]
  assert.equal(o.max,Math.round(hp*rules().life));assert.equal(o.contact,hit);assert.equal(o.xp,xp)
  knockBack(o,0,100)
  assert(Math.abs(o.push.x-22/mass[i])<1e-8)
}
`);
console.log('OK · PV, contato, XP e massa dos sete chefes nas quatro dificuldades');

run(`
for (const id of Object.keys(wildProfiles)) {
 const base=statsAt(id,0,false,difficultySettings[0],.5)
 assert(base.mass>=.5&&base.mass<=3)
 for (const mode of difficultySettings) for(const t of [0,480,900,1800,3600,9600]) {
  const e=statsAt(id,t,false,mode,.5)
  assert.equal(e.mass,base.mass)
  assert.equal(e.xp,base.xp)
  assert(e.max>=base.max&&e.contact>=base.contact)
 }
}
assert.equal(statsAt(50,0,false,rules(),.5).mass,.5)
assert.equal(statsAt(114,0,false,rules(),.5).mass,2.8)
assert.equal(statsAt(100,0,false,rules(),.5).mass,.9)
for(const chief of threats) {
 const enemy={...chief,...statsAt(chief.id,900,true,rules(),.5)}
 assert.equal(enemy.mass,chief.mass)
}
`);
console.log('OK · massa por espécie, estabilidade de XP e chefes com massa própria');

run(`
clock=0;difficulty=0;p={training:false}
function recoil(id,extra){
 const foe={...statsAt(id,clock,false,rules(),.5),...extra}
 knockBack(foe,0,50);return foe.push.x
}
assert.equal(recoil(50),22);assert.equal(recoil(50,{elite:true}),22)
assert(Math.abs(recoil(114)-11/2.8)<1e-7);assert.equal(recoil(50,{big:true,mass:400}),11/400)
`);
console.log('OK · o recuo usa a massa da espécie mesmo quando o selvagem é elite');

run(`
const easy=[1100,2800,4420,6800,9775,18700,255000]
const raw=[1100,2800,5200,8000,11500,22000,300000]
for(difficulty=0;difficulty<modes.length;difficulty++){
 for(const [index,chief] of threats.entries()){
  const base=statsAt(chief.id,900,true,rules(),.5)
  const expected=Math.round(Math.round(raw[index]*rules().life)*(index>=2 ? .85 : 1))
  assert.equal(arrivalHP(index,base.max),expected)
  if(!difficulty)assert.equal(expected,easy[index])
 }
}
difficulty=0;assert.equal(arrivalHP(6,300000,1),382500)
function clearTerrainDrop(o){return o}
fieldDrops=[];wildDrop({x:0,y:0,big:true,id:493})
assert.equal(fieldDrops.filter(o=>o.kind===6).length,3)
assert.equal(fieldDrops.filter(o=>o.kind===17).reduce((sum,o)=>sum+o.value,0),1250)
fieldDrops=[];wildDrop({x:0,y:0,big:true,id:144})
assert.equal(fieldDrops.filter(o=>o.kind===17).length,5)
assert.deepEqual(fieldDrops.filter(o=>o.kind===19).map(o=>o.value),['iceBeam'])
`);
console.log('OK · PV efetivos na entrada, retorno e recompensas extras de Arceus');

run(`
function burst(){}function terrainBlocked(){return false}function collideLandmark(){}
clock=900;difficulty=0;endless=false;mapSeed=550;W=900;H=500
p={x:0,y:0,hp:80,max:90,buffs:{},lv:12}
const wild={x:45,y:0,r:11,hp:9,max:10,mass:1,xp:2}
const heavy={...wild,x:0,y:-45,mass:2}
const bright={...wild,x:-45,shot:false}
rarityOfWild(bright,0)
assert(bright.shiny&&!bright.elite&&!bright.shot)
assert.equal(bright.hp,80);assert.equal(bright.xp,20)
const alpha={...wild,big:true,alpha:{}},fallen={...wild,hp:0}
en=[wild,heavy,bright,alpha,fallen];shots=[{bad:true}];traps=[{life:.2}]
repelFinale()
assert(!en.includes(alpha));assert(en.includes(bright));assert.equal(shots.length,1);assert.equal(traps.length,1)
assert(!fallen.push);assert.equal(wild.hp,9);assert.equal(bright.hp,80)
const initial=wild.push.x
assert(initial>200&&bright.push.x===-initial)
assert.equal(heavy.push.y,-initial/2)
for(let i=0;i<15;i++)tickPush(wild,1/90)
assert(Math.abs(wild.x-45-initial)<.01)
endless={nextWave:1240,waves:0};en.push(alpha);clock=1200
repelFinale();assert(en.includes(alpha));assert(!alpha.push)
assert(Math.abs(wild.push.x/initial-320/1100)<1e-9)
const flow=hordeBudget()
assert(Math.abs(flow.rate-14.4)<1e-8);assert.equal(flow.cap,420)
const crowd=[]
function tensionWave(kind,count,id,weight){crowd.push({kind,count,id,weight})}
overtimeWave(1);assert.equal(crowd.length,0)
clock=1240;overtimeWave(1);assert.equal(crowd[0].kind,'ring');assert.equal(crowd[0].count,53)
assert.equal(endless.nextWave,1280)
clock=1280;overtimeWave(1)
const hasFast=currentRound().plain.some(([id])=>canFly(id)||wildProfiles[id][3]>=40)
assert.equal(crowd[1].kind,hasFast?'swarm':'ring')
assert(crowd.every(row=>ordinary(row.id)))
for(difficulty=0;difficulty<modes.length;difficulty++){
  const flow=hordeBudget(9000)
  assert.equal(flow.cap,1200);assert(flow.weight>1)
  assert(Math.abs(flow.rate*flow.weight-9*[1,1.45,1.74,2.03][difficulty]*(1+.12*135))<1e-7)
}
`);
console.log('OK · horda na entrada de Mewtwo e Arceus, shinies, ondas e teto do modo sem fim');

run(`
function evolution(){}function burst(){}
for(difficulty=0;difficulty<modes.length;difficulty++)for(starter=0;starter<27;starter++){
 for(const full of [false,true]){
  p={lv:11,form:0,pace:0,power:1,hp:1,max:100,banishes:3,inv:.14,x:0,y:0}
  addFormStats()
  for(const level of [12,28]){
   p.lv=level-1;p.xp=needXP()+.375;p.hp=full?p.max:1
   const before=p.max,rest=p.pendingHeal||0
   assert(advanceLevel());assert.equal(p.xp,.375)
   const recovery=p.max*([.5,.5,.25,.2][difficulty])
   assert.equal(p.hp,full?p.max:1+p.max-before+Math.floor(recovery+rest))
   assert.equal(p.banishes,3+p.form);assert.equal(p.inv,.14)
   assert(formSummary().includes(['50%','50%','25%','20%'][difficulty]))
  }
 }
}
`);
console.log('OK · cura de evolução dos 27 parceiros, carga de Esquecer e proteção residual');

run(`
function damage(e){e.hits++}
function burst(){}function sliceProps(){}
function probe(id,key,level=1,evo=false,mods=[]){
 starter=id;clock=0;shots=[];wisps=[];delayed=[];resetStreams(112)
 p={x:0,y:0,training:true,wisp:0,angle:0,moves:{[key]:level},mods:{[key]:mods},evolved:{[key]:evo}}
 en=[47,78,109].map((x,uid)=>({x,y:-2,r:13,hp:999,uid,hits:0}))
 if(key==='wisp'){extraAttacks(0,en[0]);clock=.26;extraAttacks(0,en[0])}
 else if(key==='dragon')dragonBreath(en[0])
 else basicVolley(starter,en[0],{...attackStats(key),amount:1},false)
 const fired=shots.length
 const b=shots.find(o=>o.vx>0);shots=[b]
 for(const o of en)o.hits=0
 for(let j=0;j<36;j++){clock+=1/90;project(1/90)}
 return [en.map(o=>o.hits).join(''),fired]
}
assert.equal(probe(1,'basic')[0],'100')
assert.equal(probe(1,'basic',6)[0],'110')
assert.equal(probe(0,'basic')[0],'111')
assert.equal(probe(2,'basic')[0],'110')
assert.equal(probe(2,'basic',4,false,['guide'])[0],'111')
assert.equal(probe(2,'basic',4,false,['rear'])[0],'110')
assert.equal(attackStats('basic').pierce,2)
assert.equal(probe(1,'dragon')[0],'111')
assert.equal(probe(1,'wisp')[0],'100')
const enhanced=probe(1,'wisp',8,true)
assert.equal(enhanced[0],'100');assert.equal(enhanced[1],3)
en[0].x=29;en[1].x=58;for(const o of en)o.hits=0
fireWisp(wisps[0]);assert.equal(en.map(o=>o.hits).join(''),'110')
assert(shots.every(b=>b.pierce===1))
`);
console.log('OK · três alvos em fila, limite por tiro de fogo, passagens da folha e caminhos de Water Gun');

run(`
clock=0;starter=1;difficulty=0
p={power:1.5,band:5,speed:3,buffs:{1:20,9:20},mods:{}}
assert.equal(attackPower(),2.5)
assert.equal(hitMultiplier(1),2.5)
assert(Math.abs(paceOf('basic')-.655)<1e-6)
clock=20;assert.equal(hitMultiplier(1),2);assert.equal(paceOf('basic'),.76)
`);
console.log('OK · bônus de ataque e rapidez somados antes do cálculo final');

run(`
function damage(e,d){e.n++;e.d=d}
function burst(){}function hitProps(){}function sliceProps(){}
starter=15;difficulty=0;W=900;H=550;resetStreams(15)
function row(key,rank=1,up=false){
 clock=0;shots=[];links=[];effects=[];delayed=[]
 p={x:0,y:0,r:12,hp:90,max:90,angle:Math.PI,pace:0,moves:{[key]:rank},mods:{},evolved:{[key]:up},power:1}
 en=[50,100,150,200,250,300].map((x,i)=>({x,y:0,uid:i+1,r:10,hp:100,max:100,n:0,types:[]}))
}
function advance(n){for(let j=0;j<n;j++){clock+=1/90;tickActions();project(1/90)}assert.equal(p.angle,Math.PI)}
row('needles')
act('needles',en[0]);assert.equal(shots.length,8)
advance(54)
assert.deepEqual(en.map(e=>e.n),[1,1,0,0,0,0])
assert.equal(shots.length,0)
p.retaliate();p.retaliate(en[4]);assert.equal(shots.length,0)
assert.deepEqual(en.map(e=>e.n),[1,1,0,0,1,0])
assert.equal(en[4].d,2*en[0].d);assert(en[4].push)
row('needles',8);en=en.slice(4);p.duration=1
act('needles',en[0]);assert.equal(p.thornsUntil,attackStats('needles').cooldown*0.6);advance(90)
assert(en.every(e=>!e.n))
for(let r of [1,3]){
 row('electro',r);en[5].x=53;en[5].y=56
 act('electro',en[0]);advance(90)
 assert.deepEqual(en.map(e=>e.n),[1,1,+(r===3),0,0,0]);assert.equal(links.length,0)
}
row('brine');en[3].hp=20;en[4].x=220;en[5].hp=1;en[5].y=280
act('brine',en[0]);assert.equal(shots.length,0)
advance(24);assert(en.every(e=>!e.n))
advance(3);assert.deepEqual(en.map(e=>e.n),[0,0,0,1,1,0]);assert.equal(en[3].d,2*en[4].d)
row('brine',2);en[1].hp=50;en[3].hp=25;en[3].max=50
act('brine',en[0]);en[1].hp=49;advance(27)
assert.deepEqual(en.map(e=>e.n),[0,1,0,0,0,0])
advance(8);assert.deepEqual(en.map(e=>e.n),[0,1,0,1,0,0]);assert.equal(en[1].d,2*en[3].d)
row('brine',8,true);act('brine',en[0]);advance(60);assert(en.every(e=>!e.n));advance(44);assert(en[5].n && en.some(e=>e.n))
row('electro',8,true);act('electro',en[0]);advance(90);assert(links.length>0)
`);
console.log('OK · alvos em fila de Needle Arm e Electro Ball, área de Brine e versões evoluídas');

run(`
function motion(){return null}
difficulty=0;clock=1;resetTension()
function burst(){}
const e={x:18,y:0,r:10,hp:100,contact:6},hits=[]
p={x:0,y:0,r:12,hp:90,max:90,inv:0,buffs:{},thornsUntil:3,retaliate:who=>hits.push(who)}
damage(p,5,1,false,false,'Disparo');assert.equal(hits.length,0)
p.inv=0;basicHit(e);assert.equal(hits.length,1);assert.equal(hits[0],e)
assert.equal(p.hp,90);assert.equal(p.inv,.4)
e.x=17;basicHit(e);assert.equal(hits.length,1)
p.inv=0;clock=3;e.x=17;basicHit(e);assert.equal(hits.length,1);assert.equal(p.hp,84)
`);
console.log('OK · a carapaça bloqueia impactos e só revida ataques de contato');

run(`
function burst(){}
function motion(){return null}
p={x:0,y:0,hp:99,max:99,buffs:{}}
difficulty=0
resetFeedback()
for(const spec of threats.slice(2)){
 clock=400
 const e={...spec,x:100,y:0,hp:1000,max:1000,big:true,r:16}
 boss=e;en=[e];openLegendPhase(e,0)
 const [a,b]=e.legend.gates
 shots=[{bossShot:true,len:2},{len:2}]
 traps=[{fromBoss:true},{life:1}]
 damage(e,999-a*10,1,false,false,null)
 assert.equal(e.legend.stage,0)
 damage(e,1000,1,false,false,null)
 assert.equal(e.hp,b*10+1)
 assert.equal(e.legend.stage,1)
 assert.equal(shots[0].len,0)
 assert.equal(shots[1].len,2)
 assert.deepEqual(traps,[{life:1}])
 damage(e,15,1,false,false,null)
 assert.equal(e.hp,b*10+1)
 clock=e.legend.opens
 damage(e,e.hp,1,false,false,null)
 assert.equal(e.hp,1)
 assert.equal(e.legend.stage,2)
 assert.equal(legendDamage(e,10),0)
 clock=e.legend.opens
 assert.equal(legendDamage(e,10),10)
}
`);
console.log('OK · os cinco lendários têm duas transições protegidas e preservam os tiros do parceiro');

run(`
function burst(){}
function motion(){return null}
function clearTerrainDrop(o){return o}
function collideLandmark(){}
p={x:0,y:0,angle:0,hp:90,max:90,buffs:{}}
W=1000; H=500; difficulty=0;mapSeed=17
for(const [id,count,power,marks,ground] of [[144,12,18,3,18],[145,0,0,4,24],[146,8,20,3,20],[150,16,26,5,30],[493,24,40,7,45]]){
 clock=500;shots=[];traps=[]
 const e={...threats.find(t=>t.id===id),uid:80,angle:0,cycle:1,x:-250,y:0,hp:1000,max:1000,big:true,r:20}
 openLegendPhase(e,0)
 legendTurn(e,0);tickPose(e,.6)
 assert.equal(shots.length,count)
 assert(shots.every(b=>b.bad&&b.bossShot&&b.d===power))
 if(count){clock+=1.4;legendTurn(e,0);tickPose(e,.6)}
 assert.equal(traps.length,marks)
 assert(traps.every(z=>Number.isFinite(z.x)&&z.power===ground&&z.fromBoss))
 if(id===150||id===493){
  openLegendPhase(e,1);clock=e.legend.nextJump;e.legend.nextSpecial=Infinity
  legendTurn(e,0);assert(e.leap.teleport)
  holdStrike(e,.1);assert.equal(e.x,-250)
  e.brace.life=.01;holdStrike(e,.02);assert.equal(e.x,0);assert(!e.leap)
 }
}
`);
console.log('OK · projéteis, marcas de área e teletransporte dos lendários');

run(`
function burst(){}
function motion(){return null}
function terrainBlocked(){return false}
function collideLandmark(){}
function damage(o,d){o.hp-=d}
p={x:0,y:0,angle:0,hp:10000,r:10,buffs:{}}
W=1000;H=468;difficulty=0
for(const spec of threats.slice(2))for(const stage of [1,2]){
  clock=500
  const e={...spec,uid:82,x:-180,y:0,r:20,hp:1000,max:1000,big:true,angle:0,cycle:1}
  shots=[];traps=[];p.x=p.y=0
  openLegendPhase(e,stage)
  const f=e.legend, start=f.nextSpecial
  clock=start-.05;stepLegend(e);assert(!f.zones.length)
  const hp=p.hp
  clock=start;stepLegend(e)
  assert.equal(f.nextSpecial,start+18)
  assert(f.zones.length>0)
  assert.equal(p.hp,hp)
  assert(urgent.text.includes(f.moves[stage]))
  const first=f.zones[Math.floor(f.zones.length/2)]
  if(first.kind==='beam'){
    clock=first.at+(first.until-first.at)*.5
    assert(legendHits(first,p))
    assert(!legendHits(first,{x:0,y:85,r:10}))
    clock=start
  }
  let blastTested=false
  for(let i=1;i<=320;i++){
    clock=start+i/50
    stepLegend(e)
    const area=f.zones.find(z=>z.kind==='blast')
    if(area && !blastTested){
      const inside=area.spots[0]
      assert.equal(legendHits(area,inside),e.id===145)
      assert.equal(legendHits(area,{x:900,y:900}),e.id!==145)
      if(area.rule==='spots')assert.equal(area.spots.length,3)
      blastTested=true
    }
  }
  assert.equal(blastTested,stage===2)
  assert.equal(f.zones.length,0)
  assert.equal(f.queue.length,0)
  if(stage===1){
    assert.equal(shots.length,({144:40,145:0,146:18,150:27,493:0})[e.id])
    if(e.id===145)assert.equal(hp-p.hp,26)
    if(e.id===493)assert.equal(hp-p.hp,32)
  }else{
    assert.equal(hp-p.hp,({144:26,145:30+22,146:34,150:26+26+34,493:60})[e.id])
    if(e.id===493)assert.equal(traps.length,9)
  }
}
`);
console.log('OK · dez especiais com janelas de esquiva, dano por área e encerramento das sequências');

run(`
function heading(){return null}
mode='play';starter=1
for(let speed=0;speed<=5;speed++){
 p={x:0,y:0,angle:0,lv:1,form:0,inv:0,speed}
 launchDash()
 assert.equal(p.ult,[10,9.4,8.8,8.2,7.6,7][speed])
 assert.equal(p.ultDuration,p.ult)
}
p.speed=0;starter=2;assert.equal(rechargeTime(),12)
starter=0;assert.equal(rechargeTime(),11)
resetStreams(91)
const counts=threats.map(()=>0)
let changedLap=0
for(mapSeed=0;mapSeed<50000;mapSeed++) {
 threats.forEach(({id},i)=>{if(legendShiny(id))counts[i]++})
 if(legendShiny(493,0)!==legendShiny(493,1))changedLap++
}
assert.deepEqual(counts.slice(0,2),[0,0])
assert.equal(legendShinyChance,.1)
assert(counts.slice(2).every(n=>n>4650&&n<5350))
assert(changedLap>7500);assert.equal(streams.wild,0)
`);
console.log('OK · Quick Claw de 10 a 7 s e shiny independente por encontro lendário');

run(`
function burst(){}
function sliceProps(){}
Math.random=()=>.5;clock=0;starter=1
p={lv:1,power:1,x:0,y:0,moves:{ice:1},mods:{},evolved:{}}
const e={x:38,y:0,uid:1,r:9,hp:2000,max:2000,contact:20}
const apply=(status,power,time=3)=>attackStatus(e,{status,power,chance:1,time},20)
apply('burn',.5,1.6)
clock=.1;apply('poison',.2);apply('poison',.1)
assert.equal(bodyDamage(e),10)
freezeFoe(e,1)
clock=.51;updateAilment(e);assert.equal(e.hp,1995)
clock=.62;updateAilment(e);assert.equal(e.hp,1991)
assert(e.frozen>clock)
damage(e,100,1);assert.equal(e.hp,1841);assert(!heldStill(e))
damage(e,100,1);assert.equal(e.hp,1741)
immobilize(e,.5);damage(e,100,1);assert.equal(e.hp,1641);assert(heldStill(e))
clock=1.7;updateAilment(e);assert(e.poison&&!e.burning);assert.equal(bodyDamage(e),20)
for(let i=1;i<=5;i++){
 apply('mark',.15)
 assert.equal(incomingFactor(e),1+Math.min(i,3)*.15)
}
clock=4.8;assert.equal(incomingFactor(e),1)
apply('mark',.15);assert.equal(e.mark.stacks,1)
clock=8;en=[e];const old=e.hp
shoot(p,0,2,100,100,6,1);shots[0].freeze=2;project(.28)
assert.equal(old-e.hp,100);assert(e.frozen>clock)
damage(e,100,1);assert.equal(old-e.hp,250)
`);
console.log('OK · veneno e queimadura simultâneos, gelo de um impacto e até três marcas');

run(`
function burst(){}
function journalMission(){}
function settleTerrain(){}
function spawnWild(big,a,r){let e={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,hp:20,max:20,r:8,contact:2};en.push(e);return e}
difficulty=0;clock=22;resetStreams(177);mapSeed=177;resetEvents()
p={x:0,y:0,hp:100,max:100,coins:0,inv:0,r:12,buffs:{},prizes:0}
let altar=0
for(let n=0;n<10000;n++)if(nextSiteKind(()=>(n+.5)/10000)==='altar')altar++
assert.equal(altar,6000)
const o={kind:'spikes',born:clock,until:67,phase:0,x:0,y:0}
en=[{x:0,y:0,r:6,hp:500,max:500,big:true}]
clock=23.7;tickEncounter(o,.01);assert.equal(o.phase,1);assert.equal(p.hp,100)
clock=24.25;tickEncounter(o,.01);assert.equal(p.hp,92);assert.equal(en[0].hp,495)
p.inv=0;tickEncounter(o,.01);assert.equal(p.hp,92);assert.equal(en[0].hp,495)
for(difficulty=0;difficulty<modes.length;difficulty++){
 clock=200;en=[];transit=null
 const nest={x:0,y:0,kind:'defense'}
 const m=activeMission={kind:'defense',points:[nest],value:0,until:250,waves:0,hp:100}
 tickMissions(1)
 const hold=[25,28,30,30][difficulty]
 assert.equal(m.value,1/hold)
 assert.equal(m.until,Infinity)
 assert(en.length>0&&en.every(e=>e.nest===nest))
 p.x=125;en[0].x=en[0].y=0;tickMissions(1)
 assert(m.hp<100);assert.equal(m.value,1/hold)
 p.x=0;en=[];tickMissions(hold-1.02);assert(activeMission)
 tickMissions(.03);assert.equal(activeMission,null)
}
assert.equal(p.prizes,modes.length)
`);
console.log('OK · 60% de altar, 40% de espinhos, um impacto por ciclo e defesa de 25/28/30/30 segundos');

run(`
function damage(e,d){e.hp-=d;e.hits=(e.hits||0)+1}
function burst(){}function hitProps(){}function sliceProps(){}function popNumber(){}
function row(key,mods){
 clock=0;shots=[];links=[];effects=[];delayed=[];zones=[];wisps=[];starter=1;difficulty=0;resetStreams(17)
 p={x:0,y:0,r:10,lv:15,hp:30,max:100,form:1,angle:0,pace:0,moves:{[key]:7},mods:{[key]:mods},evolved:{},power:1,buffs:{},fires:[]}
 en=[48,98,148,198].map((x,i)=>({x,y:-2,uid:i+1,r:12,hp:100,max:100,hits:0,types:[]}))
}
function advance(frames){for(let j=0;j<frames;j++){clock+=1/90;tickActions();project(1/90);tickPatches()}}
row('basic',['guide','split'])
basicVolley(1,en[0],{...attackStats('basic'),amount:1},false)
assert.equal(shots[0].target,en[0]);const d=shots[0].d
advance(6);const fragments=shots.filter(b=>b.d===d*.55)
assert.equal(fragments.length,2);assert(fragments.every(b=>!b.split&&b.hit.has(1)))
row('basic',['trail','rear'])
basicVolley(1,en[0],{...attackStats('basic'),amount:2},false)
assert.equal(shots.length,4);assert.equal(shots.filter(b=>b.vx<0).length,2)
advance(10);assert(p.patches.length>1);shots=[];advance(130);assert.equal(p.patches.length,0)
row('basic',['guide','bounce']);starter=2;en[1].y=84;en[2].y=89;en[3].hp=0
const ric=attackShot(p,0,2,{damage:1,speed:180,pierce:1,area:1},5)
advance(80);assert.equal(ric.bounces,0);assert.deepEqual(en.map(e=>e.hits),[1,1,1,0])
row('basic',['rear','boomerang']);starter=2;en.length=1
const back=attackShot(p,0,2,{damage:1,speed:180,pierce:1,area:1},5)
advance(117);assert(back.returning);assert.equal(en[0].hits,2)
row('basic',['echo']);starter=0;en=[]
basicVolley(0,{x:50,y:0,hp:10},{...attackStats('basic'),amount:1},false)
advance(26);assert.equal(shots.length,1);advance(2)
assert.equal(shots.length,2);assert.equal(shots[1].d,.5*shots[0].d);assert.equal(delayed.length,0)
row('ice',['halo','execute']);coldWave(7,0);advance(5)
assert(shots.every(b=>Math.abs(dist(b,p)-38*unitScale)<.01))
row('orbit',['twin','echo']);orbitHits(1)
const count=p.orbitState.amount;assert.equal(orbCount(),count*2);assert.equal(orbitRadius(count),orbitRadius()*1.65)
advance(29);assert.equal(orbCount(),count*3)
row('vine',['arc','drain']);pathHit('vine',en[0],60,0)
assert.deepEqual(en.map(e=>e.hp),[40,70,70,100]);assert.equal(p.hp,40);assert.equal(links.length,2)
pathHit('vine',en[0],10,0);assert.equal(p.hp,40)
clock+=.5;pathHit('vine',en[1],30,0);assert.equal(p.hp,45)
row('venom',['split','burst']);pathHit('venom',en[0],110,4)
assert.equal(en[1].hp,34);assert.equal(en[2].hp,100)
row('sludge',['vortex','cruel']);en[0].chill=1;pathHit('sludge',en[0],20,4)
assert.equal(en[0].hp,73);assert(en[0].push.x<0)
row('sniper',['hunter','execute']);en[0].big=true
pathHit('sniper',en[0],60,2);assert.equal(en[0].hp,10)
pathHit('sniper',en[1],88,2);assert.equal(en[1].hp,0)
assert.equal(Object.keys(specializations).length,106 + catalogSize)

`);
console.log('OK · efeitos de trajetória, retorno, eco, área, cura e dano condicional');

// Testa a execução antes e depois da evolução, incluindo herança da drenagem.
run(`
function damage(e, d) {
  if (!Number.isFinite(d)) throw Error('invalid damage ' + JSON.stringify(p.moves));
  e.hp -= d;
  e.hits++;
}
function burst() {}
function hitProps() {}
function sliceProps() {}
function popNumber() {}
function motion() {
  return null;
}
W = 960;
H = 450;
const missing = [];
let count = 0;
for (const id of Object.keys(specializations)) {
  let k = ['leaf', 'ember', 'gun'].includes(id) ? 'basic' : id === 'whirl' ? 'orbit' : id;
  starter = id === 'leaf' ? 0 : ['gun', 'whirl'].includes(id) ? 2 : 1;
  for (const up of recipeItems[k] ? [false, true] : [false])
    for (const m of (extraMoves[k]?.maxLevel === 5 ? [0, 1] : [0, 1, 2, 3])) {
      clock = 0;
      shots = [];
      effects = [];
      delayed = [];
      en = [];
      links = [];
      zones = [];
      wisps = [];
      resetStreams(1717);
      const mods = [forkChoices(k, 4)[m % 2][0], forkChoices(k, 7)[m >> 1]?.[0]].filter(Boolean);
      p = {
        x: 0,
        y: 0,
        max: 100,
        hp: 80,
        form: 2,
        r: 10,
        lv: 28,
        power: 1,
        angle: 0,
        pace: 0,
        walk: 0,
        moving: k === 'trail',
        training: true,
        cd: 0,
        cooldowns: {},
        buffs: {},
        moves: { [k]: extraMoves[k]?.maxLevel ?? 8 },
        mods: { [k]: up ? [] : mods },
        inherited: { [k]: up && mods.includes('drain') ? .2 : 0 },
        evolved: { [k]: up },
        fires: [],
        bolt: 0,
        ice: 0,
        wisp: 0,
        dragon: 0,
        ball: 0,
        standingSince: 0,
      };
      en = Array.from({ length: 12 }, (_, i) => ({
        x: i < 6 ? 20 * (i + 1) : 76 * Math.cos(i),
        y: i < 6 ? -2 : 76 * Math.sin(i),
        hp: 999999,
        max: 999999,
        r: 12,
        uid: i + 1,
        hits: 0,
        types: [],
      }));
      for (let j = 0; j < (k === 'dex_perishSong' ? 180 : 126); j++) {
        clock += 1 / 45;
        p.cd -= 1 / 45;
        tickActions(1/45);
        tickPose(p, 1 / 45);
        auto(en[0], 1 / 45);
        project(1 / 45);
        if (!shots.every((b) => Number.isFinite(b.x + b.y + b.vx + b.vy + b.d)))
          throw Error(id + ' ' + mods + ' ' + clock);
      }
      if (!en.some((e) => e.hits || (k === 'dex_spore' && e.sleepUntil > 0))) missing.push([id, m, up]);
      count++;
    }
}
assert.equal(count, 636 + 4 * catalogSize - 2 * (catalog.ultra.length + catalog.legend.length));
assert.deepEqual(missing, []);
`);
console.log('OK ·',636 + 4 * catalogSize - 2 * (catalog.ultra.length + catalog.legend.length),'combinações das especializações em combate antes e depois de evoluir');
require('./combat.cjs')(run);
require('./secret.cjs')(run);
run(`
  clock=0; mapSeed=515; difficulty=0; p={};
  const normal=currentRound(),id=camp.today();
  assert(ordinary(id));assert.equal(wildTier(id),2);
  p.outbreak=id;p.honey=true;
  const surge=currentRound();
  assert.equal(surge.pool.filter(a=>a[0]===id).length,1);
  assert.equal(surge.pool.find(a=>a[0]===id)[1],2*Math.max(...normal.pool.map(a=>a[1])));
  assert.notEqual(surge.runner,id);assert.notEqual(surge.spitter,id);
  p={lv:11,xp:costFor(11),form:0,everstone:true};function draft(){}
  assert(advanceLevel());assert.equal(p.lv,12);assert.equal(p.form,0);
`);
console.log('OK · surto diário, peso de Honey e evolução suspensa pela Everstone');
require('./lateMoves.cjs')(run);
require('./middleMoves.cjs')(run);
require('./upgradeMoves.cjs')(run);
require('./earlyMoves.cjs')(run);
require('./specialMoves.cjs')(run);
require('./tempest.cjs')(run);
require('./gallop.cjs')(run);
require('./quake.cjs')(run);
require('./machines.cjs')(run);
require('./shop-moves.cjs')(run);
require('./climate-moves.cjs')(run);
require('./pulses.cjs')(run);
require('./lessons.cjs')(run);
require('./catalog-events.cjs')(run);
require('./catalog-family.cjs')(run);
require('./catalog-balance.cjs')(run);
require('./catalog-special.cjs')(run);
require('./arc.cjs')(run);
require('./flight.cjs')(run);
require('./sites.cjs')(run);
require('./landmarks.cjs')(run);
require('./navigation.cjs')(run);
require('./lakes.cjs')(run);
require('./roads.cjs')(run);
require('./biomes.cjs')(run);
