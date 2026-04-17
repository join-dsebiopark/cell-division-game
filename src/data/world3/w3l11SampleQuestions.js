const promptZh =
  "根據下列減數分裂圖像，選出每個細胞中的染色體數目、染色單體數目和 DNA 數量（以 n 表示）。";

const promptEn =
  "Based on the meiosis image below, select the chromosome count, chromatid count and DNA quantity per cell in terms of n.";

const RELATIVE_OPTIONS_0_TO_4N = [
  "0",
  "1 × n",
  "2 × n",
  "3 × n",
  "4 × n",
];

const w3l11SampleQuestions = [
  // meiosis I
  {
    id: "w3l11_q1",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_prophase_n2",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
    ],
  },
  {
    id: "w3l11_q2",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_prophase_n4",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
    ],
  },
  {
    id: "w3l11_q3",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_metaphase_n3",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
    ],
  },
  {
    id: "w3l11_q4",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisI_anaphase_n4",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
    ],
  },

  // meiosis II
  {
    id: "w3l11_q5",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_prophase_n2",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "1 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
    ],
  },
  {
    id: "w3l11_q6",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_metaphase_n4",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "1 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
    ],
  },
  {
    id: "w3l11_q7",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_anaphase_n2",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "0",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
    ],
  },
  {
    id: "w3l11_q8",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_anaphase_n3",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "0",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
    ],
  },
  {
    id: "w3l11_q9",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_meiosisII_anaphase_n4",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "0",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "2 × n",
      },
    ],
  },
];

export default w3l11SampleQuestions;