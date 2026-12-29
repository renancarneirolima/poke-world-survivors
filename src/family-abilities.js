// Talentos compartilhados entre as linhas de ovos. A ficha também alimenta as cartas e o treino.
const familyAbilities = (() => {
  function register(key, symbol, type, badge, note, stats = {}) {
    const name = key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
    abilityBook[key] = perk(name, symbol, type, badge, note, { family: true, ...stats });
  }
  const half = () => p.hp > 0 && p.hp < p.max * 0.5;
  register('swarm', 'leaf', 0, '×1,5', 'Com menos de ⅓ de PV, golpes de inseto causam 50% mais dano.',
    { tag: 16, boost: 1.5, when: lowLife });
  register('guts', 'flame', 1, '+35%', 'Com menos da metade dos PV, ganhe 35% de ataque.', { when: half, might: 0.35 });
  register('marvelScale', 'ring', 2, '−30%', 'Com menos da metade dos PV, receba 30% menos dano.', { when: half, guard: 0.7 });
  register('quickFeet', 'wing', 6, '+16', 'Abaixo da metade dos PV, ganhe 16 de velocidade e −10 p.p. de recarga.',
    { when: half, speed: 16, cooldown: -0.1 });
  register('multiscale', 'ring', 3, '−50%', 'Com pelo menos 99,5% dos PV, receba metade do dano.',
    { when: () => p.hp >= p.max * 0.995, guard: 0.5 });

  const climate = (key, weather, note, stats, chip = true) => register(key, weather === 'sand' ? 'ring' : 'drop',
    weather === 'sand' ? 6 : 2, 'Clima', note, { chip, when: () => sky?.id === weather, ...stats });
  for (const [accelerate, evade, weather, term] of [
    ['sandRush','sandVeil','sand','areia'], ['slushRush','snowCloak','snow','neve'],
  ]) {
    climate(accelerate, weather, 'Na ' + term + ', ganhe 18 de velocidade e −8 p.p. de recarga. Imune a dano do clima.',
      { speed: 18, cooldown: -0.08 });
    climate(evade, weather, 'Na ' + term + ', receba 25% menos dano. Imune a dano do clima.', { guard: 0.75 });
  }
  climate('hydration', 'rain', 'Na chuva, regenere 0,6 PV/s e receba 15% menos dano.', { regen: 0.6, guard: 0.85 }, false);
  climate('iceBody', 'snow', 'Na neve, regenere 1,5 PV/s. Imune a dano do clima.', { regen: 1.5 });
  register('cloudNine', 'wing', 5, 'Clima', 'Ignore o dano de neve e areia e os multiplicadores de chuva e sol.', {chip:true});
  register('drought', 'star', 1, 'Sol', 'Chame sol forte ao entrar em cada bioma.', { summon: 'sun' });
  register('sandStream', 'ring', 6, 'Areia', 'Chame areia ao entrar em cada bioma. Imune a dano do clima.',
    { summon: 'sand', chip: true });
  register('snowWarning', 'star', 2, 'Neve', 'Chame neve ao entrar em cada bioma. Imune a dano do clima.',
    { summon: 'snow', chip: true });

  register('static','star',6,'Raio','30% de chance de paralisar por 1,5 s quem encostar.', {contact:true});
  register('poisonPoint','seed',4,'Veneno','30% de chance de envenenar por 4 s quem encostar.', {contact:true});
  register('effectSpore','leaf',0,'Esporos','O contato pode envenenar, paralisar ou adormecer.', {contact:true});
  register('tanglingHair','ring',6,'−45%','60% de chance de reduzir a velocidade de quem encostar em 45% por 2 s.', {contact:true});
  register('poisonTouch','drop',4,'+10%','+10% de dano de veneno e +6 p.p. de efeitos. Pode envenenar por contato.',
    { contact:true, statusChance:0.06, elements:{4:0.1} });
  register('perishBody','orb',3,'Marca','O contato causa dano e tem 60% de chance de marcar por 5 s. Cada marca aumenta o dano em 20%.',
    {contact:true});
  register('aftermath','flame',1,'Imune','Imunidade a explosões e dano nos inimigos que encostarem.', {contact:true});
  register('unnerve','ring',3,'−25%','Inimigos próximos andam 25% mais devagar.', {aura:70});
  register('pressure','orb',5,'−30%','Inimigos próximos causam 30% menos dano.', {aura:72});

  register('clearBody','gem',2,'−10%','Ignore a lentidão da água e o deslize do gelo. Receba 10% menos dano.', {guard:0.9});
  register('levitate','wing',5,'Flutuar','Flutue acima de armadilhas, golpes de área, lava, gelo e água.');
  register('magicGuard','ring',3,'Guarda','Imune ao clima, às armadilhas e ao dreno. Receba metade do dano de explosões e áreas.', {chip:true});
  register('sturdy','ring',6,'1 PV','Uma vez por partida, sobreviva com 1 PV e 1,5 s de invencibilidade.', {when:()=>!p.stood});
  const ready = () => !(p.guardAt > clock);
  register('illusion','orb',3,'10 s','Bloqueie um golpe a cada 10 s.', {guardDelay:10, when:ready});
  register('magicBounce','gem',3,'12 s','Bloqueie um golpe a cada 12 s e devolva o dobro do dano mais um contra-ataque.',
    {guardDelay:12, when:ready});
  register('voltAbsorb','star',6,'Cura','Converta golpes elétricos em cura de 50% do dano.', {absorb:8});
  register('lightningRod','star',6,'+15%','Absorva 50% do dano elétrico como cura e cause 15% mais dano elétrico.',
    {absorb:8, elements:{8:0.15}});
  register('waterAbsorb','drop',2,'Cura','Converta golpes de água em cura de 50% do dano.', {absorb:2});
  register('pastelVeil','heart',4,'−60%','Receba 60% menos dano de inimigos venenosos e recupere 0,4 PV/s.',
    {tag:4, resist:0.4, regen:0.4});
  register('shedSkin','leaf',0,'6%','Recupere 6% dos PV máximos a cada 10 s.', {period:10, fraction:0.06});
  register('regenerator','heart',0,'5%','Recupere 5% dos PV máximos a cada 8 s.', {period:8, fraction:0.05});
  register('gluttony','heart',4,'+20 PV','Ganhe 20 PV máximos e recupere 0,8 PV/s.', {health:20, regen:0.8});
  register('insomnia','wing',3,'+5','Ganhe 5 de velocidade e recupere 0,3 PV/s.', {speed:5, regen:0.3});
  register('rockHead','ring',5,'+1 DEF','Ganhe 1 de defesa e 10% de ataque.', {armor:1, might:0.1});
  register('lightMetal','wing',5,'+10','Ganhe 10 de velocidade e −5 p.p. de recarga. Perca 1 de defesa.',
    {speed:10, armor:-1, cooldown:-0.05});
  register('hugePower','flame',1,'+30%','Ganhe 30% de ataque e perca 10 PV máximos.', {might:0.3, health:-10});
  register('hustle','flame',1,'+30%','Ganhe 30% de ataque e perca 10% de área.', {might:0.3, area:-0.1});
  register('truant','flame',6,'+40%','Ganhe 40% de ataque e +15 p.p. de recarga.', {might:0.4, cooldown:0.15});
  register('gorillaTactics','flame',1,'+40%','Ganhe 40% de ataque e +6 p.p. de recarga.', {might:0.4, cooldown:0.06});
  register('noGuard','star',6,'+20%','Ganhe 20% de área e receba 10% mais dano.', {area:0.2, guard:1.1});
  register('innerFocus','ring',5,'−0,25 s','Cada nocaute com o especial reduz a recarga dele em 0,25 s.', {specialRecharge:0.25});
  register('sereneGrace','wing',4,'+10%','Ganhe 10 pontos percentuais na chance de causar efeitos.', {statusChance:0.1});
  register('adaptability','star',6,'+25%','Golpes de um dos seus tipos causam 25% mais dano.', {ownType:true});
  register('punkRock','ring',4,'+35%','Golpes sonoros causam 35% mais dano. Receba 5% menos dano.', {guard:0.95});
  register('magnetPull','gem',5,'+45','Ganhe 45 de alcance de coleta e +10% de dano de aço.', {collect:45, elements:{15:0.1}});
  register('steelySpirit','gem',5,'+30%','Cause 30% mais dano de aço.', {elements:{15:0.3}});
  register('pixilate','star',4,'Fada','+30% de dano normal e +15% de dano de fada.', {elements:{10:0.3, 18:0.15}});
  register('galvanize','star',6,'Raio','+25% de dano normal e +20% de dano elétrico.', {elements:{10:0.25, 8:0.2}});
  register('infiltrator','wing',3,'+10%','Ignore barreiras de proteção e ganhe 10% de ataque.', {might:0.1, skipWard:true});
  register('moldBreaker','flame',6,'+15%','Ignore barreiras de proteção e cause 15% mais dano a chefes e elites.',
    {skipWard:true, boost:1.15, against:e=>e.big || e.elite});

  const hurt = (id, badge, text, seconds, stats) => register(id, 'flame', 1, badge,
    'Ao sofrer dano, ' + text + ' por ' + seconds + ' s.', {afterHit:seconds, when:()=>p.perkUntil > clock, ...stats});
  hurt('angerPoint', '+45%', 'ganhe 45% de ataque e 6 de velocidade', 3, {might:0.45, speed:6});
  hurt('rattled', '+18', 'ganhe 18 de velocidade', 3, {speed:18});
  hurt('defiant', '+30%', 'ganhe 30% de ataque', 4, {might:0.3});
  hurt('weakArmor', '+12', 'ganhe 12 de velocidade e −10 p.p. de recarga, mas receba 5% mais dano',
    3, {speed:12, cooldown:-0.1, guard:1.05});
  register('moody','orb',4,'15 s','A cada 15 s, alterne o bônus entre ataque, velocidade, área, recarga e resistência.');
  register('pickup','leaf',0,'2,5%','Chance de 2,5% por nocaute de encontrar uma Oran Berry.', {drops:13, odds:0.025});
  register('frisk','star',6,'6%','Chance de 6% por nocaute de encontrar ₽ 10.', {drops:17, odds:0.06});
  register('stanceChange','gem',5,'2 s','Como Aegislash, use o especial para trocar entre Escudo (−30% de dano recebido e causado) e Lâmina (+30% de ataque e +10% de dano recebido).', {when:stance});


  function grant(id) {
    const trait = abilityBook[id];
    if (trait?.health) {
      p.max = Math.max(1, p.max + trait.health);
      p.hp = clamp(p.hp + Math.max(0, trait.health), 1, p.max);
    }
    if (trait?.collect) p.magnetBonus = (p.magnetBonus || 0) + trait.collect;
    if (trait?.period) p.renewAt = clock + trait.period;
  }
  function stance() {
    return p?.passive === 'stanceChange' && p.form === 2;
  }
  function switchStance() {
    if (!stance()) return false;
    p.bladeForm = !p.bladeForm;
    p.ult = p.ultDuration = 2;
    journalMission('special');
    burst(p.x, p.y - 12, p.bladeForm ? 1 : 2, 36, 19);
    sfx('specialCharge');
    say(p.bladeForm ? 'Forma Lâmina' : 'Forma Escudo', 1);
    return true;
  }
  const blast = source => isBlast(source) || source === 'Bomba';
  function zone(source, from) {
    if (from || source?.projectile || blast(source)) return false;
    const tag = source?.kind || source;
    return tag === 'Poça de veneno' || tag === 'Rastro de fogo' || tag === 'Gelo' ||
      (source?.boss && !['Disparo','Contato','Investida','Elite','Salto'].includes(tag));
  }
  function blocks(source, from, amount, weather) {
    const trait = abilityBook[p.passive];
    if (!trait) return false;
    if (weather) return !!trait.chip || p.legendKey === 'tornadus';
    if (p.passive === 'airLock' && !from && (source === 'Lava' || source === 'Espinhos' || source === 'Bomba' || source?.world)) return true;
    if (p.passive === 'damp' || p.passive === 'aftermath') return blast(source);
    if (p.passive === 'levitate' || p.passive === 'magicGuard') {
      if (source === 'Espinhos' || source === 'Lava') return true;
      if (p.passive === 'levitate' && zone(source,from)) return true;
    }
    if (trait.absorb && (source?.types || from?.types)?.includes(trait.absorb)) {
      p.inv = Math.max(p.inv || 0, 0.6);
      heal(amount * 0.5);
      return true;
    }
    if (!trait.guardDelay || !ready()) return false;
    p.guardAt = clock + trait.guardDelay;
    p.inv = Math.max(p.inv || 0, 0.6);
    burst(p.x, p.y - 12, 3, 26, 15);
    if (p.passive === 'magicBounce' && from?.hp > 0) {
      const extra = 10 * attackPower() * (1 + 0.04 * (p.lv - 1));
      damage(from, 2 * amount + extra, 3, false, false, null);
    }
    return true;
  }
  function sturdy() {
    if (p.passive !== 'sturdy' || p.stood) return false;
    p.stood = true;
    p.hp = 1;
    p.inv = Math.max(p.inv || 0, 1.5);
    burst(p.x, p.y - 12, 6, 33, 25);
    say('Sturdy · 1 PV', 1.5);
    return true;
  }
  function loot(e) {
    const trait = abilityBook[p.passive];
    if (p.training || !trait?.odds || runRandom() >= trait.odds * (e.weight || 1)) return;
    if (trait.drops === 13) dropSupply(e.x + 4, e.y, 13);
    else scatterCoins(e,[10]);
  }
  function contact(e, power) {
    const id = p.passive;
    if (id === 'aftermath' || id === 'perishBody') {
      damage(e, power * (id === 'aftermath' ? 1 : 0.5), 4, false, false, null);
      if (id === 'perishBody' && e.hp > 0 && runRandom() < 0.6)
        setModifier(e, {status:'mark', time:5, power:0.2});
      return;
    }
    if (id === 'tanglingHair') {
      if (runRandom() < 0.6) slowFoe(e,2,0.45);
      return;
    }
    const effect = id === 'effectSpore' ? Math.floor(runRandom()*3) : id === 'static' ? 1 : 0;
    if (runRandom() >= (effect === 2 ? 0.25 : 0.3)) return;
    if (effect === 0) addDot(e,4,4,power * 0.125);
    if (effect === 1) paralyzeFoe(e,1.5);
    if (effect === 2) e.sleepUntil = Math.max(e.sleepUntil || 0, clock + (e.big ? 0.7 : 2));
    burst(e.x, e.y-e.r, effect === 1 ? 6 : 4, 10, 4);
  }
  const moods = [{might:0.3}, {speed:20}, {area:0.3}, {cooldown:-0.2}, {guard:0.7}];
  function tick(trait) {
    if (trait.summon && !p.training && p.weatherBiome !== biome?.id && !transit && !rifts.active &&
        !fieldPoints.some(o => o.site === 'cottage' && insideCabin(o))) {
      p.weatherBiome = biome.id;
      setClimate(trait.summon, 50 + runRandom() * 35);
    }
    if (trait.period) {
      p.renewAt ??= (p.perkStarted ?? clock) + trait.period;
      if (clock >= p.renewAt) {
        heal(p.max * trait.fraction);
        p.renewAt += trait.period;
      }
    }
    if (trait.aura && !(p.auraAt > clock)) {
      p.auraAt = clock + 1;
      for (const e of en) if (e.hp > 0 && dist(e,p) < trait.aura * unitScale && !mazeBlocks(e)) {
        if (p.passive === 'pressure') setModifier(e, {status:'weaken',time:1.2,power:0.3});
        else slowFoe(e,1.2,0.25);
      }
    }
    if (p.passive === 'moody' && !(p.nextMood > clock)) {
      const choices = moods.filter(o => !p.mood || Object.keys(o)[0] !== Object.keys(p.mood)[0]);
      p.nextMood = clock + 15;
      p.mood = choices[Math.floor(runRandom() * choices.length)];
      p.passiveWasOn = false;
    }
  }
  return { grant, stance, switchStance, blast, zone, blocks, sturdy, loot, contact, tick };
})();
