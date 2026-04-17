import {
  createSingleChromosome,
  createDyadChromosome,
} from "./world5ChromosomeModel";

const N_OPTIONS = [2, 3, 4];

const LENGTH_PRESETS = {
  2: [176, 126],
  3: [184, 144, 108],
  4: [192, 156, 126, 98],
};

const CROSSING_OVER_OPTIONS = {
  2: [0, 1, 2],
  3: [0, 1, 2, 3],
  4: [0, 1, 2, 3, 4],
};

function normalizeN(n) {
  return N_OPTIONS.includes(n) ? n : 3;
}

function getCrossingOverOptionsInternal(n) {
  return CROSSING_OVER_OPTIONS[normalizeN(n)] ?? [0, 1, 2, 3];
}

function normalizeCrossingOverCount(n, count) {
  const resolvedN = normalizeN(n);
  const options = getCrossingOverOptionsInternal(resolvedN);
  return options.includes(count) ? count : Math.min(1, resolvedN);
}

function randomBit() {
  return Math.random() < 0.5 ? 0 : 1;
}

function randomArm() {
  return Math.random() < 0.5 ? "upper" : "lower";
}

function shuffleArray(items) {
  const clone = [...items];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function arraysEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function buildChromatidDescriptor({
  parentalOrigin,
  exchangedArm = null,
}) {
  return {
    parentalOrigin,
    exchangedArm,
  };
}

function buildSingleChromosomeGlyph({
  pairIndex,
  chromatid,
  displayHeight,
}) {
  return createSingleChromosome({
    id: `pair${pairIndex + 1}-${chromatid.parentalOrigin}-${chromatid.exchangedArm ?? "none"}-single`,
    homologGroup: pairIndex + 1,
    parentalOrigin: chromatid.parentalOrigin,
    displayHeight,
    exchangedArm: chromatid.exchangedArm,
  });
}

function buildDyadGlyph({
  pairIndex,
  dyad,
  displayHeight,
}) {
  return createDyadChromosome({
    id: `pair${pairIndex + 1}-${dyad.parentalOrigin}-dyad`,
    homologGroup: pairIndex + 1,
    parentalOrigin: dyad.parentalOrigin,
    displayHeight,
    sisterChromatids: dyad.chromatids.map((chromatid, chromatidIndex) => ({
      id: `pair${pairIndex + 1}-chromatid-${chromatidIndex + 1}`,
      parentalOrigin: chromatid.parentalOrigin,
      exchangedArm: chromatid.exchangedArm,
    })),
  });
}

function buildHomologGlyph({
  pairIndex,
  homolog,
  displayHeight,
}) {
  return createDyadChromosome({
    id: `pair${pairIndex + 1}-${homolog.parentalOrigin}-homolog`,
    homologGroup: pairIndex + 1,
    parentalOrigin: homolog.parentalOrigin,
    displayHeight,
    sisterChromatids: homolog.chromatids.map((chromatid, chromatidIndex) => ({
      id: `pair${pairIndex + 1}-homolog-chromatid-${chromatidIndex + 1}`,
      parentalOrigin: chromatid.parentalOrigin,
      exchangedArm: chromatid.exchangedArm,
    })),
  });
}

function buildCellSignature(chromosomes) {
  return chromosomes
    .map((chromosome) => {
      const originCode = chromosome.parentalOrigin === "maternal" ? "M" : "P";
      const armCode =
        chromosome.exchangedArm === "upper"
          ? "U"
          : chromosome.exchangedArm === "lower"
          ? "L"
          : "0";
      return `${originCode}${armCode}`;
    })
    .join("-");
}

function combination(n, k) {
  if (k < 0 || k > n) return 0;
  const resolvedK = Math.min(k, n - k);
  let result = 1;
  for (let i = 1; i <= resolvedK; i += 1) {
    result = (result * (n - resolvedK + i)) / i;
  }
  return result;
}

function getCombinedPossibilityCount(n, crossingOverCount) {
  const resolvedN = normalizeN(n);
  const resolvedCount = normalizeCrossingOverCount(resolvedN, crossingOverCount);
  return combination(resolvedN, resolvedCount) * 2 ** (resolvedN + resolvedCount);
}

function getCrossingOverOnlyPossibilityCount(n, crossingOverCount) {
  const resolvedN = normalizeN(n);
  const resolvedCount = normalizeCrossingOverCount(resolvedN, crossingOverCount);
  return combination(resolvedN, resolvedCount) * 2 ** resolvedCount;
}

export function formatCrossingOverProbability(n, crossingOverCount, { includeArrangement = true } = {}) {
  const denominator = includeArrangement
    ? getCombinedPossibilityCount(n, crossingOverCount)
    : getCrossingOverOnlyPossibilityCount(n, crossingOverCount);
  return `1 / ${denominator}`;
}

function createCrossingOverPlan(n, crossingOverCount) {
  const resolvedN = normalizeN(n);
  const resolvedCount = normalizeCrossingOverCount(resolvedN, crossingOverCount);

  const pairIndexes = shuffleArray(
    Array.from({ length: resolvedN }, (_, index) => index)
  ).slice(0, resolvedCount);

  const crossingSet = new Set(pairIndexes);

  return Array.from({ length: resolvedN }, (_, pairIndex) => ({
    pairIndex,
    hasCrossingOver: crossingSet.has(pairIndex),
    crossoverArm: crossingSet.has(pairIndex) ? randomArm() : null,
  }));
}

function createArrangement(n) {
  const resolvedN = normalizeN(n);
  return Array.from({ length: resolvedN }, () => randomBit());
}

function rerollArrangement(n, previousArrangement) {
  const resolvedN = normalizeN(n);
  let next = createArrangement(resolvedN);
  let attempts = 0;

  while (arraysEqual(next, previousArrangement) && attempts < 8) {
    next = createArrangement(resolvedN);
    attempts += 1;
  }

  return next;
}

/**
 * Biological truth for one pair:
 * - crossover only affects the inner two non-sister chromatids
 * - only one arm is exchanged
 * - meiosis I daughters remain dyads
 * - final gametes are single chromosomes derived from those dyads
 */
function buildCrossingOverPairState({
  pairIndex,
  arrangementBit,
  crossingOverPlan,
}) {
  const hasCrossingOver = Boolean(crossingOverPlan?.hasCrossingOver);
  const crossoverArm = hasCrossingOver ? crossingOverPlan?.crossoverArm ?? "upper" : null;

  const paternalNon = buildChromatidDescriptor({
    parentalOrigin: "paternal",
    exchangedArm: null,
  });

  const paternalRec = buildChromatidDescriptor({
    parentalOrigin: "paternal",
    exchangedArm: crossoverArm,
  });

  const maternalNon = buildChromatidDescriptor({
    parentalOrigin: "maternal",
    exchangedArm: null,
  });

  const maternalRec = buildChromatidDescriptor({
    parentalOrigin: "maternal",
    exchangedArm: crossoverArm,
  });

  const leftHomologChromatids = hasCrossingOver
    ? [
        deepClone(paternalNon), // outer
        deepClone(paternalRec), // inner
      ]
    : [
        deepClone(paternalNon),
        deepClone(paternalNon),
      ];

  const rightHomologChromatids = hasCrossingOver
    ? [
        deepClone(maternalRec), // inner
        deepClone(maternalNon), // outer
      ]
    : [
        deepClone(maternalNon),
        deepClone(maternalNon),
      ];

  const leftPole = arrangementBit === 0 ? "upper" : "lower";
  const rightPole = arrangementBit === 0 ? "lower" : "upper";

  const leftHomolog = {
    parentalOrigin: "paternal",
    pole: leftPole,
    chromatids: leftHomologChromatids,
  };

  const rightHomolog = {
    parentalOrigin: "maternal",
    pole: rightPole,
    chromatids: rightHomologChromatids,
  };

  const upperCellDyad =
    leftPole === "upper"
      ? {
          parentalOrigin: "paternal",
          chromatids: deepClone(leftHomologChromatids),
        }
      : {
          parentalOrigin: "maternal",
          chromatids: deepClone(rightHomologChromatids),
        };

  const lowerCellDyad =
    leftPole === "lower"
      ? {
          parentalOrigin: "paternal",
          chromatids: deepClone(leftHomologChromatids),
        }
      : {
          parentalOrigin: "maternal",
          chromatids: deepClone(rightHomologChromatids),
        };

  return {
    pairIndex,
    arrangementBit,
    hasCrossingOver,
    crossoverArm,
    metaphase: {
      leftHomolog,
      rightHomolog,
    },
    meiosisOne: {
      upperCellDyad,
      lowerCellDyad,
    },
    finalGametes: {
      upperGameteA: deepClone(upperCellDyad.chromatids[0]),
      upperGameteB: deepClone(upperCellDyad.chromatids[1]),
      lowerGameteA: deepClone(lowerCellDyad.chromatids[0]),
      lowerGameteB: deepClone(lowerCellDyad.chromatids[1]),
    },
  };
}

function buildMetaphasePairs(pairStates, heights) {
  return pairStates.map((pairState, pairIndex) => ({
    pairIndex,
    displayHeight: heights[pairIndex],
    hasCrossingOver: pairState.hasCrossingOver,
    crossoverArm: pairState.crossoverArm,
    arrangementBit: pairState.arrangementBit,
    leftHomolog: buildHomologGlyph({
      pairIndex,
      homolog: pairState.metaphase.leftHomolog,
      displayHeight: heights[pairIndex],
    }),
    rightHomolog: buildHomologGlyph({
      pairIndex,
      homolog: pairState.metaphase.rightHomolog,
      displayHeight: heights[pairIndex],
    }),
  }));
}

function buildMeiosisOneCells(pairStates, heights) {
  const upperChromosomes = pairStates.map((pairState, pairIndex) =>
    buildDyadGlyph({
      pairIndex,
      dyad: pairState.meiosisOne.upperCellDyad,
      displayHeight: heights[pairIndex],
    })
  );

  const lowerChromosomes = pairStates.map((pairState, pairIndex) =>
    buildDyadGlyph({
      pairIndex,
      dyad: pairState.meiosisOne.lowerCellDyad,
      displayHeight: heights[pairIndex],
    })
  );

  return [
    {
      id: "meiosis-one-upper-cell",
      chromosomes: upperChromosomes,
      signature: buildCellSignature(
        upperChromosomes.map((chromosome) => ({
          parentalOrigin: chromosome.parentalOrigin,
          exchangedArm:
            chromosome.sisterChromatids.find((item) => item.exchangedArm)?.exchangedArm ?? null,
        }))
      ),
    },
    {
      id: "meiosis-one-lower-cell",
      chromosomes: lowerChromosomes,
      signature: buildCellSignature(
        lowerChromosomes.map((chromosome) => ({
          parentalOrigin: chromosome.parentalOrigin,
          exchangedArm:
            chromosome.sisterChromatids.find((item) => item.exchangedArm)?.exchangedArm ?? null,
        }))
      ),
    },
  ];
}

function buildResultCells(pairStates, heights) {
  const upperGameteA = pairStates.map((pairState, pairIndex) =>
    buildSingleChromosomeGlyph({
      pairIndex,
      chromatid: pairState.finalGametes.upperGameteA,
      displayHeight: heights[pairIndex],
    })
  );

  const upperGameteB = pairStates.map((pairState, pairIndex) =>
    buildSingleChromosomeGlyph({
      pairIndex,
      chromatid: pairState.finalGametes.upperGameteB,
      displayHeight: heights[pairIndex],
    })
  );

  const lowerGameteA = pairStates.map((pairState, pairIndex) =>
    buildSingleChromosomeGlyph({
      pairIndex,
      chromatid: pairState.finalGametes.lowerGameteA,
      displayHeight: heights[pairIndex],
    })
  );

  const lowerGameteB = pairStates.map((pairState, pairIndex) =>
    buildSingleChromosomeGlyph({
      pairIndex,
      chromatid: pairState.finalGametes.lowerGameteB,
      displayHeight: heights[pairIndex],
    })
  );

  return [
    {
      id: "result-1",
      chromosomes: upperGameteA,
      signature: buildCellSignature(upperGameteA),
    },
    {
      id: "result-2",
      chromosomes: upperGameteB,
      signature: buildCellSignature(upperGameteB),
    },
    {
      id: "result-3",
      chromosomes: lowerGameteA,
      signature: buildCellSignature(lowerGameteA),
    },
    {
      id: "result-4",
      chromosomes: lowerGameteB,
      signature: buildCellSignature(lowerGameteB),
    },
  ];
}

export function countLevel7Matches(currentCells, targetCells) {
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

export function buildWorld5CrossingOverScene({
  n,
  crossingOverCount,
  arrangement,
  crossingOverPlan,
}) {
  const resolvedN = normalizeN(n);
  const resolvedCrossingOverCount = normalizeCrossingOverCount(
    resolvedN,
    crossingOverCount
  );
  const heights = LENGTH_PRESETS[resolvedN];

  const resolvedArrangement = Array.isArray(arrangement)
    ? arrangement.slice(0, resolvedN)
    : createArrangement(resolvedN);

  const resolvedPlan = Array.isArray(crossingOverPlan)
    ? crossingOverPlan.slice(0, resolvedN)
    : createCrossingOverPlan(resolvedN, resolvedCrossingOverCount);

  const pairStates = resolvedArrangement.map((arrangementBit, pairIndex) =>
    buildCrossingOverPairState({
      pairIndex,
      arrangementBit,
      crossingOverPlan: resolvedPlan[pairIndex],
    })
  );

  return {
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    arrangement: resolvedArrangement,
    crossingOverPlan: resolvedPlan,
    pairStates,
    metaphasePairs: buildMetaphasePairs(pairStates, heights),
    meiosisOneCells: buildMeiosisOneCells(pairStates, heights),
    resultCells: buildResultCells(pairStates, heights),
    possibilityCount: getCombinedPossibilityCount(resolvedN, resolvedCrossingOverCount),
    jackpotProbabilityText: formatCrossingOverProbability(
      resolvedN,
      resolvedCrossingOverCount
    ),
  };
}

export function createWorld5CrossingOverRoundState({
  n = 3,
  crossingOverCount = 1,
} = {}) {
  const resolvedN = normalizeN(n);
  const resolvedCrossingOverCount = normalizeCrossingOverCount(
    resolvedN,
    crossingOverCount
  );

  const targetArrangement = createArrangement(resolvedN);
  const currentArrangement = rerollArrangement(resolvedN, targetArrangement);

  const targetPlan = createCrossingOverPlan(resolvedN, resolvedCrossingOverCount);
  const currentPlan = createCrossingOverPlan(resolvedN, resolvedCrossingOverCount);

  const targetScene = buildWorld5CrossingOverScene({
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    arrangement: targetArrangement,
    crossingOverPlan: targetPlan,
  });

  const currentScene = buildWorld5CrossingOverScene({
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    arrangement: currentArrangement,
    crossingOverPlan: currentPlan,
  });

  return {
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    targetArrangement,
    currentArrangement,
    targetCrossingOverPlan: targetPlan,
    currentCrossingOverPlan: currentPlan,
    targetScene,
    currentScene,
    score: 0,
    rearrangeCount: 0,
    jackpotCount: 0,
    lastGain: 0,
    completed: false,
  };
}

export function rerollWorld5CrossingOverState(state) {
  const resolvedN = normalizeN(state?.n ?? 3);
  const resolvedCrossingOverCount = normalizeCrossingOverCount(
    resolvedN,
    state?.crossingOverCount ?? 1
  );

  const nextArrangement = rerollArrangement(resolvedN, state?.currentArrangement);
  const nextPlan = createCrossingOverPlan(resolvedN, resolvedCrossingOverCount);

  const currentScene = buildWorld5CrossingOverScene({
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    arrangement: nextArrangement,
    crossingOverPlan: nextPlan,
  });

  const targetScene =
    state?.targetScene ??
    buildWorld5CrossingOverScene({
      n: resolvedN,
      crossingOverCount: resolvedCrossingOverCount,
    });

  const gain = countLevel7Matches(
    currentScene.resultCells,
    targetScene.resultCells
  );

  const nextScore = (state?.score ?? 0) + gain;
  const nextJackpotCount = (state?.jackpotCount ?? 0) + (gain === 4 ? 1 : 0);

  return {
    ...state,
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    currentArrangement: nextArrangement,
    currentCrossingOverPlan: nextPlan,
    currentScene,
    targetScene,
    rearrangeCount: (state?.rearrangeCount ?? 0) + 1,
    score: nextScore,
    jackpotCount: nextJackpotCount,
    lastGain: gain,
    completed: nextScore >= 12,
  };
}

export function resetWorld5CrossingOverStateForN(state, nextN) {
  return createWorld5CrossingOverRoundState({
    n: nextN,
    crossingOverCount: Math.min(normalizeN(nextN), state?.crossingOverCount ?? 1),
  });
}

export function resetWorld5CrossingOverStateForCrossingOverCount(state, nextCount) {
  return createWorld5CrossingOverRoundState({
    n: state?.n ?? 3,
    crossingOverCount: nextCount,
  });
}

export function getWorld5CrossingOverCountOptions(n) {
  return getCrossingOverOptionsInternal(n);
}

function createFixedArrangement(n) {
  const resolvedN = normalizeN(n);
  return Array.from({ length: resolvedN }, () => 0);
}

function planKey(plan) {
  return JSON.stringify(
    (Array.isArray(plan) ? plan : []).map((item) => ({
      pairIndex: item?.pairIndex ?? null,
      hasCrossingOver: Boolean(item?.hasCrossingOver),
      crossoverArm: item?.crossoverArm ?? null,
    }))
  );
}

function rerollCrossingOverPlan(n, crossingOverCount, previousPlan) {
  const resolvedN = normalizeN(n);
  const resolvedCount = normalizeCrossingOverCount(resolvedN, crossingOverCount);
  let nextPlan = createCrossingOverPlan(resolvedN, resolvedCount);
  let attempts = 0;
  const previousKey = planKey(previousPlan);

  while (planKey(nextPlan) === previousKey && attempts < 8) {
    nextPlan = createCrossingOverPlan(resolvedN, resolvedCount);
    attempts += 1;
  }

  return nextPlan;
}

export function createWorld5CrossingOverOnlyRoundState({
  n = 3,
  crossingOverCount = 1,
} = {}) {
  const resolvedN = normalizeN(n);
  const resolvedCrossingOverCount = normalizeCrossingOverCount(resolvedN, crossingOverCount);
  const fixedArrangement = createFixedArrangement(resolvedN);

  const targetPlan = createCrossingOverPlan(resolvedN, resolvedCrossingOverCount);
  const currentPlan = rerollCrossingOverPlan(
    resolvedN,
    resolvedCrossingOverCount,
    targetPlan
  );

  const targetSceneBase = buildWorld5CrossingOverScene({
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    arrangement: fixedArrangement,
    crossingOverPlan: targetPlan,
  });

  const currentSceneBase = buildWorld5CrossingOverScene({
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    arrangement: fixedArrangement,
    crossingOverPlan: currentPlan,
  });

  const possibilityCount = getCrossingOverOnlyPossibilityCount(
    resolvedN,
    resolvedCrossingOverCount
  );
  const probabilityText = formatCrossingOverProbability(
    resolvedN,
    resolvedCrossingOverCount,
    { includeArrangement: false }
  );

  return {
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    fixedArrangement,
    targetCrossingOverPlan: targetPlan,
    currentCrossingOverPlan: currentPlan,
    targetScene: {
      ...targetSceneBase,
      possibilityCount,
      jackpotProbabilityText: probabilityText,
    },
    currentScene: {
      ...currentSceneBase,
      possibilityCount,
      jackpotProbabilityText: probabilityText,
    },
    score: 0,
    rerollCount: 0,
    jackpotCount: 0,
    lastGain: 0,
    completed: false,
  };
}

export function rerollWorld5CrossingOverOnlyState(state) {
  const resolvedN = normalizeN(state?.n ?? 3);
  const resolvedCrossingOverCount = normalizeCrossingOverCount(
    resolvedN,
    state?.crossingOverCount ?? 1
  );

  const fixedArrangement = Array.isArray(state?.fixedArrangement)
    ? state.fixedArrangement.slice(0, resolvedN)
    : createFixedArrangement(resolvedN);

  const nextPlan = rerollCrossingOverPlan(
    resolvedN,
    resolvedCrossingOverCount,
    state?.currentCrossingOverPlan
  );

  const currentSceneBase = buildWorld5CrossingOverScene({
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    arrangement: fixedArrangement,
    crossingOverPlan: nextPlan,
  });

  const targetSceneBase =
    state?.targetScene ??
    buildWorld5CrossingOverScene({
      n: resolvedN,
      crossingOverCount: resolvedCrossingOverCount,
      arrangement: fixedArrangement,
      crossingOverPlan: createCrossingOverPlan(resolvedN, resolvedCrossingOverCount),
    });

  const possibilityCount = getCrossingOverOnlyPossibilityCount(
    resolvedN,
    resolvedCrossingOverCount
  );
  const probabilityText = formatCrossingOverProbability(
    resolvedN,
    resolvedCrossingOverCount,
    { includeArrangement: false }
  );

  const currentScene = {
    ...currentSceneBase,
    possibilityCount,
    jackpotProbabilityText: probabilityText,
  };

  const targetScene = {
    ...targetSceneBase,
    possibilityCount,
    jackpotProbabilityText: probabilityText,
  };

  const gain = countLevel7Matches(currentScene.resultCells, targetScene.resultCells);
  const nextScore = (state?.score ?? 0) + gain;
  const nextJackpotCount = (state?.jackpotCount ?? 0) + (gain === 4 ? 1 : 0);

  return {
    ...state,
    n: resolvedN,
    crossingOverCount: resolvedCrossingOverCount,
    fixedArrangement,
    currentCrossingOverPlan: nextPlan,
    currentScene,
    targetScene,
    rerollCount: (state?.rerollCount ?? 0) + 1,
    score: nextScore,
    jackpotCount: nextJackpotCount,
    lastGain: gain,
    completed: nextScore >= 12,
  };
}

export function resetWorld5CrossingOverOnlyStateForN(state, nextN) {
  return createWorld5CrossingOverOnlyRoundState({
    n: nextN,
    crossingOverCount: Math.min(normalizeN(nextN), state?.crossingOverCount ?? 1),
  });
}

export function resetWorld5CrossingOverOnlyStateForCrossingOverCount(state, nextCount) {
  return createWorld5CrossingOverOnlyRoundState({
    n: state?.n ?? 3,
    crossingOverCount: nextCount,
  });
}
