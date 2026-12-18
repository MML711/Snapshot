import { useContext, useRef, useState } from "react";
import "./update.scss";
import { makeRequest } from "../../axios";
import { useQueryClient } from "@tanstack/react-query";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import Dialog from "../dialog/Dialog";
import { doc, updateDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { auth, db } from "../../firebase";
import { AuthContext } from "../../context/authContext";
import {
  avatarOf,
  coverOf,
  IMAGE_ACCEPT,
  checkImage,
  uploadImage,
  useObjectUrl,
} from "../../utils/images";
import { errorMessage } from "../../utils/errors";
import { CITY_MAX, NAME_MAX, WEBSITE_MAX } from "../../utils/rules";

// Room for the "https://" that normalizeWebsite may add.
const WEBSITE_INPUT_MAX = WEBSITE_MAX - "https://".length;

// "example.com" becomes "https://example.com": the API only accepts full links.
const normalizeWebsite = (value) => {
  const text = value.trim();
  if (!text) return "";
  return /^https?:\/\//i.test(text) ? text : `https://${text}`;
};

const Update = ({ setOpenUpdate, user }) => {
  const [profile, setProfile] = useState(null);
  const [cover, setCover] = useState(null);
  const [texts, setTexts] = useState({
    name: user.name || "",
    city: user.city || "",
    website: user.website || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const profileInput = useRef();
  const coverInput = useRef();
  const profilePreview = useObjectUrl(profile);
  const coverPreview = useObjectUrl(cover);
  const { refreshUser } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const handleChange = (e) => {
    setTexts((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const close = () => setOpenUpdate(false);

  const handlePicture = (setPicture) => (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const problem = checkImage(file);
    setError(problem || "");
    setPicture(problem ? null : file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!texts.name.trim()) return setError("Name is required");

    setError("");
    setSaving(true);
    try {
      // Upload whichever pictures changed (both, if both did) and wait for
      // their links before saving anything.
      const [profileUrl, coverUrl] = await Promise.all([
        profile ? uploadImage(profile, "ProfilePicture") : null,
        cover ? uploadImage(cover, "CoverPicture") : null,
      ]);

      // Only the fields this form edits; an empty city or website clears it.
      await makeRequest.put("/users", {
        name: texts.name.trim(),
        city: texts.city.trim(),
        website: normalizeWebsite(texts.website),
        ...(profileUrl && { profilePic: profileUrl }),
        ...(coverUrl && { coverPic: coverUrl }),
      });

      // The chat shows the Firebase profile picture, so keep it in step. The
      // profile is already saved, so a failure here doesn't undo it.
      if (profileUrl && auth.currentUser) {
        try {
          await updateProfile(auth.currentUser, { photoURL: profileUrl });
          await updateDoc(doc(db, "users", auth.currentUser.uid), {
            photoURL: profileUrl,
          });
        } catch (err) {
          console.error("Couldn't update the chat picture:", err);
        }
      }

      await refreshUser(user.id);
      queryClient.invalidateQueries(["user", user.id]);
      queryClient.invalidateQueries(["posts"]);
      queryClient.invalidateQueries(["comments"]);
      close();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  // The cover across the top with the profile picture over its corner, as on
  // the profile page, each with a button to change it; then the details.
  return (
    <Dialog title="Edit profile" className="update" onClose={close}>
      <form className="dialogBody" onSubmit={handleSubmit} noValidate>
        <div className="pictures">
          <div className="cover">
            <img src={coverPreview || coverOf(user.coverPic)} alt="" />
            <button
              type="button"
              className="change"
              onClick={() => coverInput.current.click()}
              aria-label="Change the cover picture"
              title="Change the cover picture"
            >
              <PhotoCameraOutlinedIcon />
            </button>
          </div>
          <div className="avatar">
            <img src={profilePreview || avatarOf(user.profilePic)} alt="" />
            <button
              type="button"
              className="change"
              onClick={() => profileInput.current.click()}
              aria-label="Change the profile picture"
              title="Change the profile picture"
            >
              <PhotoCameraOutlinedIcon />
            </button>
          </div>
          <input
            type="file"
            id="profile"
            hidden
            ref={profileInput}
            accept={IMAGE_ACCEPT}
            onChange={handlePicture(setProfile)}
          />
          <input
            type="file"
            id="cover"
            hidden
            ref={coverInput}
            accept={IMAGE_ACCEPT}
            onChange={handlePicture(setCover)}
          />
        </div>
        <div className="dialogField">
          <label htmlFor="update-name">Name</label>
          <input
            id="update-name"
            type="text"
            value={texts.name}
            name="name"
            maxLength={NAME_MAX}
            onChange={handleChange}
          />
        </div>
        <div className="dialogField">
          <label htmlFor="update-city">City</label>
          <input
            id="update-city"
            type="text"
            name="city"
            value={texts.city}
            maxLength={CITY_MAX}
            onChange={handleChange}
          />
        </div>
        <div className="dialogField">
          <label htmlFor="update-website">Website</label>
          <input
            id="update-website"
            type="text"
            name="website"
            placeholder="example.com"
            value={texts.website}
            maxLength={WEBSITE_INPUT_MAX}
            onChange={handleChange}
          />
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialogActions">
          <button type="button" className="dialogButton secondary" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="dialogButton primary" disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default Update;
