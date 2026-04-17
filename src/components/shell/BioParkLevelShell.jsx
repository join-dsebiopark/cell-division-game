import BioParkMascot from "../ui/BioParkMascot";
import { getBioParkTheme } from "../../theme/bioParkThemes";
import {
  bioParkUiTokens,
  buildBioParkCardStyle,
  buildBioParkPageStyle,
} from "../../theme/bioParkUiTokens";

function defaultMascotExpression({
  completed = false,
  isCorrect = false,
  hasError = false,
  isThinking = false,
}) {
  if (completed) return "congrats";
  if (isCorrect) return "happy";
  if (hasError) return "worried";
  if (isThinking) return "think";
  return "idle";
}

export default function BioParkLevelShell({
  worldId = "world1",
  theme: themeProp,
  title,
  mission,
  stats,
  mascot,
  mascotId,
  mascotExpression,
  mascotLabel,
  mascotSize,
  completed = false,
  isCorrect = false,
  hasError = false,
  isThinking = false,
  topLeftActions,
  topRightActions,
  children,
  style,
}) {
  const theme = themeProp ?? getBioParkTheme(worldId);
  const resolvedMascotId = mascotId ?? theme.mascotId;
  const resolvedMascotExpression =
    mascotExpression ??
    defaultMascotExpression({
      completed,
      isCorrect,
      hasError,
      isThinking,
    });

  const pageStyle = buildBioParkPageStyle(theme, {
    padding: bioParkUiTokens.spacing.lg,
    ...style,
  });

  const headerCardStyle = buildBioParkCardStyle(theme, {
    padding: 16,
  });

  const mainCardStyle = buildBioParkCardStyle(theme, {
    padding: bioParkUiTokens.panelPadding.lg,
    minHeight: 0,
  });

  return (
    <div style={pageStyle}>
      <div
        style={{
          maxWidth: 1480,
          margin: "0 auto",
          display: "grid",
          gap: bioParkUiTokens.spacing.lg,
        }}
      >
        <div
          style={{
            ...headerCardStyle,
            display: "grid",
            gridTemplateColumns: "156px minmax(0, 1fr) auto",
            gap: 16,
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "grid",
              justifyItems: "center",
              alignItems: "center",
            }}
          >
            {mascot ?? (
              <BioParkMascot
                mascotId={resolvedMascotId}
                expression={resolvedMascotExpression}
                size={mascotSize ?? 150}
                theme={theme}
                label={mascotLabel}
              />
            )}
          </div>

          <div
            style={{
              minWidth: 0,
              display: "grid",
              gap: 8,
              alignContent: "center",
            }}
          >
            {topLeftActions ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                {topLeftActions}
              </div>
            ) : null}

            {title ? (
              <div
                style={{
                  fontSize: 30,
                  fontWeight: bioParkUiTokens.fontWeight.bold,
                  color: theme.palette.text,
                  lineHeight: 1.08,
                }}
              >
                {title}
              </div>
            ) : null}

            {mission ? (
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: bioParkUiTokens.radius.md,
                  background: theme.palette.bgSoft,
                  border: `1px solid ${theme.palette.border}`,
                  fontSize: bioParkUiTokens.fontSize.md,
                  color: theme.palette.text,
                  lineHeight: 1.3,
                }}
              >
                {mission}
              </div>
            ) : null}
          </div>

          <div
            style={{
              minWidth: 0,
              display: "grid",
              justifyItems: "end",
              alignContent: "center",
              gap: 10,
            }}
          >
            {stats ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "flex-end",
                  gap: 8,
                }}
              >
                {stats}
              </div>
            ) : null}

            {topRightActions ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {topRightActions}
              </div>
            ) : null}
          </div>
        </div>

        <div
          style={{
            ...mainCardStyle,
            overflow: "visible",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}