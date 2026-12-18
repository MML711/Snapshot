import "./share.scss";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AuthContext } from "../../context/authContext";
import { useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import {
  avatarOf,
  IMAGE_ACCEPT,
  checkImage,
  uploadImage,
  useObjectUrl,
} from "../../utils/images";
import { errorMessage } from "../../utils/errors";
import { POST_MAX } from "../../utils/rules";

// The box for new posts: text, an optional picture, and Post.
const Share = () => {
  const [file, setFile] = useState(null);
  const [desc, setDesc] = useState("");
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState(false);

  const preview = useObjectUrl(file);
  const { currentUser } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const picker = useRef(null);

  // "New post" in the menu comes here with a fresh `compose` each click:
  // bring the box into view and put the cursor in it.
  const input = useRef(null);
  const compose = useLocation().state?.compose;
  useEffect(() => {
    if (!compose) return;
    window.scrollTo({ top: 0 });
    input.current?.focus();
  }, [compose]);

  const handleFile = (e) => {
    const chosen = e.target.files[0];
    e.target.value = ""; // lets the same file be chosen again after removing it
    if (!chosen) return;
    const problem = checkImage(chosen);
    setError(problem || "");
    setFile(problem ? null : chosen);
  };

  // Uploads the image first and waits for its link, then saves the post.
  // The form is cleared only once the server has saved it.
  const handleShare = async (e) => {
    e.preventDefault();
    if (sharing) return;
    if (!desc.trim() && !file) return setError("Write something or add an image");

    setError("");
    setSharing(true);
    try {
      const img = file ? await uploadImage(file, "PostImages") : null;
      await makeRequest.post("/posts", { desc: desc.trim(), img });
      setDesc("");
      setFile(null);
      queryClient.invalidateQueries(["posts"]);
      queryClient.invalidateQueries(["picture"]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSharing(false);
    }
  };

  return (
    <form className="share" onSubmit={handleShare}>
      <div className="row">
        <img className="avatar" src={avatarOf(currentUser.profilePic)} alt="" />
        <input
          ref={input}
          type="text"
          placeholder="What's on your mind?"
          aria-label="Write a post"
          maxLength={POST_MAX}
          onChange={(e) => {
            setDesc(e.target.value);
          }}
          value={desc}
        />
        <input
          ref={picker}
          type="file"
          id="file"
          accept={IMAGE_ACCEPT}
          hidden
          onChange={handleFile}
        />
        <button
          type="button"
          className="addImage"
          onClick={() => picker.current.click()}
          aria-label="Add a picture"
          title="Add a picture"
        >
          <ImageOutlinedIcon />
        </button>
        <button type="submit" className="post" disabled={sharing}>
          {sharing ? "Posting..." : "Post"}
        </button>
      </div>
      {preview && (
        <div className="preview">
          <img src={preview} alt="Preview" />
          <button
            type="button"
            onClick={() => setFile(null)}
            aria-label="Remove the picture"
            title="Remove the picture"
          >
            <CloseRoundedIcon />
          </button>
        </div>
      )}
      {error && (
        <span className="form-error" role="alert">
          {error}
        </span>
      )}
    </form>
  );
};

export default Share;
