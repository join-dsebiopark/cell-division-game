const DEFAULT_CENTROMERE_RATIO = 0.42;

const LENGTH_PRESETS = {
  2: [176, 126],
  3: [184, 144, 108],
  4: [192, 156, 126, 98],
};

const STAGE_LABELS = {
  p0: { zh: "前期（有絲分裂）", en: "Prophase (mitosis)" },
  m0: { zh: "中期（有絲分裂）", en: "Metaphase (mitosis)" },
  p1: { zh: "前期 I", en: "Prophase I" },
  m1: { zh: "中期 I", en: "Metaphase I" },
};

function shuffle(array) {
  const cloned = [...array];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizePairCount(pairCount) {
  return [2, 3, 4].includes(pairCount) ? pairCount : 3;
}

function normalizeStageId(stageId) {
  return STAGE_LABELS[stageId] ? stageId : "p0";
}

function getP0ChromosomeSlots(pairCount) {
  if (pairCount === 2) {
    return [
      { xRatio: 0.24, yRatio: 0.38, rotation: -18 },
      { xRatio: 0.42, yRatio: 0.56, rotation: 16 },
      { xRatio: 0.68, yRatio: 0.38, rotation: -10 },
      { xRatio: 0.82, yRatio: 0.55, rotation: 18 },
    ];
  }

  if (pairCount === 4) {
    return [
      { xRatio: 0.15, yRatio: 0.37, rotation: -18 },
      { xRatio: 0.27, yRatio: 0.56, rotation: 14 },
      { xRatio: 0.39, yRatio: 0.39, rotation: -9 },
      { xRatio: 0.52, yRatio: 0.55, rotation: 18 },
      { xRatio: 0.66, yRatio: 0.38, rotation: -12 },
      { xRatio: 0.79, yRatio: 0.56, rotation: 10 },
      { xRatio: 0.89, yRatio: 0.37, rotation: -16 },
      { xRatio: 0.46, yRatio: 0.49, rotation: 8 },
    ];
  }

  return [
    { xRatio: 0.16, yRatio: 0.38, rotation: -18 },
    { xRatio: 0.33, yRatio: 0.56, rotation: 16 },
    { xRatio: 0.51, yRatio: 0.39, rotation: -10 },
    { xRatio: 0.68, yRatio: 0.56, rotation: 18 },
    { xRatio: 0.83, yRatio: 0.38, rotation: -14 },
    { xRatio: 0.44, yRatio: 0.49, rotation: 10 },
  ];
}

function assignSeparatedHomologSlots(slots, pairCount) {
  const resolvedSlots = shuffle(slots).slice(0, pairCount * 2);
  const firstHalf = resolvedSlots.slice(0, pairCount);
  const secondHalf = resolvedSlots.slice(pairCount, pairCount * 2);

  return Array.from({ length: pairCount }, (_, index) => {
    const swapSides = Math.random() < 0.5;
    const leftLikeSlot = firstHalf[index];
    const rightLikeSlot = secondHalf[index];

    return {
      maternal: swapSides ? rightLikeSlot : leftLikeSlot,
      paternal: swapSides ? leftLikeSlot : rightLikeSlot,
    };
  });
}

function generateP0Placements(pairCount) {
  const slots = getP0ChromosomeSlots(pairCount).map((slot) => ({
    xRatio: slot.xRatio + randomBetween(-0.015, 0.015),
    yRatio: slot.yRatio + randomBetween(-0.025, 0.025),
    rotation: slot.rotation + randomBetween(-5, 5),
  }));

  return assignSeparatedHomologSlots(slots, pairCount);
}

function generateM0Placements(pairCount) {
  const totalChromosomes = pairCount * 2;
  const xStart = 0.18;
  const xEnd = 0.82;
  const positions = Array.from({ length: totalChromosomes }, (_, index) => ({
    xRatio:
      totalChromosomes === 1
        ? 0.5
        : xStart + ((xEnd - xStart) * index) / Math.max(1, totalChromosomes - 1),
    yRatio: 0.54 + randomBetween(-0.012, 0.012),
    rotation: randomBetween(-4, 4),
  }));

  const shuffledIndices = shuffle([...Array(totalChromosomes)].map((_, index) => index));
  const leftIndices = shuffledIndices.slice(0, pairCount);
  const rightIndices = shuffledIndices.slice(pairCount, totalChromosomes);

  return Array.from({ length: pairCount }, (_, index) => {
    const swapSides = Math.random() < 0.5;
    const firstSlot = positions[leftIndices[index]];
    const secondSlot = positions[rightIndices[index]];

    return {
      maternal: swapSides ? secondSlot : firstSlot,
      paternal: swapSides ? firstSlot : secondSlot,
    };
  });
}

function generateP1Placements(pairCount) {
  const pairCenters = [];
  const columns = pairCount <= 2 ? pairCount : 2;

  for (let i = 0; i < pairCount; i += 1) {
    const col = i % columns;
    const row = Math.floor(i / columns);

    const centerX = 0.2 + col * (0.6 / Math.max(1, columns - 1));
    const centerY = pairCount <= 2 ? 0.5 : 0.34 + row * 0.3;

    pairCenters.push({
      xRatio: centerX + randomBetween(-0.03, 0.03),
      yRatio: centerY + randomBetween(-0.05, 0.05),
    });
  }

  const shuffledCenters = shuffle(pairCenters);

  return shuffledCenters.map((center) => {
    const pairRotation = randomBetween(-24, 24);
    const halfGap = 0.028;

    return {
      maternal: {
        xRatio: center.xRatio - halfGap,
        yRatio: center.yRatio,
        rotation: pairRotation,
      },
      paternal: {
        xRatio: center.xRatio + halfGap,
        yRatio: center.yRatio,
        rotation: pairRotation,
      },
    };
  });
}

function generateM1Placements(pairCount) {
  const order = shuffle([...Array(pairCount)].map((_, index) => index));
  const xStart = 0.18;
  const xEnd = 0.82;

  const placements = Array.from({ length: pairCount }, () => ({
    maternal: null,
    paternal: null,
  }));

  order.forEach((pairIndex, orderIndex) => {
    const centerX =
      pairCount === 1
        ? 0.5
        : xStart + ((xEnd - xStart) * orderIndex) / Math.max(1, pairCount - 1);

    placements[pairIndex] = {
      maternal: {
        xRatio: centerX - 0.024,
        yRatio: 0.54,
        rotation: 0,
      },
      paternal: {
        xRatio: centerX + 0.024,
        yRatio: 0.54,
        rotation: 0,
      },
    };
  });

  return placements;
}

export function getWorld5LengthPresets(pairCount = 3) {
  return [...(LENGTH_PRESETS[normalizePairCount(pairCount)] ?? LENGTH_PRESETS[3])];
}

export function createChromatid({
  id,
  parentalOrigin = "maternal",
  exchangedArm = null,
  overlays = [],
} = {}) {
  return {
    id,
    parentalOrigin,
    exchangedArm,
    overlays: Array.isArray(overlays) ? [...overlays] : [],
  };
}

export function createSingleChromosome({
  id,
  homologGroup = 1,
  parentalOrigin = "maternal",
  displayHeight = 160,
  centromereRatio = DEFAULT_CENTROMERE_RATIO,
  exchangedArm = null,
} = {}) {
  return {
    id,
    homologGroup,
    parentalOrigin,
    replicated: false,
    centromereRatio,
    displayHeight,
    exchangedArm,
  };
}

export function createDyadChromosome({
  id,
  homologGroup = 1,
  parentalOrigin = "maternal",
  displayHeight = 160,
  centromereRatio = DEFAULT_CENTROMERE_RATIO,
  sisterChromatids,
} = {}) {
  const resolvedSisterChromatids =
    Array.isArray(sisterChromatids) && sisterChromatids.length === 2
      ? sisterChromatids.map((chromatid, index) =>
          createChromatid({
            id: chromatid?.id ?? `${id}-c${index + 1}`,
            parentalOrigin: chromatid?.parentalOrigin ?? parentalOrigin,
            exchangedArm: chromatid?.exchangedArm ?? null,
            overlays: chromatid?.overlays ?? [],
          })
        )
      : [
          createChromatid({
            id: `${id}-c1`,
            parentalOrigin,
            exchangedArm: null,
          }),
          createChromatid({
            id: `${id}-c2`,
            parentalOrigin,
            exchangedArm: null,
          }),
        ];

  return {
    id,
    homologGroup,
    parentalOrigin,
    replicated: true,
    centromereRatio,
    displayHeight,
    sisterChromatids: resolvedSisterChromatids,
  };
}

export function createChromosome({
  id,
  homologGroup = 1,
  parentalOrigin = "maternal",
  replicated = true,
  centromereRatio = DEFAULT_CENTROMERE_RATIO,
  displayHeight = 160,
  exchangedArm = null,
  recombinant = false,
  sisterChromatids,
} = {}) {
  const resolvedExchangedArm = exchangedArm ?? (recombinant ? "lower" : null);

  if (replicated === false) {
    return createSingleChromosome({
      id,
      homologGroup,
      parentalOrigin,
      displayHeight,
      centromereRatio,
      exchangedArm: resolvedExchangedArm,
    });
  }

  return createDyadChromosome({
    id,
    homologGroup,
    parentalOrigin,
    displayHeight,
    centromereRatio,
    sisterChromatids:
      Array.isArray(sisterChromatids) && sisterChromatids.length === 2
        ? sisterChromatids
        : [
            {
              id: `${id}-c1`,
              parentalOrigin,
              exchangedArm: null,
            },
            {
              id: `${id}-c2`,
              parentalOrigin,
              exchangedArm: resolvedExchangedArm,
            },
          ],
  });
}

export function createHomologousPair({
  pairId = 1,
  replicated = true,
  centromereRatio = DEFAULT_CENTROMERE_RATIO,
  displayHeight = 160,
} = {}) {
  return {
    pairId,
    maternal: createChromosome({
      id: `pair-${pairId}-maternal`,
      homologGroup: pairId,
      parentalOrigin: "maternal",
      replicated,
      centromereRatio,
      displayHeight,
    }),
    paternal: createChromosome({
      id: `pair-${pairId}-paternal`,
      homologGroup: pairId,
      parentalOrigin: "paternal",
      replicated,
      centromereRatio,
      displayHeight,
    }),
  };
}

export function createWorld5DiagramState({
  stageId = "p1",
  pairCount = 2,
  placements,
  replicated = true,
  cellType = "generic",
  displayHeights,
} = {}) {
  const resolvedStageId = normalizeStageId(stageId);
  const resolvedPairCount = normalizePairCount(pairCount);

  const heights =
    Array.isArray(displayHeights) && displayHeights.length === resolvedPairCount
      ? displayHeights
      : LENGTH_PRESETS[resolvedPairCount] ?? Array.from({ length: resolvedPairCount }, () => 160);

  const pairs = Array.from({ length: resolvedPairCount }, (_, index) =>
    createHomologousPair({
      pairId: index + 1,
      replicated,
      displayHeight: heights[index],
      centromereRatio: randomBetween(0.38, 0.46),
    })
  );

  let resolvedPlacements = placements;
  if (!resolvedPlacements) {
    if (resolvedStageId === "p0") {
      resolvedPlacements = generateP0Placements(resolvedPairCount);
    } else if (resolvedStageId === "m0") {
      resolvedPlacements = generateM0Placements(resolvedPairCount);
    } else if (resolvedStageId === "p1") {
      resolvedPlacements = generateP1Placements(resolvedPairCount);
    } else if (resolvedStageId === "m1") {
      resolvedPlacements = generateM1Placements(resolvedPairCount);
    } else {
      resolvedPlacements = generateP1Placements(resolvedPairCount);
    }
  }

  return {
    stageId: resolvedStageId,
    pairCount: resolvedPairCount,
    replicated,
    cellType,
    label: STAGE_LABELS[resolvedStageId],
    pairs,
    placements: deepClone(resolvedPlacements),
  };
}

export function cloneWorld5DiagramState(state) {
  return deepClone(state);
}
