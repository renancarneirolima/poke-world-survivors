module.exports = (run) => {
  run(`
function renderOffer(){ mode='pick'; }
mode='pause';starter=1;beginLessons()
function beginLessons(){
  p={x:0,y:0,hp:100,max:100,moves:{basic:2},evolved:{},mods:{},lv:11,form:0,banished:new Set()};
  familyBonus();
}
assert(!learnableMoves().includes("thunder"))
chooseLesson('thunder');assert.equal(mode,'pause')
p.form=1;p.lv=12;
assert(lessonOptions().includes("thunder"))
chooseLesson('basic');assert.equal(mode,'pause')
chooseLesson('thunder');assert.equal(mode,'pick');assert.equal(offer.cards[0].key,'thunder')
applyCard(offer.cards[0]);p.lessons=1;
assert(!lessonCredits());assert(!lessonOptions().includes('thunder'))
assert(cardPool().some(([k])=>k==='magnet'))
assert(cardPool().some(([k])=>k==='thunder'))
p.moves.thunder=8;p.magnet=1;
const card=rollOffer(false).cards[0];assert.equal(card.key,'thunder');assert(card.evolve);
applyCard(card);assert.equal(resultName('thunder'),'Wildbolt Storm');assert(p.evolved.thunder)
p.form=2;p.lv=28;mode='pause';p.banished.add('bonemerang')
chooseLesson('bonemerang');assert.equal(mode,'pause')
p.banished.clear();chooseLesson('bonemerang');assert.equal(mode,'pick')
assert.equal(lessonCredits(),1);
assert.equal(Object.keys(bossMachines).length,12)
for(const [id,key] of Object.entries(bossMachines)){
  fieldDrops=[];wildDrop({x:0,y:0,big:true,id:Number(id)})
  const disc=fieldDrops.find(o=>o.kind===19);
  assert(disc && disc.value===key && disc.expires===Infinity)
  assert(!lessonOptions().includes(key))
  gift(disc.kind,disc.value)
  assert.equal(p.discs.shift(),key)
  openMachine(key);assert(offer.disc && offer.cards[0].key===key)
}
function clearTerrainDrop(o){return o}
`);
  console.log('OK · aulas por evolução, itens de outro tipo, bloqueios e golpes fora da família');
};
