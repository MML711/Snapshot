import "./navBar.scss";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import { Link } from "react-router-dom";
import { useContext } from "react";
import { DarkModeContext } from "../../context/darkModeContext";
import { AuthContext } from "../../context/authContext";

const NavBar = ({toggleSide}) => {
  const { darkMode, toggle } = useContext(DarkModeContext);
  const { currentUser, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="navBar">
      <div className="left">
        <Link to="/" style={{ textDecoration: "inherit", color: "inherit" }}>
          <span>SNAPSHOT</span>
        </Link>
        <GridViewOutlinedIcon className="button menuToggle" onClick={toggleSide} />
        {darkMode ? (
          <WbSunnyOutlinedIcon className="button" onClick={toggle} />
        ) : (
          <DarkModeOutlinedIcon className="button" onClick={toggle} />
        )}
        <Link to="/" style={{ textDecoration: "inherit", color: "inherit" }}>
          <HomeOutlinedIcon />
        </Link>
      </div>
      <div className="right">
        {/* On phones these two are in the menu bar along the bottom. */}
        <Link
          to={"/profile/" + currentUser.id}
          className="notOnPhones"
          style={{ textDecoration: "inherit", color: "inherit" }}
        >
          <PersonOutlinedIcon />
        </Link>
        <Link
          to="/chat"
          className="notOnPhones"
          style={{ textDecoration: "inherit", color: "inherit" }}
        >
          <EmailOutlinedIcon />
        </Link>
        <button onClick={handleLogout}>Log out</button>
      </div>
    </div>
  );
};

export default NavBar;
