import { Link, useNavigate } from "react-router-dom";
import "../auth/auth.scss";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import Logo from "../../components/logo/Logo";
import { useState } from "react";
import { makeRequest } from "../../axios";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../../firebase";
import { ensureChatProfile } from "../../utils/chatProfile";
import { errorMessage } from "../../utils/errors";
import {
  IMAGE_ACCEPT,
  checkImage,
  uploadImage,
  useObjectUrl,
} from "../../utils/images";
import { EMAIL, NAME_MAX, PASSWORD, USERNAME } from "../../utils/rules";

// The same rules as the API (utils/rules.js), checked here first so the
// user gets an answer before anything is created.
const validate = ({ username, email, password, name }) => {
  const user = username.trim();
  if (
    user.length < USERNAME.min ||
    user.length > USERNAME.max ||
    !USERNAME.pattern.test(user)
  ) {
    return `Username must be ${USERNAME.min} to ${USERNAME.max} letters, numbers, dots or underscores`;
  }
  if (!EMAIL.pattern.test(email.trim())) return "Email isn't valid";
  if (password.length < PASSWORD.min) {
    return `Password must be at least ${PASSWORD.min} characters`;
  }
  if (!name.trim()) return "Name is required";
  return null;
};

const Register = () => {
  const [inputs, setInputs] = useState({
    username: "",
    email: "",
    password: "",
    name: "",
  });
  const [profilePic, setProfilePic] = useState(null);
  const [coverPic, setCoverPic] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const profilePreview = useObjectUrl(profilePic);
  const coverPreview = useObjectUrl(coverPic);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePicture = (setPicture) => (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const problem = checkImage(file);
    setError(problem || "");
    setPicture(problem ? null : file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const problem = validate(inputs);
    if (problem) return setError(problem);

    setError("");
    setLoading(true);

    const username = inputs.username.trim();
    const email = inputs.email.trim();

    try {
      // 1. The Firebase account, used by the chat. This also catches an
      //    email that's already registered before anything else is saved.
      const { user } = await createUserWithEmailAndPassword(
        auth,
        email,
        inputs.password
      );

      // 2. The pictures, then the MySQL account. If either fails, remove
      //    the Firebase account again so no half-created account is left.
      let profileUrl = null;
      try {
        profileUrl = profilePic
          ? await uploadImage(profilePic, "ProfilePicture")
          : null;
        const coverUrl = coverPic
          ? await uploadImage(coverPic, "CoverPicture")
          : null;

        await makeRequest.post("/auth/register", {
          username,
          email,
          password: inputs.password,
          name: inputs.name.trim(),
          profilePic: profileUrl,
          coverPic: coverUrl,
        });
      } catch (err) {
        await deleteUser(user).catch(() => {});
        throw err;
      }

      // 3. The chat profile. If this step fails, logging in finishes it.
      try {
        await updateProfile(user, {
          displayName: username,
          ...(profileUrl && { photoURL: profileUrl }),
        });
        await ensureChatProfile(user, username, profileUrl);
      } catch (err) {
        console.error("Chat profile setup will finish at login:", err);
      }

      // Logging in signs in to both the API and Firebase.
      await signOut(auth);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="auth register theme-light">
      <div className="card">
        <div className="panel formPanel">
          <Logo />
          <h1>Create an account</h1>
          <form onSubmit={handleSubmit} noValidate>
            <input
              type="text"
              placeholder="Username"
              name="username"
              autoComplete="username"
              maxLength={USERNAME.max}
              value={inputs.username}
              onChange={handleChange}
            />
            <input
              type="email"
              placeholder="Email"
              name="email"
              autoComplete="email"
              maxLength={EMAIL.max}
              value={inputs.email}
              onChange={handleChange}
            />
            <input
              type="password"
              placeholder={`Password (at least ${PASSWORD.min} characters)`}
              name="password"
              autoComplete="new-password"
              value={inputs.password}
              onChange={handleChange}
            />
            <input
              type="text"
              placeholder="Name"
              name="name"
              autoComplete="name"
              maxLength={NAME_MAX}
              value={inputs.name}
              onChange={handleChange}
            />
            <div className="pic">
              <input
                style={{ display: "none" }}
                type="file"
                id="file1"
                accept={IMAGE_ACCEPT}
                onChange={handlePicture(setProfilePic)}
              />
              <label htmlFor="file1">
                {profilePreview ? (
                  <img src={profilePreview} alt="" />
                ) : (
                  <span className="placeholder">
                    <AccountCircleOutlinedIcon />
                  </span>
                )}
                <span>
                  {profilePic ? "Change profile picture" : "Add a profile picture"}
                </span>
              </label>
              <input
                style={{ display: "none" }}
                type="file"
                id="file2"
                accept={IMAGE_ACCEPT}
                onChange={handlePicture(setCoverPic)}
              />
              <label htmlFor="file2">
                {coverPreview ? (
                  <img src={coverPreview} alt="" />
                ) : (
                  <span className="placeholder">
                    <ImageOutlinedIcon />
                  </span>
                )}
                <span>
                  {coverPic ? "Change cover picture" : "Add a cover picture"}
                </span>
              </label>
            </div>
            {error && (
              <span className="error" role="alert">
                {error}
              </span>
            )}
            <button type="submit" disabled={loading}>
              {loading ? "Creating your account..." : "Create account"}
            </button>
          </form>
        </div>
        <div className="panel brand">
          <h1>Hello There.</h1>
          <p>
            Make an account to start posting, follow people and chat with
            them. The pictures are optional: you can add them later.
          </p>
          <span>Already have an account?</span>
          <Link to="/login">
            <button>Log in</button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
