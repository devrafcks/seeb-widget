# SeeB Widget

O **SeeB Widget** é um Web Component desenvolvido como parte do TCC, criado para levar acessibilidade real e imediata a qualquer site. Ele reúne ferramentas de apoio à leitura e ajustes visuais, permitindo que pessoas com diferentes necessidades personalizem a experiência de navegação de forma simples e intuitiva.

O widget funciona de forma automática: basta incluir o script e todos os recursos são adicionados à interface sem necessidade de configurações extras.

## Como usar

Adicione o script abaixo na página:

```html
<script src="https://seeb-widget.pages.dev/widget.js" defer></script>
```

Ou, para desenvolvimento local, após rodar o build:

```html
<script src="dist/widget.js" defer></script>
```

## Recursos

### Visão e Cores
- **Filtros de daltonismo**: Protanopia, Deuteranopia, Tritanopia e Monocromático
- **Alto contraste**
- **Inverter cores**
- **Modo escuro**

### Leitura e Tipografia
- **Ampliar texto** (125%)
- **Espaçamento** entre letras e palavras
- **Negrito** em todo o conteúdo
- **Sublinhar links**
- **Régua de leitura** que acompanha o cursor (altura ajustável)
- **Linha de foco** com cor personalizável

### Visibilidade
- **Controle de brilho** (50% – 150%)
- **Controle de saturação** (0% – 200%)
- **Ocultar imagens**
- **Ocultar imagens de fundo** (remove background-image CSS, mantém `<img>`)
- **Parar animações**
- **Realçar foco** — outline visível em elementos focados via teclado (`Alt + J`)
- **Reduzir transparência** — torna elementos semi-transparentes completamente opacos

### Interação
- **Leitor de voz** com seleção de voz feminina/masculina e controle de velocidade (`Alt + V`)
- **Cursor grande**
- **Links destacados**

### Personalização
- **Cor do ícone e cabeçalho** do painel
- **Cor do fundo** do painel
- **Posição do widget** (arraste ou escolha entre 8 posições predefinidas)

### Atalhos de Teclado
Todos os recursos possuem atalhos via `Alt + tecla`. A lista completa está disponível na aba **Atalhos** dentro do widget.

### Preferências salvas
Todas as configurações são salvas no `localStorage` e restauradas automaticamente na próxima visita.

## Estrutura do projeto

```
seeb/
├── widget.js             # Código-fonte principal (CSS e lógica embutidos, auto-suficiente)
├── dist/
│   └── widget.js         # Versão minificada para produção
├── index.html            # Página de teste
└── package.json
```

## Build

```bash
npm install
npm run build
```

O output gerado em `dist/widget.js` é a versão minificada. Para uso em desenvolvimento, `widget.js` já funciona diretamente sem build.

## Sobre o projeto

O SeeB Widget integra o ecossistema do Projeto SeeB, criado no TCC com foco em acessibilidade digital.

A iniciativa inclui também a extensão de navegador SeeB:
- [SeeB Extension](https://github.com/devrafcks/seeb-extension)

## Compatibilidade

Funciona em navegadores modernos que suportam Web Components e Shadow DOM.
