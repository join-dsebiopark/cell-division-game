import cardBattleLevelConfig, { getCardBattleLevelConfig } from "../../data/cardBattleLevelConfig";
import { evidence, getEvidence } from "./evidence";
import { getConceptsForEvidence } from "./validators";
import { findAllBattleValidSets } from "./cardBattleRules";

function shuffleArray(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickRandom(array) {
  if (!array.length) return null;
  return array[Math.floor(Math.random() * array.length)];
}

function inferWorldFromLevelNumber(levelNumber) {
  if (!Number.isFinite(levelNumber)) return 4;
  if (levelNumber <= 8) return 1;
  if (levelNumber <= 16) return 2;
  if (levelNumber <= 24) return 3;
  return 4;
}

function resolveLevelNumber(level) {
  const numeric = Number(level);
  if (Number.isFinite(numeric)) return numeric;

  const match = String(level).match(/(\d+)/);
  return match ? Number(match[1]) : NaN;
}

function normalizeBattleConceptId(conceptId) {
  if (conceptId === "cytokinesis1" || conceptId === "cytokinesis2") {
    return "cytokinesis";
  }
  return conceptId;
}

function normalizeBattleConceptList(conceptList) {
  return [...new Set((conceptList || []).map(normalizeBattleConceptId))];
}

function resolveLevelConfig(level) {
  return getCardBattleLevelConfig(level) || cardBattleLevelConfig[level] || {};
}

export function getWorldForCardBattle(level) {
  const config = resolveLevelConfig(level);
  if (config?.worldOverride != null) {
    return config.worldOverride;
  }
  return inferWorldFromLevelNumber(resolveLevelNumber(level));
}

function getAllowedConceptIdsForDivisionMode(world, divisionMode) {
  const conceptIds = Object.keys(evidence)
    .filter((evidenceId) => {
      const item = getEvidence(evidenceId);
      if (!item || item.evidenceType !== "name") return false;

      const concepts = getConceptsForEvidence(evidenceId, {
        world,
        ambiguityPolicy: "enabled",
        normalizeConceptsForBattle: true,
      });

      return concepts.length > 0;
    })
    .map((evidenceId) => getEvidence(evidenceId)?.conceptId)
    .filter(Boolean);

  const unique = [...new Set(conceptIds)];

  if (divisionMode === "mitotic") {
    return unique.filter(
      (conceptId) =>
        !conceptId.includes("1") &&
        !conceptId.includes("2") &&
        conceptId !== "interkinesis"
    );
  }

  if (divisionMode === "meiotic") {
    return unique.filter(
      (conceptId) =>
        conceptId === "interphase" ||
        conceptId === "interkinesis" ||
        conceptId.includes("1") ||
        conceptId.includes("2") ||
        conceptId === "cytokinesis" ||
        conceptId === "cytokinesis1" ||
        conceptId === "cytokinesis2"
    );
  }

  return unique.filter(
    (conceptId) =>
      conceptId === "interphase" ||
      conceptId === "interkinesis" ||
      conceptId === "cytokinesis" ||
      conceptId === "cytokinesis1" ||
      conceptId === "cytokinesis2" ||
      !conceptId.startsWith("unused_")
  );
}

function getAllowedConceptSet(world, divisionMode) {
  return new Set(getAllowedConceptIdsForDivisionMode(world, divisionMode));
}

function evidenceMatchesCellTypeDescription(item, imageVariant) {
  if (item.evidenceType !== "description") return true;
  if (item.evidenceId.includes("_animal_")) return imageVariant === "animal";
  if (item.evidenceId.includes("_plant_")) return imageVariant === "plant";

  if (item.evidenceId === "desc_cytokinesis_animal_membrane_pinches") {
    return imageVariant === "animal";
  }
  if (item.evidenceId === "desc_cytokinesis_plant_cell_plate") {
    return imageVariant === "plant";
  }

  return true;
}

function evidenceMatchesDivisionMode(evidenceId, world, allowedConceptSet) {
  const concepts = getConceptsForEvidence(evidenceId, {
    world,
    ambiguityPolicy: "enabled",
    normalizeConceptsForBattle: true,
  });

  if (!concepts.length) return false;

  return normalizeBattleConceptList(concepts).some((conceptId) =>
    allowedConceptSet.has(conceptId)
  );
}

function getImageEvidenceIdsForVariantAndNs({
  imageVariant,
  allowedNValues = [],
  useAllAllowedNValues = false,
  world,
  allowedConceptSet,
}) {
  const pickedN = useAllAllowedNValues ? null : pickRandom(allowedNValues);

  return Object.keys(evidence).filter((evidenceId) => {
    const item = getEvidence(evidenceId);
    if (item?.evidenceType !== "image") return false;
    if (item?.cellType !== imageVariant) return false;
    if (!evidenceMatchesDivisionMode(evidenceId, world, allowedConceptSet)) return false;

    if (item?.nValue == null) return true;

    if (useAllAllowedNValues) {
      return allowedNValues.includes(item.nValue);
    }

    return item.nValue === pickedN;
  });
}

function getNameEvidenceIdsForWorldAndMode(world, divisionMode) {
  const allowedConceptSet = getAllowedConceptSet(world, divisionMode);

  return Object.keys(evidence).filter((evidenceId) => {
    const item = getEvidence(evidenceId);
    if (item?.evidenceType !== "name") return false;
    return evidenceMatchesDivisionMode(evidenceId, world, allowedConceptSet);
  });
}

function getDescriptionEvidenceIdsForWorldAndMode(world, divisionMode, imageVariant) {
  const allowedConceptSet = getAllowedConceptSet(world, divisionMode);

  return Object.keys(evidence).filter((evidenceId) => {
    const item = getEvidence(evidenceId);
    if (item?.evidenceType !== "description") return false;
    if (!evidenceMatchesCellTypeDescription(item, imageVariant)) return false;

    const concepts = getConceptsForEvidence(evidenceId, {
      world,
      ambiguityPolicy: "enabled",
      normalizeConceptsForBattle: true,
    });

    const normalized = normalizeBattleConceptList(concepts);
    if (normalized.includes("interkinesis")) return false;

    return evidenceMatchesDivisionMode(evidenceId, world, allowedConceptSet);
  });
}

function buildDisplayIdentityKey(item, imageVariant) {
  if (item.evidenceType === "image") {
    return ["image", imageVariant ?? item.cellType ?? "", item.imageKey ?? ""].join("|");
  }

  if (item.evidenceType === "name") {
    const normalizedConcept =
      item.conceptId === "interkinesis"
        ? "interphase"
        : normalizeBattleConceptId(item.conceptId ?? "");

    return ["name", normalizedConcept].join("|");
  }

  if (item.evidenceType === "description") {
    return ["description", item.textZh ?? item.textEn ?? item.evidenceId ?? ""].join("|");
  }

  return `${item.evidenceType}|${item.evidenceId ?? ""}`;
}

function buildCardFromEvidence({ evidenceId, runningId, imageVariant, world }) {
  const item = getEvidence(evidenceId);
  if (!item) return null;

  const interpretations = getConceptsForEvidence(evidenceId, {
    world,
    ambiguityPolicy: "enabled",
    normalizeConceptsForBattle: true,
  });

  if (!interpretations.length) return null;

  const normalizedConceptId = normalizeBattleConceptId(item.conceptId);

  let labelEn = item.labelEn ?? null;
  let labelZh = item.labelZh ?? null;

  if (item.evidenceType === "name" && normalizedConceptId === "cytokinesis") {
    labelEn = "Cytokinesis";
    labelZh = "細胞質分裂";
  }

  if (item.evidenceType === "name" && item.conceptId === "interkinesis") {
    labelEn = "Interphase";
    labelZh = "間期";
  }

  return {
    cardId: `card_${String(runningId).padStart(4, "0")}`,
    cardType: item.evidenceType,
    evidenceId,
    interpretations,
    imageVariant: item.evidenceType === "image" ? imageVariant : null,
    scoreValue: 1,
    labelEn,
    labelZh,
    textEn: item.textEn ?? null,
    textZh: item.textZh ?? null,
    imageKey: item.imageKey ?? null,
    conceptId: item.conceptId ?? null,
    cellType: item.cellType ?? null,
    nValue: item.nValue ?? null,
    phaseCode: item.phaseCode ?? null,
    sameCardKey: buildDisplayIdentityKey(item, imageVariant),
  };
}

export function buildCardBattleDeck({ level, imageVariant }) {
  const config = resolveLevelConfig(level);
  const world = getWorldForCardBattle(level);
  const divisionMode = config.divisionMode ?? "mixed";
  const cardTypes = config.cardTypes ?? ["image", "name"];
  const allowedNValues = config.allowedNValues ?? [2, 3, 4];
  const useAllAllowedNValues = config.useAllAllowedNValues ?? false;
  const imageCopies = config.imageCopies ?? 2;
  const nameCopies = config.nameCopies ?? 1;
  const descriptionCopies = config.descriptionCopies ?? 1;

  const allowedConceptSet = getAllowedConceptSet(world, divisionMode);

  const imageEvidenceIds = cardTypes.includes("image")
    ? getImageEvidenceIdsForVariantAndNs({
        imageVariant,
        allowedNValues,
        useAllAllowedNValues,
        world,
        allowedConceptSet,
      })
    : [];

  const nameEvidenceIds = cardTypes.includes("name")
    ? getNameEvidenceIdsForWorldAndMode(world, divisionMode)
    : [];

  const descriptionEvidenceIds = cardTypes.includes("description")
    ? getDescriptionEvidenceIdsForWorldAndMode(world, divisionMode, imageVariant)
    : [];

  const deckEvidenceIds = [
    ...imageEvidenceIds.flatMap((id) => Array.from({ length: imageCopies }, () => id)),
    ...nameEvidenceIds.flatMap((id) => Array.from({ length: nameCopies }, () => id)),
    ...descriptionEvidenceIds.flatMap((id) =>
      Array.from({ length: descriptionCopies }, () => id)
    ),
  ];

  let runningId = 1;
  return shuffleArray(deckEvidenceIds)
    .map((evidenceId) =>
      buildCardFromEvidence({
        evidenceId,
        runningId: runningId++,
        imageVariant,
        world,
      })
    )
    .filter(Boolean);
}

export function drawAssistedBattleCards({
  deck,
  tableCards,
  revealCount = 1,
  minStageSet = 2,
  minSequenceSet = 3,
  assistWindow = 6,
  world = 2,
}) {
  if (!Array.isArray(deck) || !deck.length || revealCount <= 0) {
    return {
      drawn: [],
      remainingDeck: deck,
      assisted: false,
    };
  }

  const currentValid = findAllBattleValidSets({
    tableCards,
    minStageSet,
    minSequenceSet,
    world,
  });

  if (currentValid.allSets.length > 0) {
    const drawn = deck.slice(0, Math.min(revealCount, deck.length));
    return {
      drawn,
      remainingDeck: deck.slice(drawn.length),
      assisted: false,
    };
  }

  const windowSize = Math.min(assistWindow, deck.length);
  let chosenIndex = -1;

  for (let i = 0; i < windowSize; i += 1) {
    const candidateTable = [...tableCards, deck[i]];
    const candidateValid = findAllBattleValidSets({
      tableCards: candidateTable,
      minStageSet,
      minSequenceSet,
      world,
    });

    if (candidateValid.allSets.length > 0) {
      chosenIndex = i;
      break;
    }
  }

  if (chosenIndex === -1) {
    const drawn = deck.slice(0, Math.min(revealCount, deck.length));
    return { drawn, remainingDeck: deck.slice(drawn.length), assisted: false };
  }

  const reorderedDeck = [
    deck[chosenIndex],
    ...deck.slice(0, chosenIndex),
    ...deck.slice(chosenIndex + 1),
  ];
  const drawn = reorderedDeck.slice(0, Math.min(revealCount, reorderedDeck.length));

  return {
    drawn,
    remainingDeck: reorderedDeck.slice(drawn.length),
    assisted: true,
  };
}
