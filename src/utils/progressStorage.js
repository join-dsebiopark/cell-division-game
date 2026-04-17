const STORAGE_KEY = "dse-biopark-progress-v1";

const EMPTY_PROGRESS = {
  completedLevels: {},
  perfectLevels: {},
  lastPlayedLevel: null,
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadProgressState() {
  if (!canUseStorage()) {
    return { ...EMPTY_PROGRESS };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...EMPTY_PROGRESS };
    }

    const parsed = JSON.parse(raw);
    return {
      completedLevels:
        parsed && typeof parsed.completedLevels === "object" && parsed.completedLevels
          ? parsed.completedLevels
          : {},
      perfectLevels:
        parsed && typeof parsed.perfectLevels === "object" && parsed.perfectLevels
          ? parsed.perfectLevels
          : {},
      lastPlayedLevel:
        parsed && typeof parsed.lastPlayedLevel === "string" ? parsed.lastPlayedLevel : null,
    };
  } catch (error) {
    console.warn("Failed to load Bio Park progress from localStorage.", error);
    return { ...EMPTY_PROGRESS };
  }
}

export function saveProgressState(progressState) {
  if (!canUseStorage()) return;

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        completedLevels: progressState?.completedLevels ?? {},
        perfectLevels: progressState?.perfectLevels ?? {},
        lastPlayedLevel: progressState?.lastPlayedLevel ?? null,
      })
    );
  } catch (error) {
    console.warn("Failed to save Bio Park progress to localStorage.", error);
  }
}

export function buildLevelProgressKey(worldId, levelId) {
  return `${worldId}:${levelId}`;
}

export function markLevelCompleted(progressState, { worldId, levelId, perfect = false }) {
  const key = buildLevelProgressKey(worldId, levelId);
  const wasCompleted = Boolean(progressState?.completedLevels?.[key]);
  const wasPerfect = Boolean(progressState?.perfectLevels?.[key]);
  const nextPerfect = perfect || wasPerfect;
  const sameLastPlayed = progressState?.lastPlayedLevel === key;

  if (wasCompleted && wasPerfect === nextPerfect && sameLastPlayed) {
    return progressState;
  }

  return {
    completedLevels: {
      ...(progressState?.completedLevels ?? {}),
      [key]: true,
    },
    perfectLevels: {
      ...(progressState?.perfectLevels ?? {}),
      [key]: nextPerfect,
    },
    lastPlayedLevel: key,
  };
}

export function markLevelOpened(progressState, { worldId, levelId }) {
  const key = buildLevelProgressKey(worldId, levelId);

  if (progressState?.lastPlayedLevel === key) {
    return progressState;
  }

  return {
    completedLevels: {
      ...(progressState?.completedLevels ?? {}),
    },
    perfectLevels: {
      ...(progressState?.perfectLevels ?? {}),
    },
    lastPlayedLevel: key,
  };
}

export function resetProgressState() {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function isLevelCompleted(progressState, worldId, levelId) {
  const key = buildLevelProgressKey(worldId, levelId);
  return Boolean(progressState?.completedLevels?.[key]);
}

export function isLevelPerfect(progressState, worldId, levelId) {
  const key = buildLevelProgressKey(worldId, levelId);
  return Boolean(progressState?.perfectLevels?.[key]);
}
