import "./profile.scss";
import PlaceIcon from "@mui/icons-material/Place";
import LanguageIcon from "@mui/icons-material/Language";
import Posts from "../../components/posts/Posts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { useLocation } from "react-router-dom";
import { Fragment, useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import Update from "../../components/update/Update";
import Share from "../../components/share/Share";
import { avatarOf, coverOf } from "../../utils/images";
import { errorMessage } from "../../utils/errors";

// A saved website as a link: its address, and the text to show without the
// "https://". Only http and https links: the API accepts nothing else, and
// a "javascript:" link would run code when clicked.
const websiteLink = (website) => {
  try {
    const url = new URL(website);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return {
      href: url.href,
      label: (url.host + url.pathname + url.search).replace(/\/$/, ""),
    };
  } catch {
    return null;
  }
};

const Profile = () => {
  const [openUpdate, setOpenUpdate] = useState(false);

  const { currentUser } = useContext(AuthContext);

  const userId = +useLocation().pathname.split("/")[2];

  const { isLoading, error, data } = useQuery(["user", userId], () =>
    makeRequest.get("/users/find/" + userId).then((res) => {
      return res.data;
    })
  );

  // The ids of this user's followers.
  const { isLoading: rIsLoading, data: relationshipData } = useQuery(
    ["relationship", userId],
    () =>
      makeRequest.get("/relationships?followedUserId=" + userId).then((res) => {
        return res.data;
      })
  );
  const following = !!relationshipData?.includes(currentUser.id);

  const queryClient = useQueryClient();

  const mutation = useMutation(
    (following) => {
      if (following)
        return makeRequest.delete("/relationships?userId=" + userId);
      return makeRequest.post("/relationships", { userId });
    },
    {
      // Each list that depends on who you follow.
      onSettled: () => {
        queryClient.invalidateQueries(["relationship", userId]);
        queryClient.invalidateQueries(["suggestion"]);
        queryClient.invalidateQueries(["friend"]);
        queryClient.invalidateQueries(["stories"]);
      },
    }
  );

  const handleFollow = () => {
    if (rIsLoading || mutation.isLoading) return;
    mutation.mutate(following);
  };

  const website = data?.website && websiteLink(data.website);

  return (
    <div className="profile">
      {isLoading ? (
        "Loading"
      ) : error ? (
        <h3>{errorMessage(error)}</h3>
      ) : (
        <Fragment>
          <div className="images">
            <img src={coverOf(data.coverPic)} alt="" className="cover" />
            <img src={avatarOf(data.profilePic)} alt="" className="profilePic" />
          </div>
          <div className="profileContainer">
            <div className="userInfo">
              <div className="center">
                <span className="name">{data.name}</span>
                <span className="username">@{data.username}</span>
                {(data.city || website) && (
                  <div className="info">
                    {data.city && (
                      <div className="item">
                        <PlaceIcon />
                        <span>{data.city}</span>
                      </div>
                    )}
                    {website && (
                      <a
                        className="item"
                        href={website.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <LanguageIcon />
                        <span>{website.label}</span>
                      </a>
                    )}
                  </div>
                )}
                {userId === currentUser.id ? (
                  <button onClick={() => setOpenUpdate(true)}>Edit profile</button>
                ) : (
                  <button
                    style={{
                      backgroundColor: !following && "#5271ff",
                      color: !following && "white",
                    }}
                    onClick={handleFollow}
                    disabled={rIsLoading || mutation.isLoading}
                  >
                    {rIsLoading
                      ? "Loading..."
                      : following
                      ? "Following"
                      : "Follow"}
                  </button>
                )}
              </div>
            </div>
          </div>
          {userId === currentUser.id && <Share />}
          <Posts userId={userId} />
        </Fragment>
      )}
      {openUpdate && <Update setOpenUpdate={setOpenUpdate} user={data} />}
    </div>
  );
};

export default Profile;
