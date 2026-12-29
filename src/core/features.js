/** Cada recurso, seu atalho e o que ele muda. Painel, atalhos e a aba de ajuda saem desta lista. */
export const TOGGLES = {
  fontSizeIncreased: ['Ampliar texto', 'T'],
  boldText: ['Negrito', 'B'],
  underlineLinks: ['Sublinhar links', 'U'],
  readableFont: ['Fonte legível', 'L'],
  readingGuide: ['Guia de leitura', 'G'],
  focusLine: ['Linha de foco', 'F'],
  invertColors: ['Inverter cores', 'I'],
  darkMode: ['Modo escuro', 'D'],
  hideImages: ['Ocultar imagens', 'H'],
  hideBgImages: ['Ocultar fundos', null],
  pauseAnimations: ['Parar animações', 'P'],
  highlightFocus: ['Realçar foco', 'J'],
  reduceTransparency: ['Reduzir transparência', null],
  bigCursor: ['Cursor grande', 'M'],
  highlightLinks: ['Links destacados', 'K'],
};
export const CHOICES = {
  colorBlindness: { normal: 'Normal', protanopia: 'Protanopia', deuteranopia: 'Deuteranopia', tritanopia: 'Tritanopia', monochromatic: 'Monocromático' },
  contrast: { normal: 'Normal', high: 'Alto' },
  textSpacing: { normal: 'Normal', medium: 'Médio', wide: 'Largo' },
  voiceGender: { female: 'Feminina', male: 'Masculina' },
};

const next = (key) => (settings) => {
  const values = Object.keys(CHOICES[key]);
  return { [key]: values[(values.indexOf(settings[key]) + 1) % values.length] };
};
const flip = (key) => (settings) => ({
  [key]: !settings[key],
  ...(key === 'darkMode' && { invertColors: false }),
  ...(key === 'invertColors' && { darkMode: false }),
});
export const toggle = (settings, key) => flip(key)(settings);

/** [tecla, descrição, mudança]. Mudança em texto é uma ação do painel, não uma preferência. */
export const SHORTCUTS = [
  ['A', 'Abrir ou fechar o painel', 'panel'],
  ['V', 'Ler em voz alta', 'voice'],
  ['E', 'Espaçamento do texto', next('textSpacing')],
  ['C', 'Alto contraste', next('contrast')],
  ...Object.entries(TOGGLES).flatMap(([key, [label, letter]]) => (letter ? [[letter, label, flip(key)]] : [])),
  ...Object.entries(CHOICES.colorBlindness).map(([value, label], i) => [String(i + 1), `Daltonismo: ${label.toLowerCase()}`, () => ({ colorBlindness: value })]),
  ['R', 'Redefinir tudo', 'reset'],
];
