export default function SecondaryButton({
  children,
  onClick,
  disabled = false,
  type = "button",
  className = "",
  title,
}) {
  const classes = ["ui-button", "ui-button-secondary", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  );
}