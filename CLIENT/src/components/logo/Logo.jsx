import CameraRoundedIcon from "@mui/icons-material/CameraRounded";
import { Link } from "react-router-dom";
import "./logo.scss";

// The app's mark and name, linking to the home page.
const Logo = ({ className = "" }) => (
  <Link to="/" className={`appLogo ${className}`} aria-label="Snapshot, home">
    <span className="mark" aria-hidden="true">
      <CameraRoundedIcon />
    </span>
    <span className="word">Snapshot</span>
  </Link>
);

export default Logo;
