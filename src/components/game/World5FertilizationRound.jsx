import { useMemo, useState } from "react";
import BioParkLevelShell from "../shell/BioParkLevelShell";
import BioParkClearPanel from "../shell/BioParkClearPanel";
import World5ChromosomeStatsRow from "./world5/World5ChromosomeStatsRow";
import ZygotePairingDiagram from "../cellDivision/world5/ZygotePairingDiagram";
import {
  HeaderPill,
  ToolButton,
  LanguageSegmentedToggle,
  OverlayBackdrop,
  getRoundHeaderMeta,
} from "./BioParkRoundShared";
import { getBioParkTheme } from "../../theme/bioParkThemes";
import {
  buildWorld5FertilizationSession,
  isHomologousPair,
} from "../../domain/cellDivision/world5/world5FertilizationGenerators";
import {
  loadWorld5SelectedNBase,
  saveWorld5SelectedNBase,
} from "../../domain/cellDivision/world5/world5ProgressState";

function getPairKey(ids) {
  return [...ids].sort().join("|");
}

function ThemedSurface({ theme, children, style = {} }) {
  return (
    <div
      style={{
        background: theme.palette.panel,
        border: `1px solid ${theme.palette.border}`,
        borderRadius: 24,
        boxShadow: `0 12px 26px ${theme.palette.shadow}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function StepBadge({ label, active, done, theme, onClick }) {
  const palette = theme.palette;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "12px 20px",
        borderRadius: 999,
        border: active
          ? `2px solid ${palette.accent}`
          : done
            ? `1px solid ${palette.primarySoft}`
            : `1px solid ${palette.border}`,
        background: active
          ? `linear-gradient(180deg, ${palette.bgSoft} 0%, ${palette.panel} 100%)`
          : done
            ? palette.panelAlt
            : palette.panel,
        color: palette.text,
        fontWeight: 800,
        fontSize: "1rem",
        lineHeight: 1.2,
        cursor: "pointer",
        boxShadow: active ? `0 8px 18px ${palette.shadow}` : "none",
      }}
    >
      {done ? `✓ ${label}` : label}
    </button>
  );
}

function ActionButton({
  theme,
  label,
  onClick,
  disabled = false,
  variant = "primary",
}) {
  const palette = theme.palette;
  const isPrimary = variant === "primary";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%",
        minHeight: 56,
        padding: "14px 18px",
        borderRadius: 18,
        border: `1px solid ${isPrimary ? palette.primary : palette.border}`,
        background: isPrimary ? palette.primary : palette.panel,
        color: isPrimary ? "#ffffff" : palette.text,
        fontSize: "1.04rem",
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

function VerticalAnswerButtons({ options, onPick, theme }) {
  const palette = theme.palette;

  return (
    <div
      style={{
        display: "grid",
        gap: 12,
      }}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onPick(option.value)}
          style={{
            width: "100%",
            minHeight: 58,
            padding: "12px 16px",
            borderRadius: 18,
            border: `1px solid ${palette.primary}`,
            background: palette.primary,
            color: "#ffffff",
            fontSize: "1.05rem",
            fontWeight: 800,
            cursor: "pointer",
            boxShadow: `0 8px 18px ${palette.shadow}`,
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function InfoText({ children, theme, style = {} }) {
  return (
    <div
      style={{
        color: theme.palette.text,
        fontSize: "1.04rem",
        lineHeight: 1.68,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function DiagramBox({ theme, children, style = {} }) {
  return (
    <div
      style={{
        background: "#fbfbff",
        border: `2px solid ${theme.palette.border}`,
        borderRadius: 22,
        padding: 14,
        display: "grid",
        justifyItems: "center",
        alignItems: "center",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export default function World5FertilizationRound({
  language,
  level,
  onLanguageChange,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onOpenLevel,
  onNextLevel,
  nextLevelLabel,
}) {
  const theme = getBioParkTheme("world5");
  const palette = theme.palette;
  const headerMeta = getRoundHeaderMeta(language, "world5", theme);

  const resolvedNBase = loadWorld5SelectedNBase(level?.nBase ?? 2);

  const session = useMemo(
    () => buildWorld5FertilizationSession(resolvedNBase),
    [resolvedNBase]
  );

  const eggChromosomes = session.eggGamete.chromosomes;
  const spermChromosomes = session.spermGamete.chromosomes;
  const zygoteChromosomes = session.zygote.chromosomes;
  const homologousPairs = session.homologousPairs;

  const [step, setStep] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [stage4Mode, setStage4Mode] = useState("find-one");
  const [completedPairKeys, setCompletedPairKeys] = useState([]);
  const [levelDone, setLevelDone] = useState(false);
  const [feedbackOverlay, setFeedbackOverlay] = useState(null);

  const allPairsDone = completedPairKeys.length === homologousPairs.length;

  useEffect(() => {
    if (!levelDone || !level?.id) return;
    onCompleteLevel?.({
      worldId: "world5",
      levelId: level.id,
      perfect: true,
    });
  }, [levelDone, level?.id, onCompleteLevel]);

  function handleNextLevel() {
  saveWorld5SelectedNBase(resolvedNBase);

  if (onOpenLevel) {
    onOpenLevel("world5", "w5l4");
    return;
  }

  if (onNextLevel) {
    onNextLevel();
  }
}

function handleRestartWholeLevel() {
  setStep(1);
  setSelectedIds([]);
  setStage4Mode("find-one");
  setCompletedPairKeys([]);
  setLevelDone(false);
  setFeedbackOverlay(null);

  if (onRestartLevel) {
    onRestartLevel();
  }
}

  function goToStep(nextStep) {
    setStep(nextStep);
    setSelectedIds([]);
  }

  function resetStep4State() {
    setSelectedIds([]);
    setStage4Mode("find-one");
    setCompletedPairKeys([]);
  }

  function showOverlay({
    tone = "success",
    title,
    message,
    onClose,
  }) {
    setFeedbackOverlay({
      tone,
      title,
      message,
      onClose: () => {
        if (onClose) onClose();
        setFeedbackOverlay(null);
      },
    });
  }

  function handleStep1Answer(value) {
    const correct = value === 0;

    if (!correct) {
      showOverlay({
        tone: "error",
        title: language === "zh" ? "再試一次" : "Try again",
        message:
          language === "zh"
            ? "不正確。單一配子內沒有同源染色體對。"
            : "Incorrect. A single gamete contains no homologous chromosome pairs.",
      });
      return;
    }

    showOverlay({
      tone: "success",
      title: language === "zh" ? "答對了" : "Correct",
      message:
        language === "zh"
          ? "正確。單一配子內沒有同源染色體對。"
          : "Correct. A single gamete contains no homologous chromosome pairs.",
      onClose: () => goToStep(2),
    });
  }

  function handleStep2Answer(value) {
    const correct = value === "not-yet";

    if (!correct) {
      showOverlay({
        tone: "error",
        title: language === "zh" ? "再試一次" : "Try again",
        message:
          language === "zh"
            ? "不正確。這時仍然只是兩個分開的配子，還未形成合子。"
            : "Incorrect. At this stage they are still two separate gametes, not yet a zygote.",
      });
      return;
    }

    showOverlay({
      tone: "success",
      title: language === "zh" ? "答對了" : "Correct",
      message:
        language === "zh"
          ? "正確。現在只是把兩個配子放在一起，尚未完成受精。"
          : "Correct. The two gametes are only shown together here. Fertilization has not yet happened.",
      onClose: () => goToStep(3),
    });
  }

  function handleStep3Answer(value) {
    const correct = value === resolvedNBase;

    if (!correct) {
      showOverlay({
        tone: "error",
        title: language === "zh" ? "再試一次" : "Try again",
        message:
          language === "zh"
            ? `不正確。受精後應重新形成 ${resolvedNBase} 對同源染色體。`
            : `Incorrect. After fertilization, ${resolvedNBase} homologous chromosome pair(s) should be rebuilt.`,
      });
      return;
    }

    showOverlay({
      tone: "success",
      title: language === "zh" ? "答對了" : "Correct",
      message:
        language === "zh"
          ? `正確。受精後重新形成 ${resolvedNBase} 對同源染色體。`
          : `Correct. Fertilization rebuilds ${resolvedNBase} homologous chromosome pair(s).`,
      onClose: () => goToStep(4),
    });
  }

  function handleConceptAnswer(value) {
    const correct = value === "one-each";

    if (!correct) {
      showOverlay({
        tone: "error",
        title: language === "zh" ? "再試一次" : "Try again",
        message:
          language === "zh"
            ? "不正確。每對同源染色體中，一條來自卵細胞，一條來自精細胞。"
            : "Incorrect. In each homologous pair, one chromosome comes from the egg and the other comes from the sperm.",
      });
      return;
    }

    showOverlay({
      tone: "success",
      title: language === "zh" ? "答對了" : "Correct",
      message:
        language === "zh"
          ? "正確。每對同源染色體中，一條來自卵細胞，一條來自精細胞。"
          : "Correct. In each homologous pair, one chromosome comes from the egg and the other comes from the sperm.",
      onClose: () => {
        setStage4Mode("summary");
        setLevelDone(true);
      },
    });
  }

  function handleChromosomeClick(id) {
    if (step !== 4) return;
    if (stage4Mode === "concept-check" || stage4Mode === "summary") return;

    let nextSelectedIds;
    if (selectedIds.includes(id)) {
      nextSelectedIds = selectedIds.filter((item) => item !== id);
      setSelectedIds(nextSelectedIds);
      return;
    }

    if (selectedIds.length >= 2) nextSelectedIds = [selectedIds[1], id];
    else nextSelectedIds = [...selectedIds, id];

    setSelectedIds(nextSelectedIds);

    if (nextSelectedIds.length !== 2) return;

    const correct = isHomologousPair(homologousPairs, nextSelectedIds);

    if (!correct) {
      showOverlay({
        tone: "error",
        title: language === "zh" ? "不是同源染色體對" : "Not a homologous pair",
        message:
          language === "zh"
            ? "這兩條不是一對同源染色體。請選擇同一組、但分別來自兩個配子的兩條染色體。"
            : "These two are not a homologous pair. Choose two matching chromosomes from different gametes.",
        onClose: () => setSelectedIds([]),
      });
      return;
    }

    const pairKey = getPairKey(nextSelectedIds);

    if (completedPairKeys.includes(pairKey)) {
      showOverlay({
        tone: "error",
        title: language === "zh" ? "這一對已找過" : "Pair already found",
        message:
          language === "zh"
            ? "這一對已經找過了，請找另一對。"
            : "This pair has already been found. Please find another pair.",
        onClose: () => setSelectedIds([]),
      });
      return;
    }

    const nextCompletedPairKeys = [...completedPairKeys, pairKey];
    setCompletedPairKeys(nextCompletedPairKeys);

    if (stage4Mode === "find-one") {
      showOverlay({
        tone: "success",
        title: language === "zh" ? "答對了" : "Correct",
        message:
          language === "zh"
            ? "正確。這是一對同源染色體。按下一步後，再找出其餘全部同源染色體對。"
            : "Correct. This is a homologous pair. Click Next, then find all the remaining homologous pairs.",
        onClose: () => setSelectedIds([]),
      });
      return;
    }

    if (nextCompletedPairKeys.length === homologousPairs.length) {
      showOverlay({
        tone: "success",
        title: language === "zh" ? "全部完成" : "All pairs found",
        message:
          language === "zh"
            ? "你已找出全部同源染色體對。按下一步回答最後一題。"
            : "You have found all homologous pairs. Click Next for the final question.",
        onClose: () => setSelectedIds([]),
      });
      return;
    }

    showOverlay({
      tone: "success",
      title: language === "zh" ? "答對了" : "Correct",
      message:
        language === "zh"
          ? `正確。你已找出 ${nextCompletedPairKeys.length} 對同源染色體，請繼續。`
          : `Correct. You have found ${nextCompletedPairKeys.length} homologous pair(s). Keep going.`,
      onClose: () => setSelectedIds([]),
    });
  }

  function handleStep4Next() {
    setSelectedIds([]);

    if (stage4Mode === "find-one") {
      setStage4Mode("find-all");
      return;
    }

    if (stage4Mode === "find-all" && allPairsDone) {
      setStage4Mode("concept-check");
    }
  }

  const stats = (
    <World5ChromosomeStatsRow
      items={[
        {
          label: language === "zh" ? "n 值" : "n value",
          value: resolvedNBase,
        },
        {
          label: language === "zh" ? "目前步驟" : "Current step",
          value: step,
        },
        {
          label: language === "zh" ? "已完成配對" : "Completed pairs",
          value: `${completedPairKeys.length} / ${homologousPairs.length}`,
        },
      ]}
    />
  );

  function renderStepButtons() {
    return (
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        {[1, 2, 3, 4].map((value) => (
          <StepBadge
            key={value}
            label={language === "zh" ? `步驟 ${value}` : `Step ${value}`}
            active={step === value}
            done={step > value || (value === 4 && levelDone)}
            theme={theme}
            onClick={() => goToStep(value)}
          />
        ))}
      </div>
    );
  }

  function renderStep1() {
    return (
      <div style={{ display: "grid", gap: 16 }}>
        <div
          style={{
            color: palette.text,
            padding: "6px 10px 2px",
            fontSize: "1.18rem",
            fontWeight: 800,
            lineHeight: 1.45,
            borderLeft: `4px solid ${palette.accent}`,
          }}
        >
          {language === "zh" ? "步驟 1：觀察一個配子" : "Step 1: Observe one gamete"}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 220px",
            gap: 18,
            alignItems: "start",
          }}
        >
          <ThemedSurface theme={theme} style={{ padding: 18 }}>
            <InfoText theme={theme}>
              {language === "zh"
                ? "以下只顯示一個配子。請回答：這個配子內有多少對同源染色體？"
                : "Only one gamete is shown below. How many homologous chromosome pairs are there in this gamete?"}
            </InfoText>

            <div style={{ marginTop: 14 }}>
              <DiagramBox theme={theme} style={{ minHeight: 250 }}>
                <ZygotePairingDiagram
                  chromosomes={eggChromosomes}
                  width={320}
                  height={210}
                  showCellBoundary={false}
                />
              </DiagramBox>
            </div>
          </ThemedSurface>

          <ThemedSurface theme={theme} style={{ padding: 16 }}>
            <VerticalAnswerButtons
              theme={theme}
              onPick={handleStep1Answer}
              options={[0, 1, 2, 3, 4].map((value) => ({
                value,
                label: String(value),
              }))}
            />
          </ThemedSurface>
        </div>
      </div>
    );
  }

  function renderStep2() {
    return (
      <div style={{ display: "grid", gap: 16 }}>
        <div
          style={{
            color: palette.text,
            padding: "6px 10px 2px",
            fontSize: "1.18rem",
            fontWeight: 800,
            lineHeight: 1.45,
            borderLeft: `4px solid ${palette.accent}`,
          }}
        >
          {language === "zh"
            ? "步驟 2：把兩個配子放在一起"
            : "Step 2: Put two gametes together"}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 220px",
            gap: 18,
            alignItems: "start",
          }}
        >
          <ThemedSurface theme={theme} style={{ padding: 18 }}>
            <InfoText theme={theme}>
              {language === "zh"
                ? "現在同時顯示卵細胞和精細胞。請回答：這時是否已形成合子？"
                : "The egg and sperm are now shown together. Has a zygote already formed at this stage?"}
            </InfoText>

            <div
              style={{
                marginTop: 14,
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
              }}
            >
              <DiagramBox theme={theme} style={{ minHeight: 260 }}>
                <div
                  style={{
                    fontSize: "0.98rem",
                    fontWeight: 700,
                    color: palette.text,
                    marginBottom: 8,
                  }}
                >
                  {language === "zh" ? "卵細胞" : "Egg"}
                </div>
                <ZygotePairingDiagram
                  chromosomes={eggChromosomes}
                  width={250}
                  height={210}
                  showCellBoundary={false}
                />
              </DiagramBox>

              <DiagramBox theme={theme} style={{ minHeight: 260 }}>
                <div
                  style={{
                    fontSize: "0.98rem",
                    fontWeight: 700,
                    color: palette.text,
                    marginBottom: 8,
                  }}
                >
                  {language === "zh" ? "精細胞" : "Sperm"}
                </div>
                <ZygotePairingDiagram
                  chromosomes={spermChromosomes}
                  width={250}
                  height={210}
                  showCellBoundary={false}
                />
              </DiagramBox>
            </div>
          </ThemedSurface>

          <ThemedSurface theme={theme} style={{ padding: 16 }}>
            <VerticalAnswerButtons
              theme={theme}
              onPick={handleStep2Answer}
              options={[
                {
                  value: "not-yet",
                  label: language === "zh" ? "尚未形成合子" : "Not yet a zygote",
                },
                {
                  value: "already",
                  label: language === "zh" ? "已形成合子" : "Already a zygote",
                },
              ]}
            />
          </ThemedSurface>
        </div>
      </div>
    );
  }

  function renderStep3() {
    return (
      <div style={{ display: "grid", gap: 16 }}>
        <div
          style={{
            color: palette.text,
            padding: "6px 10px 2px",
            fontSize: "1.18rem",
            fontWeight: 800,
            lineHeight: 1.45,
            borderLeft: `4px solid ${palette.accent}`,
          }}
        >
          {language === "zh"
            ? "步驟 3：受精形成合子"
            : "Step 3: Fertilization forms a zygote"}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 220px",
            gap: 18,
            alignItems: "start",
          }}
        >
          <ThemedSurface theme={theme} style={{ padding: 18 }}>
            <InfoText theme={theme}>
              {language === "zh"
                ? `受精後，合子內共有 ${2 * resolvedNBase} 條染色體。請回答：合子內共有多少對同源染色體？`
                : `After fertilization, the zygote contains ${2 * resolvedNBase} chromosomes in total. How many homologous chromosome pairs are there in the zygote?`}
            </InfoText>

            <div style={{ marginTop: 14 }}>
              <DiagramBox theme={theme} style={{ minHeight: 300 }}>
                <ZygotePairingDiagram
                  chromosomes={zygoteChromosomes}
                  width={200}
                  height={200}
                  showCellBoundary={false}
                />
              </DiagramBox>
            </div>
          </ThemedSurface>

          <ThemedSurface theme={theme} style={{ padding: 16 }}>
            <VerticalAnswerButtons
              theme={theme}
              onPick={handleStep3Answer}
              options={[0, 1, 2, 3, 4].map((value) => ({
                value,
                label: String(value),
              }))}
            />
          </ThemedSurface>
        </div>
      </div>
    );
  }

  function renderStep4() {
    const diagramWidth =
      resolvedNBase >= 4 ? 560 : resolvedNBase === 3 ? 420 : 370;
    const diagramHeight =
      resolvedNBase >= 4 ? 200 : resolvedNBase === 3 ? 225 : 210;

    const instruction =
      stage4Mode === "find-one"
        ? language === "zh"
          ? "先點一條染色體，再點與它同組、但來自另一個配子的染色體，找出第一對同源染色體。"
          : "Click one chromosome first, then click the matching chromosome from the other gamete to find the first homologous pair."
        : stage4Mode === "find-all"
          ? language === "zh"
            ? "你已找出第一對。現在請用同樣方法，逐對找出其餘全部同源染色體對。"
            : "You have found the first pair. Now use the same method to find all the remaining homologous pairs."
          : stage4Mode === "concept-check"
            ? language === "zh"
              ? "你已完成全部配對。現在回答最後一題概念題。"
              : "You have completed all pairings. Now answer the final concept question."
            : language === "zh"
              ? "你已完成全部內容，下面是本關概念總結。"
              : "You have completed the level. The concept summary is shown below.";

    return (
      <div style={{ display: "grid", gap: 16 }}>
        <div
          style={{
            color: palette.text,
            padding: "6px 10px 2px",
            fontSize: "1.18rem",
            fontWeight: 800,
            lineHeight: 1.45,
            borderLeft: `4px solid ${palette.accent}`,
          }}
        >
          {language === "zh"
            ? "步驟 4：找出同源染色體對"
            : "Step 4: Find the homologous pairs"}
        </div>

        <div
          style={{
            color: palette.text,
            padding: "0 10px",
            fontSize: "1.02rem",
            lineHeight: 1.6,
          }}
        >
          {instruction}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 290px",
            gap: 18,
            alignItems: "start",
          }}
        >
          <ThemedSurface
            theme={theme}
            style={{
              padding: 14,
              minHeight: 300,
              display: "grid",
              justifyItems: "center",
              alignItems: "center",
            }}
          >
            <ZygotePairingDiagram
              chromosomes={zygoteChromosomes}
              selectedIds={selectedIds}
              completedPairKeys={completedPairKeys}
              onChromosomeClick={handleChromosomeClick}
              width={diagramWidth}
              height={diagramHeight}
              showCellBoundary={false}
            />
          </ThemedSurface>

          <ThemedSurface
            theme={theme}
            style={{
              padding: 18,
              display: "grid",
              gap: 12,
              alignContent: "start",
            }}
          >
            {(stage4Mode === "find-one" || stage4Mode === "find-all") && (
              <>
                <div
                  style={{
                    color: palette.text,
                    fontSize: "1rem",
                    fontWeight: 700,
                    lineHeight: 1.55,
                  }}
                >
                  {language === "zh"
                    ? `已完成同源染色體對：${completedPairKeys.length} / ${homologousPairs.length}`
                    : `Completed homologous pairs: ${completedPairKeys.length} / ${homologousPairs.length}`}
                </div>

                <ActionButton
                  theme={theme}
                  label={language === "zh" ? "重新開始本步驟" : "Restart this step"}
                  onClick={resetStep4State}
                  variant="secondary"
                />

                {stage4Mode === "find-one" && completedPairKeys.length >= 1 ? (
                  <ActionButton
                    theme={theme}
                    label={language === "zh" ? "下一步" : "Next"}
                    onClick={handleStep4Next}
                    variant="primary"
                  />
                ) : null}

                {stage4Mode === "find-all" && allPairsDone ? (
                  <ActionButton
                    theme={theme}
                    label={language === "zh" ? "下一步" : "Next"}
                    onClick={handleStep4Next}
                    variant="primary"
                  />
                ) : null}
              </>
            )}

            {stage4Mode === "concept-check" ? (
              <div style={{ display: "grid", gap: 12 }}>
                <div
                  style={{
                    color: palette.text,
                    fontSize: "1.02rem",
                    fontWeight: 700,
                    lineHeight: 1.55,
                  }}
                >
                  {language === "zh"
                    ? "每對同源染色體的兩條染色體分別來自哪裡？"
                    : "Where do the two chromosomes in each homologous pair come from?"}
                </div>

                <VerticalAnswerButtons
                  theme={theme}
                  onPick={handleConceptAnswer}
                  options={[
                    {
                      value: "egg-only",
                      label:
                        language === "zh"
                          ? "兩條都來自卵細胞"
                          : "Both come from the egg",
                    },
                    {
                      value: "sperm-only",
                      label:
                        language === "zh"
                          ? "兩條都來自精細胞"
                          : "Both come from the sperm",
                    },
                    {
                      value: "one-each",
                      label:
                        language === "zh"
                          ? "一條來自卵細胞，一條來自精細胞"
                          : "One from egg, one from sperm",
                    },
                    {
                      value: "same-gamete",
                      label:
                        language === "zh"
                          ? "兩條都來自同一個配子"
                          : "Both come from the same gamete",
                    },
                  ]}
                />
              </div>
            ) : null}

            {stage4Mode === "summary" ? (
              <div
                style={{
                  color: palette.text,
                  fontSize: "1.04rem",
                  lineHeight: 1.68,
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: 8 }}>
                  {language === "zh" ? "概念總結" : "Concept summary"}
                </div>
                <div>
                  {language === "zh"
                    ? "受精後，來自卵細胞和精細胞的染色體重新配對，形成同源染色體對。"
                    : "After fertilization, chromosomes from the egg and the sperm pair up again to form homologous chromosome pairs."}
                </div>
                <div style={{ marginTop: 8 }}>
                  {language === "zh"
                    ? "每對同源染色體中，一條來自卵細胞，一條來自精細胞。"
                    : "In each homologous pair, one chromosome comes from the egg and the other comes from the sperm."}
                </div>
              </div>
            ) : null}
          </ThemedSurface>
        </div>
      </div>
    );
  }

  function renderCurrentStep() {
    if (step === 1) return renderStep1();
    if (step === 2) return renderStep2();
    if (step === 3) return renderStep3();
    return renderStep4();
  }

  return (
    <BioParkLevelShell
      worldId="world5"
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={
        language === "zh"
          ? "觀察配子沒有同源染色體對，而受精會在合子中重建同源染色體對。"
          : "Observe how fertilization restores homologous chromosome pairs."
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
          <ToolButton onClick={handleRestartWholeLevel} theme={theme}>
            {language === "zh" ? "重開" : "Restart"}
          </ToolButton>
        </>
      }
      stats={stats}
    >
      <div style={{ position: "relative", display: "grid", gap: 16 }}>
        {renderStepButtons()}
        {renderCurrentStep()}

        {feedbackOverlay && !levelDone ? (
          <OverlayBackdrop>
            <BioParkClearPanel
              worldId="world5"
              theme={theme}
              mascotExpression={
                feedbackOverlay.tone === "error" ? "hit" : "congrats"
              }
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
                <ToolButton theme={theme} onClick={handleNextLevel}>
                  {nextLevelLabel || (language === "zh" ? "前往下一關" : "Go to next level")}
                </ToolButton>
              }
              secondaryAction={
                <>
                  <ToolButton theme={theme} onClick={handleRestartWholeLevel}>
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