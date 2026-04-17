import { buildCycleGridFillQuestion } from "../../utils/world3CycleGridHelpers";

const promptZh =
  "根據下列完整有絲分裂細胞週期圖像，選出每個細胞中的數量（以 n 表示）。";

const promptEn =
  "Based on the full mitotic cell-cycle images below, select the quantity per cell in terms of n.";

const w3l6SampleQuestions = [
  buildCycleGridFillQuestion({
    id: "w3l6_q1",
    promptZh,
    promptEn,
    quantityKey: "dnaMoleculeCountPerCell",
    baseN: 2,
    givenStageKeys: ["p0", "m0", "a0"],
    answerStyle: "relative_n",
  }),
  buildCycleGridFillQuestion({
    id: "w3l6_q2",
    promptZh,
    promptEn,
    quantityKey: "chromosomeCountPerCell",
    baseN: 2,
    givenStageKeys: ["i_before_replication", "t0", "p0"],
    answerStyle: "relative_n",
  }),
  buildCycleGridFillQuestion({
    id: "w3l6_q3",
    promptZh,
    promptEn,
    quantityKey: "chromatidCountPerCell",
    baseN: 2,
    givenStageKeys: ["i_after_replication", "c0_after", "a0"],
    answerStyle: "relative_n",
  }),
  buildCycleGridFillQuestion({
    id: "w3l6_q4",
    promptZh,
    promptEn,
    quantityKey: "dnaMoleculeCountPerCell",
    baseN: 3,
    givenStageKeys: ["i_after_replication", "p0"],
    answerStyle: "relative_n",
  }),
  buildCycleGridFillQuestion({
    id: "w3l6_q5",
    promptZh,
    promptEn,
    quantityKey: "chromosomeCountPerCell",
    baseN: 3,
    givenStageKeys: ["i_after_replication", "c0_after", "m0"],
    answerStyle: "relative_n",
  }),
  buildCycleGridFillQuestion({
    id: "w3l6_q6",
    promptZh,
    promptEn,
    quantityKey: "chromatidCountPerCell",
    baseN: 4,
    givenStageKeys: ["i_before_replication", "t0", "p0"],
    answerStyle: "relative_n",
  }),
  buildCycleGridFillQuestion({
    id: "w3l6_q7",
    promptZh,
    promptEn,
    quantityKey: "dnaMoleculeCountPerCell",
    baseN: 4,
    givenStageKeys: ["i_before_replication", "c0_after"],
    answerStyle: "relative_n",
  }),
].filter(Boolean);

export default w3l6SampleQuestions;
