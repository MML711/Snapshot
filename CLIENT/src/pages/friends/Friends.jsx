import React, { useContext } from "react";
import "./friends.scss";
import Friend from "../../components/friend/Friend";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { useLocation } from "react-router-dom";
import { AuthContext } from "../../context/authContext";
import { errorMessage } from "../../utils/errors";

// Everyone a person follows, as cards that open their profiles.
const Friends = () => {
  const userId = +useLocation().pathname.split("/")[2];
  const { currentUser } = useContext(AuthContext);
  const own = userId === currentUser.id;

  // Keyed by user, so another user's list is never shown from the cache.
  const { isLoading, error, data } = useQuery(["friend", userId], () =>
    makeRequest.get("/items/friends/" + userId).then((res) => {
      return res.data;
    })
  );

  const count = data?.length;
  const people = count === 1 ? "1 person" : `${count} people`;

  return (
    <div className="friends">
      <header className="pageHead">
        <h1>Friends</h1>
        {data && <p>{own ? `${people} you follow` : `${people} they follow`}</p>}
      </header>
      {isLoading ? (
        <p className="pageNote">Loading...</p>
      ) : error ? (
        <p className="pageNote">{errorMessage(error)}</p>
      ) : count === 0 ? (
        <p className="pageNote">
          {own ? "You don't follow anyone yet. Try the suggestions on the home page." : "They don't follow anyone yet."}
        </p>
      ) : (
        <div className="container">
          {data.map((u) => (
            <Friend user={u} key={u.userId} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Friends;
