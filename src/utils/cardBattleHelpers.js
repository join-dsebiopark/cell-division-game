import {
  buildCardBattleDeck,
  drawAssistedBattleCards,
  getWorldForCardBattle,
} from "../domain/cellDivision/cardBattleDeckPolicy.js";
import {
  findAllBattleValidSets,
  findValidBattleSameConceptSets,
  findValidBattleSequenceSets,
  getSelectionLinkedBattleHint,
  validateBattleSet,
} from "../domain/cellDivision/cardBattleRules.js";
import { pickBestBattleAiMove } from "../domain/cellDivision/cardBattleAi.js";

function buildHintState(set) {
  if (!set) return { cardIds: [], orderMap: {}, setType: null, size: 0 };

  const orderMap = {};
  if (set.setType === "sequence") {
    set.cards.forEach((card, index) => {
      orderMap[card.cardId] = index + 1;
    });
  }

  return {
    cardIds: set.cards.map((card) => card.cardId),
    orderMap,
    setType: set.setType,
    size: set.size ?? set.cards.length,
  };
}

export { buildCardBattleDeck, getWorldForCardBattle };

export function findValidSameStageSets(tableCards, minStageSet = 2, { world = 2 } = {}) {
  return findValidBattleSameConceptSets(tableCards, {
    minStageSet,
    world,
  });
}

export function findValidSequenceSets(
  tableCards,
  progressionPaths,
  minSequenceSet = 3,
  { world = 2 } = {}
) {
  return findValidBattleSequenceSets(tableCards, {
    minSequenceSet,
    world,
  });
}

export function findAllValidSets({
  tableCards,
  progressionPaths,
  minStageSet = 2,
  minSequenceSet = 3,
  world = 2,
}) {
  return findAllBattleValidSets({
    tableCards,
    minStageSet,
    minSequenceSet,
    world,
  });
}

export function pickBestAiMove({
  tableCards,
  progressionPaths,
  minStageSet = 2,
  minSequenceSet = 3,
  world = 2,
}) {
  return pickBestBattleAiMove({
    tableCards,
    minStageSet,
    minSequenceSet,
    world,
  });
}

export function isValidSelectedSet({
  selectedCards,
  progressionPaths,
  minStageSet = 2,
  minSequenceSet = 3,
  world = 2,
}) {
  const result = validateBattleSet(selectedCards, {
    minStageSet,
    minSequenceSet,
    world,
  });

  return {
    ok: result.ok,
    setType: result.setType,
    reason: result.reason ?? null,
    validation: result.validation ?? null,
    cards: result.cards ?? [],
    size: result.size ?? 0,
    score: result.score ?? 0,
  };
}

export function drawAssistedCards({
  deck,
  tableCards,
  revealCount = 1,
  progressionPaths,
  minStageSet = 2,
  minSequenceSet = 3,
  assistWindow = 6,
  world = 2,
}) {
  return drawAssistedBattleCards({
    deck,
    tableCards,
    revealCount,
    assistWindow,
    minStageSet,
    minSequenceSet,
    world,
  });
}

export function getSelectionLinkedHint({
  selectedCards,
  tableCards,
  progressionPaths,
  minStageSet = 2,
  minSequenceSet = 3,
  world = 2,
}) {
  const hintSet = getSelectionLinkedBattleHint({
    selectedCards,
    tableCards,
    minStageSet,
    minSequenceSet,
    world,
  });

  return buildHintState(hintSet);
}
