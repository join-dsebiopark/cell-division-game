// Official frozen question.type vocabulary.
// questionFactory is the only level.mode -> question.type translation layer.
// GamePage routes by question.type from this file.
// Do not add aliases casually. If a new gameplay type is truly needed,
// add it here first and update both questionFactory and GamePage deliberately.

export const QUESTION_TYPES = Object.freeze({
  SINGLE_SELECT: "single-select",
  MULTI_SELECT: "multi-select",
  SEQUENCE: "sequence",
  NEXT_STEP: "next-step",
  INTERPRETATION_COMBO: "interpretation-combo",
  MULTI_DROPDOWN_QUANTITY: "multi-dropdown-quantity",
  CYCLE_GRID_FILL: "cycle-grid-fill",
  TIMELINE_BELT_SESSION: "timeline-belt-session",
  WORLD5_CONCEPT_PAIR_SESSION: "world5-concept-pair-session",
  WORLD5_CYCLE_COUNTING_SESSION: "world5-cycle-counting-session",
  WORLD5_FERTILIZATION_SESSION: "world5-fertilization-session",
  WORLD5_INDEPENDENT_ASSORTMENT_SESSION: "world5-independent-assortment-session",
  WORLD5_CROSSING_OVER_SESSION: "world5-crossing-over-session",
  WORLD5_INDEPENDENT_ASSORTMENT_CROSSING_OVER_SESSION:
    "world5-independent-assortment-crossing-over-session",
});

export const KNOWN_QUESTION_TYPES = Object.freeze(Object.values(QUESTION_TYPES));

export const STANDARD_QUESTION_TYPES = Object.freeze([
  QUESTION_TYPES.SINGLE_SELECT,
  QUESTION_TYPES.MULTI_SELECT,
  QUESTION_TYPES.SEQUENCE,
  QUESTION_TYPES.NEXT_STEP,
  QUESTION_TYPES.INTERPRETATION_COMBO,
  QUESTION_TYPES.MULTI_DROPDOWN_QUANTITY,
  QUESTION_TYPES.CYCLE_GRID_FILL,
]);


export const UNIVERSAL_CLEAR_QUESTION_TYPES = Object.freeze([
  QUESTION_TYPES.SINGLE_SELECT,
  QUESTION_TYPES.MULTI_SELECT,
  QUESTION_TYPES.SEQUENCE,
  QUESTION_TYPES.NEXT_STEP,
  QUESTION_TYPES.INTERPRETATION_COMBO,
  QUESTION_TYPES.MULTI_DROPDOWN_QUANTITY,
  QUESTION_TYPES.CYCLE_GRID_FILL,
]);

const KNOWN_QUESTION_TYPE_SET = new Set(KNOWN_QUESTION_TYPES);

export function isKnownQuestionType(type) {
  return KNOWN_QUESTION_TYPE_SET.has(type);
}
