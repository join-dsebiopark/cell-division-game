import { getMascotConfig, getMascotExpressionSrc } from "../../theme/mascotRegistry";
import { bioParkUiTokens } from "../../theme/bioParkUiTokens";

function fallbackFace(expression) {
  switch (expression) {
    case "think":
      return "🤔";
    case "happy":
      return "😊";
    case "worried":
      return "🥲";
    case "congrats":
      return "🎉";
    default:
      return "🙂";
  }
}

function fallbackBg(mascotId) {
  switch (mascotId) {
    case "pepper":
      return "#ffe7dc";
    case "pea":
      return "#e8f5e8";
    case "chicken":
      return "#fff1cc";
    case "corn":
      return "#fff3bf";
    case "onion":
    default:
      return "#f1e2d2";
  }
}

export default function BioParkMascot({
  mascotId,
  expression = "idle",
  size = bioParkUiTokens.mascot.md,
  theme,
  label,
}) {
  const mascot = getMascotConfig(mascotId);
  const src = getMascotExpressionSrc(mascotId, expression);
  const resolvedLabel = label ?? mascot.label;

  if (src) {
    return (
      <img
        src={src}
        alt={`${resolvedLabel}-${expression}`}
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          display: "block",
        }}
      />
    );
  }

  return (
    <div
      aria-label={`${resolvedLabel}-${expression}`}
      title={`${resolvedLabel} ${expression}`}
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        display: "grid",
        placeItems: "center",
        background: theme?.palette?.panelAlt ?? fallbackBg(mascotId),
        border: `2px solid ${theme?.palette?.border ?? "rgba(0,0,0,0.08)"}`,
        boxShadow: "0 8px 18px rgba(0,0,0,0.08)",
        fontSize: Math.round(size * 0.34),
        userSelect: "none",
      }}
    >
      <div style={{ textAlign: "center", lineHeight: 1.05 }}>
        <div>{fallbackFace(expression)}</div>
        <div
          style={{
            marginTop: 4,
            fontSize: Math.max(10, Math.round(size * 0.11)),
            fontWeight: 700,
            color: theme?.palette?.text ?? "#5b4636",
          }}
        >
          {resolvedLabel}
        </div>
      </div>
    </div>
  );
}