import { shuffleArray } from "../../utils/gameHelpers";
import w3l1SampleQuestions from "./w3l1SampleQuestions";
import w3l2SampleQuestions from "./w3l2SampleQuestions";
import w3l3SampleQuestions from "./w3l3SampleQuestions";
import w3l4SampleQuestions from "./w3l4SampleQuestions";
import w3l5SampleQuestions from "./w3l5SampleQuestions";
import w3l6SampleQuestions from "./w3l6SampleQuestions";
import w3l7SampleQuestions from "./w3l7SampleQuestions";
import w3l8SampleQuestions from "./w3l8SampleQuestions";
import w3l9SampleQuestions from "./w3l9SampleQuestions";
import w3l10SampleQuestions from "./w3l10SampleQuestions";
import w3l11SampleQuestions from "./w3l11SampleQuestions";
import w3l12SampleQuestions from "./w3l12SampleQuestions";

export const world3QuestionSets = {
  w3l1: w3l1SampleQuestions,
  w3l2: w3l2SampleQuestions,
  w3l3: w3l3SampleQuestions,
  w3l4: w3l4SampleQuestions,
  w3l5: w3l5SampleQuestions,
  w3l6: w3l6SampleQuestions,
  w3l7: w3l7SampleQuestions,
  w3l8: w3l8SampleQuestions,
  w3l9: w3l9SampleQuestions,
  w3l10: w3l10SampleQuestions,
  w3l11: w3l11SampleQuestions,
  w3l12: w3l12SampleQuestions,
};

function shuffleAll(questions) {
  return shuffleArray(questions);
}

function shuffleTake(questions, count) {
  return shuffleArray(questions).slice(0, count);
}

function keepFirstShuffleRest(questions) {
  const [firstQuestion, ...restQuestions] = questions;
  if (!firstQuestion) return [];
  return [firstQuestion, ...shuffleArray(restQuestions)];
}

function pickMeiosisAnaphaseMix(questions) {
  const anaphaseIIQuestions = questions.filter((question) =>
    String(question.stateId || "").includes("meiosisII_anaphase")
  );

  const otherQuestions = questions.filter(
    (question) => !String(question.stateId || "").includes("meiosisII_anaphase")
  );

  const pickedAnaphaseII = shuffleArray(anaphaseIIQuestions).slice(0, 2);
  const pickedOthers = shuffleArray(otherQuestions).slice(0, 3);

  return shuffleArray([...pickedAnaphaseII, ...pickedOthers]);
}

const world3SessionBuilders = {
  w3l1: (questions) => shuffleAll(questions),
  w3l2: (questions) => shuffleTake(questions, 5),
  w3l3: (questions) => shuffleAll(questions),
  w3l4: (questions) => shuffleAll(questions),
  w3l5: (questions) => shuffleTake(questions, 5),
  w3l6: (questions) => keepFirstShuffleRest(questions),
  w3l7: (questions) => pickMeiosisAnaphaseMix(questions),
  w3l8: (questions) => pickMeiosisAnaphaseMix(questions),
  w3l9: (questions) => keepFirstShuffleRest(questions),
  w3l10: (questions) => pickMeiosisAnaphaseMix(questions),
  w3l11: (questions) => pickMeiosisAnaphaseMix(questions),
  w3l12: (questions) => keepFirstShuffleRest(questions),
};

export function getWorld3SessionQuestions(levelId) {
  const questions = world3QuestionSets[levelId];
  if (!questions) return null;

  const buildSession = world3SessionBuilders[levelId];
  if (!buildSession) return questions;

  return buildSession(questions);
}