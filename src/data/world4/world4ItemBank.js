export const WORLD4_ITEM_FAMILIES = {
  STAGE_NAME: "stage-name",
  PROCESS_TERM: "process-term",
  CELL_TYPE_TERM: "cell-type-term",
  GROUP_NAME: "group-name",
  IMAGE: "image",
  DESCRIPTION: "description",
};

export const world4ItemBank = [
  {
    id: "g1",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "G1",
    labelEn: "G1",
  },
  {
    id: "s",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "S",
    labelEn: "S",
  },
  {
    id: "g2",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "G2",
    labelEn: "G2",
  },

  {
    id: "prophase",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "前期",
    labelEn: "Prophase",
  },
  {
    id: "metaphase",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "中期",
    labelEn: "Metaphase",
  },
  {
    id: "anaphase",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "後期",
    labelEn: "Anaphase",
  },
  {
    id: "telophase",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "末期",
    labelEn: "Telophase",
  },
  {
    id: "cytokinesis",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "胞質分裂",
    labelEn: "Cytokinesis",
  },

  {
    id: "prophase1",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "前期 I",
    labelEn: "Prophase I",
  },
  {
    id: "metaphase1",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "中期 I",
    labelEn: "Metaphase I",
  },
  {
    id: "anaphase1",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "後期 I",
    labelEn: "Anaphase I",
  },
  {
    id: "telophase1",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "末期 I",
    labelEn: "Telophase I",
  },
  {
    id: "cytokinesis1",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "胞質分裂 I",
    labelEn: "Cytokinesis I",
  },

  {
    id: "interkinesis",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "中間期",
    labelEn: "Interkinesis",
  },
  {
    id: "prophase2",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "前期 II",
    labelEn: "Prophase II",
  },
  {
    id: "metaphase2",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "中期 II",
    labelEn: "Metaphase II",
  },
  {
    id: "anaphase2",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "後期 II",
    labelEn: "Anaphase II",
  },
  {
    id: "telophase2",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "末期 II",
    labelEn: "Telophase II",
  },
  {
    id: "cytokinesis2",
    family: WORLD4_ITEM_FAMILIES.STAGE_NAME,
    labelZh: "胞質分裂 II",
    labelEn: "Cytokinesis II",
  },

  {
    id: "interphase",
    family: WORLD4_ITEM_FAMILIES.GROUP_NAME,
    labelZh: "間期",
    labelEn: "Interphase",
  },
  {
    id: "mitosis",
    family: WORLD4_ITEM_FAMILIES.GROUP_NAME,
    labelZh: "有絲分裂",
    labelEn: "Mitosis",
  },
  {
    id: "meiosis1",
    family: WORLD4_ITEM_FAMILIES.GROUP_NAME,
    labelZh: "減數第一次分裂",
    labelEn: "Meiosis I",
  },
  {
    id: "meiosis2",
    family: WORLD4_ITEM_FAMILIES.GROUP_NAME,
    labelZh: "減數第二次分裂",
    labelEn: "Meiosis II",
  },

  {
    id: "dna-replication",
    family: WORLD4_ITEM_FAMILIES.PROCESS_TERM,
    labelZh: "DNA 複製",
    labelEn: "DNA Replication",
  },
  {
    id: "fertilization",
    family: WORLD4_ITEM_FAMILIES.PROCESS_TERM,
    labelZh: "受精",
    labelEn: "Fertilization",
  },

  {
    id: "zygote",
    family: WORLD4_ITEM_FAMILIES.CELL_TYPE_TERM,
    labelZh: "合子",
    labelEn: "Zygote",
  },
  {
    id: "egg",
    family: WORLD4_ITEM_FAMILIES.CELL_TYPE_TERM,
    labelZh: "卵",
    labelEn: "Egg",
  },
  {
    id: "sperm",
    family: WORLD4_ITEM_FAMILIES.CELL_TYPE_TERM,
    labelZh: "精子",
    labelEn: "Sperm",
  },

  // animal-only image items for World 4
  {
    id: "animal_p0_image",
    family: WORLD4_ITEM_FAMILIES.IMAGE,
    labelZh: "動物細胞前期圖像",
    labelEn: "Animal Prophase Image",
    stateStageId: "prophase",
    stateVariantHint: "animal-only",
  },
  {
    id: "animal_m0_image",
    family: WORLD4_ITEM_FAMILIES.IMAGE,
    labelZh: "動物細胞中期圖像",
    labelEn: "Animal Metaphase Image",
    stateStageId: "metaphase",
    stateVariantHint: "animal-only",
  },
  {
    id: "animal_a0_image",
    family: WORLD4_ITEM_FAMILIES.IMAGE,
    labelZh: "動物細胞後期圖像",
    labelEn: "Animal Anaphase Image",
    stateStageId: "anaphase",
    stateVariantHint: "animal-only",
  },
  {
    id: "animal_t_image",
    family: WORLD4_ITEM_FAMILIES.IMAGE,
    labelZh: "動物細胞末期圖像",
    labelEn: "Animal Telophase Image",
    stateStageId: "telophase",
    stateVariantHint: "animal-only",
  },
  {
    id: "animal_c_image",
    family: WORLD4_ITEM_FAMILIES.IMAGE,
    labelZh: "動物細胞胞質分裂圖像",
    labelEn: "Animal Cytokinesis Image",
    stateStageId: "cytokinesis",
    stateVariantHint: "animal-only",
  },

  // description items already in use
  {
    id: "desc_chromosome_condenses",
    family: WORLD4_ITEM_FAMILIES.DESCRIPTION,
    labelZh: "染色體凝縮",
    labelEn: "Chromosomes condense",
  },
  {
    id: "desc_align_at_equator",
    family: WORLD4_ITEM_FAMILIES.DESCRIPTION,
    labelZh: "染色體排列在赤道板上",
    labelEn: "Chromosomes align at the equator",
  },
  {
    id: "desc_sister_chromatids_separate",
    family: WORLD4_ITEM_FAMILIES.DESCRIPTION,
    labelZh: "姐妹染色單體分離",
    labelEn: "Sister chromatids separate",
  },
  {
    id: "desc_nuclei_reform",
    family: WORLD4_ITEM_FAMILIES.DESCRIPTION,
    labelZh: "細胞核重新形成",
    labelEn: "Nuclei re-form",
  },
  {
    id: "desc_cytoplasm_divides",
    family: WORLD4_ITEM_FAMILIES.DESCRIPTION,
    labelZh: "細胞質分裂",
    labelEn: "Cytoplasm divides",
  },

  // new broad cell-cycle descriptions
  {
    id: "desc_cell_grows",
    family: WORLD4_ITEM_FAMILIES.DESCRIPTION,
    labelZh: "細胞生長",
    labelEn: "Cell grows",
  },
  {
    id: "desc_organelles_replicate",
    family: WORLD4_ITEM_FAMILIES.DESCRIPTION,
    labelZh: "細胞器複製",
    labelEn: "Organelles replicate",
  },
  {
    id: "desc_dna_replicates",
    family: WORLD4_ITEM_FAMILIES.DESCRIPTION,
    labelZh: "DNA 複製",
    labelEn: "DNA replicates",
  },
  {
    id: "desc_cell_prepares_for_mitosis",
    family: WORLD4_ITEM_FAMILIES.DESCRIPTION,
    labelZh: "細胞準備進行分裂",
    labelEn: "Cell prepares for division",
  },
];

export function getWorld4Item(itemId) {
  return world4ItemBank.find((item) => item.id === itemId) || null;
}

export function getWorld4ItemsByFamily(family) {
  return world4ItemBank.filter((item) => item.family === family);
}

export function getWorld4ItemIds() {
  return world4ItemBank.map((item) => item.id);
}