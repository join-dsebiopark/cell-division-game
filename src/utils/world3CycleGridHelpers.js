import imageMap from "../data/imageMap";
import { findState } from "./gameHelpers";
import {
  getWorld3CycleStageKeys,
  getWorld3CycleStageQuantityValue,
} from "../domain/cellDivision/world3CycleStageRules";

export const W3_CYCLE_GRID_QUANTITY_KEYS = [
  "chromosomeCountPerCell",
  "chromatidCountPerCell",
  "dnaMoleculeCountPerCell",
];

export const NOT_VISIBLE = "not visible";

// W3 pedagogy freeze:
// For chromosome/chromatid cycle-grid questions, blank "not visible" cells must stay limited
// and the usual teaching pattern is one numeric anchor from which the learner infers the rest.
export const W3_MAX_BLANK_NOT_VISIBLE = 2;
export const W3_MAX_NUMERIC_GIVEN = 1;

export function buildZeroToFortyOptions(includeNotVisible = true) {
  const numeric = Array.from({ length: 17 }, (_, i) => String(i));
  return includeNotVisible ? [NOT_VISIBLE, ...numeric] : numeric;
}

export function buildRelativeNOptions(includeNotVisible = false) {
  const values = ["0", "1 × n", "2 × n", "3 × n", "4 × n"];
  return includeNotVisible ? [NOT_VISIBLE, ...values] : values;
}

export function buildCycleGridOptions(quantityKey, answerStyle = "absolute") {
  if (answerStyle === "relative_n") {
    if (quantityKey === "dnaMoleculeCountPerCell") {
      return buildRelativeNOptions(false);
    }
    return buildRelativeNOptions(true);
  }

  if (quantityKey === "dnaMoleculeCountPerCell") {
    return buildZeroToFortyOptions(false);
  }

  return buildZeroToFortyOptions(true);
}

export function getCycleGridQuantityLabelZh(quantityKey) {
  if (quantityKey === "chromosomeCountPerCell") return "染色體";
  if (quantityKey === "chromatidCountPerCell") return "染色單體";
  if (quantityKey === "dnaMoleculeCountPerCell") return "DNA";
  return quantityKey;
}

export function getCycleGridQuantityLabelEn(quantityKey) {
  if (quantityKey === "chromosomeCountPerCell") return "Chromosome";
  if (quantityKey === "chromatidCountPerCell") return "Chromatid";
  if (quantityKey === "dnaMoleculeCountPerCell") return "DNA";
  return quantityKey;
}

export function getCycleGridStageLabelZh(stageKey) {
  if (stageKey === "i_before_replication") return "間期（複製前）";
  if (stageKey === "i_after_replication") return "間期（複製後）";

  if (stageKey === "p0") return "前期";
  if (stageKey === "m0") return "中期";
  if (stageKey === "a0") return "後期";
  if (stageKey === "t0") return "末期";
  if (stageKey === "c0_after") return "胞質分裂後";

  if (stageKey === "p1") return "減 I 前期";
  if (stageKey === "m1") return "減 I 中期";
  if (stageKey === "a1") return "減 I 後期";
  if (stageKey === "t1") return "減 I 末期";
  if (stageKey === "c1") return "減 I 胞質分裂後";

  if (stageKey === "p2") return "減 II 前期";
  if (stageKey === "m2") return "減 II 中期";
  if (stageKey === "a2") return "減 II 後期";
  if (stageKey === "t2") return "減 II 末期";
  if (stageKey === "c2") return "減 II 胞質分裂後";

  return stageKey;
}

export function getCycleGridStageLabelEn(stageKey) {
  if (stageKey === "i_before_replication") return "Interphase (before replication)";
  if (stageKey === "i_after_replication") return "Interphase (after replication)";

  if (stageKey === "p0") return "Prophase";
  if (stageKey === "m0") return "Metaphase";
  if (stageKey === "a0") return "Anaphase";
  if (stageKey === "t0") return "Telophase";
  if (stageKey === "c0_after") return "After cytokinesis";

  if (stageKey === "p1") return "Prophase I";
  if (stageKey === "m1") return "Metaphase I";
  if (stageKey === "a1") return "Anaphase I";
  if (stageKey === "t1") return "Telophase I";
  if (stageKey === "c1") return "After cytokinesis I";

  if (stageKey === "p2") return "Prophase II";
  if (stageKey === "m2") return "Metaphase II";
  if (stageKey === "a2") return "Anaphase II";
  if (stageKey === "t2") return "Telophase II";
  if (stageKey === "c2") return "After cytokinesis II";

  return stageKey;
}

export function getCycleGridImageStateId(stageKey, baseN, divisionMode = "mitosis") {
  if (!baseN) return null;

  if (stageKey === "i_before_replication" || stageKey === "i_after_replication") {
    return "plant_interphase";
  }

  if (divisionMode === "mitosis") {
    if (stageKey === "p0") return `plant_mitosis_prophase_n${baseN}`;
    if (stageKey === "m0") return `plant_mitosis_metaphase_n${baseN}`;
    if (stageKey === "a0") return `plant_mitosis_anaphase_n${baseN}`;
    if (stageKey === "t0") return "plant_mitosis_telophase";
    if (stageKey === "c0_after") return "plant_mitosis_cytokinesis";
  }

  if (divisionMode === "meiosis") {
    if (stageKey === "p1") return `plant_meiosisI_prophase_n${baseN}`;
    if (stageKey === "m1") return `plant_meiosisI_metaphase_n${baseN}`;
    if (stageKey === "a1") return `plant_meiosisI_anaphase_n${baseN}`;
    if (stageKey === "t1") return "plant_meiosisI_telophase";
    if (stageKey === "c1") return "plant_meiosisI_cytokinesis";

    if (stageKey === "p2") return `plant_meiosisII_prophase_n${baseN}`;
    if (stageKey === "m2") return `plant_meiosisII_metaphase_n${baseN}`;
    if (stageKey === "a2") return `plant_meiosisII_anaphase_n${baseN}`;
    if (stageKey === "t2") return "plant_meiosisII_telophase";
    if (stageKey === "c2") return "plant_meiosisII_cytokinesis";
  }

  return null;
}

function formatCycleGridAnswer(rawValue, baseN, answerStyle, quantityKey) {
  if (rawValue == null) {
    if (quantityKey === "dnaMoleculeCountPerCell") return null;
    return NOT_VISIBLE;
  }

  if (answerStyle !== "relative_n") {
    return String(rawValue);
  }

  if (rawValue === 0) return "0";
  if (!baseN) return null;

  const multiplier = rawValue / baseN;
  if (![1, 2, 3, 4].includes(multiplier)) return null;

  return `${multiplier} × n`;
}

export function getCycleGridCorrectAnswer(
  stageKey,
  quantityKey,
  baseN,
  answerStyle = "absolute",
  divisionMode = "mitosis"
) {
  const rawValue = getWorld3CycleStageQuantityValue({
    stageKey,
    quantityKey,
    baseN,
    divisionMode,
  });

  return formatCycleGridAnswer(rawValue, baseN, answerStyle, quantityKey);
}

export function buildCycleGridStage({
  stageKey,
  quantityKey,
  baseN,
  given = false,
  answerStyle = "absolute",
  divisionMode = "mitosis",
}) {
  const imageStateId = getCycleGridImageStateId(stageKey, baseN, divisionMode);
  const correctAnswer = getCycleGridCorrectAnswer(
    stageKey,
    quantityKey,
    baseN,
    answerStyle,
    divisionMode
  );

  if (!imageStateId || correctAnswer == null) return null;

  return {
    key: stageKey,
    labelZh: getCycleGridStageLabelZh(stageKey),
    labelEn: getCycleGridStageLabelEn(stageKey),
    imageStateId,
    correctAnswer,
    given,
  };
}


function validateCycleGridTeachingConstraints({
  quantityKey,
  resolvedStageKeys,
  givenStageKeys,
  baseN,
  divisionMode,
}) {
  if (quantityKey === "dnaMoleculeCountPerCell") return;

  const blankStageKeys = resolvedStageKeys.filter(
    (stageKey) => !givenStageKeys.includes(stageKey)
  );

  const blankNotVisibleCount = blankStageKeys.filter((stageKey) => {
    const value = getWorld3CycleStageQuantityValue({
      stageKey,
      quantityKey,
      baseN,
      divisionMode,
    });
    return value == null;
  }).length;

  const numericGivenCount = givenStageKeys.filter((stageKey) => {
    const value = getWorld3CycleStageQuantityValue({
      stageKey,
      quantityKey,
      baseN,
      divisionMode,
    });
    return value != null;
  }).length;

  if (blankNotVisibleCount > W3_MAX_BLANK_NOT_VISIBLE) {
    throw new Error(
      `[world3CycleGridHelpers] ${quantityKey} has ${blankNotVisibleCount} blank not-visible cells. Keep it to at most ${W3_MAX_BLANK_NOT_VISIBLE}.`
    );
  }

  if (numericGivenCount > W3_MAX_NUMERIC_GIVEN) {
    throw new Error(
      `[world3CycleGridHelpers] ${quantityKey} has ${numericGivenCount} numeric given stages. Keep it to ${W3_MAX_NUMERIC_GIVEN} in standard chromosome/chromatid questions.`
    );
  }
}

export function buildCycleGridFillQuestion({
  id,
  promptZh,
  promptEn,
  quantityKey,
  baseN,
  givenStageKeys = [],
  stageKeys,
  options,
  answerStyle = "absolute",
  divisionMode = "mitosis",
}) {
  if (!id || !promptZh || !promptEn || !quantityKey || !baseN) return null;
  if (!W3_CYCLE_GRID_QUANTITY_KEYS.includes(quantityKey)) return null;

  const resolvedStageKeys = stageKeys || getWorld3CycleStageKeys(divisionMode);

  validateCycleGridTeachingConstraints({
    quantityKey,
    resolvedStageKeys,
    givenStageKeys,
    baseN,
    divisionMode,
  });

  const stages = resolvedStageKeys
    .map((stageKey) =>
      buildCycleGridStage({
        stageKey,
        quantityKey,
        baseN,
        given: givenStageKeys.includes(stageKey),
        answerStyle,
        divisionMode,
      })
    )
    .filter(Boolean);

  if (stages.length === 0) return null;

  return {
    id,
    type: "cycle-grid-fill",
    promptZh,
    promptEn,
    quantityKey,
    quantityLabelZh: getCycleGridQuantityLabelZh(quantityKey),
    quantityLabelEn: getCycleGridQuantityLabelEn(quantityKey),
    baseN,
    answerStyle,
    divisionMode,
    options: options || buildCycleGridOptions(quantityKey, answerStyle),
    stages,
  };
}

export function areAllCycleGridBlanksAnswered(question, userAnswers) {
  return (question?.stages || [])
    .filter((stage) => !stage.given)
    .every((stage) => {
      const value = userAnswers?.[stage.key];
      return typeof value === "string" && value.length > 0;
    });
}

export function checkCycleGridFillAnswer(question, userAnswers) {
  const stageResults = {};
  let isCorrect = true;

  (question?.stages || [])
    .filter((stage) => !stage.given)
    .forEach((stage) => {
      const expected = stage.correctAnswer;
      const actual = userAnswers?.[stage.key] ?? null;
      const stageCorrect = actual === expected;
      stageResults[stage.key] = stageCorrect;

      if (!stageCorrect) {
        isCorrect = false;
      }
    });

  return {
    isCorrect,
    stageResults,
  };
}

export function getCycleGridStageImage(stage) {
  const state = stage?.imageStateId ? findState(stage.imageStateId) : null;
  if (!state) return null;
  return imageMap[state.imageId] || null;
}