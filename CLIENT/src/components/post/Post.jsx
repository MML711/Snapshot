import "./post.scss";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import MoreHorizRoundedIcon from "@mui/icons-material/MoreHorizRounded";
import { Link } from "react-router-dom";
import { useContext, useState } from "react";
import Comments from "../comments/Comments";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { AuthContext } from "../../context/authContext";
import { avatarOf } from "../../utils/images";
import { errorMessage } from "../../utils/errors";
import { fullDate, shortAgo } from "../../utils/time";

// "1 like", "3 likes".
const count = (n, word) => `${n} ${n === 1 ? word : word + "s"}`;

const Post = ({ post }) => {
  const [commentOpen, setCommentOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { currentUser } = useContext(AuthContext);

  const { isLoading, data } = useQuery(["likes", post.id], () =>
    makeRequest.get("/likes?postId=" + post.id).then((res) => {
      return res.data;
    })
  );

  const queryClient = useQueryClient();

  const mutation = useMutation(
    (liked) => {
      if (liked) return makeRequest.delete("/likes?postId=" + post.id);
      return makeRequest.post("/likes", { postId: post.id });
    },
    {
      // Refetch either way: after a 409 (already liked in another tab) the
      // count on screen is out of date too.
      onSettled: () => {
        queryClient.invalidateQueries(["likes", post.id]);
      },
    }
  );

  const deleteMutation = useMutation(
    (postId) => {
      return makeRequest.delete("/posts/" + postId);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["posts"]);
        queryClient.invalidateQueries(["picture"]);
      },
    }
  );

  const liked = !isLoading && data.includes(currentUser.id);
  const likes = isLoading ? 0 : data.length;
  const comments = post.commentCount ?? 0;

  // One like request at a time, so a double click can't like twice.
  const handleLike = () => {
    if (isLoading || mutation.isLoading) return;
    mutation.mutate(liked);
  };

  const handleDelete = () => {
    if (!window.confirm("Delete this post? This can't be undone.")) return;
    deleteMutation.mutate(post.id);
  };

  const profile = `/profile/${post.userId}`;

  return (
    <article className="post">
      <header className="head">
        <Link to={profile} tabIndex="-1" aria-hidden="true">
          <img className="avatar" src={avatarOf(post.profilePic)} alt="" />
        </Link>
        <div className="who">
          <Link to={profile} className="name">
            {post.name}
          </Link>
          <span className="meta">
            {post.username && <>@{post.username} · </>}
            <time dateTime={post.createdAt} title={fullDate(post.createdAt)}>
              {shortAgo(post.createdAt)}
            </time>
          </span>
        </div>
        {post.userId === currentUser.id && (
          <button
            className="more"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Post options"
            aria-expanded={menuOpen}
          >
            <MoreHorizRoundedIcon />
          </button>
        )}
        {menuOpen && (
          <div className="menu">
            <button className="delete" onClick={handleDelete} disabled={deleteMutation.isLoading}>
              {deleteMutation.isLoading ? "Deleting..." : "Delete"}
            </button>
          </div>
        )}
      </header>
      {deleteMutation.isError && (
        <span className="form-error" role="alert">
          {errorMessage(deleteMutation.error)}
        </span>
      )}
      <div className={`content ${post.desc ? "" : "pictureOnly"}`}>
        {post.desc && <p>{post.desc}</p>}
        {post.img && <img src={post.img} alt="" />}
      </div>
      <div className="actions">
        <button
          className={`action like ${liked ? "on" : ""}`}
          onClick={handleLike}
          aria-pressed={liked}
          aria-label={`Like (${count(likes, "like")})`}
          title={liked ? "Unlike" : "Like"}
        >
          {liked ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
          <span className="count">{likes}</span>
        </button>
        <button
          className="action comment"
          onClick={() => setCommentOpen(!commentOpen)}
          aria-expanded={commentOpen}
          aria-label={`Comments (${count(comments, "comment")})`}
          title="Comments"
        >
          <ChatBubbleOutlineRoundedIcon />
          <span className="count">{comments}</span>
        </button>
      </div>
      {comments > 0 && !commentOpen && (
        <button className="viewComments" onClick={() => setCommentOpen(true)}>
          View {count(comments, "comment")}
        </button>
      )}
      {commentOpen && <Comments postId={post.id} />}
    </article>
  );
};

export default Post;
