import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULTS, normalize } from '../src/core/settings.js';
import { pickVoice, sentences } from '../src/core/voice.js';
import { SEEN, correction } from '../src/core/color-vision.js';
import { SHORTCUTS } from '../src/core/features.js';

test('preferências estranhas voltam ao padrão e números respeitam os limites', () => {
  assert.deepEqual(normalize(null), DEFAULTS);
  assert.deepEqual(normalize({ contrast: 'x', brightness: 'a', widgetIconColor: 'url(x)', darkMode: 1 }), DEFAULTS);
  const s = normalize({ brightness: 999, voiceRate: 0, widgetIconColor: '#ABCDEF', boldText: true });
  assert.deepEqual([s.brightness, s.voiceRate, s.widgetIconColor, s.boldText], [150, 0.5, '#abcdef', true]);
});

test('o que a versão 1 salvou continua valendo', () => {
  const s = normalize({ fontSize: 125, fontSizeIncreased: true, textSpacing: true, colorBlindness: 'protanopia', focusLineColor: '#AED5F2', widgetPositionPreset: 'custom', widgetPositionX: 40, widgetPositionY: 60 });
  assert.deepEqual([s.fontSizeIncreased, s.textSpacing, s.colorBlindness, s.widgetPositionX], [true, 'wide', 'protanopia', 40]);
  assert.equal(normalize({ widgetPositionPreset: 'custom' }).widgetPositionPreset, 'right-center');
});

test('o texto falado é quebrado em pedaços curtos, sem perder nada', () => {
  const long = 'palavra '.repeat(200).trim();
  const parts = sentences(`Oi. Tudo bem?\n\n${long}`);
  assert.deepEqual(parts.slice(0, 2), ['Oi.', 'Tudo bem?']);
  assert.ok(parts.every((part) => part.length <= 220));
  assert.equal(parts.slice(2).join(' '), long);
  assert.deepEqual(sentences('  \n '), []);
});

test('a voz segue o idioma da página e não confunde female com male', () => {
  const voices = [['Google US English Female', 'en-US'], ['Google US English Male', 'en-US'], ['Microsoft Daniel', 'pt-BR'], ['Microsoft Maria', 'pt-BR']].map(([name, lang]) => ({ name, lang }));
  assert.equal(pickVoice(voices, 'pt-BR', 'female').name, 'Microsoft Maria');
  assert.equal(pickVoice(voices, 'pt-BR', 'male').name, 'Microsoft Daniel');
  assert.equal(pickVoice(voices, 'en', 'male').name, 'Google US English Male');
  assert.equal(pickVoice([], 'pt-BR', 'male'), null);
});

test('nenhum atalho se repete', () => {
  const keys = SHORTCUTS.map(([key]) => key);
  assert.equal(new Set(keys).size, keys.length);
});

test('a correção de daltonismo separa cores que a pessoa confundia e não mexe nos cinzas', () => {
  const times = (m, v) => m.map((row) => row.reduce((sum, x, i) => sum + x * v[i], 0));
  const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  const RED_GREEN = [[0.45, 0.2, 0.2], [0.2, 0.32, 0.2]];
  const BLUE_GREEN = [[0.2, 0.3, 0.5], [0.2, 0.4, 0.27]];
  for (const [kind, [a, b]] of [['protanopia', RED_GREEN], ['deuteranopia', RED_GREEN], ['tritanopia', BLUE_GREEN]]) {
    const fix = correction(kind);
    const before = distance(times(SEEN[kind], a), times(SEEN[kind], b));
    const after = distance(times(SEEN[kind], times(fix, a)), times(SEEN[kind], times(fix, b)));
    assert.ok(after > before * 1.5, `${kind}: ${before.toFixed(3)} -> ${after.toFixed(3)}`);
    times(fix, [0.5, 0.5, 0.5]).forEach((x) => assert.ok(Math.abs(x - 0.5) < 0.001));
  }
});
