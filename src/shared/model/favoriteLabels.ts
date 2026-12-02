export const FAVORITE_LABEL_COUNT = 6;
export const FAVORITE_LABEL_LENGTH = 20;
const LEGACY_PREFIX = "hghubx_favorite_labels_v1:";

export type FavoriteLabels = { names: string[]; assignments: Record<number, number>; episodes: Record<number, number>; alternatives?: Record<number, number[]> };
export type FavoriteLabelFilter = "all" | "untagged" | number;

export function favoriteLabelsKey(sourceId: string | null, userId: number | null): string {
  return `hghubx_favorite_labels_v2:${JSON.stringify([sourceId, userId ?? "guest"])}`;
}

function decode(raw: string | null): FavoriteLabels {
  const stored: Partial<FavoriteLabels> | null = JSON.parse(raw ?? "null");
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
  return { names, assignments, episodes, alternatives: stored?.alternatives };
}

export function loadFavoriteLabels(sourceId: string | null, userId: number | null, accountKey: string): FavoriteLabels {
  const key = favoriteLabelsKey(sourceId, userId);
  let merged = decode(null);
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) return decode(saved);
    const preferred = LEGACY_PREFIX + JSON.stringify([sourceId, accountKey]);
    const keys = Object.keys(localStorage).filter(k => k.startsWith(LEGACY_PREFIX)).sort();
    for (const oldKey of [preferred, ...keys.filter(k => k !== preferred)]) {
      const raw = localStorage.getItem(oldKey);
      if (raw === null) continue;
      let old: FavoriteLabels;
      try {
        const scope = JSON.parse(oldKey.slice(LEGACY_PREFIX.length));
        if (!Array.isArray(scope) || scope[0] !== sourceId) continue;
        if (userId === null) {
          if (scope[1] !== "guest") continue;
        } else {
          const account = JSON.parse(scope[1]);
          if (!Array.isArray(account) || account[1] !== userId) continue;
        }
        old = decode(raw);
      } catch { continue; }
      merged.names = merged.names.map((name, i) => name || old.names[i]);
      merged.assignments = { ...old.assignments, ...merged.assignments };
      for (const [idText, episode] of Object.entries(old.episodes)) {
        const id = Number(idText);
        const current = merged.episodes[id];
        if (current === undefined) merged.episodes[id] = episode;
        else if (current !== episode) {
          const alternatives = merged.alternatives ??= {};
          const options = alternatives[id] ??= [];
          if (!options.includes(episode)) options.push(episode);
        }
      }
    }
    if (merged.names.some(Boolean) || Object.keys(merged.assignments).length || Object.keys(merged.episodes).length) {
      localStorage.setItem(key, JSON.stringify(merged));
    }
  } catch { /* Keep all legacy keys available when storage cannot be read or written. */ }
  return merged;
}
