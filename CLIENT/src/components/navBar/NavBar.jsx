import "./navBar.scss";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useContext } from "react";
import { DarkModeContext } from "../../context/darkModeContext";
import { AuthContext } from "../../context/authContext";
import Logo from "../logo/Logo";

// The top bar, on phones only: on bigger screens the left menu has all of
// this. The pages are in the tab bar along the bottom.
const NavBar = () => {
  const { darkMode, toggle } = useContext(DarkModeContext);
  const { logout } = useContext(AuthContext);
  const modeLabel = darkMode ? "Light mode" : "Dark mode";

  return (
    <header className="navBar">
      <Logo />
      <button onClick={toggle} aria-label={modeLabel} title={modeLabel}>
        {darkMode ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
      </button>
      <button onClick={logout} aria-label="Log out" title="Log out">
        <LogoutRoundedIcon />
      </button>
    </header>
  );
};

export default NavBar;
