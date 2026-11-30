import test from 'node:test';
import assert from 'node:assert/strict';
import { FALLBACK_COLORS_JSON } from '../src/data/fallback-colors.js';
import { ARCHIVE_URL, loadColorArchive } from '../src/lib/archive-loader.js';
import { SanzoWadaLibrary } from '../src/lib/sanzo-library.js';

test('SanzoWadaLibrary indexes fallback colors and combinations', () => {
  const lib = new SanzoWadaLibrary(FALLBACK_COLORS_JSON);
  assert.equal(lib.colors.length, FALLBACK_COLORS_JSON.length);
  assert.ok(lib.combinations.length > 0);

  const hermosa = lib.getColor('hermosa-pink');
  assert.equal(hermosa.name, 'Hermosa Pink');
  assert.equal(hermosa.swatchBook, 1);
  assert.equal(lib.getColor('non-existent'), undefined);
});

test('getCompatibleSlugs returns co-occurring pigments', () => {
  const lib = new SanzoWadaLibrary(FALLBACK_COLORS_JSON);
  const compatible = lib.getCompatibleSlugs('hermosa-pink');
  assert.ok(compatible.has('hermosa-pink'));
  assert.ok(compatible.has('sulpher-yellow'));
  assert.equal(lib.getCompatibleSlugs('missing').size, 0);
});

test('filterCombinations supports 1-color, 2-color intersection, sizeFilter, and wcagOnly', () => {
  const lib = new SanzoWadaLibrary(FALLBACK_COLORS_JSON);

  const twoColor = lib.filterCombinations({
    selectedSlugs: ['hermosa-pink', 'sulpher-yellow'],
    sizeFilter: 'all',
    wcagOnly: false,
  });
  assert.ok(twoColor.length >= 1);
  for (const combo of twoColor) {
    const slugs = combo.colors.map((c) => c.slug);
    assert.ok(slugs.includes('hermosa-pink') && slugs.includes('sulpher-yellow'));
  }

  const duos = lib.filterCombinations({ selectedSlugs: [], sizeFilter: '2', wcagOnly: false });
  assert.ok(duos.every((c) => c.size === 2));

  const wcag = lib.filterCombinations({ selectedSlugs: [], sizeFilter: 'all', wcagOnly: true });
  assert.ok(wcag.every((c) => c.maxContrastRatio >= 4.5 && c.wcagAAReady));
});

test('loadColorArchive returns live data when fetch succeeds and falls back on error', async () => {
  const sample = [{ name: 'Test', swatch: 0, cmyk: [0, 0, 0, 0], rgb: [255, 255, 255], hex: '#ffffff', combinations: [1] }];
  const liveRes = await loadColorArchive({
    fetchImpl: async (url) => {
      assert.equal(url, ARCHIVE_URL);
      return { ok: true, json: async () => sample };
    },
  });
  assert.equal(liveRes.source, 'live');
  assert.deepEqual(liveRes.data, sample);

  const fallbackRes = await loadColorArchive({
    fetchImpl: async () => {
      throw new Error('Network offline');
    },
  });
  assert.equal(fallbackRes.source, 'fallback');
  assert.equal(fallbackRes.data, FALLBACK_COLORS_JSON);
});
