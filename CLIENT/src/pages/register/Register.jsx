import { Link, useNavigate } from "react-router-dom";
import "./register.scss";
import { useState } from "react";
import axios from "axios";
import Add from "../../assets/Img/addAvatar.png";
import AddPic from "../../assets/Img/addPicture.png";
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

// The same rules as the API (API/validate.js), checked here first so the
// user gets an answer before anything is created.
const validate = ({ username, email, password, name }) => {
  if (!/^[A-Za-z0-9._]{3,30}$/.test(username.trim())) {
    return "Username must be 3 to 30 letters, numbers, dots or underscores";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Email isn't valid";
  }
  if (password.length < 8) return "Password must be at least 8 characters";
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

        await axios.post(`${process.env.REACT_APP_SERVER_URL}/api/auth/register`, {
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
    <div className="register">
      <div className="card">
        <div className="left">
          <h1>Register</h1>
          <form onSubmit={handleSubmit} noValidate>
            <input
              type="text"
              placeholder="Username"
              name="username"
              autoComplete="username"
              value={inputs.username}
              onChange={handleChange}
            />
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
              placeholder="Password (at least 8 characters)"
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
                <img src={profilePreview || Add} alt="" />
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
                <img src={coverPreview || AddPic} alt="" />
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
              {loading ? "Creating your account..." : "Register"}
            </button>
          </form>
        </div>
        <div className="right">
          <h1>Hello There.</h1>
          <p>
            Lorem, ipsum dolor sit amet consectetur adipisicing elit. Nam
            eveniet nostrum non omnis mollitia nulla nobis similique nisi autem.
          </p>
          <span>Do you have an account?</span>
          <Link to="/login">
            <button>Login</button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
