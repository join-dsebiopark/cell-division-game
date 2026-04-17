const promptZh =
  "根據圖像，選出每個細胞中的染色體數目、染色單體數目和 DNA 數目。";

const promptEn =
  "Based on the image, select the chromosome count, chromatid count and DNA count per cell.";

const ABSOLUTE_OPTIONS_0_TO_40 = Array.from({ length: 17 }, (_, i) =>
  String(i)
);

const w3l2SampleQuestions = [
  {
    id: "w3l2_q1",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_prophase_n2",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "4",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
    ],
  },
  {
    id: "w3l2_q2",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_prophase_n3",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "6",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "12",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "12",
      },
    ],
  },
  {
    id: "w3l2_q3",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_prophase_n4",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "16",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "16",
      },
    ],
  },
  {
    id: "w3l2_q4",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_metaphase_n2",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "4",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
    ],
  },
  {
    id: "w3l2_q5",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_metaphase_n3",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "6",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "12",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "12",
      },
    ],
  },
  {
    id: "w3l2_q6",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_metaphase_n4",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "16",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "16",
      },
    ],
  },
  {
    id: "w3l2_q7",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_anaphase_n2",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "0",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "8",
      },
    ],
  },
  {
    id: "w3l2_q8",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_anaphase_n3",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "12",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "0",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "12",
      },
    ],
  },
  {
    id: "w3l2_q9",
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId: "plant_mitosis_anaphase_n4",
    answerStyle: "absolute",
    fields: [
      {
        key: "chromosomeCountPerCell",
        labelZh: "Chromosome",
        labelEn: "Chromosome",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "16",
      },
      {
        key: "chromatidCountPerCell",
        labelZh: "Chromatid",
        labelEn: "Chromatid",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "0",
      },
      {
        key: "dnaMoleculeCountPerCell",
        labelZh: "DNA",
        labelEn: "DNA",
        options: ABSOLUTE_OPTIONS_0_TO_40,
        correctAnswer: "16",
      },
    ],
  },
];

export default w3l2SampleQuestions;