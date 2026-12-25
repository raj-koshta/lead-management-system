import { createContext, useContext, useLayoutEffect, useState } from "react";

const Ctx = createContext();
export const useTheme = () => useContext(Ctx);
export const defaults = { mode: "dark", primary: "#7c6cff", secondary: "#14b8a6" };

const load = () => {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem("theme")) }; }
  catch { return defaults; }
};
const light = (hex) => [1, 3, 5].reduce((sum, i, n) => sum + parseInt(hex.slice(i, i + 2), 16) * [0.299, 0.587, 0.114][n], 0);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(load);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.bsTheme = theme.mode;
    root.style.setProperty("--primary", theme.primary);
    root.style.setProperty("--secondary", theme.secondary);
    root.style.setProperty("--on-primary", (light(theme.primary) + light(theme.secondary)) / 2 > 150 ? "#10131f" : "#fff");
    try { localStorage.setItem("theme", JSON.stringify(theme)); } catch { /* storage blocked */ }
  }, [theme]);
  const change = (patch) => setTheme((t) => ({ ...t, ...patch }));
  return <Ctx.Provider value={{ theme, change }}>{children}</Ctx.Provider>;
}

export function ModeToggle() {
  const { theme, change } = useTheme();
  const dark = theme.mode === "dark";
  return (
    <button type="button" className="btn btn-ghost" aria-label={`Switch to ${dark ? "light" : "dark"} mode`} onClick={() => change({ mode: dark ? "light" : "dark" })}>
      <i className={`bi bi-${dark ? "sun" : "moon-stars"}`} />
    </button>
  );
}
