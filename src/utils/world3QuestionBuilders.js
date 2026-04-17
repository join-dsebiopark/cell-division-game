import imageMap from "../data/imageMap";
import { findState } from "./gameHelpers";

export const NOT_VISIBLE = "not visible";

export const W3_ANSWER_STYLES = {
  ABSOLUTE: "absolute",
  RELATIVE_N: "relative_n",
};

export const W3_FIELD_LABELS = {
  chromosomeCountPerCell: {
    zh: "Chromosome",
    en: "Chromosome",
  },
  chromatidCountPerCell: {
    zh: "Chromatid",
    en: "Chromatid",
  },
  dnaMoleculeCountPerCell: {
    zh: "DNA",
    en: "DNA",
  },
};

export function isSupportedW3FieldKey(fieldKey) {
  return Object.prototype.hasOwnProperty.call(W3_FIELD_LABELS, fieldKey);
}

export function getFieldLabelZh(fieldKey) {
  return W3_FIELD_LABELS[fieldKey]?.zh || fieldKey;
}

export function getFieldLabelEn(fieldKey) {
  return W3_FIELD_LABELS[fieldKey]?.en || fieldKey;
}

export function buildAbsoluteNumberOptions({
  max = 40,
  includeNotVisible = false,
  includeZero = true,
}) {
  const start = includeZero ? 0 : 1;
  const values = Array.from(
    { length: max - start + 1 },
    (_, i) => String(i + start)
  );
  return includeNotVisible ? [NOT_VISIBLE, ...values] : values;
}

export function buildRelativeNOptions({
  includeNotVisible = false,
  includeZero = true,
}) {
  const values = [
    ...(includeZero ? ["0"] : []),
    "1 × n",
    "2 × n",
    "3 × n",
    "4 × n",
  ];
  return includeNotVisible ? [NOT_VISIBLE, ...values] : values;
}

export function buildOptionsForField({
  fieldKey,
  answerStyle,
  correctAnswer,
}) {
  const includeNotVisible =
    fieldKey !== "dnaMoleculeCountPerCell" && correctAnswer === NOT_VISIBLE;

  if (answerStyle === W3_ANSWER_STYLES.RELATIVE_N) {
    return buildRelativeNOptions({
      includeNotVisible,
      includeZero: true,
    });
  }

  return buildAbsoluteNumberOptions({
    max: 40,
    includeNotVisible,
    includeZero: true,
  });
}

export function buildQuantityField({
  fieldKey,
  answerStyle,
  correctAnswer,
}) {
  if (!isSupportedW3FieldKey(fieldKey)) return null;
  if (typeof correctAnswer !== "string" || !correctAnswer.length) return null;

  return {
    key: fieldKey,
    labelZh: getFieldLabelZh(fieldKey),
    labelEn: getFieldLabelEn(fieldKey),
    options: buildOptionsForField({
      fieldKey,
      answerStyle,
      correctAnswer,
    }),
    correctAnswer,
  };
}

export function buildManualSingleStateQuantityQuestion({
  id,
  promptZh,
  promptEn,
  stateId,
  fieldKeys,
  correctAnswersByField,
  answerStyle = W3_ANSWER_STYLES.ABSOLUTE,
}) {
  if (!id || !stateId || !Array.isArray(fieldKeys) || fieldKeys.length === 0) {
    return null;
  }

  const state = findState(stateId);
  if (!state) return null;

  const fields = fieldKeys
    .map((fieldKey) =>
      buildQuantityField({
        fieldKey,
        answerStyle,
        correctAnswer: correctAnswersByField?.[fieldKey] ?? null,
      })
    )
    .filter(Boolean);

  if (fields.length !== fieldKeys.length) return null;

  return {
    id,
    type: "multi-dropdown-quantity",
    promptZh,
    promptEn,
    stateId,
    imageSrc: imageMap[state.imageId] || null,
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