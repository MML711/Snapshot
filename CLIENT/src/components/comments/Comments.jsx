import { useContext, useState } from "react";
import "./comments.scss";
import { AuthContext } from "../../context/authContext";
import moment from "moment";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { avatarOf } from "../../utils/images";
import { errorMessage } from "../../utils/errors";
import { COMMENT_MAX } from "../../utils/rules";

const Comments = ({ postId }) => {
  const [desc, setDesc] = useState("");
  const { currentUser } = useContext(AuthContext);

  // //Temporary
  // const comments = [
  //   {
  //     id: 1,
  //     desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Autem nequeaspernatur ullam aperiam. Lorem ipsum dolor sit amet consectetur adipisicing elit. Autem nequeaspernatur ullam aperiam",
  //     name: "John Doe",
  //     userId: 1,
  //     profilePicture:
  //       "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
  //   },
  //   {
  //     id: 2,
  //     desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Autem nequeaspernatur ullam aperiam",
  //     name: "Jane Doe",
  //     userId: 2,
  //     profilePicture:
  //       "https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=1600",
  //   },
  // ];

  // Keyed by post, so each post shows its own comments.
  const { isLoading, error, data } = useQuery(["comments", postId], () =>
    makeRequest.get("/comments?postId=" + postId).then((res) => {
      return res.data;
    })
  );

  const queryClient = useQueryClient();

  const mutation = useMutation(
    (newComment) => {
      return makeRequest.post("/comments", newComment);
    },
    {
      onSuccess: () => {
        setDesc("");
        queryClient.invalidateQueries(["comments", postId]);
      },
    }
  );

  const handleClick = async (e) => {
    e.preventDefault();
    if (!desc.trim() || mutation.isLoading) return;
    mutation.mutate({ desc: desc.trim(), postId });
  };

  return (
    <div className="comments">
      <div className="write">
        <img src={avatarOf(currentUser.profilePic)} alt="" />
        <input
          type="text"
          placeholder="write a comment"
          value={desc}
          maxLength={COMMENT_MAX}
          onChange={(e) => {
            setDesc(e.target.value);
          }}
        />
        <button onClick={handleClick} disabled={!desc.trim() || mutation.isLoading}>
          {mutation.isLoading ? "Sending..." : "Send"}
        </button>
      </div>
      {mutation.isError && (
        <span className="form-error" role="alert">
          {errorMessage(mutation.error)}
        </span>
      )}
      {isLoading
        ? "Loading..."
        : error
        ? errorMessage(error)
        : data.map((comment) => (
            <div className="comment" key={comment.id}>
              <img src={avatarOf(comment.profilePic)} alt="" />
              <div className="info">
                <span>{comment.name}</span>
                <p>{comment.desc}</p>
              </div>
              <span className="date">
                {moment(comment.createdAt).fromNow()}
              </span>
            </div>
          ))}
    </div>
  );
};

export default Comments;
