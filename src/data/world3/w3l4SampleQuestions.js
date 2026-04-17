const promptZh =
  "根據下列有絲分裂圖像，選出每個細胞中的染色體數目和染色單體數目（以 n 表示）。";

const promptEn =
  "Based on the mitosis image below, select the chromosome count and chromatid count per cell in terms of n.";
  
const RELATIVE_OPTIONS_0_TO_4N = [
  "0",
  "1 × n",
  "2 × n",
  "3 × n",
  "4 × n",
];

const w3l4SampleQuestions = [
  {
    id: "w3l4_q1",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_prophase_n2",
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
    ],
  },
  {
    id: "w3l4_q2",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_prophase_n3",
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
    ],
  },
  {
    id: "w3l4_q3",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_prophase_n4",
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
    ],
  },
  {
    id: "w3l4_q4",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_metaphase_n2",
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
    ],
  },
  {
    id: "w3l4_q5",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_metaphase_n3",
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
    ],
  },
  {
    id: "w3l4_q6",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_metaphase_n4",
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
    ],
  },
  {
    id: "w3l4_q7",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_anaphase_n2",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "0",
      },
    ],
  },
  {
    id: "w3l4_q8",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_anaphase_n3",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "0",
      },
    ],
  },
  {
    id: "w3l4_q9",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_anaphase_n4",
    answerStyle: "relative_n",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "4 × n",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: RELATIVE_OPTIONS_0_TO_4N,
        correctAnswer: "0",
      },
    ],
  },
];

export default w3l4SampleQuestions;