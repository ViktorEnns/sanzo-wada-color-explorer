import { escapeHtml, isLightColor } from '../lib/color-math.js';

function updateResultsHeading(state, els, count) {
  if (state.selectedSlugs.length === 0) {
    els.resultsHeading.textContent = 'All Combinations';
    els.resultsSubheading.textContent = 'Pick 1 or 2 swatches from the index to filter historical harmonies';
  } else if (state.selectedSlugs.length === 1) {
    const c1 = state.library.getColor(state.selectedSlugs[0]);
    els.resultsHeading.textContent = `Pairings with ${c1.name}`;
    els.resultsSubheading.textContent = 'Select a second swatch to find shared plates';
  } else {
    const c1 = state.library.getColor(state.selectedSlugs[0]);
    const c2 = state.library.getColor(state.selectedSlugs[1]);
    els.resultsHeading.textContent = `${c1.name} + ${c2.name}`;
    els.resultsSubheading.textContent = 'Combinations featuring both selected pigments';
  }
  els.comboCount.textContent = `${count} ${count === 1 ? 'plate' : 'plates'}`;
}

function renderBandButton(c) {
  const light = isLightColor(c.rgb);
  const name = escapeHtml(c.name);
  const hex = escapeHtml(c.hex);
  return `
    <button
      data-action="copy"
      data-text="${hex}"
      data-label="${name} (${hex})"
      data-hex="${hex}"
      class="flex-1 h-full relative group/band cursor-pointer focus:outline-none transition-all hover:flex-[1.25]"
      style="background-color: ${hex}"
      title="Click to copy ${name} (${hex})"
    >
      <span class="opacity-0 group-hover/band:opacity-100 transition-opacity absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded backdrop-blur-xs whitespace-nowrap ${
        light ? 'bg-washi-900/85 text-white' : 'bg-white/90 text-washi-900'
      }">
        ${hex}
      </span>
    </button>
  `;
}

function renderColorPill(c, isPicked) {
  const name = escapeHtml(c.name);
  const hex = escapeHtml(c.hex);
  const slug = escapeHtml(c.slug);
  return `
    <button
      data-action="toggle-color"
      data-slug="${slug}"
      class="inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
        isPicked
          ? 'bg-washi-900 text-washi-50 border-washi-900 font-medium'
          : 'bg-washi-50 text-washi-800 border-washi-200/80 hover:border-washi-300'
      }"
      title="Filter by ${name}"
    >
      <span class="w-2 h-2 rounded-full shrink-0 border border-black/15" style="background-color: ${hex}"></span>
      <span class="truncate max-w-[115px]">${name}</span>
    </button>
  `;
}

function renderComboCard(combo, selectedSlugs) {
  return `
    <article class="bg-white rounded-2xl border border-washi-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
      <div class="h-28 flex w-full swatch-shadow">
        ${combo.colors.map(renderBandButton).join('')}
      </div>
      <div class="p-3.5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-xs font-mono font-semibold text-washi-900">
              No. ${combo.id}
            </span>
            <div class="flex items-center gap-1.5">
              ${combo.wcagAAReady ? `
                <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200" title="Max contrast ratio ${combo.maxContrastRatio}:1">
                  AA ${combo.maxContrastRatio}:1
                </span>
              ` : ''}
              <button
                data-action="preview-viz"
                data-combo-id="${combo.id}"
                class="text-xs font-medium px-2 py-0.5 rounded-md bg-washi-100 hover:bg-washi-200 text-washi-900 transition-colors cursor-pointer"
                title="Load into 80/10/5/2.5/2.5% visualizer"
              >
                80/10 Split
              </button>
              <button
                data-action="open-modal"
                data-combo-id="${combo.id}"
                class="text-xs font-medium text-washi-800 hover:text-washi-900 underline underline-offset-2 cursor-pointer"
              >
                Inspect
              </button>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${combo.colors.map((c) => renderColorPill(c, selectedSlugs.includes(c.slug))).join('')}
          </div>
        </div>
      </div>
    </article>
  `;
}

export function renderCombinations(state, els) {
  const matching = state.library.filterCombinations({
    selectedSlugs: state.selectedSlugs,
    sizeFilter: state.sizeFilter,
    wcagOnly: state.wcagOnly,
  });

  updateResultsHeading(state, els, matching.length);

  if (matching.length === 0) {
    els.combinationsGrid.classList.add('hidden');
    els.emptyState.classList.remove('hidden');
    return;
  }

  els.emptyState.classList.add('hidden');
  els.combinationsGrid.classList.remove('hidden');

  if (!matching.some((c) => c.id === state.vizComboId)) {
    state.vizComboId = matching[0].id;
    state.vizShift = 0;
  }

  els.combinationsGrid.innerHTML = matching
    .map((combo) => renderComboCard(combo, state.selectedSlugs))
    .join('');
}
