import React from "react";
import "./friend.scss";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { avatarOf } from "../../utils/images";
import { errorMessage } from "../../utils/errors";

// A person: their picture and name, which open their profile, and their
// username (or `subtitle` in its place). As a `suggestion` it's a row with
// a Follow button; otherwise a card in a friends list.
const Friend = ({ user, suggestion, subtitle }) => {
  const queryClient = useQueryClient();

  const mutation = useMutation(
    () => makeRequest.post("/relationships", { userId: user.userId }),
    {
      // Refetch either way: after a 409 (already following) the lists are
      // out of date too.
      onSettled: () => {
        queryClient.invalidateQueries(["suggestion"]);
        queryClient.invalidateQueries(["relationship", user.userId]);
        queryClient.invalidateQueries(["friend"]);
        queryClient.invalidateQueries(["stories"]);
      },
    }
  );

  return (
    <div className={`friend ${suggestion ? "row" : "card"}`}>
      <div className="container">
        {/* Only the picture and names open the profile, so the Follow
            button doesn't navigate away. */}
        <Link to={`/profile/${user.userId}`} className="profileLink">
          <img src={avatarOf(user.profilePic)} alt="" />
          <span className="names">
            <span className="name">{user.name}</span>
            {subtitle ? (
              <span className="subtitle">{subtitle}</span>
            ) : (
              <span className="username">@{user.username}</span>
            )}
          </span>
        </Link>
        {suggestion && (
          <button onClick={() => mutation.mutate()} disabled={mutation.isLoading}>
            {mutation.isLoading ? "Following..." : "Follow"}
          </button>
        )}
        {mutation.isError && (
          <p className="form-error" role="alert">
            {errorMessage(mutation.error)}
          </p>
        )}
      </div>
    </div>
  );
};

export default Friend;
