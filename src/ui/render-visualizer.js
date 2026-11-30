import { escapeHtml, isLightColor } from '../lib/color-math.js';
import { getFiveSplitSwatches } from '../lib/split-visualizer.js';

function renderBandsStage(slots) {
  return `
    <div class="h-44 sm:h-52 w-full rounded-xl overflow-hidden flex swatch-shadow">
      ${slots.map((s) => {
        const light = isLightColor(s.rgb);
        const name = escapeHtml(s.name);
        const hex = escapeHtml(s.hex);
        return `
          <div
            data-action="copy"
            data-text="${hex}"
            data-label="${name}"
            data-hex="${hex}"
            style="width: ${s.ratio}%; background-color: ${hex};"
            class="h-full relative group cursor-pointer transition-all duration-300 flex flex-col justify-between p-2.5 overflow-hidden"
            title="${s.ratio}% — ${name} (${hex})"
          >
            <span class="text-[11px] font-mono font-semibold ${light ? 'text-washi-900/80' : 'text-white/90'}">
              ${s.ratio >= 5 ? `${s.ratio}%` : ''}
            </span>
            ${s.ratio >= 10 ? `
              <div class="${light ? 'text-washi-900' : 'text-white'}">
                <p class="text-xs font-semibold truncate">${name}</p>
                <p class="text-[11px] font-mono opacity-80 uppercase">${hex}</p>
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderEditorialStage(combo, slots) {
  const [c80, c10, c5, c25a, c25b] = slots;
  const textOn80 = isLightColor(c80.rgb) ? '#1C1A18' : '#FAF8F5';
  const textOn10 = isLightColor(c10.rgb) ? '#1C1A18' : '#FAF8F5';
  const textOn25a = isLightColor(c25a.rgb) ? '#1C1A18' : '#FAF8F5';

  return `
    <div style="background-color: ${escapeHtml(c80.hex)}; color: ${textOn80};" class="rounded-xl p-5 sm:p-7 swatch-shadow transition-colors duration-300">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div class="md:col-span-8 space-y-3">
          <div class="flex items-center gap-2">
            <span style="background-color: ${escapeHtml(c25b.hex)};" class="w-3 h-3 rounded-full inline-block swatch-shadow" title="2.5% Micro Highlight"></span>
            <span class="text-[11px] font-mono uppercase tracking-widest opacity-80">Haishoku Sōkan • Plate ${combo.id}</span>
          </div>
          <h3 class="font-serif text-2xl sm:text-3xl font-semibold leading-tight">Asymmetric Balance in Japanese Color Theory</h3>
          <p class="text-xs sm:text-sm opacity-85 max-w-xl leading-relaxed">
            80% dominant ground (${escapeHtml(c80.name)}) establishes atmospheric calm, anchored by a 5% structural rule and dual 2.5% focal accents.
          </p>
          <div style="background-color: ${escapeHtml(c5.hex)};" class="h-2.5 w-36 rounded-full swatch-shadow" title="5% Structural Frame (${escapeHtml(c5.name)})"></div>
          <div class="pt-1 flex flex-wrap items-center gap-3">
            <button data-action="copy" data-text="${escapeHtml(c25a.hex)}" data-label="${escapeHtml(c25a.name)}" data-hex="${escapeHtml(c25a.hex)}" style="background-color: ${escapeHtml(c25a.hex)}; color: ${textOn25a};" class="px-4 py-2 rounded-lg text-xs font-semibold swatch-shadow cursor-pointer transition-transform hover:scale-105">
              2.5% Primary Action (${escapeHtml(c25a.name)})
            </button>
            <span style="border-color: ${escapeHtml(c25b.hex)};" class="px-3 py-1.5 rounded-lg border-2 text-xs font-mono">2.5% Accent Border</span>
          </div>
        </div>
        <div style="background-color: ${escapeHtml(c10.hex)}; color: ${textOn10}; border-left: 4px solid ${escapeHtml(c5.hex)};" class="md:col-span-4 rounded-xl p-4 swatch-shadow space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-mono uppercase tracking-wider opacity-75">10% Secondary Card</span>
            <span style="background-color: ${escapeHtml(c25b.hex)};" class="w-2.5 h-2.5 rounded-full"></span>
          </div>
          <p class="font-serif text-lg font-semibold">${escapeHtml(c10.name)}</p>
          <p class="text-xs opacity-80 leading-relaxed">Provides layered depth and containment without competing with the 80% primary field.</p>
          <div class="pt-1 text-[11px] font-mono opacity-75 uppercase">${escapeHtml(c10.hex)}</div>
        </div>
      </div>
    </div>
  `;
}

function renderBentoStage(slots) {
  const [c80, c10, c5, c25a, c25b] = slots;
  const light80 = isLightColor(c80.rgb);
  const light10 = isLightColor(c10.rgb);
  const light5 = isLightColor(c5.rgb);

  return `
    <div class="h-52 w-full rounded-xl overflow-hidden grid grid-cols-10 grid-rows-2 swatch-shadow">
      <div data-action="copy" data-text="${escapeHtml(c80.hex)}" data-label="${escapeHtml(c80.name)}" data-hex="${escapeHtml(c80.hex)}" style="background-color: ${escapeHtml(c80.hex)};" class="col-span-8 row-span-2 p-4 flex flex-col justify-between cursor-pointer">
        <span class="text-xs font-mono font-semibold ${light80 ? 'text-washi-900/80' : 'text-white/90'}">80% DOMINANT</span>
        <div class="${light80 ? 'text-washi-900' : 'text-white'}">
          <p class="font-serif text-xl font-semibold">${escapeHtml(c80.name)}</p>
          <p class="text-xs font-mono opacity-80 uppercase">${escapeHtml(c80.hex)}</p>
        </div>
      </div>
      <div data-action="copy" data-text="${escapeHtml(c10.hex)}" data-label="${escapeHtml(c10.name)}" data-hex="${escapeHtml(c10.hex)}" style="background-color: ${escapeHtml(c10.hex)};" class="col-span-2 row-span-1 p-2.5 flex flex-col justify-between cursor-pointer">
        <span class="text-[11px] font-mono font-semibold ${light10 ? 'text-washi-900/80' : 'text-white/90'}">10%</span>
        <span class="text-[11px] font-medium truncate ${light10 ? 'text-washi-900' : 'text-white'}">${escapeHtml(c10.name)}</span>
      </div>
      <div data-action="copy" data-text="${escapeHtml(c5.hex)}" data-label="${escapeHtml(c5.name)}" data-hex="${escapeHtml(c5.hex)}" style="background-color: ${escapeHtml(c5.hex)};" class="col-span-1 row-span-1 p-2 flex flex-col justify-between cursor-pointer" title="5% — ${escapeHtml(c5.name)} (${escapeHtml(c5.hex)})">
        <span class="text-[10px] font-mono font-semibold ${light5 ? 'text-washi-900/80' : 'text-white/90'}">5%</span>
      </div>
      <div class="col-span-1 row-span-1 flex flex-col">
        <div data-action="copy" data-text="${escapeHtml(c25a.hex)}" data-label="${escapeHtml(c25a.name)}" data-hex="${escapeHtml(c25a.hex)}" style="background-color: ${escapeHtml(c25a.hex)};" class="flex-1 p-1.5 flex items-center justify-center cursor-pointer" title="2.5% — ${escapeHtml(c25a.name)} (${escapeHtml(c25a.hex)})">
          <span class="text-[9px] font-mono font-bold ${isLightColor(c25a.rgb) ? 'text-washi-900' : 'text-white'}">2.5%</span>
        </div>
        <div data-action="copy" data-text="${escapeHtml(c25b.hex)}" data-label="${escapeHtml(c25b.name)}" data-hex="${escapeHtml(c25b.hex)}" style="background-color: ${escapeHtml(c25b.hex)};" class="flex-1 p-1.5 flex items-center justify-center cursor-pointer" title="2.5% — ${escapeHtml(c25b.name)} (${escapeHtml(c25b.hex)})">
          <span class="text-[9px] font-mono font-bold ${isLightColor(c25b.rgb) ? 'text-washi-900' : 'text-white'}">2.5%</span>
        </div>
      </div>
    </div>
  `;
}

function renderVizLegend(slots) {
  return slots.map((s) => `
    <button
      data-action="copy"
      data-text="${escapeHtml(s.hex)}"
      data-label="${escapeHtml(s.name)}"
      data-hex="${escapeHtml(s.hex)}"
      class="flex items-center gap-2.5 p-2 rounded-xl border border-washi-200/80 bg-washi-50/60 hover:bg-washi-100 text-left transition-colors cursor-pointer"
      title="Click to copy ${escapeHtml(s.hex)}"
    >
      <span class="w-7 h-7 rounded-lg swatch-shadow shrink-0" style="background-color: ${escapeHtml(s.hex)}"></span>
      <div class="min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="text-xs font-mono font-bold text-washi-900">${s.ratio}%</span>
          <span class="text-[10px] text-washi-800/60 truncate">${escapeHtml(s.origin)}</span>
        </div>
        <p class="text-xs font-medium text-washi-900 truncate">${escapeHtml(s.name)}</p>
      </div>
    </button>
  `).join('');
}

export function renderSplitVisualizer(state, els) {
  if (!state.library || state.library.combinations.length === 0) return;
  const combo = state.library.combinations.find((c) => c.id === state.vizComboId) || state.library.combinations[0];
  state.vizComboId = combo.id;

  const slots = getFiveSplitSwatches(combo, state.vizShift);
  els.vizComboLabel.textContent = `Combination No. ${combo.id} (${combo.type})`;

  els.vizModeBtns.forEach((btn) => {
    const isActive = btn.dataset.vizMode === state.vizMode;
    btn.classList.toggle('bg-white', isActive);
    btn.classList.toggle('text-washi-900', isActive);
    btn.classList.toggle('shadow-sm', isActive);
    btn.classList.toggle('text-washi-800/70', !isActive);
  });

  if (state.vizMode === 'bands') els.vizStage.innerHTML = renderBandsStage(slots);
  else if (state.vizMode === 'editorial') els.vizStage.innerHTML = renderEditorialStage(combo, slots);
  else els.vizStage.innerHTML = renderBentoStage(slots);

  els.vizLegend.innerHTML = renderVizLegend(slots);
}
