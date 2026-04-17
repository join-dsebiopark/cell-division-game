import { conceptPaths } from "./paths";

function unique(array) {
  return [...new Set(array)];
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

function buildNormalizedPaths(context = {}) {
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

export function getProgressionPaths(context = {}) {
  return buildNormalizedPaths(context);
}

export function findConceptPathMembership(conceptId, context = {}) {
  const normalizedConceptId = normalizeConceptId(conceptId, context);

  return buildNormalizedPaths(context)
    .filter((path) => path.normalizedIndexMap.has(normalizedConceptId))
    .map((path) => ({
      pathId: path.pathId,
      concepts: path.normalizedConcepts,
      index: path.normalizedIndexMap.get(normalizedConceptId),
      isFirst: path.normalizedIndexMap.get(normalizedConceptId) === 0,
      isLast:
        path.normalizedIndexMap.get(normalizedConceptId) ===
        path.normalizedConcepts.length - 1,
    }));
}

export function getNextConceptCandidates(conceptId, context = {}) {
  const normalizedConceptId = normalizeConceptId(conceptId, context);
  const memberships = findConceptPathMembership(normalizedConceptId, context);

  const nextConcepts = memberships
    .map(({ concepts, index }) => concepts[index + 1] ?? null)
    .filter(Boolean);

  return unique(nextConcepts);
}

export function getPreviousConceptCandidates(conceptId, context = {}) {
  const normalizedConceptId = normalizeConceptId(conceptId, context);
  const memberships = findConceptPathMembership(normalizedConceptId, context);

  const previousConcepts = memberships
    .map(({ concepts, index }) => concepts[index - 1] ?? null)
    .filter(Boolean);

  return unique(previousConcepts);
}

export function areConceptsAdjacent(conceptA, conceptB, context = {}) {
  const normalizedA = normalizeConceptId(conceptA, context);
  const normalizedB = normalizeConceptId(conceptB, context);

  const membershipsA = findConceptPathMembership(normalizedA, context);

  return membershipsA.some(({ pathId, index }) => {
    const path = buildNormalizedPaths(context).find((item) => item.pathId === pathId);
    if (!path) return false;

    const neighborBefore = path.normalizedConcepts[index - 1] ?? null;
    const neighborAfter = path.normalizedConcepts[index + 1] ?? null;

    return neighborBefore === normalizedB || neighborAfter === normalizedB;
  });
}

export function areConceptsInSamePath(conceptA, conceptB, context = {}) {
  const normalizedA = normalizeConceptId(conceptA, context);
  const normalizedB = normalizeConceptId(conceptB, context);

  const membershipsA = findConceptPathMembership(normalizedA, context).map(
    (item) => item.pathId
  );
  const membershipsB = findConceptPathMembership(normalizedB, context).map(
    (item) => item.pathId
  );

  return membershipsA.some((pathId) => membershipsB.includes(pathId));
}

export function getConceptSequenceInfo(conceptId, context = {}) {
  const normalizedConceptId = normalizeConceptId(conceptId, context);
  const memberships = findConceptPathMembership(normalizedConceptId, context);

  return memberships.map((membership) => ({
    pathId: membership.pathId,
    index: membership.index,
    previousConceptId:
      membership.index > 0 ? membership.concepts[membership.index - 1] : null,
    nextConceptId:
      membership.index < membership.concepts.length - 1
        ? membership.concepts[membership.index + 1]
        : null,
    isFirst: membership.isFirst,
    isLast: membership.isLast,
  }));
}