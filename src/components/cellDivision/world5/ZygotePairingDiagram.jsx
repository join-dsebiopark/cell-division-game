const COLOR_MAP = {
  eggRed: "#d84b6a",
  eggBlue: "#4f7ee8",
  spermOrange: "#f2994a",
  spermGreen: "#27ae60",
  neutral: "#7a7f8a",
};

function getColor(colorKey) {
  return COLOR_MAP[colorKey] ?? COLOR_MAP.neutral;
}

function getChromosomeHeight(lengthKey) {
  switch (lengthKey) {
    case "long":
      return 150;
    case "mediumLong":
      return 132;
    case "medium":
      return 120;
    case "mediumShort":
      return 108;
    case "short":
      return 96;
    default:
      return 120;
  }
}

function getLayout(chromosomes, width, height) {
  const count = chromosomes.length;

  if (count <= 2) {
    const gap = 56;
    const centerX = width / 2;
    const baseY = height / 2 + 8;

    return chromosomes.map((chromosome, index) => ({
      chromosome,
      x: centerX + (index === 0 ? -gap / 2 : gap / 2),
      y: baseY,
    }));
  }

  if (count <= 4) {
    const gap = 70;
    const startX = width / 2 - (gap * (count - 1)) / 2;
    const baseY = height / 2 + 8;

    return chromosomes.map((chromosome, index) => ({
      chromosome,
      x: startX + gap * index,
      y: baseY,
    }));
  }

  const cols = Math.ceil(count / 2);
  const rows = 2;
  const cellWidth = width / cols;
  const cellHeight = height / rows;

  return chromosomes.map((chromosome, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;

    return {
      chromosome,
      x: cellWidth * col + cellWidth / 2,
      y: cellHeight * row + cellHeight / 2 + 10,
    };
  });
}

function getPairKey(ids) {
  return [...ids].sort().join("|");
}

function ChromosomeShape({
  chromosome,
  x,
  y,
  isSelected,
  isCompleted,
  onClick,
}) {
  const height = getChromosomeHeight(chromosome.lengthKey);
  const shortArm = Math.max(22, height * 0.38);
  const longArm = height - shortArm;
  const width = 18;
  const topY = y - shortArm;
  const bottomY = y + longArm;
  const color = getColor(chromosome.colorKey);

  return (
    <g
      onClick={() => onClick?.(chromosome.id)}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      {isCompleted ? (
        <rect
          x={x - 24}
          y={topY - 12}
          width={48}
          height={bottomY - topY + 24}
          rx="14"
          fill="rgba(111, 207, 151, 0.18)"
          stroke="#27ae60"
          strokeWidth="4"
        />
      ) : isSelected ? (
        <rect
          x={x - 24}
          y={topY - 12}
          width={48}
          height={bottomY - topY + 24}
          rx="14"
          fill="rgba(242, 201, 76, 0.15)"
          stroke="#f2c94c"
          strokeWidth="4"
        />
      ) : null}

      <rect
        x={x - width / 2}
        y={topY}
        width={width}
        height={shortArm}
        rx="8"
        fill={color}
        stroke="#2d3340"
        strokeWidth="1.5"
      />

      <rect
        x={x - width / 2}
        y={y}
        width={width}
        height={longArm}
        rx="8"
        fill={color}
        stroke="#2d3340"
        strokeWidth="1.5"
      />

      <circle
        cx={x}
        cy={y}
        r="7"
        fill="#f6f8fb"
        stroke="#2d3340"
        strokeWidth="2"
      />
    </g>
  );
}

export default function ZygotePairingDiagram({
  chromosomes = [],
  selectedIds = [],
  completedPairKeys = [],
  onChromosomeClick,
  width = 520,
  height = 280,
  showCellBoundary = true,
}) {
  const layout = getLayout(chromosomes, width, height);

  return (
    <div
      style={{
        width: "100%",
        display: "grid",
        justifyItems: "center",
      }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        style={{
          maxWidth: `${width}px`,
          overflow: "visible",
        }}
      >
        {showCellBoundary ? (
          <ellipse
            cx={width / 2}
            cy={height / 2 + 6}
            rx={width / 2 - 18}
            ry={height / 2 - 20}
            fill="#f9fbff"
            stroke="#c9d4e5"
            strokeWidth="2"
          />
        ) : null}

        {layout.map(({ chromosome, x, y }) => {
          const chromosomeCompleted = completedPairKeys.some((pairKey) =>
            pairKey.split("|").includes(chromosome.id)
          );

          return (
            <ChromosomeShape
              key={chromosome.id}
              chromosome={chromosome}
              x={x}
              y={y}
              isSelected={selectedIds.includes(chromosome.id)}
              isCompleted={chromosomeCompleted}
              onClick={onChromosomeClick}
            />
          );
        })}
      </svg>
    </div>
  );
}