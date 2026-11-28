export const FAVORITE_LABEL_COUNT = 6;
export const FAVORITE_LABEL_LENGTH = 20;

export type FavoriteLabels = { names: string[]; assignments: Record<number, number> };
export type FavoriteLabelFilter = "all" | "untagged" | number;

export function favoriteLabelsKey(sourceId: string | null, accountKey: string): string {
  return `hghubx_favorite_labels_v1:${JSON.stringify([sourceId, accountKey])}`;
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
  return { names, assignments };
}
