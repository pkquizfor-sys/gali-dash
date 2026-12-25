import type { GameMode, StoredStats } from './types';

const STORAGE_KEY = 'gali_dash_stats_v1';

export const DEFAULT_STATS: StoredStats = {
  bestByMode: {
    rush: 0,
    safe: 0,
    endless: 0,
  },
  bestCombo: 0,
  muted: false,
  lastMode: 'rush',
};

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadStats(): StoredStats {
  const storage = getSafeStorage();
  if (!storage) return { ...DEFAULT_STATS, bestByMode: { ...DEFAULT_STATS.bestByMode } };
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS, bestByMode: { ...DEFAULT_STATS.bestByMode } };
    const parsed = JSON.parse(raw) as Partial<StoredStats>;
    const lastMode: GameMode =
      parsed.lastMode === 'rush' || parsed.lastMode === 'safe' || parsed.lastMode === 'endless'
        ? parsed.lastMode
        : 'rush';
    return {
      bestByMode: {
        rush: Math.max(0, Number(parsed.bestByMode?.rush ?? 0) || 0),
        safe: Math.max(0, Number(parsed.bestByMode?.safe ?? 0) || 0),
        endless: Math.max(0, Number(parsed.bestByMode?.endless ?? 0) || 0),
      },
      bestCombo: Math.max(0, Number(parsed.bestCombo ?? 0) || 0),
      muted: Boolean(parsed.muted),
      lastMode,
    };
  } catch {
    return { ...DEFAULT_STATS, bestByMode: { ...DEFAULT_STATS.bestByMode } };
  }
}

export function saveStats(stats: StoredStats): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore quota or privacy-mode storage errors
  }
}
