import ChromosomeGlyph from "./ChromosomeGlyph";

export default function HomologousPairDiagram({
  pair,
  width = 420,
  height = 240,
  paired = true,
  showLabels = false,
  title = "",
  subtitle = "",
}) {
  if (!pair?.maternal || !pair?.paternal) {
    return null;
  }

  const centerX = width / 2;
  const centerY = height / 2 + 8;
  const chromosomeOffset = paired ? 34 : 72;
  const chromosomeHeight = 150;

  const leftX = centerX - chromosomeOffset;
  const rightX = centerX + chromosomeOffset;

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
        <ChromosomeGlyph
          chromosome={pair.maternal}
          x={leftX}
          y={centerY}
          height={chromosomeHeight}
          showLabels={showLabels}
        />

        <ChromosomeGlyph
          chromosome={pair.paternal}
          x={rightX}
          y={centerY}
          height={chromosomeHeight}
          showLabels={showLabels}
        />
      </svg>
    </div>
  );
}