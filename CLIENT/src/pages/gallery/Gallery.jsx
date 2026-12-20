import React, { useState } from "react";
import "./gallery.scss";
import { useLocation } from "react-router-dom";
import { makeRequest } from "../../axios";
import { useQuery } from "@tanstack/react-query";
import PictureViewer from "../../components/dialog/PictureViewer";
import { errorMessage } from "../../utils/errors";

const Gallery = () => {
  const [clickedImg, setClickedImg] = useState(null);

  const userId = +useLocation().pathname.split("/")[2];

  // Keyed by user, so another user's pictures are never shown from the cache.
  const { isLoading, error, data } = useQuery(["picture", userId], () =>
    makeRequest.get("/items/pictures/" + userId).then((res) => {
      return res.data;
    })
  );

  const pictures = (data || []).filter((i) => i.img);
  const count = pictures.length === 1 ? "1 picture" : `${pictures.length} pictures`;

  // Every picture from the person's posts and stories, newest first; each
  // opens full size.
  return (
    <div className="gallery">
      <header className="pageHead">
        <h1>Gallery</h1>
        {data && <p>{count} from posts and stories</p>}
      </header>
      {isLoading ? (
        <p className="pageNote">Loading...</p>
      ) : error ? (
        <p className="pageNote">{errorMessage(error)}</p>
      ) : pictures.length === 0 ? (
        <p className="pageNote">No pictures yet.</p>
      ) : (
        <div className="container">
          {pictures.map((i, index) => (
            <button
              type="button"
              className="picture"
              key={`${index}-${i.img}`}
              onClick={() => setClickedImg(i.img)}
              aria-label={`Open picture ${index + 1}`}
            >
              <img src={i.img} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {clickedImg && <PictureViewer src={clickedImg} label="Picture" onClose={() => setClickedImg(null)} />}
    </div>
  );
};

export default Gallery;
