import { useEffect, useMemo, useState } from "react";
import World5ChromosomeStatsRow from "./world5/World5ChromosomeStatsRow";
import World5ChromosomeRevealRound from "./world5/World5ChromosomeRevealRound";
import {
  applyIndependentAssortmentReroll,
  countIndependentAssortmentMatches,
  createIndependentAssortmentRoundState,
  formatIndependentAssortmentProbability,
  getIndependentAssortmentPossibilityCount,
} from "../../domain/cellDivision/world5/world5IndependentAssortmentModel";
import { saveWorld5SelectedNBase } from "../../domain/cellDivision/world5/world5ProgressState";

export default function World5IndependentAssortmentRound({
  language,
  level,
  onLanguageChange,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onOpenLevel,
  onCompleteLevel,
}) {
  const [roundState, setRoundState] = useState(() => createIndependentAssortmentRoundState(3));

  useEffect(() => {
    setRoundState(createIndependentAssortmentRoundState(3));
  }, [level?.id]);

  const currentMatches = useMemo(
    () =>
      countIndependentAssortmentMatches(
        roundState.currentScene.resultCells,
        roundState.targetScene.resultCells
      ),
    [roundState]
  );

  function handleChooseN(nextN) {
    saveWorld5SelectedNBase(nextN);
    setRoundState(createIndependentAssortmentRoundState(nextN));
  }

  function handleRestartLocal() {
    setRoundState(createIndependentAssortmentRoundState(roundState.n));
  }

  const possibilityCount = getIndependentAssortmentPossibilityCount(roundState.n);
  const probabilityText = formatIndependentAssortmentProbability(roundState.n);

  const stats = (
    <World5ChromosomeStatsRow
      items={[
        { label: language === "zh" ? "得分" : "Score", value: roundState.score },
        { label: language === "zh" ? "重新抽樣次數" : "Rearrange Count", value: roundState.rearrangeCount },
        { label: language === "zh" ? "全中次數" : "Full Hits", value: roundState.jackpotCount },
        { label: language === "zh" ? "可能結果數" : "Possible Outcomes", value: possibilityCount },
        { label: language === "zh" ? "全中機率" : "Full-Hit Probability", value: probabilityText },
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
      rerollRoundState={applyIndependentAssortmentReroll}
      handleChooseN={handleChooseN}
      handleChooseCrossingOverCount={null}
      handleRestartLocal={handleRestartLocal}
      stats={stats}
      mission={
        language === "zh"
          ? "直接觀察減數第一次分裂中期的排列如何決定最終四個單倍體細胞的組合。"
          : "Directly observe how metaphase I arrangement determines the final four haploid-cell combinations."
      }
      nextLevelId="w5l5"
      metaphaseTitle={language === "zh" ? "減數分裂 I 中期排列" : "Metaphase I Arrangement"}
      crossingOverCountOptions={null}
      onCompleteLevel={onCompleteLevel}
    />
  );
}
