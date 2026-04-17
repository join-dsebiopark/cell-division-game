import { findAllBattleValidSets } from "./cardBattleRules";

function descriptionCount(set) {
  return set.cards.filter((card) => card.cardType === "description").length;
}

export function compareBattleAiSets(a, b) {
  const aComboPriority = a.size >= 3 ? 1 : 0;
  const bComboPriority = b.size >= 3 ? 1 : 0;

  if (bComboPriority !== aComboPriority) return bComboPriority - aComboPriority;
  if (b.size !== a.size) return b.size - a.size;

  if (a.setType !== b.setType) {
    if (a.setType === "sequence") return -1;
    if (b.setType === "sequence") return 1;
  }

  const descDiff = descriptionCount(b) - descriptionCount(a);
  if (descDiff !== 0) return descDiff;

  return 0;
}

export function pickBestBattleAiMove({ tableCards, ...options }) {
  const { allSets } = findAllBattleValidSets({ tableCards, ...options });

  if (!allSets.length) return null;

  const sorted = [...allSets].sort(compareBattleAiSets);
  const best = sorted[0];
  const tiedBest = sorted.filter((set) => compareBattleAiSets(set, best) === 0);

  return tiedBest[Math.floor(Math.random() * tiedBest.length)] ?? null;
}
