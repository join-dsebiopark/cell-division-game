import { useEffect, useMemo, useRef, useState } from "react";
import ChromosomeGlyph from "../cellDivision/world5/ChromosomeGlyph.jsx";
import {
  createCycleSession,
  createM1Arrangement,
  createRandomEggIndex,
} from "../../domain/cellDivision/world5/world5CycleCountingModel";
import { saveWorld5SelectedNBase } from "../../domain/cellDivision/world5/world5ProgressState";
import PanelCard from "../ui/PanelCard";
import PrimaryButton from "../ui/PrimaryButton";
import SecondaryButton from "../ui/SecondaryButton";
import FeedbackBox from "../ui/FeedbackBox";
import BioParkLevelShell from "../shell/BioParkLevelShell";
import {
  HeaderPill,
  ToolButton,
  LanguageSegmentedToggle,
  getRoundHeaderMeta,
} from "./BioParkRoundShared";
import { getBioParkTheme } from "../../theme/bioParkThemes";
import BioParkClearPanel from "../shell/BioParkClearPanel";

const TEXT = {
  zh: {
    intro:
      "由體細胞到配子，逐步數算染色體、姊妹染色單體與同源染色體對。所有數值均以每個細胞為單位。",
    nLabel: "n：",
    sexLabel: "性別：",
    male: "男",
    female: "女",
    rearrange: "重新排列",
    chromosome: "染色體（每個細胞）",
    sisterChromatid: "姊妹染色單體（每個細胞）",
    homologousPair: "同源染色體對（每個細胞）",
    submit: "提交答案",
    previousStage: "上一個階段",
    nextStage: "下一個階段",
    clearAnswers: "清除答案",
    incorrect: "不正確，請再試一次。所有數值均以每個細胞為單位。",
    correctNext: "正確。下一個階段已解鎖。",
    complete: "本關完成。",
    levelComplete: "本關已完成。",
    restartWithCurrentSelection: "以目前選擇重新開始",
    replayHint: "可先改變上方的 n 與性別，再按「以目前選擇重新開始」重玩。",
    keepViewing: "留在本階段",
    tryAgain: "再試一次",
    close: "關閉",
    backToMap: "返回世界地圖",
    nextLevelAction: "前往下一關",
  },
  en: {
    intro:
      "Count chromosome, sister chromatid, and homologous chromosome pair step by step from somatic cell to gamete. All values are counted per cell.",
    nLabel: "n:",
    sexLabel: "Sex:",
    male: "Male",
    female: "Female",
    rearrange: "Rearrange",
    chromosome: "Chromosome (per cell)",
    sisterChromatid: "Sister chromatid (per cell)",
    homologousPair: "Homologous chromosome pair (per cell)",
    submit: "Submit answer",
    previousStage: "Previous stage",
    nextStage: "Next stage",
    clearAnswers: "Clear answers",
    incorrect: "Incorrect. Please try again. All values are counted per cell.",
    correctNext: "Correct. The next stage has been unlocked.",
    complete: "This level is complete.",
    levelComplete: "This level is complete.",
    restartWithCurrentSelection: "Restart with current selection",
    replayHint:
      "You may first change n and sex above, then click “Restart with current selection” to replay.",
    keepViewing: "Stay here",
    tryAgain: "Try again",
    close: "Close",
    backToMap: "Back to world map",
    nextLevelAction: "Go to next level",
  },
};

function StageTab({ theme, label, active, unlocked, done, onClick }) {
  const palette = theme.palette;

  return (
    <button
      onClick={onClick}
      disabled={!unlocked}
      style={{
        minHeight: 48,
        padding: "8px 10px",
        borderRadius: 999,
        border: active
          ? `2px solid ${palette.accent}`
          : done
          ? `1px solid ${palette.secondary}`
          : `1px solid ${palette.border}`,
        background: active
          ? palette.panelAlt
          : done
          ? palette.bgSoft
          : palette.panel,
        color: active ? palette.text : palette.textSoft,
        fontWeight: 700,
        fontSize: "0.9rem",
        lineHeight: 1.05,
        whiteSpace: "normal",
        textAlign: "center",
        display: "grid",
        placeItems: "center",
        minWidth: 0,
        width: "100%",
        opacity: unlocked ? 1 : 0.42,
        cursor: unlocked ? "pointer" : "default",
        boxShadow: active ? `0 6px 18px ${palette.shadow}` : "none",
      }}
    >
      {done ? <span>✓ {label}</span> : label}
    </button>
  );
}

function renderProgressLabel(label, language) {
  if (language === "en" && label.includes(" (mitosis)")) {
    const base = label.replace(" (mitosis)", "");
    return (
      <span style={{ display: "grid", lineHeight: 1.02 }}>
        <span>{base}</span>
        <span style={{ fontSize: "0.84em" }}>(mitosis)</span>
      </span>
    );
  }
  return label;
}

function chunkStages(stages, chunkSize = 4) {
  const rows = [];
  for (let i = 0; i < stages.length; i += chunkSize) {
    rows.push(stages.slice(i, i + chunkSize));
  }
  return rows;
}

function ProgressArrow({ theme, active }) {
  const palette = theme.palette;

  return (
    <span
      aria-hidden="true"
      style={{
        padding: "0 0px",
        fontSize: "0.88rem",
        fontWeight: 700,
        lineHeight: 1,
        color: palette.primary,
        opacity: active ? 0.95 : 0.3,
      }}
    >
      →
    </span>
  );
}

function getSelectionButtonStyle(theme, selected) {
  if (!selected) return undefined;

  return {
    background: theme.palette.soft,
    borderColor: theme.palette.accent,
    color: theme.palette.title,
    boxShadow: `inset 0 0 0 1px ${theme.palette.accent}`,
  };
}

function SelectInput({ label, value, onChange, disabled, options }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const displayValue = value === "" ? "--" : String(value);

  return (
    <div
      ref={rootRef}
      style={{
        display: "grid",
        gap: 6,
        position: "relative",
      }}
    >
      <div style={{ fontWeight: 700 }}>{label}</div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) setOpen((prev) => !prev);
        }}
        style={{
          minHeight: 46,
          padding: "10px 42px 10px 12px",
          borderRadius: 10,
          border: "1px solid #cfd8e3",
          fontSize: "1rem",
          textAlign: "left",
          background: disabled ? "#f3f6f9" : "#ffffff",
          color: "#1f2d3d",
          cursor: disabled ? "not-allowed" : "pointer",
          position: "relative",
        }}
      >
        {displayValue}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 12,
            top: "50%",
            transform: "translateY(-50%)",
            fontSize: "0.9rem",
            opacity: 0.75,
          }}
        >
          ▾
        </span>
      </button>

      {open && !disabled ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: "calc(100% + 6px)",
            maxHeight: 260,
            overflowY: "auto",
            borderRadius: 12,
            border: "1px solid #cfd8e3",
            background: "#ffffff",
            boxShadow: "0 12px 28px rgba(31, 45, 61, 0.16)",
            zIndex: 200,
          }}
        >
          <button
            type="button"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "none",
              background: value === "" ? "#eef4fb" : "#ffffff",
              textAlign: "left",
              cursor: "pointer",
              fontSize: "1rem",
            }}
          >
            --
          </button>

          {options.map((option) => {
            const selected = String(option) === String(value);

            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onChange(String(option));
                  setOpen(false);
                }}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "none",
                  borderTop: "1px solid #eef2f6",
                  background: selected ? "#eef4fb" : "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                  fontSize: "1rem",
                }}
              >
                {option}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function renderCellShape(cell, theme) {
  const palette = theme.palette;

  if (cell.kind === "egg") {
    return (
      <ellipse
        cx={cell.x + cell.width / 2}
        cy={cell.y + cell.height / 2}
        rx={cell.width / 2}
        ry={cell.height / 2}
        fill={palette.bgSoft}
        stroke={palette.primary}
        strokeWidth="2"
        opacity={cell.faded ? 0.35 : 1}
      />
    );
  }

  if (cell.kind === "polar-body") {
    return (
      <ellipse
        cx={cell.x + cell.width / 2}
        cy={cell.y + cell.height / 2}
        rx={cell.width / 2}
        ry={cell.height / 2}
        fill={palette.panelAlt}
        stroke={palette.primarySoft}
        strokeWidth="2"
        opacity={cell.faded ? 0.35 : 1}
      />
    );
  }

  if (cell.kind === "sperm") {
    const cx = cell.x + cell.width / 2;
    const cy = cell.y + cell.height / 2;
    const headRx = cell.width * 0.34;
    const headRy = cell.height * 0.38;
    const tailStartY = cy + headRy * 0.92;
    const mid1X = cx + cell.width * 0.22;
    const mid1Y = cy + cell.height * 0.48;
    const mid2X = cx - cell.width * 0.2;
    const mid2Y = cy + cell.height * 0.82;
    const endX = cx + cell.width * 0.06;
    const endY = cy + cell.height * 1.18;
    return (
      <g opacity={cell.faded ? 0.35 : 1}>
        <ellipse
          cx={cx}
          cy={cy}
          rx={headRx}
          ry={headRy}
          fill={palette.bgSoft}
          stroke={palette.accent}
          strokeWidth="3.5"
        />
        <ellipse
          cx={cx}
          cy={cy - headRy * 0.3}
          rx={headRx * 0.72}
          ry={headRy * 0.42}
          fill={palette.panelAlt}
          opacity="0.95"
        />
        <path
          d={`M ${cx} ${tailStartY} C ${mid1X} ${mid1Y}, ${mid2X} ${mid2Y}, ${endX} ${endY}`}
          fill="none"
          stroke={palette.accent}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return (
    <rect
      x={cell.x}
      y={cell.y}
      width={cell.width}
      height={cell.height}
      rx="18"
      fill={palette.panel}
      stroke={palette.primarySoft}
      strokeWidth="2"
      opacity={cell.faded ? 0.35 : 1}
    />
  );
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getSafeGlyphPlacement(cell, item) {
  const rawX = cell.x + item.xRatio * cell.width;
  const rawY = cell.y + item.yRatio * cell.height;
  const resolvedHeight = item.chromosome?.displayHeight ?? 120;
  const rotationRadians = ((item.rotation ?? 0) * Math.PI) / 180;
  const isReplicated = item.chromosome?.replicated !== false;

  const labelAllowance = 18 + resolvedHeight * 0.12;
  const glyphHalfHeight = resolvedHeight * 0.4 + labelAllowance;
  const glyphHalfWidth = isReplicated ? 18 : 12;

  const rotatedHalfWidth =
    Math.abs(glyphHalfWidth * Math.cos(rotationRadians)) +
    Math.abs(glyphHalfHeight * Math.sin(rotationRadians));
  const rotatedHalfHeight =
    Math.abs(glyphHalfHeight * Math.cos(rotationRadians)) +
    Math.abs(glyphHalfWidth * Math.sin(rotationRadians));

  const paddingX = Math.max(18, rotatedHalfWidth + 8);
  const paddingY = Math.max(20, rotatedHalfHeight + 8);

  return {
    x: clamp(rawX, cell.x + paddingX, cell.x + cell.width - paddingX),
    y: clamp(rawY, cell.y + paddingY, cell.y + cell.height - paddingY),
  };
}

function Diagram({ stage, theme }) {
  const palette = theme.palette;
  const isGameteStage = stage?.id === "gamete";

  return (
    <svg
      viewBox={isGameteStage ? "0 0 800 400" : "0 0 800 420"}
      width="100%"
      style={{
        maxWidth: isGameteStage ? "920px" : "800px",
        overflow: "visible",
      }}
    >
      {stage.cells.map((cell) => (
        <g key={cell.id}>
          {renderCellShape(cell, theme)}

          {cell.label ? (
            <text
              x={cell.x + cell.width / 2}
              y={cell.y - 8}
              textAnchor="middle"
              fontSize="18"
              fontWeight="700"
              fill={palette.textSoft}
            >
              {cell.label}
            </text>
          ) : null}

          {cell.overlay?.type === "equator" ? (
            <line
              x1={cell.x + 16}
              x2={cell.x + cell.width - 16}
              y1={cell.y + cell.overlay.yRatio * cell.height}
              y2={cell.y + cell.overlay.yRatio * cell.height}
              stroke={palette.border}
              strokeWidth="2"
              strokeDasharray="6 6"
            />
          ) : null}

          {cell.chromosomes.map((item, index) => {
            const displayHeight = isGameteStage
              ? item.chromosome.displayHeight * 1.22
              : item.chromosome.displayHeight;
            const safePlacement = getSafeGlyphPlacement(cell, {
              ...item,
              chromosome: {
                ...item.chromosome,
                displayHeight,
              },
            });

            return (
              <ChromosomeGlyph
                key={`${cell.id}-${index}`}
                chromosome={item.chromosome}
                x={safePlacement.x}
                y={safePlacement.y}
                height={displayHeight}
                rotation={item.rotation}
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
}

function MascotFeedbackOverlay({
  language,
  feedback,
  replayHint,
  onClose,
  onAdvance,
  onRestart,
  onNextLevel,
  onBack,
  theme,
}) {
  if (!feedback) return null;

  const isAdvance = feedback.kind === "correct-next";
  const isError = feedback.kind === "incorrect";
  const isComplete = feedback.kind === "complete";

  useEffect(() => {
    if (!isComplete || !level?.id) return;
    onCompleteLevel?.({
      worldId: "world5",
      levelId: level.id,
      perfect: true,
    });
  }, [isComplete, level?.id, onCompleteLevel]);

  const title = isError
    ? language === "zh"
      ? "再試一次"
      : "Try again"
    : isAdvance
    ? language === "zh"
      ? "正確"
      : "Correct"
    : language === "zh"
    ? "本關完成"
    : "Level complete";

  const mascotExpression = isError
    ? "hit"
    : isComplete
    ? "congrats"
    : "idle";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        placeItems: "center",
        padding: 24,
        zIndex: 9999,
      }}
    >
      <div style={{ width: "min(560px, 100%)" }}>
        <BioParkClearPanel
          worldId="world5"
          theme={theme}
          mascotExpression={mascotExpression}
          title={title}
          message={
            isComplete ? (
              <div style={{ display: "grid", gap: 10 }}>
                <div>{feedback.message}</div>
                <div style={{ fontSize: "0.96rem", lineHeight: 1.5 }}>
                  {replayHint}
                </div>
              </div>
            ) : (
              feedback.message
            )
          }
          primaryAction={
            isAdvance ? (
              <PrimaryButton onClick={onAdvance}>
                {language === "zh" ? "下一個階段" : "Next stage"}
              </PrimaryButton>
            ) : isError ? (
              <PrimaryButton onClick={onClose}>
                {language === "zh" ? "再試一次" : "Try again"}
              </PrimaryButton>
            ) : isComplete ? (
              <PrimaryButton onClick={onNextLevel}>
                {language === "zh" ? "前往下一關" : "Go to next level"}
              </PrimaryButton>
            ) : (
              <PrimaryButton onClick={onClose}>
                {language === "zh" ? "關閉" : "Close"}
              </PrimaryButton>
            )
          }
          secondaryAction={
            isAdvance ? (
              <SecondaryButton onClick={onClose}>
                {language === "zh" ? "留在本階段" : "Stay here"}
              </SecondaryButton>
            ) : isComplete ? (
              <>
                <SecondaryButton onClick={onRestart}>
                  {language === "zh" ? "以目前選擇重新開始" : "Restart with current selection"}
                </SecondaryButton>
                <SecondaryButton onClick={onBack}>
                  {language === "zh" ? "返回世界地圖" : "Back to world map"}
                </SecondaryButton>
              </>
            ) : null
          }
        />
      </div>
    </div>
  );
}

export default function World5CycleCountingRound({
  language,
  level,
  onLanguageChange,
  onBack,
  onOpenGuide,
  onOpenLevel,
}) {
  const t = language === "zh" ? TEXT.zh : TEXT.en;
  const theme = getBioParkTheme("world5");
  const palette = theme.palette;
  const headerMeta = getRoundHeaderMeta(language, "world5", theme);

  const [nValue, setNValue] = useState(2);
  const [sexValue, setSexValue] = useState("male");
  const [arrangementSeed, setArrangementSeed] = useState(0);
  const [eggSeed, setEggSeed] = useState(0);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [unlockedStageIndex, setUnlockedStageIndex] = useState(0);
  const [completedStages, setCompletedStages] = useState({});
  const [answers, setAnswers] = useState({
    chromosome: "",
    sisterChromatid: "",
    homologousPair: "",
  });
  const [feedback, setFeedback] = useState(null);

  const arrangement = useMemo(() => createM1Arrangement(nValue), [nValue, arrangementSeed]);
  const eggIndex = useMemo(() => createRandomEggIndex(), [eggSeed]);

  const session = useMemo(
    () =>
      createCycleSession({
        n: nValue,
        sex: sexValue,
        arrangement,
        eggIndex,
      }),
    [nValue, sexValue, arrangement, eggIndex]
  );

  const currentStage = session.stages[currentStageIndex];
  const countOptions = Array.from({ length: 17 }, (_, index) => index);

  const isMitoticAnaphase = currentStage?.id === "a0";
  const shouldAskHomologousPair =
    !isMitoticAnaphase && currentStage?.counts?.askHomologousPair !== false;

  function closeFeedback() {
    setFeedback(null);
  }

  function resetForNewSettings(nextN, nextSex) {
    saveWorld5SelectedNBase(nextN);

    setNValue(nextN);
    setSexValue(nextSex);
    setArrangementSeed((prev) => prev + 1);
    setEggSeed((prev) => prev + 1);
    setCurrentStageIndex(0);
    setUnlockedStageIndex(0);
    setCompletedStages({});
    setAnswers({
      chromosome: "",
      sisterChromatid: "",
      homologousPair: "",
    });
    setFeedback(null);
  }

  function handleNChange(nextN) {
    resetForNewSettings(nextN, sexValue);
  }

  function handleSexChange(nextSex) {
    resetForNewSettings(nValue, nextSex);
  }

  function handleRearrange() {
    setArrangementSeed((prev) => prev + 1);
    setFeedback(null);
  }

  function submitAnswers() {
    const expected = currentStage.counts;
    const chromosome = Number(answers.chromosome);
    const sisterChromatid = Number(answers.sisterChromatid);

    const chromosomeCorrect = chromosome === expected.chromosome;
    const sisterChromatidCorrect = sisterChromatid === expected.sisterChromatid;
    const homologousPairCorrect = shouldAskHomologousPair
      ? Number(answers.homologousPair) === expected.homologousPair
      : true;

    const correct = chromosomeCorrect && sisterChromatidCorrect && homologousPairCorrect;

    if (!correct) {
      setFeedback({
        kind: "incorrect",
        tone: "error",
        message: t.incorrect,
      });
      return;
    }

    const stageId = currentStage.id;
    const nextCompleted = {
      ...completedStages,
      [stageId]: true,
    };
    setCompletedStages(nextCompleted);

    const nextUnlock = Math.min(
      session.stages.length - 1,
      Math.max(unlockedStageIndex, currentStageIndex + 1)
    );
    setUnlockedStageIndex(nextUnlock);

    if (stageId === "gamete") {
      setFeedback({
        kind: "complete",
        tone: "success",
        message: t.complete,
      });
      return;
    }

    setFeedback({
      kind: "correct-next",
      tone: "success",
      message: t.correctNext,
    });
  }

  function goPrevStage() {
    setCurrentStageIndex((prev) => Math.max(0, prev - 1));
    setFeedback(null);
  }

  function goNextStage() {
    setCurrentStageIndex((prev) => Math.min(unlockedStageIndex, prev + 1));
    setFeedback(null);
  }

  function advanceFromOverlay() {
    closeFeedback();
    if (currentStageIndex < unlockedStageIndex) {
      setCurrentStageIndex((prev) => Math.min(unlockedStageIndex, prev + 1));
      setAnswers({
        chromosome: "",
        sisterChromatid: "",
        homologousPair: "",
      });
    }
  }

  function jumpToStage(index) {
    if (index > unlockedStageIndex) return;
    setCurrentStageIndex(index);
    setAnswers({
      chromosome: "",
      sisterChromatid: "",
      homologousPair: "",
    });
    setFeedback(null);
  }

  function clearAnswers() {
    setAnswers({
      chromosome: "",
      sisterChromatid: "",
      homologousPair: "",
    });
  }

  function restartWithSelectedSettings() {
    resetForNewSettings(nValue, sexValue);
  }

  function goToNextLevel() {
    saveWorld5SelectedNBase(nValue);
    if (onOpenLevel) {
      onOpenLevel("world5", "w5l3");
    }
  }

  return (
    <BioParkLevelShell
      worldId="world5"
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={t.intro}
      mascotLabel={theme.name}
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
           {onOpenGuide ? (
            <ToolButton onClick={() => onOpenGuide("world5")} theme={theme}>
              {language === "zh" ? "攻略" : "Guide"}
            </ToolButton>
          ) : null}
          <ToolButton onClick={onBack} theme={theme}>
            {language === "zh" ? "返回" : "Back"}
          </ToolButton>
          <ToolButton onClick={restartWithSelectedSettings} theme={theme}>
            {language === "zh" ? "重開" : "Restart"}
          </ToolButton>
        </>
      }
      stats={null}
    >
      <PanelCard>
        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            alignItems: "center",
            marginBottom: 16,
            color: palette.text,
          }}
        >
          <div style={{ fontWeight: 700 }}>{t.nLabel}</div>

          {[1, 2, 3, 4].map((value) => {
            const isSelected = nValue === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => handleNChange(value)}
                style={{
                  minWidth: 56,
                  height: 56,
                  padding: "0 18px",
                  borderRadius: 16,
                  border: `2px solid ${isSelected ? palette.accent : palette.border}`,
                  background: isSelected ? palette.bgSoft : "#ffffff",
                  color: isSelected ? palette.primary : palette.text,
                  fontWeight: 800,
                  fontSize: 18,
                  cursor: "pointer",
                  boxShadow: isSelected ? `0 0 0 3px ${palette.bgSoft}` : "none",
                  transition: "all 0.18s ease",
                }}
              >
                {value}
              </button>
            );
          })}

          <div style={{ width: 16 }} />

          <div style={{ fontWeight: 700 }}>{t.sexLabel}</div>

          {[
            { key: "male", label: t.male },
            { key: "female", label: t.female },
          ].map((item) => {
            const isSelected = sexValue === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSexChange(item.key)}
                style={{
                  minWidth: 120,
                  height: 56,
                  padding: "0 22px",
                  borderRadius: 16,
                  border: `2px solid ${isSelected ? palette.accent : palette.border}`,
                  background: isSelected ? palette.bgSoft : "#ffffff",
                  color: isSelected ? palette.primary : palette.text,
                  fontWeight: 800,
                  fontSize: 17,
                  cursor: "pointer",
                  boxShadow: isSelected ? `0 0 0 3px ${palette.bgSoft}` : "none",
                  transition: "all 0.18s ease",
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: "grid",
            gap: 10,
            marginBottom: 18,
          }}
        >
          {chunkStages(session.stages, 4).map((rowStages, rowIndex) => (
            <div
              key={`stage-row-${rowIndex}`}
              style={{
                display: "flex",
                gap: 2,
                alignItems: "center",
                flexWrap: "nowrap",
                minWidth: 0,
              }}
            >
              {rowStages.map((stage, innerIndex) => {
                const absoluteIndex = rowIndex * 4 + innerIndex;
                const isLastInRow = innerIndex === rowStages.length - 1;

                return (
                  <div
                    key={stage.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      flex: "1 1 0",
                      minWidth: 0,
                    }}
                  >
                    <div style={{ flex: "1 1 0", minWidth: 0 }}>
                      <StageTab
                        theme={theme}
                        label={renderProgressLabel(
                          language === "zh" ? stage.label.zh : stage.label.en,
                          language
                        )}
                        active={absoluteIndex === currentStageIndex}
                        unlocked={absoluteIndex <= unlockedStageIndex}
                        done={completedStages[stage.id] === true}
                        onClick={() => jumpToStage(absoluteIndex)}
                      />
                    </div>

                    {!isLastInRow ? (
                      <div style={{ flex: "0 0 auto" }}>
                        <ProgressArrow theme={theme} active={absoluteIndex < unlockedStageIndex} />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(220px, 240px)",
            gap: 14,
            alignItems: "start",
          }}
        >
          <MascotFeedbackOverlay
            language={language}
            feedback={feedback}
            replayHint={t.replayHint}
            onClose={closeFeedback}
            onAdvance={advanceFromOverlay}
            onRestart={restartWithSelectedSettings}
            onNextLevel={goToNextLevel}
            onBack={onBack}
            theme={theme}
          />

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                padding: 14,
                borderRadius: 22,
                border: `1px solid ${palette.border}`,
                background: palette.bgSoft,
              }}
            >
              <Diagram stage={currentStage} theme={theme} />
            </div>

            {currentStage.showRearrange ? (
              <div style={{ marginTop: 14 }}>
                <SecondaryButton onClick={handleRearrange}>
                  {t.rearrange}
                </SecondaryButton>
              </div>
            ) : null}
          </div>

                    <div
            style={{
              display: "grid",
              gap: 12,
              alignSelf: "start",
              minWidth: 0,
            }}
          >
            <div
              style={{
                display: "grid",
                gap: 10,
                padding: 14,
                borderRadius: 18,
                border: `1px solid ${palette.border}`,
                background: palette.panel,
                boxSizing: "border-box",
                boxShadow: `0 8px 24px ${palette.shadow}`,
              }}
            >
              <SelectInput
                theme={theme}
                label={t.chromosome}
                value={answers.chromosome}
                onChange={(value) =>
                  setAnswers((prev) => ({ ...prev, chromosome: value }))
                }
                disabled={false}
                options={countOptions}
              />

              <SelectInput
                theme={theme}
                label={t.sisterChromatid}
                value={answers.sisterChromatid}
                onChange={(value) =>
                  setAnswers((prev) => ({ ...prev, sisterChromatid: value }))
                }
                disabled={false}
                options={countOptions}
              />

              {shouldAskHomologousPair ? (
                <SelectInput
                  theme={theme}
                  label={t.homologousPair}
                  value={answers.homologousPair}
                  onChange={(value) =>
                    setAnswers((prev) => ({ ...prev, homologousPair: value }))
                  }
                  disabled={false}
                  options={countOptions}
                />
              ) : null}

              <button
                onClick={submitAnswers}
                style={{
                  marginTop: 6,
                  minHeight: 54,
                  borderRadius: 16,
                  border: "none",
                  background: "#168e1a",
                  color: "#FFFFFF",
                  fontSize: "1rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  boxShadow: "0 8px 18px rgba(59, 175, 111, 0.28)",
                }}
              >
                {t.submit}
              </button>
            </div>
          </div>
        </div>
      </PanelCard>
    </BioParkLevelShell>
  );
}