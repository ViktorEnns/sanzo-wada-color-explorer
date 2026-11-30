import { loadColorArchive } from './lib/archive-loader.js';
import { SanzoWadaLibrary } from './lib/sanzo-library.js';
import { copyText, createToastController } from './ui/clipboard.js';
import { closeComboModal, openComboModal } from './ui/modal.js';
import { renderCombinations } from './ui/render-combinations.js';
import { renderSlots } from './ui/render-slots.js';
import { renderSwatches } from './ui/render-swatches.js';
import { renderSplitVisualizer } from './ui/render-visualizer.js';

function getElements() {
  return {
    statusDot: document.getElementById('status-dot'),
    statusText: document.getElementById('status-text'),
    randomBtn: document.getElementById('random-combo-btn'),
    clearBtn: document.getElementById('clear-selection-btn'),
    slot0: document.getElementById('slot-0'),
    slot1: document.getElementById('slot-1'),
    sizeBtns: document.querySelectorAll('.size-filter-btn'),
    wcagToggle: document.getElementById('wcag-toggle'),
    swatchSearch: document.getElementById('swatch-search'),
    bookFilter: document.getElementById('book-filter'),
    swatchCount: document.getElementById('swatch-count'),
    swatchGrid: document.getElementById('swatch-grid'),
    cooccurrenceHint: document.getElementById('cooccurrence-hint'),
    hintColorName: document.getElementById('hint-color-name'),
    compatibleOnlyToggle: document.getElementById('compatible-only-toggle'),
    resultsHeading: document.getElementById('results-heading'),
    resultsSubheading: document.getElementById('results-subheading'),
    comboCount: document.getElementById('combo-count'),
    combinationsGrid: document.getElementById('combinations-grid'),
    emptyState: document.getElementById('empty-state'),
    emptyResetBtn: document.getElementById('empty-reset-btn'),
    toast: document.getElementById('toast'),
    toastSwatch: document.getElementById('toast-swatch'),
    toastMessage: document.getElementById('toast-message'),
    modal: document.getElementById('detail-modal'),
    closeModalBtn: document.getElementById('close-modal-btn'),
    modalBadge: document.getElementById('modal-badge'),
    modalTitle: document.getElementById('modal-title'),
    modalSwatches: document.getElementById('modal-swatches'),
    modalColorList: document.getElementById('modal-color-list'),
    modalCssCode: document.getElementById('modal-css-code'),
    copyCssBtn: document.getElementById('copy-css-btn'),
    vizComboLabel: document.getElementById('viz-combo-label'),
    vizModeBtns: document.querySelectorAll('.viz-mode-btn'),
    vizRotateBtn: document.getElementById('viz-rotate-btn'),
    vizStage: document.getElementById('viz-stage'),
    vizLegend: document.getElementById('viz-legend'),
  };
}

const state = {
  library: null,
  selectedSlugs: [],
  sizeFilter: 'all',
  wcagOnly: false,
  searchQuery: '',
  bookFilter: 'all',
  compatibleOnly: true,
  activeModalCombo: null,
  vizComboId: null,
  vizMode: 'bands',
  vizShift: 0,
};

const els = getElements();
const showToast = createToastController(els);

function renderAll() {
  renderSlots(state, els);
  renderSwatches(state, els);
  renderCombinations(state, els);
  renderSplitVisualizer(state, els);
}

function toggleColorSelection(slug) {
  const idx = state.selectedSlugs.indexOf(slug);
  if (idx !== -1) state.selectedSlugs.splice(idx, 1);
  else if (state.selectedSlugs.length < 2) state.selectedSlugs.push(slug);
  else state.selectedSlugs[1] = slug;
  renderAll();
}

function setSizeButtonsActive(targetSize) {
  els.sizeBtns.forEach((b) => {
    const isActive = b.dataset.size === targetSize;
    b.classList.toggle('bg-white', isActive);
    b.classList.toggle('text-washi-900', isActive);
    b.classList.toggle('shadow-sm', isActive);
    b.classList.toggle('text-washi-800/70', !isActive);
  });
}

function resetAllFilters() {
  state.selectedSlugs = [];
  state.sizeFilter = 'all';
  state.wcagOnly = false;
  state.searchQuery = '';
  state.bookFilter = 'all';
  els.swatchSearch.value = '';
  els.bookFilter.value = 'all';
  els.wcagToggle.checked = false;
  setSizeButtonsActive('all');
  renderAll();
}

async function handleAction(target) {
  const action = target.dataset.action;
  if (action === 'toggle-color') {
    toggleColorSelection(target.dataset.slug);
  } else if (action === 'copy') {
    const ok = await copyText(target.dataset.text);
    showToast(ok ? `Copied ${target.dataset.label || target.dataset.text}` : 'Unable to copy text', target.dataset.hex || target.dataset.text);
  } else if (action === 'preview-viz') {
    state.vizComboId = Number(target.dataset.comboId);
    state.vizShift = 0;
    renderSplitVisualizer(state, els);
    document.getElementById('split-visualizer-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else if (action === 'open-modal') {
    openComboModal(state, els, Number(target.dataset.comboId));
  }
}

function bindEvents() {
  document.addEventListener('click', (e) => {
    const actionTarget = e.target.closest('[data-action]');
    if (actionTarget) handleAction(actionTarget);
  });
  els.swatchSearch.addEventListener('input', (e) => { state.searchQuery = e.target.value; renderSwatches(state, els); });
  els.bookFilter.addEventListener('change', (e) => { state.bookFilter = e.target.value; renderSwatches(state, els); });
  els.compatibleOnlyToggle.addEventListener('change', (e) => { state.compatibleOnly = e.target.checked; renderSwatches(state, els); });
  els.sizeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sizeFilter = btn.dataset.size;
      setSizeButtonsActive(state.sizeFilter);
      renderCombinations(state, els);
      renderSplitVisualizer(state, els);
    });
  });
  els.wcagToggle.addEventListener('change', (e) => { state.wcagOnly = e.target.checked; renderCombinations(state, els); renderSplitVisualizer(state, els); });
  els.clearBtn.addEventListener('click', () => { state.selectedSlugs = []; renderAll(); });
  els.emptyResetBtn.addEventListener('click', resetAllFilters);
  els.randomBtn.addEventListener('click', () => {
    if (!state.library || state.library.combinations.length === 0) return;
    const combos = state.library.combinations;
    const randomCombo = combos[Math.floor(Math.random() * combos.length)];
    state.selectedSlugs = randomCombo.colors.slice(0, 2).map((c) => c.slug);
    state.vizComboId = randomCombo.id;
    state.vizShift = 0;
    renderAll();
    showToast(`Exploring Combination #${randomCombo.id}`);
  });
  els.vizModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => { state.vizMode = btn.dataset.vizMode; renderSplitVisualizer(state, els); });
  });
  els.vizRotateBtn.addEventListener('click', () => { state.vizShift = (state.vizShift + 1) % 5; renderSplitVisualizer(state, els); });
  els.closeModalBtn.addEventListener('click', () => closeComboModal(state, els));
  els.modal.addEventListener('click', (e) => { if (e.target === els.modal) closeComboModal(state, els); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.activeModalCombo) closeComboModal(state, els); });
  els.copyCssBtn.addEventListener('click', async () => {
    const ok = await copyText(els.modalCssCode.textContent);
    showToast(ok ? 'Copied CSS Custom Properties' : 'Unable to copy text');
  });
}

async function initApp() {
  bindEvents();
  const { data, source } = await loadColorArchive();
  state.library = new SanzoWadaLibrary(data);
  if (source === 'live') {
    els.statusDot.className = 'w-2 h-2 rounded-full bg-emerald-500';
    els.statusText.textContent = `${state.library.colors.length} colors • ${state.library.combinations.length} plates`;
  } else {
    els.statusDot.className = 'w-2 h-2 rounded-full bg-amber-500';
    els.statusText.textContent = `Offline Archive (${state.library.colors.length} colors)`;
  }
  renderAll();
}

window.addEventListener('DOMContentLoaded', initApp);
