import {
  parseCanonicalStateId,
  PHASE_FAMILIES,
  DIVISION_TYPES,
} from "./stateIdParsers";

/**
 * World 3 evidence rules
 *
 * Core rules:
 * 1. Image evidence is evaluated by what is visibly supported, not by legacy shorthand state labels alone.
 * 2. Chromosome / chromatid / DNA are separate quantities and must not be conflated.
 * 3. Interphase, telophase and cytokinesis usually do not support precise image-only chromosome/chromatid counting.
 * 4. DNA amount often requires cycle context, not image-only evidence.
 * 5. In anaphase, separated sister chromatids are counted as chromosomes, so chromatidCountPerCell = 0.
 * 6. All quantities in this file are defined per cell, not per nucleus and not as totals across all visible cells.
 * 7. In v2, parsing should rely on canonical state-id parsing, not ad hoc filename regexes.
 * 8. In v2, "gamete" refers to a mature gamete with unreplicated chromosomes.
 * 9. In v2, "zygote" refers to the immediate post-fertilization state before DNA replication.
 * 10. In v2, shared runtime states like interphase / telophase / cytokinesis may require explicit baseN override from question context.
 */

export const quantityTypes = {
  CHROMOSOME_PER_CELL: "chromosomeCountPerCell",
  CHROMATID_PER_CELL: "chromatidCountPerCell",
  DNA_MOLECULE_PER_CELL: "dnaMoleculeCountPerCell",
  DNA_AMOUNT_C_PER_CELL: "dnaAmountCPerCell",
  CELL_COUNT: "cellCount",
  PLOIDY_PER_CELL: "ploidyPerCell",
};

export const evidenceStrength = {
  DIRECT: "direct",
  INFERRED: "inferred",
  UNSUPPORTED: "unsupported",
};

export const visibilityStates = {
  VISIBLE: "visible",
  NOT_VISIBLE: "not_visible",
  PARTLY_VISIBLE: "partly_visible",
};

export function getWorld3EvidenceProfile(state, options = {}) {
  if (!state) return null;

  const parsed = parseCanonicalStateId(state.id || "");
  if (!parsed) return null;

  const baseN =
    options.baseNOverride != null ? options.baseNOverride : parsed.baseN;

  if (parsed.phaseFamily === PHASE_FAMILIES.GAMETE) {
    return {
      stateId: state.id,
      ...buildGameteProfile(baseN),
    };
  }

  if (parsed.phaseFamily === PHASE_FAMILIES.ZYGOTE) {
    return {
      stateId: state.id,
      ...buildZygoteProfile(baseN),
    };
  }

  const profile = buildDivisionProfile({
    ...parsed,
    baseN,
  });

  if (!profile) return null;

  return {
    stateId: state.id,
    ...profile,
  };
}

export function canAskQuantityFromProfile(profile, quantityKey, requireDirect = false) {
  if (!profile?.support) return false;
  const support = profile.support[quantityKey];

  if (requireDirect) {
    return support === evidenceStrength.DIRECT;
  }

  return support === evidenceStrength.DIRECT || support === evidenceStrength.INFERRED;
}

export function getQuantityFromProfile(profile, quantityKey) {
  if (!profile?.quantities) return null;
  return profile.quantities[quantityKey] ?? null;
}

export function isWeakImageEvidenceState(profile) {
  if (!profile?.phaseFamily) return false;
  return ["interphase", "telophase", "cytokinesis", "zygote", "gamete"].includes(
    profile.phaseFamily
  );
}

export function supportsDirectImageCounting(profile, quantityKey) {
  if (!profile?.support) return false;
  return profile.support[quantityKey] === evidenceStrength.DIRECT;
}

function buildDivisionProfile(parsed) {
  const { phaseFamily, division, baseN } = parsed;

  if (phaseFamily === PHASE_FAMILIES.INTERPHASE) {
    return buildInterphaseProfile(baseN);
  }

  if (
    phaseFamily === PHASE_FAMILIES.PROPHASE ||
    phaseFamily === PHASE_FAMILIES.METAPHASE ||
    phaseFamily === PHASE_FAMILIES.ANAPHASE
  ) {
    if (division === DIVISION_TYPES.MITOSIS) {
      return buildMitosisProfile(baseN, phaseFamily);
    }

    if (division === DIVISION_TYPES.MEIOSIS1) {
      return buildMeiosisIProfile(baseN, phaseFamily);
    }

    if (division === DIVISION_TYPES.MEIOSIS2) {
      return buildMeiosisIIProfile(baseN, phaseFamily);
    }
  }

  if (phaseFamily === PHASE_FAMILIES.TELOPHASE) {
    return buildTelophaseProfile(baseN, division);
  }

  if (phaseFamily === PHASE_FAMILIES.CYTOKINESIS) {
    return buildCytokinesisProfile(baseN, division);
  }

  return null;
}

function buildInterphaseProfile(baseN) {
  return {
    phaseFamily: "interphase",
    division: null,
    baseN,

    visible: {
      condensedChromosomes: false,
      homologousPairing: false,
      sisterChromatidsJoined: false,
      sisterChromatidsSeparating: false,
      homologuesSeparating: false,
      cellCountVisible: 1,
      chromosomeVisibility: visibilityStates.NOT_VISIBLE,
      chromatidVisibility: visibilityStates.NOT_VISIBLE,
    },

    support: {
      chromosomeCountPerCell: evidenceStrength.UNSUPPORTED,
      chromatidCountPerCell: evidenceStrength.UNSUPPORTED,
      dnaMoleculeCountPerCell: evidenceStrength.UNSUPPORTED,
      dnaAmountCPerCell: evidenceStrength.UNSUPPORTED,
      ploidyPerCell: evidenceStrength.INFERRED,
      cellCount: evidenceStrength.DIRECT,
    },

    quantities: {
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: null,
      dnaAmountCPerCell: null,
      cellCount: 1,
      ploidyPerCell: baseN == null ? null : "2n",
    },

    notes: {
      dnaNeedsCycleContext: true,
      quantityShouldNotBeAskedFromImageOnly: [
        "chromosomeCountPerCell",
        "chromatidCountPerCell",
        "dnaMoleculeCountPerCell",
        "dnaAmountCPerCell",
      ],
    },
  };
}

function buildMitosisProfile(baseN, phaseFamily) {
  if (baseN == null) return null;

  const isAnaphase = phaseFamily === PHASE_FAMILIES.ANAPHASE;
  const isBeforeSeparation =
    phaseFamily === PHASE_FAMILIES.PROPHASE ||
    phaseFamily === PHASE_FAMILIES.METAPHASE;

  return {
    phaseFamily,
    division: DIVISION_TYPES.MITOSIS,
    baseN,

    visible: {
      condensedChromosomes: true,
      homologousPairing: false,
      sisterChromatidsJoined: isBeforeSeparation,
      sisterChromatidsSeparating: isAnaphase,
      homologuesSeparating: false,
      cellCountVisible: 1,
      chromosomeVisibility: visibilityStates.VISIBLE,
      chromatidVisibility: isBeforeSeparation
        ? visibilityStates.VISIBLE
        : visibilityStates.NOT_VISIBLE,
    },

    support: {
      chromosomeCountPerCell: evidenceStrength.DIRECT,
      chromatidCountPerCell: isBeforeSeparation
        ? evidenceStrength.DIRECT
        : evidenceStrength.INFERRED,
      dnaMoleculeCountPerCell: evidenceStrength.INFERRED,
      dnaAmountCPerCell: evidenceStrength.INFERRED,
      ploidyPerCell: evidenceStrength.INFERRED,
      cellCount: evidenceStrength.DIRECT,
    },

    quantities: {
      chromosomeCountPerCell: isAnaphase ? baseN * 4 : baseN * 2,
      chromatidCountPerCell: isAnaphase ? 0 : baseN * 4,
      dnaMoleculeCountPerCell: baseN * 4,
      dnaAmountCPerCell: 4,
      cellCount: 1,
      ploidyPerCell: "2n",
    },

    notes: {
      dnaNeedsCycleContext: false,
      quantityShouldNotBeAskedFromImageOnly: [],
    },
  };
}

function buildMeiosisIProfile(baseN, phaseFamily) {
  if (baseN == null) return null;

  const isAnaphase = phaseFamily === PHASE_FAMILIES.ANAPHASE;
  const homologousPairingVisible =
    phaseFamily === PHASE_FAMILIES.PROPHASE ||
    phaseFamily === PHASE_FAMILIES.METAPHASE;

  return {
    phaseFamily,
    division: DIVISION_TYPES.MEIOSIS1,
    baseN,

    visible: {
      condensedChromosomes: true,
      homologousPairing: homologousPairingVisible,
      sisterChromatidsJoined: true,
      sisterChromatidsSeparating: false,
      homologuesSeparating: isAnaphase,
      cellCountVisible: 1,
      chromosomeVisibility: visibilityStates.VISIBLE,
      chromatidVisibility: visibilityStates.VISIBLE,
    },

    support: {
      chromosomeCountPerCell: evidenceStrength.DIRECT,
      chromatidCountPerCell: evidenceStrength.DIRECT,
      dnaMoleculeCountPerCell: evidenceStrength.INFERRED,
      dnaAmountCPerCell: evidenceStrength.INFERRED,
      ploidyPerCell: evidenceStrength.INFERRED,
      cellCount: evidenceStrength.DIRECT,
    },

    quantities: {
      chromosomeCountPerCell: baseN * 2,
      chromatidCountPerCell: baseN * 4,
      dnaMoleculeCountPerCell: baseN * 4,
      dnaAmountCPerCell: 4,
      cellCount: 1,
      ploidyPerCell: "2n",
    },

    notes: {
      dnaNeedsCycleContext: false,
      quantityShouldNotBeAskedFromImageOnly: [],
    },
  };
}

function buildMeiosisIIProfile(baseN, phaseFamily) {
  if (baseN == null) return null;

  const isAnaphase = phaseFamily === PHASE_FAMILIES.ANAPHASE;
  const isBeforeSeparation =
    phaseFamily === PHASE_FAMILIES.PROPHASE ||
    phaseFamily === PHASE_FAMILIES.METAPHASE;

  return {
    phaseFamily,
    division: DIVISION_TYPES.MEIOSIS2,
    baseN,

    visible: {
      condensedChromosomes: true,
      homologousPairing: false,
      sisterChromatidsJoined: isBeforeSeparation,
      sisterChromatidsSeparating: isAnaphase,
      homologuesSeparating: false,
      cellCountVisible: 1,
      chromosomeVisibility: visibilityStates.VISIBLE,
      chromatidVisibility: isBeforeSeparation
        ? visibilityStates.VISIBLE
        : visibilityStates.NOT_VISIBLE,
    },

    support: {
      chromosomeCountPerCell: evidenceStrength.DIRECT,
      chromatidCountPerCell: isBeforeSeparation
        ? evidenceStrength.DIRECT
        : evidenceStrength.INFERRED,
      dnaMoleculeCountPerCell: evidenceStrength.INFERRED,
      dnaAmountCPerCell: evidenceStrength.INFERRED,
      ploidyPerCell: evidenceStrength.INFERRED,
      cellCount: evidenceStrength.DIRECT,
    },

    quantities: {
      chromosomeCountPerCell: isAnaphase ? baseN * 2 : baseN,
      chromatidCountPerCell: isAnaphase ? 0 : baseN * 2,
      dnaMoleculeCountPerCell: baseN * 2,
      dnaAmountCPerCell: 2,
      cellCount: 1,
      ploidyPerCell: "n",
    },

    notes: {
      dnaNeedsCycleContext: false,
      quantityShouldNotBeAskedFromImageOnly: [],
    },
  };
}

function buildTelophaseProfile(baseN, division) {
  if (baseN == null) return null;

  return {
    phaseFamily: "telophase",
    division,
    baseN,

    visible: {
      condensedChromosomes: false,
      homologousPairing: false,
      sisterChromatidsJoined: false,
      sisterChromatidsSeparating: false,
      homologuesSeparating: false,
      cellCountVisible: 1,
      chromosomeVisibility: visibilityStates.NOT_VISIBLE,
      chromatidVisibility: visibilityStates.NOT_VISIBLE,
    },

    support: {
      chromosomeCountPerCell: evidenceStrength.UNSUPPORTED,
      chromatidCountPerCell: evidenceStrength.UNSUPPORTED,
      dnaMoleculeCountPerCell: evidenceStrength.INFERRED,
      dnaAmountCPerCell: evidenceStrength.INFERRED,
      ploidyPerCell: evidenceStrength.INFERRED,
      cellCount: evidenceStrength.DIRECT,
    },

    quantities: {
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell:
        division === DIVISION_TYPES.MITOSIS
          ? baseN * 4
          : division === DIVISION_TYPES.MEIOSIS1
            ? baseN * 4
            : division === DIVISION_TYPES.MEIOSIS2
              ? baseN * 2
              : null,
      dnaAmountCPerCell:
        division === DIVISION_TYPES.MITOSIS
          ? 4
          : division === DIVISION_TYPES.MEIOSIS1
            ? 4
            : division === DIVISION_TYPES.MEIOSIS2
              ? 2
              : null,
      cellCount: 1,
      ploidyPerCell:
        division === DIVISION_TYPES.MITOSIS
          ? "2n"
          : division === DIVISION_TYPES.MEIOSIS1
            ? "2n"
            : division === DIVISION_TYPES.MEIOSIS2
              ? "n"
              : null,
    },

    notes: {
      dnaNeedsCycleContext: true,
      quantityShouldNotBeAskedFromImageOnly: [
        "chromosomeCountPerCell",
        "chromatidCountPerCell",
      ],
    },
  };
}

function buildCytokinesisProfile(baseN, division) {
  if (baseN == null) return null;

  return {
    phaseFamily: "cytokinesis",
    division,
    baseN,

    visible: {
      condensedChromosomes: false,
      homologousPairing: false,
      sisterChromatidsJoined: false,
      sisterChromatidsSeparating: false,
      homologuesSeparating: false,
      cellCountVisible:
        division === DIVISION_TYPES.MITOSIS
          ? 2
          : division === DIVISION_TYPES.MEIOSIS1
            ? 2
            : division === DIVISION_TYPES.MEIOSIS2
              ? 4
              : null,
      chromosomeVisibility: visibilityStates.NOT_VISIBLE,
      chromatidVisibility: visibilityStates.NOT_VISIBLE,
    },

    support: {
      chromosomeCountPerCell: evidenceStrength.UNSUPPORTED,
      chromatidCountPerCell: evidenceStrength.UNSUPPORTED,
      dnaMoleculeCountPerCell: evidenceStrength.INFERRED,
      dnaAmountCPerCell: evidenceStrength.INFERRED,
      ploidyPerCell: evidenceStrength.INFERRED,
      cellCount: evidenceStrength.DIRECT,
    },

    quantities: {
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell:
        division === DIVISION_TYPES.MITOSIS
          ? baseN * 2
          : division === DIVISION_TYPES.MEIOSIS1
            ? baseN * 2
            : division === DIVISION_TYPES.MEIOSIS2
              ? baseN
              : null,
      dnaAmountCPerCell:
        division === DIVISION_TYPES.MITOSIS
          ? 2
          : division === DIVISION_TYPES.MEIOSIS1
            ? 2
            : division === DIVISION_TYPES.MEIOSIS2
              ? 1
              : null,
      cellCount:
        division === DIVISION_TYPES.MITOSIS
          ? 2
          : division === DIVISION_TYPES.MEIOSIS1
            ? 2
            : division === DIVISION_TYPES.MEIOSIS2
              ? 4
              : null,
      ploidyPerCell:
        division === DIVISION_TYPES.MITOSIS
          ? "2n"
          : division === DIVISION_TYPES.MEIOSIS1
            ? "n"
            : division === DIVISION_TYPES.MEIOSIS2
              ? "n"
              : null,
    },

    notes: {
      dnaNeedsCycleContext: true,
      quantityShouldNotBeAskedFromImageOnly: [
        "chromosomeCountPerCell",
        "chromatidCountPerCell",
      ],
    },
  };
}

function buildGameteProfile(baseN) {
  if (baseN == null) return null;

  return {
    phaseFamily: "gamete",
    division: null,
    cyclePhase: "mature_gamete",
    reproductiveRole: "mature_gamete",
    baseN,

    visible: {
      condensedChromosomes: false,
      homologousPairing: false,
      sisterChromatidsJoined: false,
      sisterChromatidsSeparating: false,
      homologuesSeparating: false,
      cellCountVisible: 1,
      chromosomeVisibility: visibilityStates.NOT_VISIBLE,
      chromatidVisibility: visibilityStates.NOT_VISIBLE,
    },

    support: {
      chromosomeCountPerCell: evidenceStrength.INFERRED,
      chromatidCountPerCell: evidenceStrength.INFERRED,
      dnaMoleculeCountPerCell: evidenceStrength.INFERRED,
      dnaAmountCPerCell: evidenceStrength.INFERRED,
      ploidyPerCell: evidenceStrength.DIRECT,
      cellCount: evidenceStrength.DIRECT,
    },

    quantities: {
      chromosomeCountPerCell: baseN,
      chromatidCountPerCell: baseN,
      dnaMoleculeCountPerCell: baseN,
      dnaAmountCPerCell: 1,
      cellCount: 1,
      ploidyPerCell: "n",
    },

    notes: {
      dnaNeedsCycleContext: false,
      quantityShouldNotBeAskedFromImageOnly: [],
    },
  };
}

function buildZygoteProfile(baseN) {
  if (baseN == null) return null;

  return {
    phaseFamily: "zygote",
    division: null,
    cyclePhase: "immediate_post_fertilization",
    reproductiveRole: "newly_formed_zygote",
    baseN,

    visible: {
      condensedChromosomes: false,
      homologousPairing: false,
      sisterChromatidsJoined: false,
      sisterChromatidsSeparating: false,
      homologuesSeparating: false,
      cellCountVisible: 1,
      chromosomeVisibility: visibilityStates.NOT_VISIBLE,
      chromatidVisibility: visibilityStates.NOT_VISIBLE,
    },

    support: {
      chromosomeCountPerCell: evidenceStrength.INFERRED,
      chromatidCountPerCell: evidenceStrength.INFERRED,
      dnaMoleculeCountPerCell: evidenceStrength.INFERRED,
      dnaAmountCPerCell: evidenceStrength.INFERRED,
      ploidyPerCell: evidenceStrength.DIRECT,
      cellCount: evidenceStrength.DIRECT,
    },

    quantities: {
      chromosomeCountPerCell: baseN * 2,
      chromatidCountPerCell: baseN * 2,
      dnaMoleculeCountPerCell: baseN * 2,
      dnaAmountCPerCell: 2,
      cellCount: 1,
      ploidyPerCell: "2n",
    },

    notes: {
      dnaNeedsCycleContext: false,
      quantityShouldNotBeAskedFromImageOnly: [],
    },
  };
}