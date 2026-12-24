# Poké World Survivors

Projeto fã não oficial, gratuito e sem anúncios. O jogo funciona localmente no navegador, sem servidor, cadastro ou conexão com a internet.

## Como jogar

Abra **Poke World Survivors.html** no Chrome ou no Edge. Escolha um dos 27 parceiros e uma dificuldade. Confirme com Enter ou com o botão vermelho e escolha o segundo golpe. Os sprites já estão incluídos.

- **WASD, setas ou arraste** controlam o movimento. A mira automática funciona em qualquer direção, inclusive para trás.
- **Espaço** ou um toque no ícone dourado ativa o especial. O ícone mostra a recarga.
- **G** abre o guia de golpes na seleção de parceiro. Selecione um golpe para ver o efeito e a receita.
- **M** ou um toque no minimapa abre o mapa e para o relógio. Marque um destino para ver direção e distância. M ou Esc fecha o mapa.
- **1, 2 e 3** escolhem uma carta. Também é possível usar as setas e Enter.
- **R** troca as opções durante uma escolha de nível. Você começa com duas trocas. Defender faróis e juntar moedas concede trocas extras.
- **F** retira a carta destacada das próximas escolhas da partida. Cada chefe derrotado dá uma carga. Numa Poké Ball, **Esc** permite recusar uma novidade.
- **P ou Esc** pausa ou retoma a partida. A pausa mostra os golpes, as receitas e o próximo nível de evolução.
- **V** abre a prévia de animações no menu. Experimente a rotação e a troca de forma.

## Especiais

| Parceiros | Especial inicial → forma final | Recarga | Como usar |
| --- | --- | --- | --- |
| Fogo | Flare Blitz → Blast Burn | 10 s | O dash segue a direção atual ou a última direção de movimento. A explosão na chegada dissipa disparos. A forma final deixa fogo no chão. |
| Água | Hydro Pump → Hydro Cannon | 12 s | O jato mira no inimigo mais próximo e dissipa disparos. Na forma final os jatos se abrem em leque. |
| Treecko e Sprigatito | Leaf Blade → Solar Blade | 10 s | Avance de um alvo a outro. O quarto corte da forma final termina com um impacto maior. |
| Demais parceiros de planta | Grass Knot → Frenzy Plant | 11 s | As raízes prendem grupos. Na forma final semeiam inimigos sobreviventes e drenam PV. |

## Exploração

A primeira casa fica a leste. Entre e permaneça 0,6 s junto ao baú para receber uma carta e até 20 PV. A enfermaria recupera vida e recarrega o especial. Defenda o farol a sudeste por 7 s para atrair os cristais soltos, receber uma carta e ganhar uma troca. Sair da área reduz a carga. Chefes interrompem a defesa.

Deixe os ataques acertarem as bolas, árvores de frutas e moitas. Uma árvore precisa de três acertos. A maior parte dos consumíveis é ativada ao encostar. Procure Exp. Share depois de deixar vários cristais para trás. A [tabela de mapa e itens](MAPA-E-ITENS.md) explica os efeitos e as chances.

## Sobrevivência

O mapa tem oito biomas conectados. Recolha os cristais azuis para ganhar experiência. Poções e frutas recuperam vida. Um Revive guardado evita uma derrota. Desvie dos círculos vermelhos e fique de olho nos inimigos de elite, que têm uma barra de vida vermelha.

Todos os parceiros evoluem nos níveis 12 e 28. Cada evolução recupera os PV, aumenta os atributos e acrescenta dois golpes ao sorteio. Com os seis espaços de golpes ocupados, o sorteio passa a oferecer melhorias, evoluções e itens. Há seis espaços de equipamento. Um item exigido por uma receita pode aparecer para troca mesmo quando a mochila está cheia.

Cada golpe pode ganhar especializações nos níveis 4 e 7. Quando houver uma receita, leve o golpe ao nível 8, equipe o item e escolha a carta de evolução. Razor Leaf, Ember e Water Gun também exigem a forma final. Com Charcoal, Ember pode se tornar Flamethrower e Will-O-Wisp pode se tornar Inferno.

Veja as [receitas e os tempos de progressão](PROGRESSAO.md).

O relógio para durante as escolhas de cartas e as evoluções. Quando o próximo chefe chega, o anterior foge se ainda estiver em campo.

| Tempo de combate | Chefe | Golpe |
| --- | --- | --- |
| 02:30 | Beartic | Blizzard |
| 05:00 | Snorlax | Body Slam |
| 07:00 | Articuno | Ice Beam |
| 09:30 | Zapdos | Thunder |
| 12:00 | Moltres | Fire Blast |
| 15:00 | Mewtwo | Psystrike |
| 20:00 no modo sem fim | Arceus | Judgment |

Derrote Mewtwo para vencer e escolher se deseja continuar no modo sem fim com seus golpes e itens. A dificuldade inicial é Normal. O navegador guarda a última dificuldade e o recorde de tempo por dificuldade quando o armazenamento local está disponível. Sair da partida encerra o progresso atual.

## Código-fonte

Para gerar outra cópia do HTML, extraia o ZIP de código-fonte e execute `node build.cjs` na pasta extraída, com Node.js instalado. O gerador grava **Poke World Survivors.html** na mesma pasta. Não há dependências para baixar.

| Arquivo | Conteúdo |
| --- | --- |
| src/balance.js, src/attacks.js e src/tension.js | Atributos, parâmetros por nível e pressão da horda |
| src/props.js, src/climate.js e src/beacons.js | Objetos, clima e faróis |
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
