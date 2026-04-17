import { getWorld3EvidenceProfile } from "../domain/cellDivision/world3EvidenceRules";

export const W3_QUANTITY_FIELD_KEYS = [
  "chromosomeCountPerCell",
  "chromatidCountPerCell",
  "dnaMoleculeCountPerCell",
];

export const W3_ANSWER_STYLES = {
  ABSOLUTE: "absolute",
  RELATIVE_N: "relative_n",
};

export const NOT_VISIBLE = "not visible";

export function buildAbsoluteNumberOptions(max = 40, includeNotVisible = false) {
  const values = Array.from({ length: max }, (_, i) => String(i + 1));
  return includeNotVisible ? [NOT_VISIBLE, ...values] : values;
}

export function buildRelativeNOptions(includeNotVisible = false) {
  const values = ["1 × n", "2 × n", "3 × n", "4 × n"];
  return includeNotVisible ? [NOT_VISIBLE, ...values] : values;
}

export function getFieldLabelZh(fieldKey) {
  if (fieldKey === "chromosomeCountPerCell") return "Chromosome";
  if (fieldKey === "chromatidCountPerCell") return "Chromatid";
  if (fieldKey === "dnaMoleculeCountPerCell") return "DNA";
  return fieldKey;
}

export function getFieldLabelEn(fieldKey) {
  if (fieldKey === "chromosomeCountPerCell") return "Chromosome";
  if (fieldKey === "chromatidCountPerCell") return "Chromatid";
  if (fieldKey === "dnaMoleculeCountPerCell") return "DNA";
  return fieldKey;
}

export function isSupportedW3FieldKey(fieldKey) {
  return W3_QUANTITY_FIELD_KEYS.includes(fieldKey);
}

export function fieldCanUseNotVisible(fieldKey) {
  return (
    fieldKey === "chromosomeCountPerCell" ||
    fieldKey === "chromatidCountPerCell"
  );
}

export function getCorrectAnswerForField(state, fieldKey, answerStyle = W3_ANSWER_STYLES.ABSOLUTE) {
  if (!state?.id || !isSupportedW3FieldKey(fieldKey)) return null;

  const profile = getWorld3EvidenceProfile(state);
  if (!profile) return null;

  const value = profile.quantities?.[fieldKey];

  if (value == null) {
    return fieldCanUseNotVisible(fieldKey) ? NOT_VISIBLE : null;
  }

  if (answerStyle === W3_ANSWER_STYLES.ABSOLUTE) {
    return String(value);
  }

  if (answerStyle === W3_ANSWER_STYLES.RELATIVE_N) {
    const baseN = profile.baseN;
    if (!baseN || typeof value !== "number") return null;

    const multiplier = value / baseN;

    if (!Number.isInteger(multiplier)) return null;
    if (![1, 2, 3, 4].includes(multiplier)) return null;

    return `${multiplier} × n`;
  }

  return null;
}

export function buildFieldOptions({
  fieldKey,
  answerStyle = W3_ANSWER_STYLES.ABSOLUTE,
  includeNotVisible = false,
  maxAbsolute = 40,
}) {
  const allowNotVisible = includeNotVisible && fieldCanUseNotVisible(fieldKey);

  if (answerStyle === W3_ANSWER_STYLES.RELATIVE_N) {
    return buildRelativeNOptions(allowNotVisible);
  }

  return buildAbsoluteNumberOptions(maxAbsolute, allowNotVisible);
}

export function buildMultiDropdownQuantityQuestion({
  id,
  promptZh,
  promptEn,
  stateId,
  fieldKeys,
  answerStyle = W3_ANSWER_STYLES.ABSOLUTE,
  includeNotVisibleFor = [],
  maxAbsolute = 40,
}) {
  if (!id || !stateId || !Array.isArray(fieldKeys) || fieldKeys.length === 0) {
    return null;
  }

  const state = { id: stateId };

  const fields = fieldKeys
    .filter(isSupportedW3FieldKey)
    .map((fieldKey) => {
      const includeNotVisible = includeNotVisibleFor.includes(fieldKey);
      const correctAnswer = getCorrectAnswerForField(state, fieldKey, answerStyle);

      return {
        key: fieldKey,
        labelZh: getFieldLabelZh(fieldKey),
        labelEn: getFieldLabelEn(fieldKey),
        options: buildFieldOptions({
          fieldKey,
          answerStyle,
          includeNotVisible,
          maxAbsolute,
        }),
        correctAnswer,
      };
    })
    .filter((field) => field.correctAnswer != null);

  if (fields.length === 0) return null;

  return {
    id,
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId,
    answerStyle,
    fields,
  };
}

export function checkMultiDropdownQuantityAnswer(question, userAnswers) {
  const fieldResults = {};
  let isCorrect = true;

  (question?.fields || []).forEach((field) => {
    const expected = field.correctAnswer;
    const actual = userAnswers?.[field.key] ?? null;
    const fieldCorrect = actual === expected;
    fieldResults[field.key] = fieldCorrect;

    if (!fieldCorrect) {
      isCorrect = false;
    }
  });

  return {
    isCorrect,
    fieldResults,
  };
}

export function areAllFieldsAnswered(question, userAnswers) {
  return (question?.fields || []).every((field) => {
    const value = userAnswers?.[field.key];
    return typeof value === "string" && value.length > 0;
  });
}

export function buildW3AbsoluteQuestion({
  id,
  promptZh,
  promptEn,
  stateId,
  fieldKeys,
  includeNotVisibleFor = [],
  maxAbsolute = 40,
}) {
  return buildMultiDropdownQuantityQuestion({
    id,
    promptZh,
    promptEn,
    stateId,
    fieldKeys,
    answerStyle: W3_ANSWER_STYLES.ABSOLUTE,
    includeNotVisibleFor,
    maxAbsolute,
  });
}

export function buildW3RelativeQuestion({
  id,
  promptZh,
  promptEn,
  stateId,
  fieldKeys,
  includeNotVisibleFor = [],
}) {
  return buildMultiDropdownQuantityQuestion({
    id,
    promptZh,
    promptEn,
    stateId,
    fieldKeys,
    answerStyle: W3_ANSWER_STYLES.RELATIVE_N,
    includeNotVisibleFor,
  });
}