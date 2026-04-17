function World5ActionBar({ children }) {
  return (
    <div
      style={{
        display: "flex",
        gap: 10,
        flexWrap: "wrap",
        alignItems: "center",
      }}
    >
      {children}
    </div>
  );
}

export default World5ActionBar;