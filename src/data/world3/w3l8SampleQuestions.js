const promptZh =
  "根據下列減數分裂圖像，選出每個細胞中的染色體數目、染色單體數目和 DNA 數量。";

const promptEn =
  "Based on the meiosis image below, select the chromosome count, chromatid count and DNA quantity per cell.";

const NUMBER_OPTIONS_0_TO_40 = Array.from({ length: 17 }, (_, i) => String(i));

const w3l8SampleQuestions = [
  // meiosis I — prophase
  {
    id: "w3l8_q1",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_prophase_n2",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: NUMBER_OPTIONS_0_TO_40,
        correctAnswer: "4",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: NUMBER_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: NUMBER_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
    ],
  },
  {
    id: "w3l8_q2",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_prophase_n3",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "6" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "12" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "12" },
    ],
  },
  {
    id: "w3l8_q3",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_prophase_n4",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "16" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "16" },
    ],
  },

  // meiosis I — metaphase
  {
    id: "w3l8_q4",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_metaphase_n2",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
    ],
  },
  {
    id: "w3l8_q5",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_metaphase_n3",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "6" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "12" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "12" },
    ],
  },
  {
    id: "w3l8_q6",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_metaphase_n4",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "16" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "16" },
    ],
  },

  // meiosis I — anaphase
  {
    id: "w3l8_q7",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_anaphase_n2",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
    ],
  },
  {
    id: "w3l8_q8",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_anaphase_n3",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "6" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "12" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "12" },
    ],
  },
  {
    id: "w3l8_q9",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_anaphase_n4",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "16" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "16" },
    ],
  },

  // meiosis II — prophase
  {
    id: "w3l8_q10",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_prophase_n2",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "2" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
    ],
  },
  {
    id: "w3l8_q11",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_prophase_n3",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "3" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "6" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "6" },
    ],
  },
  {
    id: "w3l8_q12",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_prophase_n4",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
    ],
  },

  // meiosis II — metaphase
  {
    id: "w3l8_q13",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_metaphase_n2",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "2" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
    ],
  },
  {
    id: "w3l8_q14",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_metaphase_n3",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "3" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "6" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "6" },
    ],
  },
  {
    id: "w3l8_q15",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_metaphase_n4",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
    ],
  },

  // meiosis II — anaphase
  {
    id: "w3l8_q16",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_anaphase_n2",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "0" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "4" },
    ],
  },
  {
    id: "w3l8_q17",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_anaphase_n3",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "6" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "0" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "6" },
    ],
  },
  {
    id: "w3l8_q18",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_anaphase_n4",
    answerStyle: "absolute",
    fields: [
      { key: "chromosomeCountPerCell", labelZh: "Chromosome", labelEn: "Chromosome", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
      { key: "chromatidCountPerCell", labelZh: "Chromatid", labelEn: "Chromatid", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "0" },
      { key: "dnaMoleculeCountPerCell", labelZh: "DNA", labelEn: "DNA", options: NUMBER_OPTIONS_0_TO_40, correctAnswer: "8" },
    ],
  },
];

export default w3l8SampleQuestions;