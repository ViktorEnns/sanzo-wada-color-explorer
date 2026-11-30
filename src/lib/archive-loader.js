import { FALLBACK_COLORS_JSON } from '../data/fallback-colors.js';

export const ARCHIVE_URL = 'https://sanzo-wada.dmbk.io/assets/colors.json';

export async function loadColorArchive({ fetchImpl = fetch, timeoutMs = 5000 } = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(ARCHIVE_URL, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Invalid archive payload');
    }
    return { data, source: 'live' };
  } catch {
    return { data: FALLBACK_COLORS_JSON, source: 'fallback' };
  } finally {
    clearTimeout(timeoutId);
  }
}
