/** Preferências e seus limites. Os nomes são os mesmos da versão 1, para não perder o que já estava salvo. */
export const DEFAULTS = Object.freeze({
  colorBlindness: 'normal',
  contrast: 'normal',
  fontSizeIncreased: false,
  textSpacing: 'normal',
  boldText: false,
  underlineLinks: false,
  readableFont: false,
  readingGuide: false,
  rulerHeight: 50,
  focusLine: false,
  focusLineColor: '#aed5f2',
  invertColors: false,
  darkMode: false,
  hideImages: false,
  hideBgImages: false,
  pauseAnimations: false,
  highlightFocus: false,
  reduceTransparency: false,
  brightness: 100,
  saturation: 100,
  bigCursor: false,
  highlightLinks: false,
  voiceRate: 1,
  voiceGender: 'female',
  widgetIconColor: '#003667',
  widgetPanelColor: '#e6edf3',
  widgetPositionPreset: 'right-center',
  widgetPositionX: null,
  widgetPositionY: null,
});

export const POSITIONS = ['top-left', 'top-center', 'top-right', 'left-center', 'right-center', 'bottom-left', 'bottom-center', 'bottom-right'];

const CHOICES = {
  colorBlindness: ['normal', 'protanopia', 'deuteranopia', 'tritanopia', 'monochromatic'],
  contrast: ['normal', 'high'],
  textSpacing: ['normal', 'medium', 'wide'],
  voiceGender: ['female', 'male'],
  widgetPositionPreset: [...POSITIONS, 'custom'],
};
const RANGES = { rulerHeight: [10, 200], brightness: [50, 150], saturation: [0, 200], voiceRate: [0.5, 2] };

/** Junta o que estava salvo aos padrões e descarta o que não faz sentido. */
export function normalize(saved) {
  const settings = { ...DEFAULTS };
  if (!saved || typeof saved !== 'object') return settings;
  const source = { ...saved };
  // Na versão 1 o espaçamento era só ligado ou desligado.
  if (typeof source.textSpacing === 'boolean') source.textSpacing = source.textSpacing ? 'wide' : 'normal';

  for (const key of Object.keys(DEFAULTS)) {
    const value = source[key];
    if (CHOICES[key]) {
      if (CHOICES[key].includes(value)) settings[key] = value;
    } else if (RANGES[key]) {
      const [min, max] = RANGES[key];
      if (Number.isFinite(value)) settings[key] = Math.min(max, Math.max(min, value));
    } else if (key.endsWith('Color')) {
      if (/^#[0-9a-f]{6}$/i.test(value)) settings[key] = value.toLowerCase();
    } else if (DEFAULTS[key] === null) {
      if (Number.isFinite(value)) settings[key] = value;
    } else if (typeof value === 'boolean') {
      settings[key] = value;
    }
  }
  if (settings.darkMode) settings.invertColors = false;
  if (settings.widgetPositionPreset === 'custom' && (settings.widgetPositionX === null || settings.widgetPositionY === null)) settings.widgetPositionPreset = DEFAULTS.widgetPositionPreset;
  return settings;
}
