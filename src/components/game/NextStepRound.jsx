import { useEffect, useRef } from "react";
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

export default function NextStepRound({
  language,
  onLanguageChange,
  level,
  questions,
  questionIndex,
  currentQuestion,
  choiceStates,
  selectedAnswer,
  setSelectedAnswer,
  setScore,
  score = 0,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onNext,
  isLastQuestion,
  worldId = "world1",
}) {
  const theme = getBioParkTheme(worldId, level?.id);
  const hasHandedOffLastQuestionRef = useRef(false);
  const worldLabel = getWorldLabel(worldId, language);
  const promptState = findState(currentQuestion.promptState);
  const correctState = findState(currentQuestion.correctAnswer);
  const isAnswered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
  const currentNumber = questionIndex + 1;
  const totalQuestions = questions.length;
  const answeredCount = questionIndex + (isAnswered ? 1 : 0);
  const showQuestionOverlay = isAnswered && (!isCorrect || !isLastQuestion);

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
          ? "觀察目前階段，再選出下一步。"
          : "Look at the current stage and choose what comes next."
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
          gap: 12,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.05fr) minmax(0, 0.95fr)",
            gap: 12,
          }}
        >
          <QuestionCard theme={theme} style={{ padding: 12 }}>
            <div style={{ display: "grid", gap: 8 }}>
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
                  fontSize: 21,
                  fontWeight: bioParkUiTokens.fontWeight.bold,
                  color: theme.palette.primary,
                  lineHeight: 1.15,
                }}
              >
                {language === "zh" ? currentQuestion.questionZh : currentQuestion.questionEn}
              </div>
            </div>
          </QuestionCard>

          <QuestionCard theme={theme} style={{ padding: 12 }}>
            <div
              style={{
                display: "grid",
                gap: 6,
                justifyItems: "center",
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  fontWeight: bioParkUiTokens.fontWeight.bold,
                  color: theme.palette.textSoft,
                  justifySelf: "start",
                }}
              >
                {language === "zh" ? "目前階段" : "Current stage"}
              </div>
              <img
                src={imageMap[promptState.imageId]}
                alt={language === "zh" ? promptState.zhLabel : promptState.enLabel}
                style={{
                  ...buildImageFrameStyle(theme, { compact: true }),
                  aspectRatio: "2 / 1",
                  maxHeight: 150,
                }}
              />
            </div>
          </QuestionCard>
        </div>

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
                    ...buildImageFrameStyle(theme, { compact: true }),
                    aspectRatio: "2 / 1",
                    maxHeight: 125,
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
              mascotExpression={isCorrect ? "happy" : "worried"}
              mascotLabel={theme.name}
              title={
                isCorrect
                  ? language === "zh"
                    ? "答對了。"
                    : "Correct."
                  : language === "zh"
                    ? "這一題不對。"
                    : "Not this one."
              }
              message={
                isCorrect
                  ? language === "zh"
                    ? "你已選出正確的下一步。"
                    : "You chose the correct next step."
                  : language === "zh"
                    ? `正確答案是：${correctState?.zhLabel ?? ""}`
                    : `Correct answer: ${correctState?.enLabel ?? ""}`
              }
              primaryAction={
                !isLastQuestion ? (
                  <ToolButton onClick={onNext} theme={theme}>
                    {language === "zh" ? "下一題" : "Next Question"}
                  </ToolButton>
                ) : null
              }
              secondaryAction={
                isLastQuestion ? (
                  <>
                    <ToolButton onClick={onRestartLevel} theme={theme}>
                      {language === "zh" ? "重開本關" : "Restart Level"}
                    </ToolButton>
                    <ToolButton onClick={onBack} theme={theme}>
                      {language === "zh" ? "返回世界地圖" : "Back to World Map"}
                    </ToolButton>
                  </>
                ) : null
              }
            />
          </OverlayBackdrop>
        ) : null}
      </div>
    </BioParkLevelShell>
  );
}
