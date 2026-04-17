function createChromosome({
  id,
  source,
  homologGroup,
  lengthKey,
  centromereKey = "mid",
  colorKey,
}) {
  return {
    id,
    source,
    homologGroup,
    lengthKey,
    centromereKey,
    colorKey,
  };
}

function getLengthKeys(nBase) {
  if (nBase === 1) return ["long"];
  if (nBase === 2) return ["long", "short"];
  if (nBase === 3) return ["long", "medium", "short"];
  return ["long", "mediumLong", "mediumShort", "short"];
}

function getEggColor(index) {
  return index % 2 === 0 ? "eggRed" : "eggBlue";
}

function getSpermColor(index) {
  return index % 2 === 0 ? "spermOrange" : "spermGreen";
}

export function generateGamete({ source, nBase }) {
  const lengthKeys = getLengthKeys(nBase);

  return {
    source,
    chromosomes: lengthKeys.map((lengthKey, index) =>
      createChromosome({
        id: `${source}_chr_${index + 1}`,
        source,
        homologGroup: index + 1,
        lengthKey,
        centromereKey: "mid",
        colorKey: source === "egg" ? getEggColor(index) : getSpermColor(index),
      })
    ),
  };
}

export function generateZygoteFromGametes({ eggGamete, spermGamete }) {
  return {
    chromosomes: [...eggGamete.chromosomes, ...spermGamete.chromosomes],
  };
}

export function generateHomologousPairs({ eggGamete, spermGamete }) {
  const pairCount = Math.min(
    eggGamete.chromosomes.length,
    spermGamete.chromosomes.length
  );

  const pairs = [];

  for (let i = 0; i < pairCount; i += 1) {
    pairs.push([eggGamete.chromosomes[i].id, spermGamete.chromosomes[i].id]);
  }

  return pairs;
}

export function buildWorld5FertilizationSession(nBase = 2) {
  const eggGamete = generateGamete({ source: "egg", nBase });
  const spermGamete = generateGamete({ source: "sperm", nBase });
  const zygote = generateZygoteFromGametes({ eggGamete, spermGamete });
  const homologousPairs = generateHomologousPairs({ eggGamete, spermGamete });

  return {
    nBase,
    eggGamete,
    spermGamete,
    zygote,
    homologousPairs,
  };
}

export function isHomologousPair(pairMap, selectedIds) {
  if (!Array.isArray(selectedIds) || selectedIds.length !== 2) return false;

  const sortedSelected = [...selectedIds].sort();

  return pairMap.some((pair) => {
    const sortedPair = [...pair].sort();
    return (
      sortedPair.length === 2 &&
      sortedPair[0] === sortedSelected[0] &&
      sortedPair[1] === sortedSelected[1]
    );
  });
}