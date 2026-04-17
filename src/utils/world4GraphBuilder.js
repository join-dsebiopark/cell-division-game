/**
 * World 4 coordinate contract
 *
 * Canonical coordinate system:
 * - All World 4 graph positions use canonical graph x in [0,1].
 * - renderedGraphModel.segments[].xStart / xEnd are canonical graph x.
 * - render.dashedXs and render.paths also use the same canonical graph x.
 *
 * Rules:
 * - This file is the source of truth for rendered graph geometry.
 * - Other layers must consume these x values directly.
 * - Do not create a second normalized / extent-based coordinate system for marker display.
 */

import {
  WORLD4_GRAPH_TEMPLATE_IDS,
  getWorld4GraphTemplate,
} from "../data/world4/world4GraphTemplates";

function round4(value) {
  return Number(value.toFixed(4));
}

function getSafeCycleCount(level) {
  const raw = Number(level?.cycleCount ?? 1);
  if (!Number.isFinite(raw) || raw < 1) return 1;
  return Math.max(1, Math.floor(raw));
}

function getRenderPadding(renderDefaults = {}) {
  const leftPadding = Number(renderDefaults.leftPadding ?? 0.04);
  const rightPadding = Number(renderDefaults.rightPadding ?? 0.04);
  const usableWidth = 1 - leftPadding - rightPadding;

  return {
    leftPadding,
    rightPadding,
    usableWidth: usableWidth > 0 ? usableWidth : 0.92,
  };
}

function buildCellCycleSegments(template, cycleCount) {
  const { leftPadding, usableWidth } = getRenderPadding(template.renderDefaults);
  const baseSegments = template.baseSegments || [];

  const widthSegments = baseSegments.filter((segment) => Number(segment.relativeWidth || 0) > 0);
  const totalRelativeWidth = widthSegments.reduce(
    (sum, segment) => sum + Number(segment.relativeWidth || 0),
    0
  );

  const oneCycleWidth = usableWidth / cycleCount;
  const segments = [];

  for (let cycleIndex = 1; cycleIndex <= cycleCount; cycleIndex += 1) {
    const cycleStart = leftPadding + (cycleIndex - 1) * oneCycleWidth;
    let localCursor = 0;

    widthSegments.forEach((segment) => {
      const normalizedWidth =
        totalRelativeWidth > 0
          ? Number(segment.relativeWidth || 0) / totalRelativeWidth
          : 0;

      const segmentWidth = oneCycleWidth * normalizedWidth;
      const xStart = cycleStart + localCursor;
      const xEnd = xStart + segmentWidth;

      segments.push({
        id: `cc${cycleIndex}_${segment.semanticId}`,
        graphTemplateId: template.id,
        cycleIndex,
        semanticId: segment.semanticId,
        labelZh: `${segment.labelZh}-${cycleIndex}`,
        labelEn: `${segment.labelEn}-${cycleIndex}`,
        shortLabelZh: segment.labelZh,
        shortLabelEn: segment.labelEn,
        xStart: round4(xStart),
        xEnd: round4(xEnd),
        category: segment.category,
      });

      localCursor += segmentWidth;
    });

    const cSegment = baseSegments.find((segment) => segment.semanticId === "c");
    const cX = cycleStart + oneCycleWidth;

    if (cSegment) {
      segments.push({
        id: `cc${cycleIndex}_c`,
        graphTemplateId: template.id,
        cycleIndex,
        semanticId: "c",
        labelZh: `${cSegment.labelZh}-${cycleIndex}`,
        labelEn: `${cSegment.labelEn}-${cycleIndex}`,
        shortLabelZh: cSegment.labelZh,
        shortLabelEn: cSegment.labelEn,
        xStart: round4(cX),
        xEnd: round4(cX),
        category: cSegment.category,
      });
    }
  }

  return segments;
}

function buildCellCycleRender(renderedGraphModel) {
  const segments = renderedGraphModel.segments || [];
  const renderDefaults = renderedGraphModel.renderDefaults || {};

  const y1C = Number(renderDefaults.y1C ?? 0.86);
  const y2C = Number(renderDefaults.y2C ?? 0.62);
  const y4C = Number(renderDefaults.y4C ?? 0.14);

  const paths = [];
  const dashedXs = [];
  const labels = [];
  const yMarks = [
    { key: "1C", y: y1C },
    { key: "2C", y: y2C },
    { key: "4C", y: y4C },
  ];

  segments.forEach((segment) => {
    const { semanticId, xStart, xEnd, id } = segment;

    if (semanticId === "g1") {
      dashedXs.push(xStart, xEnd);
      labels.push({ key: "G1", x: (xStart + xEnd) / 2 });
      paths.push({
        type: "horizontal",
        segmentId: id,
        x1: xStart,
        y1: y2C,
        x2: xEnd,
        y2: y2C,
      });
    }

    if (semanticId === "s") {
      labels.push({ key: "S", x: (xStart + xEnd) / 2 });
      paths.push({
        type: "diagonal",
        segmentId: id,
        x1: xStart,
        y1: y2C,
        x2: xEnd,
        y2: y4C,
      });
    }

    if (semanticId === "g2") {
      dashedXs.push(xStart);
      labels.push({ key: "G2", x: (xStart + xEnd) / 2 });
      paths.push({
        type: "horizontal",
        segmentId: id,
        x1: xStart,
        y1: y4C,
        x2: xEnd,
        y2: y4C,
      });
    }

    if (semanticId === "m") {
      dashedXs.push(xStart);
      labels.push({ key: "M", x: (xStart + xEnd) / 2 });
      paths.push({
        type: "horizontal",
        segmentId: id,
        x1: xStart,
        y1: y4C,
        x2: xEnd,
        y2: y4C,
      });
    }

    if (semanticId === "c") {
      dashedXs.push(xStart);
      labels.push({ key: "C", x: xStart });
      paths.push({
        type: "vertical",
        segmentId: id,
        x1: xStart,
        y1: y4C,
        x2: xStart,
        y2: y2C,
      });
    }
  });

  const uniqueDashedXs = [...new Set(dashedXs.map((x) => round4(x)))].sort((a, b) => a - b);

  return {
    dashedXs: uniqueDashedXs,
    labels,
    yMarks,
    paths,
  };
}

function buildBlockSegments(template) {
  const { leftPadding, usableWidth } = getRenderPadding(template.renderDefaults);
  const baseSegments = template.baseSegments || [];
  const totalRelativeWidth = baseSegments.reduce(
    (sum, segment) => sum + Number(segment.relativeWidth || 0),
    0
  );

  let cursor = leftPadding;

  return baseSegments.map((segment) => {
    const normalizedWidth =
      totalRelativeWidth > 0
        ? Number(segment.relativeWidth || 0) / totalRelativeWidth
        : 0;

    const width = usableWidth * normalizedWidth;
    const built = {
      id: `fr_${segment.semanticId}`,
      graphTemplateId: template.id,
      cycleIndex: null,
      semanticId: segment.semanticId,
      labelZh: segment.labelZh,
      labelEn: segment.labelEn,
      shortLabelZh: segment.labelZh,
      shortLabelEn: segment.labelEn,
      xStart: round4(cursor),
      xEnd: round4(cursor + width),
      category: segment.category,
    };

    cursor += width;
    return built;
  });
}

function buildFullReproductiveCycleRenderedGraphModel(template) {
  const segments = buildBlockSegments(template);

  return {
    graphId: template.id,
    graphTemplateId: template.id,
    cycleCount: 1,
    titleZh: template.titleZh,
    titleEn: template.titleEn,
    descriptionZh: template.descriptionZh,
    descriptionEn: template.descriptionEn,
    assumptions: template.assumptions,
    renderDefaults: template.renderDefaults,
    segments,
    render: {
      dashedXs: [],
      labels: [],
      yMarks: [
        { key: "1C", y: template.renderDefaults.y1C ?? 0.86 },
        { key: "2C", y: template.renderDefaults.y2C ?? 0.62 },
        { key: "4C", y: template.renderDefaults.y4C ?? 0.14 },
      ],
      paths: [],
    },
  };
}

function buildL5RenderedGraphModel(template) {
  const segments = buildBlockSegments(template);
  const renderDefaults = template.renderDefaults || {};

  const y1C = Number(renderDefaults.y1C ?? 0.86);
  const y2C = Number(renderDefaults.y2C ?? 0.62);
  const y4C = Number(renderDefaults.y4C ?? 0.14);

  const segmentMap = Object.fromEntries(segments.map((segment) => [segment.semanticId, segment]));
  const dashedXs = [];
  const paths = [];
  const labels = [];
  const yMarks = [
    { key: "1C", y: y1C },
    { key: "2C", y: y2C },
    { key: "4C", y: y4C },
  ];

  const addDashed = (x) => {
    dashedXs.push(round4(x));
  };

  const addLabel = (key, x) => {
    labels.push({ key, x });
  };

  const addHorizontal = (segmentId, x1, x2, y) => {
    paths.push({
      type: "horizontal",
      segmentId,
      x1: round4(x1),
      y1: y,
      x2: round4(x2),
      y2: y,
    });
  };

  const addDiagonal = (segmentId, x1, y1, x2, y2) => {
    paths.push({
      type: "diagonal",
      segmentId,
      x1: round4(x1),
      y1,
      x2: round4(x2),
      y2,
    });
  };

  const addVertical = (segmentId, x, y1, y2) => {
    paths.push({
      type: "vertical",
      segmentId,
      x1: round4(x),
      y1,
      x2: round4(x),
      y2,
    });
  };

  const g1a = segmentMap.premeiotic_g1;
  const sa = segmentMap.premeiotic_s;
  const g2a = segmentMap.premeiotic_g2;
  const m1 = segmentMap.meiosis1;
  const c1 = segmentMap.cytokinesis1;
  const ik = segmentMap.interkinesis;
  const m2 = segmentMap.meiosis2;
  const c2 = segmentMap.cytokinesis2;
  const gamete = segmentMap.gamete;
  const fert = segmentMap.fertilization;
  const g1z = segmentMap.zygote_g1;
  const sz = segmentMap.zygote_s;
  const g2z = segmentMap.zygote_g2;
  const mitosis = segmentMap.mitosis;
  const cytokinesis = segmentMap.cytokinesis;

  // Only keep meaningful dashed boundaries.
  [
  g1a?.xStart,        // premeiotic G1
  sa?.xStart,         // premeiotic S
  g2a?.xStart,        // premeiotic G2
  m1?.xStart,         // meiosis I
  c1?.xStart,         // cytokinesis I drop
  c2?.xStart,         // cytokinesis II drop
  fert?.xStart,       // fertilization rise
  sz?.xStart,         // zygote S
  g2z?.xStart,        // zygote G2
  mitosis?.xStart,    // mitosis
  cytokinesis?.xStart // final cytokinesis drop
]
  .filter((x) => typeof x === "number")
  .forEach(addDashed);

  if (g1a) {
    addLabel("G1", (g1a.xStart + g1a.xEnd) / 2);
    addHorizontal(g1a.id, g1a.xStart, g1a.xEnd, y2C);
  }

  if (sa) {
    addLabel("S", (sa.xStart + sa.xEnd) / 2);
    addDiagonal(sa.id, sa.xStart, y2C, sa.xEnd, y4C);
  }

  if (g2a) {
    addLabel("G2", (g2a.xStart + g2a.xEnd) / 2);
    addHorizontal(g2a.id, g2a.xStart, g2a.xEnd, y4C);
  }

  if (m1) {
    addLabel("Meiosis I", (m1.xStart + m1.xEnd) / 2);
    addHorizontal(m1.id, m1.xStart, m1.xEnd, y4C);
  }

  if (c1) {
    addLabel("C I", (c1.xStart + c1.xEnd) / 2);
    addVertical(c1.id, c1.xStart, y4C, y2C);
    addHorizontal(`${c1.id}_tail`, c1.xStart, c1.xEnd, y2C);
  }

  if (ik) {
    addLabel("Interkinesis", (ik.xStart + ik.xEnd) / 2);
    addHorizontal(ik.id, ik.xStart, ik.xEnd, y2C);
  }

  if (m2) {
    addLabel("Meiosis II", (m2.xStart + m2.xEnd) / 2);
    addHorizontal(m2.id, m2.xStart, m2.xEnd, y2C);
  }

  if (c2) {
    addLabel("C II", (c2.xStart + c2.xEnd) / 2);
    addVertical(c2.id, c2.xStart, y2C, y1C);
    addHorizontal(`${c2.id}_tail`, c2.xStart, c2.xEnd, y1C);
  }

  if (gamete) {
    addLabel("Gametes", (gamete.xStart + gamete.xEnd) / 2);
    addHorizontal(gamete.id, gamete.xStart, gamete.xEnd, y1C);
  }

  if (fert) {
    addLabel("Fertilization", (fert.xStart + fert.xEnd) / 2);
    addVertical(fert.id, fert.xStart, y1C, y2C);
    addHorizontal(`${fert.id}_tail`, fert.xStart, fert.xEnd, y2C);
  }

  if (g1z) {
    addLabel("G1", (g1z.xStart + g1z.xEnd) / 2);
    addHorizontal(g1z.id, g1z.xStart, g1z.xEnd, y2C);
  }

  if (sz) {
    addLabel("S", (sz.xStart + sz.xEnd) / 2);
    addDiagonal(sz.id, sz.xStart, y2C, sz.xEnd, y4C);
  }

  if (g2z) {
    addLabel("G2", (g2z.xStart + g2z.xEnd) / 2);
    addHorizontal(g2z.id, g2z.xStart, g2z.xEnd, y4C);
  }

  if (mitosis) {
    addLabel("M", (mitosis.xStart + mitosis.xEnd) / 2);
    addHorizontal(mitosis.id, mitosis.xStart, mitosis.xEnd, y4C);
  }

  if (cytokinesis) {
    addLabel("C", (cytokinesis.xStart + cytokinesis.xEnd) / 2);
    addVertical(cytokinesis.id, cytokinesis.xStart, y4C, y2C);
    addHorizontal(`${cytokinesis.id}_tail`, cytokinesis.xStart, cytokinesis.xEnd, y2C);
  }

  const uniqueDashedXs = [...new Set(dashedXs)].sort((a, b) => a - b);

  return {
    graphId: template.id,
    graphTemplateId: template.id,
    cycleCount: 1,
    titleZh: template.titleZh,
    titleEn: template.titleEn,
    descriptionZh: template.descriptionZh,
    descriptionEn: template.descriptionEn,
    assumptions: template.assumptions,
    renderDefaults: template.renderDefaults,
    segments,
    render: {
      dashedXs: uniqueDashedXs,
      labels,
      yMarks,
      paths,
    },
  };
}

export function buildWorld4RenderedGraphModel(level) {
  const graphTemplateId =
    level?.graphTemplateId || level?.graphId || WORLD4_GRAPH_TEMPLATE_IDS.CELL_CYCLE;

  const template = getWorld4GraphTemplate(graphTemplateId);
  if (!template) {
    throw new Error(`Unknown World 4 graph template: ${graphTemplateId}`);
  }

  if (graphTemplateId === WORLD4_GRAPH_TEMPLATE_IDS.CELL_CYCLE) {
    const cycleCount = getSafeCycleCount(level);
    const segments = buildCellCycleSegments(template, cycleCount);

    return {
      graphId: template.id,
      graphTemplateId: template.id,
      cycleCount,
      titleZh: template.titleZh,
      titleEn: template.titleEn,
      descriptionZh: template.descriptionZh,
      descriptionEn: template.descriptionEn,
      assumptions: template.assumptions,
      renderDefaults: template.renderDefaults,
      segments,
      render: buildCellCycleRender({
        segments,
        renderDefaults: template.renderDefaults,
      }),
    };
  }

  if (graphTemplateId === WORLD4_GRAPH_TEMPLATE_IDS.FULL_REPRODUCTIVE_CYCLE) {
    return buildFullReproductiveCycleRenderedGraphModel(template);
  }

  if (graphTemplateId === WORLD4_GRAPH_TEMPLATE_IDS.L5_REPRODUCTIVE_CYCLE) {
    return buildL5RenderedGraphModel(template);
  }

  throw new Error(`Unsupported World 4 graph template: ${graphTemplateId}`);
}

export function getWorld4RenderedSegments(level) {
  return buildWorld4RenderedGraphModel(level).segments || [];
}

export function findWorld4RenderedSegment(level, segmentId) {
  return getWorld4RenderedSegments(level).find((segment) => segment.id === segmentId) || null;
}