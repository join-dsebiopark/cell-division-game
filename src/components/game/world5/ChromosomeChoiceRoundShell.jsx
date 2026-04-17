function ChromosomeChoiceRoundShell({ left, center, right, bottom }) {
  return (
    <>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(240px, 0.9fr) minmax(250px, 0.98fr) minmax(280px, 1.06fr)",
          gap: 12,
          alignItems: "start",
          width: "100%",
        }}
      >
        <div style={{ minWidth: 0 }}>{left}</div>
        <div style={{ minWidth: 0 }}>{center}</div>
        <div style={{ minWidth: 0 }}>{right}</div>
      </div>

      {bottom ? <div style={{ marginTop: 8 }}>{bottom}</div> : null}
    </>
  );
}

export default ChromosomeChoiceRoundShell;