import "./profile.scss";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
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
import { websiteLink } from "../../utils/links";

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

  const own = userId === currentUser.id;

  // One card: the cover, the picture over its edge, the name and details,
  // and Edit profile (yours) or Follow (anyone else's). Then the posts, with
  // the post box on your own profile.
  return (
    <div className="profile">
      {isLoading ? (
        <p className="pageNote">Loading...</p>
      ) : error ? (
        <p className="pageNote">{errorMessage(error)}</p>
      ) : (
        <Fragment>
          <section className="profileCard">
            <img src={coverOf(data.coverPic)} alt="" className="cover" />
            <div className="center">
              <div className="top">
                <img src={avatarOf(data.profilePic)} alt="" className="profilePic" />
                {own ? (
                  <button className="action edit" onClick={() => setOpenUpdate(true)}>
                    Edit profile
                  </button>
                ) : (
                  <button
                    className={`action ${following ? "following" : "follow"}`}
                    onClick={handleFollow}
                    disabled={rIsLoading || mutation.isLoading}
                  >
                    {rIsLoading ? "Loading..." : following ? "Following" : "Follow"}
                  </button>
                )}
              </div>
              <h1 className="name">{data.name}</h1>
              <span className="username">@{data.username}</span>
              {(data.city || website) && (
                <div className="info">
                  {data.city && (
                    <span className="item">
                      <PlaceOutlinedIcon aria-hidden="true" />
                      <span>{data.city}</span>
                    </span>
                  )}
                  {website && (
                    <a className="item" href={website.href} target="_blank" rel="noopener noreferrer">
                      <LinkRoundedIcon aria-hidden="true" />
                      <span>{website.label}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </section>
          {own && <Share />}
          <Posts userId={userId} />
        </Fragment>
      )}
      {openUpdate && <Update setOpenUpdate={setOpenUpdate} user={data} />}
    </div>
  );
};

export default Profile;
