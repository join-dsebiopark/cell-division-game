import { concepts } from "./concepts";

const CELL_TYPES = ["plant", "animal"];
const N_VALUES = [2, 3, 4];
const PMA_CODES = ["p0", "m0", "a0", "p1", "m1", "a1", "p2", "m2", "a2"];

const imageEvidence = {};
const descriptionEvidence = {};
const nameEvidence = {};

function redZh(text) {
  return `<span class="cb-keyword">${text}</span>`;
}

function redEn(text) {
  return `<span class="cb-keyword">${text}</span>`;
}

for (const cellType of CELL_TYPES) {
  imageEvidence[`${cellType}_i`] = {
    evidenceId: `${cellType}_i`,
    evidenceType: "image",
    imageKey: `${cellType}_i`,
    cellType,
    tags: ["shared-image", "interphase-image"],
  };

  imageEvidence[`${cellType}_t`] = {
    evidenceId: `${cellType}_t`,
    evidenceType: "image",
    imageKey: `${cellType}_t`,
    cellType,
    tags: ["shared-image", "telophase-family-image"],
  };

  imageEvidence[`${cellType}_c`] = {
    evidenceId: `${cellType}_c`,
    evidenceType: "image",
    imageKey: `${cellType}_c`,
    cellType,
    tags: ["shared-image", "cytokinesis-family-image"],
  };

  for (const n of N_VALUES) {
    for (const code of PMA_CODES) {
      const evidenceId = `${cellType}_n${n}_${code}`;
      imageEvidence[evidenceId] = {
        evidenceId,
        evidenceType: "image",
        imageKey: evidenceId,
        cellType,
        nValue: n,
        phaseCode: code,
        tags: ["pma-image"],
      };
    }
  }
}

descriptionEvidence.desc_interphase_replication = {
  evidenceId: "desc_interphase_replication",
  evidenceType: "description",
  textEn: `${redEn("Replicate")} genetic material`,
  textZh: `${redZh("複製")}遺傳物質`,
  tags: ["interphase"],
};

descriptionEvidence.desc_prophase_chromosomes_condense = {
  evidenceId: "desc_prophase_chromosomes_condense",
  evidenceType: "description",
  textEn: `${redEn("Chromosomes")} condense`,
  textZh: `${redZh("染色體")}凝縮`,
  tags: ["prophase-shared"],
};

descriptionEvidence.desc_prophase_nuclear_membrane_disappears = {
  evidenceId: "desc_prophase_nuclear_membrane_disappears",
  evidenceType: "description",
  textEn: "Nuclear membrane disappears",
  textZh: "核膜消失",
  tags: ["prophase-shared"],
};

descriptionEvidence.desc_prophase1_homologous_pair = {
  evidenceId: "desc_prophase1_homologous_pair",
  evidenceType: "description",
  textEn: `${redEn("Homologous chromosomes")} pair`,
  textZh: `${redZh("同源染色體")}配對`,
  tags: ["prophase1-specific"],
};

descriptionEvidence.desc_prophase1_crossing_over = {
  evidenceId: "desc_prophase1_crossing_over",
  evidenceType: "description",
  textEn: "Crossing over",
  textZh: "互換",
  tags: ["prophase1-specific"],
};

descriptionEvidence.desc_metaphase_align_equator = {
  evidenceId: "desc_metaphase_align_equator",
  evidenceType: "description",
  textEn: `${redEn("Chromosomes")} align at the equator`,
  textZh: `${redZh("染色體")}排列赤道板`,
  tags: ["metaphase-shared"],
};

descriptionEvidence.desc_metaphase_centromeres_attach = {
  evidenceId: "desc_metaphase_centromeres_attach",
  evidenceType: "description",
  textEn: "Centromeres attach to spindle fibres",
  textZh: "着絲點連接紡錘絲",
  tags: ["metaphase-shared"],
};

descriptionEvidence.desc_metaphase1_homologous_pairs_align = {
  evidenceId: "desc_metaphase1_homologous_pairs_align",
  evidenceType: "description",
  textEn: `${redEn("Homologous chromosomes")} align in pairs`,
  textZh: `${redZh("同源染色體")}對排列`,
  tags: ["metaphase1-specific"],
};

descriptionEvidence.desc_anaphase_sister_chromatids_separate = {
  evidenceId: "desc_anaphase_sister_chromatids_separate",
  evidenceType: "description",
  textEn: `${redEn("Sister chromatids")} separate`,
  textZh: `姊妹${redZh("染色單體")}分離`,
  tags: ["anaphase-shared"],
};

descriptionEvidence.desc_anaphase1_homologous_separate = {
  evidenceId: "desc_anaphase1_homologous_separate",
  evidenceType: "description",
  textEn: `${redEn("Homologous chromosomes")} separate`,
  textZh: `${redZh("同源染色體")}分離`,
  tags: ["anaphase1-specific"],
};

descriptionEvidence.desc_telophase_chromosomes_uncoil = {
  evidenceId: "desc_telophase_chromosomes_uncoil",
  evidenceType: "description",
  textEn: `${redEn("Chromosomes")} uncoil`,
  textZh: `${redZh("染色體")}鬆開`,
  tags: ["telophase-shared"],
};

descriptionEvidence.desc_telophase_nuclear_membrane_reforms = {
  evidenceId: "desc_telophase_nuclear_membrane_reforms",
  evidenceType: "description",
  textEn: "Nuclear membrane reforms",
  textZh: "核膜重新形成",
  tags: ["telophase-shared"],
};

descriptionEvidence.desc_cytokinesis_animal_membrane_pinches = {
  evidenceId: "desc_cytokinesis_animal_membrane_pinches",
  evidenceType: "description",
  textEn: "Cell membrane pinches inward",
  textZh: "細胞膜向內凹陷",
  tags: ["cytokinesis-animal"],
};

descriptionEvidence.desc_cytokinesis_plant_cell_plate = {
  evidenceId: "desc_cytokinesis_plant_cell_plate",
  evidenceType: "description",
  textEn: "Cell plate forms",
  textZh: "形成細胞板",
  tags: ["cytokinesis-plant"],
};

for (const conceptId of Object.keys(concepts)) {
  const concept = concepts[conceptId];
  nameEvidence[`name_${conceptId}`] = {
    evidenceId: `name_${conceptId}`,
    evidenceType: "name",
    conceptId,
    labelEn: concept.labelEn,
    labelZh: concept.labelZh,
    tags: ["name-card"],
  };
}

export { imageEvidence, descriptionEvidence, nameEvidence };

export const evidence = {
  ...imageEvidence,
  ...descriptionEvidence,
  ...nameEvidence,
};

export function getEvidence(evidenceId) {
  return evidence[evidenceId] || null;
}
