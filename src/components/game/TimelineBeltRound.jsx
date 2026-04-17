/**
 * World 4 rendering contract
 *
 * Marker placement:
 * - Belt markers must use the same canonical graph x as the graph itself.
 * - If a graph line / dashed line is drawn at x, the marker at laneX = x must
 *   appear at the same visual x.
 *
 * Therefore:
 * - Marker display uses leftPercent = laneX * 100 via getWorld4BeltVisibility().
 * - Do not normalize marker x by graph extent here.
 * - Bubble clamping is allowed, but only for the bubble box.
 * - The marker itself must stay at the true graph x.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import imageMap from "../../data/imageMap";
import BioParkLevelShell from "../shell/BioParkLevelShell";
import BioParkClearPanel from "../shell/BioParkClearPanel";
import { getBioParkTheme } from "../../theme/bioParkThemes";
import { HeaderPill, ToolButton, LanguageSegmentedToggle } from "./BioParkRoundShared";
import {
  buildWorld4SessionContext,
  buildWorld4SpawnPool,
  pickWorld4SpawnItem,
  createWorld4BeltItem,
} from "../../utils/world4ItemBuilders";
import {
  createWorld4InitialRuntimeState,
  advanceWorld4RuntimeState,
  applyWorld4HitToState,
  getWorld4RemainingSeconds,
  getWorld4ScoringSummary,
  shouldWorld4SpawnNextItem,
  spawnNextWorld4Item,
  getWorld4BeltVisibility,
} from "../../utils/world4GameHelpers";
import { isWorld4CorrectHit } from "../../domain/cellDivision/world4TimelineRules";

const TICK_MS = 50;
const BELT_START_X = -0.08;
const BELT_END_X = 1.18;
const DEFAULT_VISIBLE_ITEMS = 7;

function getWorldLabel(worldId, language) {
  const index = String(worldId || "world1").replace(/^world/, "") || "1";
  return language === "zh" ? `世界 ${index}` : `World ${index}`;
}

function buildTimelineUi(theme) {
  const palette = theme.palette;

  return {
    pageText: palette.text,
    subtleText: palette.textSoft,
    panelBorder: palette.border,
    panelBg: palette.panel,
    graphBg: "#fffaf3",
    guideLine: "#e7ddd1",
    dashedLine: "#bdd0e1",
    mainRed: "#cc7569",
    markerRed: "#d18378",
    markerGreen: palette.success,
    markerNeutral: "#b7ab9d",
    markerFill: "#fff8f0",
    beltTrackBg: "#edf3f8",
    beltTrackInner: "#cfdeec",
    beltTrackCore: "#99bad7",
    successBg: "#eff8ee",
    errorBg: "#fff5f3",
    neutralBg: "#fffaf4",
    stageCardBg: "#eaf2ff",
    stageCardBorder: "#89a7d5",
    eventCardBg: "#fff0e1",
    eventCardBorder: "#e2ab77",
    broadCardBg: "#eef7e8",
    broadCardBorder: "#97c391",
    imageCardBg: "#f8fcf7",
    imageCardBorder: "#9fc6a1",
    tokenSeaweed: "#35543f",
    tokenRice: "#fffaf3",
    tokenCucumber: "#9ed39a",
    tokenAvocado: "#7fbd7a",
    tokenEggShell: "#fff2d9",
    tokenEggYolk: "#f2c45d",
  };
}

function getFamilyBubbleColors(ui, family, hasImage) {
  if (hasImage || family === "image") {
    return {
      background: ui.imageCardBg,
      borderColor: ui.imageCardBorder,
      textColor: "#284034",
    };
  }

  if (family === "stage-name") {
    return {
      background: ui.stageCardBg,
      borderColor: ui.stageCardBorder,
      textColor: "#29425f",
    };
  }

  if (family === "group-name") {
    return {
      background: ui.broadCardBg,
      borderColor: ui.broadCardBorder,
      textColor: "#35553b",
    };
  }

  return {
    background: ui.eventCardBg,
    borderColor: ui.eventCardBorder,
    textColor: "#6e4b33",
  };
}

function getLocalizedText(language, zh, en) {
  return language === "zh" ? zh : en;
}

function buildInitialState(level, currentQuestion) {
  const payload = currentQuestion?.sessionPayload || null;
  const sessionContext = payload?.sessionContext || buildWorld4SessionContext(level);
  const renderedGraphModel = payload?.renderedGraphModel || null;

  return createWorld4InitialRuntimeState({
    renderedGraphModel,
    queue: payload?.initialQueue || [],
    score: 0,
    elapsedMs: 0,
    beltSpeed: sessionContext.beltSpeed,
    hitWindowWidth: sessionContext.hitWindowWidth,
    sessionSeconds: sessionContext.sessionSeconds,
    initialVisibleCount: sessionContext.initialVisibleCount ?? DEFAULT_VISIBLE_ITEMS,
    visibleTargetCount: sessionContext.visibleTargetCount ?? DEFAULT_VISIBLE_ITEMS,
    beltStartX: BELT_START_X,
    beltEndX: BELT_END_X,
  });
}

function FeedbackBadge({ language, feedback, ui }) {
  if (!feedback) return null;

  const isPositive = feedback.type === "positive";
  const text = isPositive
    ? getLocalizedText(language, "正確", "Correct")
    : getLocalizedText(language, "再試一次", "Try Again");

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "9px 14px",
        borderRadius: 999,
        background: isPositive ? ui.successBg : ui.errorBg,
        color: isPositive ? "#25753b" : "#c53b31",
        fontWeight: 700,
        fontSize: 15,
        border: `1px solid ${isPositive ? "#b7e2c1" : "#efc1bc"}`,
      }}
    >
      <span style={{ fontSize: 18 }}>{isPositive ? "✓" : "✕"}</span>
      <span>{text}</span>
    </div>
  );
}


function getWorld4BubbleFeedbackVisual(item, elapsedMs) {
  const effect = item?.feedbackEffect;
  if (!effect || elapsedMs >= effect.endAtMs) return null;

  if (effect.type === "negative") {
    return {
      emoji: "💩",
      fontSize: 30,
      background: "#fff4ea",
      borderColor: "#d88a62",
      textColor: "#7a4a30",
    };
  }

  const progress = elapsedMs - effect.startAtMs;
  const emoji = progress < 300 ? "🥚" : progress < 600 ? "🐣" : "🐥";

  return {
    emoji,
    fontSize: 30,
    background: "#fff8dc",
    borderColor: "#d9bc67",
    textColor: "#7a6130",
  };
}

function HudCard({ label, value, subvalue, isButton = false, onClick, ui }) {
  if (isButton) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={{
          minHeight: 76,
          border: `1px solid ${ui.panelBorder}`,
          borderRadius: 16,
          background: "#f7f2e8",
          padding: "12px 16px",
          fontWeight: 800,
          fontSize: 16,
          color: "#111827",
          cursor: "pointer",
        }}
      >
        {value}
      </button>
    );
  }

  return (
    <div
      style={{
        minHeight: 76,
        border: `1px solid ${ui.panelBorder}`,
        borderRadius: 16,
        background: ui.panelBg,
        padding: "12px 14px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          fontSize: 12,
          color: ui.subtleText,
          lineHeight: 1.1,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 18,
          fontWeight: 800,
          color: "#111827",
          lineHeight: 1.1,
          marginTop: 4,
        }}
      >
        {value}
      </div>
      {subvalue ? (
        <div
          style={{
            fontSize: 12,
            color: ui.subtleText,
            lineHeight: 1.1,
            marginTop: 4,
          }}
        >
          {subvalue}
        </div>
      ) : null}
    </div>
  );
}

function getBubbleSpec(item) {
  const imageSrc = item.stateId ? imageMap[item.stateId] : null;
  const hasImage = Boolean(imageSrc);
  const isDescription = item.family === "description";
  const isBroad = item.family === "group-name";
  const isStage = item.family === "stage-name";

  if (hasImage) {
    return {
      hasImage,
      imageSrc,
      bubbleWidth: 104,
      bubbleMinHeight: 104,
      textFontSize: 17,
      preferredLanes: [0, 1, 2, 3],
    };
  }

  if (isDescription) {
    return {
      hasImage,
      imageSrc: null,
      bubbleWidth: 168,
      bubbleMinHeight: 78,
      textFontSize: 15,
      preferredLanes: [3, 2, 1, 0],
    };
  }

  if (isBroad) {
    return {
      hasImage,
      imageSrc: null,
      bubbleWidth: 156,
      bubbleMinHeight: 68,
      textFontSize: 15,
      preferredLanes: [2, 3, 1, 0],
    };
  }

  if (isStage) {
    return {
      hasImage,
      imageSrc: null,
      bubbleWidth: 128,
      bubbleMinHeight: 60,
      textFontSize: 14,
      preferredLanes: [1, 2, 0, 3],
    };
  }

  return {
    hasImage,
    imageSrc: null,
    bubbleWidth: 144,
    bubbleMinHeight: 66,
    textFontSize: 15,
    preferredLanes: [2, 1, 3, 0],
  };
}

function getBaseBubbleLeft(leftPercent, bubbleWidth) {
  if (leftPercent <= 8) return -12;
  if (leftPercent >= 92) return -(bubbleWidth - 30);
  return -bubbleWidth / 2;
}

function buildBubbleLayouts(items, stableLaneMemory = null) {
  const visibleItems = [...items]
    .filter((item) => item.laneX >= 0.02 && item.laneX <= 0.98)
    .sort((a, b) => a.laneX - b.laneX);

  const laneRights = [-Infinity, -Infinity, -Infinity, -Infinity];
  const laneBottomOffsets = [-40, -106, -172, -238];
  const layoutMap = new Map();
  const gap = 14;

  visibleItems.forEach((item) => {
    const spec = getBubbleSpec(item);
    const leftPercent = getWorld4BeltVisibility(item) * 100;
    const x = leftPercent * 10;
    const baseLeft = getBaseBubbleLeft(leftPercent, spec.bubbleWidth);
    const absLeft = x + baseLeft;
    const absRight = absLeft + spec.bubbleWidth;

    const rememberedLane = stableLaneMemory?.get(item.beltItemId);
    let chosenLane =
      rememberedLane != null
        ? rememberedLane
        : spec.preferredLanes.find((lane) => absLeft >= laneRights[lane] + gap);

    if (chosenLane == null) {
      chosenLane = [...spec.preferredLanes].sort((a, b) => laneRights[a] - laneRights[b])[0] ?? 0;
    }

    stableLaneMemory?.set(item.beltItemId, chosenLane);
    laneRights[chosenLane] = Math.max(laneRights[chosenLane], absRight);

    const bubbleTop = laneBottomOffsets[chosenLane] - spec.bubbleMinHeight;
    const markerCenterX = 9;
    const markerCenterY = 9;
    const bubbleBottomY = bubbleTop + spec.bubbleMinHeight;
    const stemTop = bubbleBottomY;
    const stemHeight = Math.max(0, -stemTop + markerCenterY);

    layoutMap.set(item.beltItemId, {
      bubbleWidth: spec.bubbleWidth,
      bubbleMinHeight: spec.bubbleMinHeight,
      bubbleTop,
      bubbleLeft: baseLeft,
      stemLeft: markerCenterX - 1,
      stemTop,
      stemHeight,
      textFontSize: spec.textFontSize,
      hasImage: spec.hasImage,
      imageSrc: spec.imageSrc,
    });
  });

  return layoutMap;
}

const WORLD4_TOKEN_EMOJIS = ["🍣", "🥟", "🍤", "🍮", "🍡"];

function getWorld4TokenEmoji(item) {
  const key = String(item?.beltItemId || item?.itemId || "");
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return WORLD4_TOKEN_EMOJIS[hash % WORLD4_TOKEN_EMOJIS.length];
}

function World4BeltToken({ item, ui, markerColor, markerGlow, isPaused, onClick }) {
  const emoji = getWorld4TokenEmoji(item);

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: 30,
        height: 30,
        borderRadius: "50%",
        border: `2px solid ${markerColor}`,
        background: ui.markerFill,
        boxShadow: markerGlow,
        cursor: isPaused ? "default" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        position: "relative",
        zIndex: 5,
        fontSize: 24,
        lineHeight: 1,
      }}
      aria-label="timeline token"
    >
      <span
        style={{
          transform: "translateY(-0.5px)",
          display: "inline-block",
        }}
      >
        {emoji}
      </span>
    </button>
  );
}

function SushiMarkerWithBubble({
  item,
  language,
  renderedGraphModel,
  hitWindowWidth,
  isPaused,
  showHints,
  onClick,
  ui,
  layout,
  elapsedMs,
}) {
  const leftPercent = getWorld4BeltVisibility(item) * 100;

  const isInsideVisibleGraph = item.laneX >= 0.02 && item.laneX <= 0.98;
  if (!isInsideVisibleGraph) {
    return null;
  }

  const imageSrc = layout?.imageSrc ?? (item.stateId ? imageMap[item.stateId] : null);
  const familyColors = getFamilyBubbleColors(ui, item.family, Boolean(imageSrc));

  const isHittable = isWorld4CorrectHit(
    item.itemId,
    renderedGraphModel,
    item.laneX,
    hitWindowWidth
  );

  const markerColor = showHints
    ? isHittable
      ? ui.markerGreen
      : ui.markerRed
    : ui.markerNeutral;

  const markerGlow = showHints
    ? isHittable
      ? "0 0 0 4px rgba(47,158,68,0.12)"
      : "0 0 0 4px rgba(220,82,72,0.10)"
    : "0 0 0 4px rgba(183,171,157,0.10)";

  const bubbleBg = familyColors.background;
  const isDescription = item.family === "description";
  const label = getLocalizedText(language, item.labelZh, item.labelEn);
  const transientVisual = getWorld4BubbleFeedbackVisual(item, elapsedMs);
  const bubbleWidth = layout?.bubbleWidth ?? 132;
  const bubbleMinHeight = layout?.bubbleMinHeight ?? 60;
  const bubbleTop = layout?.bubbleTop ?? -124;
  const bubbleLeft = layout?.bubbleLeft ?? getBaseBubbleLeft(leftPercent, bubbleWidth);
  const stemLeft = layout?.stemLeft ?? 8;
  const stemTop = layout?.stemTop ?? bubbleTop + bubbleMinHeight;
  const stemHeight = layout?.stemHeight ?? Math.max(0, -(bubbleTop + bubbleMinHeight) + 9);
  const textFontSize = layout?.textFontSize ?? 15;

  return (
    <div
      style={{
        position: "absolute",
        left: `${leftPercent}%`,
        top: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 3,
        pointerEvents: isPaused ? "none" : "auto",
      }}
    >
      <button
        type="button"
        onClick={() => onClick(item.beltItemId)}
        style={{
          position: "absolute",
          left: bubbleLeft,
          top: bubbleTop,
          width: bubbleWidth,
          minHeight: bubbleMinHeight,
          padding: imageSrc ? 8 : isDescription ? "12px 14px" : "9px 12px",
          borderRadius: 16,
          border: `2px solid ${transientVisual?.borderColor || (showHints ? markerColor : familyColors.borderColor)}`,
          background: transientVisual?.background || bubbleBg,
          boxShadow: markerGlow,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: isPaused ? "default" : "pointer",
          overflow: "hidden",
        }}
      >
        {transientVisual ? (
          <div
            style={{
              fontSize: transientVisual.fontSize,
              lineHeight: 1,
              transform: "translateY(1px)",
            }}
          >
            {transientVisual.emoji}
          </div>
        ) : imageSrc ? (
          <img
            src={imageSrc}
            alt=""
            style={{
              width: 92,
              height: 92,
              objectFit: "contain",
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              fontSize: textFontSize,
              fontWeight: 700,
              color: transientVisual?.textColor || familyColors.textColor,
              textAlign: "center",
              lineHeight: 1.14,
              wordBreak: "break-word",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              maxWidth: bubbleWidth - 22,
            }}
          >
            {label}
          </div>
        )}
      </button>

      <div
        style={{
          position: "absolute",
          left: stemLeft,
          top: stemTop,
          width: 2,
          height: stemHeight,
          background: markerColor,
          borderRadius: 999,
          pointerEvents: "none",
        }}
      />

      <World4BeltToken
        item={item}
        ui={ui}
        markerColor={markerColor}
        markerGlow={markerGlow}
        isPaused={isPaused}
        onClick={() => onClick(item.beltItemId)}
      />
    </div>
  );
}

function AxisMark({ x, y, text, ui }) {
  return (
    <text
      x={x}
      y={y}
      fontSize="16"
      fill={ui.subtleText}
      fontWeight="600"
      fontFamily="Arial, Helvetica, sans-serif"
      letterSpacing="0.2px"
    >
      {text}
    </text>
  );
}

function CellCycleIntegratedPanel({
  language,
  renderedGraphModel,
  runtimeState,
  hitWindowWidth,
  isPaused,
  showHints,
  feedbackType,
  onItemClick,
  ui,
}) {
  const render = renderedGraphModel?.render || {};
  const renderDefaults = renderedGraphModel?.renderDefaults || {};
  const title =
    language === "zh" ? renderedGraphModel?.titleZh : renderedGraphModel?.titleEn;
  const description =
    language === "zh"
      ? renderedGraphModel?.descriptionZh
      : renderedGraphModel?.descriptionEn;

  const items = runtimeState?.activeItems || [];
  const stableLaneMemoryRef = useRef(new Map());
  const bubbleLayouts = useMemo(
    () => buildBubbleLayouts(items, stableLaneMemoryRef.current),
    [items]
  );

  const y1C = Number(renderDefaults.y1C ?? 0.86);
  const y2C = Number(renderDefaults.y2C ?? 0.62);
  const y4C = Number(renderDefaults.y4C ?? 0.14);

  const bg =
    feedbackType === "positive"
      ? "linear-gradient(to bottom, #f7fcf8, #ffffff)"
      : feedbackType === "negative"
        ? "linear-gradient(to bottom, #fff9f8, #ffffff)"
        : ui.graphBg;

  const panelHeight = 580;
  const graphSvgHeight = 400;
  const beltTop = 435;
  const beltHeight = 86;
  const laneCenterY = beltTop + beltHeight / 2;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        padding: 0,
      }}
    >
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontWeight: 800, fontSize: 20, color: ui.pageText }}>{title}</div>
        <div style={{ color: ui.subtleText, fontSize: 15, marginTop: 4 }}>{description}</div>
      </div>

      <div
        style={{
          position: "relative",
          height: panelHeight,
          borderRadius: 16,
          background: bg,
          border: `1px solid ${ui.panelBorder}`,
          transition: "background 0.2s ease",
          overflow: "hidden",
        }}
      >
        <svg
          viewBox={`0 0 1000 ${graphSvgHeight}`}
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: graphSvgHeight,
            display: "block",
            zIndex: 1,
          }}
        >
          <line
            x1="0"
            y1={y1C * graphSvgHeight}
            x2="1000"
            y2={y1C * graphSvgHeight}
            stroke={ui.guideLine}
            strokeWidth="1"
          />
          <line
            x1="0"
            y1={y2C * graphSvgHeight}
            x2="1000"
            y2={y2C * graphSvgHeight}
            stroke={ui.guideLine}
            strokeWidth="1"
          />
          <line
            x1="0"
            y1={y4C * graphSvgHeight}
            x2="1000"
            y2={y4C * graphSvgHeight}
            stroke={ui.guideLine}
            strokeWidth="1"
          />

          {(render.yMarks || []).map((mark) => (
            <AxisMark
              key={mark.key}
              x="28"
              y={mark.y * graphSvgHeight + 5}
              text={mark.key}
              ui={ui}
            />
          ))}

          {(render.dashedXs || []).map((x) => (
            <line
              key={x}
              x1={x * 1000}
              y1="26"
              x2={x * 1000}
              y2={graphSvgHeight - 8}
              stroke={ui.dashedLine}
              strokeWidth="2"
              strokeDasharray="7 7"
              opacity="0.75"
            />
          ))}

          {(render.paths || []).map((path) => {
            const isVertical = path.type === "vertical";

            return (
              <line
                key={path.segmentId}
                x1={path.x1 * 1000}
                y1={path.y1 * graphSvgHeight}
                x2={path.x2 * 1000}
                y2={path.y2 * graphSvgHeight}
                stroke={ui.mainRed}
                strokeWidth={isVertical ? "6" : "6"}
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: beltTop,
            height: beltHeight,
            borderRadius: 16,
            background: ui.beltTrackBg,
            border: `1px solid ${ui.panelBorder}`,
            overflow: "visible",
            zIndex: 2,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 28,
              right: 28,
              top: "50%",
              transform: "translateY(-50%)",
              height: 14,
              borderRadius: 999,
              background: ui.beltTrackInner,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 28,
              right: 28,
              top: "50%",
              transform: "translateY(-50%)",
              height: 4,
              background: ui.beltTrackCore,
              borderRadius: 999,
            }}
          />

          {items.map((item) => (
            <SushiMarkerWithBubble
              key={item.beltItemId}
              item={item}
              language={language}
              renderedGraphModel={renderedGraphModel}
              hitWindowWidth={hitWindowWidth}
              isPaused={isPaused}
              showHints={showHints}
              onClick={onItemClick}
              ui={ui}
              layout={bubbleLayouts.get(item.beltItemId)}
              elapsedMs={runtimeState?.elapsedMs || 0}
            />
          ))}
        </div>

        <svg
          viewBox={`0 0 1000 ${panelHeight}`}
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: panelHeight,
            display: "block",
            pointerEvents: "none",
            zIndex: 4,
          }}
        >
          {(render.dashedXs || []).map((x) => (
            <line
              key={`belt-${x}`}
              x1={x * 1000}
              y1={graphSvgHeight - 8}
              x2={x * 1000}
              y2={laneCenterY}
              stroke={ui.dashedLine}
              strokeWidth="2"
              strokeDasharray="7 7"
              opacity="0.6"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

function PlaceholderGraph({ language, renderedGraphModel, feedbackType, ui }) {
  const title =
    language === "zh" ? renderedGraphModel?.titleZh : renderedGraphModel?.titleEn;
  const description =
    language === "zh"
      ? renderedGraphModel?.descriptionZh
      : renderedGraphModel?.descriptionEn;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: 280,
        border: `1px solid ${ui.panelBorder}`,
        borderRadius: 20,
        background: ui.panelBg,
        overflow: "hidden",
        padding: "18px 16px 20px 16px",
      }}
    >
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontWeight: 800, fontSize: 20, color: ui.pageText }}>{title}</div>
        <div style={{ color: ui.subtleText, fontSize: 14, marginTop: 4 }}>{description}</div>
      </div>

      <div
        style={{
          minHeight: 180,
          borderRadius: 14,
          background:
            feedbackType === "positive"
              ? "linear-gradient(to bottom, #f7fcf8, #ffffff)"
              : feedbackType === "negative"
                ? "linear-gradient(to bottom, #fff9f8, #ffffff)"
                : ui.graphBg,
          border: "1px dashed #d7e1eb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: ui.subtleText,
          padding: 20,
          textAlign: "center",
          lineHeight: 1.5,
        }}
      >
        {getLocalizedText(
          language,
          "Full Reproductive Cycle 將在下一輪按同一視覺語言重畫。",
          "The Full Reproductive Cycle graph will be redrawn using the same visual language in the next step."
        )}
      </div>
    </div>
  );
}

export default function TimelineBeltRound({
  language,
  onLanguageChange = () => {},
  worldId = "world4",
  level,
  currentQuestion,
  onBack,
  onNextLevel,
  onCompleteLevel,
}) {
  const theme = getBioParkTheme(worldId);
  const ui = buildTimelineUi(theme);
  const worldLabel = getWorldLabel(worldId, language);
  const payload = currentQuestion?.sessionPayload || null;
  const renderedGraphModel = payload?.renderedGraphModel || null;
  const sessionContext = payload?.sessionContext || buildWorld4SessionContext(level);
  const showHints = Boolean(level?.showHints);

  const spawnPool = useMemo(
    () =>
      payload?.spawnPool ||
      buildWorld4SpawnPool(level, sessionContext, renderedGraphModel),
    [payload, level, sessionContext, renderedGraphModel]
  );

  const [runtimeState, setRuntimeState] = useState(() =>
    buildInitialState(level, currentQuestion)
  );
  const [isPaused, setIsPaused] = useState(false);

  const spawnCounterRef = useRef(1000);

  const resetLocalSession = () => {
    setRuntimeState(buildInitialState(level, currentQuestion));
    setIsPaused(false);
    spawnCounterRef.current = 1000;
  };

  useEffect(() => {
    resetLocalSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level?.id, currentQuestion]);

  useEffect(() => {
    if (runtimeState.isFinished || isPaused) return undefined;

    const timer = window.setInterval(() => {
      setRuntimeState((prev) => {
        let nextState = advanceWorld4RuntimeState(prev, TICK_MS);

        const visibleTargetCount =
          sessionContext.visibleTargetCount ?? DEFAULT_VISIBLE_ITEMS;

        while (
          shouldWorld4SpawnNextItem(nextState, [], visibleTargetCount) &&
          !nextState.isFinished
        ) {
          const baseItem = pickWorld4SpawnItem(level, sessionContext, spawnPool);
          if (!baseItem) break;

          const nextBeltItem = createWorld4BeltItem(
            baseItem,
            spawnCounterRef.current,
            sessionContext
          );
          spawnCounterRef.current += 1;

          nextState = spawnNextWorld4Item(nextState, nextBeltItem, 0.13);
        }

        return nextState;
      });
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [runtimeState.isFinished, isPaused, level, sessionContext, spawnPool]);

  const summary = getWorld4ScoringSummary(runtimeState);

  useEffect(() => {
    if (!runtimeState.isFinished || !level?.id || !worldId) return;
    onCompleteLevel?.({
      worldId,
      levelId: level.id,
      perfect: summary.wrongHits === 0,
    });
  }, [runtimeState.isFinished, level?.id, worldId, summary.wrongHits, onCompleteLevel]);
  const remainingSeconds = getWorld4RemainingSeconds(runtimeState);
  const feedback = runtimeState.latestFeedback || null;

  const handleItemClick = (beltItemId) => {
    if (runtimeState.isFinished || isPaused) return;
    setRuntimeState((prev) => applyWorld4HitToState(prev, beltItemId));
  };

  if (!renderedGraphModel) {
    return (
      <BioParkLevelShell
        worldId={worldId}
        title={language === "zh" ? level.titleZh : level.titleEn}
        mission={language === "zh" ? "找不到圖表設定。" : "Graph configuration not found."}
        topLeftActions={
          <>
            <HeaderPill theme={theme}>{theme.name}</HeaderPill>
            <HeaderPill theme={theme}>{worldLabel}</HeaderPill>
          </>
        }
        topRightActions={
          <>
            <LanguageSegmentedToggle language={language} onChange={onLanguageChange} theme={theme} />
            <ToolButton onClick={onBack} theme={theme}>
              {language === "zh" ? "返回" : "Back"}
            </ToolButton>
          </>
        }
        mascotExpression="worried"
      >
        <div style={{ display: "grid", justifyItems: "center" }}>
          <ToolButton onClick={onBack} theme={theme}>
            {language === "zh" ? "返回世界地圖" : "Back to World Map"}
          </ToolButton>
        </div>
      </BioParkLevelShell>
    );
  }

  if (runtimeState.isFinished) {
    return (
      <BioParkLevelShell
        worldId={worldId}
        title={language === "zh" ? level.titleZh : level.titleEn}
        mission={language === "zh" ? "本局完成。" : "Session complete."}
        mascotExpression="congrats"
        topLeftActions={
          <>
            <HeaderPill theme={theme}>{theme.name}</HeaderPill>
            <HeaderPill theme={theme}>{worldLabel}</HeaderPill>
          </>
        }
        topRightActions={
          <>
            <LanguageSegmentedToggle language={language} onChange={onLanguageChange} theme={theme} />
            <ToolButton onClick={onBack} theme={theme}>
              {language === "zh" ? "返回" : "Back"}
            </ToolButton>
            <ToolButton onClick={resetLocalSession} theme={theme}>
              {language === "zh" ? "重開" : "Restart"}
            </ToolButton>
          </>
        }
        stats={
          <>
            <HeaderPill theme={theme}>{`n = ${sessionContext.nBase}`}</HeaderPill>
            <HeaderPill theme={theme}>{language === "zh" ? "動物細胞" : "Animal cell"}</HeaderPill>
          </>
        }
        completed
      >
        <BioParkClearPanel
          worldId={worldId}
          mascotExpression="congrats"
          title={language === "zh" ? "本局完成" : "Session Complete"}
          message={
            language === "zh"
              ? `得分 ${summary.score}；正確點擊 ${summary.correctHits}；錯誤點擊 ${summary.wrongHits}。`
              : `Score ${summary.score}; Correct hits ${summary.correctHits}; Wrong clicks ${summary.wrongHits}.`
          }
          primaryAction={
            onNextLevel ? (
              <ToolButton onClick={onNextLevel} theme={theme}>
                {language === "zh" ? "下一關" : "Next Level"}
              </ToolButton>
            ) : null
          }
          secondaryAction={
            <>
              <ToolButton onClick={resetLocalSession} theme={theme}>
                {language === "zh" ? "重新開始本局" : "Restart Session"}
              </ToolButton>
              <ToolButton onClick={onBack} theme={theme}>
                {language === "zh" ? "返回世界地圖" : "Back to World Map"}
              </ToolButton>
            </>
          }
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: 12,
            }}
          >
            <HudCard label={language === "zh" ? "得分" : "Score"} value={summary.score} ui={ui} />
            <HudCard label={language === "zh" ? "正確點擊" : "Correct Hits"} value={summary.correctHits} ui={ui} />
            <HudCard label={language === "zh" ? "錯誤點擊次數" : "Wrong Clicks"} value={summary.wrongHits} ui={ui} />
          </div>
        </BioParkClearPanel>
      </BioParkLevelShell>
    );
  }

  return (
    <BioParkLevelShell
      worldId={worldId}
      title={language === "zh" ? level.titleZh : level.titleEn}
      mission={
        language === "zh"
          ? "請在正確時間點接住各個壽司。"
          : "Catch each sushi token at the correct point on the timeline."
      }
      mascotExpression={feedback?.type === "positive" ? "happy" : feedback?.type === "negative" ? "worried" : "think"}
      topLeftActions={
        <>
          <HeaderPill theme={theme}>{theme.name}</HeaderPill>
          <HeaderPill theme={theme}>{worldLabel}</HeaderPill>
        </>
      }
      topRightActions={
        <>
          <LanguageSegmentedToggle language={language} onChange={onLanguageChange} theme={theme} />
          <ToolButton onClick={onBack} theme={theme}>
            {language === "zh" ? "返回" : "Back"}
          </ToolButton>
          <ToolButton onClick={resetLocalSession} theme={theme}>
            {language === "zh" ? "重開" : "Restart"}
          </ToolButton>
        </>
      }
      stats={
        <>
          <HeaderPill theme={theme}>
            {language === "zh" ? "時間" : "Time"}
            <span style={{ padding: "2px 8px", borderRadius: 999, background: theme.palette.panelAlt }}>
              {remainingSeconds.toFixed(1)}
            </span>
          </HeaderPill>
          <HeaderPill theme={theme}>
            {language === "zh" ? "得分" : "Score"}
            <span style={{ padding: "2px 8px", borderRadius: 999, background: theme.palette.panelAlt }}>
              {summary.score}
            </span>
          </HeaderPill>
          <HeaderPill theme={theme}>{`n = ${sessionContext.nBase}`}</HeaderPill>
          <ToolButton onClick={() => setIsPaused((prev) => !prev)} theme={theme}>
            {isPaused ? (language === "zh" ? "繼續" : "Resume") : (language === "zh" ? "暫停" : "Pause")}
          </ToolButton>
        </>
      }
      isCorrect={feedback?.type === "positive"}
      hasError={feedback?.type === "negative"}
      isThinking={!feedback}
    >
      <div style={{ display: "grid", gap: 0 }}>
        {["cell-cycle", "l5-reproductive-cycle"].includes(renderedGraphModel.graphTemplateId) ? (
          <CellCycleIntegratedPanel
            language={language}
            renderedGraphModel={renderedGraphModel}
            runtimeState={runtimeState}
            hitWindowWidth={sessionContext.hitWindowWidth}
            isPaused={isPaused}
            showHints={showHints}
            feedbackType={feedback?.type || null}
            onItemClick={handleItemClick}
            ui={ui}
          />
        ) : (
          <PlaceholderGraph
            language={language}
            renderedGraphModel={renderedGraphModel}
            feedbackType={feedback?.type || null}
            ui={ui}
          />
        )}

      </div>
    </BioParkLevelShell>
  );
}