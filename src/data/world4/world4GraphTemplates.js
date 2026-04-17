export const WORLD4_FIXED_HIT_WINDOW_WIDTH = 0.08;

export const WORLD4_GRAPH_TEMPLATE_IDS = {
  CELL_CYCLE: "cell-cycle",
  FULL_REPRODUCTIVE_CYCLE: "full-reproductive-cycle",
  L5_REPRODUCTIVE_CYCLE: "l5-reproductive-cycle",
};

export const world4GraphTemplates = {
  [WORLD4_GRAPH_TEMPLATE_IDS.CELL_CYCLE]: {
    id: WORLD4_GRAPH_TEMPLATE_IDS.CELL_CYCLE,
    titleZh: "Cell Cycle",
    titleEn: "Cell Cycle",
    descriptionZh: "以細胞週期圖判斷各事件與階段的時間位置。",
    descriptionEn: "Place events and stages on a cell-cycle timeline.",
    assumptions: {
      cellType: "animal",
      singleNPerSession: true,
      showNBase: true,
      allowBroadZygote: false,
      fixedHitWindowWidth: WORLD4_FIXED_HIT_WINDOW_WIDTH,
    },

    baseSegments: [
      {
        semanticId: "g1",
        labelZh: "G1",
        labelEn: "G1",
        relativeWidth: 0.28,
        category: "interphase",
      },
      {
        semanticId: "s",
        labelZh: "S",
        labelEn: "S",
        relativeWidth: 0.4,
        category: "interphase",
      },
      {
        semanticId: "g2",
        labelZh: "G2",
        labelEn: "G2",
        relativeWidth: 0.18,
        category: "interphase-4c",
      },
      {
        semanticId: "m",
        labelZh: "M",
        labelEn: "M",
        relativeWidth: 0.14,
        category: "mitosis-4c",
      },
      {
        semanticId: "c",
        labelZh: "C",
        labelEn: "C",
        relativeWidth: 0,
        category: "division-event",
      },
    ],

    renderDefaults: {
      leftPadding: 0.05,
      rightPadding: 0.03,
      y1C: 0.86,
      y2C: 0.62,
      y4C: 0.14,
      graphLineColor: "#dc2626",
      dividerColor: "#6ea8ff",
      divisionLineColor: "#94a3b8",
      guideLineColor: "#d1d5db",
    },
  },

  [WORLD4_GRAPH_TEMPLATE_IDS.FULL_REPRODUCTIVE_CYCLE]: {
    id: WORLD4_GRAPH_TEMPLATE_IDS.FULL_REPRODUCTIVE_CYCLE,
    titleZh: "Full Reproductive Cycle",
    titleEn: "Full Reproductive Cycle",
    descriptionZh: "以完整生殖週期圖判斷受精、合子、有絲分裂與減數分裂的時間位置。",
    descriptionEn:
      "Place fertilization, zygote, mitosis, and meiosis on a full reproductive-cycle timeline.",
    assumptions: {
      cellType: "animal",
      singleNPerSession: true,
      showNBase: true,
      allowBroadZygote: true,
      fixedHitWindowWidth: WORLD4_FIXED_HIT_WINDOW_WIDTH,
    },

    baseSegments: [
      {
        semanticId: "zygote_g1",
        labelZh: "合子 G1",
        labelEn: "Zygote G1",
        relativeWidth: 0.1,
        category: "zygote-interphase",
      },
      {
        semanticId: "zygote_s",
        labelZh: "合子 S",
        labelEn: "Zygote S",
        relativeWidth: 0.12,
        category: "zygote-interphase",
      },
      {
        semanticId: "zygote_g2",
        labelZh: "合子 G2",
        labelEn: "Zygote G2",
        relativeWidth: 0.08,
        category: "zygote-interphase",
      },
      {
        semanticId: "mitosis_p",
        labelZh: "前期",
        labelEn: "Prophase",
        relativeWidth: 0.03,
        category: "mitosis",
      },
      {
        semanticId: "mitosis_m",
        labelZh: "中期",
        labelEn: "Metaphase",
        relativeWidth: 0.03,
        category: "mitosis",
      },
      {
        semanticId: "mitosis_a",
        labelZh: "後期",
        labelEn: "Anaphase",
        relativeWidth: 0.03,
        category: "mitosis",
      },
      {
        semanticId: "mitosis_t",
        labelZh: "末期",
        labelEn: "Telophase",
        relativeWidth: 0.03,
        category: "mitosis",
      },
      {
        semanticId: "mitosis_c",
        labelZh: "胞質分裂",
        labelEn: "Cytokinesis",
        relativeWidth: 0.03,
        category: "division",
      },
      {
        semanticId: "premeiotic_g1",
        labelZh: "減數分裂前 G1",
        labelEn: "Premeiotic G1",
        relativeWidth: 0.08,
        category: "premeiotic-interphase",
      },
      {
        semanticId: "premeiotic_s",
        labelZh: "減數分裂前 S",
        labelEn: "Premeiotic S",
        relativeWidth: 0.1,
        category: "premeiotic-interphase",
      },
      {
        semanticId: "premeiotic_g2",
        labelZh: "減數分裂前 G2",
        labelEn: "Premeiotic G2",
        relativeWidth: 0.08,
        category: "premeiotic-interphase",
      },
      {
        semanticId: "meiosis1_p",
        labelZh: "前期 I",
        labelEn: "Prophase I",
        relativeWidth: 0.03,
        category: "meiosis1",
      },
      {
        semanticId: "meiosis1_m",
        labelZh: "中期 I",
        labelEn: "Metaphase I",
        relativeWidth: 0.03,
        category: "meiosis1",
      },
      {
        semanticId: "meiosis1_a",
        labelZh: "後期 I",
        labelEn: "Anaphase I",
        relativeWidth: 0.03,
        category: "meiosis1",
      },
      {
        semanticId: "meiosis1_t",
        labelZh: "末期 I",
        labelEn: "Telophase I",
        relativeWidth: 0.03,
        category: "meiosis1",
      },
      {
        semanticId: "meiosis1_c",
        labelZh: "胞質分裂 I",
        labelEn: "Cytokinesis I",
        relativeWidth: 0.03,
        category: "division",
      },
      {
        semanticId: "interkinesis",
        labelZh: "中間期",
        labelEn: "Interkinesis",
        relativeWidth: 0.03,
        category: "meiosis-bridge",
      },
      {
        semanticId: "meiosis2_p",
        labelZh: "前期 II",
        labelEn: "Prophase II",
        relativeWidth: 0.03,
        category: "meiosis2",
      },
      {
        semanticId: "meiosis2_m",
        labelZh: "中期 II",
        labelEn: "Metaphase II",
        relativeWidth: 0.03,
        category: "meiosis2",
      },
      {
        semanticId: "meiosis2_a",
        labelZh: "後期 II",
        labelEn: "Anaphase II",
        relativeWidth: 0.03,
        category: "meiosis2",
      },
      {
        semanticId: "meiosis2_t",
        labelZh: "末期 II",
        labelEn: "Telophase II",
        relativeWidth: 0.03,
        category: "meiosis2",
      },
      {
        semanticId: "meiosis2_c",
        labelZh: "胞質分裂 II",
        labelEn: "Cytokinesis II",
        relativeWidth: 0.03,
        category: "division",
      },
      {
        semanticId: "gamete",
        labelZh: "配子",
        labelEn: "Gametes",
        relativeWidth: 0.07,
        category: "gamete",
      },
      {
        semanticId: "fertilization",
        labelZh: "受精",
        labelEn: "Fertilization",
        relativeWidth: 0.05,
        category: "fertilization",
      },
    ],

    renderDefaults: {
      leftPadding: 0.02,
      rightPadding: 0.02,
      y1C: 0.86,
      y2C: 0.62,
      y4C: 0.14,
      dividerColor: "#6ea8ff",
      graphLineColor: "#dc2626",
      guideLineColor: "#d1d5db",
    },
  },

  [WORLD4_GRAPH_TEMPLATE_IDS.L5_REPRODUCTIVE_CYCLE]: {
    id: WORLD4_GRAPH_TEMPLATE_IDS.L5_REPRODUCTIVE_CYCLE,
    titleZh: "Meiosis → Fertilization → Zygote Mitotic Cycle",
    titleEn: "Meiosis → Fertilization → Zygote Mitotic Cycle",
    descriptionZh: "先測試較聚焦的生殖週期圖：減數分裂、受精、合子，以及合子的有絲分裂細胞週期。",
    descriptionEn:
      "Prototype a focused reproductive-cycle graph: meiosis, fertilization, zygote, and the zygote mitotic cell cycle.",
    assumptions: {
      cellType: "animal",
      singleNPerSession: true,
      showNBase: true,
      allowBroadZygote: true,
      fixedHitWindowWidth: WORLD4_FIXED_HIT_WINDOW_WIDTH,
    },

    // L5 prototype:
    // 2C -> 4C during premeiotic S
    // 4C plateau before meiosis I
    // drop to 2C at cytokinesis I
    // very short interkinesis
    // drop to 1C at cytokinesis II
    // fertilization brings 1C -> 2C
    // zygote S gives 2C -> 4C
    // mitosis short, then cytokinesis drops 4C -> 2C
    baseSegments: [
      {
        semanticId: "premeiotic_g1",
        labelZh: "減數分裂前 G1",
        labelEn: "Premeiotic G1",
        relativeWidth: 0.09,
        category: "premeiotic-interphase",
      },
      {
        semanticId: "premeiotic_s",
        labelZh: "減數分裂前 S",
        labelEn: "Premeiotic S",
        relativeWidth: 0.13,
        category: "premeiotic-interphase",
      },
      {
        semanticId: "premeiotic_g2",
        labelZh: "減數分裂前 G2",
        labelEn: "Premeiotic G2",
        relativeWidth: 0.07,
        category: "premeiotic-interphase",
      },
      {
        semanticId: "meiosis1",
        labelZh: "減數第一次分裂",
        labelEn: "Meiosis I",
        relativeWidth: 0.06,
        category: "meiosis1",
      },
      {
        semanticId: "cytokinesis1",
        labelZh: "胞質分裂 I",
        labelEn: "Cytokinesis I",
        relativeWidth: 0.02,
        category: "division",
      },
      {
        semanticId: "interkinesis",
        labelZh: "中間期",
        labelEn: "Interkinesis",
        relativeWidth: 0.02,
        category: "meiosis-bridge",
      },
      {
        semanticId: "meiosis2",
        labelZh: "減數第二次分裂",
        labelEn: "Meiosis II",
        relativeWidth: 0.05,
        category: "meiosis2",
      },
      {
        semanticId: "cytokinesis2",
        labelZh: "胞質分裂 II",
        labelEn: "Cytokinesis II",
        relativeWidth: 0.02,
        category: "division",
      },
      {
        semanticId: "gamete",
        labelZh: "配子",
        labelEn: "Gametes",
        relativeWidth: 0.06,
        category: "gamete",
      },
      {
        semanticId: "fertilization",
        labelZh: "受精",
        labelEn: "Fertilization",
        relativeWidth: 0.04,
        category: "fertilization",
      },
      {
        semanticId: "zygote_g1",
        labelZh: "合子 G1",
        labelEn: "Zygote G1",
        relativeWidth: 0.07,
        category: "zygote-interphase",
      },
      {
        semanticId: "zygote_s",
        labelZh: "合子 S",
        labelEn: "Zygote S",
        relativeWidth: 0.11,
        category: "zygote-interphase",
      },
      {
        semanticId: "zygote_g2",
        labelZh: "合子 G2",
        labelEn: "Zygote G2",
        relativeWidth: 0.06,
        category: "zygote-interphase",
      },
      {
        semanticId: "mitosis",
        labelZh: "有絲分裂",
        labelEn: "Mitosis",
        relativeWidth: 0.06,
        category: "mitosis",
      },
      {
        semanticId: "cytokinesis",
        labelZh: "胞質分裂",
        labelEn: "Cytokinesis",
        relativeWidth: 0.02,
        category: "division",
      },
    ],

    renderDefaults: {
      leftPadding: 0.02,
      rightPadding: 0.02,
      y1C: 0.86,
      y2C: 0.62,
      y4C: 0.14,
      dividerColor: "#6ea8ff",
      graphLineColor: "#dc2626",
      guideLineColor: "#d1d5db",
    },
  },
};

export function getWorld4GraphTemplate(graphTemplateId) {
  return world4GraphTemplates[graphTemplateId] || null;
}

export function getWorld4GraphTemplateIds() {
  return Object.keys(world4GraphTemplates);
}