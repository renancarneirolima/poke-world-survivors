// Generates a self-contained offline HTML file with no extra dependencies.
const fs = require('node:fs')
const path = require('node:path')
process.chdir(__dirname)
const read = n => fs.readFileSync(n,'utf8')
// No Pages a seleção fica embutida e as demais imagens usam URLs relativas
// com conteúdo versionado. O HTML local continua inteiramente offline.
const pages = process.argv.includes('--pages')
function spriteSource() {
  const atlas = { ...JSON.parse(read('assets/atlas.json')), ...JSON.parse(read('assets/visitors.json')) }
  if (!pages) return JSON.stringify(atlas)
  const {createHash} = require('node:crypto')
  const {runInNewContext} = require('node:vm')
  const ids = runInNewContext(read('src/core.js')+'\nids', {world:{getContext:()=>null}})
  const initial = new Set([...ids, 25, 613, 220, 363])
  const images = new Map()
  fs.mkdirSync('dist/sprites', {recursive:true})
  function asset(value) {
    if (typeof value !== 'string' || !value.startsWith('data:image/png;base64,')) return value
    if (images.has(value)) return images.get(value)
    const bytes = Buffer.from(value.slice(value.indexOf(',')+1),'base64')
    const file = 'sprites/'+createHash('sha256').update(bytes).digest('hex').slice(0,24)+'.png'
    fs.writeFileSync(path.join('dist',file),bytes)
    images.set(value,file)
    return file
  }
  for (const [id,entry] of Object.entries(atlas)) {
    if (initial.has(+id)) continue
    for (const clip of Object.values(entry.clips)) clip.src = asset(clip.src)
    for (const [pose,src] of Object.entries(entry.portrait || {})) entry.portrait[pose] = asset(src)
  }
  console.log('Imagens externas', images.size)
  return JSON.stringify(atlas)
}
const files = ['import','tuning','sound','core','streams','roamers','evolution-items','camp','daily','rush','duels','replay','feedback','balance','progression','deck','recipes','paths','status','attacks','fire','survival','legends','domains','festival-fights','ultra-hunt','hordes','navigation','encounters','tension','alphas','climate','events','oddities','curses','missions','secret','abilities','specials','forms','mega-dex','mega-specials','mega-abilities','unique-specials','families','passives','legend-paths','legend-quests','legend-traits','family-abilities','species-traits','line-traits','fusions','techniques','kanto','johto-hoenn','sinnoh-unova','kalos-alola','galar-paldea','lessons','tempest','gallop','quakes','machines','shop-moves','climate-moves','pulses','catalog-balance','catalog','catalog-winter','catalog-regional','catalog-ultra','catalog-legends','catalog-events','catalog-family','family-look','world','props','field','maze-art','site-art','cabins','beacons','map','art','pixel-fx','fusion-fx','tutor-fx','field-fx','strike-fx','catalog-fx','catalog-motion','catalog-impact','catalog-field','legend-look','shot-fx','evolved-fx','upgrade-fx','partner-fx','status-fx','sprites','move-icons','ui','partner-lines','partners','family-kits','mega-traits','field-traits','ancient-traits','winter-traits','wild-traits','journal','training','plans','dojo','base','room','mobile','rifts','expeditions','arena','render']
const scripts = files.map(n=>read('src/'+n+'.js')).join('\n')
  .replace('PWS_ATLAS',spriteSource)
  .replace('PWS_CREDITS',()=>JSON.stringify(read('assets/credits.txt')).replaceAll('<','\\u003c'))
const css=['layout','journal','perks','training','plans','dojo','camp','room','mobile'].map(n=>read('src/'+n+'.css')).join('\n').replace('__FONT__',()=>fs.readFileSync('assets/pixel.woff2').toString('base64'))
const license=['Jersey10','fflate','audio'].map(n=>read('vendor/LICENSE-'+n+'.txt')).join('\n')
// A instalação usa a pasta publicada no Pages. O HTML local continua em um único arquivo.
if (pages) fs.cpSync('assets/app', 'dist', { recursive: true })
const app = pages ? [
  '<link rel="manifest" href="./manifest.webmanifest">',
  '<link rel="icon" type="image/png" href="./icon-192.png">',
  '<link rel="apple-touch-icon" href="./icon-192.png">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
].join('') : ''
const html=read('src/page.html').replace('__APP__',app).replace('__STYLE__',()=>css)
  .replace('__VENDOR__',()=>read('vendor/fflate.js'))
  .replace('__GAME__',()=>scripts)
const version = pages && /^[a-f0-9]{40}$/.test(process.env.GITHUB_SHA) ? '<!-- '+process.env.GITHUB_SHA+' -->' : ''
fs.writeFileSync(pages ? 'dist/index.html' : 'Poke World Survivors.html',html+version+'<!--\n'+license+'-->', 'utf8')
console.log('Poké World Survivors · HTML pronto')
