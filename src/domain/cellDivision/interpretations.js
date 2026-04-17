import { conceptIds } from "./concepts";
import { evidence, getEvidence } from "./evidence";

const interpretations = {};

function setInterpretations(evidenceId, conceptList) {
  interpretations[evidenceId] = [...new Set(conceptList)];
}

for (const conceptId of conceptIds) {
  setInterpretations(`name_${conceptId}`, [conceptId]);
}

setInterpretations("desc_interphase_replication", ["interphase"]);

setInterpretations("desc_prophase_chromosomes_condense", ["prophase", "prophase1", "prophase2"]);
setInterpretations("desc_prophase_nuclear_membrane_disappears", ["prophase", "prophase1", "prophase2"]);
setInterpretations("desc_prophase1_homologous_pair", ["prophase1"]);
setInterpretations("desc_prophase1_crossing_over", ["prophase1"]);

setInterpretations("desc_metaphase_align_equator", ["metaphase", "metaphase2"]);
setInterpretations("desc_metaphase_centromeres_attach", ["metaphase", "metaphase2"]);
setInterpretations("desc_metaphase1_homologous_pairs_align", ["metaphase1"]);

setInterpretations("desc_anaphase_sister_chromatids_separate", ["anaphase", "anaphase2"]);
setInterpretations("desc_anaphase1_homologous_separate", ["anaphase1"]);

setInterpretations("desc_telophase_chromosomes_uncoil", ["telophase", "telophase1", "telophase2"]);
setInterpretations("desc_telophase_nuclear_membrane_reforms", ["telophase", "telophase1", "telophase2"]);

setInterpretations("desc_cytokinesis_animal_membrane_pinches", ["cytokinesis", "cytokinesis1", "cytokinesis2"]);
setInterpretations("desc_cytokinesis_plant_cell_plate", ["cytokinesis", "cytokinesis1", "cytokinesis2"]);

for (const evidenceId of Object.keys(evidence)) {
  if (interpretations[evidenceId]) continue;

  if (evidenceId.endsWith("_i")) {
    setInterpretations(evidenceId, ["interphase"]);
    continue;
  }

  if (evidenceId.endsWith("_t")) {
    setInterpretations(evidenceId, ["telophase", "telophase1", "telophase2"]);
    continue;
  }

  if (evidenceId.endsWith("_c")) {
    setInterpretations(evidenceId, ["cytokinesis", "cytokinesis1", "cytokinesis2"]);
    continue;
  }

  const match = evidenceId.match(/^(plant|animal)_n(2|3|4)_(p0|m0|a0|p1|m1|a1|p2|m2|a2)$/);
  if (!match) continue;

  const [, , nRaw, code] = match;
  const nValue = Number(nRaw);

  if (code === "p1") setInterpretations(evidenceId, ["prophase1"]);
  if (code === "m1") setInterpretations(evidenceId, ["metaphase1"]);
  if (code === "a1") setInterpretations(evidenceId, ["anaphase1"]);

  if (code === "p0") {
    setInterpretations(evidenceId, nValue === 2 ? ["prophase", "prophase2"] : ["prophase"]);
  }
  if (code === "m0") {
    setInterpretations(evidenceId, nValue === 2 ? ["metaphase", "metaphase2"] : ["metaphase"]);
  }
  if (code === "a0") {
    setInterpretations(evidenceId, nValue === 2 ? ["anaphase", "anaphase2"] : ["anaphase"]);
  }

  if (code === "p2") {
    setInterpretations(evidenceId, nValue === 4 ? ["prophase2", "prophase"] : ["prophase2"]);
  }
  if (code === "m2") {
    setInterpretations(evidenceId, nValue === 4 ? ["metaphase2", "metaphase"] : ["metaphase2"]);
  }
  if (code === "a2") {
    setInterpretations(evidenceId, nValue === 4 ? ["anaphase2", "anaphase"] : ["anaphase2"]);
  }
}

export { interpretations };

export function getInterpretationsForEvidence(evidenceId) {
  return interpretations[evidenceId] ? [...interpretations[evidenceId]] : [];
}
