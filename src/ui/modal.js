import { escapeHtml } from '../lib/color-math.js';

export function openComboModal(state, els, comboId) {
  const combo = state.library.comboById.get(comboId);
  if (!combo) return;
  state.activeModalCombo = combo;

  els.modalBadge.textContent = `Combination No. ${combo.id} • ${combo.type} (${combo.size} colors)`;
  els.modalTitle.textContent = combo.colors.map((c) => c.name).join(' · ');

  els.modalSwatches.innerHTML = combo.colors
    .map((c) => `<div class="flex-1 h-full" style="background-color: ${escapeHtml(c.hex)}"></div>`)
    .join('');

  els.modalColorList.innerHTML = combo.colors.map((c) => {
    const name = escapeHtml(c.name);
    const hex = escapeHtml(c.hex);
    return `
      <div class="flex items-center justify-between p-2 rounded-xl bg-washi-50 border border-washi-200/70">
        <div class="flex items-center gap-2.5">
          <span class="w-7 h-7 rounded-lg swatch-shadow shrink-0" style="background-color: ${hex}"></span>
          <div>
            <p class="text-xs font-semibold text-washi-900">${name}</p>
            <p class="text-[11px] text-washi-800/60">CMYK ${c.cmyk.join(', ')}</p>
          </div>
        </div>
        <button
          data-action="copy"
          data-text="${hex}"
          data-label="${name}"
          data-hex="${hex}"
          class="text-xs font-mono px-2.5 py-1 rounded-lg bg-white border border-washi-200 hover:border-washi-900 text-washi-900 transition-colors cursor-pointer uppercase"
        >
          ${hex}
        </button>
      </div>
    `;
  }).join('');

  els.modalCssCode.textContent = [
    ':root {',
    ...combo.colors.map((c, i) => `  --wada-${combo.id}-${i + 1}-${c.slug}: ${c.hex}; /* ${c.name} */`),
    '}',
  ].join('\n');

  els.modal.classList.remove('hidden');
  els.modal.classList.add('flex');
}

export function closeComboModal(state, els) {
  els.modal.classList.add('hidden');
  els.modal.classList.remove('flex');
  state.activeModalCombo = null;
}
