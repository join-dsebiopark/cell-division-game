function normalizeOrigin(origin) {
  return origin === "maternal" ? "maternal" : "paternal";
}

export function getOriginColor(origin) {
  return normalizeOrigin(origin) === "maternal" ? "#e85d7f" : "#5b8def";
}

export function getOppositeOrigin(origin) {
  return normalizeOrigin(origin) === "maternal" ? "paternal" : "maternal";
}

export function getWorld5ChromatidSegments(chromatid) {
  const parentalOrigin = normalizeOrigin(chromatid?.parentalOrigin);
  const recombinant = Boolean(chromatid?.recombinant);

  if (!recombinant) {
    return [
      {
        origin: parentalOrigin,
        from: 0,
        to: 1,
      },
    ];
  }

  const oppositeOrigin = getOppositeOrigin(parentalOrigin);

  return [
    {
      origin: parentalOrigin,
      from: 0,
      to: 0.55,
    },
    {
      origin: oppositeOrigin,
      from: 0.55,
      to: 1,
    },
  ];
}