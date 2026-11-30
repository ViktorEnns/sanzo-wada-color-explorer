import { blendRgb, relativeLuminance } from './color-math.js';

export const SPLIT_RATIOS = [80, 10, 5, 2.5, 2.5];

export const SPLIT_ROLES = [
  '80% Dominant Field',
  '10% Secondary Surface',
  '5% Structural Frame',
  '2.5% Primary Accent',
  '2.5% Micro Highlight',
];

const PAPER_TONE = { name: 'Washi Tint', hex: '#FAF8F5', rgb: [250, 248, 245], origin: 'Derived Neutral' };
const INK_TONE = { name: 'Sumi Ink', hex: '#1C1A18', rgb: [28, 26, 24], origin: 'Derived Neutral' };

export function getFiveSplitSwatches(combo, vizShift = 0) {
  const five = combo.colors.map((c) => ({
    name: c.name,
    hex: c.hex,
    rgb: c.rgb,
    origin: 'Original Plate',
  }));

  if (five.length === 2) {
    const mid = blendRgb(five[0].rgb, five[1].rgb, 0.5);
    const wash = blendRgb(five[0].rgb, PAPER_TONE.rgb, 0.65);
    five.push({ name: `${five[0].name} Tint`, hex: wash.hex, rgb: wash.rgb, origin: 'Derived Tint' });
    five.push({ name: 'Harmonic Midtone', hex: mid.hex, rgb: mid.rgb, origin: 'Derived Blend' });
    five.push(INK_TONE);
  } else if (five.length === 3) {
    const lightAccent = blendRgb(five[0].rgb, PAPER_TONE.rgb, 0.72);
    five.push({ name: `${five[0].name} Wash`, hex: lightAccent.hex, rgb: lightAccent.rgb, origin: 'Derived Wash' });
    five.push(INK_TONE);
  } else if (five.length === 4) {
    const hasVeryLight = five.some((c) => relativeLuminance(c.rgb) > 0.75);
    five.push(hasVeryLight ? INK_TONE : PAPER_TONE);
  }

  const normalizedShift = ((vizShift % 5) + 5) % 5;
  const shifted = five.slice(0, 5).map((_, idx) => five[(idx + normalizedShift) % 5]);

  return shifted.map((swatch, i) => ({
    ...swatch,
    ratio: SPLIT_RATIOS[i],
    role: SPLIT_ROLES[i],
  }));
}
