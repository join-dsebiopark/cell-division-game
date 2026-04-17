export default function PanelCard({
  children,
  className = "",
  as: Tag = "section",
  flat = false,
}) {
  const classes = ["ui-panel", flat ? "ui-panel--flat" : "", className]
    .filter(Boolean)
    .join(" ");

  return <Tag className={classes}>{children}</Tag>;
}