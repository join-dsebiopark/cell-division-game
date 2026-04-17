const STAGE_SEQUENCE = ["p0", "m0", "a0", "p1", "m1", "a1", "p2", "m2", "a2", "gamete"];

const STAGE_LABELS = {
  p0: { zh: "前期（有絲分裂）", en: "Prophase (mitosis)" },
  m0: { zh: "中期（有絲分裂）", en: "Metaphase (mitosis)" },
  a0: { zh: "後期（有絲分裂）", en: "Anaphase (mitosis)" },
  p1: { zh: "前期 I", en: "Prophase I" },
  m1: { zh: "中期 I", en: "Metaphase I" },
  a1: { zh: "後期 I", en: "Anaphase I" },
  p2: { zh: "前期 II", en: "Prophase II" },
  m2: { zh: "中期 II", en: "Metaphase II" },
  a2: { zh: "後期 II", en: "Anaphase II" },
  gamete: { zh: "Gamete", en: "Gamete" },
};

const LENGTH_PRESETS = {
  1: [176],
  2: [176, 126],
  3: [184, 144, 108],
  4: [192, 156, 126, 98],
};

function shuffle(array) {
  const cloned = [...array];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
}

function randomChoice(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function makeChromosomeGlyphData({ pairIndex, side, replicated, height }) {
  const colorKey = side === "maternal" ? "maternal" : "paternal";

  return {
    id: `pair${pairIndex + 1}-${side}-${replicated ? "rep" : "single"}-${height}`,
    homologGroup: pairIndex + 1,
    parentalOrigin: side,
    replicated,
    centromereRatio: 0.42,
    displayHeight: height,
    chromatids: replicated
      ? [
          {
            id: `pair${pairIndex + 1}-${side}-a`,
            colorKey,
            overlays: [],
          },
          {
            id: `pair${pairIndex + 1}-${side}-b`,
            colorKey,
            overlays: [],
          },
        ]
      : [
          {
            id: `pair${pairIndex + 1}-${side}-a`,
            colorKey,
            overlays: [],
          },
        ],
  };
}

function makeCell({ id, x, y, width, height, kind = "cell", faded = false, label = "" }) {
  return {
    id,
    kind,
    x,
    y,
    width,
    height,
    faded,
    label,
    chromosomes: [],
  };
}

function getStageCountingSpec(n, stage) {
  switch (stage) {
    case "p0":
    case "m0":
      return {
        chromosome: 2 * n,
        sisterChromatid: 4 * n,
        homologousPair: n,
        askHomologousPair: true,
      };

    case "a0":
      return {
        chromosome: 4 * n,
        sisterChromatid: 0,
        homologousPair: n,
        askHomologousPair: true,
      };

    case "p1":
    case "m1":
    case "a1":
      return {
        chromosome: 2 * n,
        sisterChromatid: 4 * n,
        homologousPair: n,
        askHomologousPair: true,
      };

    case "p2":
    case "m2":
      return {
        chromosome: n,
        sisterChromatid: 2 * n,
        homologousPair: 0,
        askHomologousPair: true,
      };

    case "a2":
      return {
        chromosome: 2 * n,
        sisterChromatid: 0,
        homologousPair: 0,
        askHomologousPair: true,
      };

    case "gamete":
      return {
        chromosome: n,
        sisterChromatid: 0,
        homologousPair: 0,
        askHomologousPair: true,
      };

    default:
      return {
        chromosome: 0,
        sisterChromatid: 0,
        homologousPair: 0,
        askHomologousPair: true,
      };
  }
}

function buildM1Arrangement(n) {
  return {
    order: shuffle([...Array(n)].map((_, index) => index)),
    orientations: [...Array(n)].map(() => randomChoice([0, 1])),
  };
}

function buildMeiosisIDaughterSides(n, arrangement) {
  const cellA = [];
  const cellB = [];

  for (let pairIndex = 0; pairIndex < n; pairIndex += 1) {
    const orientation = arrangement.orientations[pairIndex];
    if (orientation === 0) {
      cellA.push({ pairIndex, side: "maternal" });
      cellB.push({ pairIndex, side: "paternal" });
    } else {
      cellA.push({ pairIndex, side: "paternal" });
      cellB.push({ pairIndex, side: "maternal" });
    }
  }

  return { cellA, cellB };
}

function addEquatorLine(cell) {
  cell.overlay = {
    type: "equator",
    yRatio: 0.5,
  };
  return cell;
}

function buildP0Scene(n, heights) {
  const cell = makeCell({
    id: "p0-cell",
    x: 90,
    y: 46,
    width: 620,
    height: 320,
  });

  const chromosomes = [];
  for (let pairIndex = 0; pairIndex < n; pairIndex += 1) {
    chromosomes.push({ pairIndex, side: "maternal" });
    chromosomes.push({ pairIndex, side: "paternal" });
  }

  const shuffled = shuffle(chromosomes);
  const columns = n <= 2 ? 2 : 4;

  shuffled.forEach((item, index) => {
    const row = Math.floor(index / columns);
    const col = index % columns;
    const xRatio = 0.18 + col * (0.64 / Math.max(1, columns - 1));
    const yRatio = 0.26 + row * 0.34;

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: true,
        height: heights[item.pairIndex] * 0.72,
      }),
      xRatio,
      yRatio,
      rotation: -22 + Math.random() * 44,
    });
  });

  return [cell];
}

function buildM0Scene(n, heights) {
  const cell = addEquatorLine(
    makeCell({
      id: "m0-cell",
      x: 90,
      y: 46,
      width: 620,
      height: 320,
    })
  );

  const chromosomes = [];
  for (let pairIndex = 0; pairIndex < n; pairIndex += 1) {
    chromosomes.push({ pairIndex, side: "maternal" });
    chromosomes.push({ pairIndex, side: "paternal" });
  }

  const shuffled = shuffle(chromosomes);
  const count = shuffled.length;

  shuffled.forEach((item, index) => {
    const xRatio = count === 1 ? 0.5 : 0.14 + (0.72 * index) / (count - 1);

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: true,
        height: heights[item.pairIndex] * 0.66,
      }),
      xRatio,
      yRatio: 0.5,
      rotation: 0,
    });
  });

  return [cell];
}

function buildA0Scene(n, heights) {
  const cell = makeCell({
    id: "a0-cell",
    x: 90,
    y: 46,
    width: 620,
    height: 320,
  });

  const leftItems = [];
  const rightItems = [];

  for (let pairIndex = 0; pairIndex < n; pairIndex += 1) {
    leftItems.push({ pairIndex, side: "maternal" });
    leftItems.push({ pairIndex, side: "paternal" });
    rightItems.push({ pairIndex, side: "maternal" });
    rightItems.push({ pairIndex, side: "paternal" });
  }

  leftItems.forEach((item, index) => {
    const yRatio =
      leftItems.length === 1 ? 0.5 : 0.18 + (0.64 * index) / (leftItems.length - 1);

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: false,
        height: heights[item.pairIndex] * 0.56,
      }),
      xRatio: 0.24,
      yRatio,
      rotation: -28,
    });
  });

  rightItems.forEach((item, index) => {
    const yRatio =
      rightItems.length === 1 ? 0.5 : 0.18 + (0.64 * index) / (rightItems.length - 1);

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: false,
        height: heights[item.pairIndex] * 0.56,
      }),
      xRatio: 0.76,
      yRatio,
      rotation: 28,
    });
  });

  return [cell];
}

function buildP1Scene(n, heights) {
  const cell = makeCell({
    id: "p1-cell",
    x: 90,
    y: 46,
    width: 620,
    height: 320,
  });

  const centers = [];
  const columns = n <= 2 ? 2 : 4;
  for (let i = 0; i < n; i += 1) {
    const col = i % columns;
    const row = Math.floor(i / columns);
    centers.push({
      xRatio: 0.2 + col * (0.6 / Math.max(1, columns - 1)),
      yRatio: n <= 2 ? 0.5 : 0.32 + row * 0.28,
    });
  }

  shuffle(centers).forEach((center, pairIndex) => {
    const rotation = -18 + Math.random() * 36;

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex,
        side: "maternal",
        replicated: true,
        height: heights[pairIndex] * 0.68,
      }),
      xRatio: center.xRatio - 0.025,
      yRatio: center.yRatio,
      rotation,
    });

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex,
        side: "paternal",
        replicated: true,
        height: heights[pairIndex] * 0.68,
      }),
      xRatio: center.xRatio + 0.025,
      yRatio: center.yRatio,
      rotation,
    });
  });

  return [cell];
}

function buildM1Scene(n, heights, arrangement) {
  const cell = addEquatorLine(
    makeCell({
      id: "m1-cell",
      x: 90,
      y: 46,
      width: 620,
      height: 320,
    })
  );

  arrangement.order.forEach((pairIndex, orderIndex) => {
    const centerX =
      n === 1 ? 0.5 : 0.18 + (0.64 * orderIndex) / Math.max(1, n - 1);

    const orientation = arrangement.orientations[pairIndex];
    const leftSide = orientation === 0 ? "maternal" : "paternal";
    const rightSide = orientation === 0 ? "paternal" : "maternal";

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex,
        side: leftSide,
        replicated: true,
        height: heights[pairIndex] * 0.62,
      }),
      xRatio: centerX - 0.02,
      yRatio: 0.5,
      rotation: 0,
    });

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex,
        side: rightSide,
        replicated: true,
        height: heights[pairIndex] * 0.62,
      }),
      xRatio: centerX + 0.02,
      yRatio: 0.5,
      rotation: 0,
    });
  });

  return [cell];
}

function buildA1Scene(n, heights, arrangement) {
  const cell = makeCell({
    id: "a1-cell",
    x: 90,
    y: 46,
    width: 620,
    height: 320,
  });

  const { cellA, cellB } = buildMeiosisIDaughterSides(n, arrangement);

  cellA.forEach((item, index) => {
    const yRatio = cellA.length === 1 ? 0.5 : 0.18 + (0.64 * index) / (cellA.length - 1);

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: true,
        height: heights[item.pairIndex] * 0.62,
      }),
      xRatio: 0.26,
      yRatio,
      rotation: -24,
    });
  });

  cellB.forEach((item, index) => {
    const yRatio = cellB.length === 1 ? 0.5 : 0.18 + (0.64 * index) / (cellB.length - 1);

    cell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: true,
        height: heights[item.pairIndex] * 0.62,
      }),
      xRatio: 0.74,
      yRatio,
      rotation: 24,
    });
  });

  return [cell];
}

function buildP2Scene(n, heights, arrangement) {
  const { cellA, cellB } = buildMeiosisIDaughterSides(n, arrangement);

  const leftCell = makeCell({
    id: "p2-cell-a",
    x: 70,
    y: 86,
    width: 280,
    height: 240,
  });

  const rightCell = makeCell({
    id: "p2-cell-b",
    x: 450,
    y: 86,
    width: 280,
    height: 240,
  });

  cellA.forEach((item, index) => {
    const columns = n <= 2 ? 2 : 3;
    const row = Math.floor(index / columns);
    const col = index % columns;

    leftCell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: true,
        height: heights[item.pairIndex] * 0.54,
      }),
      xRatio: 0.22 + col * (0.52 / Math.max(1, columns - 1)),
      yRatio: 0.3 + row * 0.28,
      rotation: -14 + Math.random() * 28,
    });
  });

  cellB.forEach((item, index) => {
    const columns = n <= 2 ? 2 : 3;
    const row = Math.floor(index / columns);
    const col = index % columns;

    rightCell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: true,
        height: heights[item.pairIndex] * 0.54,
      }),
      xRatio: 0.22 + col * (0.52 / Math.max(1, columns - 1)),
      yRatio: 0.3 + row * 0.28,
      rotation: -14 + Math.random() * 28,
    });
  });

  return [leftCell, rightCell];
}

function buildM2Scene(n, heights, arrangement) {
  const { cellA, cellB } = buildMeiosisIDaughterSides(n, arrangement);

  const leftCell = addEquatorLine(
    makeCell({
      id: "m2-cell-a",
      x: 70,
      y: 86,
      width: 280,
      height: 240,
    })
  );

  const rightCell = addEquatorLine(
    makeCell({
      id: "m2-cell-b",
      x: 450,
      y: 86,
      width: 280,
      height: 240,
    })
  );

  cellA.forEach((item, index) => {
    const xRatio = n === 1 ? 0.5 : 0.2 + (0.6 * index) / Math.max(1, n - 1);

    leftCell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: true,
        height: heights[item.pairIndex] * 0.48,
      }),
      xRatio,
      yRatio: 0.5,
      rotation: 0,
    });
  });

  cellB.forEach((item, index) => {
    const xRatio = n === 1 ? 0.5 : 0.2 + (0.6 * index) / Math.max(1, n - 1);

    rightCell.chromosomes.push({
      chromosome: makeChromosomeGlyphData({
        pairIndex: item.pairIndex,
        side: item.side,
        replicated: true,
        height: heights[item.pairIndex] * 0.48,
      }),
      xRatio,
      yRatio: 0.5,
      rotation: 0,
    });
  });

  return [leftCell, rightCell];
}

function buildA2Scene(n, heights, arrangement) {
  const { cellA, cellB } = buildMeiosisIDaughterSides(n, arrangement);

  const leftCell = makeCell({
    id: "a2-cell-a",
    x: 70,
    y: 86,
    width: 280,
    height: 240,
  });

  const rightCell = makeCell({
    id: "a2-cell-b",
    x: 450,
    y: 86,
    width: 280,
    height: 240,
  });

  const buildSeparatedChromosomes = (targetCell, chromosomeSet, xLeft, xRight) => {
    chromosomeSet.forEach((item, index) => {
      const yRatio = chromosomeSet.length === 1 ? 0.5 : 0.18 + (0.64 * index) / (chromosomeSet.length - 1);

      targetCell.chromosomes.push({
        chromosome: makeChromosomeGlyphData({
          pairIndex: item.pairIndex,
          side: item.side,
          replicated: false,
          height: heights[item.pairIndex] * 0.44,
        }),
        xRatio: xLeft,
        yRatio,
        rotation: -20,
      });

      targetCell.chromosomes.push({
        chromosome: makeChromosomeGlyphData({
          pairIndex: item.pairIndex,
          side: item.side,
          replicated: false,
          height: heights[item.pairIndex] * 0.44,
        }),
        xRatio: xRight,
        yRatio,
        rotation: 20,
      });
    });
  };

  buildSeparatedChromosomes(leftCell, cellA, 0.24, 0.76);
  buildSeparatedChromosomes(rightCell, cellB, 0.24, 0.76);

  return [leftCell, rightCell];
}

function buildGameteScene(n, heights, arrangement, sex, eggIndex) {
  const { cellA, cellB } = buildMeiosisIDaughterSides(n, arrangement);

  const daughterSets = [cellA, cellA, cellB, cellB];

  if (sex === "male") {
    return daughterSets.map((set, index) => {
      const cell = makeCell({
        id: `sperm-${index + 1}`,
        x: 10 + index * 195,
        y: 80,
        width: 220,
        height: 180,
        kind: "sperm",
        label: `sperm ${index + 1}`,
      });

      set.forEach((item, chrIndex) => {
        const count = set.length;

        const xRatio =
          count === 1
            ? 0.5
            : count === 2
            ? [0.42, 0.58][chrIndex]
            : count === 3
            ? [0.36, 0.5, 0.64][chrIndex]
            : [0.31, 0.44, 0.56, 0.69][chrIndex];

        cell.chromosomes.push({
          chromosome: makeChromosomeGlyphData({
            pairIndex: item.pairIndex,
            side: item.side,
            replicated: false,
            height: heights[item.pairIndex] * 0.27,
          }),
          xRatio,
          yRatio: 0.45,
          rotation: 0,
        });
      });

      return cell;
    });
  }

  return daughterSets.map((set, index) => {
    const isEgg = index === eggIndex;

    const cell = makeCell({
      id: `female-gamete-${index + 1}`,
      x: isEgg ? 280 : index === 0 ? 40 : index === 1 ? 150 : 580,
      y: isEgg ? 100 : index === 0 ? 70 : index === 1 ? 260 : 170,
      width: isEgg ? 180 : 110,
      height: isEgg ? 180 : 92,
      kind: isEgg ? "egg" : "polar-body",
      faded: !isEgg,
      label: isEgg ? "egg" : "polar body",
    });

    set.forEach((item, chrIndex) => {
      const count = set.length;

      const xRatio =
        count === 1
          ? 0.5
          : count === 2
          ? [0.38, 0.62][chrIndex]
          : count === 3
          ? [0.3, 0.5, 0.7][chrIndex]
          : [0.24, 0.41, 0.59, 0.76][chrIndex];

      cell.chromosomes.push({
        chromosome: makeChromosomeGlyphData({
          pairIndex: item.pairIndex,
          side: item.side,
          replicated: false,
          height: heights[item.pairIndex] * (isEgg ? 0.3 : 0.18),
        }),
        xRatio,
        yRatio: isEgg ? 0.42 : 0.44,
        rotation: 0,
      });
    });

    return cell;
  });
}

function buildStageCells(stage, n, heights, arrangement, sex, eggIndex) {
  switch (stage) {
    case "p0":
      return buildP0Scene(n, heights);
    case "m0":
      return buildM0Scene(n, heights);
    case "a0":
      return buildA0Scene(n, heights);
    case "p1":
      return buildP1Scene(n, heights);
    case "m1":
      return buildM1Scene(n, heights, arrangement);
    case "a1":
      return buildA1Scene(n, heights, arrangement);
    case "p2":
      return buildP2Scene(n, heights, arrangement);
    case "m2":
      return buildM2Scene(n, heights, arrangement);
    case "a2":
      return buildA2Scene(n, heights, arrangement);
    case "gamete":
      return buildGameteScene(n, heights, arrangement, sex, eggIndex);
    default:
      return [];
  }
}

export function createCycleSession({
  n = 2,
  sex = "male",
  arrangement = buildM1Arrangement(n),
  eggIndex = 0,
} = {}) {
  const resolvedN = [1, 2, 3, 4].includes(n) ? n : 2;
  const resolvedSex = sex === "female" ? "female" : "male";
  const heights = LENGTH_PRESETS[resolvedN];

  const stages = STAGE_SEQUENCE.map((stageId) => ({
    id: stageId,
    label: STAGE_LABELS[stageId],
    counts: getStageCountingSpec(resolvedN, stageId),
    cells: buildStageCells(stageId, resolvedN, heights, arrangement, resolvedSex, eggIndex),
    showRearrange: stageId === "m1",
  }));

  return {
    n: resolvedN,
    sex: resolvedSex,
    stages,
  };
}

export function createRandomEggIndex() {
  return Math.floor(Math.random() * 4);
}

export function createM1Arrangement(n) {
  return buildM1Arrangement(n);
}

export const WORLD5_CYCLE_STAGE_SEQUENCE = STAGE_SEQUENCE;