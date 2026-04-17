import {
  getInterpretationTriplet,
  getStageFamilyFromConcept,
  getStateConceptIdFromState,
} from "./conceptMapping";

export function parsePmaImageInfoFromState(state) {
  const imageId = state?.imageId || "";
  const match = imageId.match(/_(n\d+)_(p0|m0|a0|p1|m1|a1|p2|m2|a2)$/);

  if (!match) return null;

  return {
    imageN: Number(match[1].slice(1)),
    phaseCode: match[2],
  };
}

export function getVisibleChromosomeCount(parsed) {
  if (!parsed) return null;

  const { imageN, phaseCode } = parsed;

  if (phaseCode.endsWith("0")) return imageN * 2;
  if (phaseCode.endsWith("1")) return imageN * 2;
  if (phaseCode.endsWith("2")) return imageN;

  return null;
}

export function canImageOnlySupportMitosisAndMeiosisII(parsed) {
  if (!parsed) return false;

  const { phaseCode } = parsed;
  const visibleCount = getVisibleChromosomeCount(parsed);

  if (!["p0", "m0", "a0", "p2", "m2", "a2"].includes(phaseCode)) {
    return false;
  }

  if (visibleCount == null || visibleCount % 2 !== 0) {
    return false;
  }

  if (phaseCode.endsWith("2") && parsed.imageN === 2) {
    return false;
  }

  return true;
}

export function getImageOnlyTruthPatternForState(state) {
  const canonicalConcept = getStateConceptIdFromState(state);
  const triplet = getInterpretationTriplet(canonicalConcept);
  if (!triplet) return null;

  const parsed = parsePmaImageInfoFromState(state);
  if (!parsed) return null;

  const family = getStageFamilyFromConcept(canonicalConcept);
  if (!["prophase", "metaphase", "anaphase"].includes(family)) return null;

  const supportsBoth = canImageOnlySupportMitosisAndMeiosisII(parsed);
  const isMitosisImage = parsed.phaseCode.endsWith("0");
  const isMeiosisIIImage = parsed.phaseCode.endsWith("2");

  const truthPattern = triplet.conceptIds.map((conceptId) => {
    if (conceptId.endsWith("1")) return false;

    if (conceptId.endsWith("2")) {
      if (supportsBoth) return true;
      return isMeiosisIIImage;
    }

    if (supportsBoth) return true;
    return isMitosisImage;
  });

  return {
    triplet,
    truthPattern,
  };
}

export function getContextualNOptionsForState(state) {
  const parsed = parsePmaImageInfoFromState(state);
  if (!parsed) return [];

  const { imageN, phaseCode } = parsed;

  if (phaseCode.endsWith("1")) {
    return [imageN];
  }

  if (phaseCode.endsWith("0")) {
    const options = [imageN];
    if (imageN % 2 === 0) {
      options.push(imageN * 2);
    }
    return options;
  }

  if (phaseCode.endsWith("2")) {
    const options = [imageN];
    if (imageN !== 2 && imageN % 2 === 0) {
      options.push(imageN / 2);
    }
    return options;
  }

  return [];
}

export function isConceptValidForStatedNFromState(state, targetConceptId, statedN) {
  const parsed = parsePmaImageInfoFromState(state);
  if (!parsed) return false;

  const { imageN, phaseCode } = parsed;
  const family = getStageFamilyFromConcept(targetConceptId);
  const visibleCount = getVisibleChromosomeCount(parsed);

  if (!["prophase", "metaphase", "anaphase"].includes(family)) {
    return false;
  }

  if (targetConceptId.endsWith("1")) {
    return phaseCode.endsWith("1") && statedN === imageN;
  }

  if (targetConceptId.endsWith("2")) {
    if (visibleCount == null) return false;

    if (phaseCode.endsWith("2")) {
      return statedN === imageN;
    }

    if (phaseCode.endsWith("0")) {
      return statedN === visibleCount;
    }

    return false;
  }

  if (phaseCode.endsWith("0")) {
    return statedN === imageN;
  }

  if (phaseCode.endsWith("2")) {
    if (imageN === 2) return false;
    if (visibleCount == null || visibleCount % 2 !== 0) return false;
    return statedN === visibleCount / 2;
  }

  return false;
}