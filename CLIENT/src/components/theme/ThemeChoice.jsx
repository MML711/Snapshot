import "./themeChoice.scss";
import { useContext } from "react";
import ContrastOutlinedIcon from "@mui/icons-material/ContrastOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import { DarkModeContext, THEMES } from "../../context/darkModeContext";

const CHOICES = {
  system: { label: "System", Icon: ContrastOutlinedIcon },
  light: { label: "Light", Icon: LightModeOutlinedIcon },
  dark: { label: "Dark", Icon: DarkModeOutlinedIcon },
};

// The three choices side by side, the current one pressed (the menu on the
// left).
export const ThemeChoice = () => {
  const { theme, setTheme } = useContext(DarkModeContext);
  return (
    <div className="themeChoice" role="group" aria-label="Theme">
      {THEMES.map((key) => {
        const { label, Icon } = CHOICES[key];
        return (
          <button
            key={key}
            type="button"
            aria-pressed={theme === key}
            onClick={() => setTheme(key)}
            title={`${label} theme`}
          >
            <Icon />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
};

// One button that shows the current choice and moves on to the next (the
// folded menu, and the top bar on phones).
export const ThemeButton = () => {
  const { theme, setTheme } = useContext(DarkModeContext);
  const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  const { label, Icon } = CHOICES[theme];
  const text = `Theme: ${label}. Change to ${CHOICES[next].label}`;
  return (
    <button
      type="button"
      className="themeButton"
      onClick={() => setTheme(next)}
      aria-label={text}
      title={text}
    >
      <Icon />
    </button>
  );
};
