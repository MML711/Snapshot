import "./navBar.scss";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useContext } from "react";
import { AuthContext } from "../../context/authContext";
import Logo from "../logo/Logo";
import { ThemeButton } from "../theme/ThemeChoice";

// The top bar, on phones only: on bigger screens the left menu has all of
// this. The pages are in the tab bar along the bottom. The theme button
// moves through System, Light and Dark.
const NavBar = () => {
  const { logout } = useContext(AuthContext);

  return (
    <header className="navBar">
      <Logo />
      <ThemeButton />
      <button onClick={logout} aria-label="Log out" title="Log out">
        <LogoutRoundedIcon />
      </button>
    </header>
  );
};

export default NavBar;
