import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../axios";
import { avatarOf } from "./images";

// Someone's public profile (name, picture, city, website), found by their
// username: the chat stores only the username. Cached for five minutes, and
// not retried, so a deleted account just shows its username.
export const useProfileByUsername = (username) =>
  useQuery(
    ["profileByUsername", username],
    () =>
      makeRequest
        .get("/users/by-username/" + encodeURIComponent(username))
        .then((res) => res.data),
    { enabled: !!username, staleTime: 5 * 60 * 1000, retry: false }
  );

// The other person in a chat. The chat keeps their username and the picture
// they had when it started (userInfo); their profile has their name and
// current picture. Until the profile arrives, or if it can't be found, the
// username stands in for the name.
export const useChatPerson = (userInfo) => {
  const username = userInfo?.displayName;
  const { data: profile } = useProfileByUsername(username);
  return {
    profile,
    username,
    name: profile?.name || username,
    picture: avatarOf(profile?.profilePic ?? userInfo?.photoURL),
  };
};
