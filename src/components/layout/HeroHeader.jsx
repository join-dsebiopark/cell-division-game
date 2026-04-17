import { layoutTokens } from "../../theme/layoutTokens";
import { buildBioParkCardStyle } from "../../theme/bioParkUiTokens";
import { usePageMode } from "./PageShell";

export default function HeroHeader({
  theme,
  left,
  center,
  right,
  style = {},
}) {
  const pageMode = usePageMode();
  const isTablet = pageMode === "tablet";

  return (
    <section
      style={{
        ...buildBioParkCardStyle(theme, {
          padding: isTablet ? 20 : 24,
          minHeight: layoutTokens.hero.minHeight,
          display: "grid",
          gridTemplateColumns: isTablet
            ? "200px minmax(0, 1fr)"
            : "220px minmax(0, 1fr)",
          gap: layoutTokens.hero.gap,
          alignItems: "center",
          ...style,
        }),
      }}
    >
      <div
        style={{
          minWidth: 0,
          display: "grid",
          justifyItems: "start",
          alignItems: "center",
        }}
      >
        {left}
      </div>

      <div
        style={{
          minWidth: 0,
          display: "grid",
          gap: 14,
          alignItems: "center",
          gridTemplateColumns: right ? "minmax(0, 1fr) auto" : "minmax(0, 1fr)",
        }}
      >
        <div style={{ minWidth: 0 }}>{center}</div>
        {right ? (
          <div
            style={{
              minWidth: 0,
              display: "grid",
              alignItems: "center",
              justifyItems: "end",
              gap: 10,
            }}
          >
            {right}
          </div>
        ) : null}
      </div>
    </section>
  );
}
