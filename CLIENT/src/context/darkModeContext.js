import { createContext, useEffect, useState } from "react";

export const DarkModeContext = createContext();

// The theme people choose: "system" follows the device's light or dark
// setting, and changes when it does; "light" and "dark" stay put. Saved in
// localStorage as "theme".
export const THEMES = ["system", "light", "dark"];

const DARK_QUERY = "(prefers-color-scheme: dark)";
const systemIsDark = () => window.matchMedia?.(DARK_QUERY).matches ?? false;

// Before there was a System choice, the app saved darkMode: true or false
// on every visit, whether or not anyone chose, so only true says someone
// chose dark.
const savedTheme = () => {
  const theme = localStorage.getItem("theme");
  if (THEMES.includes(theme)) return theme;
  return localStorage.getItem("darkMode") === "true" ? "dark" : "system";
};

export const DarkModeContextProvider = ({ children }) => {
  const [theme, setTheme] = useState(savedTheme);
  const [systemDark, setSystemDark] = useState(systemIsDark);

  useEffect(() => {
    localStorage.setItem("theme", theme);
    localStorage.removeItem("darkMode");
  }, [theme]);

  useEffect(() => {
    const query = window.matchMedia?.(DARK_QUERY);
    if (!query) return;
    const onChange = () => setSystemDark(query.matches);
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const darkMode = theme === "dark" || (theme === "system" && systemDark);

  return (
    <DarkModeContext.Provider value={{ theme, setTheme, darkMode }}>
      {children}
    </DarkModeContext.Provider>
  );
};
