import { useEffect, useRef } from "react";
import BioParkLevelShell from "../shell/BioParkLevelShell";
import BioParkClearPanel from "../shell/BioParkClearPanel";
import { getBioParkTheme } from "../../theme/bioParkThemes";
import { bioParkUiTokens } from "../../theme/bioParkUiTokens";
import {
  areAllCycleGridBlanksAnswered,
  checkCycleGridFillAnswer,
  getCycleGridStageImage,
} from "../../utils/world3CycleGridHelpers";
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
              ? "可查看各格正確答案，再決定是否進入下一題。"
              : "Review the correct answers for each stage, then decide whether to move on."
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

export default function CycleGridFillRound({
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
}) {
  const theme = getBioParkTheme(worldId);
  const worldLabel = getWorldLabel(worldId, language);
  const hasHandedOffLastQuestionRef = useRef(false);

  const result = hasSubmitted ? checkCycleGridFillAnswer(currentQuestion, userAnswers) : null;
  const isCorrect = result?.isCorrect ?? false;
  const canSubmit = currentQuestion && areAllCycleGridBlanksAnswered(currentQuestion, userAnswers);
  const showQuestionOverlay = hasSubmitted && (!isCorrect || !isLastQuestion);
  const totalQuestions = questions.length;
  const currentNumber = questionIndex + 1;
  const answeredCount = questionIndex + (hasSubmitted ? 1 : 0);

const stageCount = currentQuestion?.stages?.length ?? 0;
const isDenseGrid = stageCount >= 7;
const stageGridColumns = isDenseGrid
  ? "repeat(4, minmax(0, 1fr))"
  : "repeat(auto-fit, minmax(210px, 1fr))";
const stageImageMaxHeight = isDenseGrid ? 120 : 180;
const stageCardPadding = isDenseGrid ? 10 : 12;
const stageCardGap = isDenseGrid ? 8 : 10;
const stageSelectMinHeight = isDenseGrid ? 38 : 42;

  useEffect(() => {
    if (!isLastQuestion || !hasSubmitted) {
      hasHandedOffLastQuestionRef.current = false;
      return;
    }
    if (hasHandedOffLastQuestionRef.current) return;
    hasHandedOffLastQuestionRef.current = true;
    onNext?.();
  }, [isLastQuestion, hasSubmitted, onNext]);

  function handleChange(stageKey, value) {
    if (hasSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [stageKey]: value,
    }));
  }

  function handleSubmit() {
    if (hasSubmitted || !canSubmit) return;
    const checked = checkCycleGridFillAnswer(currentQuestion, userAnswers);
    setHasSubmitted(true);
    if (checked.isCorrect) {
      setScore((prev) => prev + 1);
    }
  }

  return (
    <BioParkLevelShell
      worldId={worldId}
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={
        language === "zh"
          ? `${currentQuestion.promptZh}｜數量類型：${currentQuestion.quantityLabelZh}（每個細胞）`
          : `${currentQuestion.promptEn} | Quantity: ${currentQuestion.quantityLabelEn} (per cell)`
      }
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
      <div style={{ position: "relative", display: "grid", gap: 14, minHeight: 400 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: stageGridColumns,
            gap: isDenseGrid ? 10 : 14,
          }}
        >
          {(currentQuestion.stages || []).map((stage) => {
            const imageSrc = getCycleGridStageImage(stage);
            const stageCorrect = hasSubmitted && !stage.given ? result?.stageResults?.[stage.key] : null;

            return (
              <QuestionCard
                key={stage.key}
                theme={theme}
                style={{
                  padding: stageCardPadding,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gap: stageCardGap,
                    height: "100%",
                    overflow: "hidden",
                }}
                >
                  <div
                    style={{
                      fontWeight: bioParkUiTokens.fontWeight.bold,
                      color: theme.palette.primary,
                      textAlign: "center",
                      lineHeight: 1.2,
                      fontSize: isDenseGrid ? 14 : 16,
                    }}
                  >
                    {language === "zh" ? stage.labelZh : stage.labelEn}
                  </div>

                  {imageSrc ? (
                    <img
                       src={imageSrc}
                      alt={language === "zh" ? stage.labelZh : stage.labelEn}
                      style={{
                        ...buildImageFrameStyle(theme, { compact: true }),
                        maxHeight: stageImageMaxHeight,
                        boxSizing: "border-box",
                        display: "block",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        display: "grid",
                        placeItems: "center",
                        minHeight: 140,
                        borderRadius: 18,
                        border: `1px dashed ${theme.palette.border}`,
                        color: theme.palette.textSoft,
                        background: theme.palette.panel,
                      }}
                    >
                      {language === "zh" ? "找不到對應圖像" : "Image not found"}
                    </div>
                  )}

                  {stage.given ? (
                    <div
                      style={{
                        display: "grid",
                        gap: 4,
                        padding: 10,
                        padding: isDenseGrid ? 8 : 10,
                        borderRadius: 14,
                        background: theme.palette.bgSoft,
                        border: `1px solid ${theme.palette.border}`,
                      }}
                    >
                      <div style={{ fontSize: 13, color: theme.palette.textSoft }}>
                        {language === "zh" ? "已提供" : "Given"}
                      </div>
                      <div style={{ fontWeight: 800, color: theme.palette.primary }}>{stage.correctAnswer}</div>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: 6 }}>
                      <select
                        value={userAnswers[stage.key] || ""}
                        disabled={hasSubmitted}
                        onChange={(event) => handleChange(stage.key, event.target.value)}
                        style={{
                          minHeight: stageSelectMinHeight,
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.border}`,
                          background: theme.palette.panel,
                          color: theme.palette.text,
                          padding: isDenseGrid ? "0 10px" : "0 12px",
                          fontSize: isDenseGrid ? 14 : 15,
                        }}
                      >
                        <option value="">{language === "zh" ? "請選擇" : "Select"}</option>
                        {(currentQuestion.options || []).map((option) => (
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
                              stageCorrect === true
                                ? theme.palette.success
                                : stageCorrect === false
                                  ? theme.palette.warning
                                  : theme.palette.textSoft,
                          }}
                        >
                          {stageCorrect
                            ? language === "zh"
                              ? "正確"
                              : "Correct"
                            : language === "zh"
                              ? `正確答案：${stage.correctAnswer}`
                              : `Correct answer: ${stage.correctAnswer}`}
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>
              </QuestionCard>
            );
          })}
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
