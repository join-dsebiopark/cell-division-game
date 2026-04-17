import {
  validateSameConceptSetFromItems,
  validateSequenceSetFromItems,
  validateSetFromItems,
} from "./validators";

function dedupeByCardId(cards) {
  const seen = new Set();
  const result = [];

  for (const card of cards || []) {
    if (!card?.cardId || seen.has(card.cardId)) continue;
    seen.add(card.cardId);
    result.push(card);
  }

  return result;
}

function getAllCombos(cards, minLen) {
  const result = [];
  const n = cards.length;

  function backtrack(start, path) {
    if (path.length >= minLen) {
      result.push([...path]);
    }

    for (let i = start; i < n; i += 1) {
      path.push(cards[i]);
      backtrack(i + 1, path);
      path.pop();
    }
  }

  backtrack(0, []);
  return result;
}

function hasDuplicateSameCardKey(cards) {
  const seen = new Set();

  for (const card of cards) {
    const key = card?.sameCardKey ?? card?.cardId;
    if (seen.has(key)) return true;
    seen.add(key);
  }

  return false;
}

function allSameCardType(cards) {
  if (!cards.length) return false;
  const firstType = cards[0]?.cardType;
  return cards.every((card) => card?.cardType === firstType);
}

function buildValidationContext(options = {}) {
  return {
    world: options.world ?? 2,
    ambiguityPolicy: options.ambiguityPolicy ?? "enabled",
    enabledConcepts: options.enabledConcepts,
    normalizeConceptsForBattle: true,
    requireSelectedOrder: options.requireSelectedOrder ?? false,
  };
}

export function validateBattleSameConceptSet(cards, options = {}) {
  if (!Array.isArray(cards) || cards.length < (options.minStageSet ?? 2)) {
    return {
      ok: false,
      setType: null,
      reason: "Not enough cards selected.",
      validation: null,
      cards: [],
      size: 0,
    };
  }

  if (hasDuplicateSameCardKey(cards)) {
    return {
      ok: false,
      setType: null,
      reason: "Cannot take two identical cards in one set.",
      validation: null,
      cards: [],
      size: 0,
    };
  }

  const validation = validateSameConceptSetFromItems(cards, buildValidationContext(options));

  if (!validation.ok) {
    return {
      ok: false,
      setType: null,
      reason: validation.reason ?? "No shared concept interpretation.",
      validation,
      cards: [],
      size: 0,
    };
  }

  const orderedCards = validation.orderedCards ?? [...cards];
  return {
    ok: true,
    setType: "same-stage",
    reason: null,
    validation,
    sharedConcepts: validation.sharedConceptIds ?? [],
    chosenConceptId: validation.chosenConceptId ?? null,
    cards: orderedCards,
    size: orderedCards.length,
    score: orderedCards.reduce((sum, card) => sum + (card?.scoreValue ?? 1), 0),
  };
}

export function validateBattleSequenceSet(cards, options = {}) {
  if (!Array.isArray(cards) || cards.length < (options.minSequenceSet ?? 3)) {
    return {
      ok: false,
      setType: null,
      reason: "A sequence set must contain at least 3 items.",
      validation: null,
      cards: [],
      size: 0,
    };
  }

  if (!allSameCardType(cards)) {
    return {
      ok: false,
      setType: null,
      reason: "A sequence set must use the same card type.",
      validation: null,
      cards: [],
      size: 0,
    };
  }

  if (hasDuplicateSameCardKey(cards)) {
    return {
      ok: false,
      setType: null,
      reason: "Cannot take two identical cards in one set.",
      validation: null,
      cards: [],
      size: 0,
    };
  }

  const validation = validateSequenceSetFromItems(cards, buildValidationContext(options));

  if (!validation.ok) {
    return {
      ok: false,
      setType: null,
      reason: validation.reason ?? "No valid concept sequence found.",
      validation,
      cards: [],
      size: 0,
    };
  }

  const orderedCards = validation.orderedCards ?? [];
  return {
    ok: true,
    setType: "sequence",
    reason: null,
    validation,
    pathId: validation.pathId ?? null,
    conceptSequence: validation.conceptSequence ?? [],
    cards: orderedCards,
    size: orderedCards.length,
    score: orderedCards.reduce((sum, card) => sum + (card?.scoreValue ?? 1), 0),
  };
}

export function validateBattleSet(cards, options = {}) {
  if (!Array.isArray(cards) || cards.length === 0) {
    return { ok: false, setType: null, reason: "No cards selected.", validation: null };
  }

  if (hasDuplicateSameCardKey(cards)) {
    return {
      ok: false,
      setType: null,
      reason: "Cannot take two identical cards in one set.",
      validation: null,
    };
  }

  const minStageSet = options.minStageSet ?? 2;
  const minSequenceSet = options.minSequenceSet ?? 3;
  const baseContext = buildValidationContext({
    ...options,
    requireSelectedOrder: cards.length >= minSequenceSet,
  });

  const validation = validateSetFromItems(cards, baseContext);

  if (!validation.ok) {
    return {
      ok: false,
      setType: null,
      reason: validation.reason ?? "Selected cards do not form a valid set.",
      validation,
    };
  }

  if (validation.setType === "same-stage" && cards.length < minStageSet) {
    return {
      ok: false,
      setType: null,
      reason: "Not enough cards selected.",
      validation,
    };
  }

  if (validation.setType === "sequence" && cards.length < minSequenceSet) {
    return {
      ok: false,
      setType: null,
      reason: "A sequence set must contain at least 3 items.",
      validation,
    };
  }

  return {
    ok: true,
    setType: validation.setType,
    reason: null,
    validation,
    cards: validation.orderedCards ?? [...cards],
    size: (validation.orderedCards ?? cards).length,
    score: (validation.orderedCards ?? cards).reduce(
      (sum, card) => sum + (card?.scoreValue ?? 1),
      0
    ),
  };
}

export function findValidBattleSameConceptSets(tableCards, options = {}) {
  const minStageSet = options.minStageSet ?? 2;
  const uniqueCards = dedupeByCardId(tableCards);
  if (uniqueCards.length < minStageSet) return [];

  const combos = getAllCombos(uniqueCards, minStageSet);
  const validSets = [];

  for (const combo of combos) {
    const result = validateBattleSameConceptSet(combo, options);
    if (!result.ok) continue;
    validSets.push(result);
  }

  return validSets;
}

export function findValidBattleSequenceSets(tableCards, options = {}) {
  const minSequenceSet = options.minSequenceSet ?? 3;
  const validSets = [];
  const cardsByType = new Map();

  for (const card of dedupeByCardId(tableCards)) {
    if (!cardsByType.has(card.cardType)) cardsByType.set(card.cardType, []);
    cardsByType.get(card.cardType).push(card);
  }

  for (const cardsOfType of cardsByType.values()) {
    if (cardsOfType.length < minSequenceSet) continue;
    const combos = getAllCombos(cardsOfType, minSequenceSet);

    for (const combo of combos) {
      const result = validateBattleSequenceSet(combo, {
        ...options,
        requireSelectedOrder: false,
      });
      if (!result.ok) continue;
      validSets.push(result);
    }
  }

  return validSets;
}

export function findAllBattleValidSets({ tableCards, ...options }) {
  const sameStageSets = findValidBattleSameConceptSets(tableCards, options);
  const sequenceSets = findValidBattleSequenceSets(tableCards, options);
  const allSets = [...sameStageSets, ...sequenceSets];

  const deduped = [];
  const seen = new Set();

  for (const set of allSets) {
    const key = [set.setType, ...set.cards.map((card) => card.cardId).sort()].join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(set);
  }

  return {
    sameStageSets,
    sequenceSets,
    allSets: deduped,
  };
}

export function hasAnyBattlePlayableSet({ tableCards, ...options }) {
  return findAllBattleValidSets({ tableCards, ...options }).allSets.length > 0;
}

function compareSelectionCandidates(a, b, selectedCount) {
  const aExtra = a.size - selectedCount;
  const bExtra = b.size - selectedCount;
  if (aExtra !== bExtra) return aExtra - bExtra;
  if (a.size !== b.size) return a.size - b.size;
  if (a.setType !== b.setType) {
    if (a.setType === "same-stage") return -1;
    if (b.setType === "same-stage") return 1;
  }
  return 0;
}

export function getSelectionLinkedBattleHint({ selectedCards, tableCards, ...options }) {
  if (!Array.isArray(selectedCards) || selectedCards.length === 0) return null;

  const selectedIds = new Set(selectedCards.map((card) => card.cardId));
  const relevantSets = findAllBattleValidSets({ tableCards, ...options }).allSets.filter((set) =>
    selectedCards.every((selectedCard) =>
      set.cards.some((card) => card.cardId === selectedCard.cardId)
    )
  );

  if (!relevantSets.length) return null;

  const sorted = [...relevantSets].sort((a, b) =>
    compareSelectionCandidates(a, b, selectedIds.size)
  );

  return sorted[0] ?? null;
}
