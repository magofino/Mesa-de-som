# Mesa de Som

Uma aplicação web que simula uma mesa de som digital, permitindo reproduzir e controlar diferentes efeitos sonoros e arquivos de áudio diretamente pelo navegador.

**[▶ Testar a demonstração](https://magofino.github.io/mesa-de-som/)**

## Sobre o projeto

Este projeto foi desenvolvido por iniciativa própria para auxiliar na sonoplastia de uma peça teatral.

A ideia surgiu da necessidade de organizar e controlar os efeitos sonoros utilizados durante a apresentação. Para solucionar esse problema, desenvolvi uma mesa de som digital utilizando tecnologias web, buscando tornar a reprodução dos áudios mais prática e organizada. A mesa foi usada ao vivo na apresentação da peça.

Além de atender a essa necessidade, o projeto também representa uma oportunidade de colocar em prática meus conhecimentos em desenvolvimento web.

## Demonstração

A versão publicada usa **sons sintetizados pelo próprio navegador** (Web Audio API), sem nenhum arquivo de áudio, para que qualquer pessoa possa testar a mesa na hora. Os áudios originais da peça não fazem parte do repositório.

A demo traz seis sons: Trovão, Sino e Porta (curtos), e Tensão, Chuva e Vento (em loop, ideais para testar os fades).

## Funcionalidades

- **Canais de áudio:** reprodução independente de diferentes sons.
- **Controle individual:** ajuste de volume e botão para interromper cada canal.
- **Volume geral:** controle do volume de todos os canais simultaneamente.
- **Atalhos de teclado:** reprodução de sons por teclas personalizadas.
- **Fade in:** entrada gradual do som, por botão ou com `Shift` + tecla.
- **Fade out:** redução gradual do volume dos áudios em reprodução.
- **Sons em loop:** repetem até serem interrompidos.
- **Parar tudo:** interrupção imediata de todos os áudios.
- **Layout responsivo:** funciona em notebook, tablet e celular.

## Atalhos de teclado

| Tecla | Ação |
|---|---|
| `1` a `6` (ou a tecla indicada em cada canal) | Toca o som |
| `Shift` + tecla | Toca com fade in |
| `Espaço` | Fade out em todos os sons |
| `Esc` | Para tudo imediatamente |

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- Web Audio API (sons sintetizados da demonstração)

## Estrutura do projeto

```text
mesa-de-som/
├── css/
│   └── style.css
├── js/
│   ├── main.js      # lógica da mesa (canais, fades, teclado)
│   └── sons.js      # lista de sons — é aqui que você adiciona os seus
├── sons/            # seus áudios (não versionada)
├── index.html
└── README.md
```

## Como executar

1. Clone este repositório:

```bash
git clone https://github.com/magofino/mesa-de-som.git
```

2. Entre na pasta do projeto:

```bash
cd Mesa-de-som
```

3. Abra o arquivo `index.html` em seu navegador.

## Como usar com os seus próprios áudios

1. Crie a pasta `sons/` na raiz do projeto e coloque nela os seus arquivos de áudio.
2. Abra o arquivo `js/sons.js` e adicione ou edite os itens da lista, usando `arquivo` no lugar de `tipo`:

```javascript
const SONS = [
  { nome: "Entrada", tecla: "1", arquivo: "sons/entrada.mp3" },
  { nome: "Ambiente", tecla: "2", arquivo: "sons/ambiente.mp3", loop: true },
];
```

| Campo | Descrição |
|---|---|
| `nome` | Texto exibido no botão |
| `tecla` | Letra ou número do atalho (única) |
| `arquivo` | Caminho do áudio dentro da pasta `sons/` |
| `loop` | `true` para repetir até você parar |
| `tipo` | Som sintetizado (`trovao`, `sino`, `porta`, `tensao`, `chuva`, `vento`), usado na demo |

> A pasta `sons/` está no `.gitignore`, pois áudios podem ter direitos autorais. Se você adicionar um áudio de terceiros, não o publique no repositório.

## Ideias para o futuro

- Lista de cues com botão "Próximo", seguindo a ordem do roteiro.
- Salvar e carregar configurações de mesa.
- Adicionar sons pela própria interface, com arrastar e soltar.
- Funcionamento offline (PWA).

## Autor

Desenvolvido por **Rauan Guilherme Faustino Abdon**.
