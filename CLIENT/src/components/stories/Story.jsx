import { useContext, useState } from "react";
import MoreHorizRoundedIcon from "@mui/icons-material/MoreHorizRounded";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { AuthContext } from "../../context/authContext";
import PictureViewer from "../dialog/PictureViewer";
import { avatarOf } from "../../utils/images";
import { fullDate, shortAgo } from "../../utils/time";
import { errorMessage } from "../../utils/errors";

// One story card: the picture, with its author's picture and name on it.
// Click to see it full size. Your own have a menu with Delete.
const Story = ({ story }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [open, setOpen] = useState(false);

  const { currentUser } = useContext(AuthContext);
  const own = story.userId === currentUser.id;
  const who = own ? "Your story" : story.name;

  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    (storyId) => {
      return makeRequest.delete("/stories/" + storyId);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["stories"]);
        queryClient.invalidateQueries(["picture"]);
      },
    }
  );

  const handleDelete = (id) => {
    if (!window.confirm("Delete this story? This can't be undone.")) return;
    deleteMutation.mutate(id);
  };

  return (
    <div className="story">
      <button className="open" onClick={() => setOpen(true)} aria-label={`Open ${who}`}>
        <img className="photo" src={story.img} alt="" />
        <span className="ring">
          <img src={avatarOf(story.profilePic)} alt="" />
        </span>
        <span className="who">{who}</span>
      </button>
      {own && (
        <button
          className="more"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Story options"
          aria-expanded={menuOpen}
        >
          <MoreHorizRoundedIcon />
        </button>
      )}
      {menuOpen && (
        <div className="menu">
          <button
            className="delete"
            onClick={() => handleDelete(story.id)}
            disabled={deleteMutation.isLoading}
          >
            {deleteMutation.isLoading ? "Deleting..." : "Delete"}
          </button>
        </div>
      )}
      {deleteMutation.isError && (
        <p className="storyError" role="alert">
          {errorMessage(deleteMutation.error)}
        </p>
      )}

      {open && (
        <PictureViewer
          src={story.img}
          label={own ? "Your story" : `${story.name}'s story`}
          caption={
            <span className="caption">
              <img src={avatarOf(story.profilePic)} alt="" />
              <span>{own ? "Your story" : story.name}</span>
              {story.createdAt && (
                <time dateTime={new Date(story.createdAt).toISOString()} title={fullDate(story.createdAt)}>
                  {shortAgo(story.createdAt)}
                </time>
              )}
            </span>
          }
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
};

export default Story;
