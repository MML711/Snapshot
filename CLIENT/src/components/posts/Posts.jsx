import Post from "../post/Post";
import "./posts.scss";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { errorMessage } from "../../utils/errors";

const Posts = ({ userId }) => {
  // The profile page passes a userId; the home feed doesn't. Axios leaves an
  // undefined param out of the URL, and the id in the key keeps each page's
  // posts cached separately.
  const { isLoading, error, data } = useQuery(["posts", userId ?? "feed"], () =>
    makeRequest.get("/posts", { params: { userId } }).then((res) => {
      return res.data;
    })
  );

  return (
    <div className="posts">
      {error ? (
        <h3 role="alert">Couldn't load posts. {errorMessage(error)}</h3>
      ) : isLoading ? (
        "Loading..."
      ) : data.length === 0 ? (
        <h3>No posts yet</h3>
      ) : (
        data.map((post) => <Post post={post} key={post.id} />)
      )}
    </div>
  );
};

export default Posts;
