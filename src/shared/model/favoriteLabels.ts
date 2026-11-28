export const FAVORITE_LABEL_COUNT = 6;
export const FAVORITE_LABEL_LENGTH = 20;
const FAVORITE_LABELS_KEY_PREFIX = "hghubx_favorite_labels_v1:";

export type FavoriteLabels = { names: string[]; assignments: Record<number, number>; episodes: Record<number, number> };
export type FavoriteLabelFilter = "all" | "untagged" | number;

export function favoriteLabelsKey(sourceId: string | null, accountKey: string): string {
  return `${FAVORITE_LABELS_KEY_PREFIX}${JSON.stringify([sourceId, accountKey])}`;
}

export function readFavoriteLabels(key: string): FavoriteLabels {
  let stored: Partial<FavoriteLabels> | null = null;
  try { stored = JSON.parse(localStorage.getItem(key) ?? "null"); } catch { /* 读取失败时保留原值 */ }
  const names = Array.from({ length: FAVORITE_LABEL_COUNT }, (_, index) => {
    const value = stored?.names?.[index];
    return typeof value === "string" ? value.trim().slice(0, FAVORITE_LABEL_LENGTH) : "";
  });
  const assignments: FavoriteLabels["assignments"] = {};
  for (const [key, slot] of Object.entries(stored?.assignments ?? {})) {
    const id = Number(key);
    if (Number.isSafeInteger(id) && id > 0 && Number.isInteger(slot) && slot >= 0 && slot < FAVORITE_LABEL_COUNT) {
      assignments[id] = slot;
    }
  }
  const episodes: FavoriteLabels["episodes"] = {};
  for (const [key, episode] of Object.entries(stored?.episodes ?? {})) {
    const id = Number(key);
    if (Number.isSafeInteger(id) && id > 0 && Number.isInteger(episode) && episode >= 1 && episode <= 999) {
      episodes[id] = episode;
    }
  }
  return { names, assignments, episodes };
}

/** Same-account trusted-line rebase follows the account bucket without losing older local labels. */
export function rebaseFavoriteLabels(fromAccountKey: string, toAccountKey: string): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(FAVORITE_LABELS_KEY_PREFIX)) continue;
      let scope: unknown;
      try { scope = JSON.parse(key.slice(FAVORITE_LABELS_KEY_PREFIX.length)); } catch { continue; }
      if (!Array.isArray(scope) || scope[1] !== fromAccountKey || (scope[0] !== null && typeof scope[0] !== "string")) continue;
      const targetKey = favoriteLabelsKey(scope[0], toAccountKey);
      const saved = localStorage.getItem(key);
      if (saved === null || localStorage.getItem(targetKey) !== null) continue;
      localStorage.setItem(targetKey, saved);
      if (localStorage.getItem(targetKey) === saved) localStorage.removeItem(key);
    }
  } catch { /* 写入失败时保留原线路的数据 */ }
}
