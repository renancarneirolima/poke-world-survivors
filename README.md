# Poké World Survivors

Projeto fã gratuito, sem anúncios, para jogar offline no navegador. Escolha um dos 27 parceiros e enfrente hordas em oito biomas. Mewtwo chega aos 15 minutos. Depois da vitória, você pode continuar no modo sem fim.

## Executar a beta

Com o Node.js instalado, execute na raiz do repositório

```sh
node build.cjs
```

Abra **Poke World Survivors.html** no Chrome ou no Edge. O arquivo gerado reúne o jogo e seus recursos. Não é necessário instalar pacotes nem iniciar um servidor.

Use **WASD** ou as setas para andar e **Espaço** para o especial. A mira é automática. No celular, o primeiro toque pede tela cheia e orientação horizontal. Se a barra voltar durante a partida, use **Pausa → Tela cheia**. Se o navegador bloquear a rotação, gire o aparelho manualmente.

Para entrar direto pelo ícone no Android, abra a [versão publicada](https://renancarneirolima.github.io/poke-world-survivors/) no Chrome, selecione **Adicionar à tela inicial → Instalar** e abra o jogo pelo ícone. Essa versão depende de conexão para carregar os recursos.

Arraste um pouco para andar devagar ou afaste o dedo do centro para correr. Com o outro dedo, toque no botão circular à direita para ativar o especial. O minimapa abre o mapa completo.

## Personalizar a partida

A tag `base-jogavel-v1` guarda a versão de partida para as próximas mudanças. Edite [src/tuning.js](src/tuning.js), salve, execute `node build.cjs` e reabra o HTML. O arquivo funciona offline.

| Quero mudar | O que editar em `tuning.js` |
| --- | --- |
| Vida, caminhada e alcance de coleta | `baseHp`, `baseWalk` e `basePickup` antes dos bônus de cada parceiro |
| Níveis de evolução e ganho de níveis | `formLevels` e `xpCurve`. O custo cresce em três ritmos, com mudanças nos níveis 20 e 40 |
| Cartas shiny e raras | `shinyCardOdds` e `rareCardOdds` |
| Duração, distância, explosão e recarga do dash | `DASH_TIME`, `DASH_LENGTH`, `DASH_RADIUS` e `DASH_CD` |
| Ritmo, dano e PV da horda | `stages`, `difficultySettings`, `wildGrowth` e `tensionGains` |
| Composição das ondas, cercos e Alfas | `stageGrades`, `newSlots`, `waveEvents`, `firstAlphaTime` e `alphaRules` |

Para experimentar uma abertura mais intensa, troque só a primeira linha de `stages` de `[60, 1.4, 40]` para `[60, 1.8, 40]`. O primeiro minuto passa de 84 para 108 aparições comuns se houver espaço na horda. A segunda etapa e o limite de 40 selvagens da primeira ficam iguais. Use a mesma semente para comparar. Os testes de ritmo registram os valores desta versão.

Para trocar os golpes de uma família, procure a linha `family(...)` da região em [Kanto](src/kanto.js), [Johto e Hoenn](src/johto-hoenn.js), [Sinnoh e Unova](src/sinnoh-unova.js), [Kalos e Alola](src/kalos-alola.js) ou [Galar e Paldea](src/galar-paldea.js). As três listas correspondem às formas do parceiro. O primeiro golpe da primeira lista é o de assinatura. Para Charmander, `basic` representa Ember.

Os atributos de cada espécie ficam em [balance.js](src/balance.js). As combinações de golpe e item começam em [recipes.js](src/recipes.js). Para rever os valores originais sem alterar o trabalho atual, execute `git show base-jogavel-v1:src/tuning.js` no repositório.

## O que explorar nesta versão

Cada um dos 27 parceiros tem um golpe de assinatura. Use **G** na seleção para consultar os dez golpes da família, as formas dos níveis 12 e 28 e os itens das receitas. Durante a partida, **M** abre um mapa pausado. Clique ou toque para marcar uma casa, enfermaria, item ou ponto livre. A seta dourada mostra para onde ir. O mapa também indica grupos de cristais de XP. Clique em um deles para traçar a rota de coleta.

As hordas mudam com o relógio, a dificuldade e o desempenho da partida. Corredores antecipam seu trajeto a partir de 01:00. Desvie da faixa vermelha dos Alfas a partir de 04:00. A experiência que eles deixam acompanha o nível do parceiro. Os golpes automáticos podem quebrar bolas de item, árvores de frutas e moitas. Explore o mapa em busca de um baú, entre em túneis, defenda faróis e confira na pausa o efeito do clima. Depois de vencer um chefe, use **F** para retirar uma opção dos sorteios daquela partida.

Golpes curtos como Rapid Spin esperam um alvo ao alcance. Ember, Razor Leaf e Water Gun empurram os selvagens na direção do tiro sem virar o parceiro. Um mesmo disparo desloca menos um adversário pesado, de elite ou chefe. Ao ver o círculo vermelho de Voltorb, saia da área ou derrote-o antes da explosão.

Beartic aparece aos **02:30**. Guarde o especial para escapar do salto ou sair da trajetória da Nevasca. Na segunda metade da luta, os estilhaços continuam perigosos mesmo depois da vitória. Veja os [resultados das partidas de teste](PROGRESSAO.md#tempos-de-controle).

Use **T** para testar um golpe por 10 segundos e **J** para consultar a Pokédex de 159 formas, medalhas e títulos. O diário pode ser exportado e importado em JSON. O treino deixa os recordes intactos.

No nível 12, escolha uma das três habilidades disponíveis. Use **U** durante a partida para conferir as fusões. Uma fusão consome dois golpes compatíveis e libera uma vaga. Procure fontes, arcas e missões no mapa. A tela de derrota mostra a origem do último acerto e permite tentar de novo ou assistir ao replay.

## Testes

Execute `node tests/game.cjs` para verificar as regras sem dependências. O teste adicional `node tests/browser.cjs` usa o HTML compilado, o pacote `playwright-core` e o Edge instalado. Para usar o Chrome defina a variável de ambiente `BROWSER_CHANNEL` como `chrome`. O teste abre o mapa em duas larguras, verifica o baú e percorre os 270 pares de parceiro e golpe.

Execute `node tests/pacing.cjs --teclado` para conferir o percurso de Charmander nos [tempos da gravação](PROGRESSAO.md#tempos-de-controle). Para repetir as 14 partidas de controle com Charmander no Normal, execute `node tests/pacing.cjs`. O teste usa as mesmas dependências de navegador. O resultado registra em segundos as subidas de nível, os abates e o tempo de sobrevivência.

Use `node tests/pacing.cjs --rotas` para comparar os três iniciais de Kanto em exploração, defesa e fuga nas quatro dificuldades. Execute `node tests/features.cjs` para testar o treino, o diário, as fusões, o replay, a mira de 80 disparos, o recuo da água e a fuga de Voltorb no navegador. Para testar a interface horizontal e os controles com dois dedos em quatro tamanhos de tela, rode `node tests/landscape.cjs`. A medição de separação com 300 selvagens usa apenas Node.js e roda com `node tests/horde.cjs`.

Para [medir o minimapa](MAPA-E-ITENS.md#desempenho-do-minimapa), rode `node tests/radar.cjs` após gerar o HTML. O teste usa o mesmo navegador dos demais e registra o tempo por quadro e a quantidade de consultas ao terreno em duas resoluções. Para testar outra versão, defina `GAME` com o caminho do HTML correspondente.

## Histórico

A tag `beta-inicial` marca a primeira versão registrada neste repositório. Para comparar o código atual com essa versão, execute `git diff beta-inicial HEAD -- src build.cjs`.

## Documentação e créditos

- [Mapa, distribuição dos itens, dano e geração de selvagens](MAPA-E-ITENS.md)
- [Revisão da referência e implementação das 16 propostas](SUGESTOES.md)
- [Golpes, receitas, especializações e comparação de ritmo](PROGRESSAO.md)
- [Guia do jogo, progressão e estrutura do código](LEIA-ME.md)
- [Créditos dos sprites e retratos da PMDCollab](assets/credits.txt)
- Licenças de [Jersey 10](vendor/LICENSE-Jersey10.txt) e [fflate](vendor/LICENSE-fflate.txt)

Projeto não oficial. Pokémon pertence aos respectivos titulares.
