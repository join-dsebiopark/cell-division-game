import { layoutTokens } from "../../theme/layoutTokens";
import { buildBioParkCardStyle } from "../../theme/bioParkUiTokens";

export default function SectionCard({
  theme,
  title,
  subtitle,
  actions,
  children,
  style = {},
  bodyStyle = {},
}) {
  return (
    <section
      style={{
        ...buildBioParkCardStyle(theme, {
          padding: layoutTokens.panel.padding,
          display: "grid",
          gap: layoutTokens.panel.gap,
          ...style,
        }),
      }}
    >
      {(title || subtitle || actions) ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: actions ? "minmax(0, 1fr) auto" : "minmax(0, 1fr)",
            gap: 12,
            alignItems: "start",
          }}
        >
          <div style={{ minWidth: 0, display: "grid", gap: subtitle ? 8 : 0 }}>
            {title ? (
              <div
                style={{
                  fontSize: layoutTokens.text.sectionTitle,
                  lineHeight: 1.08,
                  fontWeight: 800,
                  color: theme.palette.text,
                }}
              >
                {title}
              </div>
            ) : null}

            {subtitle ? (
              <div
                style={{
                  fontSize: layoutTokens.text.body,
                  lineHeight: 1.35,
                  color: theme.palette.textSoft,
                }}
              >
                {subtitle}
              </div>
            ) : null}
          </div>

          {actions ? (
            <div
              style={{
                display: "grid",
                justifyItems: "end",
                alignItems: "start",
                gap: 10,
              }}
            >
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}

      <div style={{ minWidth: 0, ...bodyStyle }}>{children}</div>
    </section>
  );
}
