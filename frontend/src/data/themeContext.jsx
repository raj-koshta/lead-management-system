import { createContext, useContext } from "react";

export const Ctx = createContext();
export const useTheme = () => useContext(Ctx);
export const defaults = { mode: "dark", primary: "#7c6cff", secondary: "#14b8a6" };
