import { Link, useLocation, useNavigate } from "react-router-dom";
import "./login.scss";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import { errorMessage } from "../../utils/errors";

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
    <div className="login">
      <div className="card">
        <div className="left">
          <h1>Hello There.</h1>
          <p>
            Lorem, ipsum dolor sit amet consectetur adipisicing elit. Nam
            eveniet nostrum non omnis mollitia nulla nobis similique nisi autem.
          </p>
          <span>Don't have an account?</span>
          <Link to="/register">
            <button>Register</button>
          </Link>
        </div>
        <div className="right">
          <h1>Login</h1>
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
            {justRegistered && !error && (
              <span className="notice">Account created. Log in to continue.</span>
            )}
            {error && (
              <span className="error" role="alert">
                {error}
              </span>
            )}
            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
