import { buildCycleGridFillQuestion } from "../../utils/world3CycleGridHelpers";

const promptZh =
  "根據下列完整減數分裂細胞週期圖像，選出每個細胞中的數量。";

const promptEn =
  "Based on the full meiotic cell-cycle images below, select the quantity per cell.";

const w3l9SampleQuestions = [
  buildCycleGridFillQuestion({
    id: "w3l9_q1",
    promptZh,
    promptEn,
    quantityKey: "dnaMoleculeCountPerCell",
    baseN: 2,
    divisionMode: "meiosis",
    givenStageKeys: ["i_after_replication", "c1"],
    answerStyle: "absolute",
  }),
  buildCycleGridFillQuestion({
    id: "w3l9_q2",
    promptZh,
    promptEn,
    quantityKey: "dnaMoleculeCountPerCell",
    baseN: 3,
    divisionMode: "meiosis",
    givenStageKeys: ["c2"],
    answerStyle: "absolute",
  }),
  buildCycleGridFillQuestion({
    id: "w3l9_q3",
    promptZh,
    promptEn,
    quantityKey: "dnaMoleculeCountPerCell",
    baseN: 4,
    divisionMode: "meiosis",
    givenStageKeys: ["a1"],
    answerStyle: "absolute",
  }),
  buildCycleGridFillQuestion({
    id: "w3l9_q4",
    promptZh,
    promptEn,
    quantityKey: "chromosomeCountPerCell",
    baseN: 2,
    divisionMode: "meiosis",
    givenStageKeys: [
      "i_before_replication",
      "i_after_replication",
      "t1",
      "c1",
      "p1",
    ],
    answerStyle: "absolute",
  }),
  buildCycleGridFillQuestion({
    id: "w3l9_q5",
    promptZh,
    promptEn,
    quantityKey: "chromosomeCountPerCell",
    baseN: 3,
    divisionMode: "meiosis",
    givenStageKeys: [
      "i_before_replication",
      "i_after_replication",
      "t1",
      "c1",
      "m1",
    ],
    answerStyle: "absolute",
  }),
  buildCycleGridFillQuestion({
    id: "w3l9_q6",
    promptZh,
    promptEn,
    quantityKey: "chromatidCountPerCell",
    baseN: 3,
    divisionMode: "meiosis",
    givenStageKeys: [
      "i_before_replication",
      "i_after_replication",
      "t1",
      "c1",
      "a1",
    ],
    answerStyle: "absolute",
  }),
  buildCycleGridFillQuestion({
    id: "w3l9_q7",
    promptZh,
    promptEn,
    quantityKey: "chromatidCountPerCell",
    baseN: 4,
    divisionMode: "meiosis",
    givenStageKeys: [
      "i_before_replication",
      "i_after_replication",
      "c1",
      "t2",
      "m2",
    ],
    answerStyle: "absolute",
  }),
].filter(Boolean);

export default w3l9SampleQuestions;
