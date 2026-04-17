import { createSingleChromosome, createDyadChromosome } from "./world5ChromosomeModel";

const N_OPTIONS = [2, 3, 4];
const LENGTH_PRESETS = {
  2: [176, 126],
  3: [184, 144, 108],
  4: [192, 156, 126, 98],
};

function normalizeN(n) {
  return N_OPTIONS.includes(n) ? n : 3;
}

function randomBit() {
  return Math.random() < 0.5 ? 0 : 1;
}

function arraysEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function getIndependentAssortmentPossibilityCount(n) {
  return 2 ** normalizeN(n);
}

export function formatIndependentAssortmentProbability(n) {
  return `1 / ${getIndependentAssortmentPossibilityCount(n)}`;
}

export function createIndependentAssortmentArrangement(n) {
  const resolvedN = normalizeN(n);
  return Array.from({ length: resolvedN }, () => randomBit());
}

export function rerollIndependentAssortmentArrangement(n, previousArrangement) {
  const resolvedN = normalizeN(n);
  let next = createIndependentAssortmentArrangement(resolvedN);
  let attempts = 0;

  while (arraysEqual(next, previousArrangement) && attempts < 8) {
    next = createIndependentAssortmentArrangement(resolvedN);
    attempts += 1;
  }

  return next;
}

function getOriginsForArrangement(arrangement) {
  return arrangement.map((bit) => ({
    upper: bit === 0 ? "paternal" : "maternal",
    lower: bit === 0 ? "maternal" : "paternal",
  }));
}

function buildReplicatedChromosome({ pairIndex, origin, displayHeight }) {
  return createDyadChromosome({
    id: `pair${pairIndex + 1}-${origin}-replicated`,
    homologGroup: pairIndex + 1,
    parentalOrigin: origin,
    displayHeight,
    sisterChromatids: [
      {
        id: `pair${pairIndex + 1}-${origin}-c1`,
        parentalOrigin: origin,
        exchangedArm: null,
      },
      {
        id: `pair${pairIndex + 1}-${origin}-c2`,
        parentalOrigin: origin,
        exchangedArm: null,
      },
    ],
  });
}

function buildSingleChromosome({ pairIndex, origin, displayHeight }) {
  return createSingleChromosome({
    id: `pair${pairIndex + 1}-${origin}-single`,
    homologGroup: pairIndex + 1,
    parentalOrigin: origin,
    displayHeight,
    exchangedArm: null,
  });
}

function buildResultSignature(chromosomes) {
  return chromosomes
    .map((chromosome) => (chromosome.parentalOrigin === "maternal" ? "M0" : "P0"))
    .join("-");
}

export function buildIndependentAssortmentScene(n, arrangement) {
  const resolvedN = normalizeN(n);
  const heights = LENGTH_PRESETS[resolvedN];
  const resolvedArrangement = Array.isArray(arrangement)
    ? arrangement.slice(0, resolvedN)
    : createIndependentAssortmentArrangement(resolvedN);

  const originsByPair = getOriginsForArrangement(resolvedArrangement);

  const metaphasePairs = heights.map((displayHeight, pairIndex) => {
    const bit = resolvedArrangement[pairIndex] ?? 0;

    return {
      pairIndex,
      displayHeight,
      leftOrigin: bit === 0 ? "paternal" : "maternal",
      rightOrigin: bit === 0 ? "maternal" : "paternal",
      leftChromosome: buildReplicatedChromosome({
        pairIndex,
        origin: bit === 0 ? "paternal" : "maternal",
        displayHeight,
      }),
      rightChromosome: buildReplicatedChromosome({
        pairIndex,
        origin: bit === 0 ? "maternal" : "paternal",
        displayHeight,
      }),
    };
  });

  const upperOrigins = originsByPair.map((item) => item.upper);
  const lowerOrigins = originsByPair.map((item) => item.lower);

  const meiosisOneCells = [upperOrigins, lowerOrigins].map((origins, index) => {
    const chromosomes = origins.map((origin, pairIndex) =>
      buildReplicatedChromosome({
        pairIndex,
        origin,
        displayHeight: heights[pairIndex],
      })
    );

    return {
      id: `m1-daughter-${index + 1}`,
      chromosomes,
      signature: buildResultSignature(chromosomes),
    };
  });

  const resultCells = [upperOrigins, upperOrigins, lowerOrigins, lowerOrigins].map(
    (origins, index) => {
      const chromosomes = origins.map((origin, pairIndex) =>
        buildSingleChromosome({
          pairIndex,
          origin,
          displayHeight: heights[pairIndex],
        })
      );

      return {
        id: `gamete-${index + 1}`,
        chromosomes,
        signature: buildResultSignature(chromosomes),
      };
    }
  );

  return {
    n: resolvedN,
    arrangement: resolvedArrangement,
    metaphasePairs,
    meiosisOneCells,
    resultCells,
    possibilityCount: getIndependentAssortmentPossibilityCount(resolvedN),
    jackpotProbabilityText: formatIndependentAssortmentProbability(resolvedN),
  };
}

export function countIndependentAssortmentMatches(currentCells, targetCells) {
  const current = Array.isArray(currentCells) ? currentCells : [];
  const target = Array.isArray(targetCells) ? targetCells : [];

  const currentCounts = new Map();
  const targetCounts = new Map();

  current.forEach((cell) => {
    const key = cell?.signature ?? "";
    currentCounts.set(key, (currentCounts.get(key) ?? 0) + 1);
  });

  target.forEach((cell) => {
    const key = cell?.signature ?? "";
    targetCounts.set(key, (targetCounts.get(key) ?? 0) + 1);
  });

  let count = 0;
  for (const [signature, currentCount] of currentCounts.entries()) {
    const targetCount = targetCounts.get(signature) ?? 0;
    count += Math.min(currentCount, targetCount);
  }

  return count;
}

export function createIndependentAssortmentRoundState(n = 3) {
  const resolvedN = normalizeN(n);
  const targetArrangement = createIndependentAssortmentArrangement(resolvedN);
  const currentArrangement = rerollIndependentAssortmentArrangement(
    resolvedN,
    targetArrangement
  );

  const targetScene = buildIndependentAssortmentScene(resolvedN, targetArrangement);
  const currentScene = buildIndependentAssortmentScene(resolvedN, currentArrangement);

  return {
    n: resolvedN,
    targetArrangement,
    currentArrangement,
    targetScene,
    currentScene,
    score: 0,
    rearrangeCount: 0,
    jackpotCount: 0,
    lastGain: 0,
    completed: false,
  };
}

export function applyIndependentAssortmentReroll(state) {
  const resolvedN = normalizeN(state?.n ?? 3);
  const nextArrangement = rerollIndependentAssortmentArrangement(
    resolvedN,
    state?.currentArrangement
  );

  const currentScene = buildIndependentAssortmentScene(resolvedN, nextArrangement);
  const targetScene = state?.targetScene ?? buildIndependentAssortmentScene(resolvedN);
  const gain = countIndependentAssortmentMatches(
    currentScene.resultCells,
    targetScene.resultCells
  );

  const nextScore = (state?.score ?? 0) + gain;
  const nextJackpotCount = (state?.jackpotCount ?? 0) + (gain === 4 ? 1 : 0);

  return {
    ...state,
    n: resolvedN,
    currentArrangement: nextArrangement,
    currentScene,
    targetScene,
    rearrangeCount: (state?.rearrangeCount ?? 0) + 1,
    score: nextScore,
    jackpotCount: nextJackpotCount,
    lastGain: gain,
    completed: nextScore >= 12,
  };
}