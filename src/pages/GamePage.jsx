import { useEffect, useMemo, useState } from "react";
import { findLevel, getLevelsByWorld } from "../utils/levelRegistry";
import worlds from "../data/worlds.json";
import { findState, shuffleArray, buildChoices } from "../utils/gameHelpers";
import { buildSessionQuestions } from "../utils/questionFactory";
import {
  QUESTION_TYPES,
  UNIVERSAL_CLEAR_QUESTION_TYPES,
} from "../utils/questionTypes";

import ImageMatchRound from "../components/game/ImageMatchRound";
import MultiSelectRound from "../components/game/MultiSelectRound";
import SequenceRound from "../components/game/SequenceRound";
import NextStepRound from "../components/game/NextStepRound";
import InterpretationComboRound from "../components/game/InterpretationComboRound";
import TimelineBeltRound from "../components/game/TimelineBeltRound";
import MultiDropdownQuantityRound from "../components/game/MultiDropdownQuantityRound";
import CycleGridFillRound from "../components/game/CycleGridFillRound";

import World5ConceptPairRound from "../components/game/World5ConceptPairRound";
import World5CycleCountingRound from "../components/game/World5CycleCountingRound";
import World5FertilizationRound from "../components/game/World5FertilizationRound";
import World5IndependentAssortmentRound from "../components/game/World5IndependentAssortmentRound";
import World5CrossingOverOnlyRound from "../components/game/World5CrossingOverOnlyRound";
import World5CrossingOverRound from "../components/game/World5CrossingOverRound";

import BioParkClearPanel from "../components/shell/BioParkClearPanel";
import BioParkLevelShell from "../components/shell/BioParkLevelShell";
import {
  ToolButton,
  HeaderPill,
  LanguageSegmentedToggle,
  getRoundHeaderMeta,
} from "../components/game/BioParkRoundShared";
import { getBioParkTheme } from "../theme/bioParkThemes";

import CardBattlePage from "./CardBattlePage";


function StaticMessagePage({
  language,
  onLanguageChange,
  onBack,
  onRestart,
  title,
  message,
  worldId = "world1",
}) {
  const theme = getBioParkTheme(worldId);
  const headerMeta = getRoundHeaderMeta(language, worldId, theme);

  return (
    <BioParkLevelShell
      worldId={worldId}
      theme={theme}
      title={title}
      mission={message}
      mascotLabel={headerMeta.mascotLabel}
      mascotExpression="worried"
      topLeftActions={
        <>
          <HeaderPill theme={theme}>{headerMeta.siteLabel}</HeaderPill>
          <HeaderPill theme={theme}>{headerMeta.worldLabel}</HeaderPill>
        </>
      }
      topRightActions={
        <>
          <LanguageSegmentedToggle
            language={language}
            onChange={onLanguageChange}
            theme={theme}
          />
          <ToolButton onClick={onBack} theme={theme}>
            {language === "zh" ? "返回世界地圖" : "Back to World Map"}
          </ToolButton>
          {onRestart ? (
            <ToolButton onClick={onRestart} theme={theme}>
              {language === "zh" ? "重新開始本關" : "Restart Level"}
            </ToolButton>
          ) : null}
        </>
      }
    >
      <BioParkClearPanel
        worldId={worldId}
        mascotExpression="worried"
        title={title}
        message={message}
        primaryAction={
          <ToolButton onClick={onBack} theme={theme}>
            {language === "zh" ? "返回世界地圖" : "Back to World Map"}
          </ToolButton>
        }
        secondaryAction={
          onRestart ? (
            <ToolButton onClick={onRestart} theme={theme}>
              {language === "zh" ? "重新開始本關" : "Restart Level"}
            </ToolButton>
          ) : null
        }
      />
    </BioParkLevelShell>
  );
}

function GlobalOverlay({ children }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(60, 45, 32, 0.22)",
        display: "grid",
        placeItems: "center",
        padding: 24,
        zIndex: 300,
      }}
    >
      <div style={{ width: "min(920px, 100%)" }}>{children}</div>
    </div>
  );
}

function resetTransientSelectionStates({
  setSelectedAnswer,
  setSelectedMultiAnswers,
  setHasSubmittedMulti,
  setSelectedSequence,
  setMultiDropdownAnswers,
  setHasSubmittedMultiDropdown,
  setCycleGridAnswers,
  setHasSubmittedCycleGrid,
}) {
  setSelectedAnswer(null);
  setSelectedMultiAnswers([]);
  setHasSubmittedMulti(false);
  setSelectedSequence([]);
  setMultiDropdownAnswers({});
  setHasSubmittedMultiDropdown(false);
  setCycleGridAnswers({});
  setHasSubmittedCycleGrid(false);
}

export default function GamePage({
  language,
  onLanguageChange,
  worldId,
  levelId,
  onBack,
  onOpenLevel,
  onOpenGuide,
  onCompleteLevel,
}) {
  const level = useMemo(() => findLevel(worldId, levelId), [worldId, levelId]);
  const theme = useMemo(() => getBioParkTheme(worldId, levelId), [worldId, levelId]);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [sessionSeed, setSessionSeed] = useState(0);
  const [selectedSequence, setSelectedSequence] = useState([]);
  const [selectedMultiAnswers, setSelectedMultiAnswers] = useState([]);
  const [hasSubmittedMulti, setHasSubmittedMulti] = useState(false);
  const [multiDropdownAnswers, setMultiDropdownAnswers] = useState({});
  const [hasSubmittedMultiDropdown, setHasSubmittedMultiDropdown] = useState(false);
  const [cycleGridAnswers, setCycleGridAnswers] = useState({});
  const [hasSubmittedCycleGrid, setHasSubmittedCycleGrid] = useState(false);
  const [isUniversalSessionComplete, setIsUniversalSessionComplete] = useState(false);

  const resetGeneratedSession = () => {
    setSessionSeed((prev) => prev + 1);
    setIsUniversalSessionComplete(false);
    resetTransientSelectionStates({
      setSelectedAnswer,
      setSelectedMultiAnswers,
      setHasSubmittedMulti,
      setSelectedSequence,
      setMultiDropdownAnswers,
      setHasSubmittedMultiDropdown,
      setCycleGridAnswers,
      setHasSubmittedCycleGrid,
    });
    setQuestionIndex(0);
    setScore(0);
  };

  const goToNextQuestion = () => {
    const isCurrentlyOnLastQuestion = questionIndex >= sessionQuestions.length - 1;

    resetTransientSelectionStates({
      setSelectedAnswer,
      setSelectedMultiAnswers,
      setHasSubmittedMulti,
      setSelectedSequence,
      setMultiDropdownAnswers,
      setHasSubmittedMultiDropdown,
      setCycleGridAnswers,
      setHasSubmittedCycleGrid,
    });

    if (isCurrentlyOnLastQuestion) {
      setIsUniversalSessionComplete(true);
      return;
    }

    setQuestionIndex((prev) => prev + 1);
  };

  const sessionQuestions = useMemo(() => {
    if (!level) return [];
    return buildSessionQuestions(level);
  }, [level, sessionSeed]);

  const currentSessionQuestion = sessionQuestions[questionIndex] || null;
  const currentQuestionType = currentSessionQuestion?.type ?? null;
  const totalQuestions = sessionQuestions.length;
  const isLastQuestion = questionIndex === totalQuestions - 1;
  const isPerfectClear = totalQuestions > 0 && score >= totalQuestions;
  const shouldShowUniversalLevelClear =
    totalQuestions > 0 &&
    UNIVERSAL_CLEAR_QUESTION_TYPES.includes(currentQuestionType) &&
    isUniversalSessionComplete;

  const isCurrentQuestionCompleted = useMemo(() => {
    switch (currentQuestionType) {
      case QUESTION_TYPES.SINGLE_SELECT:
      case QUESTION_TYPES.NEXT_STEP:
      case QUESTION_TYPES.INTERPRETATION_COMBO:
        return selectedAnswer !== null;
      case QUESTION_TYPES.MULTI_SELECT:
        return hasSubmittedMulti;
      case QUESTION_TYPES.SEQUENCE: {
        const expectedSequenceLength = Array.isArray(currentSessionQuestion?.sequence)
          ? currentSessionQuestion.sequence.length
          : 0;
        return expectedSequenceLength > 0 && selectedSequence.length === expectedSequenceLength;
      }
      case QUESTION_TYPES.MULTI_DROPDOWN_QUANTITY:
        return hasSubmittedMultiDropdown;
      case QUESTION_TYPES.CYCLE_GRID_FILL:
        return hasSubmittedCycleGrid;
      default:
        return false;
    }
  }, [
    currentQuestionType,
    selectedAnswer,
    hasSubmittedMulti,
    selectedSequence,
    currentSessionQuestion,
    hasSubmittedMultiDropdown,
    hasSubmittedCycleGrid,
  ]);

  const sessionSingleSelectChoices = useMemo(() => {
    if (currentQuestionType !== QUESTION_TYPES.SINGLE_SELECT || !currentSessionQuestion) {
      return [];
    }
    return buildChoices(
      currentSessionQuestion.correctAnswer,
      currentSessionQuestion.distractorPool
    );
  }, [currentQuestionType, currentSessionQuestion]);

  const sessionMultiSelectChoiceStates = useMemo(() => {
    if (currentQuestionType !== QUESTION_TYPES.MULTI_SELECT || !currentSessionQuestion) {
      return [];
    }
    return shuffleArray(
      (currentSessionQuestion.choiceStateIds || [])
        .map((stateId) => findState(stateId))
        .filter(Boolean)
    );
  }, [currentQuestionType, currentSessionQuestion]);

  const sessionSequenceStates = useMemo(() => {
    if (currentQuestionType !== QUESTION_TYPES.SEQUENCE || !currentSessionQuestion) {
      return [];
    }
    return (currentSessionQuestion.sequence || [])
      .map((stateId) => findState(stateId))
      .filter(Boolean);
  }, [currentQuestionType, currentSessionQuestion]);

  const sessionSequenceDisplayStates = useMemo(() => {
    if (currentQuestionType !== QUESTION_TYPES.SEQUENCE) {
      return [];
    }
    return shuffleArray(sessionSequenceStates);
  }, [currentQuestionType, sessionSequenceStates]);

  const sessionNextStepChoiceStates = useMemo(() => {
    if (currentQuestionType !== QUESTION_TYPES.NEXT_STEP || !currentSessionQuestion) {
      return [];
    }
    return (currentSessionQuestion.choiceStateIds || [])
      .map((stateId) => findState(stateId))
      .filter(Boolean);
  }, [currentQuestionType, currentSessionQuestion]);

  const levels = useMemo(() => getLevelsByWorld(worldId), [worldId]);
  const nextLevel = useMemo(() => {
    const currentIndex = levels.findIndex((item) => item.id === levelId);
    if (currentIndex < 0 || currentIndex >= levels.length - 1) {
      return null;
    }
    return levels[currentIndex + 1];
  }, [levels, levelId]);

  const nextWorld = useMemo(() => {
    const currentWorldIndex = worlds.findIndex((item) => item.id === worldId);
    if (currentWorldIndex < 0 || currentWorldIndex >= worlds.length - 1) {
      return null;
    }
    return worlds[currentWorldIndex + 1];
  }, [worldId]);

  const firstLevelOfNextWorld = useMemo(() => {
    if (!nextWorld) return null;
    const nextWorldLevels = getLevelsByWorld(nextWorld.id);
    return nextWorldLevels[0] || null;
  }, [nextWorld]);

  const openNextLevel = () => {
    if (nextLevel) {
      onOpenLevel(worldId, nextLevel.id);
      return;
    }
    if (nextWorld && firstLevelOfNextWorld) {
      onOpenLevel(nextWorld.id, firstLevelOfNextWorld.id);
    }
  };

  useEffect(() => {
    if (isUniversalSessionComplete) return;
    if (totalQuestions <= 0) return;
    if (!UNIVERSAL_CLEAR_QUESTION_TYPES.includes(currentQuestionType)) return;
    if (!isLastQuestion) return;
    if (!isCurrentQuestionCompleted) return;

    setIsUniversalSessionComplete(true);
  }, [
    isUniversalSessionComplete,
    totalQuestions,
    currentQuestionType,
    isLastQuestion,
    isCurrentQuestionCompleted,
  ]);

  const numericLevelId = Number(String(levelId).replace(/^w\d+l/, ""));

  const awardPointOnce = (targetIndex) => {
    setScore((prev) => {
      if (prev >= targetIndex + 1) return prev;
      return prev + 1;
    });
  };

  useEffect(() => {
    if (!shouldShowUniversalLevelClear || !level?.id || !worldId) return;
    onCompleteLevel?.({
      worldId,
      levelId: level.id,
      perfect: totalQuestions > 0 && score >= totalQuestions,
    });
  }, [
    shouldShowUniversalLevelClear,
    level?.id,
    worldId,
    totalQuestions,
    score,
    onCompleteLevel,
  ]);

  // Standard rounds should route by frozen question.type values.
  // Do not reintroduce level.mode-based aliases here for normal gameplay flow.
  const renderWrappedRound = (node) => node;

  if (!level) {
    return (
      <StaticMessagePage
        language={language}
        onLanguageChange={onLanguageChange}
        onBack={onBack}
        onRestart={null}
        worldId={worldId}
        title={language === "zh" ? "找不到關卡" : "Level Not Found"}
        message={
          language === "zh"
            ? "找不到這個關卡。"
            : "This level could not be found."
        }
      />
    );
  }

  if (level.mode === "card-battle") {
    return (
      <CardBattlePage
        language={language}
        onLanguageChange={onLanguageChange}
        levelId={numericLevelId}
        sourceLevelId={levelId}
        worldId={worldId}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onCompleteLevel={onCompleteLevel}
        onNextLevel={nextLevel || (nextWorld && firstLevelOfNextWorld) ? openNextLevel : null}
      />
    );
  }

  if (!currentSessionQuestion && !shouldShowUniversalLevelClear) {
    return (
      <StaticMessagePage
        language={language}
        onLanguageChange={onLanguageChange}
        onBack={onBack}
        onRestart={resetGeneratedSession}
        worldId={worldId}
        title={language === "zh" ? level.titleZh : level.titleEn}
        message={
          language === "zh"
            ? "這個關卡目前沒有可顯示的題目。"
            : "This level currently has no questions to display."
        }
      />
    );
  }

  const roundRenderers = {
    [QUESTION_TYPES.SINGLE_SELECT]: () => (
      <ImageMatchRound
        language={language}
        onLanguageChange={onLanguageChange}
        worldId={worldId}
        level={level}
        questions={sessionQuestions}
        questionIndex={questionIndex}
        currentQuestion={currentSessionQuestion}
        choiceStateIds={sessionSingleSelectChoices}
        selectedAnswer={selectedAnswer}
        setSelectedAnswer={setSelectedAnswer}
        setScore={setScore}
        score={score}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onRestartLevel={resetGeneratedSession}
        onNext={goToNextQuestion}
        isLastQuestion={isLastQuestion}
      />
    ),
    [QUESTION_TYPES.MULTI_SELECT]: () => (
      <MultiSelectRound
        language={language}
        onLanguageChange={onLanguageChange}
        worldId={worldId}
        level={level}
        questions={sessionQuestions}
        questionIndex={questionIndex}
        currentQuestion={currentSessionQuestion}
        choiceStates={sessionMultiSelectChoiceStates}
        selectedMultiAnswers={selectedMultiAnswers}
        setSelectedMultiAnswers={setSelectedMultiAnswers}
        hasSubmittedMulti={hasSubmittedMulti}
        setHasSubmittedMulti={setHasSubmittedMulti}
        setScore={setScore}
        score={score}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onRestartLevel={resetGeneratedSession}
        onNext={goToNextQuestion}
        isLastQuestion={isLastQuestion}
      />
    ),
    [QUESTION_TYPES.SEQUENCE]: () => (
      <SequenceRound
        language={language}
        onLanguageChange={onLanguageChange}
        level={{
          ...level,
          sequence: currentSessionQuestion.sequence,
          questionZh: currentSessionQuestion.questionZh,
          questionEn: currentSessionQuestion.questionEn,
        }}
        questions={sessionQuestions}
        questionIndex={questionIndex}
        sequenceStates={sessionSequenceStates}
        sequenceDisplayStates={sessionSequenceDisplayStates}
        selectedSequence={selectedSequence}
        setSelectedSequence={setSelectedSequence}
        setScore={setScore}
        awardPoint={awardPointOnce}
        score={score}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onRetry={() => setSelectedSequence([])}
        onRestartLevel={resetGeneratedSession}
        onNext={goToNextQuestion}
        isLastQuestion={isLastQuestion}
        worldId={worldId}
      />
    ),
    [QUESTION_TYPES.NEXT_STEP]: () => (
      <NextStepRound
        language={language}
        onLanguageChange={onLanguageChange}
        worldId={worldId}
        level={level}
        questions={sessionQuestions}
        questionIndex={questionIndex}
        currentQuestion={currentSessionQuestion}
        choiceStates={sessionNextStepChoiceStates}
        selectedAnswer={selectedAnswer}
        setSelectedAnswer={setSelectedAnswer}
        setScore={setScore}
        score={score}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onRestartLevel={resetGeneratedSession}
        onNext={goToNextQuestion}
        isLastQuestion={isLastQuestion}
      />
    ),
    [QUESTION_TYPES.INTERPRETATION_COMBO]: () => (
      <InterpretationComboRound
        language={language}
        onLanguageChange={onLanguageChange}
        worldId={worldId}
        level={level}
        questions={sessionQuestions}
        questionIndex={questionIndex}
        currentQuestion={currentSessionQuestion}
        selectedAnswer={selectedAnswer}
        setSelectedAnswer={setSelectedAnswer}
        setScore={setScore}
        score={score}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onRestartLevel={resetGeneratedSession}
        onNext={goToNextQuestion}
        isLastQuestion={isLastQuestion}
      />
    ),
    [QUESTION_TYPES.MULTI_DROPDOWN_QUANTITY]: () =>
      renderWrappedRound(
        <MultiDropdownQuantityRound
          language={language}
          worldId={worldId}
          onLanguageChange={onLanguageChange}
          level={level}
          questions={sessionQuestions}
          questionIndex={questionIndex}
          currentQuestion={currentSessionQuestion}
          userAnswers={multiDropdownAnswers}
          setUserAnswers={setMultiDropdownAnswers}
          hasSubmitted={hasSubmittedMultiDropdown}
          setHasSubmitted={setHasSubmittedMultiDropdown}
          setScore={setScore}
          onBack={onBack}
          onOpenGuide={onOpenGuide}
          onRestartLevel={resetGeneratedSession}
          onNext={goToNextQuestion}
          isLastQuestion={isLastQuestion}
        />
      ),
    [QUESTION_TYPES.CYCLE_GRID_FILL]: () =>
      renderWrappedRound(
        <CycleGridFillRound
          language={language}
          worldId={worldId}
          onLanguageChange={onLanguageChange}
          level={level}
          questions={sessionQuestions}
          questionIndex={questionIndex}
          currentQuestion={currentSessionQuestion}
          userAnswers={cycleGridAnswers}
          setUserAnswers={setCycleGridAnswers}
          hasSubmitted={hasSubmittedCycleGrid}
          setHasSubmitted={setHasSubmittedCycleGrid}
          setScore={setScore}
          onBack={onBack}
          onOpenGuide={onOpenGuide}
          onRestartLevel={resetGeneratedSession}
          onNext={goToNextQuestion}
          isLastQuestion={isLastQuestion}
        />
      ),
    [QUESTION_TYPES.TIMELINE_BELT_SESSION]: () =>
      renderWrappedRound(
        <TimelineBeltRound
          language={language}
          onLanguageChange={onLanguageChange}
          worldId={worldId}
          level={level}
          currentQuestion={currentSessionQuestion}
          onBack={onBack}
          onOpenGuide={onOpenGuide}
          onCompleteLevel={onCompleteLevel}
          onNextLevel={nextLevel || (nextWorld && firstLevelOfNextWorld) ? openNextLevel : null}
        />
      ),
      [QUESTION_TYPES.WORLD5_CONCEPT_PAIR_SESSION]: () => (
        <World5ConceptPairRound
          language={language}
          level={level}
          onLanguageChange={onLanguageChange}
          onBack={onBack}
          onOpenGuide={onOpenGuide}
          onCompleteLevel={onCompleteLevel}
          onRestartLevel={resetGeneratedSession}
          onNextLevel={nextLevel || (nextWorld && firstLevelOfNextWorld) ? openNextLevel : null}
          nextLevelLabel={language === "zh" ? "前往下一關" : "Go to next level"}
        />
      ),
    [QUESTION_TYPES.WORLD5_CYCLE_COUNTING_SESSION]: () => (
      <World5CycleCountingRound
        language={language}
        level={level}
        onLanguageChange={onLanguageChange}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onCompleteLevel={onCompleteLevel}
        onRestartLevel={resetGeneratedSession}
        onOpenLevel={onOpenLevel}
      />
    ),
    [QUESTION_TYPES.WORLD5_FERTILIZATION_SESSION]: () => (
      <World5FertilizationRound
        language={language}
        level={{
          ...level,
          nBase: currentSessionQuestion.nBase ?? level.nBase,
        }}
        onLanguageChange={onLanguageChange}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onCompleteLevel={onCompleteLevel}
        onRestartLevel={resetGeneratedSession}
        onOpenLevel={onOpenLevel}
      />
    ),
    [QUESTION_TYPES.WORLD5_INDEPENDENT_ASSORTMENT_SESSION]: () => (
      <World5IndependentAssortmentRound
        language={language}
        level={level}
        onLanguageChange={onLanguageChange}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onCompleteLevel={onCompleteLevel}
        onRestartLevel={resetGeneratedSession}
        onOpenLevel={onOpenLevel}
      />
    ),
    [QUESTION_TYPES.WORLD5_CROSSING_OVER_SESSION]: () => (
      <World5CrossingOverOnlyRound
        language={language}
        level={level}
        onLanguageChange={onLanguageChange}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onCompleteLevel={onCompleteLevel}
        onRestartLevel={resetGeneratedSession}
        onOpenLevel={onOpenLevel}
      />
    ),
    [QUESTION_TYPES.WORLD5_INDEPENDENT_ASSORTMENT_CROSSING_OVER_SESSION]: () => (
      <World5CrossingOverRound
        language={language}
        level={level}
        onLanguageChange={onLanguageChange}
        onBack={onBack}
        onOpenGuide={onOpenGuide}
        onCompleteLevel={onCompleteLevel}
        onRestartLevel={resetGeneratedSession}
        onOpenLevel={onOpenLevel}
      />
    ),
  };

  const renderRound = roundRenderers[currentQuestionType];

  if (!renderRound && !shouldShowUniversalLevelClear) {
    return (
      <StaticMessagePage
        language={language}
        onLanguageChange={onLanguageChange}
        onBack={onBack}
        onRestart={resetGeneratedSession}
        worldId={worldId}
        title={language === "zh" ? level.titleZh : level.titleEn}
        message={
          language === "zh"
            ? `這個關卡的題型未能正確配對：${currentQuestionType ?? "(空)"}`
            : `This level's question type could not be matched correctly: ${currentQuestionType ?? "(empty)"}`
        }
      />
    );
  }

  return (
    <>
      {!shouldShowUniversalLevelClear && renderRound ? renderRound() : null}

      {shouldShowUniversalLevelClear ? (
        <GlobalOverlay>
          <BioParkClearPanel
            worldId={worldId}
            mascotExpression={isPerfectClear ? "congrats" : "worried"}
            title={language === "zh" ? "本關完成" : "Level Complete"}
            message={
              language === "zh"
                ? `你完成了這一關，共答對 ${score} / ${totalQuestions} 題。`
                : `You completed this level with ${score} / ${totalQuestions} correct.`
            }
            primaryAction={
              isPerfectClear && (nextLevel || (nextWorld && firstLevelOfNextWorld)) ? (
                <ToolButton onClick={openNextLevel} theme={theme}>
                  {language === "zh"
                    ? nextLevel
                      ? "下一關"
                      : "下一個世界"
                    : nextLevel
                      ? "Next Level"
                      : "Next World"}
                </ToolButton>
              ) : null
            }
            secondaryAction={
              <>
                <ToolButton onClick={resetGeneratedSession} theme={theme}>
                  {language === "zh" ? "重新開始本關" : "Restart Level"}
                </ToolButton>
                <ToolButton onClick={onBack} theme={theme}>
                  {language === "zh" ? "返回世界地圖" : "Back to World Map"}
                </ToolButton>
              </>
            }
          />
        </GlobalOverlay>
      ) : null}
    </>
  );
}