import "./share.scss";
import Image from "../../assets/img.png";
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

const Share = () => {
  const [file, setFile] = useState(null);
  const [desc, setDesc] = useState("");
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState(false);

  const preview = useObjectUrl(file);
  const { currentUser } = useContext(AuthContext);
  const queryClient = useQueryClient();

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
    <div className="share">
      <div className="container">
        <div className="top">
          <div className="left">
            <img src={avatarOf(currentUser.profilePic)} alt="" />
            <input
              ref={input}
              type="text"
              placeholder={`What's on your mind ${currentUser.name}?`}
              maxLength={POST_MAX}
              onChange={(e) => {
                setDesc(e.target.value);
              }}
              value={desc}
            />
          </div>
          <div className="right">
            {preview && (
              <img
                className="file"
                src={preview}
                alt="Chosen file, click to remove"
                title="Click to remove"
                onClick={() => setFile(null)}
              />
            )}
          </div>
        </div>
        {error && (
          <span className="form-error" role="alert">
            {error}
          </span>
        )}
        <hr />
        <div className="bottom">
          <div className="left">
            <input
              type="file"
              id="file"
              accept={IMAGE_ACCEPT}
              style={{ display: "none" }}
              onChange={handleFile}
            />
            <label htmlFor="file">
              <div className="item">
                <img src={Image} alt="" />
                <span>Add Image</span>
              </div>
            </label>
          </div>
          <div className="right">
            <button onClick={handleShare} disabled={sharing}>
              {sharing ? "Sharing..." : "Share"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Share;
