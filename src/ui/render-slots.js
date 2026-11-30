import { escapeHtml } from '../lib/color-math.js';

function renderSlotMarkup(color, slotIndex) {
  if (!color) {
    return `
      <div class="w-9 h-9 rounded-lg bg-washi-200/60 flex items-center justify-center text-washi-800/50 text-xs font-mono shrink-0">
        ${slotIndex + 1}
      </div>
      <div class="min-w-0">
        <p class="text-xs font-medium text-washi-800/70">${slotIndex === 0 ? 'Primary Color' : 'Secondary Color (Optional)'}</p>
        <p class="text-[11px] text-washi-800/50 truncate">${slotIndex === 0 ? 'Choose any swatch below' : 'Pick a 2nd color to intersect'}</p>
      </div>
    `;
  }
  const name = escapeHtml(color.name);
  const hex = escapeHtml(color.hex);
  const slug = escapeHtml(color.slug);
  return `
    <div class="flex items-center gap-3 min-w-0">
      <div class="w-9 h-9 rounded-lg swatch-shadow shrink-0" style="background-color: ${hex}"></div>
      <div class="min-w-0">
        <p class="text-xs font-semibold text-washi-900 truncate">${name}</p>
        <p class="text-[11px] font-mono text-washi-800/70 uppercase">${hex} • ${color.combinations.length} plates</p>
      </div>
    </div>
    <button
      data-action="toggle-color"
      data-slug="${slug}"
      class="p-1.5 rounded-lg text-washi-800/60 hover:text-washi-900 hover:bg-washi-200/70 transition-colors cursor-pointer shrink-0"
      title="Remove ${name}"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  `;
}

export function renderSlots(state, els) {
  els.clearBtn.classList.toggle('hidden', state.selectedSlugs.length === 0);

  [0, 1].forEach((slotIndex) => {
    const container = slotIndex === 0 ? els.slot0 : els.slot1;
    const slug = state.selectedSlugs[slotIndex];
    const color = slug ? state.library.getColor(slug) : null;

    container.className = color
      ? 'flex items-center justify-between gap-2 p-2.5 rounded-xl border border-washi-300 bg-washi-50 min-h-[58px] shadow-xs transition-all'
      : 'flex items-center gap-3 p-2.5 rounded-xl border border-dashed border-washi-300 bg-washi-50/60 min-h-[58px] transition-all';
    container.innerHTML = renderSlotMarkup(color, slotIndex);
  });
}
