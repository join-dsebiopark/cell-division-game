import BioParkMascot from "../ui/BioParkMascot";
import { getBioParkTheme } from "../../theme/bioParkThemes";
import { bioParkUiTokens, buildBioParkCardStyle } from "../../theme/bioParkUiTokens";

export default function BioParkClearPanel({
  worldId = "world1",
  theme: themeProp,
  title,
  message,
  mascotId,
  mascotLabel,
  mascotExpression = "congrats",
  primaryAction,
  secondaryAction,
  children,
}) {
  const theme = themeProp ?? getBioParkTheme(worldId);

  return (
    <div
      style={buildBioParkCardStyle(theme, {
        padding: 32,
        display: "grid",
        gap: bioParkUiTokens.spacing.lg,
      })}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "180px 1fr",
          gap: 24,
          alignItems: "center",
        }}
      >
        <div style={{ display: "grid", justifyItems: "center" }}>
          <BioParkMascot
            mascotId={mascotId ?? theme.mascotId}
            expression={mascotExpression}
            size={156}
            theme={theme}
            label={mascotLabel}
          />
        </div>

        <div>
          <div
            style={{
              fontSize: 28,
              fontWeight: bioParkUiTokens.fontWeight.bold,
              color: theme.palette.primary,
              lineHeight: 1.15,
            }}
          >
            {title}
          </div>

          {message ? (
            <div
              style={{
                marginTop: 10,
                fontSize: bioParkUiTokens.fontSize.md,
                color: theme.palette.primary,
                lineHeight: 1.5,
              }}
            >
              {message}
            </div>
          ) : null}
        </div>
      </div>

      {children ? <div>{children}</div> : null}

      {(primaryAction || secondaryAction) ? (
        <div
          style={{
            display: "flex",
            gap: bioParkUiTokens.spacing.md,
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {primaryAction}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}
