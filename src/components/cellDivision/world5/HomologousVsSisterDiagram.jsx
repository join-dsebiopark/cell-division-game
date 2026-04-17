import ChromosomeGlyph from "./ChromosomeGlyph";

function getChromosomeBox({
  centerX,
  centerY,
  chromosomeHeight,
  rotation = 0,
  paddingX = 16,
  paddingY = 18,
}) {
  const shortArmLength = Math.max(18, chromosomeHeight * 0.42);
  const longArmLength = Math.max(24, chromosomeHeight - shortArmLength);

  const topY = centerY - shortArmLength;
  const bottomY = centerY + longArmLength;

  const halfWidth = 26;
  const rad = (Math.abs(rotation) * Math.PI) / 180;
  const extraX = Math.sin(rad) * chromosomeHeight * 0.24;

  return {
    x: centerX - halfWidth - paddingX / 2 - extraX,
    y: topY - paddingY,
    width: halfWidth * 2 + paddingX + extraX * 2,
    height: bottomY - topY + paddingY * 2,
  };
}

function buildSelectedChromatidIndices(selectedChromatids, pairIndex, side) {
  return selectedChromatids
    .filter((item) => item.pairIndex === pairIndex && item.side === side)
    .map((item) => item.chromatidIndex);
}

function isChromosomeSelected(selectedChromosomes, pairIndex, side) {
  return selectedChromosomes.some(
    (item) => item.pairIndex === pairIndex && item.side === side
  );
}

export default function HomologousVsSisterDiagram({
  scene,
  width = 760,
  height = 320,
  title = "",
  subtitle = "",
  clickMode = "none", // none | chromatid | chromosome
  selectedChromatids = [],
  selectedChromosomes = [],
  onChromatidClick,
  onChromosomeClick,
}) {
  if (!scene?.pairs?.length || !scene?.placements?.length) {
    return null;
  }

  return (
    <div
      style={{
        width: "100%",
        display: "grid",
        justifyItems: "center",
        gap: "8px",
      }}
    >
      {title ? (
        <div
          style={{
            fontSize: "1rem",
            fontWeight: 700,
            textAlign: "center",
          }}
        >
          {title}
        </div>
      ) : null}

      {subtitle ? (
        <div
          style={{
            fontSize: "0.9rem",
            opacity: 0.8,
            textAlign: "center",
          }}
        >
          {subtitle}
        </div>
      ) : null}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        style={{
          maxWidth: `${width}px`,
          overflow: "visible",
        }}
      >
        {scene.pairs.map((pair, pairIndex) => {
          const placement = scene.placements[pairIndex];

          const maternalX = placement.maternal.xRatio * width;
          const maternalY = placement.maternal.yRatio * height;
          const paternalX = placement.paternal.xRatio * width;
          const paternalY = placement.paternal.yRatio * height;

          const maternalRotation = placement.maternal.rotation ?? 0;
          const paternalRotation = placement.paternal.rotation ?? 0;

          const maternalBox = getChromosomeBox({
            centerX: maternalX,
            centerY: maternalY,
            chromosomeHeight: pair.maternal.displayHeight,
            rotation: maternalRotation,
          });

          const paternalBox = getChromosomeBox({
            centerX: paternalX,
            centerY: paternalY,
            chromosomeHeight: pair.paternal.displayHeight,
            rotation: paternalRotation,
          });

          const pairBox = {
            x: Math.min(maternalBox.x, paternalBox.x) - 6,
            y: Math.min(maternalBox.y, paternalBox.y) - 6,
            width:
              Math.max(
                maternalBox.x + maternalBox.width,
                paternalBox.x + paternalBox.width
              ) - Math.min(maternalBox.x, paternalBox.x) + 12,
            height:
              Math.max(
                maternalBox.y + maternalBox.height,
                paternalBox.y + paternalBox.height
              ) - Math.min(maternalBox.y, paternalBox.y) + 12,
          };

          const maternalSelected = isChromosomeSelected(
            selectedChromosomes,
            pairIndex,
            "maternal"
          );
          const paternalSelected = isChromosomeSelected(
            selectedChromosomes,
            pairIndex,
            "paternal"
          );

          const homologSelected = maternalSelected && paternalSelected;

          return (
            <g key={`pair-${pair.pairId}`}>
              {homologSelected ? (
                <rect
                  x={pairBox.x}
                  y={pairBox.y}
                  width={pairBox.width}
                  height={pairBox.height}
                  rx="18"
                  fill="none"
                  stroke="#2bb673"
                  strokeWidth="4"
                  opacity="0.95"
                />
              ) : null}

              <ChromosomeGlyph
                chromosome={pair.maternal}
                x={maternalX}
                y={maternalY}
                height={pair.maternal.displayHeight}
                chromatidWidth={10}
                chromatidGap={7}
                chromatidSpacingMode="separated"
                chromatidInteractionPadding={8}
                rotation={maternalRotation}
                selectedChromatidIndices={buildSelectedChromatidIndices(
                  selectedChromatids,
                  pairIndex,
                  "maternal"
                )}
                interactiveChromatids={clickMode === "chromatid"}
                onChromatidClick={(chromatidIndex) =>
                  onChromatidClick?.({
                    pairIndex,
                    side: "maternal",
                    chromatidIndex,
                  })
                }
              />

              <ChromosomeGlyph
                chromosome={pair.paternal}
                x={paternalX}
                y={paternalY}
                height={pair.paternal.displayHeight}
                chromatidWidth={10}
                chromatidGap={7}
                chromatidSpacingMode="separated"
                chromatidInteractionPadding={8}
                rotation={paternalRotation}
                selectedChromatidIndices={buildSelectedChromatidIndices(
                  selectedChromatids,
                  pairIndex,
                  "paternal"
                )}
                interactiveChromatids={clickMode === "chromatid"}
                onChromatidClick={(chromatidIndex) =>
                  onChromatidClick?.({
                    pairIndex,
                    side: "paternal",
                    chromatidIndex,
                  })
                }
              />

              {maternalSelected ? (
                <rect
                  x={maternalBox.x}
                  y={maternalBox.y}
                  width={maternalBox.width}
                  height={maternalBox.height}
                  rx="14"
                  fill="none"
                  stroke="#2bb673"
                  strokeWidth="4"
                  opacity="0.95"
                />
              ) : null}

              {paternalSelected ? (
                <rect
                  x={paternalBox.x}
                  y={paternalBox.y}
                  width={paternalBox.width}
                  height={paternalBox.height}
                  rx="14"
                  fill="none"
                  stroke="#2bb673"
                  strokeWidth="4"
                  opacity="0.95"
                />
              ) : null}

              {clickMode === "chromosome" ? (
                <>
                  <rect
                    x={maternalBox.x}
                    y={maternalBox.y}
                    width={maternalBox.width}
                    height={maternalBox.height}
                    rx="14"
                    fill="transparent"
                    onClick={() =>
                      onChromosomeClick?.({
                        pairIndex,
                        side: "maternal",
                      })
                    }
                    style={{ cursor: "pointer" }}
                  />
                  <rect
                    x={paternalBox.x}
                    y={paternalBox.y}
                    width={paternalBox.width}
                    height={paternalBox.height}
                    rx="14"
                    fill="transparent"
                    onClick={() =>
                      onChromosomeClick?.({
                        pairIndex,
                        side: "paternal",
                      })
                    }
                    style={{ cursor: "pointer" }}
                  />
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
