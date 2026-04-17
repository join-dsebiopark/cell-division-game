export default function PrimaryButton({
  children,
  onClick,
  disabled = false,
  type = "button",
  className = "",
  title,
}) {
  const classes = ["ui-button", "ui-button-primary", className]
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