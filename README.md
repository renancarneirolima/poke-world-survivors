# Poké World Survivors

Projeto fã gratuito, sem anúncios, para jogar offline no navegador. Escolha um dos 27 parceiros e enfrente hordas em oito biomas. Mewtwo chega aos 15 minutos. Depois da vitória, você pode continuar no modo sem fim.

## Executar a beta

Com o Node.js instalado, execute na raiz do repositório

```sh
node build.cjs
```

Abra **Poke World Survivors.html** no Chrome ou no Edge. O arquivo gerado reúne o jogo e seus recursos. Não é necessário instalar pacotes nem iniciar um servidor.

Use **WASD** ou as setas para andar e **Espaço** para o especial. A mira é automática. No celular, arraste para andar e toque no ícone dourado para ativar o especial.

## O que explorar nesta versão

Cada um dos 27 parceiros tem um golpe de assinatura. Use **G** na seleção para consultar os dez golpes da família, as formas dos níveis 12 e 28 e os itens das receitas. Durante a partida, **M** abre um mapa pausado. Clique ou toque para marcar uma casa, enfermaria, item ou ponto livre. A seta dourada mostra para onde ir.

As ondas alternam entre cercos, debandadas e ataques laterais. A espécie do selvagem depende de onde ele aparece. As elites deixam itens no chão. Procure um baú se quiser uma carta de recompensa, ou uma enfermaria para recuperar os PV e o especial.

## Testes

Execute `node tests/game.cjs` para verificar as regras sem dependências. O teste adicional `node tests/browser.cjs` usa o HTML compilado, o pacote `playwright-core` e o Edge instalado. Para usar o Chrome defina a variável de ambiente `BROWSER_CHANNEL` como `chrome`. O teste abre o mapa em duas larguras, verifica o baú e percorre os 270 pares de parceiro e golpe.

## Histórico

A tag `beta-inicial` marca a primeira versão registrada neste repositório. Para comparar o código atual com essa versão, execute `git diff beta-inicial HEAD -- src build.cjs`.

## Documentação e créditos

- [Golpes, receitas, especializações e comparação de ritmo](PROGRESSAO.md)
- [Guia do jogo, progressão e estrutura do código](LEIA-ME.md)
- [Créditos dos sprites e retratos da PMDCollab](assets/credits.txt)
- Licenças de [Jersey 10](vendor/LICENSE-Jersey10.txt) e [fflate](vendor/LICENSE-fflate.txt)

Projeto não oficial. Pokémon pertence aos respectivos titulares.
