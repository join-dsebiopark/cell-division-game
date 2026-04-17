import { useEffect, useState } from "react";
import { layoutTokens, getPageMode } from "../../theme/layoutTokens";
import { buildBioParkPageStyle } from "../../theme/bioParkUiTokens";

export function usePageMode() {
  const getWidth = () =>
    typeof window === "undefined" ? layoutTokens.page.maxWidth : window.innerWidth;

  const [mode, setMode] = useState(getPageMode(getWidth()));

  useEffect(() => {
    function handleResize() {
      setMode(getPageMode(getWidth()));
    }

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return mode;
}

export default function PageShell({
  theme,
  children,
  maxWidth = layoutTokens.page.maxWidth,
  style = {},
  innerStyle = {},
}) {
  return (
    <div
      style={{
        ...buildBioParkPageStyle(theme, {
          minHeight: "100vh",
          padding: `${layoutTokens.page.paddingY}px ${layoutTokens.page.paddingX}px`,
          display: "grid",
          alignContent: "start",
          gap: layoutTokens.page.gap,
          boxSizing: "border-box",
          ...style,
        }),
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth,
          margin: "0 auto",
          display: "grid",
          gap: layoutTokens.page.gap,
          ...innerStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
}
