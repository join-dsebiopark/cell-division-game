import { useEffect, useMemo, useRef } from "react";
import imageMap from "../../data/imageMap";
import BioParkLevelShell from "../shell/BioParkLevelShell";
import BioParkClearPanel from "../shell/BioParkClearPanel";
import { getBioParkTheme } from "../../theme/bioParkThemes";
import { bioParkUiTokens } from "../../theme/bioParkUiTokens";
import {
  HeaderPill,
  ToolButton,
  LanguageSegmentedToggle,
  OverlayBackdrop,
  buildChoiceCardStyle,
  buildImageFrameStyle,
  QuestionCard,
} from "./BioParkRoundShared";

function arraysHaveSameMembers(arr1, arr2) {
  if (arr1.length !== arr2.length) return false;
  const a = [...arr1].sort();
  const b = [...arr2].sort();
  return a.every((value, index) => value === b[index]);
}

function getWorldLabel(worldId, language) {
  const index = String(worldId || "world1").replace(/^world/, "") || "1";
  return language === "zh" ? `世界 ${index}` : `World ${index}`;
}

// Round contract freeze:
// This component owns only per-question interaction and per-question overlay feedback.
// GamePage owns the final level-clear overlay for the whole session.
// Do not add Next Level / final clear ownership back into this child round.

export default function MultiSelectRound({
  language,
  onLanguageChange,
  level,
  questions,
  questionIndex,
  currentQuestion,
  choiceStates,
  selectedMultiAnswers,
  setSelectedMultiAnswers,
  hasSubmittedMulti,
  setHasSubmittedMulti,
  setScore,
  score = 0,
  onBack,
  onRestartLevel,
  onNext,
  onOpenGuide,
  isLastQuestion,
  worldId = "world1",
}) {
  const theme = getBioParkTheme(worldId, level?.id);
  const hasHandedOffLastQuestionRef = useRef(false);
  const worldLabel = getWorldLabel(worldId, language);
  const correctAnswers = currentQuestion.correctAnswers || [];
  const isCorrect = arraysHaveSameMembers(selectedMultiAnswers, correctAnswers);
  const currentNumber = questionIndex + 1;
  const totalQuestions = questions.length;
  const answeredCount = questionIndex + (hasSubmittedMulti ? 1 : 0);
  const showQuestionOverlay = hasSubmittedMulti && !isLastQuestion;

  const selectedCountLabel = useMemo(() => {
    const totalCorrect = correctAnswers.length;
    return `${selectedMultiAnswers.length} / ${totalCorrect} ${
      language === "zh" ? "已選" : "selected"
    }`;
  }, [correctAnswers.length, language, selectedMultiAnswers.length]);

  useEffect(() => {
    if (!hasSubmittedMulti && isCorrect) {
      setHasSubmittedMulti(true);
      if (typeof setScore === "function") {
        setScore((prev) => prev + 1);
      }
    }
  }, [hasSubmittedMulti, isCorrect, setHasSubmittedMulti, setScore]);

  useEffect(() => {
    if (!isLastQuestion || !hasSubmittedMulti) {
      hasHandedOffLastQuestionRef.current = false;
      return;
    }
    if (hasHandedOffLastQuestionRef.current) return;
    hasHandedOffLastQuestionRef.current = true;
    onNext?.();
  }, [isLastQuestion, hasSubmittedMulti, onNext]);

  function toggleAnswer(stateId) {
    if (hasSubmittedMulti) return;
    setSelectedMultiAnswers((prev) =>
      prev.includes(stateId) ? prev.filter((id) => id !== stateId) : [...prev, stateId]
    );
  }

  function handleNextQuestion() {
    setSelectedMultiAnswers([]);
    setHasSubmittedMulti(false);
    onNext();
  }

  return (
    <BioParkLevelShell
      worldId={worldId}
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={language === "zh" ? "找出所有正確圖片。" : "Find all correct images."}
      mascotLabel={theme.name}
      mascotExpression={hasSubmittedMulti ? "happy" : "think"}
      topLeftActions={
        <>
          <HeaderPill theme={theme}>{theme.name}</HeaderPill>
          <HeaderPill theme={theme}>{worldLabel}</HeaderPill>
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
            {language === "zh" ? "返回" : "Back"}
          </ToolButton>
          <ToolButton onClick={onRestartLevel} theme={theme}>
            {language === "zh" ? "重開" : "Restart"}
          </ToolButton>
          {onOpenGuide ? (
            <ToolButton onClick={() => onOpenGuide(worldId)} theme={theme}>
              {language === "zh" ? "攻略" : "Guide"}
            </ToolButton>
          ) : null} 
        </>
      }
      stats={
        <>
          <HeaderPill theme={theme}>
            {language === "zh" ? "進度" : "Progress"}
            <span
              style={{
                padding: "2px 8px",
                borderRadius: 999,
                background: theme.palette.panelAlt,
                color: theme.palette.primary,
              }}
            >
              {currentNumber}/{totalQuestions}
            </span>
          </HeaderPill>
          <HeaderPill theme={theme}>
            {language === "zh" ? "已完成" : "Done"}
            <span
              style={{
                padding: "2px 8px",
                borderRadius: 999,
                background: theme.palette.panelAlt,
                color: theme.palette.primary,
              }}
            >
              {answeredCount}
            </span>
          </HeaderPill>
          <HeaderPill theme={theme}>
            {language === "zh" ? "得分" : "Score"}
            <span
              style={{
                padding: "2px 8px",
                borderRadius: 999,
                background: theme.palette.panelAlt,
                color: theme.palette.primary,
              }}
            >
              {score}/{totalQuestions}
            </span>
          </HeaderPill>
        </>
      }
      isCorrect={hasSubmittedMulti}
      isThinking={!hasSubmittedMulti}
    >
      <div
        style={{
          position: "relative",
          display: "grid",
          gap: 12,
        }}
      >
        <QuestionCard theme={theme} style={{ padding: 10 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                fontSize: 20,
                fontWeight: bioParkUiTokens.fontWeight.bold,
                color: theme.palette.primary,
                lineHeight: 1.15,
              }}
            >
              {language === "zh" ? currentQuestion.questionZh : currentQuestion.questionEn}
            </div>
            <HeaderPill theme={theme} style={{ padding: "5px 10px" }}>
              {selectedCountLabel}
            </HeaderPill>
          </div>
        </QuestionCard>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 14,
          }}
        >
          {choiceStates.map((state) => {
            const isSelected = selectedMultiAnswers.includes(state.id);

            return (
              <button
                key={state.id}
                type="button"
                style={{
                  ...buildChoiceCardStyle(theme, {
                    isSelected,
                    isCorrectChoice: hasSubmittedMulti && correctAnswers.includes(state.id),
                    isWrongSelected:
                      hasSubmittedMulti && isSelected && !correctAnswers.includes(state.id),
                    disabled: hasSubmittedMulti,
                  }),
                  padding: 10,
                }}
                onClick={() => toggleAnswer(state.id)}
                disabled={hasSubmittedMulti}
              >
                <img
                  src={imageMap[state.imageId]}
                  alt={language === "zh" ? state.zhLabel : state.enLabel}
                  style={{
                    ...buildImageFrameStyle(theme, { compact: true }),
                    aspectRatio: "1.9 / 1",
                    maxHeight: 170,
                  }}
                />
              </button>
            );
          })}
        </div>

        {showQuestionOverlay ? (
          <OverlayBackdrop>
            <BioParkClearPanel
              worldId={worldId}
              title={language === "zh" ? "答對了，做得好。" : "Correct. Well done."}
              message={
                language === "zh"
                  ? "你已找出全部正確圖片。"
                  : "You found all the correct images."
              }
              mascotExpression="congrats"
              mascotLabel={theme.name}
              primaryAction={
                <ToolButton onClick={handleNextQuestion} theme={theme}>
                  {language === "zh" ? "下一題" : "Next Question"}
                </ToolButton>
              }
              secondaryAction={
                <ToolButton onClick={onRestartLevel} theme={theme}>
                  {language === "zh" ? "重開本關" : "Restart Level"}
                </ToolButton>
              }
            />
          </OverlayBackdrop>
        ) : null}
      </div>
    </BioParkLevelShell>
  );
}
