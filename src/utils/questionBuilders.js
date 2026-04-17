import { findState, shuffleArray } from "./gameHelpers";
import questionPools from "../data/questionPools.json";
import {
  getNextConceptCandidates,
} from "../domain/cellDivision/progression";
import {
  getInterpretationTriplet,
  getStageFamilyFromConcept,
  getStateConceptIdFromState,
} from "../domain/cellDivision/conceptMapping";
import {
  getContextualNOptionsForState,
  getImageOnlyTruthPatternForState,
  isConceptValidForStatedNFromState,
} from "../domain/cellDivision/ambiguityRules";

function inferWorldFromLevel(level) {
  const match = level?.id?.match(/^w(\d+)/i);
  return match ? Number(match[1]) : 4;
}

function getStateConceptId(stateOrStateId) {
  const state =
    typeof stateOrStateId === "string" ? findState(stateOrStateId) : stateOrStateId;
  return getStateConceptIdFromState(state);
}

function getNextConceptCandidatesForPrompt(promptStateId, choicePoolStateIds = []) {
  const promptState = findState(promptStateId);
  const promptConcept = getStateConceptId(promptState);
  if (!promptState || !promptConcept) return [];

  const candidates = getNextConceptCandidates(promptConcept, {
    normalizeConceptsForBattle: false,
  });

  if (!candidates.length) return [];

  if (!choicePoolStateIds.length) return candidates;

  const poolConcepts = new Set(
    choicePoolStateIds
      .map((stateId) => getStateConceptId(stateId))
      .filter(Boolean)
  );

  return candidates.filter((conceptId) => poolConcepts.has(conceptId));
}

function pickBestStateForConcept(targetConcept, candidateStateIds, promptState) {
  const matches = candidateStateIds
    .map((stateId) => findState(stateId))
    .filter(Boolean)
    .filter((state) => getStateConceptId(state) === targetConcept);

  if (!matches.length) return null;

  const scored = matches.map((state) => {
    let score = 0;

    if (state.cellType === promptState.cellType) score += 5;
    if (promptState.nBase != null && state.nBase === promptState.nBase) score += 3;
    if (state.divisionType === promptState.divisionType) score += 2;
    if (state.nBase != null) score += 1 / (1 + state.nBase);

    return { state, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].state.id;
}

function getDisplayConceptIdForCorrectAnswer(correctAnswer) {
  const state = findState(correctAnswer);
  return getStateConceptId(state);
}

function buildChoiceStateIds(correctAnswer, choicePoolName) {
  const pool = questionPools[choicePoolName] || [];
  const correctState = findState(correctAnswer);
  if (!correctState) return [];

  const correctConcept = getDisplayConceptIdForCorrectAnswer(correctAnswer);
  const correctImageId = correctState.imageId || null;

  const usedImageIds = new Set();
  const choices = [correctAnswer];
  if (correctImageId) usedImageIds.add(correctImageId);

  const distractorCandidates = shuffleArray(
    pool.filter((stateId) => {
      if (stateId === correctAnswer) return false;

      const candidate = findState(stateId);
      if (!candidate) return false;
      if (getStateConceptId(candidate) === correctConcept) return false;
      if (correctImageId && candidate.imageId === correctImageId) return false;

      return true;
    })
  );

  for (const stateId of distractorCandidates) {
    const candidate = findState(stateId);
    const imageId = candidate?.imageId || null;
    if (imageId && usedImageIds.has(imageId)) continue;

    choices.push(stateId);
    if (imageId) usedImageIds.add(imageId);
    if (choices.length === 4) break;
  }

  return shuffleArray(choices);
}

function truthPatternToOption(pattern) {
  const key = pattern.map((value) => (value ? "1" : "0")).join("");

  const map = {
    "100": "A",
    "010": "B",
    "001": "C",
    "101": "D",
  };

  return map[key] || null;
}

function buildOptionSet(language) {
  return language === "zh"
    ? [
        { key: "A", text: "A. 只有 (1)" },
        { key: "B", text: "B. 只有 (2)" },
        { key: "C", text: "C. 只有 (3)" },
        { key: "D", text: "D. 只有 (1) 和 (3)" },
      ]
    : [
        { key: "A", text: "A. (1) only" },
        { key: "B", text: "B. (2) only" },
        { key: "C", text: "C. (3) only" },
        { key: "D", text: "D. (1) and (3) only" },
      ];
}

function nLabelZh(statedN) {
  return `某生物的單倍體染色體數目 n = ${statedN}`;
}

function buildContextualInterpretationBundle(promptState, index) {
  const canonicalConcept = getStateConceptId(promptState);
  const triplet = getInterpretationTriplet(canonicalConcept);
  if (!triplet) return null;

  const nOptions = getContextualNOptionsForState(promptState);
  if (!nOptions.length) return null;

  const statedN = nOptions[index % nOptions.length];
  const truthPattern = triplet.conceptIds.map((conceptId) =>
    isConceptValidForStatedNFromState(promptState, conceptId, statedN)
  );

  const correctOption = truthPatternToOption(truthPattern);
  if (!correctOption) return null;

  return {
    questionZh: `下圖來自一種 ${nLabelZh(statedN)} 的生物。下圖可合理代表下列哪些階段？`,
    questionEn: `The diagram is from an organism with haploid number n = ${statedN}. Which of the following could reasonably be represented by this diagram?`,
    statementsZh: triplet.labelsZh.map((label) => `此圖可代表${label}`),
    statementsEn: triplet.labelsEn.map(
      (label) => `The diagram could represent ${label}.`
    ),
    correctOption,
    truthPattern,
    statedN,
  };
}

function buildImageOnlyInterpretationBundle(promptStateId) {
  const promptState = findState(promptStateId);
  if (!promptState) return null;

  const imageOnly = getImageOnlyTruthPatternForState(promptState);
  if (!imageOnly) return null;

  const correctOption = truthPatternToOption(imageOnly.truthPattern);
  if (!correctOption) return null;

  return {
    questionZh: "下圖可合理代表下列哪些階段？",
    questionEn: "Which of the following could reasonably be represented by this diagram?",
    statementsZh: imageOnly.triplet.labelsZh.map((label) => `此圖可代表${label}`),
    statementsEn: imageOnly.triplet.labelsEn.map(
      (label) => `The diagram could represent ${label}.`
    ),
    correctOption,
    truthPattern: imageOnly.truthPattern,
    statedN: null,
  };
}

function buildStatementsForPrompt(promptStateId, world, index, level) {
  const promptState = findState(promptStateId);
  if (!promptState) return null;

  const canUseContextual = !!buildContextualInterpretationBundle(
    promptState,
    index
  );

  const shouldForceMixed = String(level?.id || "").toLowerCase() === "w2l6";

  if (shouldForceMixed && index % 2 === 0) {
    const imageOnlyBundle = buildImageOnlyInterpretationBundle(promptStateId);
    if (imageOnlyBundle) return imageOnlyBundle;
  }

  if (canUseContextual) {
    const contextualBundle = buildContextualInterpretationBundle(
      promptState,
      index
    );
    if (contextualBundle) return contextualBundle;
  }

  return buildImageOnlyInterpretationBundle(promptStateId, world);
}

export function buildGeneratedNextStepQuestions(level) {
  const promptPool = questionPools[level.promptPool] || [];
  const choicePool = questionPools[level.choicePool] || [];
  const questionCount = level.questionCount || 0;

  return shuffleArray(promptPool)
    .slice(0, questionCount)
    .map((promptStateId, index) => {
      const promptState = findState(promptStateId);
      if (!promptState) return null;

      const nextConceptCandidates = getNextConceptCandidatesForPrompt(
        promptStateId,
        choicePool
      );
      if (!nextConceptCandidates.length) return null;

      let correctAnswer = null;
      for (const conceptId of nextConceptCandidates) {
        correctAnswer = pickBestStateForConcept(
          conceptId,
          choicePool,
          promptState
        );
        if (correctAnswer) break;
      }

      if (!correctAnswer) return null;

      return {
        id: `generated-next-step-${index + 1}`,
        promptState: promptStateId,
        correctAnswer,
        choiceStateIds: buildChoiceStateIds(correctAnswer, level.choicePool),
        questionZh: "下一步是甚麼？",
        questionEn: "What comes next?",
      };
    })
    .filter(Boolean);
}

export function buildGeneratedInterpretationQuestions(level) {
  const world = inferWorldFromLevel(level);
  const promptPool = questionPools[level.promptPool] || [];
  const questionCount = level.questionCount || 0;
  const generated = [];

  for (const promptStateId of shuffleArray(promptPool)) {
    if (generated.length >= questionCount) break;

    const bundle = buildStatementsForPrompt(
      promptStateId,
      world,
      generated.length,
      level
    );
    if (!bundle) continue;

    generated.push({
      id: `generated-interpretation-${generated.length + 1}`,
      promptState: promptStateId,
      questionZh: bundle.questionZh,
      questionEn: bundle.questionEn,
      statementsZh: bundle.statementsZh,
      statementsEn: bundle.statementsEn,
      optionsZh: buildOptionSet("zh"),
      optionsEn: buildOptionSet("en"),
      correctOption: bundle.correctOption,
      truthPattern: bundle.truthPattern,
      statedN: bundle.statedN,
    });
  }

  return generated;
}