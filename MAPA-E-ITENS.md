# Mapa, itens e balanceamento

Esta página descreve a beta e identifica as regras numéricas estudadas na [revisão 947211d da referência](https://github.com/pedrobarretto/pokemon-survivors/tree/947211d0ce8f67d16b85901a7805cd2635e6a878/src). As medições estão em [Progressão](PROGRESSAO.md#tempos-de-controle). O [parecer de gameplay](SUGESTOES.md) distingue sugestões e trabalho entregue.

## Onde explorar

O mapa não tem largura total fixa. A semente da partida determina o terreno de cada posição. O jogo gera os arredores da câmera e guarda os locais já visitados. Voltar à mesma coordenada recupera o traçado e preserva o estado da coleta.

| Medida da beta | Valor em unidades internas |
| --- | --- |
| Célula de terreno | 288 × 288 px |
| Espaço livre ao redor da origem | Pelo menos 320 px sem obstáculos sólidos naturais |
| Referência para a distância entre regiões | 1.100 px, com variação de posição e bordas irregulares |
| Bloco para marcos | 864 × 864 px |
| Célula de objetos quebráveis | 160 × 160 px |
| Janela do minimapa | Pelo menos 1.664 px por lado |
| Janela do mapa pausado | 2.900 × 1.980 px |

A semente define o bioma e as posições da casa do baú e do farol perto do início. Um dos quatro blocos vizinhos tem uma enfermaria. Os demais blocos sorteiam um marco em 80% dos casos. Os pesos relativos são 3 para casa, 3 para acampamento e 2 para cada um de túnel, labirinto e ruína. Nos blocos restantes há 50% de chance de farol, o que representa 10% de todos os blocos comuns.

Entre pela porta da frente das casas e enfermarias. Aproxime-se a até 20 px do tesouro e fique ali 0,6 s. O farol tem uma base sólida. No labirinto, entre pela abertura ao sul. A investida para na primeira parede, e quem está dentro só pode atacar alvos visíveis no mesmo labirinto.

Os túneis ligam dois pontos separados por 497 unidades. A linha pontilhada no mapa liga as duas entradas. Pare 0,4 s na boca indicada pelas setas para atravessar em 2 s com proteção. A passagem funciona nos dois sentidos.

Árvores e rochas barram tiros hostis. Água reduz a velocidade em 38%, favorece aquáticos em 15% e permite passagem normal de voadores. Gelo conserva o impulso e dá 10% de velocidade ao tipo gelo.

Compare a [geração de biomas](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/biomeMap.ts), o [terreno](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/terrain.ts) e os [marcos](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/landmarks.ts) com [world.js](src/world.js), [field.js](src/field.js) e [cabins.js](src/cabins.js). Traçado, arte, pontos iniciais e defesa dos faróis são escolhas da beta.

## Objetos e recompensas

Cada célula sorteia a tentativa de colocar um objeto com chance de 22%, ou 39,6% no arquipélago. Terreno bloqueado, água e áreas reservadas aos marcos podem impedir o aparecimento. Entre os objetos sorteados, 40% são bolas, 25% árvores e 35% moitas. Na amostra de 100 mil células comuns, antes do filtro de terreno, apareceram 8.814 bolas, 5.566 árvores e 7.709 moitas.

As bolas e as moitas quebram com um acerto. Árvores precisam de três, separados por pelo menos 0,2 s. A mira prioriza inimigos. Conduza um ataque pelo objeto ou use uma explosão. Cada objeto quebrado libera uma recompensa.

Os pesos em [props.js](src/props.js) variam linearmente do início até 15 minutos. Cada coluna corresponde a uma origem. Para obter a probabilidade, divida o peso pelo total da coluna naquele instante. Numa bola, o peso de Potion vai de 8 para 3 e o de Super Potion vai de 0 para 5. Veja a [distribuição de objetos](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/props.ts) e a [tabela de consumíveis](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/consumables.ts).

| Coleta | Efeito |
| --- | --- |
| Potion, Super Potion ou Oran Berry | Cura base de 30 PV, 60 PV ou 30% dos PV máximos |
| X Attack | +50% de dano por 20 s |
| X Speed | +30 de velocidade e recarga ×0,85 por 20 s |
| Max Repel | Proteção e repulsão por 6 s |
| Poké Flute | Adormece adversários visíveis por 6 s |
| Voltorb coletável | Derruba selvagens comuns visíveis e retira 10% da vida máxima dos chefes visíveis |
| Revive | Permite retornar uma vez com 50% dos PV e 2 s de proteção |
| Rare Candy | Completa a barra de XP atual |
| Exp. Share | Atrai os cristais no chão |
| Super Rod, Berry Pouch ou Coin Case | Atrai todos os itens e cristais, apenas as frutas ou apenas as moedas |
| Moedas | A cada ₽ 250, ganhe uma troca de cartas na partida |
| Poké Ball de recompensa | Uma carta comum. Melhoria conhecida ou evolução pronta entra automaticamente. Para uma novidade, decida entre aceitar e passar |

O Voltorb selvagem comum para a até 62 unidades do parceiro e sinaliza uma explosão de raio 82 por 1,1 s. Sair do círculo evita o dano. Derrotá-lo antes da explosão rende o XP normal. A autodestruição não dá XP nem conta como abate.

Sem bônus de pressão, cada selvagem comum tem 1,2% de chance de deixar uma fruta. Se falhar, o sorteio seguinte tem 0,4% de chance de consumível. A moeda tem sorteio independente de 1,25% mais 0,5 ponto percentual por XP da espécie, reduzido pela metade no modo sem fim. Das moedas comuns, 90% valem ₽ 10 e 10% valem ₽ 50. Itens soltos expiram após 120 s quando fora da tela e sem atração. O avanço de nível não recolhe todos os cristais.

## Encontros temporários

A partir dos 22 s, o jogo tenta posicionar uma [fonte ou arca](src/events.js) próxima e acessível. Quando consegue, o próximo intervalo varia entre 24 e 38 s. Até três encontros podem ficar ativos. A fonte recupera 7% dos PV por carga, antes do modificador de cura, a cada 0,45 s. São seis cargas, sem consumo com a vida cheia. A arca exige três segundos de defesa, perde meio segundo de progresso por segundo fora do círculo e atrai oito adversários.

As [missões de campo](src/missions.js) começam a partir de 03:15 e até antes de 13:30. Não são abertas nos 25 s anteriores nem nos 45 s seguintes à chegada de um chefe. Duram até 72 s e terminam pelo menos seis segundos antes do próximo chefe. Colete três fragmentos, proteja o ninho por nove segundos ou acompanhe Cubchoo ao abrigo. Concluir dá uma única recompensa.

## Desempenho do minimapa

O [minimapa](src/map.js) e o mapa pausado guardam desenhos separados do terreno. A cada passo, o jogo desloca a imagem e calcula apenas as faixas que ficaram visíveis. No minimapa de 102 px, avançar uma coluna custa 35 consultas. Ficar parado não exige nenhuma. Mudar a semente, a escala ou o tamanho da vista reconstrói a imagem. Os marcadores continuam a acompanhar a partida a cada quadro. Os pontos vermelhos são desenhados juntos, com as estrelas de chefes e elites por cima.

O [teste de desenho](tests/radar.cjs) compara o HTML de `d9d3692` com a versão otimizada. Na semente 1928, a câmera segue uma diagonal a 136 unidades internas por segundo em uma cena com 90 selvagens e 90 cristais. Depois de 30 quadros de aquecimento, o teste calcula a mediana das médias de seis blocos de 60 quadros. A tabela traz a mediana de três execuções por versão no Edge.

| Tela | Minimapa antes | Minimapa depois | Desenho total antes | Desenho total depois |
| --- | ---: | ---: | ---: | ---: |
| Celular horizontal simulado, 844 × 390 | 3,485 ms | 1,076 ms | 5,873 ms | 3,083 ms |
| Computador, 1440 × 810 | 3,208 ms | 0,788 ms | 5,567 ms | 2,663 ms |

Nos 360 quadros, as consultas ao terreno caíram de 416.160 para 805. A contagem é feita em uma passagem separada. As medições incluem as chamadas de desenho do Canvas no navegador. O custo da simulação de combate, a apresentação pela GPU e o desempenho em um celular físico ficam fora desse teste.

## Quem aparece

Os tempos e taxas seguem os [estágios de ondas](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/waves.ts). A taxa é a quantidade de novos selvagens por segundo antes de modificadores. Eventos, faróis e chefes têm geração própria. Assim que aparecem, os selvagens dos cercos ocupam vagas da horda. Os enxames só entram nessa contagem no modo sem fim.

| Desde | Geração por segundo | Limite base | Faixas de força das espécies da etapa |
| --- | ---: | ---: | --- |
| 00:00 | 1,4 | 40 | 1, 1, 1 |
| 01:00 | 2,2 | 70 | 1, 1, 1, 2 |
| 02:00 | 3 | 100 | 1, 2, 2, 2 |
| 03:00 | 3,6 | 130 | 1, 2, 2, 2, 3 |
| 05:00 | 4,2 | 160 | 2, 3, 3, 3, 3 |
| 07:00 | 5 | 200 | 3, 3, 4, 4 |
| 10:00 | 7 | 250 | 3, 4, 4, 4, 5 |
| 13:00 | 9 | 300 | 4, 4, 5, 5 |

A partida começa sem inimigos colocados ao redor do parceiro. A [geração](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/spawner.ts) usa o relógio, o modo de dificuldade e a pressão da partida. Passar de nível, por si só, não aumenta a taxa, o limite, os PV ou o dano dos selvagens. Um golpe melhor pode mudar a distância dos abates e, assim, afetar a pressão.

O [elenco](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/roster.ts) é sorteado com a semente da partida. O primeiro estágio tem três espécies. Os seguintes trazem duas novas espécies por vez, com três novas na etapa de 05:00. As últimas espécies da etapa anterior têm prioridade para continuar se houver vagas da mesma faixa. A raridade afeta a escolha do elenco. Na geração de cada selvagem, uma espécie nova tem peso 4, uma mantida tem peso 3 e um corredor tem peso 2. A afinidade com o bioma do jogador triplica o peso. A partir do segundo estágio, há espaço para uma espécie com característica especial por elenco, com peso 1 e limite de seis simultâneas nas aparições comuns. A implementação está em [encounters.js](src/encounters.js).

Aos 01:00 entra o primeiro [corredor](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/horde.ts). Uma das novas espécies comuns passa a interceptar o trajeto do parceiro, com 70% dos PV, velocidade ×1,6 e teto de 62 pixels de mapa por segundo. A espécie perde o papel quando passa à etapa seguinte. Atiradores têm uma espécie separada. A chance de shiny é de 1 em 450 nas aparições comuns antes da compressão do modo sem fim. O shiny recebe oito vezes os PV e dez vezes o XP. A partir de 90% de ocupação, novas aparições elegíveis viram elites até 30% do limite. A elite ganha PV e XP ×1,6, dano ×1,25 e raio de colisão ×1,15.

Os enxames atravessam a tela em 01:15, 02:45, 06:30, 09:00 e 13:30. Os cercos chegam em 04:00, 04:30, 08:00 e 11:00. A geração cai para 30% durante o primeiro minuto perto de um chefe intermediário. Com Mewtwo, cai para 20% e o limite para 25%. Mantivemos os chefes da beta e o elenco disponível no pacote local de sprites, incluindo Beartic como primeiro chefe.

### Alfas e modo sem fim

A partir de 04:00, o [Alfa](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/alphas.ts) é sorteado entre as espécies comuns de faixa mais alta da etapa. A investida fica sinalizada por 0,6 s. O Alfa tem o dobro do tamanho e ganha velocidade em relação à espécie comum. O intervalo sorteado vai de 85 a 100 s no Normal, 75 a 90 s no Difícil e 60 a 75 s no Pesadelo. No modo sem fim, ele cai para 60% do valor sorteado. Enquanto um chefe estiver em campo, a próxima aparição pode ser adiada até que se completem 45 s de combate no Normal ou 30 s no Difícil. Há no máximo um Alfa vivo nos dois primeiros modos e dois no Pesadelo. Os últimos 30 s antes de Mewtwo são livres de novos Alfas. A recompensa inclui uma escolha de melhoria e seis cristais. Cada cristal vale um sexto do custo de XP do nível atual, arredondado para cima antes dos bônus.

No [modo sem fim](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/endless.ts), cada minuto além dos 15 acrescenta 12% da taxa e 8% do limite da etapa final, de forma linear. Eventos adicionais chegam a cada 40 s. Acima de 1.200 unidades de população, a geração comum concentra parte dos PV, dano e recompensas em menos inimigos. Eventos podem ultrapassar esse limite temporariamente. Arceus chega aos 20:00 ou 60 s depois da entrada no modo sem fim, o que vier por último. Ele volta 120 s após cada derrota com 50% mais PV.

### Tamanho e movimento no campo

As [medidas por espécie](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/bodies.ts) definem a posição dos pés e a área de colisão nas 159 formas do atlas local. Os quadros da caminhada e do ataque usam a mesma ampliação no mapa. O desenho respeita a dimensão natural do sprite, com escala dupla em Alfas e Arceus. Os cartões de seleção mantêm a escala própria. A [câmera](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/engine/viewport.ts) ajusta a ampliação à área visível e à densidade da tela. Cada pixel do mapa equivale a duas unidades internas da beta. Uma janela de 1440 × 810 com densidade 1 mostra 480 × 270 pixels de mapa.

A [velocidade base](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/stats.ts) é de 68 pixels de mapa por segundo antes das características da forma. Em terreno plano sem bônus, Charmander percorre 68, Charmeleon 71 e Charizard 77. Bulbasaur começa em 68 e Squirtle em 65. A água reduz o ritmo para 62% para quem não é do tipo Água nem voa e permite 115% para o tipo Água. Voadores mantêm o passo. No gelo, os tipos Gelo e Voador não derrapam. Os [selvagens](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/enemies.ts) variam de 92% a 108% da velocidade da espécie ao nascer e andam a 35% durante os 0,16 s de reação ao dano. As regras de dificuldade, o terreno e os estados também interferem.

## Vida e dano

O tempo de combate na hora de nascer determina os atributos de um selvagem. Subir o parceiro de nível não aumenta a vida dos inimigos que já estão em campo. A base por espécie usa os [atributos de combate](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/roster.ts), as [exceções e chefes](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/enemies.ts) e os [modificadores de dificuldade](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/difficulty.ts).

| Modo | PV | Dano recebido | Geração e limite | Velocidade comum | Crescimento | Cura | Proteção após acerto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fácil | 1 | 1 | 1 | 1 | 1 | 1 | 0,45 s |
| Normal | 1,4 | 1,45 | 1,25 | 1,1 | 1,12 | 1 | 0,36 s |
| Difícil | 1,8 | 2 | 1,5 | 1,2 | 1,25 | 0,5 | 0,27 s |
| Pesadelo | 2,2 | 2,5 | 1,75 | 1,3 | 1,38 | 0,4 | 0,225 s |

Do Normal em diante, os selvagens recebem mais 16% de PV, dano, geração e limite sobre os valores da tabela. A proteção após acerto vale para a horda inteira.

- Com `m` minutos e `a = max(0, m − 8)`, o multiplicador de PV é `1 + (0,24m + 0,60a) × crescimento`. O de dano é `1 + (0,07m + 0,12a) × crescimento`. A partir do minuto 30 ambos recebem mais 8% compostos por minuto, com fator máximo de 10.000. Chefes usam seus próprios valores sem a curva por tempo.
- Um acerto de contato afasta o agressor. Outro inimigo pode atingir o parceiro assim que a proteção da tabela terminar.
- A defesa reduz no máximo metade do acerto. O dano é arredondado com mínimo de 1. Queimadura reduz pela metade o dano de contato. Os ataques do parceiro consideram tipo, equipamentos, clima e sorteio entre 90% e 110%. A [tabela de tipos](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/types.ts) limita os extremos a ×0,5 e ×2.
- A primeira mudança do [clima local](src/climate.js) acontece aos 40 s. A previsão seguinte dura entre 50 e 85 s. A troca de bioma substitui o clima se ele for incompatível. Golpes que chamam sol ou chuva suspendem a previsão local. Sol e chuva aumentam o tipo favorecido em 50% e reduzem o oposto em 25%.
- Neve e areia atingem os vulneráveis a cada 2,5 s. O parceiro perde cerca de 1,2% dos PV máximos por pulso, sem passar de 30% de vida restante. O dano é de 4% nos selvagens e 0,5% nos chefes. Gelo é imune à neve. Terra, Pedra e Aço são imunes à areia. A neblina afeta a visibilidade nas bordas.
- Na pausa, a velocidade é exibida em pixels de mapa por segundo, antes dos modificadores temporários.

A [pressão adaptativa](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/tension.ts) observa a distância dos abates e o dano recente. Dos 90 aos 600 s, o teto sobe gradualmente. Quando o campo fica livre, a geração pode chegar a ×1,25, ×1,6 ou ×2,5 conforme a dificuldade. A parcela de XP e a chance de consumíveis caem na proporção inversa. Com menos de metade dos PV ou dano recente alto, a pressão recua. Os [atiradores](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/spitters.ts) só surgem a partir de 03:00, 02:30 e 02:00, com 6%, 9% e 13% de chance e limites de 4, 7 e 10. O código da beta fica em [tension.js](src/tension.js).

## Níveis, cartas e golpes

- A primeira subida custa 5 XP. O próximo custo cresce 9 por nível até o nível 20, 15 até o nível 40 e 25 a partir daí. Os custos nos níveis 20, 40 e 41 são 176, 476 e 501 XP. O excedente continua na próxima barra.
- A primeira escolha sorteia três dos cinco golpes iniciais restantes. Nas escolhas seguintes, evoluções prontas têm prioridade. Os pesos são 1,3 para aprimorar golpe, 1 para aprender golpe ou melhorar item, 0,8 para item novo e 2 para golpe recém-liberado durante os três primeiros níveis da forma. O sorteio não repete opções.
- A chance por carta elegível é de 10% para rara e 1 em 64 para shiny. A rara concede dois níveis se houver espaço e nenhum deles exigir uma especialização. Nos níveis 4 e 7 o jogador escolhe o caminho com uma carta de um nível, que também pode ser shiny. Prêmios e Poké Balls evitam bifurcações. A shiny permite outra escolha. Com seis itens, a mochila só oferece uma troca por um item de receita de um golpe no nível 8 ainda sem evolução. Itens em uso continuam recebendo melhorias. A troca de item faz o descartado descansar cinco níveis. Esquecer uma carta a retira do sorteio pela partida.
- Os atributos de cada forma se somam. Charmander tem 90 PV e +15% de dano. Charmeleon ganha 25 PV e mais 10 pontos percentuais no nível 12. Charizard ganha outros 40 PV e 20 pontos no nível 28, chegando a 155 PV sem equipamento. Ember no nível 8 com Charcoal e Charizard pode evoluir para Flamethrower. O golpe evoluído começa no primeiro de cinco estágios.
- A beta tem 111 perfis numéricos, incluindo 46 evoluções. Ember começa com 10 de dano base, um projétil e 1 s de recarga. O dash de fogo recarrega em 10 s, dura 0,3 s e causa 34 de dano base na passagem, ou 60 na forma final. Esse dano cresce 4% por nível posterior ao primeiro. A explosão na chegada usa 120% do dano da passagem.

Compare [níveis e cartas](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/leveling.ts), [parceiros](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/starters.ts), [itens](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/items.ts), [golpes](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/moves.ts), [assinaturas](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/signatureMoves.ts), [evoluções](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/verbEvolutions.ts) e [especiais](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/special.ts) com [balance.js](src/balance.js), [deck.js](src/deck.js) e [attacks.js](src/attacks.js).

Os parâmetros comuns permitem comparar as duas versões. A beta tem elenco, áreas de acerto, bifurcações, trajetórias, seleção de inimigos e recompensas próprias. As diferenças de dano efetivo e tempo de progressão permanecem mensuráveis. Não há garantia de partidas idênticas.
