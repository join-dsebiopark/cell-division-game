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

function getHeaderMeta(language, worldId) {
  const siteLabel = worldId === "world2" ? (language === "zh" ? "減數分裂" : "Meiosis") : "Bio Park";
  const worldMap = {
    world1: language === "zh" ? "世界 1" : "World 1",
    world2: language === "zh" ? "世界 2" : "World 2",
    world3: language === "zh" ? "世界 3" : "World 3",
    world4: language === "zh" ? "世界 4" : "World 4",
    world5: language === "zh" ? "世界 5" : "World 5",
  };
  const mascotMap = {
    world1: language === "zh" ? "洋蔥" : "Onion",
    world2: language === "zh" ? "椒椒" : "Pepper",
    world3: language === "zh" ? "豆豆" : "Pea",
    world4: language === "zh" ? "雞仔" : "Chick",
    world5: language === "zh" ? "玉米" : "Corn",
  };
  return {
    siteLabel,
    worldLabel: worldMap[worldId] ?? (language === "zh" ? "世界" : "World"),
    mascotLabel: mascotMap[worldId] ?? "Bio Park",
  };
}

function truthLabel(index) {
  return `(${index + 1})`;
}

function stripLeadingOptionKey(text, key) {
  if (typeof text !== "string") return text;
  if (text.startsWith(`${key}. `)) return text.slice(key.length + 2);
  if (text.startsWith(`${key}.`)) return text.slice(key.length + 1).trimStart();
  return text;
}

// Round contract freeze:
// This component owns only per-question interaction and per-question overlay feedback.
// GamePage owns the final level-clear overlay for the whole session.
// Do not add Next Level / final clear ownership back into this child round.

export default function InterpretationComboRound({
  language,
  onLanguageChange,
  level,
  questions,
  questionIndex,
  currentQuestion,
  selectedAnswer,
  setSelectedAnswer,
  setScore,
  score = 0,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onNext,
  isLastQuestion,
  worldId = "world2",
}) {
  const theme = getBioParkTheme(worldId, level?.id);
  const { siteLabel, worldLabel, mascotLabel } = getHeaderMeta(language, worldId);
  const promptState = findState(currentQuestion.promptState);
  const isAnswered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === currentQuestion.correctOption;
  const currentNumber = questionIndex + 1;
  const totalQuestions = questions.length;
  const answeredCount = questionIndex + (isAnswered ? 1 : 0);

  const statements = language === "zh" ? currentQuestion.statementsZh || [] : currentQuestion.statementsEn || [];
  const options = language === "zh" ? currentQuestion.optionsZh || [] : currentQuestion.optionsEn || [];
  const rawCorrectOptionText =
    options.find((option) => option.key === currentQuestion.correctOption)?.text ?? currentQuestion.correctOption;
  const correctOptionText = stripLeadingOptionKey(rawCorrectOptionText, currentQuestion.correctOption);
  const trueStatementTexts = statements.filter((_, index) => currentQuestion.truthPattern?.[index]);

  return (
    <BioParkLevelShell
      worldId={worldId}
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={
        language === "zh"
          ? "看圖後判斷哪些說法合理，再選出正確組合。"
          : "Study the diagram, judge which statements are reasonable, then choose the correct combination."
      }
      mascotLabel={mascotLabel}
      mascotExpression={isAnswered ? (isCorrect ? "happy" : "worried") : "think"}
      topLeftActions={
        <>
          <HeaderPill theme={theme}>{siteLabel}</HeaderPill>
          <HeaderPill theme={theme}>
            {worldLabel}
            <span
              style={{
                padding: "2px 8px",
                borderRadius: 999,
                background: theme.palette.panelAlt,
                color: theme.palette.primary,
              }}
            >
              {mascotLabel}
            </span>
          </HeaderPill>
          {currentQuestion.statedN != null ? <HeaderPill theme={theme}>n = {currentQuestion.statedN}</HeaderPill> : null}
        </>
      }
      topRightActions={
        <>
          <LanguageSegmentedToggle language={language} onChange={onLanguageChange} theme={theme} />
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
      completed={isAnswered && isCorrect && isLastQuestion}
    >
      <div style={{ position: "relative", display: "grid", gap: bioParkUiTokens.spacing.md, minHeight: 420 }}>
        <QuestionCard theme={theme}>
          <div
            style={{
              display: "grid",
              gap: 12,
              alignItems: "center",
              gridTemplateColumns: promptState ? "minmax(0, 1.1fr) minmax(280px, 0.9fr)" : "1fr",
            }}
          >
            <div style={{ display: "grid", gap: 10 }}>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: bioParkUiTokens.fontWeight.bold,
                  color: theme.palette.primary,
                  lineHeight: 1.2,
                }}
              >
                {language === "zh" ? currentQuestion.questionZh : currentQuestion.questionEn}
              </div>

              <div style={{ display: "grid" }}>
                {statements.map((statement, index) => (
                  <div
                    key={`statement-${index}`}
                    style={{
                      color: theme.palette.primary,
                      lineHeight: 1.5,
                      fontSize: 22,
                      fontWeight: bioParkUiTokens.fontWeight.semibold,
                    }}
                  >
                    <strong>{truthLabel(index)}</strong> {statement}
                  </div>
                ))}
              </div>
            </div>

            {promptState ? (
              <div style={{ display: "grid", gap: 8 }}>
                <img
                  src={imageMap[promptState.imageId]}
                  alt={language === "zh" ? promptState.zhLabel : promptState.enLabel}
                  style={buildImageFrameStyle(theme)}
                />
              </div>
            ) : null}
          </div>
        </QuestionCard>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 16,
          }}
        >
          {options.map((option) => {
            const isSelected = selectedAnswer === option.key;
            const isCorrectChoice = isAnswered && option.key === currentQuestion.correctOption;
            const isWrongSelected = isAnswered && isSelected && !isCorrectChoice;

            return (
              <button
                key={option.key}
                type="button"
                onClick={() => {
                  if (isAnswered) return;
                  setSelectedAnswer(option.key);
                  if (option.key === currentQuestion.correctOption) {
                    setScore((prev) => prev + 1);
                  }
                }}
                disabled={isAnswered}
                style={buildChoiceCardStyle(theme, {
                  isSelected,
                  isCorrectChoice,
                  isWrongSelected,
                  disabled: isAnswered,
                })}
              >
                <div
  style={{
    display: "flex",
    alignItems: "baseline",
    gap: 10,
    width: "100%",
    color: theme.palette.primary,
    textAlign: "left",
    lineHeight: 1.3,
    flexWrap: "nowrap",
  }}
>
  <span
    style={{
      fontSize: 30,
      fontWeight: bioParkUiTokens.fontWeight.bold,
      flex: "0 0 auto",
    }}
  >
    {option.key}
  </span>

  <span
    style={{
      fontSize: 24,
      fontWeight: bioParkUiTokens.fontWeight.semibold,
      flex: "0 1 auto",
      whiteSpace: "nowrap",
    }}
  >
    {stripLeadingOptionKey(option.text, option.key)}
  </span>
</div>
              </button>
            );
          })}
        </div>

        {isAnswered && !isLastQuestion ? (
          <OverlayBackdrop>
            <BioParkClearPanel
              worldId={worldId}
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
                    ? "做得好，進入下一題吧。"
                    : "Nice work. Move on to the next question."
                  : language === "zh"
                    ? `正確答案是 ${currentQuestion.correctOption}：${correctOptionText}`
                    : `The correct answer is ${currentQuestion.correctOption}: ${correctOptionText}`
              }
              mascotExpression={isCorrect ? "happy" : "worried"}
              mascotLabel={mascotLabel}
              primaryAction={
                <ToolButton onClick={onNext} theme={theme}>
                  {language === "zh" ? "下一題" : "Next Question"}
                </ToolButton>
              }
              secondaryAction={
                <ToolButton onClick={onRestartLevel} theme={theme}>
                  {language === "zh" ? "重新開始本關" : "Restart Level"}
                </ToolButton>
              }
            >
              {!isCorrect && trueStatementTexts.length > 0 ? (
                <div style={{ display: "grid", gap: 8 }}>
                  <div style={{ color: theme.palette.primary, fontWeight: bioParkUiTokens.fontWeight.bold }}>
                    {language === "zh" ? "合理說法：" : "True statements:"}
                  </div>
                  {trueStatementTexts.map((text, index) => (
                    <div key={`true-${index}`} style={{ color: theme.palette.primary, lineHeight: 1.45 }}>
                      <strong>{truthLabel(index)}</strong> {text}
                    </div>
                  ))}
                </div>
              ) : null}
            </BioParkClearPanel>
          </OverlayBackdrop>
        ) : null}
      </div>
    </BioParkLevelShell>
  );
}
