import Post from "../post/Post";
import "./posts.scss";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { errorMessage } from "../../utils/errors";

const Posts = ({ userId }) => {
  // //TEMPORARY
  // const posts = [
  //   {
  //     id: 1,
  //     name: "John Doe",
  //     userId: 1,
  //     profilePic:
  //       "https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=1600",
  //     desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit",
  //     img: "https://images.pexels.com/photos/4881619/pexels-photo-4881619.jpeg?auto=compress&cs=tinysrgb&w=1600",
  //   },
  //   {
  //     id: 2,
  //     name: "Jane Doe",
  //     userId: 2,
  //     profilePic:
  //       "https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=1600",
  //     desc: "Tenetur iste voluptates dolorem rem commodi voluptate pariatur, voluptatum, laboriosam consequatur enim nostrum cumque! Maiores a nam non adipisci minima modi tempore.",
  //   },
  // ];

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
