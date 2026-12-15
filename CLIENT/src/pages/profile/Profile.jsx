import "./profile.scss";
import FacebookTwoToneIcon from "@mui/icons-material/FacebookTwoTone";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import InstagramIcon from "@mui/icons-material/Instagram";
import PinterestIcon from "@mui/icons-material/Pinterest";
import TwitterIcon from "@mui/icons-material/Twitter";
import PlaceIcon from "@mui/icons-material/Place";
import LanguageIcon from "@mui/icons-material/Language";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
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
              <div className="left">
                <a href="http://facebook.com">
                  <FacebookTwoToneIcon fontSize="large" />
                </a>
                <a href="http://instagram.com">
                  <InstagramIcon fontSize="large" />
                </a>
                <a href="http://twitter.com">
                  <TwitterIcon fontSize="large" />
                </a>
                <a href="http://linkedin.com">
                  <LinkedInIcon fontSize="large" />
                </a>
                <a href="http://pinterest.com">
                  <PinterestIcon fontSize="large" />
                </a>
              </div>
              <div className="center">
                <span>{data.name}</span>
                <div className="info">
                  <div className="item">
                    <PlaceIcon />
                    <span>{data.city || "Location"}</span>
                  </div>
                  <div className="item">
                    <LanguageIcon />
                    <span>{data.website || "Website"}</span>
                  </div>
                </div>
                {userId === currentUser.id ? (
                  <button onClick={() => setOpenUpdate(true)}>Update</button>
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
              <div className="right">
                <EmailOutlinedIcon />
                <MoreVertIcon />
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
