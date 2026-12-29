/*
 * Como cada deficiência enxerga as cores, em RGB linear.
 * Machado, Oliveira e Fernandes, "A Physiologically-based Model for Simulation of Color Vision Deficiency", 2009.
 */
export const SEEN = {
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
/** Para onde vai o que a pessoa não enxerga: vermelho e verde viram diferença de azul; azul vira diferença de vermelho e verde. */
const SHIFT = {
  protanopia: [[0, 0, 0], [0.7, 1, 0], [0.7, 0, 1]],
  deuteranopia: [[1, 0.7, 0], [0, 0, 0], [0, 0.7, 1]],
  tritanopia: [[1, 0, 0.7], [0, 1, 0.7], [0, 0, 0]],
};
const RGB = [0, 1, 2];

/** Cor corrigida = cor + deslocamento de (cor − cor enxergada). Cinzas não mudam. */
export function correction(kind) {
  const lost = RGB.map((i) => RGB.map((j) => (i === j ? 1 : 0) - SEEN[kind][i][j]));
  return RGB.map((i) => RGB.map((j) => (i === j ? 1 : 0) + RGB.reduce((sum, k) => sum + SHIFT[kind][i][k] * lost[k][j], 0)));
}

/** No formato do feColorMatrix. */
export const matrixValues = (kind) => correction(kind).map((row) => `${row.map((value) => value.toFixed(4)).join(' ')} 0 0`).join(' ') + ' 0 0 0 1 0';
