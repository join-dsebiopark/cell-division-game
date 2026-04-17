import { buildCycleGridFillQuestion } from "../../utils/world3CycleGridHelpers";

const promptZh =
  "根據下列完整細胞週期圖像，選出每個細胞中的數量。";

const promptEn =
  "Based on the full cell-cycle images below, select the number per cell.";

const w3l3SampleQuestions = [
  buildCycleGridFillQuestion({
    id: "w3l3_q1",
    promptZh,
    promptEn,
    quantityKey: "dnaMoleculeCountPerCell",
    baseN: 2,
    givenStageKeys: ["p0", "m0", "a0"],
  }),
  buildCycleGridFillQuestion({
    id: "w3l3_q2",
    promptZh,
    promptEn,
    quantityKey: "chromosomeCountPerCell",
    baseN: 2,
    givenStageKeys: ["i_before_replication", "t0", "p0"],
  }),
  buildCycleGridFillQuestion({
    id: "w3l3_q3",
    promptZh,
    promptEn,
    quantityKey: "chromatidCountPerCell",
    baseN: 2,
    givenStageKeys: ["i_after_replication", "c0_after", "a0"],
  }),
  buildCycleGridFillQuestion({
    id: "w3l3_q4",
    promptZh,
    promptEn,
    quantityKey: "dnaMoleculeCountPerCell",
    baseN: 3,
    givenStageKeys: ["i_after_replication", "p0"],
  }),
  buildCycleGridFillQuestion({
    id: "w3l3_q5",
    promptZh,
    promptEn,
    quantityKey: "chromosomeCountPerCell",
    baseN: 3,
    givenStageKeys: ["i_after_replication", "c0_after", "m0"],
  }),
  buildCycleGridFillQuestion({
    id: "w3l3_q6",
    promptZh,
    promptEn,
    quantityKey: "chromatidCountPerCell",
    baseN: 4,
    givenStageKeys: ["i_before_replication", "t0", "p0"],
  }),
  buildCycleGridFillQuestion({
    id: "w3l3_q7",
    promptZh,
    promptEn,
    quantityKey: "dnaMoleculeCountPerCell",
    baseN: 4,
    givenStageKeys: ["i_before_replication", "c0_after"],
  }),
].filter(Boolean);

export default w3l3SampleQuestions;
