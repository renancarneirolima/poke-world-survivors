// Habilidades das Megas. Efeitos e contadores vivem na transformação ativa.
// Fendas copiam a transformação, por isso os temporizadores são valores simples.
const megaAbilities = (() => {
  function start(a) {
    const fx = a.effect;
    if (fx.weather && !rifts.active) setClimate(fx.weather, 50 + runRandom() * 35);
    if (fx.kind === 'commander') {
      const s = p.lineTrait;
      if (s?.key === 'tatsugiri' && !s.active && !s.rest) s.stacks = 36;
    }
    if (fx.kind === 'aura') a.aura = fx;
    for (const part of fx.effects || []) {
      switch (part.kind) {
        case 'aura': a.aura = part; break;
        case 'onHurt': a.onHurt = part; a.hits = 0; break;
        case 'tag': a.moveBoost = part; break;
        case 'immune': a.immune = part.to; break;
        case 'bossHunter': a.hunter = part.bonus; break;
        case 'resist':
          a.resist = {
            factor: part.factor,
            contact: part.hits?.includes('body'),
            types: part.types?.map(type => tags.indexOf(type.toUpperCase())),
          };
          break;
      }
    }
    if (a.aura) a.pulse = 0;
  }

  function hurt(a) {
    a.hits = Math.min(a.hits + 1, a.onHurt.max);
    // Contrary só expira junto com a Mega. Steadfast renova a janela por golpe.
    a.hitTime = a.onHurt.seconds ?? Infinity;
  }

  function guard(effect, types, source, attacker) {
    if (effect.contact && !source?.projectile && (attacker || source?.kind === 'Contato' || source === 'Contato'))
      return effect.factor;
    if (effect.types?.some(type => types.includes(type))) return effect.factor;
    return 1;
  }

  // Cada pulso aplica o estado diretamente aos alvos dentro do raio, sem
  // rolagem de contato ou dano inicial. Chefes têm durações próprias.
  function pulse(aura) {
    const { kind, duration, power } = aura.status;
    const reach2 = (aura.radius * unitScale) ** 2;
    for (const e of en) {
      if (e.hp <= 0 || (e.x-p.x)**2 + (e.y-p.y)**2 >= reach2 || mazeBlocks(e)) continue;
      switch (kind) {
        case 'paralysis': paralyzeFoe(e, duration); break;
        case 'slow': slowFoe(e, duration, power); break;
        case 'weaken': setModifier(e, { status:kind, time:duration * (e.big ? 0.5 : 1), power }); break;
        case 'freeze':
          if (e.big) e.frozen = Math.max(e.frozen || 0, clock + duration * 0.25);
          else freezeFoe(e, duration);
          break;
        case 'burn': addDot(e, 1, duration, 0); break;
        case 'confuse': confuseFoe(e, duration); break;
      }
    }
  }

  function tick(a, dt) {
    if (a.hits && (a.hitTime -= dt) <= 1e-8) a.hits = 0;
    if (!a.aura) return;
    a.pulse -= dt;
    if (a.pulse > 1e-8) return;
    a.pulse += a.aura.every * (1 + Math.floor(-a.pulse / a.aura.every + 1e-8));
    pulse(a.aura);
  }
  return { start, tick, hurt, guard };
})();
