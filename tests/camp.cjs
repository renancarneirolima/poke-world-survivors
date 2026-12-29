const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict'),
  vm = require('node:vm');
const code = fs.readFileSync(path.join(__dirname, '../src/camp.js'), 'utf8');
const localStorage = {
  raw: JSON.stringify({ money: 1e6 }),
  getItem() {
    return this.raw;
  },
  setItem(key, value) {
    this.raw = value;
  },
};
vm.runInNewContext(
  code +
    `
const unitScale=2,difficulty=0,seed=()=>.1,mapSeed=90;
const bossProfiles={144:[],151:[]},wildProfiles={10:[1]},costFor=i=>5*i;
let clock=180,kills=120, endless=null,tape={},playback=null;
const player=()=>({hp:50,max:50,power:1,xp:0,lv:12});
let p=player();
function progressAllowed(){return !p.watching&&!p.training}
assert.equal(camp.gift(),true);assert.equal(camp.gift(),false);
for(let i=0;i<12;i++){assert(camp.buy('rank',i));}
assert.equal(camp.price(0),320);assert.equal(camp.price(11),12000);
assert(!camp.buy('rank',6));assert(!camp.buy('item',99));
for(let i=0;i<3;i++)assert(camp.buy('item',i));
assert(camp.arm(0));assert(camp.arm(1));assert(!camp.arm(2));
p.training=true;camp.start();assert.equal(p.hp,50);assert(camp.data.armed[0]);
p=player();camp.start();assert.equal(p.hp,60);assert.equal(p.xp,15);assert.equal(p.skips,1);assert.equal(p.shinyOdds,8/3);
assert.equal(camp.data.stock[0],0);assert(!camp.data.armed[0]);
for(let i=0;i<3;i++)camp.knockout({id:10});
camp.knockout({id:144,big:true});camp.knockout({id:151,big:true});p.expedition.coins=200;
let a=camp.finish(true);
assert.equal(a.pay,1432);assert.equal(a.captures,2);
assert(!camp.caught(144));assert(camp.buddy(10));assert(!camp.buddy(144));
assert.equal(camp.finish(true).pay,0);
endless={defeats:1};clock=960;
camp.knockout({id:144,big:true,shiny:true});
const b=camp.finish(false);assert.equal(b.pay,3212);assert.equal(b.captures,0);
assert(!camp.caught(144));assert(camp.data.escapedShiny[144]);assert(!camp.data.looks[144]);
camp.knockout({id:144,big:true});
assert.equal(camp.finish(false).captures,1);
assert(camp.caught(144) && camp.data.shiny[144] && camp.data.looks[144]);
assert.equal(camp.missions().length,5);
const index=camp.missions().findIndex(m=>m.value===m.goal);
const m=camp.missions()[index];
assert(!camp.claim(index,m.period-1));assert(camp.claim(index,m.period));assert(!camp.claim(index,m.period));
const saved=localStorage.raw;
playback={run:tape};p=player();p.watching=true;camp.start();assert.equal(p.xp,15);assert.equal(p.hp,60);assert(!p.buddy);assert(!camp.finish(true));
assert.equal(localStorage.raw,saved);
camp.periods(new Date(2020,11,28));camp.data.periods[1].totals[0]=4;
camp.periods(new Date(2021,0,3));assert.equal(camp.data.periods[1].totals[0],4);
camp.periods(new Date(2021,0,4));assert.equal(camp.data.periods[1].totals[0],0);
localStorage.raw=JSON.stringify({money:500000,stock:[],shop:0});
p=player();playback=null;tape={};
assert(!camp.buy('item',8));
assert(camp.buy('shop',1));assert(camp.buy('shop',2));assert(camp.buy('shop',3));assert.equal(camp.incubators(),4);
assert(camp.buy('item',8));assert(camp.arm(8));camp.start();assert(p.everstone);assert.equal(p.hp,58);
camp.rollEgg('chest');p.expedition.distance=16*unitScale*2000;
camp.rollEgg('final');camp.rollEgg('amber');
assert.equal(p.expedition.found,2);
assert.equal(camp.finish(false).eggs,2);assert.equal(camp.finish(false).eggs,0);
assert.equal(camp.load().eggs[0].steps,2000);
assert.equal(camp.data.eggs[1].steps,0);
assert(!camp.hatch(1));assert(camp.hatch(0));assert.equal(camp.load().lastHatch,10);
for(let i=1;i<10;i++)assert(camp.buyEgg(0));
assert(!camp.buyEgg(2));
p.expedition.distance+=16*unitScale*2000;camp.finish(false);
assert.equal(camp.load().eggs[3].steps,2000);assert.equal(camp.data.eggs[4].steps,0);
localStorage.raw='{bad';assert.equal(camp.load().money,0);
localStorage.raw='{"money":-2,"ranks":[99]}';assert.equal(camp.load().ranks[0],5);assert.equal(camp.data.money,0);
`,
  { localStorage, assert },
);
console.log('Base, inventário, missões, capturas, modo sem fim e replay OK');
