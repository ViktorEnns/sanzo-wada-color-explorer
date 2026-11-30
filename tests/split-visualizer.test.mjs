import test from 'node:test';
import assert from 'node:assert/strict';
import { getFiveSplitSwatches, SPLIT_RATIOS } from '../src/lib/split-visualizer.js';

const sampleColors = [
  { name: 'Hermosa Pink', hex: '#f9c1ce', rgb: [249, 193, 206] },
  { name: 'Sulpher Yellow', hex: '#f7ef96', rgb: [247, 239, 150] },
  { name: 'Nile Blue', hex: '#8fcfcc', rgb: [143, 207, 204] },
  { name: 'Deep Indigo', hex: '#1c2957', rgb: [28, 41, 87] },
];

test('getFiveSplitSwatches synthesizes 5 slots summing to 100% for Duo, Trio, and Quartet', () => {
  for (const size of [2, 3, 4]) {
    const slots = getFiveSplitSwatches({ colors: sampleColors.slice(0, size) });
    assert.equal(slots.length, 5);
    assert.deepEqual(slots.map((s) => s.ratio), SPLIT_RATIOS);
    const total = slots.reduce((sum, s) => sum + s.ratio, 0);
    assert.equal(total, 100);
  }
});

test('getFiveSplitSwatches chooses dark ink for light quartet and light paper for dark quartet', () => {
  const lightQuartet = getFiveSplitSwatches({
    colors: [
      { name: 'White', hex: '#faf9f6', rgb: [250, 249, 246] },
      ...sampleColors.slice(0, 3),
    ],
  });
  assert.equal(lightQuartet[4].name, 'Sumi Ink');

  const darkQuartet = getFiveSplitSwatches({
    colors: [
      { name: 'Deep Indigo', hex: '#1c2957', rgb: [28, 41, 87] },
      { name: 'Vandyke Brown', hex: '#4a3022', rgb: [74, 48, 34] },
      { name: 'Dusky Green', hex: '#305744', rgb: [48, 87, 68] },
      { name: 'Slate Color', hex: '#4b4f54', rgb: [75, 79, 84] },
    ],
  });
  assert.equal(darkQuartet[4].name, 'Washi Tint');
});

test('getFiveSplitSwatches rotates 80% dominant slot safely across positive and negative shifts', () => {
  const combo = { colors: sampleColors };
  const shift0 = getFiveSplitSwatches(combo, 0);
  const shift1 = getFiveSplitSwatches(combo, 1);
  const shiftNeg = getFiveSplitSwatches(combo, -4);

  assert.equal(shift1[0].name, shift0[1].name);
  assert.equal(shiftNeg[0].name, shift1[0].name);
});
