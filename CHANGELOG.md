# Mudanças

## 2.1.0 (2026-12-29)

- Os filtros de daltonismo agora ajudam a separar as cores. Antes, só imitavam como a pessoa enxerga.
- O painel funciona com janelas modais abertas e quando o site congela o resto da página.
- Modo escuro e inverter cores mantêm as fotos usadas como fundo com a cor certa.
- Ocultar fundos e parar animações alcançam o que o site desenha com `::before` e `::after`.

## 2.0.1 (2026-12-28)

- O painel entra no fim do `<body>`: fora dele, o React 18 refazia a página ao hidratar o documento inteiro.

## 2.0.0 (2026-12-28)

- A página não é mais envolvida nem reorganizada: menus fixos e frameworks deixam de quebrar.
- Painel e botão funcionam pelo teclado e com leitor de tela.
- Fonte e ícone vão dentro do arquivo: nenhum pedido ao Google Fonts ou ao GitHub.
- A fonte do site só muda com a nova opção "Fonte legível".
- Ampliar texto funciona em sites com tamanhos em pixels.
- Espaçamento em dois níveis.
- Modo escuro deixa sites já escuros como estão, e imagens dentro de `picture` não saem mais invertidas.
- Reduzir transparência não revela mais menus escondidos; parar animações não esconde mais o que entra animado.
- Leitura em voz alta não para no meio de textos longos e usa a voz do idioma da página.
- AltGr não dispara mais atalhos.
- Preferências salvas na versão 1 são mantidas.
