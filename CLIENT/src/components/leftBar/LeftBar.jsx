import "./leftBar.scss";
import Friends from "../../assets/1.png";
import Gallery from "../../assets/8.png";
import Messages from "../../assets/10.png";
import { useContext } from "react";
import { AuthContext } from "../../context/authContext";
import { Link } from "react-router-dom";
import { avatarOf } from "../../utils/images";

const LeftBar = ({ side }) => {
  const { currentUser } = useContext(AuthContext);

  return (
    <div className={`leftBar ${side && "off"}`}>
      <div className="container">
        <div className="menu">
          <Link
            to={`/profile/${currentUser.id}`}
            style={{ textDecoration: "inherit", color: "inherit" }}
          >
            <div className="user" tabIndex="0">
              <img src={avatarOf(currentUser.profilePic)} alt="" />
              <span>{currentUser.name}</span>
            </div>
          </Link>
          <Link
            to={`/friends/${currentUser.id}`}
            style={{ textDecoration: "inherit", color: "inherit" }}
          >
            <div className="item" tabIndex="0">
              <img src={Friends} alt="" />
              <span>Friends</span>
            </div>
          </Link>
          <Link
            to={`/gallery/${currentUser.id}`}
            style={{ textDecoration: "inherit", color: "inherit" }}
          >
            <div className="item" tabIndex="0">
              <img src={Gallery} alt="" />
              <span>Gallery</span>
            </div>
          </Link>
          <Link
            to="/chat"
            style={{ textDecoration: "inherit", color: "inherit" }}
          >
            <div className="item" tabIndex="0">
              <img src={Messages} alt="" />
              <span>Messages</span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LeftBar;
