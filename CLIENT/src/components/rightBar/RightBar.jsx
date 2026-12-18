import { useContext } from "react";
import "./rightBar.scss";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { AuthContext } from "../../context/authContext";
import Friend from "../friend/Friend";

const RightBar = () => {
  const { currentUser } = useContext(AuthContext);

  const { isLoading, error, data } = useQuery(
    ["suggestion", currentUser.id],
    () =>
      makeRequest.get("/items/suggestions/" + currentUser.id).then((res) => {
        return res.data;
      })
  );

  return (
    <div className="rightBar">
      <div className="container">
        <div className="suggestion">
          <span className="title">Suggestions for you</span>
          <div className="wrapper">
            {isLoading ? (
              "Loading..."
            ) : error ? (
              "Couldn't load suggestions"
            ) : data.length === 0 ? (
              <p className="empty">You already follow everyone.</p>
            ) : (
              data.map((s) => (
                <div className="user" key={s.userId}>
                  <Friend user={s} suggestion />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightBar;
