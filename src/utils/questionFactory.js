import { QUESTION_TYPES, isKnownQuestionType } from "./questionTypes";
import {
  buildGeneratedNextStepQuestions,
  buildGeneratedInterpretationQuestions,
} from "./questionBuilders";
import { buildMixedPracticeQuestions } from "./practiceBuilders";
import { randomCellType, swapCellTypePrefix } from "./gameHelpers";
import { getWorld3SessionQuestions } from "../data/world3";
import { buildWorld4SessionPayload } from "./world4ItemBuilders";

// Contract freeze:
// Only this file should translate level.mode into the official question.type vocabulary.
// Standard gameplay pages should route by question.type, not by level.mode aliases.

function applyCellTypeToQuestion(question, cellType) {
  if (!question) return question;

  return {
    ...question,
    sessionCellType: cellType,
    correctAnswer:
      typeof question.correctAnswer === "string"
        ? swapCellTypePrefix(question.correctAnswer, cellType)
        : question.correctAnswer,
    promptState:
      typeof question.promptState === "string"
        ? swapCellTypePrefix(question.promptState, cellType)
        : question.promptState,
    choiceStateIds: (question.choiceStateIds || []).map((stateId) =>
      swapCellTypePrefix(stateId, cellType)
    ),
    correctAnswers: (question.correctAnswers || []).map((stateId) =>
      swapCellTypePrefix(stateId, cellType)
    ),
    sequence: (question.sequence || []).map((stateId) =>
      swapCellTypePrefix(stateId, cellType)
    ),
  };
}

function normalizeImageMatchQuestions(level) {
  return (level.questions || []).map((question) =>
    applyCellTypeToQuestion(
      {
        id: question.id,
        type: QUESTION_TYPES.SINGLE_SELECT,
        questionZh: question.questionZh,
        questionEn: question.questionEn,
        correctAnswer: question.correctAnswer,
        distractorPool: question.distractorPool,
      },
      randomCellType()
    )
  );
}

function normalizeMultiSelectQuestions(level) {
  return (level.questions || []).map((question) =>
    applyCellTypeToQuestion(
      {
        id: question.id,
        type: QUESTION_TYPES.MULTI_SELECT,
        questionZh: question.questionZh,
        questionEn: question.questionEn,
        choiceStateIds: question.choiceStateIds || [],
        correctAnswers: question.correctAnswers || [],
        minSelections: question.minSelections ?? null,
        maxSelections: question.maxSelections ?? null,
      },
      randomCellType()
    )
  );
}

function pickMainSequence(level) {
  const variants = level.sequenceVariants || [];
  if (variants.length > 0) {
    return variants[Math.floor(Math.random() * variants.length)];
  }
  return level.sequence || [];
}

function buildSequenceMiniQuestions(level) {
  const miniCount = level.miniSequenceCount || 0;
  if (miniCount <= 0) return [];

  const explicitMiniSequences = level.miniSequences || [];
  if (explicitMiniSequences.length > 0) {
    return [...explicitMiniSequences]
      .sort(() => Math.random() - 0.5)
      .slice(0, miniCount)
      .map((seq, index) => ({
        id: `${level.id}-mini-${index + 1}`,
        type: QUESTION_TYPES.SEQUENCE,
        questionZh: "請按正確次序排列下列三個階段。",
        questionEn: "Arrange these three stages in the correct order.",
        sequence: seq,
      }));
  }

  const fullSequence = pickMainSequence(level);
  if (fullSequence.length < 3) return [];

  const windows = [];
  for (let i = 0; i <= fullSequence.length - 3; i += 1) {
    windows.push(fullSequence.slice(i, i + 3));
  }

  return windows
    .sort(() => Math.random() - 0.5)
    .slice(0, miniCount)
    .map((seq, index) => ({
      id: `${level.id}-mini-${index + 1}`,
      type: QUESTION_TYPES.SEQUENCE,
      questionZh: "請按正確次序排列下列三個階段。",
      questionEn: "Arrange these three stages in the correct order.",
      sequence: seq,
    }));
}

function normalizeSequenceQuestions(level) {
  const cellType = randomCellType();
  const mainSequence = pickMainSequence(level);

  const mainQuestion = applyCellTypeToQuestion(
    {
      id: `${level.id}-sequence-main`,
      type: QUESTION_TYPES.SEQUENCE,
      questionZh: level.questionZh,
      questionEn: level.questionEn,
      sequence: mainSequence,
    },
    cellType
  );

  const miniQuestions = buildSequenceMiniQuestions(level).map((question) =>
    applyCellTypeToQuestion(question, cellType)
  );

  return [mainQuestion, ...miniQuestions];
}

function normalizeNextStepQuestions(level) {
  return buildGeneratedNextStepQuestions(level).map((question) =>
    applyCellTypeToQuestion(
      {
        id: question.id,
        type: QUESTION_TYPES.NEXT_STEP,
        questionZh: question.questionZh,
        questionEn: question.questionEn,
        promptState: question.promptState,
        correctAnswer: question.correctAnswer,
        choiceStateIds: question.choiceStateIds || [],
      },
      randomCellType()
    )
  );
}

function normalizeInterpretationQuestions(level) {
  return buildGeneratedInterpretationQuestions(level).map((question) =>
    applyCellTypeToQuestion(
      {
        id: question.id,
        type: QUESTION_TYPES.INTERPRETATION_COMBO,
        questionZh: question.questionZh,
        questionEn: question.questionEn,
        promptState: question.promptState,
        statementsZh: question.statementsZh || [],
        statementsEn: question.statementsEn || [],
        optionsZh: question.optionsZh || [],
        optionsEn: question.optionsEn || [],
        correctOption: question.correctOption,
        truthPattern: question.truthPattern || [],
      },
      randomCellType()
    )
  );
}

function normalizePracticeQuestions(level) {
  return buildMixedPracticeQuestions(level).map((question) => {
    if (question.type === QUESTION_TYPES.SINGLE_SELECT) {
      return applyCellTypeToQuestion(
        {
          id: question.id,
          type: QUESTION_TYPES.SINGLE_SELECT,
          questionZh: question.questionZh,
          questionEn: question.questionEn,
          correctAnswer: question.correctAnswer,
          distractorPool: question.distractorPool,
        },
        randomCellType()
      );
    }

    if (question.type === QUESTION_TYPES.MULTI_SELECT) {
      return applyCellTypeToQuestion(
        {
          id: question.id,
          type: QUESTION_TYPES.MULTI_SELECT,
          questionZh: question.questionZh,
          questionEn: question.questionEn,
          choiceStateIds: question.choiceStateIds || [],
          correctAnswers: question.correctAnswers || [],
          minSelections: question.minSelections ?? null,
          maxSelections: question.maxSelections ?? null,
        },
        randomCellType()
      );
    }

    if (question.type === QUESTION_TYPES.NEXT_STEP) {
      return applyCellTypeToQuestion(
        {
          id: question.id,
          type: QUESTION_TYPES.NEXT_STEP,
          questionZh: question.questionZh,
          questionEn: question.questionEn,
          promptState: question.promptState,
          correctAnswer: question.correctAnswer,
          choiceStateIds: question.choiceStateIds || [],
        },
        randomCellType()
      );
    }

    return question;
  });
}

function buildWorld4SessionEntry(level) {
  const payload = buildWorld4SessionPayload(level);

  return [
    {
      id: `${level.id}-timeline-session`,
      type: QUESTION_TYPES.TIMELINE_BELT_SESSION,
      mode: "timeline-belt",
      worldId: level.worldId,
      levelId: level.id,
      questionZh: level.titleZh || "請在正確時間位置點擊輸送帶項目。",
      questionEn: level.titleEn || "Click each belt item at the correct timeline position.",
      sessionPayload: payload,
      graphId: payload.graphId,
      sessionContext: payload.sessionContext,
      initialQueue: payload.initialQueue,
      spawnPool: payload.spawnPool,
    },
  ];
}

function buildWorld5ConceptPairEntry(level) {
  return [
    {
      id: `${level.id}-concept-pair-session`,
      type: QUESTION_TYPES.WORLD5_CONCEPT_PAIR_SESSION,
      mode: "world5-concept-pair",
      worldId: level.worldId,
      levelId: level.id,
      questionZh: level.titleZh || "World 5 concept pair",
      questionEn: level.titleEn || "World 5 concept pair",
    },
  ];
}

function buildWorld5CycleCountingEntry(level) {
  return [
    {
      id: `${level.id}-cycle-counting-session`,
      type: QUESTION_TYPES.WORLD5_CYCLE_COUNTING_SESSION,
      mode: "world5-cycle-counting",
      worldId: level.worldId,
      levelId: level.id,
      questionZh: level.titleZh || "World 5 cycle counting",
      questionEn: level.titleEn || "World 5 cycle counting",
    },
  ];
}

function buildWorld5IndependentAssortmentEntry(level) {
  return [
    {
      id: `${level.id}-independent-assortment-session`,
      type: QUESTION_TYPES.WORLD5_INDEPENDENT_ASSORTMENT_SESSION,
      mode: "world5-independent-assortment",
      worldId: level.worldId,
      levelId: level.id,
      questionZh: level.titleZh || "同源染色體對的獨立分配",
      questionEn: level.titleEn || "Independent Assortment of Homologous Pairs",
    },
  ];
}

function buildWorld5FertilizationEntry(level) {
  return [
    {
      id: `${level.id}-fertilization-session`,
      type: QUESTION_TYPES.WORLD5_FERTILIZATION_SESSION,
      mode: "world5-fertilization",
      worldId: level.worldId,
      levelId: level.id,
      questionZh: level.titleZh || "受精後重新形成同源染色體對",
      questionEn: level.titleEn || "Fertilization Rebuilds Homologous Pairs",
    },
  ];
}

function buildWorld5CrossingOverOnlyEntry(level) {
  return [
    {
      id: `${level.id}-crossing-over-only-session`,
      type: QUESTION_TYPES.WORLD5_CROSSING_OVER_SESSION,
      mode: "world5-crossing-over",
      worldId: level.worldId,
      levelId: level.id,
      questionZh: level.titleZh || "同源染色體互換",
      questionEn: level.titleEn || "Crossing Over of Homologous Pairs",
    },
  ];
}

function buildWorld5CrossingOverEntry(level) {
  return [
    {
      id: `${level.id}-crossing-over-session`,
      type: QUESTION_TYPES.WORLD5_INDEPENDENT_ASSORTMENT_CROSSING_OVER_SESSION,
      mode: "world5-independent-assortment-crossing-over",
      worldId: level.worldId,
      levelId: level.id,
      questionZh: level.titleZh || "獨立分配與互換",
      questionEn: level.titleEn || "Independent Assortment and Crossing Over",
    },
  ];
}


function validateQuestionShape(question, level) {
  // Small guardrail against drift:
  // if a new question.type appears without being registered in questionTypes.js,
  // fail here instead of silently letting GamePage and rounds drift apart.
  if (!question || typeof question !== "object") {
    throw new Error(`Invalid session question for ${level?.id ?? "unknown level"}: expected object.`);
  }

  if (!isKnownQuestionType(question.type)) {
    throw new Error(
      `Unknown question.type "${question.type ?? "(empty)"}" generated for ${level?.id ?? "unknown level"}.`
    );
  }
}

function validateSessionQuestions(questions, level) {
  questions.forEach((question) => validateQuestionShape(question, level));
  return questions;
}

export function buildSessionQuestions(level) {
  // This is the single official session-question builder entry point.
  // If a level needs a new gameplay type, add the type to questionTypes.js first,
  // then update the translation here deliberately.
  if (!level) return [];

  if (level.worldId === "world3") {
    const world3Questions = getWorld3SessionQuestions(level.id);
    if (world3Questions) {
      return validateSessionQuestions(world3Questions, level);
    }
  }

  if (level.mode === "timeline-belt" || level.worldId === "world4") {
    return validateSessionQuestions(buildWorld4SessionEntry(level), level);
  }

  if (level.mode === "world5-concept-pair") {
    return validateSessionQuestions(buildWorld5ConceptPairEntry(level), level);
  }

  if (level.mode === "world5-cycle-counting") {
    return validateSessionQuestions(buildWorld5CycleCountingEntry(level), level);
  }

  if (level.mode === "world5-independent-assortment") {
    return validateSessionQuestions(buildWorld5IndependentAssortmentEntry(level), level);
  }

  if (level.mode === "world5-crossing-over") {
    return validateSessionQuestions(buildWorld5CrossingOverOnlyEntry(level), level);
  }

  if (level.mode === "world5-independent-assortment-crossing-over") {
    return validateSessionQuestions(buildWorld5CrossingOverEntry(level), level);
  }

  if (level.mode === "world5-fertilization") {
    return validateSessionQuestions(buildWorld5FertilizationEntry(level), level);
  }

  if (level.mode === "image-match-set") {
    return validateSessionQuestions(normalizeImageMatchQuestions(level), level);
  }

  if (level.mode === "image-multi-select-set") {
    return validateSessionQuestions(normalizeMultiSelectQuestions(level), level);
  }

  if (level.mode === "sequence-set") {
    return validateSessionQuestions(normalizeSequenceQuestions(level), level);
  }

  if (level.mode === "next-step-generated-set") {
    return validateSessionQuestions(normalizeNextStepQuestions(level), level);
  }

  if (level.mode === "generated-interpretation") {
    return validateSessionQuestions(normalizeInterpretationQuestions(level), level);
  }

  if (level.mode === "practice-generated" && level.generator === "mixed-practice") {
    return validateSessionQuestions(normalizePracticeQuestions(level), level);
  }

  return [];
}