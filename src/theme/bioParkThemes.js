function extractNumericLevelId(levelId) {
  const match = String(levelId ?? "").match(/(\d+)$/);
  return match ? Number(match[1]) : null;
}

function resolveWorld2MascotId(levelId) {
  const levelNumber = extractNumericLevelId(levelId);
  if (levelNumber === 13 || levelNumber === 14) {
    return "chili";
  }

  if (!(levelNumber >= 1 && levelNumber <= 12)) {
    return "pepper";
  }

  const options = ["yellowpepper", "redpepper", "greenpepper"];
  const storageKey = `biopark-world2-level-${levelNumber}-mascot`;

  if (typeof window !== "undefined" && window.sessionStorage) {
    const existing = window.sessionStorage.getItem(storageKey);
    if (options.includes(existing)) return existing;
    const picked = options[Math.floor(Math.random() * options.length)];
    window.sessionStorage.setItem(storageKey, picked);
    return picked;
  }

  return options[(levelNumber - 1) % options.length];
}

export const bioParkThemes = {
  world1: {
    id: "world1",
    name: "Onion Root Tip",
    mood: "gentle",
    mascotId: "onion",
    palette: {
      bg: "#AD630A",
      bgSoft: "#F3E6D7",
      panel: "#FBF7F0",
      panelAlt: "#E8D6BF",
      primary: "#8A5B36",
      primarySoft: "#B07A4F",
      secondary: "#D7BE95",
      accent: "#C79B53",
      success: "#77A96F",
      warning: "#CF7A58",
      text: "#6A4327",
      textSoft: "#8A5B36",
      border: "#D0B08A",
      shadow: "rgba(106, 67, 39, 0.16)",
    },
  },

  world2: {
    id: "world2",
    name: "Peppers",
    mood: "lively",
    mascotId: "pepper",
    palette: {
      bg: "#db1f0a",
      bgSoft: "#FBE6DC",
      panel: "#FFF7F1",
      panelAlt: "#F2D0C0",
      primary: "#D53F33",
      primarySoft: "#EA6B52",
      secondary: "#E7B63F",
      accent: "#4E9E53",
      success: "#5AA861",
      warning: "#D24F36",
      text: "#572A24",
      textSoft: "#7A4339",
      border: "#D9A489",
      shadow: "rgba(87, 42, 36, 0.18)",
    },
  },

  world3: {
    id: "world3",
    name: "Chromosome Counting",
    mood: "calm",
    mascotId: "pea",
    palette: {
      bg: "#0d4e08",
      bgSoft: "#EDF6EB",
      panel: "#F8FCF6",
      panelAlt: "#CFE1CC",
      primary: "#4F9A54",
      primarySoft: "#72B774",
      secondary: "#AED1A9",
      accent: "#5FAE63",
      success: "#5E9F61",
      warning: "#B88642",
      text: "#022205",
      textSoft: "#4D7252",
      border: "#A9C6A6",
      shadow: "rgba(47, 83, 51, 0.18)",
    },
  },

  world4: {
    id: "world4",
    name: "Egg & Chicken Lab",
    mood: "energetic",
    mascotId: "chickenegg",
    palette: {
      bg: "#F3E5D4",
      bgSoft: "#FFF7EE",
      panel: "#FFF9F2",
      panelAlt: "#F4E2C9",
      primary: "#8C5A32",
      primarySoft: "#B57A45",
      secondary: "#E9CB93",
      accent: "#D98B46",
      success: "#89B27E",
      warning: "#D46A57",
      text: "#6E492D",
      textSoft: "#927258",
      border: "#DCBF97",
      shadow: "rgba(110, 73, 45, 0.15)",
    },
  },

  world5: {
    id: "world5",
    name: "Corn Recombination",
    mood: "curious",
    mascotId: "corn",
    palette: {
      bg: "#f1e649",
      bgSoft: "#FFFBE9",
      panel: "#FFFDF4",
      panelAlt: "#F6EDC8",
      primary: "#C9A12A",
      primarySoft: "#E0BD57",
      secondary: "#E8D98A",
      accent: "#74B26B",
      success: "#78AF70",
      warning: "#D8913E",
      text: "#5F4A1E",
      textSoft: "#7F6A39",
      border: "#DDCF8F",
      shadow: "rgba(95, 74, 30, 0.15)",
    },
  },
};

export function getBioParkTheme(worldId, levelId = null) {
  const baseTheme = bioParkThemes[worldId] ?? bioParkThemes.world1;

  if (baseTheme.id !== "world2") {
    return baseTheme;
  }

  return {
    ...baseTheme,
    mascotId: resolveWorld2MascotId(levelId),
  };
}