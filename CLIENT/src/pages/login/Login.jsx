import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import "../auth/auth.scss";
import Logo from "../../components/logo/Logo";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import { errorMessage } from "../../utils/errors";

// Why you're back on the login page, when the app signed you out itself
// (see endSession in utils/session.js).
const SESSION_NOTICES = {
  expired: "Your session expired. Please log in again.",
  ended: "Your session ended. Please log in again.",
};

const Login = () => {
  const [inputs, setInputs] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const justRegistered = useLocation().state?.registered;
  const [searchParams] = useSearchParams();
  const notice = justRegistered
    ? "Account created. Log in to continue."
    : SESSION_NOTICES[searchParams.get("session")];

  const handleChange = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!inputs.email.trim() || !inputs.password) {
      return setError("Enter your email and password");
    }

    setError("");
    setLoading(true);
    try {
      await login({ email: inputs.email.trim(), password: inputs.password });
      navigate("/");
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="auth login theme-light">
      <div className="card">
        <div className="panel brand">
          <h1>Hello There.</h1>
          <p>
            Post photos, share stories, follow your friends and chat with
            them in real time.
          </p>
          <span>New to Snapshot?</span>
          <Link to="/register">
            <button>Create an account</button>
          </Link>
        </div>
        <div className="panel formPanel">
          <Logo />
          <h1>Log in</h1>
          <form onSubmit={handleLogin} noValidate>
            <input
              type="email"
              placeholder="Email"
              name="email"
              autoComplete="email"
              value={inputs.email}
              onChange={handleChange}
            />
            <input
              type="password"
              placeholder="Password"
              name="password"
              autoComplete="current-password"
              value={inputs.password}
              onChange={handleChange}
            />
            {notice && !error && (
              <span className="notice" role="status">
                {notice}
              </span>
            )}
            {error && (
              <span className="error" role="alert">
                {error}
              </span>
            )}
            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
