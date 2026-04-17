export default function SectionTitle({
  children,
  as: Tag = "h2",
  className = "",
}) {
  const classes = ["ui-section-title", className].filter(Boolean).join(" ");
  return <Tag className={classes}>{children}</Tag>;
}