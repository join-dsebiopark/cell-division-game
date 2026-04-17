import { buildWorld4RenderedGraphModel } from "./world4GraphBuilder";
import { getWorld4Item, getWorld4ItemsByFamily } from "../data/world4/world4ItemBank";
import {
  isWorld4ItemAllowedOnGraph,
  getWorld4ValidWindowIds,
} from "../domain/cellDivision/world4TimelineRules";

const DEFAULT_N_CHOICES = [2, 3, 4];
const DEFAULT_POSITIVE_WEIGHT = 0.8;
const DEFAULT_NEGATIVE_WEIGHT = 0.2;

function randomPick(items) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return items[Math.floor(Math.random() * items.length)];
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clampProbability(value, fallback) {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function normalizeAllowedFamilies(level) {
  return Array.isArray(level?.allowedFamilies) ? level.allowedFamilies : [];
}

function normalizeItemIds(list) {
  return Array.isArray(list) ? list.filter(Boolean) : [];
}

export function pickWorld4SessionNBase(level) {
  const configured =
    Array.isArray(level?.nChoices) && level.nChoices.length > 0
      ? level.nChoices
      : DEFAULT_N_CHOICES;
  return randomPick(configured);
}

export function buildWorld4SessionContext(level) {
  const renderedGraphModel = buildWorld4RenderedGraphModel(level);

  return {
    graphId: renderedGraphModel.graphId,
    graphTemplateId: renderedGraphModel.graphTemplateId,
    graphTitleZh: renderedGraphModel.titleZh,
    graphTitleEn: renderedGraphModel.titleEn,
    cycleCount: renderedGraphModel.cycleCount ?? level?.cycleCount ?? 1,
    cellType: "animal",
    nBase: pickWorld4SessionNBase(level),
    singleNPerSession: true,
    showNBase: level?.showNBase !== false,
    hitWindowWidth:
      level?.hitWindowWidth ??
      renderedGraphModel?.assumptions?.fixedHitWindowWidth ??
      0.08,
    sessionSeconds: level?.sessionSeconds ?? 60,
    beltSpeed: level?.beltSpeed ?? 0.16,
    initialVisibleCount: level?.initialVisibleCount ?? 10,
    visibleTargetCount: level?.visibleTargetCount ?? 10,
  };
}

export function resolveWorld4ImageStateId(itemId, nBase) {
  const numericN = Number(nBase);

  switch (itemId) {
    case "animal_p0_image":
      return `animal_n${numericN}_p0`;
    case "animal_m0_image":
      return `animal_n${numericN}_m0`;
    case "animal_a0_image":
      return `animal_n${numericN}_a0`;
    case "animal_t_image":
      return "animal_t";
    case "animal_c_image":
      return "animal_c";
    default:
      return null;
  }
}

export function buildWorld4RenderableItem(baseItem, context, renderedGraphModel) {
  if (!baseItem) return null;

  const renderable = {
    ...baseItem,
    graphId: context.graphId,
    graphTemplateId: context.graphTemplateId,
    cellType: "animal",
    nBase: context.nBase,
    validWindowIds: getWorld4ValidWindowIds(baseItem.id, renderedGraphModel),
  };

  if (baseItem.family === "image") {
    return {
      ...renderable,
      stateId: resolveWorld4ImageStateId(baseItem.id, context.nBase),
    };
  }

  return renderable;
}

export function getWorld4PositiveSpawnPool(level, context, renderedGraphModel) {
  const allowedFamilies = new Set(normalizeAllowedFamilies(level));
  const configuredItemIds = normalizeItemIds(level?.spawnItemIds);

  return configuredItemIds
    .map((itemId) => getWorld4Item(itemId))
    .filter(Boolean)
    .filter((item) => allowedFamilies.size === 0 || allowedFamilies.has(item.family))
    .filter((item) =>
      isWorld4ItemAllowedOnGraph(item.id, renderedGraphModel?.graphTemplateId || context.graphId)
    )
    .map((item) => buildWorld4RenderableItem(item, context, renderedGraphModel))
    .filter(Boolean);
}

export function getWorld4NegativeSpawnPool(level, context, renderedGraphModel) {
  const allowedFamilies = new Set(normalizeAllowedFamilies(level));
  const configuredItemIds = normalizeItemIds(level?.distractorItemIds);

  return configuredItemIds
    .map((itemId) => getWorld4Item(itemId))
    .filter(Boolean)
    .filter((item) => allowedFamilies.size === 0 || allowedFamilies.has(item.family))
    .filter(
      (item) =>
        !isWorld4ItemAllowedOnGraph(item.id, renderedGraphModel?.graphTemplateId || context.graphId)
    )
    .map((item) => buildWorld4RenderableItem(item, context, renderedGraphModel))
    .filter(Boolean);
}

export function getWorld4FamilyPool(level, context, renderedGraphModel, family) {
  return getWorld4ItemsByFamily(family)
    .filter((item) =>
      isWorld4ItemAllowedOnGraph(item.id, renderedGraphModel?.graphTemplateId || context.graphId)
    )
    .map((item) => buildWorld4RenderableItem(item, context, renderedGraphModel))
    .filter(Boolean);
}

export function buildWorld4SpawnPool(level, context, renderedGraphModel) {
  const positivePool = getWorld4PositiveSpawnPool(level, context, renderedGraphModel);
  const negativePool = getWorld4NegativeSpawnPool(level, context, renderedGraphModel);

  return {
    positivePool,
    negativePool,
    positiveWeight: clampProbability(level?.positiveWeight, DEFAULT_POSITIVE_WEIGHT),
    negativeWeight: clampProbability(level?.negativeWeight, DEFAULT_NEGATIVE_WEIGHT),
  };
}

export function pickWorld4SpawnItem(level, context, spawnPool) {
  const positivePool = spawnPool?.positivePool || [];
  const negativePool = spawnPool?.negativePool || [];

  if (positivePool.length === 0 && negativePool.length === 0) {
    return null;
  }

  if (positivePool.length === 0) {
    return randomPick(negativePool);
  }

  if (negativePool.length === 0) {
    return randomPick(positivePool);
  }

  const positiveWeight = clampProbability(
    spawnPool?.positiveWeight,
    DEFAULT_POSITIVE_WEIGHT
  );
  const roll = Math.random();

  if (roll < positiveWeight) {
    return randomPick(positivePool);
  }

  return randomPick(negativePool);
}

export function createWorld4BeltItem(baseItem, index, context) {
  if (!baseItem) return null;

  return {
    beltItemId: `${context.graphId}-${context.nBase}-${Date.now()}-${index}-${Math.random()
      .toString(36)
      .slice(2, 8)}`,
    itemId: baseItem.id,
    family: baseItem.family,
    labelZh: baseItem.labelZh,
    labelEn: baseItem.labelEn,
    graphId: context.graphId,
    graphTemplateId: context.graphTemplateId,
    cellType: "animal",
    nBase: context.nBase,
    validWindowIds: baseItem.validWindowIds || [],
    stateId: baseItem.stateId || null,
    isGraphMember: isWorld4ItemAllowedOnGraph(baseItem.id, context.graphTemplateId),
    wasHitCorrectly: false,
    wrongHitCount: 0,
    spawnedAtMs: null,
  };
}

export function buildWorld4InitialQueue(
  level,
  context,
  renderedGraphModel,
  desiredCount = 12
) {
  const spawnPool = buildWorld4SpawnPool(level, context, renderedGraphModel);
  const queue = [];

  for (let i = 0; i < desiredCount; i += 1) {
    const item = pickWorld4SpawnItem(level, context, spawnPool);
    if (!item) continue;
    queue.push(createWorld4BeltItem(item, i, context));
  }

  return queue;
}

export function refillWorld4Queue(
  level,
  context,
  renderedGraphModel,
  currentQueue = [],
  targetCount = 12
) {
  const queue = [...currentQueue];
  const spawnPool = buildWorld4SpawnPool(level, context, renderedGraphModel);

  while (queue.length < targetCount) {
    const item = pickWorld4SpawnItem(level, context, spawnPool);
    if (!item) break;
    queue.push(createWorld4BeltItem(item, queue.length, context));
  }

  return queue;
}

export function buildWorld4SessionPayload(level) {
  const renderedGraphModel = buildWorld4RenderedGraphModel(level);
  const context = buildWorld4SessionContext(level);
  const spawnPool = buildWorld4SpawnPool(level, context, renderedGraphModel);

  return {
    mode: "timeline-belt",
    graphId: renderedGraphModel.graphId,
    graphTemplateId: renderedGraphModel.graphTemplateId,
    graphType: renderedGraphModel.graphId,
    sessionContext: context,
    renderedGraphModel,
    spawnPool,
    initialQueue: buildWorld4InitialQueue(
      level,
      context,
      renderedGraphModel,
      Math.max(context.initialVisibleCount ?? 10, 12)
    ),
  };
}

export function buildWorld4PreviewSample(level, size = 8) {
  const renderedGraphModel = buildWorld4RenderedGraphModel(level);
  const context = buildWorld4SessionContext(level);
  const spawnPool = buildWorld4SpawnPool(level, context, renderedGraphModel);

  return shuffleArray(
    Array.from({ length: size }, (_, index) => {
      const item = pickWorld4SpawnItem(level, context, spawnPool);
      return item ? createWorld4BeltItem(item, index, context) : null;
    }).filter(Boolean)
  );
}