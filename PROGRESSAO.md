# Como a partida evolui

## O que observar ao jogar

No início, use seu segundo golpe para cobrir uma fraqueza. Ao jogar com Charmander, escolha **Will-O-Wisp** se quiser deixar uma fonte de disparos protegendo a rota, **Pyro Ball** para atingir grupos ou **Flame Wheel** para punir perseguidores. A mira continua independente do movimento e o dash explode no ponto de chegada.

A cada nível, compare o ganho imediato da carta com o item necessário à evolução. Se a escolha de nível 4 ou 7 de um golpe aparecer, você pode olhar as duas especializações e voltar com Esc sem gastar a escolha. Pause para consultar seus caminhos e os requisitos restantes.

| Situação | Efeito nesta beta |
| --- | --- |
| Carta rara | Concede dois níveis quando há espaço. Não pula especializações. |
| Carta shiny | Permite outra escolha entre as cartas restantes. O limite de seis golpes continua valendo. |
| Trocar cartas | R ou o botão de troca. Duas trocas por partida, fora da abertura e das recompensas de chefe. |
| Derrotar chefe intermediário | Concede uma rodada de cartas que prioriza melhorias duplas quando são possíveis. |
| Charmander chega ao nível 12 ou outro parceiro chega ao 14 | Evolui, recupera a vida, ganha atributos e libera novos golpes, incluindo Dragon Pulse. |
| Parceiro chega ao nível 28 | Evolui de novo e libera a evolução do golpe inicial se os outros requisitos estiverem completos. |
| Golpe chega ao nível 8 | Com o item correto, sua evolução recebe prioridade na próxima escolha. O golpe inicial exige também a forma final. |

## Receitas

A evolução ocupa o mesmo espaço e preserva o item e os caminhos escolhidos. É possível melhorar o golpe evoluído até o nível 10. O item elemental é Miracle Seed para planta, Charcoal para fogo e Mystic Water para água.

| Golpe | Item | Resultado |
| --- | --- | --- |
| Razor Leaf / Ember / Water Gun | Elemental e forma final | Leaf Storm / Flamethrower / Hydro Pump |
| Leaf Tornado / Fire Spin / Whirlpool | Elemental | Petal Blizzard / Fire Blast / Surf |
| Seed Bomb / Pyro Ball / Water Pulse | Muscle Band | Bullet Seed / Searing Shot / Aqua Jet |
| Trailblaze / Flame Wheel / Aqua Ring | Light Clay | Grass Pledge / Raging Fury / Water Pledge |
| Will-O-Wisp | Charcoal | Inferno |
| Thunderbolt | Magnet | Thunder |
| Icy Wind | Light Clay | Blizzard |
| Dragon Pulse | Scope Lens | Outrage |

Flamethrower cria um jato contínuo e uma área de fogo na ponta. A mira guiada acompanha o alvo enquanto o jato estiver ativo. Inferno deixa uma fogueira que queima alvos próximos e dispara contra até três oponentes de cada vez. Os dois golpes podem coexistir com um único Charcoal.

Os golpes de fogo podem queimar. Folhas podem envenenar e jatos de água podem empurrar alvos comuns e desacelerá-los. Os cristais de Icy Wind reduzem a velocidade. Blizzard adiciona uma segunda onda capaz de congelar alvos comuns.

## Comparação com a referência

- **Ritmo.** O [sistema de níveis da referência](https://github.com/pedrobarretto/pokemon-survivors/blob/main/src/game/leveling.ts) aumenta o custo de XP por etapas, prioriza evoluções prontas e diferencia escolhas comuns, raras e shiny. Nesta beta, a quantidade de inimigos varia com a dificuldade. O custo inicial foi calibrado pelos tempos do vídeo. Depois, a curva fica mais inclinada após os níveis 20 e 40.
- **Golpes.** As [definições de ataques](https://github.com/pedrobarretto/pokemon-survivors/blob/main/src/game/moves.ts) mostram como as decisões intermediárias alteram a trajetória e o efeito dos disparos. Aqui, cada família de golpe tem duas decisões. Por exemplo, Ember pode seguir o alvo ou cobrir a retaguarda no nível 4 e pode se fragmentar ou disparar mais rápido no 7.
- **Formas.** As [linhas de evolução dos parceiros](https://github.com/pedrobarretto/pokemon-survivors/blob/main/src/data/starters.ts) e os [golpes por forma](https://github.com/pedrobarretto/pokemon-survivors/blob/main/src/game/learnsets.ts) associam a evolução a atributos e opções de ataque. Nesta beta, Charmander segue os níveis 12 e 28 da referência. Os outros 26 parceiros evoluem nos níveis 14 e 28. As opções de golpes são agrupadas por tipo inicial.
- **Receitas.** A [tabela pública de evoluções](https://github.com/pedrobarretto/pokemon-survivors/blob/main/src/data/evolutions.ts) combina golpe no máximo e item. Seguimos as combinações de Charcoal com Ember e Will-O-Wisp e estudamos o [comportamento dos ataques evoluídos](https://github.com/pedrobarretto/pokemon-survivors/blob/main/src/game/evolvedMoves.ts). A nossa beta exige a forma final para evoluir o golpe inicial e usa uma seleção própria de receitas.

## Tempos de controle

O vídeo fornecido serve de referência para o começo da partida. A coluna da beta corresponde a uma simulação no navegador com Charmander no Difícil, deslocamento circular, uso frequente do dash e prioridade para evoluções e golpes já aprendidos. O relógio fica parado durante as escolhas. As medições são de uma partida e variam com a rota, a coleta e as cartas sorteadas.

| Nível do parceiro | Vídeo | Beta |
| --- | --- | --- |
| 3 | 00:37 | 00:33 |
| 4 | 00:49 | 00:53 |
| 5 | 01:09 | 01:12 |
| 6 | 01:26 | 01:28 |
| 7 | 01:54 | 01:58 |
| 8 | 02:28 | 02:22 |

Na mesma simulação, Charmeleon apareceu aos 04:03 e Charizard aos 11:22. O primeiro chefe continua aparecendo aos 02:30, independentemente do nível.

Execute `node tests/game.cjs` para testar as regras de progressão, os requisitos das receitas, as decisões de especialização, os efeitos de estado e o limite de golpes. Esses testes verificam regras e não simulam a duração de uma partida.
