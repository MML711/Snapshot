import React from "react";
import "./friend.scss";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import { avatarOf } from "../../utils/images";
import { errorMessage } from "../../utils/errors";

// A user card. With `sty` it's a suggestion with a Follow button; without it,
// an entry in a friends list.
const Friend = ({ user, sty }) => {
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
    <div className="friend" style={sty}>
      <div className="container">
        {/* Only the picture and name open the profile, so the Follow button
            doesn't navigate away. */}
        <Link to={`/profile/${user.userId}`} className="profileLink">
          <img src={avatarOf(user.profilePic)} alt="" />
          <span>{user.name}</span>
        </Link>
        {sty ? (
          <button onClick={() => mutation.mutate()} disabled={mutation.isLoading}>
            {mutation.isLoading ? "Following..." : "Follow"}
          </button>
        ) : (
          <PersonOutlinedIcon className="icon" />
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
