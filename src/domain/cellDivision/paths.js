export const conceptPaths = [
  {
    pathId: "mitosis",
    labelEn: "Mitotic cell division",
    labelZh: "有絲分裂",
    concepts: [
      "interphase",
      "prophase",
      "metaphase",
      "anaphase",
      "telophase",
      "cytokinesis",
    ],
  },
  {
    pathId: "meiosis1",
    labelEn: "Meiotic division I",
    labelZh: "減數第一次分裂",
    concepts: [
      "interphase",
      "prophase1",
      "metaphase1",
      "anaphase1",
      "telophase1",
      "cytokinesis1",
    ],
  },
  {
    pathId: "meiosis2",
    labelEn: "Meiotic division II",
    labelZh: "減數第二次分裂",
    concepts: [
      "interkinesis",
      "prophase2",
      "metaphase2",
      "anaphase2",
      "telophase2",
      "cytokinesis2",
    ],
  },
];

export function getPath(pathId) {
  return conceptPaths.find((path) => path.pathId === pathId) || null;
}