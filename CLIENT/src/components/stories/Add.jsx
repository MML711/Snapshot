import { useRef, useState } from "react";
import "./add.scss";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import Dialog from "../dialog/Dialog";
import { IMAGE_ACCEPT, checkImage, uploadImage, useObjectUrl } from "../../utils/images";
import { errorMessage } from "../../utils/errors";

// The "Add a story" dialog: choose a picture (or drag one in), see it as it
// will look, and share it.
const Add = ({ setOpenUpdate }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [dragging, setDragging] = useState(false);

  const picker = useRef();
  const preview = useObjectUrl(file);
  const queryClient = useQueryClient();
  const close = () => setOpenUpdate(false);

  const choose = (chosen) => {
    if (!chosen) return;
    const problem = checkImage(chosen);
    setError(problem || "");
    setFile(problem ? null : chosen);
  };

  const handleFile = (e) => {
    choose(e.target.files[0]);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    choose(e.dataTransfer.files[0]);
  };

  // Uploads the picture, waits for its link, saves the story, and closes
  // only once the server has saved it.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError("Please choose a picture");

    setError("");
    setAdding(true);
    try {
      const img = await uploadImage(file, "StoryImages");
      await makeRequest.post("/stories", { img });
      queryClient.invalidateQueries(["stories"]);
      queryClient.invalidateQueries(["picture"]);
      close();
    } catch (err) {
      setError(errorMessage(err));
      setAdding(false);
    }
  };

  return (
    <Dialog title="Add a story" className="addStory" onClose={close}>
      <form className="dialogBody" onSubmit={handleSubmit}>
        <input type="file" id="add" hidden ref={picker} accept={IMAGE_ACCEPT} onChange={handleFile} />
        <button
          type="button"
          className={`pick${preview ? " chosen" : ""}${dragging ? " dragging" : ""}`}
          onClick={() => picker.current.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {preview ? (
            <>
              <img src={preview} alt="Preview" />
              <span className="change">
                <ImageOutlinedIcon aria-hidden="true" />
                Change picture
              </span>
            </>
          ) : (
            <>
              <span className="icon">
                <AddPhotoAlternateOutlinedIcon />
              </span>
              <span className="title">Choose a picture</span>
              <span className="hint">or drag one here. PNG, JPEG, GIF or WebP, under 10 MB.</span>
            </>
          )}
        </button>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialogActions">
          <button type="button" className="dialogButton secondary" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="dialogButton primary add" disabled={adding}>
            {adding ? "Sharing..." : "Share story"}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default Add;
