import { useEffect, useMemo, useState } from "react";
import World5ChromosomeStatsRow from "./world5/World5ChromosomeStatsRow";
import World5ChromosomeRevealRound from "./world5/World5ChromosomeRevealRound";
import {
  countLevel7Matches,
  createWorld5CrossingOverOnlyRoundState,
  getWorld5CrossingOverCountOptions,
  rerollWorld5CrossingOverOnlyState,
  resetWorld5CrossingOverOnlyStateForCrossingOverCount,
  resetWorld5CrossingOverOnlyStateForN,
} from "../../domain/cellDivision/world5/world5CrossingOverModel";
import {
  loadWorld5SelectedNBase,
  saveWorld5SelectedNBase,
} from "../../domain/cellDivision/world5/world5ProgressState";

export default function World5CrossingOverOnlyRound({
  language,
  level,
  onLanguageChange,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onOpenLevel,
  onCompleteLevel,
}) {
  const initialN = useMemo(
    () => level?.nBase || loadWorld5SelectedNBase(3) || 3,
    [level?.nBase]
  );

  const [roundState, setRoundState] = useState(() =>
    createWorld5CrossingOverOnlyRoundState({
      n: initialN,
      crossingOverCount: 1,
    })
  );

  useEffect(() => {
    setRoundState(
      createWorld5CrossingOverOnlyRoundState({
        n: initialN,
        crossingOverCount: 1,
      })
    );
  }, [level?.id, initialN]);

  const currentMatches = useMemo(
    () => countLevel7Matches(roundState.currentScene.resultCells, roundState.targetScene.resultCells),
    [roundState]
  );

  function handleChooseN(nextN) {
    saveWorld5SelectedNBase(nextN);
    setRoundState((prev) => resetWorld5CrossingOverOnlyStateForN(prev, nextN));
  }

  function handleChooseCrossingOverCount(nextCount) {
    setRoundState((prev) =>
      resetWorld5CrossingOverOnlyStateForCrossingOverCount(prev, nextCount)
    );
  }

  function handleRestartLocal() {
    setRoundState(
      createWorld5CrossingOverOnlyRoundState({
        n: roundState.n,
        crossingOverCount: roundState.crossingOverCount,
      })
    );
  }

  const stats = (
    <World5ChromosomeStatsRow
      items={[
        { label: language === "zh" ? "得分" : "Score", value: roundState.score },
        {
          label: language === "zh" ? "重新排列次數" : "Rearrange Count",
          value: roundState.rerollCount,
        },
        { label: language === "zh" ? "全中次數" : "Full Hits", value: roundState.jackpotCount },
        {
          label: language === "zh" ? "可能結果數" : "Possible Outcomes",
          value: roundState.currentScene.possibilityCount,
        },
        {
          label: language === "zh" ? "全中機率" : "Full-Hit Probability",
          value: roundState.currentScene.jackpotProbabilityText,
        },
        {
          label: language === "zh" ? "目前吻合格數" : "Current Matches",
          value: currentMatches,
        },
      ]}
    />
  );

  return (
    <World5ChromosomeRevealRound
      language={language}
      level={level}
      onLanguageChange={onLanguageChange}
      onBack={onBack}
      onOpenGuide={onOpenGuide}
      onRestartLevel={onRestartLevel}
      onOpenLevel={onOpenLevel}
      roundState={roundState}
      setRoundState={setRoundState}
      rerollRoundState={rerollWorld5CrossingOverOnlyState}
      handleChooseN={handleChooseN}
      handleChooseCrossingOverCount={handleChooseCrossingOverCount}
      handleRestartLocal={handleRestartLocal}
      stats={stats}
      mission={
        language === "zh"
          ? "固定減數第一次分裂中期排列，只改變前期 I 的互換，觀察最終四個單倍體細胞的組合如何改變。"
          : "Keep metaphase I arrangement fixed and change only crossing over in prophase I to observe how the final four haploid-cell combinations change."
      }
      nextLevelId="w5l6"
      metaphaseTitle={language === "zh" ? "固定的減數分裂 I 中期排列" : "Fixed Metaphase I Arrangement"}
      crossingOverCountOptions={getWorld5CrossingOverCountOptions(roundState.n)}
      onCompleteLevel={onCompleteLevel}
    />
  );
}
