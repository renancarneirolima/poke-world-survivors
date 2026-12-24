# Poké World Survivors

Projeto fã não oficial, gratuito e sem anúncios. O jogo funciona localmente no navegador, sem servidor, cadastro ou conexão com a internet.

## Como jogar

Abra **Poke World Survivors.html** no Chrome ou no Edge. Escolha um dos 27 parceiros e uma dificuldade. Confirme com Enter ou com o botão vermelho e escolha o segundo golpe. Os sprites já estão incluídos.

- **WASD, setas ou arraste** controlam o movimento. A mira automática funciona em qualquer direção, inclusive para trás.
- **Espaço** ou um toque no ícone dourado ativa o especial. O ícone mostra a recarga.
- **G** abre o guia de golpes na seleção de parceiro. Selecione um golpe para ver o efeito e a receita.
- **M** ou um toque no minimapa abre o mapa e para o relógio. Marque um destino para ver direção e distância. M ou Esc fecha o mapa.
- **1, 2 e 3** escolhem uma carta. Também é possível usar as setas e Enter.
- **R** troca as opções durante uma escolha de nível. Você dispõe de duas trocas por partida.
- **P ou Esc** pausa ou retoma a partida. A pausa mostra os golpes, as receitas e o próximo nível de evolução.
- **V** abre a prévia de animações no menu. Experimente a rotação e a troca de forma.

## Especiais

| Parceiros | Especial inicial → forma final | Recarga | Como usar |
| --- | --- | --- | --- |
| Fogo | Flare Blitz → Blast Burn | 8 s | O dash segue a direção atual ou a última direção de movimento. A explosão na chegada dissipa disparos. A forma final deixa fogo no chão. |
| Água | Hydro Pump → Hydro Cannon | 12 s | O jato mira no inimigo mais próximo e dissipa disparos. Na forma final os jatos se abrem em leque. |
| Treecko e Sprigatito | Leaf Blade → Solar Blade | 10 s | Avance de um alvo a outro. O quarto corte da forma final termina com um impacto maior. |
| Demais parceiros de planta | Grass Knot → Frenzy Plant | 12 s | As raízes prendem grupos. Na forma final semeiam inimigos sobreviventes e drenam PV. |

## Exploração

A casa dourada tem um baú que concede uma escolha de carta e restaura até 20 PV. A enfermaria vermelha restaura todos os PV e recarrega o especial. Entre e permaneça meio segundo perto do baú ou kit médico. A casa fica marcada como visitada até a próxima partida. Os selvagens continuam se movendo enquanto você entra.

| Item no mapa | Efeito |
| --- | --- |
| Super Potion | Recupera até 35 PV. Fica no chão se os PV estiverem cheios. |
| X Attack | Aumenta o dano em 35% durante 15 s. |
| Lucky Egg | Dobra a experiência de cristais durante 12 s. |
| Max Ether | Recarrega o especial. Fica no chão se o especial estiver pronto. |
| Repel | Afasta selvagens por 6 s e dissipa os disparos mais próximos na coleta. |
| Rare Candy | Acrescenta a experiência necessária para ganhar um nível. |
| Poké Ball | Concede uma escolha de carta. |

Os itens do terreno ficam disponíveis até a coleta. As recompensas deixadas por elites no chão expiram após 60 segundos. Os consumíveis não ocupam os espaços de equipamento.

## Sobrevivência

O mapa tem oito biomas conectados. Recolha os cristais azuis para ganhar experiência. Corações recuperam vida e estrelas atraem os cristais. Desvie dos círculos vermelhos e fique de olho nos inimigos de elite, que têm uma barra de vida vermelha.

Todos os parceiros evoluem nos níveis 12 e 28. Cada evolução recupera os PV, aumenta os atributos e acrescenta dois golpes ao sorteio. Se todos os seis espaços estiverem preenchidos, você pode trocar um golpe quando receber a oferta de uma técnica nova. O golpe de assinatura permanece com o parceiro. Há também seis espaços para itens equipados.

Cada golpe pode ganhar especializações nos níveis 4 e 7. Quando houver uma receita, leve o golpe ao nível 8, equipe o item e escolha a carta de evolução. Razor Leaf, Ember e Water Gun também exigem a forma final. Com Charcoal, Ember pode se tornar Flamethrower e Will-O-Wisp pode se tornar Inferno.

Veja as [receitas e os tempos de progressão](PROGRESSAO.md).

O relógio para durante as escolhas de cartas e as evoluções. Os chefes chegam a cada dois minutos e meio. Os cinco primeiros podem fugir se demorarem mais de 114 segundos para serem derrotados.

| Tempo de combate | Chefe | Golpe |
| --- | --- | --- |
| 02:30 | Beartic | Blizzard |
| 05:00 | Snorlax | Body Slam |
| 07:30 | Articuno | Ice Beam |
| 10:00 | Zapdos | Thunder |
| 12:30 | Moltres | Fire Blast |
| 15:00 | Mewtwo | Psystrike |
| 20:00 no modo sem fim | Arceus | Judgment |

Derrote Mewtwo para vencer e escolher se deseja continuar no modo sem fim com seus golpes e itens. A dificuldade inicial é Difícil. O navegador guarda a última dificuldade e o recorde de tempo por dificuldade quando o armazenamento local está disponível. Sair da partida encerra o progresso atual.

## Código-fonte

Para gerar outra cópia do HTML, extraia o ZIP de código-fonte e execute `node build.cjs` na pasta extraída, com Node.js instalado. O gerador grava **Poke World Survivors.html** na mesma pasta. Não há dependências para baixar.

| Arquivo | Conteúdo |
| --- | --- |
| src/core.js | Combate, projéteis, inimigos e coleta |
| src/progression.js | Experiência e evolução do parceiro |
| src/deck.js e src/paths.js | Sorteio, raridade e caminhos de melhoria |
| src/recipes.js e src/status.js | Evolução dos golpes e efeitos de estado |
| src/fire.js | Jato do Flamethrower, fogo no chão e fogueira de Inferno |
| tests/game.cjs | Testes de regras com Node.js |
| src/survival.js | Dificuldades, hordas, chefes e modo sem fim |
| src/hordes.js | Comportamento dos selvagens, formação das ondas e ataques de elite |
| src/abilities.js e src/specials.js | Movimento, dash, especiais por forma e efeitos temporizados |
| src/families.js e src/techniques.js | Técnicas, equipamentos e lógica de troca |
| src/kanto.js, src/johto-hoenn.js, src/sinnoh-unova.js, src/kalos-alola.js e src/galar-paldea.js | Golpes por parceiro, forma e região |
| src/field.js, src/cabins.js e src/map.js | Consumíveis, casas, minimapa e destinos |
| tests/browser.cjs | Teste opcional de interface e combate no navegador |
| src/sprites.js | Reprodução em oito direções, duração dos quadros e prévia de animações |
| src/import.js | Importação opcional de animações da PMDCollab |
| src/world.js | Vila, caminhos, biomas, vegetação e clima |
| src/art.js e src/render.js | Efeitos e desenho da partida |
| src/ui.js, src/page.html e src/layout.css | Telas, teclado e toque |
| assets/atlas.json | PNGs e dados de animação de 159 formas |
| assets/credits.txt | Atribuições de sprites e retratos, com a licença fornecida no ZIP |
| vendor | Biblioteca fflate e licenças de terceiros |

Os sprites e retratos são do arquivo SpriteCollab-master.zip fornecido para este projeto. A reprodução respeita os quadros e referências de AnimData.xml e adapta o tempo total de ataque à cadência do combate. Quando Shoot não existe, o jogo usa Attack.

Os créditos estão disponíveis na engrenagem da tela de seleção. A fonte é Jersey 10 e a biblioteca de descompactação é fflate. Pokémon pertence aos respectivos titulares. O projeto não possui vínculo oficial com eles.
