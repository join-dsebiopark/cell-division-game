import { getWorld4Item } from "../../data/world4/world4ItemBank";
import {
  WORLD4_FIXED_HIT_WINDOW_WIDTH,
  WORLD4_GRAPH_TEMPLATE_IDS,
} from "../../data/world4/world4GraphTemplates";

const CELL_CYCLE_MEMBERSHIP = new Set([
  "g1",
  "s",
  "g2",
  "interphase",
  "dna-replication",
  "mitosis",
  "prophase",
  "metaphase",
  "anaphase",
  "telophase",
  "cytokinesis",

  "animal_p0_image",
  "animal_m0_image",
  "animal_a0_image",
  "animal_t_image",
  "animal_c_image",

  "desc_chromosome_condenses",
  "desc_align_at_equator",
  "desc_sister_chromatids_separate",
  "desc_nuclei_reform",
  "desc_cytoplasm_divides",
  "desc_cell_grows",
  "desc_organelles_replicate",
  "desc_dna_replicates",
  "desc_cell_prepares_for_mitosis",
]);

const FULL_REPRODUCTIVE_CYCLE_MEMBERSHIP = new Set([
  "zygote",
  "egg",
  "sperm",
  "fertilization",

  "g1",
  "s",
  "g2",
  "interphase",
  "dna-replication",

  "mitosis",
  "prophase",
  "metaphase",
  "anaphase",
  "telophase",
  "cytokinesis",

  "meiosis1",
  "prophase1",
  "metaphase1",
  "anaphase1",
  "telophase1",
  "cytokinesis1",

  "interkinesis",

  "meiosis2",
  "prophase2",
  "metaphase2",
  "anaphase2",
  "telophase2",
  "cytokinesis2",

  "animal_p0_image",
  "animal_m0_image",
  "animal_a0_image",
  "animal_t_image",
  "animal_c_image",

  "desc_chromosome_condenses",
  "desc_align_at_equator",
  "desc_sister_chromatids_separate",
  "desc_nuclei_reform",
  "desc_cytoplasm_divides",
  "desc_cell_grows",
  "desc_organelles_replicate",
  "desc_dna_replicates",
  "desc_cell_prepares_for_mitosis",
]);

const L5_REPRODUCTIVE_CYCLE_MEMBERSHIP = new Set([
  "zygote",
  "egg",
  "sperm",
  "fertilization",

  "g1",
  "s",
  "g2",
  "interphase",
  "dna-replication",

  "meiosis1",
  "interkinesis",
  "meiosis2",
  "mitosis",
  "cytokinesis",

  "animal_p0_image",
  "animal_m0_image",
  "animal_a0_image",
  "animal_t_image",
  "animal_c_image",

  "desc_chromosome_condenses",
  "desc_align_at_equator",
  "desc_sister_chromatids_separate",
  "desc_nuclei_reform",
  "desc_cytoplasm_divides",
  "desc_cell_grows",
  "desc_organelles_replicate",
  "desc_dna_replicates",
  "desc_cell_prepares_for_mitosis",
]);

const SEMANTIC_WINDOWS = {
  [WORLD4_GRAPH_TEMPLATE_IDS.CELL_CYCLE]: {
    g1: ["g1"],
    s: ["s"],
    g2: ["g2"],

    "dna-replication": ["s"],
    interphase: ["g1", "s", "g2"],
    mitosis: ["m"],

    prophase: ["m"],
    metaphase: ["m"],
    anaphase: ["m"],
    telophase: ["m"],
    cytokinesis: ["c"],

    animal_p0_image: ["m"],
    animal_m0_image: ["m"],
    animal_a0_image: ["m"],
    animal_t_image: ["m"],
    animal_c_image: ["c"],

    desc_chromosome_condenses: ["m"],
    desc_align_at_equator: ["m"],
    desc_sister_chromatids_separate: ["m"],
    desc_nuclei_reform: ["m"],
    desc_cytoplasm_divides: ["c"],

    desc_cell_grows: ["g1"],
    desc_organelles_replicate: ["g1"],
    desc_dna_replicates: ["s"],
    desc_cell_prepares_for_mitosis: ["g2"],
  },

  [WORLD4_GRAPH_TEMPLATE_IDS.FULL_REPRODUCTIVE_CYCLE]: {
    zygote: ["zygote_g1", "zygote_s", "zygote_g2"],

    egg: ["gamete"],
    sperm: ["gamete"],
    fertilization: ["fertilization"],

    g1: ["zygote_g1", "premeiotic_g1"],
    s: ["zygote_s", "premeiotic_s"],
    g2: ["zygote_g2", "premeiotic_g2"],

    "dna-replication": ["zygote_s", "premeiotic_s"],
    interphase: [
      "zygote_g1",
      "zygote_s",
      "zygote_g2",
      "premeiotic_g1",
      "premeiotic_s",
      "premeiotic_g2",
    ],

    mitosis: ["mitosis_p", "mitosis_m", "mitosis_a", "mitosis_t"],
    prophase: ["mitosis_p"],
    metaphase: ["mitosis_m"],
    anaphase: ["mitosis_a"],
    telophase: ["mitosis_t"],
    cytokinesis: ["mitosis_c"],

    meiosis1: ["meiosis1_p", "meiosis1_m", "meiosis1_a", "meiosis1_t"],
    prophase1: ["meiosis1_p"],
    metaphase1: ["meiosis1_m"],
    anaphase1: ["meiosis1_a"],
    telophase1: ["meiosis1_t"],
    cytokinesis1: ["meiosis1_c"],

    interkinesis: ["interkinesis"],

    meiosis2: ["meiosis2_p", "meiosis2_m", "meiosis2_a", "meiosis2_t"],
    prophase2: ["meiosis2_p"],
    metaphase2: ["meiosis2_m"],
    anaphase2: ["meiosis2_a"],
    telophase2: ["meiosis2_t"],
    cytokinesis2: ["meiosis2_c"],

    animal_p0_image: ["mitosis_p"],
    animal_m0_image: ["mitosis_m"],
    animal_a0_image: ["mitosis_a"],
    animal_t_image: ["mitosis_t"],
    animal_c_image: ["mitosis_c"],

    desc_chromosome_condenses: ["mitosis_p", "meiosis1_p", "meiosis2_p"],
    desc_align_at_equator: ["mitosis_m", "meiosis1_m", "meiosis2_m"],
    desc_sister_chromatids_separate: ["mitosis_a", "meiosis2_a"],
    desc_nuclei_reform: ["mitosis_t", "meiosis1_t", "meiosis2_t"],
    desc_cytoplasm_divides: ["mitosis_c", "meiosis1_c", "meiosis2_c"],

    desc_cell_grows: ["zygote_g1", "premeiotic_g1"],
    desc_organelles_replicate: ["zygote_g1", "premeiotic_g1"],
    desc_dna_replicates: ["zygote_s", "premeiotic_s"],
    desc_cell_prepares_for_mitosis: ["zygote_g2", "premeiotic_g2"],
  },

  [WORLD4_GRAPH_TEMPLATE_IDS.L5_REPRODUCTIVE_CYCLE]: {
    zygote: ["zygote_g1", "zygote_s", "zygote_g2"],

    egg: ["cytokinesis2", "gamete"],
    sperm: ["cytokinesis2", "gamete"],

    fertilization: ["fertilization"],

    g1: ["premeiotic_g1", "zygote_g1"],
    s: ["premeiotic_s", "zygote_s"],
    g2: ["premeiotic_g2", "zygote_g2"],

    "dna-replication": ["premeiotic_s", "zygote_s"],
    interphase: [
      "premeiotic_g1",
      "premeiotic_s",
      "premeiotic_g2",
      "zygote_g1",
      "zygote_s",
      "zygote_g2",
    ],

    meiosis1: ["meiosis1"],
    interkinesis: ["interkinesis"],
    meiosis2: ["meiosis2"],
    mitosis: ["mitosis"],

    cytokinesis: ["cytokinesis1", "cytokinesis2", "cytokinesis"],

    // Broad description mapping for L8 prototype
    desc_chromosome_condenses: ["meiosis1", "meiosis2", "mitosis"],
    desc_align_at_equator: ["meiosis1", "meiosis2", "mitosis"],
    desc_sister_chromatids_separate: ["meiosis2", "mitosis"],
    desc_nuclei_reform: ["meiosis1", "meiosis2", "mitosis"],
    desc_cytoplasm_divides: ["cytokinesis1", "cytokinesis2", "cytokinesis"],

    desc_cell_grows: ["premeiotic_g1", "premeiotic_g2", "zygote_g1", "zygote_g2"],
    desc_organelles_replicate: ["premeiotic_g1", "premeiotic_g2", "zygote_g1", "zygote_g2"],
    desc_dna_replicates: ["premeiotic_s", "zygote_s"],
    desc_cell_prepares_for_mitosis: ["premeiotic_g2", "zygote_g2"],
  },
};

function getGraphTemplateId(input) {
  if (!input) return null;
  if (typeof input === "string") return input;

  if (typeof input === "object") {
    return input.graphTemplateId || input.graphId || null;
  }

  return null;
}

function getRenderedSegments(input) {
  if (Array.isArray(input?.segments)) return input.segments;
  return [];
}

function getMembershipSet(graphLike) {
  const graphTemplateId = getGraphTemplateId(graphLike);

  if (graphTemplateId === WORLD4_GRAPH_TEMPLATE_IDS.CELL_CYCLE) {
    return CELL_CYCLE_MEMBERSHIP;
  }

  if (graphTemplateId === WORLD4_GRAPH_TEMPLATE_IDS.FULL_REPRODUCTIVE_CYCLE) {
    return FULL_REPRODUCTIVE_CYCLE_MEMBERSHIP;
  }

  if (graphTemplateId === WORLD4_GRAPH_TEMPLATE_IDS.L5_REPRODUCTIVE_CYCLE) {
    return L5_REPRODUCTIVE_CYCLE_MEMBERSHIP;
  }

  return new Set();
}

function expandSemanticKeysToSegments(semanticKeys, renderedGraphModel) {
  const targetKeys = new Set(Array.isArray(semanticKeys) ? semanticKeys : []);
  const segments = getRenderedSegments(renderedGraphModel);

  return segments
    .filter((segment) => targetKeys.has(segment.semanticId))
    .map((segment) => segment.id);
}

function isZeroWidthSegment(segment) {
  return Math.abs((segment?.xEnd ?? 0) - (segment?.xStart ?? 0)) < 1e-6;
}

function isCellCycleCytokinesisSegment(segment, graphLike) {
  return (
    getGraphTemplateId(graphLike) === WORLD4_GRAPH_TEMPLATE_IDS.CELL_CYCLE &&
    segment?.semanticId === "c"
  );
}

export function getWorld4MembershipSet(graphLike) {
  return getMembershipSet(graphLike);
}

export function isWorld4ItemAllowedOnGraph(itemId, graphLike) {
  return getMembershipSet(graphLike).has(itemId);
}

export function getWorld4SemanticWindowKeys(itemId, graphLike) {
  const graphTemplateId = getGraphTemplateId(graphLike);

  if (!isWorld4ItemAllowedOnGraph(itemId, graphTemplateId)) {
    return [];
  }

  return SEMANTIC_WINDOWS[graphTemplateId]?.[itemId] || [];
}

export function getWorld4ValidWindowIds(itemId, graphLike) {
  const graphTemplateId = getGraphTemplateId(graphLike);

  if (!isWorld4ItemAllowedOnGraph(itemId, graphTemplateId)) {
    return [];
  }

  const semanticKeys = getWorld4SemanticWindowKeys(itemId, graphLike);

  if (graphLike && typeof graphLike === "object" && Array.isArray(graphLike.segments)) {
    return expandSemanticKeysToSegments(semanticKeys, graphLike);
  }

  return semanticKeys;
}

export function getWorld4ValidSegments(itemId, graphLike) {
  if (!graphLike || typeof graphLike !== "object" || !Array.isArray(graphLike.segments)) {
    return [];
  }

  const validIds = new Set(getWorld4ValidWindowIds(itemId, graphLike));
  return graphLike.segments.filter((segment) => validIds.has(segment.id));
}

export function getWorld4SegmentById(graphLike, segmentId) {
  if (!graphLike || typeof graphLike !== "object" || !Array.isArray(graphLike.segments)) {
    return null;
  }

  return graphLike.segments.find((segment) => segment.id === segmentId) || null;
}

function isPointInsideInterval(positionX, segment) {
  return positionX >= segment.xStart && positionX <= segment.xEnd;
}

function isPointNearEventLine(positionX, segment, hitWindowWidth, graphLike) {
  const halfWindow = hitWindowWidth / 2;

  if (isCellCycleCytokinesisSegment(segment, graphLike)) {
    return positionX >= segment.xStart - hitWindowWidth && positionX <= segment.xStart;
  }

  return positionX >= segment.xStart - halfWindow && positionX <= segment.xStart + halfWindow;
}

export function isWorld4PositionInsideSegment(
  positionX,
  segment,
  hitWindowWidth = WORLD4_FIXED_HIT_WINDOW_WIDTH,
  graphLike = null
) {
  if (!segment) return false;

  if (isZeroWidthSegment(segment)) {
    return isPointNearEventLine(positionX, segment, hitWindowWidth, graphLike);
  }

  return isPointInsideInterval(positionX, segment);
}

export function isWorld4CorrectHit(
  itemId,
  graphLike,
  positionX,
  hitWindowWidth = WORLD4_FIXED_HIT_WINDOW_WIDTH
) {
  const validSegments = getWorld4ValidSegments(itemId, graphLike);
  return validSegments.some((segment) =>
    isWorld4PositionInsideSegment(positionX, segment, hitWindowWidth, graphLike)
  );
}

export function getWorld4ItemRuleSummary(itemId, graphLike) {
  const item = getWorld4Item(itemId);
  const graphTemplateId = getGraphTemplateId(graphLike);

  if (!item || !graphTemplateId) {
    return null;
  }

  return {
    itemId,
    graphTemplateId,
    isAllowed: isWorld4ItemAllowedOnGraph(itemId, graphLike),
    semanticWindowKeys: getWorld4SemanticWindowKeys(itemId, graphLike),
    validWindowIds: getWorld4ValidWindowIds(itemId, graphLike),
    fixedHitWindowWidth: WORLD4_FIXED_HIT_WINDOW_WIDTH,
  };
}