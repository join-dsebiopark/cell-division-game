import ChromosomeGlyph from "../../cellDivision/world5/ChromosomeGlyph";
import { getBioParkTheme } from "../../../theme/bioParkThemes";
import { buildBioParkCardStyle } from "../../../theme/bioParkUiTokens";

const theme = getBioParkTheme("world5");

const CARD_STYLE = buildBioParkCardStyle(theme, {
  padding: 12,
  background: "#ffffff",
});

export function World5CardPanel({ children, style = {} }) {
  return <div style={{ ...CARD_STYLE, ...style }}>{children}</div>;
}

export function World5InlineSelector({ label, options, value, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      <div style={{ fontWeight: 700 }}>{label}</div>
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            style={{
              minWidth: 40,
              padding: "7px 11px",
              borderRadius: 999,
              border: active
                ? `2px solid ${theme.palette.accent}`
                : `1px solid ${theme.palette.border}`,
              background: active ? theme.palette.bgSoft : "#ffffff",
              color: theme.palette.text,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

function CellFrame({ title, children, match = false }) {
  return (
    <div
      style={{
        border: match
          ? `2px solid ${theme.palette.success}`
          : `1px solid ${theme.palette.border}`,
        background: match ? theme.palette.bgSoft : "#ffffff",
        borderRadius: 14,
        padding: 6,
      }}
    >
      {title ? (
        <div style={{ marginBottom: 4, fontWeight: 700, fontSize: 13 }}>{title}</div>
      ) : null}
      {children}
    </div>
  );
}

function getMiniSpacing(count) {
  if (count <= 2) return 58;
  if (count === 3) return 50;
  return 44;
}

function getMiniHeightScale({ compact, veryCompact }) {
  if (veryCompact) return 0.32;
  if (compact) return 0.34;
  return 0.36;
}

function getMiniMinHeight({ compact, veryCompact }) {
  if (veryCompact) return 54;
  if (compact) return 58;
  return 62;
}

function getMiniChromatidWidth({ compact, veryCompact }) {
  if (veryCompact) return 8.8;
  if (compact) return 9.2;
  return 10;
}

function getMiniChromatidGap({ compact, veryCompact }) {
  if (veryCompact) return 3.4;
  if (compact) return 3.8;
  return 4.2;
}

export function World5ChromosomeMiniCell({
  chromosomes,
  width = 150,
  height = 112,
  title,
  match,
  compact = false,
  veryCompact = false,
}) {
  const spacing = getMiniSpacing(chromosomes.length);
  const startX = width / 2 - ((chromosomes.length - 1) * spacing) / 2;
  const scale = getMiniHeightScale({ compact, veryCompact });
  const minHeight = getMiniMinHeight({ compact, veryCompact });
  const chromatidWidth = getMiniChromatidWidth({ compact, veryCompact });
  const chromatidGap = getMiniChromatidGap({ compact, veryCompact });

  return (
    <CellFrame title={title} match={match}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
        <ellipse
          cx={width / 2}
          cy={height / 2}
          rx={width * 0.43}
          ry={height * 0.35}
          fill="none"
          stroke="#9fb3c8"
          strokeWidth="2"
        />
        {chromosomes.map((chromosome, index) => (
          <ChromosomeGlyph
            key={chromosome.id}
            chromosome={chromosome}
            x={startX + index * spacing}
            y={height / 2 + 6}
            height={Math.max(minHeight, chromosome.displayHeight * scale)}
            chromatidWidth={chromatidWidth}
            chromatidGap={chromatidGap}
          />
        ))}
      </svg>
    </CellFrame>
  );
}

export function getWorld5MetaphaseLayout(scene) {
  const n = scene.n;
  const ellipseCx = 190;
  const ellipseCy = 210;
  const ellipseRx = 120;
  const ellipseRy = 160;
  const rowGap = n === 2 ? 100 : n === 3 ? 82 : 66;
  const stackCenterY = ellipseCy + 10;
  const baseGlyphHeight = n === 2 ? 60 : n === 3 ? 54 : 48;

  const positions = scene.metaphasePairs.map((_, index) => {
    const offsetIndex = index - (n - 1) / 2;
    return stackCenterY + offsetIndex * rowGap;
  });

  return {
    ellipseCx,
    ellipseCy,
    ellipseRx,
    ellipseRy,
    positions,
    baseGlyphHeight,
  };
}
