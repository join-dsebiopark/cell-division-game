import { useEffect, useRef } from "react";
import imageMap from "../../data/imageMap";
import BioParkLevelShell from "../shell/BioParkLevelShell";
import BioParkClearPanel from "../shell/BioParkClearPanel";
import { getBioParkTheme } from "../../theme/bioParkThemes";
import { bioParkUiTokens } from "../../theme/bioParkUiTokens";
import { findState } from "../../utils/gameHelpers";
import {
  areAllFieldsAnswered,
  checkMultiDropdownQuantityAnswer,
} from "../../utils/world3QuestionBuilders";
import {
  HeaderPill,
  ToolButton,
  LanguageSegmentedToggle,
  OverlayBackdrop,
  QuestionCard,
  buildImageFrameStyle,
} from "./BioParkRoundShared";

function getWorldLabel(worldId, language) {
  const index = String(worldId || "world1").replace(/^world/, "") || "1";
  return language === "zh" ? `世界 ${index}` : `World ${index}`;
}

function FeedbackOverlay({
  language,
  theme,
  worldId,
  isCorrect,
  isLastQuestion,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onNext,
}) {
  return (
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
              ? "請再檢查"
              : "Check the answer"
        }
        message={
          isCorrect
            ? language === "zh"
              ? "這一題已完成。"
              : "This question is complete."
            : language === "zh"
              ? "可查看正確答案，再決定是否進入下一題。"
              : "Review the correct answers, then decide whether to move on."
        }
        primaryAction={
          !isLastQuestion ? (
            <ToolButton onClick={onNext} theme={theme}>
              {language === "zh" ? "下一題" : "Next Question"}
            </ToolButton>
          ) : null
        }
        secondaryAction={
          <>
            <ToolButton onClick={onRestartLevel} theme={theme}>
              {language === "zh" ? "重新開始本關" : "Restart Level"}
            </ToolButton>
            <ToolButton onClick={onBack} theme={theme}>
              {language === "zh" ? "返回世界地圖" : "Back to World Map"}
            </ToolButton>
          </>
        }
      />
    </OverlayBackdrop>
  );
}

export default function MultiDropdownQuantityRound({
  language,
  onLanguageChange,
  worldId = "world1",
  level,
  questions,
  questionIndex,
  currentQuestion,
  userAnswers,
  setUserAnswers,
  hasSubmitted,
  setHasSubmitted,
  setScore,
  score = 0,
  onBack,
  onRestartLevel,
  onNext,
  isLastQuestion,
  onOpenGuide,
}) {
  const theme = getBioParkTheme(worldId);
  const worldLabel = getWorldLabel(worldId, language);
  const hasHandedOffLastQuestionRef = useRef(false);

  const promptState = currentQuestion?.stateId ? findState(currentQuestion.stateId) : null;
  const promptImage = promptState ? imageMap[promptState.imageId] : null;

  const result = hasSubmitted
    ? checkMultiDropdownQuantityAnswer(currentQuestion, userAnswers)
    : null;

  const isCorrect = result?.isCorrect ?? false;
  const canSubmit = currentQuestion && areAllFieldsAnswered(currentQuestion, userAnswers);
  const showQuestionOverlay = hasSubmitted && (!isCorrect || !isLastQuestion);
  const totalQuestions = questions.length;
  const currentNumber = questionIndex + 1;
  const answeredCount = questionIndex + (hasSubmitted ? 1 : 0);

  useEffect(() => {
    if (!isLastQuestion || !hasSubmitted) {
      hasHandedOffLastQuestionRef.current = false;
      return;
    }
    if (hasHandedOffLastQuestionRef.current) return;
    hasHandedOffLastQuestionRef.current = true;
    onNext?.();
  }, [isLastQuestion, hasSubmitted, onNext]);

  function handleChange(fieldKey, value) {
    if (hasSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [fieldKey]: value,
    }));
  }

  function handleSubmit() {
    if (hasSubmitted || !canSubmit) return;
    const checked = checkMultiDropdownQuantityAnswer(currentQuestion, userAnswers);
    setHasSubmitted(true);
    if (checked.isCorrect) {
      setScore((prev) => prev + 1);
    }
  }

  return (
    <BioParkLevelShell
      worldId={worldId}
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={language === "zh" ? currentQuestion.promptZh : currentQuestion.promptEn}
      mascotExpression={hasSubmitted ? (isCorrect ? "happy" : "worried") : "think"}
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
            <span style={{ padding: "2px 8px", borderRadius: 999, background: theme.palette.panelAlt }}>
              {currentNumber}/{totalQuestions}
            </span>
          </HeaderPill>
          <HeaderPill theme={theme}>
            {language === "zh" ? "已完成" : "Done"}
            <span style={{ padding: "2px 8px", borderRadius: 999, background: theme.palette.panelAlt }}>
              {answeredCount}
            </span>
          </HeaderPill>
          <HeaderPill theme={theme}>
            {language === "zh" ? "得分" : "Score"}
            <span style={{ padding: "2px 8px", borderRadius: 999, background: theme.palette.panelAlt }}>
              {score}/{totalQuestions}
            </span>
          </HeaderPill>
        </>
      }
      isCorrect={hasSubmitted && isCorrect}
      hasError={hasSubmitted && !isCorrect}
      isThinking={!hasSubmitted}
    >
      <div style={{ position: "relative", display: "grid", gap: 14, minHeight: 420 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: promptImage ? "minmax(280px, 1.05fr) minmax(320px, 0.95fr)" : "1fr",
            gap: 14,
            alignItems: "stretch",
          }}
        >
          <QuestionCard
  theme={theme}
  style={{
    padding: 12,
    overflow: "hidden",
  }}
>
  <div
    style={{
      display: "grid",
      gap: 10,
      height: "100%",
      overflow: "hidden",
    }}
  >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: bioParkUiTokens.fontWeight.bold,
                  color: theme.palette.textSoft,
                }}
              >
                {language === "zh" ? "圖像" : "Image"}
              </div>
              {promptImage ? (
                <img
  src={promptImage}
  alt={promptState ? (language === "zh" ? promptState.zhLabel : promptState.enLabel) : "prompt"}
  style={{
    ...buildImageFrameStyle(theme),
    maxHeight: 360,
    boxSizing: "border-box",
    display: "block",
  }}
/>
              ) : (
                <div
                  style={{
                    display: "grid",
                    placeItems: "center",
                    minHeight: 260,
                    borderRadius: 20,
                    border: `1px dashed ${theme.palette.border}`,
                    color: theme.palette.textSoft,
                    background: theme.palette.panel,
                  }}
                >
                  {language === "zh" ? "找不到對應圖像。" : "The corresponding image could not be found."}
                </div>
              )}
            </div>
          </QuestionCard>

          <QuestionCard theme={theme} style={{ padding: 14 }}>
            <div style={{ display: "grid", gap: 12 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: bioParkUiTokens.fontWeight.bold,
                  color: theme.palette.textSoft,
                }}
              >
                {language === "zh" ? "數量填寫" : "Fill in the quantities"}
              </div>
              {(currentQuestion.fields || []).map((field) => {
                const fieldCorrect = hasSubmitted && result?.fieldResults ? result.fieldResults[field.key] : null;
                return (
                  <div
                    key={field.key}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(130px, 180px) 1fr",
                      gap: 12,
                      alignItems: "center",
                      padding: 12,
                      borderRadius: 16,
                      background: theme.palette.bgSoft,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <label
                      htmlFor={field.key}
                      style={{
                        fontWeight: bioParkUiTokens.fontWeight.semibold,
                        color: theme.palette.primary,
                        lineHeight: 1.25,
                      }}
                    >
                      {language === "zh" ? field.labelZh : field.labelEn}
                    </label>

                    <div style={{ display: "grid", gap: 6 }}>
                      <select
                        id={field.key}
                        value={userAnswers[field.key] || ""}
                        disabled={hasSubmitted}
                        onChange={(event) => handleChange(field.key, event.target.value)}
                        style={{
                          minHeight: 42,
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.border}`,
                          background: theme.palette.panel,
                          color: theme.palette.text,
                          padding: "0 12px",
                          fontSize: 15,
                        }}
                      >
                        <option value="">{language === "zh" ? "請選擇" : "Select"}</option>
                        {(field.options || []).map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>

                      {hasSubmitted ? (
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color:
                              fieldCorrect === true
                                ? theme.palette.success
                                : fieldCorrect === false
                                  ? theme.palette.warning
                                  : theme.palette.textSoft,
                          }}
                        >
                          {fieldCorrect
                            ? language === "zh"
                              ? "正確"
                              : "Correct"
                            : language === "zh"
                              ? `正確答案：${field.correctAnswer}`
                              : `Correct answer: ${field.correctAnswer}`}
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </QuestionCard>
        </div>

        {!hasSubmitted ? (
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, flexWrap: "wrap" }}>
            <ToolButton onClick={handleSubmit} disabled={!canSubmit} theme={theme}>
              {language === "zh" ? "提交" : "Submit"}
            </ToolButton>
          </div>
        ) : null}

        {showQuestionOverlay ? (
          <FeedbackOverlay
            language={language}
            theme={theme}
            worldId={worldId}
            isCorrect={isCorrect}
            isLastQuestion={isLastQuestion}
            onBack={onBack}
            onRestartLevel={onRestartLevel}
            onNext={onNext}
          />
        ) : null}
      </div>
    </BioParkLevelShell>
  );
}
