export function getStateConceptIdFromState(state) {
  if (!state) return null;

  const stage = state.stage;
  const divisionType = state.divisionType;

  if (stage === "interphase") return "interphase";
  if (stage === "telophase") return "telophase";
  if (stage === "cytokinesis") return "cytokinesis";
  if (stage === "telophase I") return "telophase1";
  if (stage === "cytokinesis I") return "cytokinesis1";
  if (stage === "telophase II") return "telophase2";
  if (stage === "cytokinesis II") return "cytokinesis2";

  if (stage === "prophase") {
    return divisionType === "meiosisII" ? "prophase2" : "prophase";
  }

  if (stage === "metaphase") {
    return divisionType === "meiosisII" ? "metaphase2" : "metaphase";
  }

  if (stage === "anaphase") {
    return divisionType === "meiosisII" ? "anaphase2" : "anaphase";
  }

  if (stage === "prophase I") return "prophase1";
  if (stage === "metaphase I") return "metaphase1";
  if (stage === "anaphase I") return "anaphase1";

  if (stage === "prophase II") return "prophase2";
  if (stage === "metaphase II") return "metaphase2";
  if (stage === "anaphase II") return "anaphase2";

  return null;
}

export function getStageFamilyFromConcept(conceptId) {
  if (!conceptId) return "unknown";
  if (conceptId === "interphase") return "interphase";
  if (conceptId === "interkinesis") return "interkinesis";
  if (conceptId.startsWith("prophase")) return "prophase";
  if (conceptId.startsWith("metaphase")) return "metaphase";
  if (conceptId.startsWith("anaphase")) return "anaphase";
  if (conceptId.startsWith("telophase")) return "telophase";
  if (conceptId.startsWith("cytokinesis")) return "cytokinesis";
  return "unknown";
}

export function getStateEvidenceIdFromState(state) {
  return state?.imageId || null;
}

export function getInterpretationTriplet(conceptId) {
  const family = getStageFamilyFromConcept(conceptId);

  if (family === "prophase") {
    return {
      family,
      conceptIds: ["prophase", "prophase1", "prophase2"],
      labelsZh: ["有絲分裂前期", "減數第一次分裂前期", "減數第二次分裂前期"],
      labelsEn: ["Mitotic prophase", "Prophase I", "Prophase II"],
    };
  }

  if (family === "metaphase") {
    return {
      family,
      conceptIds: ["metaphase", "metaphase1", "metaphase2"],
      labelsZh: ["有絲分裂中期", "減數第一次分裂中期", "減數第二次分裂中期"],
      labelsEn: ["Mitotic metaphase", "Metaphase I", "Metaphase II"],
    };
  }

  if (family === "anaphase") {
    return {
      family,
      conceptIds: ["anaphase", "anaphase1", "anaphase2"],
      labelsZh: ["有絲分裂後期", "減數第一次分裂後期", "減數第二次分裂後期"],
      labelsEn: ["Mitotic anaphase", "Anaphase I", "Anaphase II"],
    };
  }

  return null;
}