# Melhorias de gameplay e critérios de teste

**Parecer de gameplay do Poké World Survivors.** Eu priorizaria tornar os acertos compreensíveis e as partidas comparáveis antes de aumentar a dificuldade de novo. Se dois jogadores chegam ao mesmo nível na mesma hora, a posição em que derrotam os selvagens e a vida que perdem no caminho ainda podem exigir pressões diferentes.

## Escopo

Comparei a [estrutura pública da referência](https://github.com/pedrobarretto/pokemon-survivors/tree/947211d0ce8f67d16b85901a7805cd2635e6a878/src) na revisão `947211d` com a [beta até o commit b2930bc](https://github.com/renancarneirolima/poke-world-survivors/tree/b2930bc) e com os ajustes de combate que estavam em andamento. Consultei as pastas de jogo, dados, interface e motor e li trechos selecionados dos módulos indicados nas sugestões. O levantamento cobre a experiência solo, da escolha do parceiro ao modo sem fim. Não executei o projeto de terceiros nem auditei cada arquivo. As propostas abaixo são decisões de design para esta beta. A revisão tem um ponto de partida fixo, então um item pode já ter sido entregue em um commit posterior.

Os números apresentados como regras da referência vêm dos arquivos ligados em cada seção. Os critérios de teste e as estimativas são propostas para o nosso jogo. As estimativas consideram uma pessoa, integração e teste local no HTML e não incluem produção de novos sprites.

A beta já tem 27 famílias, melhorias de golpes, receitas com itens, oito faixas de geração, atributos por espécie, mapas por semente e objetos quebráveis. Vale preservar as escolhas do projeto, incluindo a abertura no Bosque da Geada, o dash de Charmander com explosão, a evolução nos níveis 12 e 28, Ember → Flamethrower e o mundo contínuo sem ginásios.

## O que já entrou nesta beta

As 16 propostas estão implementadas. Os quatro ciclos abaixo preservam o parecer original, as estimativas e os critérios de teste. A tabela descreve o comportamento atual.

| Nº | Entrega | Onde conferir |
| --- | --- | --- |
| 1 | A derrota destaca o último acerto e mostra os dois anteriores, a origem, o dano efetivo e os PV restantes. | [Histórico](src/core.js) |
| 2 | Revanche com a mesma semente, sorteios independentes, comandos por passo e resumos a cada 30 s. O replay fica na aba atual. | [Sorteios](src/streams.js) e [replay](src/replay.js) |
| 3 | Pressão adaptativa dos 90 aos 600 s, com redução proporcional da parcela de XP e dos consumíveis. | [Pressão](src/tension.js) |
| 4 | O atirador fixa a direção ao começar a carga. Terreno bloqueia projéteis e a poça de veneno associada. | [Atiradores](src/tension.js) |
| 5 | A renovação preserva oponentes visíveis, raros, chefes e ataques em curso. A separação usa células de 48 px. | [Horda](src/hordes.js) e [medição](tests/horde.cjs) |
| 6 | As cartas mostram o que muda por acerto ou por segundo. A pausa separa forma, equipamento e efeitos temporários. | [Prévia](src/paths.js) |
| 7 | A Poké Ball melhora algo existente ou oferece uma novidade com direito a recusa. Não escolhe caminhos. | [Coleta](src/ui.js) |
| 8 | Os itens substituídos ou recusados com a mochila cheia descansam cinco níveis. Se restar só uma cura, ela é automática. | [Sorteio](src/deck.js) |
| 9 | Cada família tem três opções no nível 12. A escolha fica até o fim da partida. | [Habilidades](src/passives.js) |
| 10 | Sete pares de tipos produzem oito fusões. É possível confirmar uma por partida. | [Fusões](src/fusions.js) |
| 11 | Cinco climas e céu aberto, com sorteios locais, imunidades e limite para o dano ambiental. | [Clima](src/climate.js) |
| 12 | Fontes de cura e arcas com emboscada aparecem no campo, no minimapa e no mapa aberto. | [Encontros](src/events.js) |
| 13 | Coleta, defesa do ninho e escolta de Cubchoo usam janelas entre chefes. | [Missões](src/missions.js) |
| 14 | Alertas de perigo e recompensas têm espaços próprios. Acertos, curas e moedas são agrupados por alvo e categoria. | [Avisos](src/feedback.js) |
| 15 | O treino reproduz o combate por dez segundos, com um ou três alvos e soma dos estados separada. | [Campo de treino](src/training.js) |
| 16 | Diário local com Pokédex de 159 formas, biomas, receitas, fusões, 20 medalhas, títulos e arquivo JSON. | [Diário](src/journal.js) |

Os [testes de integração](tests/features.cjs) cobrem treino, diário, evolução, fusão e reprodução de comandos. Os resultados das 32 simulações ficam no [relatório de progressão](PROGRESSAO.md). A medição da separação com 300 criaturas registrou medianas locais de 0,047 ms por passo com a grade e 0,104 ms ao percorrer todos os pares. Essa medição isola a separação e usa uma rotina de comparação no mesmo cenário. O tempo total de quadro também depende da renderização e do restante do combate.

## Primeiro ciclo · Entender e medir a dificuldade

### 1. Mostrar por que o parceiro caiu · 3 a 6 horas

O [histórico de dano](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/harm.ts#L12-L34) guarda três acertos. A [tela de derrota](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/ui/deathCause.ts#L13-L45) separa fonte, golpe e tipo de impacto. Na beta, `damage` em [core.js](src/core.js) recebe valor e elemento, e `end` em [ui.js](src/ui.js) mostra tempo, nível, abates e chefes.

**Mudança proposta.** Registrar ao acertar os PV efetivamente perdidos, origem, categoria do golpe, hora e PV restantes. Um golpe de chefe e uma armadilha do mapa precisam ter identidades próprias mesmo depois que o autor sair de cena. Mostrar o último motivo de derrota em destaque e os dois anteriores em detalhes. Isso explica por que fugir em linha reta falhou ou se a derrota veio de outra fonte.

**Aceite.** Tomar contato, projétil e depois Blizzard. O resultado identifica o terceiro golpe e lista os dois anteriores na ordem certa. Acertos anulados por invulnerabilidade ficam de fora e um Revive impede a tela de derrota.

### 2. Tornar a partida repetível para comparar ajustes · 1 a 2 dias

O [modelo de replay](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/replay.ts#L30-L51) relaciona uma versão de regras, uma semente e entradas por passo. Nosso [render.js](src/render.js) já tem passos de 1/90 s. A semente em `startSurvival` controla o mapa, mas [deck.js](src/deck.js), [hordes.js](src/hordes.js) e os efeitos de [art.js](src/art.js) ainda recorrem a aleatoriedade global.

**Mudança proposta.** Oferecer “Repetir esta semente” no resultado e manter sequências independentes para terreno, inimigos, escolhas e efeitos visuais. Em testes, guardar comandos por passo e um resumo a cada 30 s com XP coletado e no solo, dano, PV, abates e tempo até o primeiro chefe. Uma melhoria gráfica deixa de alterar o próximo sorteio de carta.

**Aceite.** Repetir o mesmo percurso com decisões, parceiro, dimensão de tela, versão e dificuldade iguais. Reduzir as partículas na segunda tentativa. As duas execuções devem ter os mesmos chefes, cartas e valores de combate.

### 3. Ajustar a pressão ao desempenho sem distribuir XP em excesso · 1 a 2 dias

As [regras de pressão](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/tension.ts#L34-L75) e o [gerador de inimigos](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/spawner.ts#L209-L229) combinam tempo, perda recente de PV e distância dos abates até a borda da tela. A curva fixa da beta em [hordes.js](src/hordes.js) e `schedule` em [survival.js](src/survival.js) é uma base para testar esse ajuste.

| Pico de pressão na referência | Geração | Limite de inimigos | Velocidade | Chance adicional de elite | Intervalo de surtos com pressão máxima |
| --- | ---: | ---: | ---: | ---: | ---: |
| Normal | ×1,25 | ×1,05 | ×1,05 | 5% | 60 s |
| Difícil | ×1,60 | ×1,10 | ×1,12 | 12% | 30 s |
| Pesadelo | ×2,50 | ×1,15 | ×1,20 | 20% | 20 s |

**Mudança proposta.** Deixar o início previsível. O teto de pressão começa em zero aos 90 s e chega ao máximo aos 600 s. Abates perto da borda sem sofrer dano aumentam a pressão. Abaixo de metade dos PV ou com perda média superior a 1% dos PV máximos por segundo, a pressão máxima pode cair até zero em 30 s. O [cálculo de distância](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/tensionSystem.ts#L10-L37) usa a borda na direção do alvo, importante para telas estreitas. Reduzir a parcela de XP e recompensas dos selvagens comuns inversamente à taxa extra de geração, acumulando frações sem arredondar cada criatura para zero. Evitar acumular uma segunda onda periódica sobre os surtos e suspender a adaptação durante o confronto final.

**Aceite.** Na mesma semente, uma partida que elimina tudo à distância recebe mais pressão do que outra que perdeu metade da vida. Até 90 s o multiplicador é 1. Em 100 s de geração sem atingir o limite, sem elites e com uma espécie só, o orçamento esperado de XP permanece semelhante nos dois casos.

### 4. Dar identidade aos atiradores e abrir rotas de fuga · 1 dia

Na referência, os [atiradores comuns](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/spitters.ts#L35-L75) entram por dificuldade. Na beta, `wildVolley` em [hordes.js](src/hordes.js) combina cor e ícone do habitat com o estado de elite e o papel de ataque.

| Dificuldade | Início | Fração de novos selvagens | Máximo simultâneo | Recarga |
| --- | ---: | ---: | ---: | ---: |
| Normal | 03:00 | 6% | 4 | 5 s |
| Difícil | 02:30 | 9% | 7 | 3,8 s |
| Pesadelo | 02:00 | 13% | 10 | 2,6 s |

**Mudança proposta.** Separar o papel de atirador dos ataques de chefes e elites. Variar a ameaça pelo tipo da espécie. Um ataque elétrico ganha 0,75 s de aviso antes do disparo veloz. Uma planta pode lançar três sementes de menor dano. O veneno deixa uma poça de 2,6 s. A mira deve registrar a posição do jogador durante o aviso. Ajustar velocidades à escala da câmera local. Isso recompensa mudar de direção e procurar cobertura.

**Aceite.** No Normal, nenhum selvagem com o papel comum dispara antes de 03:00. Depois, no máximo quatro mantêm esse papel ao mesmo tempo. Uma rocha entre o parceiro e o projétil absorve o ataque, e a poça deixa de ferir quando desaparece.

### 5. Renovar a horda quando ela atinge o limite · 4 a 8 horas

A [renovação](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/renewal.ts#L10-L41) abre espaço para novos inimigos quando os antigos saíram de cena. Na beta, `relocate` em [hordes.js](src/hordes.js) reposiciona inimigos distantes. A mesma criatura pode atravessar vários habitats e manter um ataque do bioma anterior.

**Mudança proposta.** Se a população atingir o teto, trocar primeiro o perseguidor mais antigo totalmente fora da tela por outro da região atual. Usar os 12 s mínimos, a margem de 32 px e os 60 s máximos da referência como ponto de partida. Preservar chefes, shiny, ataques em execução e criaturas visíveis. A remoção administrativa não concede XP. Para evitar perda de quadros no Pesadelo, agrupar vizinhos por célula como no princípio de [separação espacial](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/separation.ts#L16-L32).

**Aceite.** Sair da neve para a praia com o limite cheio. As espécies locais entram gradualmente sem sumir com oponentes visíveis, gerar abates gratuitos ou deixar a horda presa ao primeiro bioma. Medir o tempo de cálculo em uma cena fixa com 300 inimigos antes e depois.


## Segundo ciclo · Fazer cada escolha valer a pausa

### 6. Mostrar na carta o que muda na prática · 5 a 9 horas

A [ficha de golpe](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/moveSheet.ts#L9-L50) usa os mesmos atributos calculados pelo combate. A beta já tem `renderOffer` e `learnGuide` em [ui.js](src/ui.js), bifurcações em [paths.js](src/paths.js) e a nova função `attackStats` em `src/attacks.js`.

**Mudança proposta.** Exibir só as diferenças relevantes entre o golpe atual e o resultado da carta. Exemplo de formato ilustrativo, “Dano 18 → 23 · Recarga 1,8 → 1,6 s”. Uma opção que altera apenas a quantidade de projéteis deve dizer exatamente isso. Informar se o dano é por acerto, por segundo de queimadura ou pelo golpe inteiro. Usar também a mesma fonte de dados para a [ficha de atributos](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/statSheet.ts#L39-L69) na pausa, diferenciando o bônus permanente dos efeitos temporários.

**Aceite.** Conferir duas cartas de especialização nos níveis 4 e 7. A prévia de cada caminho corresponde ao lançamento seguinte em alvo neutro, antes de crítico e variação aleatória. Voltar com Esc preserva os atributos. A carta rara que atravessa uma bifurcação sempre permite escolher o caminho.

### 7. Distinguir a Poké Ball encontrada do prêmio do chefe · 4 a 7 horas

Na referência, [abrir uma Poké Ball](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/pickups.ts#L103-L126) sorteia uma melhoria comum e só solicita decisão quando ela ocupa um espaço novo. Nossa `gift` em [field.js](src/field.js) encaminha a bola à fila de recompensas, assim como outras premiações.

**Mudança proposta.** Dar à bola uma única recompensa. Se for aprimoramento de algo que já existe, aplicar e avisar sem pausa. Se for um golpe ou item novo, oferecer aceitar ou passar. Retirar do sorteio as bifurcações que exigem intervenção e reservar as escolhas múltiplas para o nível e o chefe. Uma rota rica em objetos mantém o ritmo.

**Aceite.** Abrir uma bola com Ember no nível 3 não pode selecionar automaticamente sua especialização. Com os seis equipamentos ocupados, passar deve manter os seis. Se a bola e o aumento de nível ocorrerem no mesmo passo, o jogo resolve a decisão pendente e entrega o nível exatamente uma vez.

### 8. Evitar sorteios inúteis em uma equipe completa · 4 a 8 horas

O [sorteio de ofertas](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/leveling.ts#L224-L263) inclui uma fruta quando só restam trocas que consumiriam espaços. O [descanso de itens](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/itemDrop.ts#L22-L55) considera também trocas recusadas. A beta centraliza os sorteios em [deck.js](src/deck.js) e as substituições em [families.js](src/families.js).

**Mudança proposta.** Suspender por cinco níveis um item descartado ou uma proposta de substituição recusada quando a mochila já está lotada. Preservar a oferta de evolução pronta e uma opção de recusa. Quando restar só cura, aplicá-la com aviso curto. Não somar PV máximos a cada nível sem opção. Isso preserva a pressão no modo sem fim.

**Aceite.** Recusar um item que exigiria troca no nível 20. Ele fica indisponível nos níveis 21–24 e volta à lista elegível no 25. Repetir o teste com seis golpes e itens no limite. O jogador continua andando sem receber uma tela de uma opção a cada cristal.

### 9. Dar à primeira evolução uma decisão própria da espécie · 1 a 2 dias para Kanto

A [escolha de habilidade](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/abilities.ts#L23-L29) segue a primeira evolução. Os [conjuntos das espécies](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/abilities.ts#L332-L337) oferecem opções diferentes por parceiro. A nossa função `advanceLevel` em [progression.js](src/progression.js) já atualiza forma, vida, tipo e atributos no nível 12.

**Mudança proposta.** Testar uma habilidade por parceiro de Kanto num primeiro protótipo. Abaixo de um terço da vida, [Blaze, Torrent e Overgrow](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/abilities.ts#L146-L156) dão 50% a mais de dano do respectivo tipo. Uma alternativa seria privilegiar sol, chuva ou defesa. Mostrar o efeito ativo perto dos PV. Isso dá motivos diferentes para usar cura imediatamente ou assumir um risco, mantendo o especial manual.

**Aceite.** Para um parceiro com 90 PV máximos, testar 29, 30 e 31 PV. Só o primeiro caso dá bônus ao elemento correspondente. Uma cura desativa o efeito sem acumulação. A segunda evolução preserva a escolha. Usar o dash de Charmander continua independente da habilidade.

### 10. Guardar uma combinação de fim de partida · 2 a 3 dias

A [fusão por tipos](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/duoRules.ts#L9-L40) une dois golpes avançados e libera um espaço. O [álbum de combinações](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/combos.ts#L7-L25) registra os pares já descobertos. Nossas [receitas](src/recipes.js) avançam um único golpe com um item.

**Mudança proposta.** Depois de validar o equilíbrio dos ataques individuais, testar uma combinação opcional e original de Água e Gelo. Uma onda deixa uma faixa de gelo temporária que afeta a mobilidade da horda. Estabelecer uma fusão por partida e exigir consentimento explícito, pois o jogador perde os dois ataques anteriores. Exibir quais caminhos serão consumidos, manter o especial e deixar o item equipado.

**Aceite.** Uma família com os dois tipos consegue preencher os seis espaços, confirmar a união e terminar com cinco. Recusar mantém os dois golpes. Depois de aceitar, nenhuma das bases consumidas volta ao sorteio naquela partida.

## Terceiro ciclo · Criar motivos para explorar

### 11. Fazer o clima depender do local · 1 a 2 dias

A [tabela de biomas](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/biomes.ts#L27-L39) pondera os climas por região. O [primeiro sorteio](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/biomes.ts#L79-L83) ocorre aos 40 s. Os períodos duram 50 a 85 s, e o [sorteio do tempo](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/weather.ts#L87-L91) evita repetir o mesmo estado. A beta em [climate.js](src/climate.js) implementou a alternância entre chuva e sol.

**Mudança proposta.** Dar ao Bosque da Geada neve, neblina e céu aberto e à Caldeira Solar sol, areia e céu aberto. Os [multiplicadores da referência](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/data/weather.ts#L22-L37) são 1,5 para o elemento favorecido e 0,75 para o prejudicado por sol ou chuva. Neve e areia atingem alvos vulneráveis a cada 2,5 s. O dano ambiental no jogador para ao chegar a 30% da vida. Mostrar a imunidade do parceiro e a hora prevista da mudança.

**Aceite.** Durante neve, um selvagem de Gelo continua imune. Um parceiro sem imunidade pode perder PV sem desmaiar somente pelo clima. A troca de bioma não acumula os dois efeitos, e pausar congela a previsão. Confirmar que uma afinidade de cor no desenho do golpe não troca seu tipo real.

### 12. Misturar encontros temporários aos lugares permanentes · 1 a 2 dias

Além de marcos fixos, o [agendador de eventos](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/mapEventRules.ts#L16-L27) começa aos 22 s, usa intervalos de 24 a 38 s e mantém até três eventos vivos. As [fontes e arcas](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/mapEventRules.ts#L78-L121) exigem permanecer no local. A beta já tem os pontos permanentes de [field.js](src/field.js), objetos em `src/props.js`, marcos em [cabins.js](src/cabins.js) e defesa no [farol](src/beacons.js).

**Mudança proposta.** Colocar um evento útil próximo da rota, com símbolo próprio no mapa. Uma fonte fornece até seis pulsos de 7% de PV a cada 0,45 s. Uma arca exige três segundos de exposição e atrai uma emboscada de oito oponentes. Dar prioridade à visibilidade de projéteis. A proposta oferece duas apostas claras, recuperar vida ou ir atrás de uma recompensa maior.

**Aceite.** Nenhum evento ocupa pedra, entrada ou objeto quebrável. Sair da zona da arca faz o progresso cair gradualmente. Uma fonte não consome cargas em vida cheia. O evento usado desaparece do minimapa sem apagar a casa da mesma região.

### 13. Variar o objetivo entre dois chefes · 2 dias

As [missões de campo](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/fieldMissionRules.ts#L17-L34) incluem defender, coletar e escoltar. Podem surgir a partir de 150 s, com intervalo de 120 a 170 s. Há uma janela protegida de 25 s antes até 45 s depois da chegada de cada chefe. A beta pode usar `chargeBeacon` de [beacons.js](src/beacons.js), os destinos de [map.js](src/map.js) e o relógio de [survival.js](src/survival.js).

**Mudança proposta.** Propor uma coleta em três pontos de uma mesma trilha. O jogador escolhe a ordem com base no movimento da horda. Marcar um ponto por vez no HUD e todos no mapa aberto. Se a missão expirar ou o parceiro se afastar, manter a partida sem punição obrigatória. Escalonar por último a escolta, que requer navegação ao redor das barreiras.

**Aceite.** Nenhuma missão inicia na janela de chegada de um chefe, inclusive em 02:30. Com um marco cercado de água ou rocha, todos os objetivos continuam acessíveis a pé e a conclusão concede um só prêmio.

## Quarto ciclo · Aprender com a partida e voltar

### 14. Proteger os avisos importantes e os números de dano · 4 a 7 horas

A [fila da interface](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/ui/toastQueue.ts#L2-L30) só desconta tempo de um aviso visível. O [agrupamento de dano](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/damageText.ts#L4-L14) mescla acertos de mesma cor por alvo em 0,3 s e exibe até três números por alvo. Hoje `say` e `damage` em [core.js](src/core.js) passam a mensagem e os números para [render.js](src/render.js).

**Mudança proposta.** Reservar o primeiro aviso para ameaças e o segundo para recompensas. Combinar repetições de moedas, manter a direção do chefe livre e somar os números por alvo e categoria. Golpes contínuos como Flamethrower tornam-se legíveis.

**Aceite.** Pegar um item, completar o farol e encontrar o chefe no mesmo instante. O aviso do chefe aparece imediatamente e os demais continuam disponíveis. Aplicar dez acertos de mesmo tipo em 0,2 s. O total exibido bate com o dano registrado sem cobrir o corpo do chefe com dez números.

### 15. Adicionar uma área de treino local · 1 a 2 dias

O [modo de treino](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/training.ts#L30-L42) usa alvos que voltam à vida cheia e acumula dano por golpe. A beta já oferece o guia e a demonstração dos sprites em [ui.js](src/ui.js) e [sprites.js](src/sprites.js).

**Mudança proposta.** Abrir um treino opcional no guia do parceiro. Permitir escolher forma, golpe, item e um ou três alvos. Mostrar o dano por segundo em dez segundos, o dano por alvo e a contribuição dos estados. Um botão reposiciona os alvos. A tela ajuda a separar o dano anunciado de uma rajada do dano de todos os seus acertos.

**Aceite.** Testar Ember e Flamethrower nas condições indicadas pelo guia, medir dois ciclos e reiniciar. O treino não altera recorde, dinheiro, conquistas, dificuldade ou o parceiro salvo.

### 16. Dar continuidade à exploração entre partidas · 1 a 2 dias

A referência [resume a partida](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/tally.ts#L17-L21), [registra resultados](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/meta.ts#L528-L546) e distingue [recordes e progresso acumulado](https://github.com/pedrobarretto/pokemon-survivors/blob/947211d0ce8f67d16b85901a7805cd2635e6a878/src/game/missions.ts#L68-L90). Nossos `bestTime` e `saveBest` em [survival.js](src/survival.js) e [ui.js](src/ui.js) já persistem o tempo por dificuldade.

**Mudança proposta.** Criar um diário local das espécies vistas e derrotadas, receitas concluídas e biomas visitados. Incluir três objetivos curtos com recompensa visual, por exemplo sobreviver cinco minutos, derrotar três espécies na praia e concluir uma defesa de farol. Começar com registros e distintivos, preservando o equilíbrio de combate e a proposta gratuita. Guardar versão do formato e permitir exportar e importar o diário em JSON.

**Aceite.** Duas partidas de três minutos não completam a meta de sobreviver cinco minutos. Três espécies diferentes somam progresso entre partidas. A vitória aos 15 minutos seguida do modo sem fim não contabiliza duas vitórias. Sem armazenamento disponível, o usuário consegue jogar normalmente e vê que o progresso ficará só na sessão.

## Verificação após cada ciclo

Executar a mesma rota com Bulbasaur, Charmander e Squirtle no Normal e repetir no Pesadelo. Por dificuldade, registrar uma rota de exploração, uma defesa quase parada e uma fuga contínua. Acompanhar por semente o instante de cada nível, XP deixado para trás, origem dos últimos três acertos, tempo até o primeiro chefe, tempo para derrotá-lo e quantidade de cartas realmente diferentes. Separar segundos de combate dos segundos passados nos menus.

Um vídeo de uma única partida fornece um exemplo de ritmo. Para dizer se um ajuste ficou consistente, vale comparar a mediana e a variação de várias sementes sob as mesmas condições. Reservar a afirmação de equivalência exata para fórmulas e tabelas cobertas por testes.
