import { DIVISION_TYPES } from "./stateIdParsers";

export const W3_MITOSIS_CYCLE_STAGE_KEYS = [
  "i_before_replication",
  "i_after_replication",
  "p0",
  "m0",
  "a0",
  "t0",
  "c0_after",
];

export const W3_MEIOSIS_CYCLE_STAGE_KEYS = [
  "i_before_replication",
  "i_after_replication",
  "p1",
  "m1",
  "a1",
  "t1",
  "c1",
  "p2",
  "m2",
  "a2",
  "t2",
  "c2",
];

export function getWorld3CycleStageKeys(divisionMode = "mitosis") {
  return divisionMode === "meiosis"
    ? W3_MEIOSIS_CYCLE_STAGE_KEYS
    : W3_MITOSIS_CYCLE_STAGE_KEYS;
}

function buildProfileFromQuantities({
  phaseFamily,
  division,
  baseN,
  chromosomeCountPerCell,
  chromatidCountPerCell,
  dnaMoleculeCountPerCell,
  cellCount = 1,
  ploidyPerCell = null,
}) {
  return {
    phaseFamily,
    division,
    baseN,
    quantities: {
      chromosomeCountPerCell,
      chromatidCountPerCell,
      dnaMoleculeCountPerCell,
      cellCount,
      ploidyPerCell,
    },
  };
}

function buildMitosisCycleStageProfile(stageKey, baseN) {
  if (baseN == null) return null;

  const twiceN = baseN * 2;
  const fourN = baseN * 4;

  if (stageKey === "i_before_replication") {
    return buildProfileFromQuantities({
      phaseFamily: "interphase",
      division: DIVISION_TYPES.MITOSIS,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: twiceN,
      cellCount: 1,
      ploidyPerCell: "2n",
    });
  }

  if (stageKey === "i_after_replication") {
    return buildProfileFromQuantities({
      phaseFamily: "interphase",
      division: DIVISION_TYPES.MITOSIS,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: fourN,
      cellCount: 1,
      ploidyPerCell: "2n",
    });
  }

  if (stageKey === "p0" || stageKey === "m0") {
    return buildProfileFromQuantities({
      phaseFamily: stageKey === "p0" ? "prophase" : "metaphase",
      division: DIVISION_TYPES.MITOSIS,
      baseN,
      chromosomeCountPerCell: twiceN,
      chromatidCountPerCell: fourN,
      dnaMoleculeCountPerCell: fourN,
      cellCount: 1,
      ploidyPerCell: "2n",
    });
  }

  if (stageKey === "a0") {
    return buildProfileFromQuantities({
      phaseFamily: "anaphase",
      division: DIVISION_TYPES.MITOSIS,
      baseN,
      chromosomeCountPerCell: fourN,
      chromatidCountPerCell: 0,
      dnaMoleculeCountPerCell: fourN,
      cellCount: 1,
      ploidyPerCell: "2n",
    });
  }

  if (stageKey === "t0") {
    return buildProfileFromQuantities({
      phaseFamily: "telophase",
      division: DIVISION_TYPES.MITOSIS,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: fourN,
      cellCount: 1,
      ploidyPerCell: "2n",
    });
  }

  if (stageKey === "c0_after") {
    return buildProfileFromQuantities({
      phaseFamily: "cytokinesis",
      division: DIVISION_TYPES.MITOSIS,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: twiceN,
      cellCount: 2,
      ploidyPerCell: "2n",
    });
  }

  return null;
}

function buildMeiosisCycleStageProfile(stageKey, baseN) {
  if (baseN == null) return null;

  const oneN = baseN;
  const twiceN = baseN * 2;
  const fourN = baseN * 4;

  if (stageKey === "i_before_replication") {
    return buildProfileFromQuantities({
      phaseFamily: "interphase",
      division: null,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: twiceN,
      cellCount: 1,
      ploidyPerCell: "2n",
    });
  }

  if (stageKey === "i_after_replication") {
    return buildProfileFromQuantities({
      phaseFamily: "interphase",
      division: null,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: fourN,
      cellCount: 1,
      ploidyPerCell: "2n",
    });
  }

  if (stageKey === "p1" || stageKey === "m1" || stageKey === "a1") {
    return buildProfileFromQuantities({
      phaseFamily:
        stageKey === "p1"
          ? "prophase"
          : stageKey === "m1"
            ? "metaphase"
            : "anaphase",
      division: DIVISION_TYPES.MEIOSIS1,
      baseN,
      chromosomeCountPerCell: twiceN,
      chromatidCountPerCell: fourN,
      dnaMoleculeCountPerCell: fourN,
      cellCount: 1,
      ploidyPerCell: "2n",
    });
  }

  if (stageKey === "t1") {
    return buildProfileFromQuantities({
      phaseFamily: "telophase",
      division: DIVISION_TYPES.MEIOSIS1,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: fourN,
      cellCount: 1,
      ploidyPerCell: "2n",
    });
  }

  if (stageKey === "c1") {
    return buildProfileFromQuantities({
      phaseFamily: "cytokinesis",
      division: DIVISION_TYPES.MEIOSIS1,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: twiceN,
      cellCount: 2,
      ploidyPerCell: "n",
    });
  }

  if (stageKey === "p2" || stageKey === "m2") {
    return buildProfileFromQuantities({
      phaseFamily: stageKey === "p2" ? "prophase" : "metaphase",
      division: DIVISION_TYPES.MEIOSIS2,
      baseN,
      chromosomeCountPerCell: oneN,
      chromatidCountPerCell: twiceN,
      dnaMoleculeCountPerCell: twiceN,
      cellCount: 1,
      ploidyPerCell: "n",
    });
  }

  if (stageKey === "a2") {
    return buildProfileFromQuantities({
      phaseFamily: "anaphase",
      division: DIVISION_TYPES.MEIOSIS2,
      baseN,
      chromosomeCountPerCell: twiceN,
      chromatidCountPerCell: 0,
      dnaMoleculeCountPerCell: twiceN,
      cellCount: 1,
      ploidyPerCell: "n",
    });
  }

  if (stageKey === "t2") {
    return buildProfileFromQuantities({
      phaseFamily: "telophase",
      division: DIVISION_TYPES.MEIOSIS2,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: twiceN,
      cellCount: 1,
      ploidyPerCell: "n",
    });
  }

  if (stageKey === "c2") {
    return buildProfileFromQuantities({
      phaseFamily: "cytokinesis",
      division: DIVISION_TYPES.MEIOSIS2,
      baseN,
      chromosomeCountPerCell: null,
      chromatidCountPerCell: null,
      dnaMoleculeCountPerCell: oneN,
      cellCount: 4,
      ploidyPerCell: "n",
    });
  }

  return null;
}

export function getWorld3CycleStageProfile({
  stageKey,
  baseN,
  divisionMode = "mitosis",
}) {
  if (!stageKey || baseN == null) return null;

  if (divisionMode === "meiosis") {
    return buildMeiosisCycleStageProfile(stageKey, baseN);
  }

  return buildMitosisCycleStageProfile(stageKey, baseN);
}

export function getWorld3CycleStageQuantityValue({
  stageKey,
  quantityKey,
  baseN,
  divisionMode = "mitosis",
}) {
  const profile = getWorld3CycleStageProfile({
    stageKey,
    baseN,
    divisionMode,
  });

  if (!profile?.quantities) return null;
  return profile.quantities[quantityKey] ?? null;
}