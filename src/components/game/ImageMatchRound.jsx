import { useEffect, useMemo, useRef } from "react";
import imageMap from "../../data/imageMap";
import BioParkLevelShell from "../shell/BioParkLevelShell";
import BioParkClearPanel from "../shell/BioParkClearPanel";
import { getBioParkTheme } from "../../theme/bioParkThemes";
import { bioParkUiTokens } from "../../theme/bioParkUiTokens";
import { findState } from "../../utils/gameHelpers";
import {
  HeaderPill,
  ToolButton,
  LanguageSegmentedToggle,
  OverlayBackdrop,
  buildChoiceCardStyle,
  buildImageFrameStyle,
  QuestionCard,
} from "./BioParkRoundShared";

function getWorldLabel(worldId, language) {
  const index = String(worldId || "world1").replace(/^world/, "") || "1";
  return language === "zh" ? `世界 ${index}` : `World ${index}`;
}

// Round contract freeze:
// This component owns only per-question interaction and per-question overlay feedback.
// GamePage owns the final level-clear overlay for the whole session.
// Do not add Next Level / final clear ownership back into this child round.

export default function ImageMatchRound({
  language,
  onLanguageChange,
  level,
  worldId = "world1",
  questions,
  questionIndex,
  currentQuestion,
  choiceStateIds,
  selectedAnswer,
  setSelectedAnswer,
  setScore,
  score = 0,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onNext,
  isLastQuestion,
}) {
  const theme = getBioParkTheme(worldId, level?.id);
  const worldLabel = getWorldLabel(worldId, language);
  const hasHandedOffLastQuestionRef = useRef(false);

  const choiceStates = useMemo(
    () => choiceStateIds.map((stateId) => findState(stateId)).filter(Boolean),
    [choiceStateIds]
  );

  const correctState = findState(currentQuestion.correctAnswer);
  const isAnswered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
  const currentNumber = questionIndex + 1;
  const totalQuestions = questions.length;
  const answeredCount = questionIndex + (isAnswered ? 1 : 0);

  // Child per-question overlay should never own the final question.
  // Once the last question is answered, hand off immediately to GamePage,
  // which owns the final session overlay.
  const showQuestionOverlay = isAnswered && !isLastQuestion;

  useEffect(() => {
    if (!isLastQuestion || !isAnswered) {
      hasHandedOffLastQuestionRef.current = false;
      return;
    }
    if (hasHandedOffLastQuestionRef.current) return;
    hasHandedOffLastQuestionRef.current = true;
    onNext?.();
  }, [isLastQuestion, isAnswered, onNext]);

  function handleSelect(stateId) {
    if (isAnswered) return;
    setSelectedAnswer(stateId);
    if (stateId === currentQuestion.correctAnswer && typeof setScore === "function") {
      setScore((prev) => prev + 1);
    }
  }

  return (
    <BioParkLevelShell
      worldId={worldId}
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={
        language === "zh"
          ? "選出符合題目的圖片。"
          : "Choose the image that matches the question."
      }
      mascotLabel={theme.name}
      mascotExpression={isAnswered ? (isCorrect ? "happy" : "worried") : "think"}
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
      isCorrect={isAnswered && isCorrect}
      hasError={isAnswered && !isCorrect}
      isThinking={!isAnswered}
    >
      <div
        style={{
          position: "relative",
          display: "grid",
          gap: 14,
          minHeight: 420,
        }}
      >
        <QuestionCard theme={theme} style={{ padding: 12 }}>
          <div
            style={{
              display: "grid",
              gap: 6,
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontWeight: bioParkUiTokens.fontWeight.bold,
                color: theme.palette.textSoft,
                letterSpacing: 0.2,
              }}
            >
              {language === "zh" ? "題目" : "Question"}
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: bioParkUiTokens.fontWeight.bold,
                color: theme.palette.primary,
                lineHeight: 1.15,
                textAlign: "center",
              }}
            >
              {language === "zh" ? currentQuestion.questionZh : currentQuestion.questionEn}
            </div>
          </div>
        </QuestionCard>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: 12,
          }}
        >
          {choiceStates.map((state) => {
            const isSelected = selectedAnswer === state.id;
            const isCorrectChoice = isAnswered && state.id === currentQuestion.correctAnswer;
            const isWrongSelected = isAnswered && isSelected && !isCorrectChoice;

            return (
              <button
                key={state.id}
                type="button"
                style={{
                  ...buildChoiceCardStyle(theme, {
                    isSelected,
                    isCorrectChoice,
                    isWrongSelected,
                    disabled: isAnswered,
                  }),
                  padding: 10,
                }}
                onClick={() => handleSelect(state.id)}
                disabled={isAnswered}
              >
                <img
                  src={imageMap[state.imageId]}
                  alt={language === "zh" ? state.zhLabel : state.enLabel}
                  style={{
                    ...buildImageFrameStyle(theme),
                    maxHeight: 230,
                  }}
                />
                <div
                  style={{
                    color: theme.palette.primary,
                    fontSize: bioParkUiTokens.fontSize.md,
                    fontWeight: bioParkUiTokens.fontWeight.semibold,
                    textAlign: "center",
                    lineHeight: 1.35,
                  }}
                >
                  {isAnswered
                    ? language === "zh"
                      ? state.zhLabel
                      : state.enLabel
                    : language === "zh"
                      ? "點選這張圖片"
                      : "Choose this image"}
                </div>
              </button>
            );
          })}
        </div>

        {showQuestionOverlay ? (
          <OverlayBackdrop>
            <BioParkClearPanel
              worldId={worldId}
              mascotExpression={isCorrect ? "happy" : "worried"}
              title={
                isCorrect
                  ? language === "zh"
                    ? "答對了"
                    : "Correct"
                  : language === "zh"
                    ? "再看一次"
                    : "Check the answer"
              }
              message={
                isCorrect
                  ? language === "zh"
                    ? "這一題已完成，進入下一題吧。"
                    : "This question is done. Move on to the next one."
                  : language === "zh"
                    ? `正確答案是：${correctState?.zhLabel ?? ""}`
                    : `Correct answer: ${correctState?.enLabel ?? ""}`
              }
              primaryAction={
                <ToolButton onClick={onNext} theme={theme}>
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