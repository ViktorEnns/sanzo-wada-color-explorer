import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blendRgb,
  contrastRatio,
  escapeHtml,
  isLightColor,
  relativeLuminance,
  slugify,
} from '../src/lib/color-math.js';

test('slugify normalizes pigment names to kebab-case', () => {
  assert.equal(slugify('Hermosa Pink'), 'hermosa-pink');
  assert.equal(slugify('  Deep Indigo! '), 'deep-indigo');
  assert.equal(slugify(''), '');
});

test('relativeLuminance and contrastRatio compute WCAG values accurately', () => {
  assert.equal(relativeLuminance([0, 0, 0]), 0);
  assert.equal(relativeLuminance([255, 255, 255]), 1);
  assert.equal(contrastRatio([0, 0, 0], [255, 255, 255]), 21);
  assert.equal(contrastRatio([120, 120, 120], [120, 120, 120]), 1);
});

test('isLightColor distinguishes light and dark pigments', () => {
  assert.equal(isLightColor([250, 249, 246]), true);
  assert.equal(isLightColor([29, 29, 31]), false);
});

test('blendRgb interpolates RGB channels and formats lowercase hex', () => {
  const mid = blendRgb([0, 0, 0], [255, 255, 255], 0.5);
  assert.deepEqual(mid.rgb, [128, 128, 128]);
  assert.equal(mid.hex, '#808080');
});

test('escapeHtml escapes special HTML characters', () => {
  assert.equal(escapeHtml('<script>"a&b\'</script>'), '&lt;script&gt;&quot;a&amp;b&#39;&lt;/script&gt;');
});
