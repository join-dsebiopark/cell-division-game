export const DIVISION_TYPES = {
  MITOSIS: "mitosis",
  MEIOSIS1: "meiosis1",
  MEIOSIS2: "meiosis2",
};

export const PHASE_FAMILIES = {
  INTERPHASE: "interphase",
  PROPHASE: "prophase",
  METAPHASE: "metaphase",
  ANAPHASE: "anaphase",
  TELOPHASE: "telophase",
  CYTOKINESIS: "cytokinesis",
  GAMETE: "gamete",
  ZYGOTE: "zygote",
  UNKNOWN: "unknown",
};

export function classifyPhaseCode(phaseCode) {
  if (!phaseCode) {
    return {
      phaseFamily: PHASE_FAMILIES.UNKNOWN,
      division: null,
      phaseCode: null,
    };
  }

  if (phaseCode === "i" || phaseCode === "interphase") {
    return {
      phaseFamily: PHASE_FAMILIES.INTERPHASE,
      division: null,
      phaseCode: "i",
    };
  }

  if (phaseCode === "p0") {
    return {
      phaseFamily: PHASE_FAMILIES.PROPHASE,
      division: DIVISION_TYPES.MITOSIS,
      phaseCode: "p0",
    };
  }

  if (phaseCode === "m0") {
    return {
      phaseFamily: PHASE_FAMILIES.METAPHASE,
      division: DIVISION_TYPES.MITOSIS,
      phaseCode: "m0",
    };
  }

  if (phaseCode === "a0") {
    return {
      phaseFamily: PHASE_FAMILIES.ANAPHASE,
      division: DIVISION_TYPES.MITOSIS,
      phaseCode: "a0",
    };
  }

  if (phaseCode === "t0") {
    return {
      phaseFamily: PHASE_FAMILIES.TELOPHASE,
      division: DIVISION_TYPES.MITOSIS,
      phaseCode: "t0",
    };
  }

  if (phaseCode === "c0") {
    return {
      phaseFamily: PHASE_FAMILIES.CYTOKINESIS,
      division: DIVISION_TYPES.MITOSIS,
      phaseCode: "c0",
    };
  }

  if (phaseCode === "p1") {
    return {
      phaseFamily: PHASE_FAMILIES.PROPHASE,
      division: DIVISION_TYPES.MEIOSIS1,
      phaseCode: "p1",
    };
  }

  if (phaseCode === "m1") {
    return {
      phaseFamily: PHASE_FAMILIES.METAPHASE,
      division: DIVISION_TYPES.MEIOSIS1,
      phaseCode: "m1",
    };
  }

  if (phaseCode === "a1") {
    return {
      phaseFamily: PHASE_FAMILIES.ANAPHASE,
      division: DIVISION_TYPES.MEIOSIS1,
      phaseCode: "a1",
    };
  }

  if (phaseCode === "t1") {
    return {
      phaseFamily: PHASE_FAMILIES.TELOPHASE,
      division: DIVISION_TYPES.MEIOSIS1,
      phaseCode: "t1",
    };
  }

  if (phaseCode === "c1") {
    return {
      phaseFamily: PHASE_FAMILIES.CYTOKINESIS,
      division: DIVISION_TYPES.MEIOSIS1,
      phaseCode: "c1",
    };
  }

  if (phaseCode === "p2") {
    return {
      phaseFamily: PHASE_FAMILIES.PROPHASE,
      division: DIVISION_TYPES.MEIOSIS2,
      phaseCode: "p2",
    };
  }

  if (phaseCode === "m2") {
    return {
      phaseFamily: PHASE_FAMILIES.METAPHASE,
      division: DIVISION_TYPES.MEIOSIS2,
      phaseCode: "m2",
    };
  }

  if (phaseCode === "a2") {
    return {
      phaseFamily: PHASE_FAMILIES.ANAPHASE,
      division: DIVISION_TYPES.MEIOSIS2,
      phaseCode: "a2",
    };
  }

  if (phaseCode === "t2") {
    return {
      phaseFamily: PHASE_FAMILIES.TELOPHASE,
      division: DIVISION_TYPES.MEIOSIS2,
      phaseCode: "t2",
    };
  }

  if (phaseCode === "c2") {
    return {
      phaseFamily: PHASE_FAMILIES.CYTOKINESIS,
      division: DIVISION_TYPES.MEIOSIS2,
      phaseCode: "c2",
    };
  }

  return {
    phaseFamily: PHASE_FAMILIES.UNKNOWN,
    division: null,
    phaseCode,
  };
}

export function parseCanonicalStateId(stateId) {
  if (typeof stateId !== "string") return null;

  // Backward-compatible shorthand:
  // plant_n3_p0
  // animal_n4_m2
  const shorthandMatch = stateId.match(/^(plant|animal)_n(\d+)_(.+)$/);
  if (shorthandMatch) {
    const [, cellType, nText, phaseCodeRaw] = shorthandMatch;
    const classified = classifyPhaseCode(phaseCodeRaw);

    return {
      stateId,
      sourceFormat: "shorthand",
      cellType,
      baseN: Number(nText),
      ...classified,
    };
  }

  // Runtime mitosis ids:
  // plant_mitosis_prophase_n3
  // animal_mitosis_metaphase_n4
  // plant_mitosis_anaphase_n2
  const mitosisMatch = stateId.match(
    /^(plant|animal)_mitosis_(prophase|metaphase|anaphase)_n(\d+)$/
  );
  if (mitosisMatch) {
    const [, cellType, stageWord, nText] = mitosisMatch;
    const phaseCode =
      stageWord === "prophase"
        ? "p0"
        : stageWord === "metaphase"
          ? "m0"
          : "a0";

    const classified = classifyPhaseCode(phaseCode);

    return {
      stateId,
      sourceFormat: "runtime",
      cellType,
      baseN: Number(nText),
      ...classified,
    };
  }

  // Runtime meiosis I ids
  const meiosis1Match = stateId.match(
    /^(plant|animal)_meiosis1_(prophase|metaphase|anaphase)_n(\d+)$/
  );
  if (meiosis1Match) {
    const [, cellType, stageWord, nText] = meiosis1Match;
    const phaseCode =
      stageWord === "prophase"
        ? "p1"
        : stageWord === "metaphase"
          ? "m1"
          : "a1";

    const classified = classifyPhaseCode(phaseCode);

    return {
      stateId,
      sourceFormat: "runtime",
      cellType,
      baseN: Number(nText),
      ...classified,
    };
  }

  // Runtime meiosis II ids
  const meiosis2Match = stateId.match(
    /^(plant|animal)_meiosis2_(prophase|metaphase|anaphase)_n(\d+)$/
  );
  if (meiosis2Match) {
    const [, cellType, stageWord, nText] = meiosis2Match;
    const phaseCode =
      stageWord === "prophase"
        ? "p2"
        : stageWord === "metaphase"
          ? "m2"
          : "a2";

    const classified = classifyPhaseCode(phaseCode);

    return {
      stateId,
      sourceFormat: "runtime",
      cellType,
      baseN: Number(nText),
      ...classified,
    };
  }

  // Shared runtime ids without explicit n
  if (stateId === "plant_interphase" || stateId === "animal_interphase") {
    const cellType = stateId.startsWith("plant_") ? "plant" : "animal";
    const classified = classifyPhaseCode("i");

    return {
      stateId,
      sourceFormat: "runtime",
      cellType,
      baseN: null,
      ...classified,
    };
  }

  if (
    stateId === "plant_mitosis_telophase" ||
    stateId === "animal_mitosis_telophase"
  ) {
    const cellType = stateId.startsWith("plant_") ? "plant" : "animal";
    const classified = classifyPhaseCode("t0");

    return {
      stateId,
      sourceFormat: "runtime",
      cellType,
      baseN: null,
      ...classified,
    };
  }

  if (
    stateId === "plant_mitosis_cytokinesis" ||
    stateId === "animal_mitosis_cytokinesis"
  ) {
    const cellType = stateId.startsWith("plant_") ? "plant" : "animal";
    const classified = classifyPhaseCode("c0");

    return {
      stateId,
      sourceFormat: "runtime",
      cellType,
      baseN: null,
      ...classified,
    };
  }

  // Special World 3 cycle states
  const gameteMatch = stateId.match(/^gamete_n(\d+)$/);
  if (gameteMatch) {
    return {
      stateId,
      sourceFormat: "special",
      cellType: null,
      baseN: Number(gameteMatch[1]),
      phaseFamily: PHASE_FAMILIES.GAMETE,
      division: null,
      phaseCode: "gamete",
    };
  }

  const zygoteMatch = stateId.match(/^zygote_n(\d+)$/);
  if (zygoteMatch) {
    return {
      stateId,
      sourceFormat: "special",
      cellType: null,
      baseN: Number(zygoteMatch[1]),
      phaseFamily: PHASE_FAMILIES.ZYGOTE,
      division: null,
      phaseCode: "zygote",
    };
  }

  return null;
}

export function toCanonicalEvidenceStateId(stateId) {
  const parsed = parseCanonicalStateId(stateId);
  if (!parsed) return stateId;

  if (
    parsed.phaseCode === "gamete" ||
    parsed.phaseCode === "zygote" ||
    parsed.phaseCode === "i"
  ) {
    return stateId;
  }

  if (!parsed.cellType || parsed.baseN == null || !parsed.phaseCode) {
    return stateId;
  }

  return `${parsed.cellType}_n${parsed.baseN}_${parsed.phaseCode}`;
}