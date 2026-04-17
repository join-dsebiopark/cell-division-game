const WORLD5_NBASE_KEY = "world5_selected_nBase";

export function saveWorld5SelectedNBase(nBase) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(WORLD5_NBASE_KEY, String(nBase));
}

export function loadWorld5SelectedNBase(fallback = 2) {
  if (typeof window === "undefined") return fallback;

  const raw = window.sessionStorage.getItem(WORLD5_NBASE_KEY);
  const parsed = Number(raw);

  if ([1, 2, 3, 4].includes(parsed)) {
    return parsed;
  }

  return fallback;
}