import React, { useState } from "react";
import "./gallery.scss";
import { useLocation } from "react-router-dom";
import { makeRequest } from "../../axios";
import { useQuery } from "@tanstack/react-query";
import Modal from "../../components/Modal/Modal";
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

  const close = () => {
    setClickedImg(null);
  }

  return (
    <div className="gallery">
      <div className="container">
        {isLoading ? (
          "Loading..."
        ) : error ? (
          <h3>{errorMessage(error)}</h3>
        ) : data.length === 0 ? (
          <h3>No pictures</h3>
        ) : (
          data.map(
            (i, index) =>
              i.img && (
                <div
                  className="picture"
                  key={`${index}-${i.img}`}
                  onClick={() => setClickedImg(i.img)}
                >
                  <img src={i.img} alt="" />
                </div>
              )
          )
        )}
        {clickedImg && <Modal onClose={close}><img style={{width: "100%", height: "auto"}} src={clickedImg} alt="" /></Modal>}
      </div>
    </div>
  );
};

export default Gallery;
