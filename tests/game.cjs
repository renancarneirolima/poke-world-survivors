// Regras de partida executadas sem navegador ou dependências externas.
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
process.chdir(path.join(__dirname, '..'));
const files = ['core', 'progression', 'abilities', 'survival'];
const source = files.map((f) => fs.readFileSync('src/' + f + '.js', 'utf8')).join('\n');
const run = (code) =>
  vm.runInNewContext(source + '\n' + code, { assert, world: { getContext: () => null }, console });
run(`
for(let d=0;d<3;d++)for(let level=1;level<100;level++)
  assert(costFor(level+1,d)>costFor(level,d))
function burst(){}
let screen=''
function draft(){screen='card'}
function evolution(){screen='evolution'}
for(starter=0;starter<27;starter++){
 p={lv:13,form:0,pace:0,power:1,hp:6,max:100,xp:0}
 p.xp=needXP()+costFor(14,difficulty)+2
 p.dash={};assert(!advanceLevel());p.dash=null
 assert(advanceLevel());assert.equal(p.id,ids[starter]+1);assert.equal(screen,'evolution')
 assert(p.hp>100&&p.hp===p.max&&p.power>1)
 assert(advanceLevel());assert.equal(p.lv,15);assert.equal(p.xp,2);assert.equal(screen,'card')
 p.lv=27;p.xp=needXP();assert(advanceLevel());assert.equal(p.id,ids[starter]+2)
}
for(let i=0;i<800;i++)dropCrystal({x:i,y:0})
dropCrystal({elite:true,x:1,y:2})
assert(loot.length<=240)
assert.equal(loot.reduce((s,l)=>s+l.value,0),807)
`);
console.log('OK · XP, cristais e evolução dos 27 parceiros');
