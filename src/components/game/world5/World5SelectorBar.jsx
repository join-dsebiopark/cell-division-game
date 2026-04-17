import World5ActionBar from "./World5ActionBar";

export default function World5SelectorBar({ children }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <World5ActionBar>{children}</World5ActionBar>
    </div>
  );
}
