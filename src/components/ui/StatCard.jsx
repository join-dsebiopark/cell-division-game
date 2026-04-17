export default function StatCard({ label, value, className = "" }) {
  const classes = ["ui-stat-card", className].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      {label ? <div className="ui-stat-card__label">{label}</div> : null}
      <div className="ui-stat-card__value">{value}</div>
    </div>
  );
}