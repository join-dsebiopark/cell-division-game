import { useEffect, useMemo, useRef, useState } from "react";
import ChromosomeGlyph from "../../cellDivision/world5/ChromosomeGlyph.jsx";
import BioParkLevelShell from "../../shell/BioParkLevelShell";
import {
  HeaderPill,
  ToolButton,
  LanguageSegmentedToggle,
  OverlayBackdrop,
  getRoundHeaderMeta,
} from "../BioParkRoundShared";
import { getBioParkTheme } from "../../../theme/bioParkThemes";
import BioParkClearPanel from "../../shell/BioParkClearPanel";
import ChromosomeChoiceRoundShell from "./ChromosomeChoiceRoundShell";
import World5ResultGrid from "./World5ResultGrid";
import { WORLD5_CHROMOSOME_ROUND_CARD_STYLE } from "./world5ChromosomeRoundLayout";

const N_OPTIONS = [2, 3, 4];
const CARD_STYLE = WORLD5_CHROMOSOME_ROUND_CARD_STYLE;
const STEP_DELAY_MS = 1000;

function InlineSelector({ label, options, value, onChange, disabled = false }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      <div style={{ fontWeight: 700 }}>{label}</div>
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            disabled={disabled}
            style={{
              minWidth: 40,
              padding: "7px 11px",
              borderRadius: 999,
              border: active ? "2px solid #2bb673" : "1px solid #cfd8e3",
              background: active ? "#eaf8f1" : "#ffffff",
              color: "#000000",
              fontWeight: 800,
              cursor: disabled ? "default" : "pointer",
              opacity: disabled ? 0.58 : 1,
            }}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

function CellFrame({ children, padding = 6, minHeight, dimmed = false }) {
  return (
    <div
      style={{
        border: "1px solid #d9e2ec",
        background: dimmed ? "#f8fafc" : "#ffffff",
        borderRadius: 14,
        padding,
        minHeight,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {children}
    </div>
  );
}

function getGlyphHeight(displayHeight, scale, minHeight) {
  return Math.max(minHeight, (displayHeight || minHeight) * scale);
}

function getMetaphaseChromosomes(pair) {
  return {
    left: pair?.leftHomolog ?? pair?.leftChromosome ?? null,
    right: pair?.rightHomolog ?? pair?.rightChromosome ?? null,
    displayHeight: pair?.displayHeight ?? null,
  };
}

function getResultGeometry(count) {
  if (count <= 2) {
    return { width: 154, height: 74, spacing: 40, y: 36, glyphScale: 0.4, minGlyphHeight: 32 };
  }
  if (count === 3) {
    return { width: 154, height: 74, spacing: 31, y: 36, glyphScale: 0.4, minGlyphHeight: 32 };
  }
  return { width: 154, height: 74, spacing: 24, y: 36, glyphScale: 0.3, minGlyphHeight: 32 };
}

function getDaughterGeometry(count) {
  if (count <= 2) {
    return { width: 176, height: 320, startY: 70, spacing: 96, glyphScale: 0.4, minGlyphHeight: 74 };
  }
  if (count === 3) {
    return { width: 176, height: 320, startY: 60, spacing: 80, glyphScale: 0.4, minGlyphHeight: 62 };
  }
  return { width: 176, height: 320, startY: 40, spacing: 80, glyphScale: 0.3, minGlyphHeight: 52 };
}

function getMetaphaseGeometry(n) {
  if (n === 2) {
    return { topY: 64, rowGap: 96, leftX: 124, rightX: 196, minGlyphHeight: 74, scale: 0.4, panelHeight: 250 };
  }
  if (n === 3) {
    return { topY: 60, rowGap: 80, leftX: 124, rightX: 196, minGlyphHeight: 62, scale: 0.4, panelHeight: 250 };
  }
  return { topY: 30, rowGap: 60, leftX: 124, rightX: 196, minGlyphHeight: 52, scale: 0.3, panelHeight: 250 };
}

function buildResultMatchFlags(resultCells, targetCells) {
  const remaining = new Map();

  for (const targetCell of targetCells || []) {
    const signature = targetCell?.signature || "";
    remaining.set(signature, (remaining.get(signature) || 0) + 1);
  }

  return (resultCells || []).map((cell) => {
    const signature = cell?.signature || "";
    const available = remaining.get(signature) || 0;
    if (available > 0) {
      remaining.set(signature, available - 1);
      return true;
    }
    return false;
  });
}

function SmallResultCell({ chromosomes, matchStatus = null, visible = true }) {
  const geometry = getResultGeometry(chromosomes.length);
  const startX = geometry.width / 2 - ((chromosomes.length - 1) * geometry.spacing) / 2;

  return (
    <CellFrame padding={5} minHeight={geometry.height} dimmed={!visible}>
      {matchStatus ? (
        <div
          style={{
            position: "absolute",
            top: 4,
            right: 6,
            fontSize: 18,
            lineHeight: 1,
          }}
        >
          {matchStatus}
        </div>
      ) : null}

      <svg viewBox={`0 0 ${geometry.width} ${geometry.height}`} width="100%" height={geometry.height}>
        {visible
          ? chromosomes.map((chromosome, index) => (
              <ChromosomeGlyph
                key={chromosome.id}
                chromosome={chromosome}
                x={startX + index * geometry.spacing}
                y={geometry.y}
                height={getGlyphHeight(chromosome.displayHeight, geometry.glyphScale, geometry.minGlyphHeight)}
                chromatidWidth={7.6}
                chromatidGap={2.8}
              />
            ))
          : null}
      </svg>
    </CellFrame>
  );
}

function DaughterCell({ chromosomes, visible = true }) {
  const geometry = getDaughterGeometry(chromosomes.length);

  return (
    <CellFrame padding={3} minHeight={geometry.height} dimmed={!visible}>
      <svg viewBox={`0 0 ${geometry.width} ${geometry.height}`} width="100%" height={geometry.height}>
        {visible
          ? chromosomes.map((chromosome, index) => (
              <ChromosomeGlyph
                key={chromosome.id}
                chromosome={chromosome}
                x={geometry.width / 2}
                y={geometry.startY + index * geometry.spacing}
                height={getGlyphHeight(chromosome.displayHeight, geometry.glyphScale, geometry.minGlyphHeight)}
                chromatidWidth={8.8}
                chromatidGap={3.6}
              />
            ))
          : null}
      </svg>
    </CellFrame>
  );
}

function MetaphasePanel({
  language,
  scene,
  nValue,
  onChooseN,
  crossingOverCount,
  crossingOverCountOptions,
  onChooseCrossingOverCount,
  onRearrange,
  disabled,
  revealedPairCount,
  metaphaseTitle,
}) {
  const geometry = getMetaphaseGeometry(scene.n);

  return (
    <div style={{ ...CARD_STYLE, height: "100%", padding: 12 }}>
      <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 8 }}>{metaphaseTitle}</div>

      <div style={{ width: "100%", marginBottom: 14 }}>
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            marginBottom: 12,
          }}
        >
          <InlineSelector label="n =" options={N_OPTIONS} value={nValue} onChange={onChooseN} disabled={disabled} />
        </div>

        {Array.isArray(crossingOverCountOptions) && crossingOverCountOptions.length > 0 ? (
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              marginBottom: 12,
              whiteSpace: "nowrap",
            }}
          >
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "nowrap" }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#5b472d" }}>
                {language === "zh" ? "互換次數 =" : "crossing over ="}
              </span>

              {crossingOverCountOptions.map((option) => {
                const active = option === crossingOverCount;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onChooseCrossingOverCount(option)}
                    disabled={disabled}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "999px",
                      border: active ? "3px solid #2bb673" : "1.5px solid #cfd6e4",
                      background: "#f7f7f4",
                      color: "#000000",
                      fontWeight: 800,
                      fontSize: 12,
                      cursor: disabled ? "default" : "pointer",
                      padding: 0,
                      opacity: disabled ? 0.58 : 1,
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
          <button
            type="button"
            onClick={onRearrange}
            disabled={disabled}
            style={{
              border: "none",
              borderRadius: 14,
              background: disabled ? "#e7a9a9" : "#d84c4c",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: 20,
              padding: "16px 28px",
              cursor: disabled ? "default" : "pointer",
              boxShadow: "0 4px 10px rgba(216, 76, 76, 0.22)",
            }}
          >
            {language === "zh" ? "重新排列" : "Rearrange"}
          </button>
        </div>
      </div>

      <svg viewBox={`0 0 320 ${geometry.panelHeight}`} width="100%" height={geometry.panelHeight}>
        {scene.metaphasePairs.map((pair, index) => {
          const chromosomes = getMetaphaseChromosomes(pair);
          const y = geometry.topY + index * geometry.rowGap;
          const leftHeight = getGlyphHeight(
            chromosomes.left?.displayHeight ?? chromosomes.displayHeight,
            geometry.scale,
            geometry.minGlyphHeight
          );
          const rightHeight = getGlyphHeight(
            chromosomes.right?.displayHeight ?? chromosomes.displayHeight,
            geometry.scale,
            geometry.minGlyphHeight
          );
          const visible = index < revealedPairCount;

          return (
            <g key={`pair-${pair.pairIndex + 1}`} opacity={visible ? 1 : 0.12}>
              {visible ? (
                <>
                  <ChromosomeGlyph
                    chromosome={chromosomes.left}
                    x={geometry.leftX}
                    y={y}
                    height={leftHeight}
                    chromatidWidth={8.8}
                    chromatidGap={3.5}
                  />
                  <ChromosomeGlyph
                    chromosome={chromosomes.right}
                    x={geometry.rightX}
                    y={y}
                    height={rightHeight}
                    chromatidWidth={8.8}
                    chromatidGap={3.5}
                  />
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function MeiosisOnePanel({ language, scene, revealedCellCount }) {
  return (
    <div style={{ ...CARD_STYLE, height: "100%", padding: 12 }}>
      <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 2 }}>
        {language === "zh" ? "減數分裂 I 後的兩個子細胞" : "Two Daughter Cells After Meiosis I"}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {scene.meiosisOneCells.map((cell, index) => (
          <DaughterCell key={cell.id} chromosomes={cell.chromosomes} visible={index < revealedCellCount} />
        ))}
      </div>
    </div>
  );
}

function ResultColumn({ title, cells, matchFlags, revealedCellCount, showMatchIcons = false }) {
  return (
    <div style={{ ...CARD_STYLE, height: "100%", padding: 12 }}>
      <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 8 }}>{title}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8 }}>
        {cells.map((cell, index) => {
          const visible = index < revealedCellCount;
          const matchStatus = visible && showMatchIcons ? (matchFlags[index] ? "💘" : "💔") : null;
          return (
            <SmallResultCell
              key={cell.id}
              chromosomes={cell.chromosomes}
              matchStatus={matchStatus}
              visible={visible}
            />
          );
        })}
      </div>
    </div>
  );
}

function clearTimers(timerIdsRef) {
  timerIdsRef.current.forEach((timerId) => window.clearTimeout(timerId));
  timerIdsRef.current = [];
}

function buildFullReveal(scene) {
  return {
    revealedPairCount: scene?.metaphasePairs?.length || 0,
    revealedMeiosisCellCount: scene?.meiosisOneCells?.length || 0,
    revealedResultCellCount: scene?.resultCells?.length || 0,
    showMatchIcons: true,
    isAnimating: false,
  };
}

export default function World5ChromosomeRevealRound({
  language,
  level,
  onLanguageChange,
  onBack,
  onOpenGuide,
  onRestartLevel,
  onOpenLevel,
  roundState,
  setRoundState,
  rerollRoundState,
  handleChooseN,
  handleChooseCrossingOverCount,
  handleRestartLocal,
  stats,
  mission,
  nextLevelId,
  completionTitle,
  completionMessage,
  completionVariant = "next",
  metaphaseTitle,
  crossingOverCountOptions = null,
  onCompleteLevel,
}) {
  const theme = getBioParkTheme("world5");
  const headerMeta = getRoundHeaderMeta(language, "world5", theme);
  const [displayScene, setDisplayScene] = useState(roundState.currentScene);
  const [revealState, setRevealState] = useState(() => buildFullReveal(roundState.currentScene));
  const timerIdsRef = useRef([]);

  const matchFlags = useMemo(
    () => buildResultMatchFlags(displayScene?.resultCells || [], roundState.targetScene?.resultCells || []),
    [displayScene, roundState.targetScene]
  );

  useEffect(() => {
    clearTimers(timerIdsRef);
    setDisplayScene(roundState.currentScene);
    setRevealState(buildFullReveal(roundState.currentScene));

    return () => clearTimers(timerIdsRef);
  }, [level?.id, roundState.currentScene]);

  function handleAnimatedRearrange() {
    if (roundState.completed || revealState.isAnimating) return;

    const nextState = rerollRoundState(roundState);
    const nextScene = nextState.currentScene;
    const metaphaseCount = nextScene?.metaphasePairs?.length || 0;
    const meiosisCount = nextScene?.meiosisOneCells?.length || 0;
    const resultCount = nextScene?.resultCells?.length || 0;

    clearTimers(timerIdsRef);
    setDisplayScene(nextScene);
    setRevealState({
      revealedPairCount: 0,
      revealedMeiosisCellCount: 0,
      revealedResultCellCount: 0,
      showMatchIcons: false,
      isAnimating: true,
    });

    let stepIndex = 0;

    for (let index = 1; index <= metaphaseCount; index += 1) {
      const timerId = window.setTimeout(() => {
        setRevealState((prev) => ({ ...prev, revealedPairCount: index }));
      }, stepIndex * STEP_DELAY_MS);
      timerIdsRef.current.push(timerId);
      stepIndex += 1;
    }

    for (let index = 1; index <= meiosisCount; index += 1) {
      const timerId = window.setTimeout(() => {
        setRevealState((prev) => ({ ...prev, revealedMeiosisCellCount: index }));
      }, stepIndex * STEP_DELAY_MS);
      timerIdsRef.current.push(timerId);
      stepIndex += 1;
    }

    for (let index = 1; index <= resultCount; index += 1) {
      const timerId = window.setTimeout(() => {
        setRevealState((prev) => ({ ...prev, revealedResultCellCount: index }));
      }, stepIndex * STEP_DELAY_MS);
      timerIdsRef.current.push(timerId);
      stepIndex += 1;
    }

    const finishTimerId = window.setTimeout(() => {
      setRevealState((prev) => ({ ...prev, showMatchIcons: true, isAnimating: false }));
      setRoundState(nextState);
    }, stepIndex * STEP_DELAY_MS);
    timerIdsRef.current.push(finishTimerId);
  }

  function goToNextLevel() {
    if (onOpenLevel && nextLevelId) {
      onOpenLevel("world5", nextLevelId);
    }
  }

  const controlsDisabled = revealState.isAnimating || roundState.completed;

  useEffect(() => {
    if (!roundState.completed || !level?.id) return;
    onCompleteLevel?.({
      worldId: "world5",
      levelId: level.id,
      perfect: true,
    });
  }, [roundState.completed, level?.id, onCompleteLevel]);
  const resolvedCompletionTitle =
    completionTitle || (language === "zh" ? "本關完成" : "Level complete");

  const resolvedCompletionMessage =
    completionMessage ||
    (language === "zh"
      ? "已達 12 分，完成本關。"
      : "You reached 12 points and cleared this level.");
      
  return (
    <BioParkLevelShell
      worldId="world5"
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={mission}
      mascotLabel={theme.name}
      topLeftActions={
        <>
          <HeaderPill theme={theme}>{headerMeta.siteLabel}</HeaderPill>
          <HeaderPill theme={theme}>{headerMeta.worldLabel}</HeaderPill>
        </>
      }
      topRightActions={
        <>
          <LanguageSegmentedToggle language={language} onChange={onLanguageChange} theme={theme} />
            {onOpenGuide ? (
              <ToolButton onClick={() => onOpenGuide("world5")} theme={theme}>
                {language === "zh" ? "攻略" : "Guide"}
              </ToolButton>
            ) : null}
          <ToolButton onClick={onBack} theme={theme}>
            {language === "zh" ? "返回" : "Back"}
          </ToolButton>
          <ToolButton onClick={onRestartLevel || handleRestartLocal} theme={theme}>
            {language === "zh" ? "重開" : "Restart"}
          </ToolButton>
        </>
      }
      stats={stats}
    >
      <div style={{ position: "relative", display: "grid", gap: 14 }}>
        <ChromosomeChoiceRoundShell
          left={
            <MetaphasePanel
              language={language}
              scene={displayScene}
              nValue={roundState.n}
              onChooseN={handleChooseN}
              crossingOverCount={roundState.crossingOverCount}
              crossingOverCountOptions={crossingOverCountOptions}
              onChooseCrossingOverCount={handleChooseCrossingOverCount}
              onRearrange={handleAnimatedRearrange}
              disabled={controlsDisabled}
              revealedPairCount={revealState.revealedPairCount}
              metaphaseTitle={metaphaseTitle}
            />
          }
          center={
            <MeiosisOnePanel
              language={language}
              scene={displayScene}
              revealedCellCount={revealState.revealedMeiosisCellCount}
            />
          }
          right={
            <World5ResultGrid
              left={
                <ResultColumn
                  title={language === "zh" ? "結果" : "Result"}
                  cells={displayScene.resultCells}
                  matchFlags={matchFlags}
                  revealedCellCount={revealState.revealedResultCellCount}
                  showMatchIcons={revealState.showMatchIcons}
                />
              }
              right={
                <ResultColumn
                  title={language === "zh" ? "目標" : "Target"}
                  cells={roundState.targetScene.resultCells}
                  matchFlags={[]}
                  revealedCellCount={roundState.targetScene.resultCells.length}
                  showMatchIcons={false}
                />
              }
            />
          }
        />

        {roundState.completed ? (
          <OverlayBackdrop>
            <BioParkClearPanel
              worldId="world5"
              theme={theme}
              mascotExpression="congrats"
              title={resolvedCompletionTitle}
              message={resolvedCompletionMessage}
              primaryAction={
                completionVariant === "next" && nextLevelId ? (
                  <ToolButton theme={theme} onClick={goToNextLevel}>
                    {language === "zh" ? "前往下一關" : "Go to next level"}
                  </ToolButton>
                ) : completionVariant === "back" ? (
                  <ToolButton theme={theme} onClick={onBack}>
                    {language === "zh" ? "返回世界地圖" : "Back to world map"}
                  </ToolButton>
                ) : null
              }
              secondaryAction={
                <>
                  <ToolButton theme={theme} onClick={handleRestartLocal}>
                    {language === "zh" ? "重新開始本關" : "Restart level"}
                  </ToolButton>
                  {completionVariant === "back" ? null : (
                    <ToolButton theme={theme} onClick={onBack}>
                      {language === "zh" ? "返回世界地圖" : "Back to world map"}
                    </ToolButton>
                  )}
                </>
              }
            />
          </OverlayBackdrop>
        ) : null}
      </div>
    </BioParkLevelShell>
  );
}
