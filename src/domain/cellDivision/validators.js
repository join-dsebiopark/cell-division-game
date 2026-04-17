import { concepts } from "./concepts";
import { getInterpretationsForEvidence } from "./interpretations";
import { conceptPaths } from "./paths";
import {
  ambiguityPolicies,
  canonicalConceptByEvidenceId,
  getWorldPolicy,
} from "./pedagogy";

function unique(array) {
  return [...new Set(array)];
}

function intersectArrays(arrays) {
  if (!arrays.length) return [];
  let common = new Set(arrays[0]);
  for (let i = 1; i < arrays.length; i += 1) {
    common = new Set(arrays[i].filter((item) => common.has(item)));
    if (common.size === 0) return [];
  }
  return [...common];
}

function filterEnabledConcepts(conceptList, enabledConcepts) {
  if (!enabledConcepts) return conceptList;
  const enabled = new Set(enabledConcepts);
  return conceptList.filter((conceptId) => enabled.has(conceptId));
}

function resolveValidationContext(context = {}) {
  const world = context.world ?? 4;
  const worldPolicy = getWorldPolicy(world);

  return {
    world,
    ambiguityPolicy: context.ambiguityPolicy ?? worldPolicy.ambiguityPolicy,
    enabledConcepts: context.enabledConcepts ?? worldPolicy.enabledConcepts,
    requireSelectedOrder: context.requireSelectedOrder ?? false,
    normalizeConceptsForBattle: context.normalizeConceptsForBattle ?? false,
  };
}

function normalizeConceptId(conceptId, context = {}) {
  if (!context.normalizeConceptsForBattle) return conceptId;

  if (conceptId === "cytokinesis1" || conceptId === "cytokinesis2") {
    return "cytokinesis";
  }

  return conceptId;
}

function normalizeConceptList(conceptList, context = {}) {
  return unique((conceptList || []).map((conceptId) => normalizeConceptId(conceptId, context)));
}

export function getConceptsForEvidence(evidenceId, context = {}) {
  const resolved = resolveValidationContext(context);

  let conceptList = filterEnabledConcepts(
    getInterpretationsForEvidence(evidenceId),
    resolved.enabledConcepts
  );

  if (resolved.ambiguityPolicy === ambiguityPolicies.HIDDEN) {
    const canonical = canonicalConceptByEvidenceId[evidenceId];
    if (canonical && conceptList.includes(canonical)) {
      conceptList = [canonical];
    }
  }

  return normalizeConceptList(conceptList, resolved);
}

export function getConceptLabel(conceptId, language = "en") {
  const concept = concepts[conceptId];
  if (!concept) return conceptId;
  return language === "zh" ? concept.labelZh : concept.labelEn;
}

function getEvidenceIdFromInput(item) {
  if (typeof item === "string") return item;
  return item?.evidenceId ?? null;
}

function getInputId(item, index = 0) {
  if (typeof item === "string") return item;
  return item?.cardId ?? item?.evidenceId ?? `item_${index}`;
}

function getConceptsForInput(item, context = {}) {
  if (typeof item === "string") {
    return getConceptsForEvidence(item, context);
  }

  if (!item) return [];

  if (Array.isArray(item.interpretations) && item.interpretations.length > 0) {
    return normalizeConceptList(item.interpretations, resolveValidationContext(context));
  }

  if (item.evidenceId) {
    return getConceptsForEvidence(item.evidenceId, context);
  }

  return [];
}

function buildPathMaps(context = {}) {
  return conceptPaths.map((path) => {
    const normalizedConcepts = normalizeConceptList(path.concepts, context);
    const normalizedIndexMap = new Map(
      normalizedConcepts.map((conceptId, index) => [conceptId, index])
    );

    return {
      ...path,
      normalizedConcepts,
      normalizedIndexMap,
    };
  });
}

function getContextualEvidenceNValue(item, assignedConceptId, context = {}) {
  if (!item || typeof item === "string") return null;
  if (item.cardType !== "image") return null;
  if (item.nValue == null || !item.phaseCode) return null;

  const phaseCode = item.phaseCode;
  const conceptId = normalizeConceptId(assignedConceptId, context);

  const isMeiosisIConcept = conceptId.endsWith("1");
  const isMeiosisIIConcept = conceptId.endsWith("2");
  const isMitosisConcept = !isMeiosisIConcept && !isMeiosisIIConcept;

  if (isMeiosisIConcept) {
    return phaseCode.endsWith("1") ? item.nValue : null;
  }

  if (isMeiosisIIConcept) {
    if (phaseCode.endsWith("2")) return item.nValue;
    if (phaseCode.endsWith("0")) return item.nValue * 2;
    return null;
  }

  if (isMitosisConcept) {
    if (phaseCode.endsWith("0")) return item.nValue;

    if (phaseCode.endsWith("2")) {
      if (item.nValue === 2) return null;
      return item.nValue / 2;
    }

    return null;
  }

  return null;
}

function hasCompatibleAssignedEvidenceNValues(items, assignedConceptIds, context = {}) {
  const contextualNValues = items
    .map((item, index) => getContextualEvidenceNValue(item, assignedConceptIds[index], context))
    .filter((value) => value != null);

  if (contextualNValues.length <= 1) return true;
  return new Set(contextualNValues).size === 1;
}

function computeSharedConceptIds(items, context = {}) {
  const conceptLists = items.map((item) => getConceptsForInput(item, context));

  if (conceptLists.some((list) => list.length === 0)) {
    return [];
  }

  return intersectArrays(conceptLists);
}

export function validateSameConceptSetFromItems(items, context = {}) {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      ok: false,
      setType: null,
      reason: "No items selected.",
      sharedConceptIds: [],
      sharedConcepts: [],
      chosenConceptId: null,
      orderedItems: [],
      orderedCards: [],
    };
  }

  const sharedConceptIds = computeSharedConceptIds(items, context);

  if (!sharedConceptIds.length) {
    return {
      ok: false,
      setType: null,
      reason: "No shared concept interpretation.",
      sharedConceptIds: [],
      sharedConcepts: [],
      chosenConceptId: null,
      orderedItems: [],
      orderedCards: [],
    };
  }

  return {
    ok: true,
    setType: "same-stage",
    reason: null,
    sharedConceptIds,
    sharedConcepts: sharedConceptIds,
    chosenConceptId: sharedConceptIds[0],
    orderedItems: [...items],
    orderedCards: [...items],
  };
}

function getOrderedAssignmentForPath(items, path, context = {}) {
  const resolved = resolveValidationContext(context);

  const options = items.map((item) =>
    getConceptsForInput(item, resolved).filter((conceptId) =>
      path.normalizedIndexMap.has(conceptId)
    )
  );

  if (options.some((list) => list.length === 0)) return null;

  let best = null;

  function backtrack(index, chosen) {
    if (best) return;

    if (index === options.length) {
      const indices = chosen.map((conceptId) => path.normalizedIndexMap.get(conceptId));
      const uniqueIndices = new Set(indices);
      if (uniqueIndices.size !== indices.length) return;

      const sorted = [...indices].sort((a, b) => a - b);
      for (let i = 1; i < sorted.length; i += 1) {
        if (sorted[i] !== sorted[i - 1] + 1) return;
      }

      if (resolved.requireSelectedOrder) {
        for (let i = 1; i < indices.length; i += 1) {
          if (indices[i] <= indices[i - 1]) return;
        }
      }

      if (!hasCompatibleAssignedEvidenceNValues(items, chosen, resolved)) {
        return;
      }

      const chosenAssignments = chosen.map((conceptId, itemIndex) => ({
        itemId: getInputId(items[itemIndex], itemIndex),
        evidenceId: getEvidenceIdFromInput(items[itemIndex]),
        conceptId,
        pathIndex: path.normalizedIndexMap.get(conceptId),
        contextualN: getContextualEvidenceNValue(items[itemIndex], conceptId, resolved),
      }));

      const orderedItems = chosenAssignments
        .map((assignment, itemIndex) => ({
          item: items[itemIndex],
          ...assignment,
        }))
        .sort((a, b) => a.pathIndex - b.pathIndex)
        .map((entry) => entry.item);

      best = {
        pathId: path.pathId,
        conceptSequence: chosen,
        chosenAssignments,
        orderedItems,
      };
    }
  }

  function walk(index, chosen) {
    if (best) return;

    if (index === options.length) {
      backtrack(index, chosen);
      return;
    }

    for (const conceptId of options[index]) {
      chosen.push(conceptId);
      walk(index + 1, chosen);
      chosen.pop();
    }
  }

  walk(0, []);
  return best;
}

export function validateSequenceSetFromItems(items, context = {}) {
    if (!Array.isArray(items) || items.length === 0) {
    return {
      ok: false,
      setType: null,
      reason: "No items selected.",
      pathId: null,
      conceptSequence: [],
      chosenAssignments: [],
      orderedItems: [],
      orderedCards: [],
    };
  }

  if (items.length < 3) {
    return {
      ok: false,
      setType: null,
      reason: "A sequence set must contain at least 3 items.",
      pathId: null,
      conceptSequence: [],
      chosenAssignments: [],
      orderedItems: [],
      orderedCards: [],
    };
  }

  const pathMaps = buildPathMaps(context);

  for (const path of pathMaps) {
    const assignment = getOrderedAssignmentForPath(items, path, context);
    if (assignment) {
      return {
        ok: true,
        setType: "sequence",
        reason: null,
        pathId: assignment.pathId,
        conceptSequence: assignment.conceptSequence,
        chosenAssignments: assignment.chosenAssignments,
        orderedItems: assignment.orderedItems,
        orderedCards: assignment.orderedItems,
      };
    }
  }

  return {
    ok: false,
    setType: null,
    reason: "No valid concept sequence found.",
    pathId: null,
    conceptSequence: [],
    chosenAssignments: [],
    orderedItems: [],
    orderedCards: [],
  };
}

export function validateSetFromItems(items, context = {}) {
  const sameConceptResult = validateSameConceptSetFromItems(items, context);
  if (sameConceptResult.ok) {
    return sameConceptResult;
  }

  const sequenceResult = validateSequenceSetFromItems(items, context);
  if (sequenceResult.ok) {
    return sequenceResult;
  }

  return {
    ok: false,
    setType: null,
    reason: "Selected items do not form a valid set.",
  };
}

export function validateSameConceptSet(evidenceIds, context = {}) {
  return validateSameConceptSetFromItems(evidenceIds, context);
}

export function validateSequenceSet(evidenceIds, context = {}) {
  return validateSequenceSetFromItems(evidenceIds, context);
}

export function buildMcqSupportData({
  targetEvidenceId,
  world = 4,
  language = "en",
}) {
  const policy = getWorldPolicy(world);
  const validConcepts = getConceptsForEvidence(targetEvidenceId, {
    world,
    ambiguityPolicy: policy.ambiguityPolicy,
    enabledConcepts: policy.enabledConcepts,
  });

  const distractorPool = policy.enabledConcepts.filter(
    (conceptId) => !validConcepts.includes(conceptId)
  );

  return {
    validConcepts,
    validLabels: validConcepts.map((conceptId) => getConceptLabel(conceptId, language)),
    distractorPool,
    distractorLabels: distractorPool.map((conceptId) => getConceptLabel(conceptId, language)),
  };
}