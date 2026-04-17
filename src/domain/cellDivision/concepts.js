export const concepts = {
  interphase: {
    id: "interphase",
    labelEn: "Interphase",
    labelZh: "間期",
    family: "pre-division",
    worlds: [1, 2, 3, 4],
    tags: ["shared", "dna-replication"],
  },

  interkinesis: {
    id: "interkinesis",
    labelEn: "Interkinesis",
    labelZh: "分裂間期",
    family: "between-meiosisI-and-meiosisII",
    worlds: [2, 3, 4],
    tags: ["meiosis", "no-dna-replication"],
  },

  prophase: {
    id: "prophase",
    labelEn: "Prophase",
    labelZh: "前期",
    family: "mitosis-pmat",
    worlds: [1, 2, 3, 4],
  },
  metaphase: {
    id: "metaphase",
    labelEn: "Metaphase",
    labelZh: "中期",
    family: "mitosis-pmat",
    worlds: [1, 2, 3, 4],
  },
  anaphase: {
    id: "anaphase",
    labelEn: "Anaphase",
    labelZh: "後期",
    family: "mitosis-pmat",
    worlds: [1, 2, 3, 4],
  },
  telophase: {
    id: "telophase",
    labelEn: "Telophase",
    labelZh: "末期",
    family: "telophase-family",
    worlds: [1, 2, 3, 4],
  },
  cytokinesis: {
    id: "cytokinesis",
    labelEn: "Cytokinesis",
    labelZh: "細胞質分裂",
    family: "cytokinesis-family",
    worlds: [1, 2, 3, 4],
  },

  prophase1: {
    id: "prophase1",
    labelEn: "Prophase I",
    labelZh: "前期 I",
    family: "meiosisI-pmat",
    worlds: [2, 3, 4],
  },
  metaphase1: {
    id: "metaphase1",
    labelEn: "Metaphase I",
    labelZh: "中期 I",
    family: "meiosisI-pmat",
    worlds: [2, 3, 4],
  },
  anaphase1: {
    id: "anaphase1",
    labelEn: "Anaphase I",
    labelZh: "後期 I",
    family: "meiosisI-pmat",
    worlds: [2, 3, 4],
  },
  telophase1: {
    id: "telophase1",
    labelEn: "Telophase I",
    labelZh: "末期 I",
    family: "telophase-family",
    worlds: [2, 3, 4],
  },
  cytokinesis1: {
    id: "cytokinesis1",
    labelEn: "Cytokinesis I",
    labelZh: "細胞質分裂 I",
    family: "cytokinesis-family",
    worlds: [2, 3, 4],
  },

  prophase2: {
    id: "prophase2",
    labelEn: "Prophase II",
    labelZh: "前期 II",
    family: "meiosisII-pmat",
    worlds: [2, 3, 4],
  },
  metaphase2: {
    id: "metaphase2",
    labelEn: "Metaphase II",
    labelZh: "中期 II",
    family: "meiosisII-pmat",
    worlds: [2, 3, 4],
  },
  anaphase2: {
    id: "anaphase2",
    labelEn: "Anaphase II",
    labelZh: "後期 II",
    family: "meiosisII-pmat",
    worlds: [2, 3, 4],
  },
  telophase2: {
    id: "telophase2",
    labelEn: "Telophase II",
    labelZh: "末期 II",
    family: "telophase-family",
    worlds: [2, 3, 4],
  },
  cytokinesis2: {
    id: "cytokinesis2",
    labelEn: "Cytokinesis II",
    labelZh: "細胞質分裂 II",
    family: "cytokinesis-family",
    worlds: [2, 3, 4],
  },
};

export const conceptIds = Object.keys(concepts);

export function getConcept(conceptId) {
  return concepts[conceptId] || null;
}