import { conceptIds } from "./concepts";

const CELL_TYPES = ["plant", "animal"];
const N_VALUES = [2, 3, 4];

export const ambiguityPolicies = {
  HIDDEN: "hidden",
  ENABLED: "enabled",
  EXPLICITLY_TESTED: "explicitly_tested",
};

export const pedagogy = {
  worldPolicies: {
    1: {
      enabledConcepts: [
        "interphase",
        "prophase",
        "metaphase",
        "anaphase",
        "telophase",
        "cytokinesis",
      ],
      ambiguityPolicy: ambiguityPolicies.HIDDEN,
    },

    2: {
      enabledConcepts: [
        "interphase",
        "interkinesis",
        "prophase",
        "metaphase",
        "anaphase",
        "telophase",
        "cytokinesis",
        "prophase1",
        "metaphase1",
        "anaphase1",
        "telophase1",
        "cytokinesis1",
        "prophase2",
        "metaphase2",
        "anaphase2",
        "telophase2",
        "cytokinesis2",
      ],
      ambiguityPolicy: ambiguityPolicies.ENABLED,
    },

    3: {
      enabledConcepts: [...conceptIds],
      ambiguityPolicy: ambiguityPolicies.EXPLICITLY_TESTED,
    },

    4: {
      enabledConcepts: [...conceptIds],
      ambiguityPolicy: ambiguityPolicies.EXPLICITLY_TESTED,
    },
  },

  confusionPairsByWorld: {
    1: [],
    2: [
      ["prophase", "prophase2"],
      ["metaphase", "metaphase2"],
      ["anaphase", "anaphase2"],
      ["telophase", "telophase1"],
      ["telophase", "telophase2"],
      ["cytokinesis", "cytokinesis1"],
      ["cytokinesis", "cytokinesis2"],
    ],
    3: [
      ["prophase", "prophase2"],
      ["metaphase", "metaphase2"],
      ["anaphase", "anaphase2"],
      ["anaphase1", "anaphase2"],
      ["telophase", "telophase1"],
      ["telophase", "telophase2"],
      ["cytokinesis", "cytokinesis1"],
      ["cytokinesis", "cytokinesis2"],
    ],
    4: [
      ["prophase", "prophase2"],
      ["metaphase", "metaphase2"],
      ["anaphase", "anaphase2"],
      ["anaphase1", "anaphase2"],
      ["telophase", "telophase1"],
      ["telophase", "telophase2"],
      ["cytokinesis", "cytokinesis1"],
      ["cytokinesis", "cytokinesis2"],
    ],
  },
};

export const canonicalConceptByEvidenceId = {
  desc_interphase_replication: "interphase",
  desc_prophase_chromosomes_condense: "prophase",
  desc_prophase_nuclear_membrane_disappears: "prophase",
  desc_prophase1_homologous_pair: "prophase1",
  desc_prophase1_crossing_over: "prophase1",
  desc_metaphase_align_equator: "metaphase",
  desc_metaphase_centromeres_attach: "metaphase",
  desc_metaphase1_homologous_pairs_align: "metaphase1",
  desc_anaphase_sister_chromatids_separate: "anaphase",
  desc_anaphase1_homologous_separate: "anaphase1",
  desc_telophase_chromosomes_uncoil: "telophase",
  desc_telophase_nuclear_membrane_reforms: "telophase",
  desc_cytokinesis_animal_membrane_pinches: "cytokinesis",
  desc_cytokinesis_plant_cell_plate: "cytokinesis",
};

for (const cellType of CELL_TYPES) {
  canonicalConceptByEvidenceId[`${cellType}_i`] = "interphase";
  canonicalConceptByEvidenceId[`${cellType}_t`] = "telophase";
  canonicalConceptByEvidenceId[`${cellType}_c`] = "cytokinesis";

  for (const n of N_VALUES) {
    canonicalConceptByEvidenceId[`${cellType}_n${n}_p0`] = "prophase";
    canonicalConceptByEvidenceId[`${cellType}_n${n}_m0`] = "metaphase";
    canonicalConceptByEvidenceId[`${cellType}_n${n}_a0`] = "anaphase";

    canonicalConceptByEvidenceId[`${cellType}_n${n}_p1`] = "prophase1";
    canonicalConceptByEvidenceId[`${cellType}_n${n}_m1`] = "metaphase1";
    canonicalConceptByEvidenceId[`${cellType}_n${n}_a1`] = "anaphase1";

    canonicalConceptByEvidenceId[`${cellType}_n${n}_p2`] = "prophase2";
    canonicalConceptByEvidenceId[`${cellType}_n${n}_m2`] = "metaphase2";
    canonicalConceptByEvidenceId[`${cellType}_n${n}_a2`] = "anaphase2";
  }
}

for (const conceptId of conceptIds) {
  canonicalConceptByEvidenceId[`name_${conceptId}`] = conceptId;
}

export function getWorldPolicy(worldNumber) {
  return pedagogy.worldPolicies[worldNumber] || pedagogy.worldPolicies[4];
}
