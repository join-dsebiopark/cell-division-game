import { useEffect, useMemo, useState } from "react";
import World5ChromosomeStatsRow from "./world5/World5ChromosomeStatsRow";
import World5ChromosomeRevealRound from "./world5/World5ChromosomeRevealRound";
import {
  countLevel7Matches,
  createWorld5CrossingOverRoundState,
  getWorld5CrossingOverCountOptions,
  rerollWorld5CrossingOverState,
  resetWorld5CrossingOverStateForCrossingOverCount,
  resetWorld5CrossingOverStateForN,
} from "../../domain/cellDivision/world5/world5CrossingOverModel";
import { saveWorld5SelectedNBase } from "../../domain/cellDivision/world5/world5ProgressState";

export default function World5CrossingOverRound({
  language,
  level,
  onLanguageChange,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onOpenLevel,
  onCompleteLevel,
}) {
  const [roundState, setRoundState] = useState(() =>
    createWorld5CrossingOverRoundState({ n: 3, crossingOverCount: 1 })
  );

  useEffect(() => {
    setRoundState(createWorld5CrossingOverRoundState({ n: 3, crossingOverCount: 1 }));
  }, [level?.id]);

  const currentMatches = useMemo(
    () => countLevel7Matches(roundState.currentScene.resultCells, roundState.targetScene.resultCells),
    [roundState]
  );

  function handleChooseN(nextN) {
    saveWorld5SelectedNBase(nextN);
    setRoundState((prev) => resetWorld5CrossingOverStateForN(prev, nextN));
  }

  function handleChooseCrossingOverCount(nextCount) {
    setRoundState((prev) => resetWorld5CrossingOverStateForCrossingOverCount(prev, nextCount));
  }

  function handleRestartLocal() {
    setRoundState(
      createWorld5CrossingOverRoundState({
        n: roundState.n,
        crossingOverCount: roundState.crossingOverCount,
      })
    );
  }

  const stats = (
    <World5ChromosomeStatsRow
      items={[
        { label: language === "zh" ? "得分" : "Score", value: roundState.score },
        { label: language === "zh" ? "重新排列次數" : "Rearrange Count", value: roundState.rearrangeCount },
        { label: language === "zh" ? "全中次數" : "Full Hits", value: roundState.jackpotCount },
        { label: language === "zh" ? "可能結果數" : "Possible Outcomes", value: roundState.currentScene.possibilityCount },
        { label: language === "zh" ? "全中機率" : "Full-Hit Probability", value: roundState.currentScene.jackpotProbabilityText },
        { label: language === "zh" ? "目前吻合格數" : "Current Matches", value: currentMatches },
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
      rerollRoundState={rerollWorld5CrossingOverState}
      handleChooseN={handleChooseN}
      handleChooseCrossingOverCount={handleChooseCrossingOverCount}
      handleRestartLocal={handleRestartLocal}
      stats={stats}
      mission={
        language === "zh"
          ? "同時改變減數第一次分裂中期排列與前期 I 的互換，觀察它們如何共同影響最終四個單倍體細胞的組合。"
          : "Change both metaphase I arrangement and crossing over in prophase I, and observe how they jointly affect the final four haploid-cell combinations."
      }
      completionTitle={language === "zh" ? "恭喜完成全部關卡！" : "Congratulations! You completed all levels!"}
      completionMessage={
        language === "zh"
          ? "你已完成 World 5 最後一關，並完成整個細胞分裂全部關卡。"
          : "You cleared the final level of World 5 and completed all Cell Division levels."
      }
      completionVariant="back"
      metaphaseTitle={language === "zh" ? "減數分裂 I 中期排列" : "Metaphase I Arrangement"}
      crossingOverCountOptions={getWorld5CrossingOverCountOptions(roundState.n)}
      onCompleteLevel={onCompleteLevel}
    />
  );
}
