/**
 * World 4 runtime coordinate contract
 *
 * laneX:
 * - laneX always means canonical graph x in [0,1].
 * - laneX is the same coordinate system used by:
 *   1) renderedGraphModel.segments
 *   2) hit detection
 *   3) timeline marker display
 *
 * Important:
 * - Do not reinterpret laneX as belt progress.
 * - Do not renormalize laneX by graph extent for marker placement.
 * - Animation only changes laneX directly by delta x.
 */

import { WORLD4_FIXED_HIT_WINDOW_WIDTH } from "../data/world4/world4GraphTemplates";
import {
  getWorld4ValidSegments,
  isWorld4CorrectHit,
  isWorld4ItemAllowedOnGraph,
} from "../domain/cellDivision/world4TimelineRules";

const DEFAULT_BELT_START_X = -0.08;
const DEFAULT_BELT_END_X = 1.18;
const WORLD4_POSITIVE_FEEDBACK_MS = 900;
const WORLD4_NEGATIVE_FEEDBACK_MS = 1000;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function spreadLanePositions(count, startX, endX) {
  if (count <= 0) return [];
  if (count === 1) return [(startX + endX) / 2];

  const step = (endX - startX) / (count - 1);
  return Array.from({ length: count }, (_, index) => startX + step * index);
}

// Keep for graph inspection / initial spread only.
// Do not use this to renormalize marker display positions.
export function getWorld4GraphExtent(renderedGraphModel) {
  const segments = renderedGraphModel?.segments || [];

  if (segments.length === 0) {
    return {
      minX: 0,
      maxX: 1,
      width: 1,
    };
  }

  const starts = segments.map((segment) => segment.xStart);
  const ends = segments.map((segment) => segment.xEnd);

  const minX = Math.min(...starts);
  const maxX = Math.max(...ends);

  return {
    minX,
    maxX,
    width: maxX - minX,
  };
}

function getInitialSpreadRange(renderedGraphModel, beltStartX, beltEndX) {
  const extent = getWorld4GraphExtent(renderedGraphModel);

  if (extent.width <= 0) {
    return {
      startX: 0.05,
      endX: 0.95,
    };
  }

  const leftLeadIn = Math.min(0.04, Math.max(0.01, extent.width * 0.04));

  return {
    startX: Math.max(beltStartX, extent.minX - leftLeadIn),
    endX: Math.min(beltEndX, extent.maxX),
  };
}

export function createWorld4RuntimeItem(beltItem, laneX = DEFAULT_BELT_START_X) {
  return {
    ...beltItem,
    laneX,
    isActive: true,
    enteredAtMs: null,
    exitedAtMs: null,
    lastClickAtMs: null,
    lastFeedback: null,
    feedbackEffect: null,
  };
}

export function createWorld4InitialRuntimeState({
  renderedGraphModel,
  queue = [],
  score = 0,
  elapsedMs = 0,
  beltSpeed = 1,
  hitWindowWidth = WORLD4_FIXED_HIT_WINDOW_WIDTH,
  sessionSeconds = 60,
  initialVisibleCount = 12,
  visibleTargetCount = 12,
  beltStartX = DEFAULT_BELT_START_X,
  beltEndX = DEFAULT_BELT_END_X,
}) {
  const visibleItems = queue.slice(0, initialVisibleCount);
  const initialRange = getInitialSpreadRange(renderedGraphModel, beltStartX, beltEndX);
  const positions = spreadLanePositions(
    visibleItems.length,
    initialRange.startX,
    initialRange.endX
  );

  const activeItems = visibleItems.map((item, index) =>
    createWorld4RuntimeItem(item, positions[index])
  );

  return {
    renderedGraphModel,
    graphId: renderedGraphModel?.graphId || null,
    graphTemplateId: renderedGraphModel?.graphTemplateId || null,
    beltSpeed,
    hitWindowWidth,
    sessionSeconds,
    elapsedMs,
    score,
    correctHits: 0,
    wrongHits: 0,
    activeItems,
    removedItemIds: [],
    latestFeedback: null,
    isFinished: false,
    visibleTargetCount,
    beltStartX,
    beltEndX,
  };
}


function isWorld4EffectActive(effect, atMs) {
  if (!effect) return false;
  return atMs < effect.endAtMs;
}

function resolveWorld4RuntimeItemEffect(item, atMs) {
  const effect = item?.feedbackEffect || null;
  if (!effect) return item;
  if (isWorld4EffectActive(effect, atMs)) return item;

  if (effect.type === "positive") {
    return null;
  }

  return {
    ...item,
    feedbackEffect: null,
    lastFeedback: null,
  };
}

export function getWorld4SpeedUnitsPerSecond(beltSpeed = 1) {
  return 0.22 * beltSpeed;
}

export function advanceWorld4RuntimeState(state, deltaMs) {
  if (!state || state.isFinished) return state;

  const beltEndX = state.beltEndX ?? DEFAULT_BELT_END_X;
  const dx = getWorld4SpeedUnitsPerSecond(state.beltSpeed) * (deltaMs / 1000);
  const nextElapsedMs = state.elapsedMs + deltaMs;

  const nextActiveItems = (state.activeItems || [])
    .map((item) => {
      const nextX = item.laneX + dx;
      const hasExited = nextX > beltEndX;
      if (hasExited) {
        return null;
      }

      return resolveWorld4RuntimeItemEffect(
        {
          ...item,
          laneX: nextX,
          exitedAtMs: item.exitedAtMs,
          isActive: true,
        },
        nextElapsedMs
      );
    })
    .filter(Boolean);

  const nextIsFinished = nextElapsedMs >= state.sessionSeconds * 1000;

  return {
    ...state,
    elapsedMs: nextElapsedMs,
    activeItems: nextActiveItems,
    isFinished: nextIsFinished,
  };
}

export function getWorld4RemainingSeconds(state) {
  if (!state) return 0;
  return Math.max(0, state.sessionSeconds - state.elapsedMs / 1000);
}

export function getWorld4CurrentPosition(item) {
  return item?.laneX ?? null;
}

export function getWorld4ItemValidSegments(item, renderedGraphModel) {
  if (!item) return [];
  return getWorld4ValidSegments(item.itemId, renderedGraphModel);
}

export function isWorld4ItemCurrentlyHittable(
  item,
  renderedGraphModel,
  hitWindowWidth = WORLD4_FIXED_HIT_WINDOW_WIDTH
) {
  if (!item) return false;
  return isWorld4CorrectHit(item.itemId, renderedGraphModel, item.laneX, hitWindowWidth);
}

export function classifyWorld4Hit(
  item,
  renderedGraphModel,
  hitWindowWidth = WORLD4_FIXED_HIT_WINDOW_WIDTH
) {
  if (!item) {
    return {
      outcome: "invalid-item",
      isCorrect: false,
      shouldRemoveItem: false,
      shouldScore: false,
    };
  }

  const graphKey =
    renderedGraphModel?.graphTemplateId || renderedGraphModel?.graphId || null;

  if (!isWorld4ItemAllowedOnGraph(item.itemId, graphKey)) {
    return {
      outcome: "wrong-graph",
      isCorrect: false,
      shouldRemoveItem: false,
      shouldScore: false,
    };
  }

  const isCorrect = isWorld4CorrectHit(
    item.itemId,
    renderedGraphModel,
    item.laneX,
    hitWindowWidth
  );

  if (isCorrect) {
    return {
      outcome: "correct",
      isCorrect: true,
      shouldRemoveItem: true,
      shouldScore: true,
    };
  }

  return {
    outcome: "wrong-time",
    isCorrect: false,
    shouldRemoveItem: false,
    shouldScore: false,
  };
}

export function applyWorld4HitToState(state, beltItemId, clickMs = null) {
  if (!state || state.isFinished) return state;

  const activeItems = [...(state.activeItems || [])];
  const targetIndex = activeItems.findIndex((item) => item.beltItemId === beltItemId);

  if (targetIndex < 0) {
    return {
      ...state,
      latestFeedback: {
        type: "invalid",
        beltItemId,
        outcome: "missing-item",
        atMs: clickMs ?? state.elapsedMs,
      },
    };
  }

  const targetItem = activeItems[targetIndex];
  const currentMs = clickMs ?? state.elapsedMs;

  if (isWorld4EffectActive(targetItem.feedbackEffect, currentMs)) {
    return state;
  }

  const result = classifyWorld4Hit(
    targetItem,
    state.renderedGraphModel,
    state.hitWindowWidth
  );

  if (result.isCorrect) {
    activeItems[targetIndex] = {
      ...targetItem,
      lastClickAtMs: currentMs,
      lastFeedback: "positive",
      feedbackEffect: {
        type: "positive",
        startAtMs: currentMs,
        endAtMs: currentMs + WORLD4_POSITIVE_FEEDBACK_MS,
      },
    };

    return {
      ...state,
      score: state.score + 1,
      correctHits: state.correctHits + 1,
      activeItems,
      removedItemIds: [...(state.removedItemIds || []), targetItem.beltItemId],
      latestFeedback: {
        type: "positive",
        beltItemId: targetItem.beltItemId,
        itemId: targetItem.itemId,
        outcome: "correct",
        atMs: currentMs,
      },
    };
  }

  activeItems[targetIndex] = {
    ...targetItem,
    wrongHitCount: (targetItem.wrongHitCount || 0) + 1,
    lastClickAtMs: currentMs,
    lastFeedback: "negative",
    feedbackEffect: {
      type: "negative",
      startAtMs: currentMs,
      endAtMs: currentMs + WORLD4_NEGATIVE_FEEDBACK_MS,
    },
  };

  return {
    ...state,
    wrongHits: state.wrongHits + 1,
    activeItems,
    latestFeedback: {
      type: "negative",
      beltItemId: targetItem.beltItemId,
      itemId: targetItem.itemId,
      outcome: result.outcome,
      atMs: currentMs,
    },
  };
}

export function getWorld4ScoringSummary(state) {
  if (!state) {
    return {
      score: 0,
      correctHits: 0,
      wrongHits: 0,
      accuracy: 0,
    };
  }

  const totalClicks = (state.correctHits || 0) + (state.wrongHits || 0);
  const accuracy = totalClicks > 0 ? state.correctHits / totalClicks : 0;

  return {
    score: state.score || 0,
    correctHits: state.correctHits || 0,
    wrongHits: state.wrongHits || 0,
    accuracy,
  };
}

export function shouldWorld4SpawnNextItem(state, queue = [], visibleTargetCount = null) {
  if (!state || state.isFinished) return false;
  if (!Array.isArray(queue)) return false;

  const target = visibleTargetCount ?? state.visibleTargetCount ?? 12;
  const activeItems = state.activeItems || [];
  const beltStartX = state.beltStartX ?? DEFAULT_BELT_START_X;

  if (activeItems.length < target) return true;
  if (activeItems.length === 0) return true;

  const leftmostX = Math.min(...activeItems.map((item) => item.laneX));
  return leftmostX > beltStartX + 0.01;
}

export function spawnNextWorld4Item(state, nextBeltItem, spacing = 0.09) {
  if (!state || !nextBeltItem) return state;

  const activeItems = [...(state.activeItems || [])];
  const beltStartX = state.beltStartX ?? DEFAULT_BELT_START_X;
  const leftmostX =
    activeItems.length > 0 ? Math.min(...activeItems.map((item) => item.laneX)) : beltStartX;

  const runtimeItem = createWorld4RuntimeItem(
    nextBeltItem,
    Math.min(beltStartX, leftmostX - spacing)
  );

  return {
    ...state,
    activeItems: [...activeItems, runtimeItem],
  };
}

export function getWorld4LaneFeedbackPosition(item, renderedGraphModel) {
  if (!item) return null;

  const validSegments = getWorld4ItemValidSegments(item, renderedGraphModel);
  if (validSegments.length === 0) return null;

  const centers = validSegments.map((segment) => (segment.xStart + segment.xEnd) / 2);
  const averageCenter = centers.reduce((sum, value) => sum + value, 0) / centers.length;

  return {
    x: averageCenter,
    segmentCount: validSegments.length,
  };
}

export function getWorld4ItemDebugSnapshot(
  item,
  renderedGraphModel,
  hitWindowWidth = WORLD4_FIXED_HIT_WINDOW_WIDTH
) {
  if (!item) return null;

  const graphKey =
    renderedGraphModel?.graphTemplateId || renderedGraphModel?.graphId || null;

  return {
    beltItemId: item.beltItemId,
    itemId: item.itemId,
    laneX: item.laneX,
    graphId: renderedGraphModel?.graphId || null,
    graphTemplateId: graphKey,
    isGraphMember: isWorld4ItemAllowedOnGraph(item.itemId, graphKey),
    isCurrentlyHittable: isWorld4ItemCurrentlyHittable(
      item,
      renderedGraphModel,
      hitWindowWidth
    ),
    validSegments: getWorld4ItemValidSegments(item, renderedGraphModel).map((segment) => ({
      id: segment.id,
      semanticId: segment.semanticId,
      xStart: segment.xStart,
      xEnd: segment.xEnd,
      category: segment.category,
    })),
  };
}

export function getWorld4BeltVisibility(item) {
  if (!item) return 0;
  return clamp(item.laneX, 0, 1);
}