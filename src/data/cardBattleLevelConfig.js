const cardBattleLevelConfig = {
  7: {
    level: 7,
    worldOverride: 2,
    divisionMode: "mitotic",
    cardTypes: ["image", "name"],
    hintMode: "button",
    allowedNValues: [2, 3, 4],
    useAllAllowedNValues: true,
    imageCopies: 1,
    nameCopies: 2,
    descriptionCopies: 0,
    targetScore: 15,
  },

  8: {
    level: 8,
    worldOverride: 2,
    divisionMode: "meiotic",
    cardTypes: ["image", "name"],
    hintMode: "button",
    allowedNValues: [2, 3],
    useAllAllowedNValues: true,
    imageCopies: 1,
    nameCopies: 1,
    descriptionCopies: 0,
    targetScore: 15,
  },

  9: {
    level: 9,
    worldOverride: 2,
    divisionMode: "mixed",
    cardTypes: ["image", "name"],
    hintMode: "button",
    allowedNValues: [2, 3, 4],
    useAllAllowedNValues: false,
    imageCopies: 2,
    nameCopies: 1,
    descriptionCopies: 0,
    targetScore: 15,
  },

  10: {
    level: 10,
    worldOverride: 2,
    divisionMode: "mixed",
    cardTypes: ["image", "description"],
    hintMode: "button",
    allowedNValues: [2, 3, 4],
    useAllAllowedNValues: false,
    imageCopies: 2,
    nameCopies: 0,
    descriptionCopies: 1,
    targetScore: 15,
  },

  11: {
    level: 11,
    worldOverride: 2,
    divisionMode: "mixed",
    cardTypes: ["image", "name"],
    hintMode: "selection-linked",
    allowedNValues: [2, 3, 4],
    useAllAllowedNValues: false,
    imageCopies: 2,
    nameCopies: 1,
    descriptionCopies: 0,
    targetScore: 15,
  },

  12: {
    level: 12,
    worldOverride: 2,
    divisionMode: "mixed",
    cardTypes: ["image", "description"],
    hintMode: "selection-linked",
    allowedNValues: [2, 3, 4],
    useAllAllowedNValues: false,
    imageCopies: 2,
    nameCopies: 0,
    descriptionCopies: 1,
    targetScore: 15,
  },

  13: {
    level: 13,
    worldOverride: 2,
    divisionMode: "mixed",
    cardTypes: ["image", "name"],
    hintMode: "none",
    allowedNValues: [2, 3, 4],
    useAllAllowedNValues: false,
    imageCopies: 2,
    nameCopies: 1,
    descriptionCopies: 0,
    targetScore: 15,
  },

  14: {
    level: 14,
    worldOverride: 2,
    divisionMode: "mixed",
    cardTypes: ["image", "description"],
    hintMode: "none",
    allowedNValues: [2, 3, 4],
    useAllAllowedNValues: false,
    imageCopies: 2,
    nameCopies: 0,
    descriptionCopies: 1,
    targetScore: 15,
  },
};

export function getCardBattleLevelConfig(level) {
  return cardBattleLevelConfig[level] || null;
}

export default cardBattleLevelConfig;