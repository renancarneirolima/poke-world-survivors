# Poké World Survivors

Projeto fã não oficial, gratuito e sem anúncios. O jogo funciona localmente no navegador, sem servidor, cadastro ou conexão com a internet.

## Como jogar

Abra **Poke World Survivors.html** no Chrome ou no Edge. Escolha um dos 27 parceiros e uma dificuldade. Confirme com Enter ou com o botão vermelho e escolha o segundo golpe. Os sprites já estão incluídos.

- **WASD, setas ou arraste** controlam o movimento. A mira automática funciona em qualquer direção, inclusive para trás.
- **Espaço** ou um toque no ícone dourado ativa o especial. Charmander, Charmeleon e Charizard usam Flare Blitz. O dash segue a direção do movimento ou a última direção quando o personagem estiver parado. A explosão acontece na chegada, atinge os inimigos e dissipa os projéteis hostis próximos. A recarga é de 8 segundos. Os outros parceiros soltam uma rajada em todas as direções a cada 18 segundos quando o especial é acionado.
- **1, 2 e 3** escolhem uma carta. Também é possível usar as setas e Enter.
- **R** troca as opções durante uma escolha de nível. Você dispõe de duas trocas por partida.
- **P ou Esc** pausa ou retoma a partida. A pausa mostra os golpes, as receitas e o próximo nível de evolução.
- **V** abre a prévia de animações no menu. Experimente a rotação e a troca de forma.

## Sobrevivência

O mapa tem oito biomas conectados. Recolha os cristais azuis para ganhar experiência. Corações recuperam vida e estrelas atraem os cristais. Desvie dos círculos vermelhos e fique de olho nos inimigos de elite, que têm uma barra de vida vermelha.

Charmander evolui para Charmeleon no nível 12 e para Charizard no nível 28. Os demais parceiros evoluem nos níveis 14 e 28. Cada golpe pode ganhar especializações nos níveis 4 e 7. Para evoluir o golpe, leve-o ao nível 8, equipe o item da receita e escolha a carta de evolução quando aparecer. O golpe inicial exige também a forma final. Com Charcoal, Ember pode se tornar Flamethrower e Will-O-Wisp pode se tornar Inferno. Você pode ter até seis golpes e seis itens.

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
| src/abilities.js | Movimento, dash, explosão, Will-O-Wisp, Thunderbolt e Icy Wind |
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
