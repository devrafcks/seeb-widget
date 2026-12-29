# SeeB Widget

O **SeeB Widget** é um Web Component desenvolvido como parte do TCC, criado para levar acessibilidade real e imediata a qualquer site. Ele reúne ferramentas de apoio à leitura e ajustes visuais, permitindo que pessoas com diferentes necessidades personalizem a experiência de navegação de forma simples e intuitiva.

O widget funciona de forma automática: basta incluir o script e todos os recursos são adicionados à interface sem necessidade de configurações extras.

## Como usar

Adicione o script abaixo na página:

```html
<script src="https://seeb-widget.pages.dev/widget.js" defer></script>
```

## Recursos

### Visão e Cores
- **Filtros de daltonismo**: Protanopia, Deuteranopia, Tritanopia e Monocromático
- **Alto contraste**
- **Inverter cores**
- **Modo escuro**

### Leitura e Tipografia
- **Ampliar texto** (125%), também em sites que usam tamanhos fixos em pixels
- **Espaçamento** entre letras, palavras e linhas, em dois níveis
- **Negrito** em todo o conteúdo
- **Sublinhar links**
- **Fonte legível** (Atkinson Hyperlegible)
- **Régua de leitura** que acompanha o cursor e o foco do teclado (altura ajustável)
- **Linha de foco** com cor personalizável
- **Leitura em voz alta** com escolha de voz e velocidade

### Visibilidade
- **Controle de brilho** (50% a 150%) e de **saturação** (0% a 200%)
- **Ocultar imagens** e **ocultar imagens de fundo**
- **Parar animações**
- **Realçar foco** do teclado
- **Reduzir transparência**

### Interação
- **Cursor grande** e **links destacados**

### Personalização
- **Cor** do ícone, do cabeçalho e do painel
- **Posição do botão**: arraste ou escolha entre 8 lugares

### Teclado
Todo o painel funciona só com o teclado: `Tab` chega ao botão, `Enter` abre, `Esc` fecha. Quase todos os recursos têm atalho `Alt + tecla`; a lista está na aba **Atalhos**.

### Preferências salvas
As configurações ficam no `localStorage` do site e voltam na próxima visita.

## O que ele faz com a sua página

- **Nenhum elemento é movido ou envolvido.** O widget entra no fim do `<body>`, num Shadow DOM, e fica na camada superior do navegador. Menus fixos, React, Next.js, Vue e Angular continuam como estavam.
- **Nada muda até alguém ligar um recurso.** Nem a fonte do site.
- **Nenhum pedido externo além do próprio arquivo.** Fonte e ícone vão dentro dele. Nada é coletado.
- **Funciona com CSP.** Libere `https://seeb-widget.pages.dev` em `script-src`. Se a política também limita imagens, inclua `data:` em `img-src`: só o cursor grande precisa disso.

O que ele não alcança: conteúdo dentro de `iframe` ou de Shadow DOM de outros componentes só recebe os filtros de cor.

## Desenvolvimento

Node 22 ou mais novo.

```bash
npm install
npm run dev        # http://localhost:4180
npm test           # testes de unidade
npm run build      # gera dist/widget.js
npx playwright install chromium && npm run test:e2e
```

O núcleo em `src/core` é o mesmo da [extensão](https://github.com/devrafcks/seeb-extension). Um conserto feito aqui chega nela atualizando a dependência.

## Publicação

Cada push na `main` passa pelos testes e vai para a Cloudflare Pages. O repositório precisa de dois segredos, em *Settings → Secrets and variables → Actions*:

| Segredo | Valor |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Token com a permissão *Account → Cloudflare Pages → Edit* |
| `CLOUDFLARE_ACCOUNT_ID` | ID da conta onde está o projeto `seeb-widget` (em *Workers & Pages*, à direita) |

Para publicar à mão, com `npx wrangler login` na mesma conta: `npm run deploy`.

## Sobre o projeto

O SeeB Widget integra o ecossistema do Projeto SeeB, criado no TCC com foco em acessibilidade digital.

A iniciativa inclui também a extensão de navegador SeeB:
- [SeeB Extension](https://github.com/devrafcks/seeb-extension)

## Compatibilidade

Chrome, Edge, Opera e Brave 114 ou mais novos, Firefox 125 e Safari 17. Em versões um pouco mais antigas o painel abre, mas também recebe os filtros de cor.

## Licença

[MIT](LICENSE). A fonte Atkinson Hyperlegible usa a SIL Open Font License ([assets/OFL.txt](assets/OFL.txt)).
