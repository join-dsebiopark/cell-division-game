export default function FeedbackBox({
  children,
  tone = "info",
  className = "",
}) {
  const classes = ["ui-feedback-box", `ui-feedback-box--${tone}`, className]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
}