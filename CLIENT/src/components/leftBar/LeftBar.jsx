import "./leftBar.scss";
import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import PhotoLibraryRoundedIcon from "@mui/icons-material/PhotoLibraryRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import ChatBubbleRoundedIcon from "@mui/icons-material/ChatBubbleRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { AuthContext } from "../../context/authContext";
import { avatarOf } from "../../utils/images";
import Logo from "../logo/Logo";
import { ThemeButton, ThemeChoice } from "../theme/ThemeChoice";

// The menu down the left side: the pages, New post, the theme (System,
// Light or Dark), and who's logged in with Log out. It folds to icons on
// tablets and on the Messages page (`compact`), where the theme is one
// button that moves to the next choice. On phones it's the tab bar along the
// bottom (the top bar then holds the theme and Log out).
const LeftBar = ({ compact }) => {
  const { currentUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const pages = [
    { to: "/", label: "Home", Icon: HomeOutlinedIcon, ActiveIcon: HomeRoundedIcon },
    {
      to: `/friends/${currentUser.id}`,
      label: "Friends",
      Icon: PeopleAltOutlinedIcon,
      ActiveIcon: PeopleAltRoundedIcon,
    },
    {
      to: `/gallery/${currentUser.id}`,
      label: "Gallery",
      Icon: PhotoLibraryOutlinedIcon,
      ActiveIcon: PhotoLibraryRoundedIcon,
    },
    {
      to: "/chat",
      label: "Messages",
      Icon: ChatBubbleOutlineRoundedIcon,
      ActiveIcon: ChatBubbleRoundedIcon,
    },
  ];

  // The box for new posts is at the top of the home page: go there and put
  // the cursor in it.
  const newPost = () => navigate("/", { state: { compose: Date.now() } });

  return (
    <aside className={`leftBar ${compact ? "compact" : ""}`}>
      <Logo />
      <nav className="menu" aria-label="Main menu">
        {pages.map(({ to, label, Icon, ActiveIcon }) => (
          <NavLink key={label} to={to} end className="item" title={label}>
            {({ isActive }) => (
              <>
                {isActive ? <ActiveIcon /> : <Icon />}
                <span className="label">{label}</span>
              </>
            )}
          </NavLink>
        ))}
        <NavLink to={`/profile/${currentUser.id}`} end className="item" title="Profile">
          <img src={avatarOf(currentUser.profilePic)} alt="" />
          <span className="label">Profile</span>
        </NavLink>
      </nav>
      <button className="newPost" onClick={newPost} title="New post">
        <AddRoundedIcon />
        <span className="label">New post</span>
      </button>
      <div className="theme">
        <ThemeChoice />
        <ThemeButton />
      </div>
      <div className="me">
        <img src={avatarOf(currentUser.profilePic)} alt="" />
        <div className="names">
          <span className="name">{currentUser.name}</span>
          <span className="username">@{currentUser.username}</span>
        </div>
        <button className="logout" onClick={logout} aria-label="Log out" title="Log out">
          <LogoutRoundedIcon />
        </button>
      </div>
    </aside>
  );
};

export default LeftBar;
