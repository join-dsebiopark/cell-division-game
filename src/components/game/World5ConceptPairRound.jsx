import { useMemo, useState } from "react";
import HomologousVsSisterDiagram from "../cellDivision/world5/HomologousVsSisterDiagram";
import { createWorld5DiagramState } from "../../domain/cellDivision/world5/world5ChromosomeModel";
import BioParkLevelShell from "../shell/BioParkLevelShell";
import BioParkClearPanel from "../shell/BioParkClearPanel";
import World5ChromosomeStatsRow from "./world5/World5ChromosomeStatsRow";
import {
  HeaderPill,
  ToolButton,
  LanguageSegmentedToggle,
  OverlayBackdrop,
  getRoundHeaderMeta,
} from "./BioParkRoundShared";
import { getBioParkTheme } from "../../theme/bioParkThemes";

function shuffle(array) {
  const cloned = [...array];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
}

function randomChoice(array) {
  return array[Math.floor(Math.random() * array.length)];
}

const STAGE_LABELS = {
  p0: { zh: "有絲前期", en: "Mitotic prophase" },
  m0: { zh: "有絲中期", en: "Mitotic metaphase" },
  p1: { zh: "減 I 前期", en: "Prophase I" },
  m1: { zh: "減 I 中期", en: "Metaphase I" },
};

const TASKS = [
  {
    key: "sister",
    type: "chromatid",
    count: 2,
    zh: "任務 1：選出同一條染色體上的兩條姊妹染色單體。",
    en: "Task 1: Select the two sister chromatids on the same chromosome.",
  },
  {
    key: "homologous",
    type: "chromosome",
    count: 2,
    zh: "任務 2：選出一對同源染色體。",
    en: "Task 2: Select one homologous chromosome pair.",
  },
  {
    key: "non-homologous",
    type: "chromosome",
    count: 2,
    zh: "任務 3：選出兩條來自不同同源對的染色體。",
    en: "Task 3: Select two chromosomes from different homologous pairs.",
  },
  {
    key: "non-sister",
    type: "chromatid",
    count: 2,
    zh: "任務 4：選出同一對同源染色體中的兩條非姊妹染色單體。",
    en: "Task 4: Select two non-sister chromatids within the same homologous pair.",
  },
];

const STAGE_SEQUENCE = ["p0", "m0", "p1", "m1"];

function getStageDisplayLabel(stageId, language) {
  return language === "zh"
    ? STAGE_LABELS[stageId]?.zh ?? stageId
    : STAGE_LABELS[stageId]?.en ?? stageId;
}

function isSameChromatid(a, b) {
  return (
    a?.pairIndex === b?.pairIndex &&
    a?.side === b?.side &&
    a?.chromatidIndex === b?.chromatidIndex
  );
}

function isSameChromosome(a, b) {
  return a?.pairIndex === b?.pairIndex && a?.side === b?.side;
}

function toggleChromatidSelection(list, item, maxCount) {
  const exists = list.some((entry) => isSameChromatid(entry, item));
  if (exists) {
    return list.filter((entry) => !isSameChromatid(entry, item));
  }
  if (list.length >= maxCount) return list;
  return [...list, item];
}

function toggleChromosomeSelection(list, item, maxCount) {
  const exists = list.some((entry) => isSameChromosome(entry, item));
  if (exists) {
    return list.filter((entry) => !isSameChromosome(entry, item));
  }
  if (list.length >= maxCount) return list;
  return [...list, item];
}

function validateChromatidTask(taskKey, selected) {
  if (selected.length !== 2) return false;

  const [a, b] = selected;
  if (isSameChromatid(a, b)) return false;

  if (taskKey === "sister") {
    return (
      a.pairIndex === b.pairIndex &&
      a.side === b.side &&
      a.chromatidIndex !== b.chromatidIndex
    );
  }

  if (taskKey === "non-sister") {
    return a.pairIndex === b.pairIndex && a.side !== b.side;
  }

  return false;
}

function validateChromosomeTask(taskKey, selected) {
  if (selected.length !== 2) return false;

  const [a, b] = selected;
  if (isSameChromosome(a, b)) return false;

  if (taskKey === "homologous") {
    return a.pairIndex === b.pairIndex && a.side !== b.side;
  }

  if (taskKey === "non-homologous") {
    return a.pairIndex !== b.pairIndex;
  }

  return false;
}

function buildRoundPlan() {
  const stageOrder = shuffle(STAGE_SEQUENCE);
  return stageOrder.map((stageId) => ({
    stageId,
    pairCount: randomChoice([2, 3, 4]),
  }));
}

function createConceptRoundScene({ stageId, pairCount }) {
  const scene = createWorld5DiagramState({
    stageId,
    pairCount,
    replicated: true,
    cellType: "generic",
  });

  return {
    ...scene,
    stageLabel: scene.label,
    n: scene.pairCount,
    totalHomologousPairs: scene.pairCount,
  };
}

function ThemedSurface({ theme, children, style = {} }) {
  return (
    <div
      style={{
        background: theme.palette.panel,
        border: `1px solid ${theme.palette.border}`,
        borderRadius: 24,
        boxShadow: `0 14px 32px ${theme.palette.shadow}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function StageBadge({ label, active, done, theme }) {
  const palette = theme.palette;

  useEffect(() => {
    if (!levelDone || !level?.id) return;
    onCompleteLevel?.({
      worldId: "world5",
      levelId: level.id,
      perfect: true,
    });
  }, [levelDone, level?.id, onCompleteLevel]);

  const background = active
    ? `linear-gradient(180deg, ${palette.bgSoft} 0%, ${palette.panel} 100%)`
    : done
      ? palette.panelAlt
      : palette.panel;

  const border = active
    ? `2px solid ${palette.accent}`
    : done
      ? `1px solid ${palette.primarySoft}`
      : `1px solid ${palette.border}`;

  return (
    <div
      style={{
        padding: "10px 18px",
        borderRadius: 999,
        border,
        background,
        color: palette.text,
        fontWeight: 800,
        fontSize: "1rem",
        lineHeight: 1.2,
        boxShadow: active ? `0 8px 18px ${palette.shadow}` : "none",
      }}
    >
      {done ? `✓ ${label}` : label}
    </div>
  );
}

function ActionButton({ theme, label, onClick, disabled = false, variant = "primary" }) {
  const palette = theme.palette;

  useEffect(() => {
    if (!levelDone || !level?.id) return;
    onCompleteLevel?.({
      worldId: "world5",
      levelId: level.id,
      perfect: true,
    });
  }, [levelDone, level?.id, onCompleteLevel]);
  const isPrimary = variant === "primary";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%",
        minHeight: 52,
        padding: "12px 16px",
        borderRadius: 16,
        border: `1px solid ${isPrimary ? palette.primary : palette.border}`,
        background: isPrimary ? palette.primary : palette.panel,
        color: isPrimary ? "#ffffff" : palette.text,
        fontSize: "1rem",
        fontWeight: 800,
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.5 : 1,
        boxShadow: disabled ? "none" : `0 8px 18px ${palette.shadow}`,
      }}
    >
      {label}
    </button>
  );
}

function renderSidebarButtons({
  language,
  theme,
  levelDone,
  taskIndex,
  submitDisabled,
  submitCurrentStep,
  clearCurrentStepSelection,
  goToNextStage,
  restartLevel,
}) {
  return (
    <ThemedSurface
      theme={theme}
      style={{
        padding: 16,
        display: "grid",
        gap: 12,
        alignContent: "start",
        minWidth: 220,
        maxWidth: 240,
      }}
    >
      {!levelDone && taskIndex >= TASKS.length ? (
        <ActionButton
          theme={theme}
          label={language === "zh" ? "下一階段" : "Next stage"}
          onClick={goToNextStage}
          variant="primary"
        />
      ) : (
        <ActionButton
          theme={theme}
          label={language === "zh" ? "提交答案" : "Submit answer"}
          onClick={submitCurrentStep}
          disabled={submitDisabled}
          variant="primary"
        />
      )}

      {!levelDone && taskIndex < TASKS.length ? (
        <ActionButton
          theme={theme}
          label={language === "zh" ? "清除本步選擇" : "Clear selection"}
          onClick={clearCurrentStepSelection}
          variant="secondary"
        />
      ) : null}

      <ActionButton
        theme={theme}
        label={language === "zh" ? "重新開始本關" : "Restart level"}
        onClick={restartLevel}
        variant="secondary"
      />
    </ThemedSurface>
  );
}

export default function World5ConceptPairRound({
  language,
  level,
  onLanguageChange,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onNextLevel,
  nextLevelLabel,
  onCompleteLevel,
}) {
  const theme = getBioParkTheme("world5");
  const palette = theme.palette;

  useEffect(() => {
    if (!levelDone || !level?.id) return;
    onCompleteLevel?.({
      worldId: "world5",
      levelId: level.id,
      perfect: true,
    });
  }, [levelDone, level?.id, onCompleteLevel]);
  const headerMeta = getRoundHeaderMeta(language, "world5", theme);

  const [planSeed, setPlanSeed] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [taskIndex, setTaskIndex] = useState(0);
  const [selectedChromatids, setSelectedChromatids] = useState([]);
  const [selectedChromosomes, setSelectedChromosomes] = useState([]);
  const [feedbackOverlay, setFeedbackOverlay] = useState(null);

  const roundPlan = useMemo(() => buildRoundPlan(), [planSeed]);
  const currentStagePlan = roundPlan[stageIndex] ?? null;

  const scene = useMemo(() => {
    if (!currentStagePlan) return null;
    return createConceptRoundScene({
      stageId: currentStagePlan.stageId,
      pairCount: currentStagePlan.pairCount,
    });
  }, [currentStagePlan]);

  const currentTask = TASKS[taskIndex] ?? null;
  const levelDone = stageIndex >= roundPlan.length;

  function resetSelections() {
    setSelectedChromatids([]);
    setSelectedChromosomes([]);
  }

  function restartLevel() {
    setPlanSeed((prev) => prev + 1);
    setStageIndex(0);
    setTaskIndex(0);
    setFeedbackOverlay(null);
    resetSelections();
  }

  function handleChromatidClick(item) {
    if (!currentTask || currentTask.type !== "chromatid") return;
    setSelectedChromatids((prev) =>
      toggleChromatidSelection(prev, item, currentTask.count)
    );
  }

  function handleChromosomeClick(item) {
    if (!currentTask || currentTask.type !== "chromosome") return;
    setSelectedChromosomes((prev) =>
      toggleChromosomeSelection(prev, item, currentTask.count)
    );
  }

  function clearCurrentStepSelection() {
    if (!currentTask) return;
    if (currentTask.type === "chromatid") {
      setSelectedChromatids([]);
    } else if (currentTask.type === "chromosome") {
      setSelectedChromosomes([]);
    }
  }

  function submitCurrentStep() {
    if (!currentTask || !scene) return;

    let correct = false;

    if (currentTask.type === "chromatid") {
      correct = validateChromatidTask(currentTask.key, selectedChromatids);
    } else if (currentTask.type === "chromosome") {
      correct = validateChromosomeTask(currentTask.key, selectedChromosomes);
    }

    if (!correct) {
      setFeedbackOverlay({
        tone: "error",
        title: language === "zh" ? "再試一次" : "Try again",
        message:
          language === "zh"
            ? "不正確，請再試一次。"
            : "Not correct. Please try again.",
        onClose: () => {
          clearCurrentStepSelection();
          setFeedbackOverlay(null);
        },
      });
      return;
    }

    const isLastTaskInStage = taskIndex === TASKS.length - 1;

    if (!isLastTaskInStage) {
      setFeedbackOverlay({
        tone: "success",
        title: language === "zh" ? "答對了" : "Correct",
        message:
          language === "zh"
            ? "答對了，進入下一題。"
            : "Correct. Moving to the next task.",
        onClose: () => {
          resetSelections();
          setTaskIndex((prev) => prev + 1);
          setFeedbackOverlay(null);
        },
      });
      return;
    }

    const isLastStage = stageIndex === roundPlan.length - 1;

    if (isLastStage) {
      resetSelections();
      setStageIndex(roundPlan.length);
      setTaskIndex(0);
      return;
    }

    setFeedbackOverlay({
      tone: "success",
      title: language === "zh" ? "階段完成" : "Stage complete",
      message:
        language === "zh"
          ? "這個階段已完成。按「下一階段」進入下一個階段。"
          : "This stage is complete. Press Next stage to continue.",
      onClose: () => {
        resetSelections();
        setTaskIndex(TASKS.length);
        setFeedbackOverlay(null);
      },
    });
  }

  function goToNextStage() {
    if (levelDone) return;
    setStageIndex((prev) => prev + 1);
    setTaskIndex(0);
    setFeedbackOverlay(null);
    resetSelections();
  }

  const stageDoneFlags = roundPlan.map((_, index) => index < stageIndex);

  const instruction = levelDone
    ? language === "zh"
      ? "本關完成。"
      : "This level is complete."
    : taskIndex >= TASKS.length
      ? language === "zh"
        ? "這個階段已完成。按「下一階段」進入下一個階段。"
        : "This stage is complete. Press Next stage to continue."
      : language === "zh"
        ? TASKS[taskIndex].zh
        : TASKS[taskIndex].en;

  const clickMode =
    !levelDone && taskIndex < TASKS.length && TASKS[taskIndex].type === "chromatid"
      ? "chromatid"
      : !levelDone &&
          taskIndex < TASKS.length &&
          TASKS[taskIndex].type === "chromosome"
        ? "chromosome"
        : "none";

  const submitDisabled =
    levelDone || taskIndex >= TASKS.length
      ? true
      : TASKS[taskIndex].type === "chromatid"
        ? selectedChromatids.length !== 2
        : selectedChromosomes.length !== 2;

  const stats = (
    <World5ChromosomeStatsRow
      items={[
        {
          label: language === "zh" ? "目前階段" : "Current stage",
          value: levelDone ? "-" : `${stageIndex + 1} / ${roundPlan.length}`,
        },
        {
          label: language === "zh" ? "目前任務" : "Current task",
          value: levelDone ? "-" : `${Math.min(taskIndex + 1, TASKS.length)} / ${TASKS.length}`,
        },
        {
          label: language === "zh" ? "本階段 n 值" : "n value",
          value: scene?.n ?? "-",
        },
      ]}
    />
  );

  return (
    <BioParkLevelShell
      worldId="world5"
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={
        language === "zh"
          ? "在不同階段辨認姊妹染色單體、同源染色體和非姊妹染色單體。"
          : "Identify sister chromatids, homologous chromosomes, and non-sister chromatids across stages."
      }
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
          <ToolButton onClick={onRestartLevel || restartLevel} theme={theme}>
            {language === "zh" ? "重開" : "Restart"}
          </ToolButton>
        </>
      }
      stats={stats}
    >
      <div style={{ position: "relative" }}>
        <div
          style={{
            display: "grid",
            gap: 18,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            {roundPlan.map((item, index) => (
              <StageBadge
                key={`${item.stageId}-${index}`}
                label={getStageDisplayLabel(item.stageId, language)}
                active={!levelDone && index === stageIndex}
                done={stageDoneFlags[index]}
                theme={theme}
              />
            ))}
          </div>

          <div
            style={{
              color: palette.text,
              padding: "2px 4px 0",
              fontSize: "1.22rem",
              fontWeight: 800,
              lineHeight: 1.45,
            }}
          >
            {instruction}
          </div>

          {!levelDone && scene ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) 240px",
                gap: 20,
                alignItems: "start",
              }}
            >
              <ThemedSurface
                theme={theme}
                style={{
                  padding: 14,
                  background: palette.panel,
                }}
              >
                <HomologousVsSisterDiagram
                  scene={scene}
                  clickMode={clickMode}
                  selectedChromatids={selectedChromatids}
                  selectedChromosomes={selectedChromosomes}
                  onChromatidClick={handleChromatidClick}
                  onChromosomeClick={handleChromosomeClick}
                  title=""
                  subtitle={
                    language === "zh"
                      ? "紅色代表母方，藍色代表父方。不同同源對有明顯長短差異。"
                      : "Red represents maternal origin and blue represents paternal origin. Different homologous pairs have clearly different lengths."
                  }
                />
              </ThemedSurface>

              {renderSidebarButtons({
                language,
                theme,
                levelDone,
                taskIndex,
                submitDisabled,
                submitCurrentStep,
                clearCurrentStepSelection,
                goToNextStage,
                restartLevel: onRestartLevel || restartLevel,
              })}
            </div>
          ) : null}
        </div>

        {feedbackOverlay && !levelDone ? (
          <OverlayBackdrop>
            <BioParkClearPanel
              worldId="world5"
              theme={theme}
              mascotExpression={feedbackOverlay.tone === "error" ? "hit" : "congrats"}
              title={feedbackOverlay.title}
              message={feedbackOverlay.message}
              primaryAction={
                <ToolButton theme={theme} onClick={feedbackOverlay.onClose}>
                  {language === "zh" ? "確定" : "OK"}
                </ToolButton>
              }
            />
          </OverlayBackdrop>
        ) : null}

        {levelDone ? (
          <OverlayBackdrop>
            <BioParkClearPanel
              worldId="world5"
              theme={theme}
              mascotExpression="congrats"
              title={language === "zh" ? "本關完成" : "Level complete"}
              message={language === "zh" ? "本關完成。" : "This level is complete."}
              primaryAction={
                onNextLevel ? (
                  <ToolButton theme={theme} onClick={onNextLevel}>
                    {nextLevelLabel || (language === "zh" ? "前往下一關" : "Go to next level")}
                  </ToolButton>
                ) : null
              }
              secondaryAction={
                <>
                  <ToolButton theme={theme} onClick={onRestartLevel || restartLevel}>
                    {language === "zh" ? "重新開始本關" : "Restart level"}
                  </ToolButton>
                  <ToolButton theme={theme} onClick={onBack}>
                    {language === "zh" ? "返回世界地圖" : "Back to world map"}
                  </ToolButton>
                </>
              }
            />
          </OverlayBackdrop>
        ) : null}
      </div>
    </BioParkLevelShell>
  );
}