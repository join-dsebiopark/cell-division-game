import states from "../data/states.json";
import questionPools from "../data/questionPools.json";

export function findState(stateId) {
  return states.find((state) => state.id === stateId) || null;
}

export function shuffleArray(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function swapCellTypePrefix(stateId, cellType) {
  if (!stateId || (cellType !== "plant" && cellType !== "animal")) return stateId;
  if (stateId.startsWith("plant_")) return stateId.replace("plant_", `${cellType}_`);
  if (stateId.startsWith("animal_")) return stateId.replace("animal_", `${cellType}_`);
  return stateId;
}

export function inferCellTypeFromStateId(stateId) {
  if (typeof stateId !== "string") return "plant";
  if (stateId.startsWith("animal_")) return "animal";
  return "plant";
}

export function getLocalizedCellTypeLabel(cellType, language) {
  if (cellType === "animal") {
    return language === "zh" ? "動物細胞" : "Animal cell";
  }
  return language === "zh" ? "植物細胞" : "Plant cell";
}

export function randomCellType() {
  return Math.random() < 0.5 ? "plant" : "animal";
}

export function buildChoices(correctAnswer, distractorPoolName) {
  const pool = questionPools[distractorPoolName] || [];
  const cellType = inferCellTypeFromStateId(correctAnswer);
  const normalizedPool = pool.map((stateId) => swapCellTypePrefix(stateId, cellType));
  const distractorCandidates = normalizedPool.filter((stateId) => stateId !== correctAnswer);
  const shuffled = shuffleArray(distractorCandidates);
  return shuffleArray([correctAnswer, ...shuffled.slice(0, 3)]);
}

export function arraysHaveSameMembers(a, b) {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((value, index) => value === sortedB[index]);
}
