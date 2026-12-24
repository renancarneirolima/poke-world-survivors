# Poké World Survivors

Projeto fã gratuito, sem anúncios, para jogar offline no navegador. Escolha um dos 27 parceiros e enfrente hordas em oito biomas. Mewtwo chega aos 15 minutos. Depois da vitória, você pode continuar no modo sem fim.

## Executar a beta

Com o Node.js instalado, execute na raiz do repositório

```sh
node build.cjs
```

Abra **Poke World Survivors.html** no Chrome ou no Edge. O arquivo gerado reúne o jogo e seus recursos. Não é necessário instalar pacotes nem iniciar um servidor.

Use **WASD** ou as setas para andar e **Espaço** para o especial. A mira é automática. No celular, arraste para andar e toque no ícone dourado para ativar o especial.

## Histórico

A tag `beta-inicial` marca a primeira versão registrada neste repositório. Para comparar o código atual com essa versão, execute `git diff beta-inicial HEAD -- src build.cjs`.

## Documentação e créditos

- [Golpes, receitas, especializações e comparação de ritmo](PROGRESSAO.md)
- [Guia do jogo, progressão e estrutura do código](LEIA-ME.md)
- [Créditos dos sprites e retratos da PMDCollab](assets/credits.txt)
- Licenças de [Jersey 10](vendor/LICENSE-Jersey10.txt) e [fflate](vendor/LICENSE-fflate.txt)

Projeto não oficial. Pokémon pertence aos respectivos titulares.
