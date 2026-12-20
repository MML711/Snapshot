import { useState } from "react";
import "./add.scss";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { IMAGE_ACCEPT, checkImage, uploadImage, useObjectUrl } from "../../utils/images";
import { errorMessage } from "../../utils/errors";

const Add = ({ setOpenUpdate, pic }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  const preview = useObjectUrl(file);
  const queryClient = useQueryClient();

  const handleFile = (e) => {
    const chosen = e.target.files[0];
    if (!chosen) return;
    const problem = checkImage(chosen);
    setError(problem || "");
    setFile(problem ? null : chosen);
  };

  // Uploads the picture, waits for its link, saves the story, and closes
  // only once the server has saved it.
  const handleClick = async (e) => {
    e.preventDefault();
    if (!file) return setError("Please choose a picture");

    setError("");
    setAdding(true);
    try {
      const img = await uploadImage(file, "StoryImages");
      await makeRequest.post("/stories", { img });
      queryClient.invalidateQueries(["stories"]);
      queryClient.invalidateQueries(["picture"]);
      setOpenUpdate(false);
    } catch (err) {
      setError(errorMessage(err));
      setAdding(false);
    }
  };

  return (
    <div className="addStory">
      <div className="wrapper">
        <h4>Add a Story</h4>
        <div className="file">
          <label htmlFor="add">
            <span>Story Picture</span>
            <div className="imgContainer">
              <img src={preview || pic} alt="" />
              <CloudUploadIcon className="icon" />
            </div>
          </label>
          <input
            type="file"
            id="add"
            accept={IMAGE_ACCEPT}
            style={{ display: "none" }}
            onChange={handleFile}
          />
        </div>
        <button className="close" onClick={() => setOpenUpdate(false)}>
          close
        </button>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="add" onClick={handleClick} disabled={adding}>
          {adding ? "Adding..." : "Add"}
        </button>
      </div>
    </div>
  );
};

export default Add;
