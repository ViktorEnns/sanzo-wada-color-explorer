import { SWATCH_BOOK_LABELS } from '../data/fallback-colors.js';
import { contrastRatio, slugify } from './color-math.js';

function normalizeColor(raw, index) {
  const slug = slugify(raw.name);
  return {
    id: index + 1,
    slug,
    name: raw.name,
    swatchBook: raw.swatch + 1,
    swatchBookLabel: SWATCH_BOOK_LABELS[raw.swatch] || `Book ${raw.swatch + 1}`,
    cmyk: raw.cmyk,
    rgb: raw.rgb,
    hex: raw.hex.toLowerCase(),
    combinations: [...raw.combinations].sort((a, b) => a - b),
  };
}

function buildCombination(id, paletteColors) {
  const size = paletteColors.length;
  const type = size === 2 ? 'duo' : size === 3 ? 'trio' : size === 4 ? 'quartet' : `${size}-color`;
  let maxContrastRatio = 1;
  for (let i = 0; i < paletteColors.length; i++) {
    for (let j = i + 1; j < paletteColors.length; j++) {
      const ratio = contrastRatio(paletteColors[i].rgb, paletteColors[j].rgb);
      if (ratio > maxContrastRatio) maxContrastRatio = ratio;
    }
  }
  return {
    id,
    type,
    size,
    colors: paletteColors,
    maxContrastRatio,
    wcagAAReady: maxContrastRatio >= 4.5,
  };
}

export class SanzoWadaLibrary {
  constructor(rawColorsJson) {
    this.colorBySlug = new Map();
    this.comboById = new Map();

    this.colors = rawColorsJson.map((raw, index) => {
      const color = normalizeColor(raw, index);
      this.colorBySlug.set(color.slug, color);
      return color;
    });

    const grouped = new Map();
    for (const color of this.colors) {
      for (const comboId of color.combinations) {
        if (!grouped.has(comboId)) grouped.set(comboId, []);
        grouped.get(comboId).push(color);
      }
    }

    this.combinations = Array.from(grouped.entries())
      .sort(([idA], [idB]) => idA - idB)
      .map(([id, paletteColors]) => {
        const combo = buildCombination(id, paletteColors);
        this.comboById.set(id, combo);
        return combo;
      });
  }

  getColor(slug) {
    return this.colorBySlug.get(slug);
  }

  getCompatibleSlugs(selectedSlug) {
    const baseColor = this.getColor(selectedSlug);
    if (!baseColor) return new Set();
    const compatible = new Set();
    for (const comboId of baseColor.combinations) {
      const combo = this.comboById.get(comboId);
      if (combo) {
        for (const c of combo.colors) {
          compatible.add(c.slug);
        }
      }
    }
    return compatible;
  }

  filterCombinations({ selectedSlugs, sizeFilter, wcagOnly }) {
    return this.combinations.filter((combo) => {
      if (sizeFilter !== 'all' && combo.size !== Number(sizeFilter)) return false;
      if (wcagOnly && !combo.wcagAAReady) return false;
      if (selectedSlugs.length > 0) {
        const comboSlugs = new Set(combo.colors.map((c) => c.slug));
        for (const slug of selectedSlugs) {
          if (!comboSlugs.has(slug)) return false;
        }
      }
      return true;
    });
  }
}
