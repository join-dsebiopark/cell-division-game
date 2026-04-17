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

export default function SequenceRound({
  language,
  onLanguageChange,
  level,
  questions,
  questionIndex,
  sequenceStates,
  sequenceDisplayStates,
  selectedSequence,
  setSelectedSequence,
  setScore,
  awardPoint,
  score = 0,
  onBack,
  onOpenGuide,
  onRetry,
  onRestartLevel,
  onNext,
  isLastQuestion,
  worldId = "world1",
}) {
  const theme = getBioParkTheme(worldId, level?.id);
  const hasHandedOffLastQuestionRef = useRef(false);
  const worldLabel = getWorldLabel(worldId, language);
  const mascotLabel = theme.name;
  const isFinished = selectedSequence.length === sequenceStates.length;
  const correctSequence = level.sequence || [];
  const isCorrectOrder =
    isFinished &&
    selectedSequence.every((stateId, index) => stateId === correctSequence[index]);
  const currentNumber = questionIndex + 1;
  const totalQuestions = questions.length;
  const answeredCount = questionIndex + (isCorrectOrder ? 1 : 0);
  const showQuestionOverlay = isCorrectOrder && !isLastQuestion;

  useEffect(() => {
    if (!isCorrectOrder) return;

    if (typeof awardPoint === "function") {
      awardPoint(questionIndex);
      return;
    }

    if (typeof setScore === "function") {
      setScore((prev) => {
        if (prev >= questionIndex + 1) return prev;
        return prev + 1;
      });
    }
  }, [isCorrectOrder, questionIndex, awardPoint, setScore]);

  useEffect(() => {
    if (!isLastQuestion || !isCorrectOrder) {
      hasHandedOffLastQuestionRef.current = false;
      return;
    }
    if (hasHandedOffLastQuestionRef.current) return;
    hasHandedOffLastQuestionRef.current = true;
    onNext?.();
  }, [isLastQuestion, isCorrectOrder, onNext]);

  function toggleState(stateId) {
    if (isCorrectOrder) return;

    setSelectedSequence((prev) => {
      if (prev.includes(stateId)) {
        return prev.filter((id) => id !== stateId);
      }
      if (prev.length >= sequenceStates.length) {
        return prev;
      }
      return [...prev, stateId];
    });
  }

  function handleNextQuestion() {
    onRetry?.();
    onNext?.();
  }

  const selectedStates = selectedSequence
    .map((stateId) => findState(stateId))
    .filter(Boolean);

  return (
    <BioParkLevelShell
      worldId={worldId}
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={
        language === "zh"
          ? "把六個階段排成正確次序。"
          : "Put the six stages in the correct order."
      }
      mascotLabel={mascotLabel}
      mascotExpression={isCorrectOrder ? "congrats" : isFinished ? "worried" : "think"}
      topLeftActions={
        <>
          <HeaderPill theme={theme}>{mascotLabel}</HeaderPill>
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
      isCorrect={isCorrectOrder}
      hasError={isFinished && !isCorrectOrder}
      isThinking={!isFinished || !isCorrectOrder}
    >
      <div
        style={{
          position: "relative",
          display: "grid",
          gap: bioParkUiTokens.spacing.md,
          minHeight: 420,
        }}
      >
        <QuestionCard theme={theme}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: bioParkUiTokens.fontWeight.bold,
                color: theme.palette.primary,
                lineHeight: 1.2,
              }}
            >
              {language === "zh" ? level.questionZh : level.questionEn}
            </div>
            <ToolButton onClick={onRetry} theme={theme} disabled={selectedSequence.length === 0}>
              {language === "zh" ? "重設本題" : "Reset"}
            </ToolButton>
          </div>
        </QuestionCard>

        <QuestionCard theme={theme} style={{ padding: 12 }}>
          <div
            style={{
              display: "grid",
              gap: 8,
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontWeight: bioParkUiTokens.fontWeight.bold,
                color: theme.palette.primary,
              }}
            >
              {language === "zh" ? "已選次序" : "Selected order"}
            </div>
            {selectedStates.length === 0 ? (
              <div style={{ color: theme.palette.textSoft }}>
                {language === "zh" ? "尚未選擇" : "Nothing selected yet"}
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                {selectedStates.map((state, index) => (
                  <HeaderPill key={`${state.id}-${index}`} theme={theme}>
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 999,
                        display: "inline-grid",
                        placeItems: "center",
                        background: theme.palette.panelAlt,
                      }}
                    >
                      {index + 1}
                    </span>
                    {language === "zh" ? state.zhLabel : state.enLabel}
                  </HeaderPill>
                ))}
              </div>
            )}
            {isFinished && !isCorrectOrder ? (
              <div
                style={{
                  marginTop: 2,
                  color: theme.palette.warning,
                  fontWeight: bioParkUiTokens.fontWeight.bold,
                }}
              >
                {language === "zh"
                  ? "次序不正確。可直接點擊已選圖片取消，再重新排列。"
                  : "The order is not correct. Tap a selected image to remove it and try again."}
              </div>
            ) : null}
          </div>
        </QuestionCard>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 16,
          }}
        >
          {sequenceDisplayStates.map((state) => {
            const alreadySelected = selectedSequence.includes(state.id);

            return (
              <button
                key={state.id}
                type="button"
                style={buildChoiceCardStyle(theme, {
                  isSelected: alreadySelected,
                  disabled: isCorrectOrder,
                })}
                onClick={() => toggleState(state.id)}
                disabled={isCorrectOrder}
              >
                <img
                  src={imageMap[state.imageId]}
                  alt={language === "zh" ? state.zhLabel : state.enLabel}
                  style={buildImageFrameStyle(theme, { compact: true })}
                />
              </button>
            );
          })}
        </div>

        {showQuestionOverlay ? (
          <OverlayBackdrop>
            <BioParkClearPanel
              worldId={worldId}
              title={language === "zh" ? "次序正確。" : "Correct sequence."}
              message={
                language === "zh"
                  ? "你已完成這一題的次序排列。"
                  : "You completed this sequence question."
              }
              mascotExpression="congrats"
              mascotLabel={mascotLabel}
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
