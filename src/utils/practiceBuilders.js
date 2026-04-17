import { shuffleArray, findState } from "./gameHelpers";
import questionPools from "../data/questionPools.json";
import { getWorldPolicy } from "../domain/cellDivision/pedagogy";
import { getConceptsForEvidence } from "../domain/cellDivision/validators";
import { getNextConceptCandidates } from "../domain/cellDivision/progression";
import {
  getStageFamilyFromConcept,
  getStateConceptIdFromState,
  getStateEvidenceIdFromState,
} from "../domain/cellDivision/conceptMapping";

function inferWorldFromLevel(level) {
  const match = level?.id?.match(/^w(\d+)/i);
  return match ? Number(match[1]) : 4;
}

function getStateEvidenceId(stateOrStateId) {
  const state =
    typeof stateOrStateId === "string" ? findState(stateOrStateId) : stateOrStateId;
  return getStateEvidenceIdFromState(state);
}

function getStateConceptId(stateOrStateId) {
  const state =
    typeof stateOrStateId === "string" ? findState(stateOrStateId) : stateOrStateId;
  return getStateConceptIdFromState(state);
}

function getStateConcepts(stateId, world, ambiguityPolicyOverride = null) {
  const state = findState(stateId);
  if (!state) return [];

  const evidenceId = getStateEvidenceId(state);
  if (!evidenceId) return [];

  const worldPolicy = getWorldPolicy(world);

  return getConceptsForEvidence(evidenceId, {
    world,
    ambiguityPolicy: ambiguityPolicyOverride ?? worldPolicy.ambiguityPolicy,
    enabledConcepts: worldPolicy.enabledConcepts,
  });
}

function buildChoiceStateIds(correctAnswer, choicePoolName) {
  const pool = questionPools[choicePoolName] || [];
  const correctConcept = getStateConceptId(correctAnswer);

  const distractors = pool.filter((stateId) => {
    if (stateId === correctAnswer) return false;
    return getStateConceptId(stateId) !== correctConcept;
  });

  return shuffleArray([correctAnswer, ...shuffleArray(distractors).slice(0, 3)]);
}

function buildSingleSelectPracticeQuestion(index) {
  const candidates = [
    {
      correctAnswer: "plant_mitosis_prophase_n2",
      distractorPool: "world1_basic_stages",
      questionZh: "哪一張圖顯示前期？",
      questionEn: "Which image shows prophase?",
    },
    {
      correctAnswer: "plant_mitosis_metaphase_n2",
      distractorPool: "world1_basic_stages",
      questionZh: "哪一張圖顯示中期？",
      questionEn: "Which image shows metaphase?",
    },
    {
      correctAnswer: "plant_mitosis_anaphase_n2",
      distractorPool: "world1_basic_stages",
      questionZh: "哪一張圖顯示後期？",
      questionEn: "Which image shows anaphase?",
    },
    {
      correctAnswer: "plant_telophase",
      distractorPool: "world1_basic_stages",
      questionZh: "哪一張圖顯示末期？",
      questionEn: "Which image shows telophase?",
    },
    {
      correctAnswer: "plant_cytokinesis",
      distractorPool: "world1_basic_stages",
      questionZh: "哪一張圖顯示細胞質分裂？",
      questionEn: "Which image shows cytokinesis?",
    },
  ];

  const picked = shuffleArray(candidates)[0];

  return {
    id: `practice-single-${index + 1}`,
    type: "single-select",
    questionZh: picked.questionZh,
    questionEn: picked.questionEn,
    correctAnswer: picked.correctAnswer,
    distractorPool: picked.distractorPool,
  };
}

function buildMultiSelectPracticeQuestion(index) {
  const pools = [
    {
      questionZh: "選出所有顯示前期的圖片。",
      questionEn: "Select all images showing prophase.",
      choiceStateIds: [
        "plant_mitosis_prophase_n2",
        "plant_mitosis_prophase_n3",
        "plant_mitosis_prophase_n4",
        "plant_mitosis_metaphase_n2",
        "plant_mitosis_anaphase_n3",
        "plant_interphase",
      ],
      correctAnswers: [
        "plant_mitosis_prophase_n2",
        "plant_mitosis_prophase_n3",
        "plant_mitosis_prophase_n4",
      ],
    },
    {
      questionZh: "選出所有顯示中期的圖片。",
      questionEn: "Select all images showing metaphase.",
      choiceStateIds: [
        "plant_mitosis_metaphase_n2",
        "plant_mitosis_metaphase_n3",
        "plant_mitosis_metaphase_n4",
        "plant_mitosis_prophase_n2",
        "plant_mitosis_anaphase_n3",
        "plant_telophase",
      ],
      correctAnswers: [
        "plant_mitosis_metaphase_n2",
        "plant_mitosis_metaphase_n3",
        "plant_mitosis_metaphase_n4",
      ],
    },
    {
      questionZh: "選出所有顯示後期的圖片。",
      questionEn: "Select all images showing anaphase.",
      choiceStateIds: [
        "plant_mitosis_anaphase_n2",
        "plant_mitosis_anaphase_n3",
        "plant_mitosis_anaphase_n4",
        "plant_mitosis_metaphase_n2",
        "plant_mitosis_prophase_n3",
        "plant_cytokinesis",
      ],
      correctAnswers: [
        "plant_mitosis_anaphase_n2",
        "plant_mitosis_anaphase_n3",
        "plant_mitosis_anaphase_n4",
      ],
    },
  ];

  const picked = shuffleArray(pools)[0];

  return {
    id: `practice-multi-${index + 1}`,
    type: "multi-select",
    questionZh: picked.questionZh,
    questionEn: picked.questionEn,
    choiceStateIds: picked.choiceStateIds,
    correctAnswers: picked.correctAnswers,
  };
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

function buildNextStepPracticeQuestion(index, world) {
  const promptPool = questionPools.world1_next_step_prompt_pool || [];
  const choicePool = questionPools.world1_next_step_choice_pool || [];
  const promptStateId = shuffleArray(promptPool)[0];
  const promptState = findState(promptStateId);

  if (!promptState) return null;

  const nextConceptCandidates = getNextConceptCandidatesForPrompt(
    promptStateId,
    choicePool
  );

  let correctAnswer = null;
  for (const conceptId of nextConceptCandidates) {
    correctAnswer = pickBestStateForConcept(conceptId, choicePool, promptState);
    if (correctAnswer) break;
  }

  if (!correctAnswer) return null;

  return {
    id: `practice-next-${index + 1}`,
    type: "next-step",
    questionZh: "下一步是甚麼？",
    questionEn: "What comes next?",
    promptState: promptStateId,
    correctAnswer,
    choiceStateIds: buildChoiceStateIds(
      correctAnswer,
      "world1_next_step_choice_pool"
    ),
    meta: {
      world,
      interpretations: getStateConcepts(promptStateId, world, "enabled"),
      stageFamily: getStageFamilyFromConcept(getStateConceptId(promptStateId)),
    },
  };
}

export function buildMixedPracticeQuestions(level) {
  const world = inferWorldFromLevel(level);
  const questionCount = level.questionCount || 8;
  const practiceTypes = level.practiceTypes || [
    "single-select",
    "multi-select",
    "next-step",
  ];

  const builders = {
    "single-select": buildSingleSelectPracticeQuestion,
    "multi-select": buildMultiSelectPracticeQuestion,
    "next-step": (index) => buildNextStepPracticeQuestion(index, world),
  };

  const questions = [];

  for (let i = 0; i < questionCount; i += 1) {
    const type = practiceTypes[i % practiceTypes.length];
    const builder = builders[type];
    if (!builder) continue;

    const question = builder(i);
    if (question) questions.push(question);
  }

  return shuffleArray(questions);
}