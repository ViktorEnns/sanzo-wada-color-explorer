import { escapeHtml, isLightColor } from '../lib/color-math.js';

function renderSwatchCard(color, isSelected, isCompatible) {
  const light = isLightColor(color.rgb);
  const name = escapeHtml(color.name);
  const hex = escapeHtml(color.hex);
  const slug = escapeHtml(color.slug);

  const stateClasses = isSelected
    ? 'border-washi-900 bg-washi-100 ring-2 ring-washi-900/20'
    : isCompatible
      ? 'border-washi-200/80 hover:border-washi-300 bg-white'
      : 'border-washi-200/40 bg-washi-50/40 opacity-45 hover:opacity-80';

  return `
    <button
      data-action="toggle-color"
      data-slug="${slug}"
      class="group text-left rounded-xl p-1.5 border transition-all cursor-pointer flex flex-col ${stateClasses}"
      title="${name} (${hex})"
    >
      <div
        class="w-full h-11 rounded-lg swatch-shadow mb-1.5 flex items-end justify-between p-1.5 transition-transform group-hover:scale-[1.02]"
        style="background-color: ${hex}"
      >
        ${isSelected ? `
          <span class="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
            light ? 'bg-washi-900 text-white' : 'bg-white text-washi-900'
          }">
            ✓
          </span>
        ` : '<span></span>'}
        <span class="text-[9px] font-mono opacity-0 group-hover:opacity-100 transition-opacity ${
          light ? 'text-washi-900' : 'text-white'
        }">
          ${color.combinations.length}
        </span>
      </div>
      <span class="text-[11px] font-medium text-washi-900 leading-tight line-clamp-1">
        ${name}
      </span>
      <span class="text-[10px] font-mono text-washi-800/60 uppercase">
        ${hex}
      </span>
    </button>
  `;
}

export function renderSwatches(state, els) {
  const q = state.searchQuery.trim().toLowerCase();
  const book = state.bookFilter;
  const singleSelectedSlug = state.selectedSlugs.length === 1 ? state.selectedSlugs[0] : null;
  const compatibleSet = singleSelectedSlug ? state.library.getCompatibleSlugs(singleSelectedSlug) : null;

  if (singleSelectedSlug) {
    const primaryColor = state.library.getColor(singleSelectedSlug);
    els.cooccurrenceHint.classList.remove('hidden');
    els.hintColorName.textContent = primaryColor.name;
  } else {
    els.cooccurrenceHint.classList.add('hidden');
  }

  const filtered = state.library.colors.filter((c) => {
    if (book !== 'all' && c.swatchBook !== Number(book)) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.hex.includes(q)) return false;
    if (compatibleSet && state.compatibleOnly && !compatibleSet.has(c.slug)) return false;
    return true;
  });

  els.swatchCount.textContent = `${filtered.length} colors`;
  els.swatchGrid.innerHTML = filtered
    .map((color) => renderSwatchCard(color, state.selectedSlugs.includes(color.slug), !compatibleSet || compatibleSet.has(color.slug)))
    .join('');
}
